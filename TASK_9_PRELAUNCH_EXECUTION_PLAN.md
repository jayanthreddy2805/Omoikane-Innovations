# Task 9 — prelaunch execution result and next test gate

**Latest live update — 29 Nov 15:49:56 IST:** requested build-time extraction is deployed as `30ac5e1f4194c9ad98a23f2a43c9ba3bcac354fd` via `dep-dc5vnid6e07s73cah3k0`. Java application/POM and the C1 option are unchanged; startup was 51.504s, down from the earlier C1 deployment's 73.698s. Health, CORS and unauthenticated Admin denial passed at 15:51:30 IST. Free compute and paused deploy/sync controls were verified. [Current evidence](release-evidence/TASK9_20261129/extracted-live-verification.json) · [Follow-up report](TASK_9_JAVA_STARTUP_FOLLOWUP.md).


**Original 28 Nov rollout completed:** existing Render service initially ran `93aa7cc3148cfb6781b4e738774ee298af2884ff` via `dep-dc5dlih5efls73f4p020`, live **28 Nov 2026 at 19:18:13 IST**. V5 applied once at startup and matched checksum `-1392285325`. Health and allowed/untrusted-origin checks passed at 19:19:41 IST. Existing business data is unchanged; separate production remains V1–V3.

[Current release report](TASK_9_BACKEND_RELEASE_READINESS.md) · [Safe live verification receipt](release-evidence/TASK9_20261128/prelaunch-live-verification.json).

Auto-deploy remains off, Blueprint auto-sync paused and the Free plan unchanged. The saved strict TLS and email/retention suppression configuration was used for the new deployment. Fresh secret reopening was blocked by automatic review and was not bypassed; startup/schema/health verification proceeded safely.

## Free-plan startup tuning

Both requested tuning stages are applied. The first C1 stage reduced observed Render application startup to 73.698s and later showed an actual idle resume of 69.509s application / 91.754s full health request. The current build-time extraction stage logs 51.504s application startup, with the same C1 flag and unchanged Java/POM. [Follow-up results](TASK_9_JAVA_STARTUP_FOLLOWUP.md) include local comparisons and the successful actual-container CI test under 0.15 CPU / 512 MiB. A full idle wake after extraction remains unmeasured.

## Next stage: labelled form and email tests

1. [The public-form test is prepared](release-evidence/TASK9_20261129/PREPARED_FORM_TEST.md) with three disposable dummy records, a generated résumé and exact cleanup limits. No real person's email is required for this non-delivery phase.
2. Obtain approval for that fixture creation/cleanup scope before submitting. Keep delivery suppressed; verify persistence, duplicates, consent/opt-out and that the four generated jobs remain held with zero attempts.
3. Confirm the owner's Resend account test address separately for later provider delivery. The connected account still lists no domains.
4. Prepare a small, explicitly addressed delivery scope and obtain sender/recipient/configuration approval before enabling delivery or sending; no DNS/domain or production cutover is implied.
5. Complete authenticated Admin/download checks with an authorized session, provider acceptance/arrival and owner sign-off before marking the entire list complete.

No additional deployment is required simply to test the already deployed version. Do not rerun migrations. A new source commit or broader operational change needs review under the owner's approval boundary.

## Recovery and execution references

- Accepted checkpoint: `prelaunch-restore-20261128` / `br-polished-band-aorkbxle`, retained pre-V5 copy in the same private Neon project. It is a branch checkpoint, not a snapshot restore.
- Production snapshot/restore remains separate; snapshot expires **5 Dec 2026, 05:30 IST**. Neither recovery copy is scheduled for deletion by this work.
- [Checkpoint/TLS receipt](release-evidence/TASK9_20261128/prelaunch-checkpoint-and-tls.json), [earlier failed attempts](release-evidence/TASK9_20261128/prelaunch-rollout-attempt.json), [successful live verification](release-evidence/TASK9_20261128/prelaunch-live-verification.json).
- [Earlier exact approved proposal](https://github.com/jayanthreddy2805/Omoikane-Innovations/blob/7d23f8c284aa36f36eca3a8fb9574b6f448f4f12/TASK_9_PRELAUNCH_EXECUTION_PLAN.md), retained for audit. Its pending-deployment statements are superseded by the live result above.

A fresh masked-value read was rejected by automatic review as potentially exposing credentials. No permission workaround was attempted, and that read is not a prerequisite for preparing the next test. Use existing receipts and allowed runtime verification; request owner assistance only if a later necessary check cannot be completed safely.
