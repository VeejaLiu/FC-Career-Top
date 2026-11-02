# FC27 full photo preload

User authorized attempting all FC27 player portraits, retaining compressed WebP
only in the existing private Tencent COS bucket. Scope is the official FC27
ratings roster, including men and women; unavailable photos are recorded.

The verified FC27 webpage/Next data lists19,789 players over198 pages. The generic
ratings API currently exposes an older/different17,873-player dataset, so roster
enumeration must validate the explicit FC27 page data, IDs, counts and version.

- [ ] Collect all official pages and verify19,789 unique player IDs.
- [ ] Add a trusted, FC27-only bounded preload RPC: locally downloaded PNG is
  compressed in memory with native Sharp, then only validated WebP is transferred
  to the credential-holding backend. COS credentials remain in Cloudflare Secrets.
- [ ] Persist ready/missing metadata in batched statements, retain resumable
  progress, reuse immutable ready photos, obey source throttling and distinguish
  missing portraits from transport/permission failures.
- [ ] Add a partial legacy-PNG index so a large ready WebP catalog does not make
  ordinary scheduled job selection scan the full library every minute.
- [ ] Test validation, idempotency, bulk failure recovery, query read bounds and
  existing combined receipt/photo behavior; publish from the current combined HEAD.
- [ ] Run all verified roster candidates, sample/check completed files and report
  actual success/unavailable/error counts and bytes without claiming missing photos
  were saved. Delete the temporary protected helper and task cache afterward.

No user/career records are changed. The normal automatic-import daily guard remains
in place; this explicit preload bypasses that small incremental guard only through
a temporary authenticated internal service, with at most32 items per call. The
whole verified roster's maximum128KiB/item fits comfortably inside the existing
50GiB operational storage guard. No PNG files are retained on disk or COS.
