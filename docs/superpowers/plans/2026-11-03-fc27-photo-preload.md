# FC27 full photo preload

User authorized attempting all FC27 player portraits, retaining compressed WebP
only in the existing private Tencent COS bucket. Scope is the official FC27
ratings roster, including men and women; unavailable photos are recorded.

The verified FC27 webpage/Next data lists19,789 players over198 pages. The generic
ratings API currently exposes an older/different17,873-player dataset, so roster
enumeration must validate the explicit FC27 page data, IDs, counts and version.

- [x] Collect all official pages and verify19,789 unique player IDs.
- [x] Add a trusted, FC27-only bounded preload RPC: locally downloaded PNG is
  compressed in memory with native Sharp, then only validated WebP is transferred
  to the credential-holding backend. COS credentials remain in Cloudflare Secrets.
- [x] Persist ready/missing metadata in batched statements, retain resumable
  progress, reuse immutable ready photos, obey source throttling and distinguish
  missing portraits from transport/permission failures.
- [x] Add a partial legacy-PNG index so a large ready WebP catalog does not make
  ordinary scheduled job selection scan the full library every minute.
- [x] Test validation, idempotency, bulk failure recovery, query read bounds and
  existing combined receipt/photo behavior; publish from the current combined HEAD.
- [x] Run all verified roster candidates, sample/check completed files and report
  actual success/unavailable/error counts and bytes without claiming missing photos
  were saved. Delete the temporary protected helper and task cache afterward.

No user/career records are changed. The normal automatic-import daily guard remains
in place; this explicit preload bypasses that small incremental guard only through
a temporary authenticated internal service, with at most32 items per call. The
whole verified roster's maximum128KiB/item fits comfortably inside the existing
50GiB operational storage guard. No PNG files are retained on disk or COS.


## Completion — 2026-11-03

- Official FC27 page data:198 pages,19,789 unique IDs, all version/count-checked.
  Snapshot SHA-256:4b81b70d558076aada760fb81e27f3c66dbe222d0bd418a10c7faf725643dae7.
- Every roster ID attempted. D1 FC27 results:11,436 ready WebP,8,353 source
  unavailable (HTTP403 XML, with known-good portrait probes passing),0 transport
  failures. Source-unavailable does not assert the image does not exist; it is
  unreadable from the official published URL and is scheduled for retry.
- Actual COS/catalog bytes126,823,478 (126.82MB). No PNG originals persisted.
-64 random live images passed response MIME, actual WebP decode, max256px, exact
  SHA-256 and byte-size checks. No duplicate image hashes were found.
- Source routine/codec/preload/client tests22/22 passed, backend typecheck/dry-run
  passed, and legacy authentication plus full batched receipt/career regression
  passed. Review cache-corruption and source-denial findings were reproduced RED
  and fixed with atomic cache writes/decoded validation and a health circuit.
- Migration0016 prevents scheduled importer scans over the full ready library;
  real5000-row regression verifies low read count after applying the partial index.
- API3b3ad8bb-e848-4a64-8140-9e3c76982bfe is published from ca40080. Frontend
  and all existing customer/career data remain unchanged. The operator download
  concurrency was bounded/tuned to24; checkpoint/resume was exercised during run.
- Temporary authenticated bulk helper was deleted. Derived WebP cache, source
  page/script downloads, temporary nonce, local databases and logs were removed.
- Full membership/unavailable IDs and aggregate provenance are retained in the
  compact internal data report. COS credentials never left backend Secrets.
