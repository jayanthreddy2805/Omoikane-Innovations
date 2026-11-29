# Task 9 — prelaunch execution result and next test gate

**Latest live update — 29 Nov 14:59:37 IST:** the requested single-setting JVM trial now runs the same `93aa7cc3148cfb6781b4e738774ee298af2884ff` via `dep-dc5v01l6e07s73c83sfg`. Application startup was 73.698s; health and CORS checks passed at 15:00:50 IST. Free compute, auto-deploy off and Blueprint auto-sync paused were verified. [Current startup evidence](release-evidence/TASK9_20261129/startup-lab/render-live-verification.json).


**Original 28 Nov rollout completed:** existing Render service initially ran `93aa7cc3148cfb6781b4e738774ee298af2884ff` via `dep-dc5dlih5efls73f4p020`, live **28 Nov 2026 at 19:18:13 IST**. V5 applied once at startup and matched checksum `-1392285325`. Health and allowed/untrusted-origin checks passed at 19:19:41 IST. Existing business data is unchanged; separate production remains V1–V3.

[Current release report](TASK_9_BACKEND_RELEASE_READINESS.md) · [Safe live verification receipt](release-evidence/TASK9_20261128/prelaunch-live-verification.json).

Auto-deploy remains off, Blueprint auto-sync paused and the Free plan unchanged. The saved strict TLS and email/retention suppression configuration was used for the new deployment. Fresh secret reopening was blocked by automatic review and was not bypassed; startup/schema/health verification proceeded safely.

## Free-plan startup tuning

The owner requested a Java startup tuning trial on 29 November. [Measured comparison and exact setting](TASK_9_JAVA_STARTUP_TUNING.md): local median Spring startup 137.252s → 78.606s; first usable health 150.492s → 87.935s. All 95 regression tests and isolated browser journeys passed with the option. The new Render deployment logged 73.698s startup versus the earlier 131.501s idle-resume baseline. A post-tuning idle resume remains unmeasured; the report distinguishes these conditions.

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
