# Silent Lua Retries Implementation Plan

Superseded by [persistent snapshot outbox](2026-11-02-snapshot-outbox.md); the final implementation has no timed retries.

> **For agentic workers:** Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Recover temporary upload failures without user prompts or repeated notifications.

**Architecture:** Keep one pending encoded snapshot in the existing tracker; check deadlines on career events and issue at most one upload attempt per callback. A terminal failure retains the separate existing diagnostic request with a 2-second cap. Reuse existing backend snapshot comparison/upserts and prove replay behavior with a local integration test.

**Tech Stack:** Lua 5.3/5.4, Live Editor native HTTP / Windows curl, Node 24 and pnpm 10.5, local Cloudflare Worker/D1 tests.

**Spec:** `docs/superpowers/specs/2026-11-02-silent-lua-retries-design.md`

## Global Constraints

- Network failures and HTTP 408/429/502/503/504: three retries after 15/45/120 seconds. Respect Retry-After.
- No prompts, busy waits or new processes. Transient/recovery output suppressed; final diagnostics remain redacted and bounded.
- Cancel pending uploads on save load or tracker replacement. Preserve FC 24–27 and permanent-error behavior.
- Work in the existing checkout on `codex/silent-lua-retries`, honoring the preference against additional work directories. Temporary test state belongs in system temporary storage and is cleaned afterward.
- User explicitly authorized implementation; execute inline without another approval gate. No deployment, push or merge.

## Review Focus

- Frequent events during a pending request must neither bypass the deadline nor reset the attempt budget.
- A timeout may follow a committed upload; identical replay must not duplicate notifications/history.
- Load-preparation and script replacement must cancel old payloads before any later callback can send them.
- Missing/invalid Retry-After values must use normal backoff; valid values must not retry too early.
- Diagnostic failures, curl files and success/failure acknowledgment must not leave the tracker stuck.

## Task 1: Silent bounded retry state machine

Files: `apps/frontend/lua-scripts/client-script.lua`, `apps/frontend/tests/lua-diagnostics.lua`, `apps/frontend/tests/lua-diagnostics.mjs`.

Interface: transport returns status/body/response headers; tracker owns pending body, attempts, due time and last successful body.

- [x] Extend real-template fixtures and add failing assertions for the acceptance/review cases above. Run `test:lua` and confirm failure for immediate diagnostic reporting instead of deferred retry.
- [x] Implement transport metadata and retry classification, state/deadlines, save-load cancellation, quiet transient recovery, and a new script version.
- [x] Run the Lua suite until green, then frontend UI tests, typecheck and build.

## Task 2: Replay regression and release documentation

Files: `apps/backend/tests/careers.integration.mjs`, `docs/USER_GUIDE.md`, `apps/backend/README.md`.

Interface: existing `/api/v1/player/bulk` and career/history/notification reads; no new endpoint/schema expected.

- [x] Add a real local API snapshot replay test proving history and notification counts stay unchanged.
- [x] Run against isolated local migrated Worker/D1 state; if replay fails, add the smallest demonstrated backend fix and rerun.
- [x] Document quiet retries, event-driven timing, legacy curl limitation, and copying the updated script after release.
- [x] Review the final diff, rerun any checks affected by review changes, record outcomes below and remove task-created temporary state.

## Execution record

Plan prepared from the approved chat design. Ruling: keep the existing transport and use deadline checks on career events; no undocumented timer/thread API or new uploader runtime. Ruling: use the existing checkout and a new branch, no extra worktree or persistent scratch directory. Task status and verification results will be recorded here.

Task 1: complete. Red-green evidence: the new real-template test first failed on immediate transient diagnostic reporting; follow-up regressions separately failed on the original snapshot date and noisy diagnostic failure, then passed after minimal fixes. Lua 5.4.8 simulation passes for FC 24–27, including Retry-After seconds/date/clock skew/leap day, exact payload retention, deadline boundaries, exhaustion, cancellation and reentrancy. Existing frontend UI suite 17/17 passes. TypeScript plus production frontend build pass; existing Browserslist/axios/lottie/chunk warnings remain.

Task 2: implementation and integration checks complete. All migrations applied to disposable local state; the real career suite passed with two identical replays, unchanged notification count and three history observations. No backend runtime/schema change was needed. Independent read-only review and independent Lua rerun found no material issue. Ruling: clarify one upload attempt per callback; final diagnostics retain the existing separate 2-second request. No new consecutive upload loop is introduced.

Concurrent automatic-player-photo work appeared in the shared checkout during verification. Its backend runtime/config/package/migration/test changes are unrelated and were preserved. Do not stage or commit them as part of this task. No commit/push/deployment is performed by this task. Windows/game-device testing remains unperformed; synchronous native HTTP and existing curl window behavior remain the documented limits.

Final verification: Lua suite passed again after independent review; final frontend build passed after the diagnostic-date/quiet-report changes; whitespace check passed. The disposable API process was stopped and its temporary state/runtime/build logs removed. Implementation is delivered as local source changes; integration and deployment are outside the authorized implementation scope.
