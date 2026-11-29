# Omoikane Backend Form Latency Optimization Report

**Date:** 29 November 2026  
**Branch:** `perf/backend-form-latency` (branched from `origin/main` `b3c0127`)  
**Target Live Baseline:** `30ac5e1f4194c9ad98a23f2a43c9ba3bcac354fd` on Render Free Singapore (`omoikane-api`, `srv-dbpjehei0phs73ac8s0g`, deployment `dep-dc5vnid6e07s73cah3k0`)  
**Status:** Local & isolated verification complete; **not merged and not deployed live** pending owner review and GitHub Actions Docker verification (`0.15 CPU / 512 MiB`).

---

## 1. Repository & Deployment Reference Audit

Before editing or benchmarking, repository refs were checked against the handoff sheet:

- **GitHub `origin/main` drift noted:** The handoff listed `main` at `93aa7cc` and PR #65 unmerged. Current `origin/main` is `b3c0127` (`Merge pull request #65` from `655d3ad`, whose code tree includes `30ac5e1` extracted-package layout in `backend/Dockerfile` plus `render.yaml` `JDK_JAVA_OPTIONS=-XX:TieredStopAtLevel=1`).
- **Live Render & Neon target preserved:** `https://omoikane-api.onrender.com` remains untouched (`30ac5e1`), backed by Neon branch `br-falling-poetry-aoabyynd` (`neondb`). No live database migrations, record writes, deletes, emails, or deploys were performed.
- **Confirmed Vercel frontend endpoints:** Live components (`ContactForm.jsx`, `ApplyForm.jsx`, `NewsletterSubscriptionForm.tsx`, and `next.config.mjs`) default in production directly to `https://omoikane-api.onrender.com/api/contact`, `/api/careers/apply`, and `/api/subscriptions`.
- **Environment access limitations (disclosed upfront):** Render CLI/API tokens, live Render runtime log streams, Neon CLI/API credentials, Resend credentials, `docker`, and `gh` CLI are absent in this local macOS environment. Live `0.15 CPU / 512 MiB` container verification runs on PR CI (`.github/workflows/backend-tests.yml`) rather than local Docker.

---

## 2. Live Measured Baseline (Unmodified Live Service `30ac5e1`)

| Probe | Timing / Output | Notes |
|---|---|---|
| Live Idle Cold Wake (`GET /actuator/health` after >5.5h idle, `2026-11-29T16:00:48Z` -> `16:01:53Z`) | **TTFB `64.574 s`**, **Total `64.575 s`**, HTTP `200` (`{"status":"UP","groups":["liveness","readiness"]}`) | Network/DNS/TLS took `0.124 s`. Down from `91.754 s` prior C1-only baseline (`idle-baseline.json`). |
| Live Warm Health #1 / #2 (`21:32 IST`) | **`0.290 s` / `0.231 s`**, HTTP `200` | Proves warm network + Neon query latency is sub-300 ms from external client. |
| Live Warm CORS Preflight (`OPTIONS /api/contact`) | **`0.413 s`**, HTTP `200` | Origin `https://omoikane-innovations-3h7t.vercel.app`. |

### Where the ~64.58 s Cold Wait Goes

Combining live idle measurement (`64.575 s`) with the recorded `30ac5e1` Render startup log (`release-evidence/TASK9_20261129/extracted-live-verification.json`):
1. **Render wake + container resume overhead:** `~10–13 s` (difference between `64.575 s` live wake and `51.504 s` Spring `Started` log / `54.58 s` process uptime).
2. **JVM bootstrap to `Starting OmoikaneApiApplication`:** `~8.3 s` (`10:18:57.457Z` -> `10:19:05.750Z`).
3. **Spring context, JPA repository scan, Tomcat init, Hikari connect & Flyway `DbValidate` (`0.309 s`):** `~20.6 s` (`10:19:05.750Z` -> `10:19:26.350Z`).
4. **Hibernate `EntityManagerFactory` init + Security + Actuator + Tomcat start:** `~25.7 s` (`10:19:26.350Z` -> `10:19:52.143Z`).
5. **Form POST + PostgreSQL transaction once awake:** `< 0.5 s` warm (`20–30 ms` DB commit locally; `~0.23–0.41 s` over live internet).

**Conclusion:** Database queries and outbox inserts are **not** the bottleneck. The dominant modifiable bottleneck is **CPU-bound class loading/verification and framework initialization under Render's `0.15 CPU` cap** (`~51.5 s` JVM/Spring work), compounded by silent wait UX when a visitor submits before Render finishes waking.

---

## 3. Local Profiling & Bottleneck Evidence

Measured locally on **OpenJDK Temurin `21.0.13+9`**, loopback **PostgreSQL `16.15`**, `SPRING_PROFILES_ACTIVE=prod`, and container-equivalent flags `JDK_JAVA_OPTIONS="-XX:TieredStopAtLevel=1 -XX:ActiveProcessorCount=1 -XX:MaxRAM=512m"`:

- **Base JDK CDS absent/unused without AppCDS + `18,264` classes loaded at startup** (`jdk.ClassLoadingStatistics` in JFR profile `/tmp/omoikane-baseline-run-4.jfr`).
- **JFR CPU samples** (`113` profile samples on baseline): heavy concentration in Spring bean/classpath scanning (`JarFile.getEntry`, `BuiltinClassLoader.loadClassOrNull`, `SpringFactoriesLoader`, `SignatureParser`, `InnerClassLambdaMetafactory`, Hibernate/ANTLR4 `ParserATNSimulator`).
- **49 GC pauses during baseline startup (`618.77 ms` total pause locally):** Under `MaxRAM=512m` + `ActiveProcessorCount=1`, HotSpot ergonomics selected `UseSerialGC` with `InitialHeapSize = 8.0 MiB` (`MaxHeapSize = 128.0 MiB`), repeatedly triggering heap resizes while loading Spring/Hibernate classes.
- **Unnecessary `UserDetailsServiceAutoConfiguration` overhead:** Logs showed `Using generated security password: ...` and initialized `inMemoryUserDetailsManager` even though `AdminController` validates `X-Admin-Key` directly and `SecurityConfig` is stateless.
- **CORS omitted on `/actuator/health`:** Pre-flight `OPTIONS /actuator/health` returned `403` on baseline.
- **Spring AOT (`process-aot`) rejected intentionally:** Static AOT bakes `@ConditionalOnProperty` (`EmailDeliveryWorker`, `RetentionJob`) at build time, which would break runtime `APP_EMAIL_WORKER_ENABLED` / `APP_RETENTION_ENABLED` controls.

---

## 4. Implemented Changes

### Backend (`perf/backend-form-latency`)

1. **Offline Static AppCDS Archive + `-Xms64m` ([`backend/Dockerfile`](backend/Dockerfile))**
   - Keeps `-Djarmode=tools ... extract` extracted runtime layout (`30ac5e1`).
   - Adds an offline build-time AppCDS training + archive dump step using `eclipse-temurin:21-jre` without needing any build-time PostgreSQL database (`-Dspring.context.exit=onRefresh` with `hikari.initialization-fail-timeout=-1`, `flyway.enabled=false`, `ddl-auto=none`, `hibernate.boot.allow_jdbc_metadata_access=false`, `jdbc:postgresql://127.0.0.1:1/unused`).
   - Dumps a single self-contained `/app/application.jsa` with `-Xshare:dump -XX:+UseSerialGC -Xms64m -XX:MaxRAM=512m` matching Render Free container memory/GC ergonomics, deletes `/tmp/classes.lst`, sets ownership `10001:10001`, and launches via:
     `ENTRYPOINT ["java", "-Xms64m", "-XX:SharedArchiveFile=/app/application.jsa", "-jar", "/app/app.jar"]`.
   - Runtime Flyway migration validation (`true`), Hibernate `ddl-auto=validate`, full JVM bytecode verification, non-root `USER 10001:10001`, and `@ConditionalOnProperty` workers remain 100% intact.
   - Measured AppCDS hit rate (`-Xlog:class+load`): **`90.2%` (`15,394 / 17,060` loaded classes loaded from memory-mapped `application.jsa`, including `10,174` framework/app classes)**. Cross-tested cleanly across runtime GC/tier switches (`G1GC` and without `-XX:TieredStopAtLevel=1`).

2. **Exclude Unused `UserDetailsServiceAutoConfiguration` ([`OmoikaneApiApplication.java`](backend/src/main/java/com/omoikane/api/OmoikaneApiApplication.java))**
   - Excludes `UserDetailsServiceAutoConfiguration.class` because authentication uses `X-Admin-Key` + stateless security rules. Eliminates unused `inMemoryUserDetailsManager` + `SecureRandom` dev-password warning at startup.

3. **Allow CORS `GET`/`OPTIONS` on `/actuator/health` ([`SecurityConfig.java`](backend/src/main/java/com/omoikane/api/common/config/SecurityConfig.java))**
   - Registers `/actuator/health` (`GET`, `OPTIONS`, configured `allowedOrigins`, `maxAge=3600s`) alongside existing `/api/**` CORS rules.

### Frontend Perceived-Latency & Resilience UX (`frontend/`)

Implemented with **zero layout changes at rest** and **zero Home/background timer pings**:

- **[`frontend/src/lib/backendWarmup.js`](frontend/src/lib/backendWarmup.js):**
  - `warmBackendApi(baseUrl)` sends at most one `GET ${API_BASE_URL}/actuator/health` (`mode: 'no-cors'`, `cache: 'no-store'`) per `4-minute` in-memory cooldown (`sessionStorage`/`localStorage` stay completely untouched).
  - `fetchWithTimeout` enforces a `75 s` `AbortController` deadline without cutting off legitimate cold Render boots prematurely.
- **[`frontend/src/hooks/useSlowSubmissionNotice.js`](frontend/src/hooks/useSlowSubmissionNotice.js) & [`BackendWakeNotice.jsx`](frontend/src/components/shared/BackendWakeNotice.jsx):**
  - Reveals a polite `aria-live="polite"` idle-wake status note only if submission remains pending beyond `3.5 s` (warm submissions finish in `< 0.5 s` with zero UI change).
- **Wired into [`ContactForm.jsx`](frontend/src/components/features/contact/ContactForm.jsx), [`ApplyForm.jsx`](frontend/src/components/features/apply/ApplyForm.jsx), and [`NewsletterSubscriptionForm.tsx`](frontend/src/components/layout/footer/NewsletterSubscription/NewsletterSubscriptionForm.tsx):**
  - `/contact` and `/apply` warm once on mount and on focus if stale (overlapping the backend's idle boot with visitor typing time).
  - Footer newsletter warms only on focus (`onFocusCapture`), avoiding wasted wakes on casual homepage views.
  - Handles HTTP `502`/`503`/`504` and `AbortError` cleanly with a retry prompt while preserving all validation, honeypot, rate-limit, duplicate-check, and privacy behaviors.

---

## 5. Before / After Benchmark Results (Local Loopback PostgreSQL, `ActiveProcessorCount=1`, `MaxRAM=512m`)

Interleaved 4-pair comparison (`bench_final.py`, baseline `30ac5e1` extracted vs candidate with AppCDS + `-Xms64m` + exclusions):

| Metric | Baseline Median (4 runs) | Candidate Median (4 runs) | Delta |
|---|---:|---:|---|
| TCP port listen (`tcp_s`) | `19.868 s` | **`10.076 s`** | **-49.3%** |
| `/actuator/health` HTTP 200 (`health_s`) | `20.288 s` | **`10.613 s`** | **-47.7%** |
| Spring `Started` log (`spring_s`) | `18.616 s` | **`8.633 s`** | **-53.6%** |
| Process uptime at ready (`proc_s`) | `19.863 s` | **`10.065 s`** | **-49.3%** |
| Resident Set Size (`rss_mib`) | `230.7 MiB` | **`217.45 MiB`** | **-13.25 MiB** (`~294 MiB` below `512 MiB` cap) |
| First `POST /api/contact` (`c1_ms`) | `562.5 ms` | `483.75 ms` | Warm `29.15 ms` |
| Warm `POST /api/contact` (`c2_ms`) | `26.85 ms` | `29.15 ms` | Parity |
| Warm `POST /api/subscriptions` (`s2_ms`) | `21.55 ms` | `20.70 ms` | Parity |
| Warm `POST /api/careers/apply` (`a2_ms`) | `27.65 ms` | `27.00 ms` | Parity |
| `OPTIONS /actuator/health` CORS | `403` (blocked) | **`200`** (`Access-Control-Allow-Origin` present) | Fixed |

### Honest Live Expectation on Render Free (`0.15 CPU`)

- Local runs use unthrottled single CPU scheduling rather than Linux cgroups `0.15 CPU` duty-cycling; PR CI's `.github/workflows/backend-tests.yml` tests the built Docker container under `--cpus=0.15 --memory=512m`.
- Because `~10–13 s` of the observed `64.575 s` live wake is Render container wake/network overhead, **cutting only the JVM/Spring initialization slice (~51.5 s) by ~48–54% cannot by itself eliminate Render's container wake floor**. Expected cold backend startup if submitted instantaneously without form typing lead-time moves into the **`~35–45 s`** range (to be verified live only after deploy), **while deliberate form pre-warm overlaps that startup with visitor form filling (~15–45 s)** so visitors clicking Submit after filling fields typically experience warm `< 0.5 s`–few-second saves.
- Image size trade-off: `application.jsa` adds `~101 MiB` to the runtime container layer.

---

## 6. Verification Executed After Final Edits

1. **Backend Unit & Slice Suite (`./mvnw --batch-mode test package`):** **`89 / 89` passed (`Failures: 0, Errors: 0, Skipped: 0`)**, including added [`OmoikaneApiApplicationTests.healthEndpointAllowsConfiguredCorsOriginForWarmupProbes`](backend/src/test/java/com/omoikane/api/OmoikaneApiApplicationTests.java).
2. **PostgreSQL Readiness IT (`./mvnw -Dtest=PostgresReadinessIT test` against loopback `omoikane_readiness`):** **`7 / 7` passed** (Flyway V3->V5 upgrade, atomic rollback, `SKIP LOCKED` concurrency, API persistence).
3. **Frontend Static Checks:** `npm run lint`, `npx tsc --noEmit`, `node scripts/verify-indexing.mjs`, `npm test`, and `npm run build` (**`271/271` routes**) all passed (`exit 0`).
4. **Browser Warm-Up & Workflow Verification:**
   - Custom Playwright warm-up drill (`verify_warmup_experiment.mjs`): verified `0` pings on Home load until newsletter focus (`1` ping), deduplication across SPA navigation + multiple field focus with `0` `localStorage`/`sessionStorage` usage, `3.5 s` slow-wake notice display/cleanup, and `503` retry recovery.
   - `frontend/scripts/verify-business-workflows.mjs`: passed across `375px`, `1440px`, admin memory/dialog security, and cookie preferences.
5. **Integrated Browser -> AppCDS Candidate Backend -> PostgreSQL (`verify-integrated-api.mjs`):**
   - Verified `[cds] Opened archive .../application.jsa.`, `201`/`409` Contact persistence, `201` multipart PDF Careers application, `201`/`200` Newsletter persistence, Admin verification & exact resume byte download (`contacts=1, careers=1, subscribers=1, outbox_jobs=4` committed in PostgreSQL).

---

## 7. Rollback & Safe Next Actions

- **Rollback (Backend Docker / App):** If live `0.15 CPU` or `512 MiB` shows any unexpected issue, re-deploy Render commit `30ac5e1f4194c9ad98a23f2a43c9ba3bcac354fd` (`dep-dc5vnid6e07s73cah3k0`) in Render dashboard (1-click rollback), or revert this PR commit cleanly (`git revert <commit>`). No database schema changes were made.
- **Suggested Owner Review Flow:**
  1. Review this PR and inspect the `.github/workflows/backend-tests.yml` CI run (`docker build` + `--cpus=0.15 --memory=512m` E2E verification on GitHub Ubuntu runners).
  2. Note coordination: Frontend UI refinement PR **#78** modifies `.module.css` and unrelated visual components; this PR touches **zero** files modified in PR #78, so both PRs merge cleanly in either order.
  3. After owner approval and merge/deploy, run one cold `/actuator/health` probe + disposable fixture form test to confirm live Render Free `0.15 CPU` cold TTFB and form response time.

