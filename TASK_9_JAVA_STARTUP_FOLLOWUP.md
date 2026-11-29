# Task 9 — follow-up startup refinement

**Applied and verified on the existing Render Free service.** Deployment `dep-dc5vnid6e07s73cah3k0` runs tested review commit `30ac5e1f4194c9ad98a23f2a43c9ba3bcac354fd`, live **29 Nov 2026 at 15:49:56 IST**. The new application startup was **51.504s**, versus **73.698s** in the prior C1 deployment: **30.1% lower in these deployment samples**. The review PR remains unmerged.

 The selected change unpacks the Spring Boot executable during the Docker build and copies its thin application JAR plus unchanged dependency libraries into the runtime image. Startup still uses `java -jar /app/app.jar` with the existing C1 setting. The application Java code, POM, database checks, workers, nonroot runtime user, port and environment stay unchanged. No extra heap setting is selected.

## Measured choices

| Experiment | First healthy response, baseline → candidate | Outcome |
| --- | --- | --- |
| Initial heap 64 MiB, two runs each under approximate small CPU allowance | 91.268s → 86.779s (4.9%) | Not selected: modest gain relative to variation, extra heap setting unnecessary |
| Extracted package, two runs each on one unrestricted CPU | 12.722s → 8.858s (30.4%) | Promising pilot; not a Render prediction |
| Extracted package, one paired low-CPU confirmation | 86.962s → 70.208s (19.3%) | Selected for container CI |

In the low-CPU pair, Spring startup was **76.309s → 64.177s**; CPU used **14.41s → 11.61s**; first local Contact save **3.498s → 2.517s**. Both first saves returned 201 and duplicates 409. This checks useful request handling after readiness rather than deferring initialization. Peak sampled RSS was approximately 228 MiB → 234 MiB, below the modelled 512 MiB allocation.

These local comparisons use Java 21, warm filesystem cache, loopback PostgreSQL 17 and `MaxRAM=512m`/`ActiveProcessorCount=1`. The limited runs approximate 0.15 CPU with process suspension; achieved CPU fractions were about 0.165–0.166. They are not cgroup-equivalent platform measurements. The pilot used a different pinned CPU concurrently with the memory experiment; the limited confirmation followed those trials. Heap GC log pause durations include process-suspension time and are not pure CPU costs. Do not compare the pilot's absolute times with the throttled times.

- [Memory experiment](release-evidence/TASK9_20261129/startup-followup/startup-comparison.json)
- [Extracted pilot](release-evidence/TASK9_20261129/extracted-pilot/startup-comparison.json)
- [Low-CPU confirmation](release-evidence/TASK9_20261129/extracted-limited/startup-comparison.json)

## Actual idle baseline with the already deployed C1 setting

A health request after approximately 30 minutes since our prior probe triggered a new JVM on the existing service. Application startup was **69.509s**; the complete GET returned **200 / UP after 91.754s**, including platform/process/network overhead. This closes the missing idle check from the first tuning stage; it is the baseline before the packaging change. [Receipt](release-evidence/TASK9_20261129/startup-followup/idle-baseline.json).

## Verification and implementation

Byte comparison confirmed **all 42 application resource entries and all 76 dependency JARs are identical** between the original and extracted layouts. Only launch metadata/layout differs. Local PostgreSQL tests passed **7/7**, and browser journeys using the extracted runtime passed Contact/duplicates, multipart Apply, Newsletter/duplicates, authenticated Admin listings and exact résumé download. Synthetic local clusters were removed by their test harnesses; no live submissions or emails were used.

`backend/Dockerfile` extracts at build time, preserving the nonroot user and existing entrypoint. `backend/scripts/verify-postgres.sh` accepts an optional local runtime JAR while keeping its loopback listener and explicit test configuration. `backend/scripts/benchmark-startup.py` reproduces both comparisons. The CI browser step now runs the actual built container with **0.15 CPU and 512 MiB** limits against disposable PostgreSQL 18; That constrained-container check passed, along with all 88 Maven + 7 PostgreSQL tests, backup/restore, runtime TLS preflight and frontend checks on the exact deployed review commit.

## Live verification and rollback

The Render build log confirms build-time extraction; the new process picked up the unchanged C1 flag and reported **51.504s application startup / 54.58s process uptime**. Flyway validated all five existing migrations and reported no migration necessary. No application Java/POM changes, credentials, heap setting, worker activation or database switch accompanied this packaging trial.

At **15:51:30 IST**, health returned **200 / UP**; approved Vercel-origin preflight **200** with the exact allow-origin; untrusted-origin preflight **403** without allow-origin; unauthenticated Admin access **401**. These were read-only GET/OPTIONS checks. Probe durations include executor network overhead and are not claimed as server processing latency. New-instance sampled memory was approximately **258 MiB of 512 MiB**, and the service still reports Free/Singapore, auto-deploy off and Blueprint auto-sync paused.

[Safe live receipt](release-evidence/TASK9_20261129/extracted-live-verification.json) · [Render deployment](https://dashboard.render.com/web/srv-dbpjehei0phs73ac8s0g/deploys/dep-dc5vnid6e07s73cah3k0) · [Backend CI](https://github.com/jayanthreddy2805/Omoikane-Innovations/actions/runs/46251179752) · [Frontend CI](https://github.com/jayanthreddy2805/Omoikane-Innovations/actions/runs/46251179697).

Main remains `93aa7cc3148cfb6781b4e738774ee298af2884ff`; Render is pinned to the tested packaging commit from the unmerged review branch. No merge, upgrade, new migration, live submission or email was performed. Rollback is the previous known-good main commit with the same C1 flag and unchanged prelaunch settings. The first C1 stage's actual idle wake was measured above; **a full idle wake after the packaging change has not yet been measured**. These deployment/startup samples do not guarantee an identical complete wake-up wait; Free-plan platform delay remains outside the package layout.

Primary reference: [Spring Boot 3.5 efficient deployments](https://docs.spring.io/spring-boot/3.5/reference/packaging/efficient.html). This is a build layout change, not lazy initialization or removal of startup checks.
