package com.omoikane.api.common.config;

import java.time.OffsetDateTime;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Scheduled retention cleanup job. Always registered as a bean so AOT/native images
 * can toggle {@code app.retention.enabled} dynamically via runtime configuration.
 */
@Component
@EnableScheduling
public class RetentionJob {
    private final JdbcTemplate jdbc;
    private final TransactionTemplate transactions;
    private final boolean enabled;
    private final int contactDays;
    private final int applicationDays;

    @Autowired
    public RetentionJob(
            JdbcTemplate jdbc,
            PlatformTransactionManager transactionManager,
            @Value("${app.retention.enabled:false}") boolean enabled,
            @Value("${app.retention.contact-days:0}") int contactDays,
            @Value("${app.retention.application-days:0}") int applicationDays) {
        if (enabled && (contactDays < 1 || applicationDays < 1)) {
            throw new IllegalArgumentException("Retention periods must be positive");
        }
        this.jdbc = jdbc;
        this.transactions = transactionManager != null ? new TransactionTemplate(transactionManager) : null;
        this.enabled = enabled;
        this.contactDays = contactDays;
        this.applicationDays = applicationDays;
    }

    public RetentionJob(JdbcTemplate jdbc, int contactDays, int applicationDays) {
        this(jdbc, null, true, contactDays, applicationDays);
    }

    @Scheduled(cron = "${app.retention.cron:0 0 2 * * *}", zone = "UTC")
    public void purgeExpired() {
        if (!enabled) {
            return;
        }
        if (transactions != null) {
            transactions.executeWithoutResult(status -> deleteExpiredRows());
        } else {
            deleteExpiredRows();
        }
    }

    private void deleteExpiredRows() {
        OffsetDateTime contactCutoff = OffsetDateTime.now().minusDays(contactDays);
        OffsetDateTime applicationCutoff = OffsetDateTime.now().minusDays(applicationDays);
        jdbc.update("DELETE FROM email_delivery_jobs WHERE kind LIKE 'CONTACT_%' AND submission_id IN (SELECT id FROM contact_submissions WHERE created_at < ?)", contactCutoff);
        jdbc.update("DELETE FROM contact_submissions WHERE created_at < ?", contactCutoff);
        jdbc.update("DELETE FROM email_delivery_jobs WHERE kind LIKE 'CAREER_%' AND submission_id IN (SELECT id FROM career_applications WHERE created_at < ?)", applicationCutoff);
        jdbc.update("DELETE FROM career_applications WHERE created_at < ?", applicationCutoff);
    }
}
