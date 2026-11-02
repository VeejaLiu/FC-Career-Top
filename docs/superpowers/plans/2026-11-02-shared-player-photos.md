# Shared Player Photos Pilot Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Restore shared real-player photographs for the current FC 25 squad without browser requests to external photo services.

**Architecture:** Import the current roster's available photographs into frontend static assets, indexed by game version and player ID. The avatar helper returns only catalogued same-origin URLs; unavailable players use the existing silhouette. R2 is not enabled on the account, so this small pilot uses the existing static asset deployment and can migrate later.

**Tech Stack:** React, TypeScript, Vite, Cloudflare Workers static assets, Node.js and Sharp.

**Spec:** User-approved scope in this chat: shared real-player photographs, keyed by game version and player ID; initially current squad only, excluding generated youth players.

## Global Constraints

- Limit the first import to the current FC 25 squad (30 IDs); no full-database crawling.
- Images are shared, contain no account/career identifiers, and are served from our origin.
- Do not substitute another year's photo or fabricate images for missing players.
- Keep source URLs, hashes and import results in internal records, not user-facing UI.
- Preserve existing data and authentication; deploy only the frontend.
- Use Node 24.22.0 and pnpm 10.5.0; no extra worktree or project-local temporary directories.

## Review Focus

- Missing/generated IDs must use the silhouette without requesting an empty URL.
- Switching versions must never display an FC 25 image as FC 26.
- Five-digit player IDs must retain their full identity.
- Upstream 404/error/placeholder content must not be imported as a photograph.
- Every catalog entry must correspond to a valid deployed image.

## Tasks

- [x] Add behavioral avatar tests: known local photo, missing ID, unsupported/missing version, five-digit IDs and invalid IDs; observe failures against the current implementation.
- [x] Download only current FC 25 squad candidates from EA's observed photo service, inspect actual photographs and generate compact WebP assets plus an internal import record.
- [x] Change the shared helper to resolve catalogued same-origin images and make notification avatars use the existing silhouette for absent URLs.
- [x] Run the frontend regression suite, build, validate every image, and review the diff.
- [x] Deploy the frontend, verify deployed asset responses and the real browser list/detail/notification surfaces; record results.

## Decisions

- Ruling: Use existing Workers static assets for this pilot because R2 requires account enablement. This avoids adding a service for a few hundred KB; later imports require a frontend asset deployment until migrated to R2.
- Ruling: Work on a dedicated branch in the clean existing checkout to respect the user's preference against extra temporary working directories.

## Verification

- Four URL-resolver tests failed against the original SoFIFA URL implementation, then passed with the local catalog.
- Independent review found three live notification consumers missing silhouette handling. Added a rendered-notification regression covering all three event types, known/missing players and FC 25/26; observed RED then GREEN after reusing `PlayerAvatar`.
- Explicitly handle absent URLs in `PlayerAvatar` even after a previous photo failure to prevent empty `src` on component reuse.
- Frontend regression suite: 17/17 passed. TypeScript/Vite production build passed (existing dependency/chunk warnings).
- Independently audited 23 WebP files against catalog IDs, hashes, sizes and internal provenance. Seven failed source responses were excluded. Total image payload: 295,532 bytes.
- Ruling: Full database/all-year coverage, R2 migration and automatic imports remain outside this small pilot; missing/unimported IDs keep silhouettes. Source availability is not proof of reuse permission; no conclusion about rights was made.
- Frontend published as version `a691e497-abd3-4606-95a1-06ad4234af25`, from implementation commit `2512934`. Prior version: `d584f922-6fe3-477e-bee0-b9420a301b2e`.
- Production verification: all 23 image responses were `image/webp` with exact local SHA-256 hashes after deployment propagation. Chrome squad list loaded 23 photos and 7 silhouettes with zero external avatar URLs and zero broken images; the detail page loaded its local photo. The current notification inbox was empty; all three live notification types were verified through rendered-component regression tests rather than synthetic production updates.
- No backend/database changes, no R2 activation. Branch remains local; no shared-branch merge or push was performed.
