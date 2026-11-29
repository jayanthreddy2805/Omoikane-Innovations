# Task 9 — prelaunch backend live and verified (29 November 2026 IST)

**The prelaunch backend is live and healthy; the full production acceptance list remains open.** On 29 November, the requested follow-up moved JAR extraction into the build. Render now runs tested packaging commit `30ac5e1f4194c9ad98a23f2a43c9ba3bcac354fd`, with unchanged application Java/POM and the existing C1 flag. Application startup was **51.504s versus 73.698s in the earlier C1 deployment**. These deployment samples do not establish the complete post-packaging idle wake time. [Follow-up measurements and limitations](TASK_9_JAVA_STARTUP_FOLLOWUP.md).

## Current verified state

| Item | Result |
|---|---|
| Render service | `omoikane-api` / `srv-dbpjehei0phs73ac8s0g`, existing Free/Singapore service |
| **Live deployment** | **`dep-dc5vnid6e07s73cah3k0`**, tested **`30ac5e1f4194c9ad98a23f2a43c9ba3bcac354fd`**; application Java/POM unchanged from main `93aa7cc` |
| Deployment time | Started **29 Nov 15:47:45 IST**; **live at 15:49:56 IST** |
| Deploy controls | Service auto-deploy remains off; Blueprint auto-sync remains paused. No Blueprint apply/PR merge issued. |
| Selected database | Existing prelaunch `br-falling-poetry-aoabyynd` / `neondb`; no target switch |
| **Migration** | The original **28 Nov** rollout applied **V5 only**, checksum **`-1392285325`**. The **29 Nov** tuning deploy validated all five migrations and reported no migration necessary. |
| Outbox structure | `email_delivery_jobs` exists, due-job partial index and unique event constraint exist; **0 jobs** at the original 28 Nov verification; no deployed test fixtures have been created |
| Health after new deploy | **HTTP 200 / UP**, checked **29 Nov 15:51:30 IST** |
| Approved website connection | POST/content-type preflight from current Vercel alias: **HTTP 200**, exact allow-origin |
| Untrusted website origin | Same preflight from `https://untrusted.example`: **HTTP 403**, no allow-origin |
| Existing business data | Original 28 Nov before/after fingerprints matched. Today's tuning used no business API writes; this trial did not repeat that aggregate fingerprint |
| Separate production database | `br-plain-brook-aolmdy63`: previously verified V1–V3; today's trial made no target switch or migration there |
| Recovery point | Accepted pre-V5 branch checkpoint `br-polished-band-aorkbxle` retained. It matched source business data before deployment; it is not a snapshot restore. Production snapshot/restore remains separate. |

[Current packaging/live receipt](release-evidence/TASK9_20261129/extracted-live-verification.json) · [Original 28 Nov V5 rollout receipt](release-evidence/TASK9_20261128/prelaunch-live-verification.json) · [Live Render deploy](https://dashboard.render.com/web/srv-dbpjehei0phs73ac8s0g/deploys/dep-dc5vnid6e07s73cah3k0)

## Configuration and verification limits

The current packaging trial selected the tested review SHA without changing any environment values. The existing C1 flag was confirmed in startup logs. Service auto-deploy and Blueprint auto-sync remain off, and the source branch configuration remains main; the runtime is pinned to the tested review commit.

The original 28 Nov approved `verify-full` / `DefaultJavaSSLFactory` JDBC URL and email-worker/retention suppression were saved using **Save only** and read back before the earlier build attempts. The original eleven variable keys were checked before that 28 Nov deployment. During the first 29 Nov C1 trial, the connector merged only the new nonsecret JVM key with `replace=false`; it triggered the same-main-commit deployment. The new startup log explicitly confirms the option was picked up. Unrelated configuration values were not requested or exported. Render then built and started the exact approved commit with the saved configuration. New runtime Hikari connection startup and V5 migration succeeded, followed by live database-backed health checks.

During the earlier 28 Nov rollout, automatic review rejected reopening masked configuration values because they may contain credentials. They stayed masked; no alternative secret extraction was attempted. Verification used the earlier configuration receipt, current key presence, exact deployment/startup logs, schema and HTTP outcomes. No new credential values were read, copied, exported or published.

The credential-free preflight previously passed inside the same runtime-image build: trusted certificate chain, actual-host verification and wrong-host rejection, TLSv1.3 / pgJDBC 42.7.15. A diagnostic query of PostgreSQL's server-side `pg_stat_ssl` showed three matching JDBC backend sessions with `ssl=false`. **This backend view is not used as proof of the external client's TLS state**: PostgreSQL documents backend connection statistics, and Neon documents a proxy between clients and compute. Proxy termination is an inference here, not a separately measured internal topology. See [PostgreSQL SSL statistics](https://www.postgresql.org/docs/current/monitoring-stats.html#MONITORING-PG-STAT-SSL-VIEW), [Neon proxy glossary](https://neon.com/docs/reference/glossary#neon-proxy) and [Neon TLS requirements](https://neon.com/docs/security/security-overview). No security setting was weakened.

Email/retention suppression was part of the saved approved configuration. **No deployed-service test submission, queued test job, provider send or retention operation was executed.** Zero current outbox jobs is not claimed as an independent test of the delivery worker's disabled condition. That behavior remains part of the next approved test stage.

## Test evidence retained

Both workflows passed on the **deployed packaging commit `30ac5e1f4194c9ad98a23f2a43c9ba3bcac354fd`**: [backend](https://github.com/jayanthreddy2805/Omoikane-Innovations/actions/runs/46251179752), [frontend](https://github.com/jayanthreddy2805/Omoikane-Innovations/actions/runs/46251179697). This included all 95 backend tests, PostgreSQL 18 backup/restore and real browser form/Admin/résumé journeys against the actual built image under **0.15 CPU / 512 MiB** limits. Only Docker packaging differs in backend runtime files versus main; no application Java/POM change or extra heap setting was applied.

Both CI workflows also passed on **29 Nov tuning commit `794af3207fe556f8aea9d7b78e5f0d128a179e30`**: [backend](https://github.com/jayanthreddy2805/Omoikane-Innovations/actions/runs/46247482208), [frontend](https://github.com/jayanthreddy2805/Omoikane-Innovations/actions/runs/46247482203). Local candidate-JVM checks passed all 95 tests and isolated browser/Admin/résumé journeys; the packaged application JAR stayed identical during timing comparisons.

The original CI workflows passed on `6e2cfec2bf1e4e463ee6567f3db2660b83a6c61b`: 88 Maven + 7 PostgreSQL tests; PostgreSQL 18 dump/restore; real isolated browser → Spring Boot → database journeys; container build; credential-free runtime TLS and protected frontend checks. Its backend application source/POM/Dockerfile matched the original deployed main `93aa7cc3148cfb6781b4e738774ee298af2884ff` before the packaging follow-up. No application source changed for this successful retry.

## What remains from the owner's list

| Workstream | Status |
|---|---|
| Render backend deployment | **Completed for the approved prelaunch target** |
| Prelaunch V5 | **Applied and verified** |
| Production backup/restore | Earlier root-branch snapshot/isolated restore passed; expiry **5 Dec 05:30 IST** |
| Prelaunch recovery | Verified retained branch checkpoint accepted by owner; child-branch snapshot unsupported, no snapshot restore claimed |
| Deployed Contact / Apply / Newsletter / Admin / résumé journeys | Pending explicitly approved labelled test identities/records and access scope; isolated equivalents already passed CI |
| Provider email | Pending owner test address, recipient/message approval and actual acceptance/delivery verification; current sender is the Resend sandbox |
| Production database V4/V5/cutover and final sign-off | Pending separate owner decisions; production remains untouched |

[The deployed-form fixture plan is prepared](release-evidence/TASK9_20261129/PREPARED_FORM_TEST.md) and needs fixture creation/cleanup approval. That non-delivery phase uses a reserved dummy address and does not require the owner's real email. The Resend account test address is needed separately for a later explicitly addressed delivery test. No DNS/WordPress/custom-domain, frontend UI, chatbot, content/legal-policy or data-deletion change is included.

## Earlier attempts and recovery evidence

The two earlier pinned builds failed before startup with Maven Central HTTP 429. The later successful attempt used the same code, retained caches and unchanged dependencies; no workaround or repository/transport change was required.

[Failed-attempt receipt](release-evidence/TASK9_20261128/prelaunch-rollout-attempt.json) · [Production recovery receipt](release-evidence/TASK9_20261128/neon-recovery.json) · [Prelaunch checkpoint/TLS receipt](release-evidence/TASK9_20261128/prelaunch-checkpoint-and-tls.json) · [Backend/TLS CI](https://github.com/jayanthreddy2805/Omoikane-Innovations/actions/runs/46131480284) · [Frontend CI](https://github.com/jayanthreddy2805/Omoikane-Innovations/actions/runs/46131480246).

Earlier read-only assessments and the exact approved operational proposal remain available in Git history. Their blocked/pending-deployment statements are superseded by this live verification; they do not authorize broader testing or a production database switch.
