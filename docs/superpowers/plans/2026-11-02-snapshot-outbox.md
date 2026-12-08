# Persistent Snapshot Outbox Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans inline with test-driven development.

**Goal:** Keep unsent snapshots on disk and batch them into the next regular upload with a 2-second network timeout.

**Architecture:** Lua owns a bounded two-slot durable outbox; the existing bulk endpoint accepts up to four snapshots and returns item receipts. Receipts are inserted atomically with existing D1 snapshot changes.

**Tech Stack:** Lua 5.3/5.4, native HTTP / legacy curl, Worker/Durable Object/D1, Node 24/pnpm 10.5.

**Spec:** `docs/superpowers/specs/2026-11-02-snapshot-outbox-design.md`

## Global Constraints

One upload request per existing normal trigger, timeout 2000 ms, at most four snapshots and 1 MB/request; outbox at most 256 snapshots / 16 MB; no silent eviction, timed retries or additional network-error diagnostics. Preserve legacy APIs, separate career/account/API data, keep failed items until acknowledgment/quarantine, and preserve concurrent photo work. No deployment or push.

## Review Focus

Lost responses after commit, partial commits, missing acknowledgments, corruption/write failure during local persistence, and cross-career restart/load changes must never remove unacknowledged data or overwrite a newer server snapshot.

## Task 1: Durable server receipts and batch ingestion

Files: new migration `0015_snapshot_receipts.sql`, `apps/backend/src/worker/index.ts`, `apps/backend/tests/careers.integration.mjs`.

Interface: existing bulk endpoint accepts `{ snapshots: [{ id, players }] }`; returns `{ success: true, results: [{ id, success, status?, code? }] }`. Four-item limit; authentication/rate/1 MB body limits unchanged.

- [x] Add integration assertions for batch history and replay after newer data; run red against isolated migrated local state.
- [x] Add receipt schema and optional receipt argument to `upload`; atomically insert receipts, return existing acknowledgments before old-date checks, reject digest conflicts. Implement ordered per-item batch processing and stop on temporary failures.
- [x] Run the full career regression, receipt rollback probe and backend typechecks.

## Task 2: Lua persistent outbox

Files: `apps/frontend/lua-scripts/client-script.lua`, `apps/frontend/tests/lua-diagnostics.lua`, `apps/frontend/tests/lua-diagnostics.mjs`.

Interface: serialize cache `{format, namespace, generation, entries:[{id,date,body,blocked?}]}` into alternating files; submit raw encoded player bodies using Task 1's envelope/results.

- [x] Replace timed-retry behavior assertions with outbox/restart/ack/isolation/corruption/limit tests, observe red.
- [x] Implement queue loading/persistence, bounded batching, partial acknowledgments/quarantine, natural-trigger-only sends and 2000 ms timeout; retain Retry-After and diagnostic redaction.
- [x] Run Lua simulation, frontend UI tests/typecheck/build and the local API suite.

## Task 3: Documentation and review

- [x] Rewrite retry documentation around the final outbox behavior, release ordering, cache limits/location, synchronous timeout and legacy curl limitations.
- [x] Independently review; address findings with regression tests; record verification and clean task-created temporary state.

## Execution record

User's latest request supersedes timed retries. Implementation continues in the same checkout/branch; no additional worktree. Existing silent-retry changes form the starting state; unrelated photo changes remain untouched. Use system temporary storage for runtime/database fixtures and remove it after verification.

Red-green evidence: the initial batch API regression failed with HTTP400 against the old array-only endpoint. The first outbox template regression failed because unrelated events still retried. A later disk-write/reexecution regression failed before preserving the prior same-namespace in-memory queue. Independent review found malformed item payload/date validation could reject valid siblings; its mixed malformed/valid API regression failed with request-wide400, then passed after per-item validation and safe ordering.

Task 1/2 verification: actual Lua5.4 template simulation passes, including two-slot restart/truncation recovery, key/API/game/career isolation, partial and malformed acknowledgments, quarantine, independent count/byte caps, normal-trigger-only requests, 2000ms timeout, Retry-After restart/curl headers, reentrancy and in-flight save cancellation. Node independently parses actual outgoing/cache JSON and confirms three original snapshot dates. Disposable migrated Worker/D1 career suite passes with receipt payload conflicts, older committed replay after newer data, no duplicate history/player-change notifications, malformed item isolation, and an injected receipt-insert SQL failure proving atomic rollback and stop-before-later-date behavior. Legacy Worker integration (200-player uploads, authentication, WebSocket/session/key changes) passes. Backend typecheck and dry-run bundle pass. Frontend19/19 tests and TypeScript/production build pass; pre-existing bundle size/tooling warnings remain.

Ruling: the shared photo work initially blocked frontend compilation because notifications may omit player_id. The only additional photo-related change made here is accepting null/undefined in PlayerAvatar's prop type, matching its existing URL resolver and placeholder behavior. This resolved the compile error without altering photo loading. All other concurrent photo source/config/tests/assets were preserved.

Independent review confirmed the malformed-item fix and found no remaining material outbox/receipt finding. Final cleanup and any last receipt-sync metadata regression remain to be recorded below. No commits, pushes, or production operations have been performed by this task. Native HTTP is still synchronous and actual Windows/game-device testing remains unperformed.

Final regression: acknowledging an already committed receipt originally left a stale career sync error. The new assertion failed with the old-date error still present, then passed after refreshing only `last_attempt`/`last_error` on matching receipt replay. Player state, game date, history, upload counts and player-change notifications stay unchanged. The final full career and legacy Worker integration suites both pass; final backend typecheck/dry-run bundle pass. Frontend19/19 and its final production build pass, and the independently rerun actual-template Lua suite passes. Whitespace check passes.

Task-created disposable API processes were stopped; temporary Lua runtime, databases and logs were removed. Changes remain uncommitted locally alongside the preserved concurrent photo work. Release requires receipt migration/API first, then the dashboard and a freshly copied script; this task performed no deployment.


## Production release — 2026-11-03

User explicitly authorized deployment. D1 was backed up privately and migration0015 was applied. A concurrent photo release b960eed replaced the first publication, so the final release was rebuilt from that now-published photo baseline plus the tested outbox changes, preserving both features. Final API version `aae2633f-2467-44a1-b73c-eee4c5fcfca0`; frontend version `3ddb61ab-5b36-4c52-b310-4aec97ef299f`.

Live verification passed: API health; served Get Started bundle contains script2026.11.02.2, the local outbox and2000ms timeout; a disposable real account passed same-origin registration/login, two-date batch ingestion, committed receipt replay, two history observations and unchanged notification count. Disposable verification accounts were removed. Private D1 backup and exact deployed source/manifest are retained under the Codex backup cache, outside Git. No production user credentials were printed or committed. Only this feature's source/tests/docs are committed; concurrent follow-up photo edits are preserved separately. Users must refresh the dashboard and recopy/re-execute their Lua script to enable the new behavior.
