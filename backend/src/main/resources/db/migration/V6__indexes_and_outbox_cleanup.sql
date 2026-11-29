CREATE INDEX IF NOT EXISTS idx_email_subscribers_lower_email
    ON email_subscribers (lower(trim(email)));

CREATE INDEX IF NOT EXISTS idx_email_delivery_jobs_submission
    ON email_delivery_jobs (submission_id, kind);

CREATE INDEX IF NOT EXISTS idx_career_applications_created_id
    ON career_applications (created_at DESC, id DESC);

