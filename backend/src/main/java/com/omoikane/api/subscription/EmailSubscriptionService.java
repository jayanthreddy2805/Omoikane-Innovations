package com.omoikane.api.subscription;

import com.omoikane.api.common.config.KeyedStripedLock;
import com.omoikane.api.common.dto.InputSanitizer;
import com.omoikane.api.email.EmailOutbox;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.OffsetDateTime;
import java.util.Locale;
import java.util.UUID;

@Service
public class EmailSubscriptionService {

    public enum Result {
        CREATED,
        ALREADY_ACTIVE,
        REACTIVATED
    }

    private static final Logger log = LoggerFactory.getLogger(EmailSubscriptionService.class);

    private final EmailSubscriberRepository repository;
    private final EmailOutbox emailOutbox;
    private final PlatformTransactionManager transactionManager;
    private final KeyedStripedLock locks = new KeyedStripedLock();

    @Autowired
    public EmailSubscriptionService(EmailSubscriberRepository repository,
                                    EmailOutbox emailOutbox,
                                    PlatformTransactionManager transactionManager) {
        this.repository = repository;
        this.emailOutbox = emailOutbox;
        this.transactionManager = transactionManager;
    }

    public EmailSubscriptionService(EmailSubscriberRepository repository) {
        this(repository, null, null);
    }

    public Result subscribe(SubscriptionRequest request, String clientIp) {
        if (request == null) {
            throw new IllegalArgumentException("Invalid request body.");
        }
        if (request.getWebsite() != null && !request.getWebsite().isBlank()) throw new IllegalArgumentException("Invalid submission.");
        String normalizedEmail = InputSanitizer.normalizeAndValidateEmail(request.getEmail());

        synchronized (locks.lockFor(normalizedEmail)) {
            if (transactionManager != null) {
                return new TransactionTemplate(transactionManager).execute(status -> upsertSubscriber(normalizedEmail, clientIp));
            }
            return upsertSubscriber(normalizedEmail, clientIp);
        }
    }

    private Result upsertSubscriber(String normalizedEmail, String clientIp) {
        return repository.findByEmailIgnoreCase(normalizedEmail)
                .map(existing -> reactivateIfRequired(existing, clientIp))
                .orElseGet(() -> createSubscriber(normalizedEmail, clientIp));
    }

    @Transactional
    public boolean unsubscribe(String token) {
        if (token == null || token.isBlank()) {
            return false;
        }
        String trimmed = token.trim();
        if (!trimmed.matches("^[A-Za-z0-9-]{1,64}$")) {
            return false;
        }

        return repository.findByUnsubscribeToken(trimmed)
                .map(subscriber -> {
                    if (subscriber.getStatus() == EmailSubscriber.Status.UNSUBSCRIBED) {
                        return true;
                    }

                    subscriber.setStatus(EmailSubscriber.Status.UNSUBSCRIBED);
                    subscriber.setUnsubscribedAt(OffsetDateTime.now());
                    repository.save(subscriber);
                    log.info("Email subscription disabled [id={}]", subscriber.getId());
                    return true;
                })
                .orElse(false);
    }

    private Result createSubscriber(String email, String clientIp) {
        EmailSubscriber subscriber = new EmailSubscriber();
        subscriber.setEmail(email);
        subscriber.setClientIp(clientIp);
        subscriber.setStatus(EmailSubscriber.Status.ACTIVE);
        subscriber.setConsentGivenAt(OffsetDateTime.now());
        subscriber.setUnsubscribeToken(newUnsubscribeToken());
        try {
            subscriber = repository.saveAndFlush(subscriber);
        } catch (DataIntegrityViolationException exception) {
            return repository.findByEmailIgnoreCase(email)
                    .map(existing -> reactivateIfRequired(existing, clientIp))
                    .orElseThrow(() -> exception);
        }
        if (emailOutbox != null && subscriber != null && subscriber.getId() != null) {
            emailOutbox.enqueueSubscription(subscriber.getId());
        }
        log.info("Email subscription saved [id={}]", subscriber != null ? subscriber.getId() : null);
        return Result.CREATED;
    }

    private Result reactivateIfRequired(EmailSubscriber subscriber, String clientIp) {
        if (subscriber.getStatus() == EmailSubscriber.Status.ACTIVE) {
            return Result.ALREADY_ACTIVE;
        }

        subscriber.setStatus(EmailSubscriber.Status.ACTIVE);
        subscriber.setConsentGivenAt(OffsetDateTime.now());
        subscriber.setUnsubscribedAt(null);
        subscriber.setUnsubscribeToken(newUnsubscribeToken());
        subscriber.setClientIp(clientIp);
        subscriber = repository.save(subscriber);
        if (emailOutbox != null && subscriber != null && subscriber.getId() != null) {
            emailOutbox.enqueueSubscription(subscriber.getId());
        }
        log.info("Email subscription reactivated [id={}]", subscriber != null ? subscriber.getId() : null);
        return Result.REACTIVATED;
    }

    private String newUnsubscribeToken() {
        return UUID.randomUUID().toString().replace("-", "")
                + UUID.randomUUID().toString().replace("-", "");
    }
}
