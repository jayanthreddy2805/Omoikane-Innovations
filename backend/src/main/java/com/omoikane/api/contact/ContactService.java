package com.omoikane.api.contact;

import com.omoikane.api.common.config.KeyedStripedLock;
import com.omoikane.api.common.dto.InputSanitizer;
import com.omoikane.api.common.dto.PhoneNumbers;
import com.omoikane.api.email.EmailOutbox;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.Locale;

@Service
public class ContactService {

    private static final Logger log = LoggerFactory.getLogger(ContactService.class);

    private final ContactSubmissionRepository repository;
    private final EmailOutbox emailOutbox;
    private final PlatformTransactionManager transactionManager;
    private final KeyedStripedLock locks = new KeyedStripedLock();

    @Autowired
    public ContactService(ContactSubmissionRepository repository,
                          EmailOutbox emailOutbox,
                          PlatformTransactionManager transactionManager) {
        this.repository = repository;
        this.emailOutbox = emailOutbox;
        this.transactionManager = transactionManager;
    }

    public ContactService(ContactSubmissionRepository repository,
                          EmailOutbox emailOutbox) {
        this(repository, emailOutbox, null);
    }

    /**
     * Persists the contact submission and email jobs atomically, serializing
     * concurrent duplicate checks on the same normalized email before starting a transaction.
     *
     * @return the saved entity
     */
    public ContactSubmission processContactRequest(ContactRequest request, String clientIp) {
        if (request == null) {
            throw new IllegalArgumentException("Invalid request body.");
        }
        if (request.getWebsite() != null && !request.getWebsite().isBlank()) {
            throw new IllegalArgumentException("Invalid submission.");
        }
        InputSanitizer.rejectSingleLineControlChars(request.getName(), "Name");
        InputSanitizer.rejectSingleLineControlChars(request.getCompany(), "Company");
        InputSanitizer.rejectSingleLineControlChars(request.getPhone(), "Phone");
        InputSanitizer.rejectUnsafeControlChars(request.getMessage(), "Message");
        PhoneNumbers.validateOptional(request.getPhone());
        String email = InputSanitizer.normalizeAndValidateEmail(request.getEmail());
        String phone = request.getPhone() == null ? "" : request.getPhone().trim();
        synchronized (locks.lockFor(email)) {
            if (transactionManager != null) {
                return new TransactionTemplate(transactionManager).execute(status -> persistContact(request, clientIp, email, phone));
            }
            return persistContact(request, clientIp, email, phone);
        }
    }

    private ContactSubmission persistContact(ContactRequest request, String clientIp, String email, String phone) {
        String normalizedPhone = com.omoikane.api.common.dto.PhoneNumbers.normalize(phone);
        if (repository.existsByContactDetails(email, phone)
                || (!normalizedPhone.isEmpty() && repository.existsByNormalizedContactDetails(email, normalizedPhone))) {
            throw new DuplicateContactException();
        }

        ContactSubmission submission = new ContactSubmission();
        submission.setName(request.getName() != null ? request.getName().trim() : null);
        submission.setEmail(email);
        String company = request.getCompany() != null ? request.getCompany().trim() : null;
        submission.setCompany(company == null || company.isEmpty() ? null : company);
        submission.setPhone(phone.isEmpty() ? null : phone);
        submission.setMessage(request.getMessage() != null ? request.getMessage().trim() : null);
        submission.setClientIp(clientIp);

        try {
            submission = repository.saveAndFlush(submission);
        } catch (DataIntegrityViolationException exception) {
            if (exception.getMostSpecificCause().getMessage() != null
                    && exception.getMostSpecificCause().getMessage().contains("uq_contact_submissions_contact_details")) {
                throw new DuplicateContactException();
            }
            throw exception;
        }
        log.info("Contact submission saved [id={}]", submission.getId());

        emailOutbox.enqueueContact(submission.getId());

        return submission;
    }
}
