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
- [ ] Review, commit and publish backend preserving batched receipts.
- [ ] Migrate all stored PNG, verify all COS/catalog responses are WebP and hash-matched.
- [ ] Record actual space reduction, remove temporary probe/data and retain only WebP.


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
