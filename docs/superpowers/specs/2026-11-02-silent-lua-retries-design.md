# Silent Lua upload retries

Superseded by the user's later local-cache/batch-upload request: see [persistent snapshot outbox](2026-11-02-snapshot-outbox-design.md).

Approved in chat on 2026-11-02: retry network failures and HTTP 408/429/502/503/504 silently, with three retries after 15/45/120 seconds; honor Retry-After; cancel when loading another save; avoid duplicate notifications. Do not retry permanent HTTP errors such as 409.

## Approach

Use a bounded in-memory pending snapshot and the existing career event handler to check deadlines. One upload attempt per event, no sleep or immediate retry loops. The existing separate best-effort diagnostic request (2-second cap) can follow a terminal upload failure. Retain the exact encoded payload while retrying; successful acknowledgment clears the pending task. Suppress transient failure/recovery console output and diagnostic reports until the retry budget is exhausted. Permanent failures report once through the existing redacted diagnostic endpoint.

Continuous synchronous retry loops would lengthen game stalls. An external persistent uploader would require another runtime/process and broader installation changes. Event-driven retries fit the existing Lua APIs and FC 24–27 support, with these limits: deadlines are minimum delays (a later career event must occur), tasks do not survive game shutdown, native HTTP still waits up to 10 seconds per request, and the existing legacy Windows curl fallback may show its existing command window. Full asynchronous transport and hidden legacy process launching are outside this change.

Retry-After supports integer seconds and HTTP dates, using the response Date header where available. Carry response metadata through native and curl transports. After three retry failures, abandon that payload until a normal future weekly/load upload trigger; frequent unrelated events must not restart it. A load-preparation event clears pending work and blocks sends until loading finishes. Re-executing the script deactivates the previous tracker and removes its event handlers.

Protect existing backend semantics with a real local API replay regression: the same snapshot must not add history entries or player-change notifications. Existing upserts and comparison against current players should provide this without schema or backend changes; fix only if that regression demonstrates otherwise.

No production deployment is requested. The dashboard build embeds the script; users must copy and execute the new personalized script after release.

## Acceptance

Run the actual Lua template with controlled Live Editor boundaries: deadline boundaries, recovery, exact retry payload, retry exhaustion, all transient and permanent statuses, Retry-After seconds/date/invalid values, curl status zero and cleanup, load cancellation, script replacement, reentrancy, reporting failure, and unchanged FC 24–27 collection behavior. Run frontend checks/build and the real local career API regression. Report device/runtime limitations explicitly.
