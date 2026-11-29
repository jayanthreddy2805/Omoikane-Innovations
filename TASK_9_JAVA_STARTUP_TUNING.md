# Task 9 — free-plan Java startup tuning

> This report describes the first C1 tuning stage. A later packaging trial is now live at 51.504s application startup; see [the current follow-up report](TASK_9_JAVA_STARTUP_FOLLOWUP.md). C1-only idle resume was subsequently measured at 69.509s application startup / 91.754s full health request. Post-packaging idle wake remains unmeasured.

**Applied and healthy on the existing Render Free service.** The same application commit now runs with `JDK_JAVA_OPTIONS=-XX:TieredStopAtLevel=1`. Observed Render application startup was **73.698s**, compared with the earlier **131.501s** sample (**44.0% lower**). The earlier sample was an idle resume; the new sample is deployment startup. These are not identical platform conditions and do not establish a guaranteed end-to-end idle wake time.

**Controlled local comparison:** Median Spring application startup fell from **137.252s to 78.606s (42.7% lower)**. Median first usable database-backed health response fell from **150.492s to 87.935s (41.6% lower)** across three runs per setting. These are local measurements, not a new live wake-up result or an estimate guaranteed for Render.

## Applied setting

The only deployment-setting change in `render.yaml` is:

```yaml
- key: JDK_JAVA_OPTIONS
  value: -XX:TieredStopAtLevel=1
```

It limits the JVM to the lighter C1 compiler, reducing startup compilation work. Java 21 reads this environment option before the existing `java -jar /app/app.jar` entrypoint. The application, dependencies, database validation, security, health checks, workers and Dockerfile are unchanged. This is a reversible low-traffic Free-plan setting: C1-only compilation can reduce peak throughput during sustained CPU-heavy work. That workload has not been load-tested here. Reconsider the setting when moving to larger compute or sustained traffic.

## Existing Render baseline

Read-only logs from 29 November show **131.501s Spring startup / 141.256s process uptime**. CPU usage equalled the **0.15-CPU limit** at both sampled startup minutes. Observed memory remained below the 512 MiB allocation. Hikari connection initialization took about 10.9s; Flyway validated five migrations in 0.596s and found no new migration. CPU saturation supports testing compiler tuning rather than removing schema validation. [Safe baseline receipt](release-evidence/TASK9_20261129/startup-lab/render-baseline.json).

## Controlled comparison

Each run started a fresh JVM using the same packaged JAR and an initialized disposable loopback PostgreSQL 17 cluster. The production profile used explicit local-only configuration, no provider credentials, and disabled email/retention workers. Flyway and Hibernate validation stayed enabled.

Linux CPU affinity fixed the application to one CPU, with SIGSTOP/SIGCONT approximating a small CPU allowance (15ms runnable per 100ms). **Measured achieved CPU was 0.164–0.171**, so this is an approximation of Render's 0.15 limit, not a cgroup-equivalent environment. Both variants used `-XX:MaxRAM=512m` and `-XX:ActiveProcessorCount=1` to model JVM ergonomics; **neither lab option is proposed for deployment**. MaxRAM is not an OS memory limit. Filesystem cache was warm and PostgreSQL local/unthrottled: Render scheduling/image startup, external network, and Neon resume are excluded. Regression processes ran on other CPUs during one tuned run.

| Run | Spring ready (s) | First health UP (s) | CPU used (s) | CPU/wall ratio |
| --- | ---: | ---: | ---: | ---: |
| baseline-1 | 137.252 | 150.492 | 25.63 | 0.170 |
| tuned-1 | 75.940 | 85.470 | 14.00 | 0.164 |
| tuned-2 | 78.606 | 87.935 | 14.50 | 0.165 |
| baseline-2 | 143.994 | 158.050 | 27.06 | 0.171 |
| baseline-3 | 136.056 | 150.206 | 25.63 | 0.171 |
| tuned-3 | 79.676 | 88.830 | 14.68 | 0.165 |

The schema-setup run was excluded. First health timing includes dispatcher initialization and a successful database health response. [Machine-readable results](release-evidence/TASK9_20261129/startup-lab/startup-comparison.json) include the JAR SHA-256, JVM version and full method limitations.

Reproduce on Linux with Java 21, PostgreSQL binaries and an already packaged backend:

```sh
python3 backend/scripts/benchmark-startup.py --pg-bin /path/to/postgres/bin --output /tmp/omoikane-startup-results
```

The script creates and removes only its own temporary local cluster. It filters inherited deployment credentials and Java launcher overrides. Inspect PostgreSQL/tool versions and the achieved CPU ratios when comparing another machine.

## Regression checks with the candidate option

- Maven verify/package: **88 tests, zero failures/errors/skips**.
- Real disposable PostgreSQL: **7 integration tests, zero failures/errors/skips**.
- Isolated browser → actual Spring Boot → PostgreSQL: Contact creation/duplicate rejection; multipart Apply; Newsletter consent/duplicate handling; authenticated Admin listings; exact résumé bytes downloaded successfully.
- Isolated custom-format PostgreSQL backup/restore fingerprint matched.
- Packaged JAR SHA-256 stayed unchanged throughout the comparison. `render.yaml` parsed and comparison confirmed only the new JVM option was added.

[Redacted regression receipt](release-evidence/TASK9_20261129/startup-lab/tuned-regression.json). These checks use synthetic data locally; they do not complete the separately pending deployed-form or provider-email acceptance tests.

## Live result and rollback

The merge-only Render connector update added the one nonsecret key and itself triggered deployment **`dep-dc5v01l6e07s73c83sfg`**. No second deploy trigger was issued. It runs the same **`93aa7cc3148cfb6781b4e738774ee298af2884ff`**, live **29 Nov 2026 at 14:59:37 IST**. No PR merge was needed. The startup log explicitly confirms the JVM option was picked up; Spring reported **73.698s**, process uptime **78.614s**. Flyway validated five migrations and reported the schema up to date; no migration applied.

At **15:00:50 IST**, health returned **200 / UP**, approved Vercel-origin preflight returned **200** with exact allow-origin, and untrusted-origin preflight returned **403** without allow-origin. These were GET/OPTIONS checks, with no form data or emails. Probe timings include executor network overhead and are recorded as observed; they are not claimed as server processing latency. The service remains Free/Singapore, auto-deploy off and Blueprint auto-sync paused. Existing settings were preserved with `replace=false`; unrelated secret values were not requested or exported. Sampled memory was below the 512 MiB limit.

[Safe live verification receipt](release-evidence/TASK9_20261129/startup-lab/render-live-verification.json) · [Live Render deployment](https://dashboard.render.com/web/srv-dbpjehei0phs73ac8s0g/deploys/dep-dc5v01l6e07s73c83sfg). [The original narrow trial scope](release-evidence/TASK9_20261129/startup-lab/live-trial-proposal.json) records the applied setting and rollback.

An actual idle resume after tuning has **not** yet been measured. Render's Free-plan platform wake time remains outside this application setting. On regression, remove only this new key and redeploy the same commit. The low-traffic throughput trade-off remains; do not assume the startup improvement also improves sustained peak throughput.

Both GitHub workflows passed on `794af3207fe556f8aea9d7b78e5f0d128a179e30`: [backend](https://github.com/jayanthreddy2805/Omoikane-Innovations/actions/runs/46247482208), [frontend](https://github.com/jayanthreddy2805/Omoikane-Innovations/actions/runs/46247482203). Later report updates do not change the tested application or JVM setting.

## Primary references

- [Java 21 launcher options](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html#using-the-jdk_java_options-launcher-environment-variable).
- [Spring engineering: JVM startup tuning and throughput trade-off](https://spring.io/blog/2018/12/12/how-fast-is-spring/). This older reference motivates the experiment; the current Java 21 application was measured directly.
- [Render Free service idle behavior](https://render.com/docs/free). Application tuning does not remove Free-plan spin-down or platform startup time.
