# Prepared deployed-form test — OI-QA-20261129-V5

**Status: prepared, not executed.** Existing live deployment remains `dep-dc5dlih5efls73f4p020` / `93aa7cc3148cfb6781b4e738774ee298af2884ff`. No source/configuration change, new deployment, form submission, email or data cleanup has been performed for this test.

## Exact disposable fixtures

- Target: Vercel test website → existing Render API → Neon `prelaunch-api-test-20261110` (`br-falling-poetry-aoabyynd` / `neondb`).
- Reserved, non-deliverable fixture address: `omoikane-qa-20261129@example.invalid`; no person's address or personal data.
- At most **one Contact, one Career Application and one Newsletter subscriber**, all labelled **TEST ONLY / OI-QA-20261129-V5**.
- Application: Electronics / Product Engineer (`prod-eng-elec`), empty optional phone, [generated one-page PDF](fixtures/TEST-ONLY-resume.pdf). **836 bytes**, SHA-256 `8ec5ea3f3d9fea123158daa470da6c2979946cdcb6441e8a06a389f048045c5f`. It says it is not a real candidate and has no personal details or qualifications.
- Contact and Career create **four held outbox jobs**. Delivery/retention stay suppressed; newsletter subscription itself has no provider-send implementation.
- [Exact request fields, cases and cleanup limits](form-test-plan.json).

## Verification sequence after approval

1. Recheck live SHA, V1–V5 history, health, zero pre-existing fixture matches and expected queue state. Stop on drift; do not edit secrets or deployment settings.
2. Use the real public forms for successful Contact/Application/Newsletter journeys; no intercept that turns a real request into a mock.
3. Verify Contact duplicate rejection (409), multipart PDF persistence, newsletter consent enforcement, duplicate response (200), unsubscribe, reactivation/token rotation and old-token rejection. API-only negative checks supplement browser validation; do not claim a blocked native-validation submit as an HTTP response.
4. Verify only the new fixture IDs and exact generated résumé byte length/SHA-256 through scoped reads. Do not export existing applicant data or retrieve admin credentials. Authenticated Admin/download verification remains pending an authorized session.
5. Observe the four fixture jobs for at least 30 seconds: all must stay PENDING with zero attempts. This exercises the saved worker suppression; zero pre-test jobs alone is not proof of that behavior.
6. Respect the default five-request/minute application limit: at most three mutating calls per rolling minute, with 65-second pauses between batches. Do not disable or increase the live limit. On an unknown write response, resolve by scoped lookup before retrying.
7. After checks, remove **only** the three newly created disposable fixture rows and their four captured held outbox jobs. Match captured IDs, exact reserved email, run labels and creation window; require PENDING/zero attempts and no pre-existing matches. Use a transaction and stop on ambiguity. No broad email/name-prefix delete, real-record cleanup, token publication or sequence reset.
8. Keep redacted outcome/count metadata and the generated fixture digest only. Do not claim provider delivery or final sign-off.

## Fresh read-only readiness evidence — 29 November

- Exact approved commit remains the latest live Render deployment.
- First health request timed out after 90 seconds while the free instance was waking.
- Logs show successful Hikari start and application startup in **131.501 seconds** (process running for **141.256 seconds**), with no server-failure events found in the checked window. A follow-up health check returned **HTTP 200 / UP at 14:22:30 IST** (`2026-11-29T08:52:30Z`).
- This is a measured cold-start delay, not a promise about every request or physical-device test. A fresh business request after idle still needs testing within an approved scope.
- Before execution: outbox **0**, no attempted/non-pending jobs, and **0** existing Contact/Application/Subscriber matches for the exact fixture address.
- Connected Resend account still returns no domains. Its connector does not expose an account-profile/registration-email read. The owner's Resend test address remains requested for a later delivery test; it is **not needed for these non-delivery dummy form checks**.
- Worker activation, actual emails, production branch changes, schema migrations, new deploys, DNS/domain work and retrieval of masked secrets are excluded.

## Approval boundary

The earlier approved rollout explicitly excluded form submissions. This step asks for permission to create and then clean up these specifically identified **disposable test-only** records in the selected prelaunch workflow. It does not permit deletion of any pre-existing or real records, provider sends or changes to retention policy.
