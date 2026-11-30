-- Defense-in-depth database isolation: revoke implicit PUBLIC table grants
-- and enable PostgreSQL Row-Level Security on all application tables so only
-- table owners / explicit backend roles can query or mutate stored PII.
REVOKE ALL ON TABLE
    contact_submissions,
    career_applications,
    email_subscribers,
    email_delivery_jobs
FROM PUBLIC;

ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE career_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_delivery_jobs ENABLE ROW LEVEL SECURITY;

