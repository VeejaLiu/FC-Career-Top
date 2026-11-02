# WebP-only player photographs

User-approved scope: retain compressed WebP only, remove stored PNG originals,
and make every subsequent automatic import compress before writing to COS.

- Keep the existing Tencent COS bucket, scoped credentials, stable object keys,
  automatic discovery, receipts/sync behavior and static fallback photos.
- Decode validated source PNG in memory, resize without upscaling to a maximum
  256px edge, preserve alpha, encode WebP at quality82, validate and persist only
  WebP. Use bundled WASM codecs in the existing Durable Object; no paid image
  processing service or additional remote storage is needed.
- Convert existing PNG objects at their current keys. COS has versioning disabled,
  so a successful atomic replacement removes the original instead of keeping both.
- Update catalog hashes/sizes after verified writes; retry failed conversion
  without discarding an existing photograph. Invalidate the old image-cache
  namespace and key new responses by photo revision so PNG responses do not linger.
- Verify actual decoding/dimensions/alpha, migration recovery, no PNG writes,
  combined Worker import/read integration, deployed bundle limits, and existing
  authentication/batched snapshot regressions before publishing current combined
  code. Recheck both active production version IDs to avoid concurrent rollback.

## Checklist

- [x] RED → GREEN encoder and storage/migration regression tests.
- [x] Local real Worker/WASM integration and combined regression checks.
- [x] Review, commit and publish backend preserving batched receipts.
- [x] Migrate all stored PNG, verify all COS/catalog responses are WebP and hash-matched.
- [x] Record actual space reduction, remove temporary probe/data and retain only WebP.


## Before publication

- 17 photo/codec/storage/real-Worker WASM tests passed, including same-key legacy
  PNG conversion, no cached PNG response, alpha/dimensions, invalid output refusal,
  encoder-failure preservation and replacement at the storage budget boundary.
- Typechecks and Worker dry-run passed. Bundle: approximately260KiB gzipped.
- Legacy authentication/WebSocket/200-player regression and durable batched
  snapshot/receipt/career regression both passed against a disposable Worker.
- Independent reviewer found no important blocker. The budget-boundary minor was
  fixed and covered by a RED→GREEN regression because conversion reduces space.
- COS console confirms version control is not enabled; no history copy will remain.
- A real source photo was verified as256px transparent WebP:347,910→8,386 bytes.
- Baseline active API is c6231c82-cd8d-476b-b5e8-6e6663927674 and frontend
  3ddb61ab-5b36-4c52-b310-4aec97ef299f; publish from current combined source.


## Final verification

- API version098291ee-881d-491c-a555-c2f91ae5e814 published from8d193ed;
  frontend3ddb61ab-5b36-4c52-b310-4aec97ef299f retained, including snapshot outbox.
- All35 stored PNG originals were atomically replaced at their existing object
  keys; versioning remains disabled. There are58 WebP and0 PNG images.
- Actual storage11,556,943→619,978 bytes (94.6% smaller); average10.69KB/image.
- Every one of58 live revisioned image responses was checked for WebP MIME,
  exact SHA-256/catalog byte length, actual successful WebP decoding and maximum
  256px dimensions:58/58 passed. COS lists46 FC25 objects and12 FC26 objects,
  matching the verified catalog; there are no extra original-copy directories.
- The temporary authenticated maintenance probe was deleted and disposable local
  API stopped. Temporary sample, datasets and logs were removed after verification.
- Future imports refuse PNG writes at both pipeline and COS adapter boundaries;
  source PNG bytes are used in memory only. Legacy conversion support is retained
  for recovery, not as a second storage format.
