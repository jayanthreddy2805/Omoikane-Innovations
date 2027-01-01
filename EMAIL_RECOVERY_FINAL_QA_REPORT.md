# Email recovery and final regression — 11 December 2026

## Result and release boundary

Contact, Apply and newsletter submissions on the Vercel website now produce delivered emails through the existing Render backend. Five fresh integration-test messages were confirmed delivered by Resend. These were website submissions, not direct provider test sends.

The backend email worker had been explicitly disabled. Only that runtime flag was enabled; the existing backend image was restarted. No newer backend code, migration, DNS change or custom-domain cutover was released. Images and chatbot work remain parked.

Two repository fixes are proposed for review: repair the frontend lockfile and let leadership profile buttons derive their accessible names from their existing visible text. There are no CSS, layout, photograph, biography or designation changes in this PR.

## Versions verified

| Component | Version / state |
| --- | --- |
| Main and QA base | `008fb6e1e1e4a4deee3c3bd16b35cf615d6ad593` |
| Working branch | `fix/email-recovery-qa-20261211` |
| Tested working code SHA | `ca65d9c3b39cba636c2842d208273c744fa5d959` (before this report-only commit) |
| Live frontend | `https://omoikane-innovations-3h7t.vercel.app/` |
| Vercel deployment | `dpl_zkzKNk7FQLVRDcsmXaSLonZn4FBT`, READY, matching main |
| Existing live backend code | `05b3cda96183aa6572d3741f499c6ef0cf963d67` |
| Render service | `omoikane-api`, free plan, Singapore |
| Configuration restart | `dep-dcdgqce8bjmc738ri95g`, LIVE |
| Restart trigger | Environment updated; **Save and deploy** reused the existing build |
| Restart timestamps | 11 December 2026, 02:06:01–02:06:20 IST |
| Test database | Existing prelaunch branch `prelaunch-api-test-20261110`, `neondb` |

The newer backend changes on main, including V7, have not been deployed or migrated by this work. Local backend test results apply to the QA branch; live delivery evidence applies to the existing deployed backend.

## Findings and fixes

### MAIL-01 — website emails queued with zero attempts

Before: 14 jobs were PENDING, all with zero attempts. The runtime `SPRING_APPLICATION_JSON` contained `app.email.worker-enabled: false`.

Change: set only `app.email.worker-enabled` to `true`, preserving `app.retention.enabled: false`. Save and deploy reused code `05b3cda`; it did not rebuild main. Auto-deploy and hosting tier were not changed.

After: the waiting queue was processed. Two existing Contact admin alerts were delivered. Ten obsolete jobs referenced submissions that no longer existed and were SKIPPED by the existing worker. Two existing confirmation messages were SKIPPED because their recipients were outside the Resend testing allowance. No submission or job was deleted by this work.

Following the three fresh integration submissions, the queue contained 7 SENT and 12 SKIPPED jobs, with no PENDING or FAILED jobs. The five fresh jobs were SENT on their first attempt.

### MAIL-02 — testing sender cannot reach arbitrary applicants

The approved sender remains `onboarding@resend.dev`. Resend permits this sender to reach the account owner's approved test inbox only. All five fresh messages therefore used that same inbox as the form email and admin recipient.

This confirms the integration works in test mode. It does **not** enable acknowledgements to arbitrary public visitors. Those require a verified sender later, as already deferred by the owner. No sender domain or DNS records were changed here. Previously SKIPPED confirmations were not silently redirected or replayed.

### BUILD-01 — clean installation failed

Latest main's Frontend checks run `48639379549`, job `149484433190`, failed at `npm ci`. Both CI and a clean local install reported missing `@emnapi/core@1.11.3` and `@emnapi/runtime@1.11.3` lock entries.

Change: regenerate `frontend/package-lock.json` using the existing package manifest. No direct dependency versions were changed. A fresh `npm ci` then installed successfully.

### A11Y-01 — leadership card label mismatch

Axe reported five `label-content-name-mismatch` violations on `/leadership` at both 375px and 1440px. The explicit `Open profile for …` label overrode the existing card name and designation.

Change: remove that redundant `aria-label` from `LeadershipGallery.js`. Each button derives its accessible name from the visible name and designation and retains `aria-haspopup="dialog"`. No visible content, image or styling changed.

After: no serious/critical axe findings in the final 24 page scans. All five profile dialogs passed open, focus containment, Escape and focus restoration checks at 375px and 1440px.

### QA-01 — scan offscreen footer only after rendering it

The footer uses `content-visibility: auto`. Scanning its offscreen descendants produced false default-color contrast readings, despite correct rendered colors. The regression runner now scrolls the footer into view and waits for fonts and settled rendering before the axe scan; it returns to the top afterward. No contrast rules were disabled and no website colors were changed.

The runner also accepts exact `QA_DEVICES` viewports with touch and DPR settings. The protected interaction runner now covers all five current profiles and uses the current `/careers/electrical` route.

## Live integration evidence

All records below were confirmed **delivered** by Resend. Contact/Apply names and the attachment were clearly labelled TEST ONLY. The newsletter used the approved test inbox. The 700-byte PDF contains synthetic QA text, not an applicant's résumé.

| Website flow | Outbox job | Resend email ID | Result |
| --- | --- | --- | --- |
| Contact acknowledgement | 19 | `01a261ad-a9da-7978-9b43-cdfdcd906035` | Delivered |
| Contact admin alert | 20 | `01a261ad-aaf4-7078-8339-94fc74b6b57b` | Delivered |
| Apply acknowledgement | 21 | `01a261b0-f419-7e20-b89d-a751c5714289` | Delivered |
| Apply admin alert | 22 | `01a261b0-f560-7d96-a743-37bdcfc68157` | Delivered |
| Newsletter confirmation | 23 | `01a261b2-df1d-7ba8-9588-b6c4bff57d4c` | Delivered |

For the warm-server Contact test, outbox creation to provider email creation was approximately 3.73 seconds for the acknowledgement and 4.06 seconds for the admin alert. For Apply it was 2.19 and 2.51 seconds. These are measured queue-to-provider intervals, not a guarantee for cold starts or exact inbox arrival time. The free Render service can still sleep.

The labelled test Contact and Apply records and the approved inbox's newsletter subscription remain in the prelaunch database. No cleanup/deletion was performed.

## Regression coverage and outcomes

| Check | Outcome |
| --- | --- |
| Clean `npm ci` | Passed after lockfile repair |
| ESLint | Passed |
| TypeScript `tsc --noEmit` | Passed |
| Frontend site contracts, About film-only and security checks | Passed |
| Protected UI decisions | Passed |
| Preview/production indexing checks | Passed |
| Next.js production build | Passed after final source change |
| Backend Maven `verify` | 109 tests, 0 failures, 0 errors |
| Initial route matrix | 252 checks: 12 routes × 21 exact viewports; 0 route/layout failures |
| Final route/accessibility recheck | 36 checks: 12 routes × 3 device configurations; 0 route failures; 0 serious/critical axe findings |
| Local link destinations | 12 checked; 0 failures |
| Contact/Apply success states | 46 cases at 23 viewport sizes; 0 failures |
| Rotation of existing success states | 12 checks; passed |
| Success-state axe checks | 6 scans; passed |
| Reduced-motion success states | 6 cases; passed |
| Protected interactions | Passed at 375px and 1440px, including all five leadership dialogs, department role links, About video, Home carousel and Technology categories |
| Actual live form integration | Contact, Apply and newsletter passed; 5 emails delivered |

The first local backend run hit the environment's JVM self-attachment restriction. The successful run used the installed Byte Buddy Java agent explicitly via Surefire `argLine`; no backend code or test expectations were changed.

The 12 routes were `/`, `/about`, `/expertise`, `/work`, `/leadership`, the three department career pages, `/contact`, `/apply`, `/privacy` and `/terms`. The initial matrix checked status, heading count, page overflow, completed broken images, anchors and runtime errors. Full visual screenshots remain necessary for design judgement; these checks do not replace physical-device testing.

### Device coverage

| Acceptance case | CSS viewport |
| --- | --- |
| Narrow stress | 320×568 |
| Galaxy S8+ | 360×740 |
| iPhone SE | 375×667 |
| iPhone 12 Pro | 390×844 |
| Pixel 3 XL | 393×786 |
| Pixel 7 / Galaxy S20 Ultra | 412×915 |
| iPhone XR | 414×896 |
| iPhone 14 Pro Max | 430×932 |
| iPad Mini | 768×1024 |
| iPad Air | 820×1180 |
| iPad Pro | 1024×1366 |
| iPad landscape | 1024×768, 1180×820, 1366×1024 |
| Desktop | 1280×800, 1440×900, 1920×1080 |
| Breakpoint edges | 767/768/769 and 1023/1024/1025 |
| Extra form-success cases | 344×882 and 540×720 |

Chromium CSS/touch/DPR emulation was used. The final supplemental 412×915 route pass used DPR 3.5. DPR settings for the initial matrix are recorded in `devices.json`. These were not physical-device or WebKit tests.

### Success media dimensions retained

No spacing, type size or media dimensions were changed by this PR. Existing success video uses its full 1280×720 source with `object-fit: contain`. The following measurements passed on both Contact and Apply:

| Viewport | Video width × height | Video top | Header bottom |
| --- | --- | --- | --- |
| 375×667 | 303×170.44px | 123px | 77px |
| 390×844 | 318×178.88px | 123px | 77px |
| 768×1024 | 500×281.25px | 143px | 97px |
| 820×1180 | 500×281.25px | 141.19px | 97px |
| 1024×1366 | 500×281.25px | 104px | 97px |
| 1024×768 | 500×281.25px | 104px | 97px |
| 1180×820 | 500×281.25px | 100px | 97px |
| 1366×1024 | 500×281.25px | 100px | 97px |
| 1440×900 | 500×281.25px | 100px | 97px |

Navigation was visible, the video was not clipped by its ancestors, no horizontal overflow occurred and success focus was retained. The landscape rotation checks verified the existing state without resubmission. The desktop/tablet video top is intentionally close to the header and was preserved.

## Evidence and reproduction

Evidence is under [`QA_EMAIL_RECOVERY_20261211`](QA_EMAIL_RECOVERY_20261211):

- `baseline/route-matrix.json`: initial 252 checks, including the subsequently fixed label finding and offscreen-footer scan artefact.
- `final/route-matrix.json`: final 36 checks after the source/harness fixes.
- `form-success/after/{contact,apply}/`: viewport and rotated screenshots, organized by route and device.
- `form-success/reduced-motion/`: screenshots and measurements for reduced motion.
- `form-success/*/measurements.json`: exact geometry and assertions.
- `devices.json`: initial exact viewport/touch/DPR matrix.

Run from `frontend` after `npm ci` and `npm run build`. Supply installed Playwright/axe modules and a Chromium executable through the existing environment variables when they are not local dependencies:

```bash
npm run lint
npx tsc --noEmit
npm test
node scripts/verify-protected-ui-decisions.mjs
node scripts/verify-indexing.mjs
QA_DEVICES="$(cat ../QA_EMAIL_RECOVERY_20261211/devices.json)" node scripts/verify-final-production-qa.mjs
node scripts/verify-final-protected-interactions.mjs
node scripts/verify-form-success.cjs
REDUCED_MOTION=1 node scripts/verify-form-success.cjs
```

The success-state regression mocks API submissions and sends no emails. The live tests described above were separate, explicitly labelled checks through the approved Vercel website.

## Remaining release decisions

1. Review and merge this PR when ready. The repository fixes are not live until merged/deployed.
2. Enable a verified sender later to deliver acknowledgements to arbitrary applicants/visitors. Keep the existing test sender for now, as instructed.
3. New backend deployment, migration execution and custom-domain/DNS cutover remain deferred. This configuration restart did not perform them.
4. Images and chatbot remain outside this work. No new mobile LCP benchmark, physical-device test or WebKit certification is claimed for this nonvisual fix.
