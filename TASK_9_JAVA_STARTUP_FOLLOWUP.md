# Task 9 — follow-up startup refinement

**Prepared and locally verified; not yet deployed.** The selected change unpacks the Spring Boot executable during the Docker build and copies its thin application JAR plus unchanged dependency libraries into the runtime image. Startup still uses `java -jar /app/app.jar` with the existing C1 setting. The application Java code, POM, database checks, workers, nonroot runtime user, port and environment stay unchanged. No extra heap setting is selected.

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

`backend/Dockerfile` extracts at build time, preserving the nonroot user and existing entrypoint. `backend/scripts/verify-postgres.sh` accepts an optional local runtime JAR while keeping its loopback listener and explicit test configuration. `backend/scripts/benchmark-startup.py` reproduces both comparisons. The CI browser step now runs the actual built container with **0.15 CPU and 512 MiB** limits against disposable PostgreSQL 18; CI and the live deployment must pass before the packaging is reported as applied.

The existing Render deployment remains on main `93aa7cc3148cfb6781b4e738774ee298af2884ff`. The packaging trial needs the exact tested review commit, with auto-deploy/sync paused and the existing prelaunch database/strict TLS/worker suppression unchanged. No merge, upgrade or new migration is part of this change. Rollback means redeploying the previous known good commit with the same existing settings. Actual after-change timing will be recorded separately; Free-plan platform wake-up remains outside the package layout.

Primary reference: [Spring Boot 3.5 efficient deployments](https://docs.spring.io/spring-boot/3.5/reference/packaging/efficient.html). This is a build layout change, not lazy initialization or removal of startup checks.
