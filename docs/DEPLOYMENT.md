# Cloudflare deployment

[Documentation](README.md) · [Development](DEVELOPMENT.md) · [Database](DATABASE.md)

The project targets **Cloudflare Workers Free** with D1 and SQLite-backed Durable
Objects. The dashboard and website use static assets; the API keeps realtime WebSocket
notifications. Email verification and delivery are disabled.

| Application | Domain | Build output |
| --- | --- | --- |
| Website | `www.fccareer.top` | `apps/website/out` |
| Dashboard | `app.fccareer.top` | `apps/frontend/dist` |
| Admin | `admin.fccareer.top` | `apps/admin/dist` |
| API / WebSocket | `api.fccareer.top` | Worker bundle, WebSocket at `/ws` |

## First deployment

Install the pinned Node/pnpm versions and locked dependencies. From the repository root:

```sh
pnpm --filter @fc-career-top/backend exec wrangler login
pnpm --filter @fc-career-top/backend exec wrangler d1 create fc-career-top
```

Set the returned `database_id` in `apps/backend/wrangler.jsonc`. Keep the target
account on Workers Free. The backend's `new_sqlite_classes` migration uses the
Durable Object storage type supported on Free.

Set a random JWT signing secret of at least 32 characters using the interactive prompt:

```sh
pnpm --filter @fc-career-top/backend exec wrangler secret put SECRET_JWT
pnpm db:migrate:remote
pnpm build
pnpm deploy:backend
pnpm deploy:frontend
pnpm deploy:website
```

For an existing deployment, reuse its database and secret. Apply only pending
migrations and deploy the affected apps. Do not create a new database every time.
Never commit `.dev.vars`, OAuth credentials, or production secrets.

For the customer-session change, back up D1 and apply migration 0013 before
deploying the API and dashboard Workers. The dashboard Worker needs its API
service binding and proxies `/api/*` and `/ws` on the dashboard origin. Existing
JWTs are exchanged by the new frontend once, until their original expiry.
Coordinate the API and dashboard release: cached old frontend bundles cannot use
new login responses and may require a page refresh. Validate login, logout,
WebSockets, and a legacy-token exchange after deployment. Do not remove the legacy
JWT verifier until all outstanding seven-day tokens have expired.

## Domain and URL configuration

The Wrangler files define a Worker route for each host (`hostname/*`). The three
existing DNS records are proxied through Cloudflare; requests are served by the
Workers without contacting the old origin. Keep those records proxied. A fresh
installation must add proxied DNS records for its hosts, or use Workers custom
domains instead. The zone must belong to the selected account.
For another domain, update the three Wrangler route lists, backend `ALLOWED_ORIGINS` and `CUSTOMER_ALLOWED_ORIGINS`,
frontend public URLs, website `NEXT_PUBLIC_BACKEND_URL`, and Go to App link.

Production URLs are already in the app `.env.production` files. For sitemap generation,
canonical URLs, structured data, sitemap and robots files use `SITE_URL`, then
`NEXT_PUBLIC_SITE_URL`, then `https://www.fccareer.top`. Next.js writes the sitemap
and robots files into `out` during the build. Both sites require a rebuild after
changing public environment variables.
No reverse proxy or permanently running Node server is needed.

The apex host is handled separately by `apps/website/wrangler.redirects.jsonc`.
It redirects `fccareer.top/*` to `https://www.fccareer.top` with HTTP 301, preserving
paths and query strings. Keep the apex DNS record proxied, then deploy this
separate redirect Worker with `pnpm deploy:website:redirects`. It does not put
the static website's ordinary traffic through Worker code. If changing domains,
also update that route and `CANONICAL_ORIGIN` to match the website's canonical URL.
Website-only SEO changes require `pnpm build:website`, `pnpm deploy:website`, and
the redirect deployment when adding or changing the apex redirect.

## Admin deployment

The console uses `fc-career-top-admin` at `https://admin.fccareer.top` and the
`https://fc-career-top-admin.veejaliu.workers.dev` fallback. Its Worker forwards
only management routes through the API service binding. Requests and HttpOnly
cookies stay on the Admin origin. `ADMIN_ALLOWED_ORIGINS` permits the two exact
Admin origins; customer origins are not allowed to mutate management data.

Administrators have independent username/password accounts and server-side sessions.
For a fresh database, apply migrations and provision with `pnpm admin:create --username admin --remote`.
The command generates a random password in a private file; there is no public sign-up
or customer account promotion. Never commit passwords, session cookies or backups.

To upgrade the initial mixed-account deployment, back up D1 and apply **only 0006**,
then deploy the API and verify the preserved administrator username/password.
Apply **0007 only after this check** to remove obsolete customer-side administrator
identities and the role column. Build and deploy Admin afterward. The cleanup
migration aborts if a mapped legacy identity owns business data. Keep existing
customer data and historical audit events. See the [Admin guide](../apps/admin/README.md).

## Verify

Check the website, dashboard, and `https://api.fccareer.top/api/health_check` (`ok`).
Register with an email and password; sign in with email/password, select FC 24/25, and copy the Lua script
from Get Started. Upload a snapshot from Live Editor and confirm the list, growth
chart, and realtime notification when a rating changes.

## Free-plan limits

Free hosting has quotas: ordinary Worker requests have a short CPU limit; password
hashing and data processing run in the Durable Object. Hibernation heartbeat replies
reduce active connection duration. Bulk uploads are capped at 200 players / 1 MB and
use a few batched D1 queries rather than one call per player.

D1 Free permits 500 MB per database, 5 million rows read/day and 100,000 rows written/day.
Worker and Durable Object quotas also apply. On Free, exceeding limits can stop service
until quotas reset; do not upgrade to a paid plan to bypass them if the budget is zero.
See [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/),
[D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/), and
[Durable Objects pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/).

## Google sign-in

Google Identity Services uses the public `GOOGLE_CLIENT_ID` in the API Worker
configuration. The dashboard retrieves it from `/api/v1/user/google/challenge`;
no client secret is used or shipped to the browser. The Web application client
must authorize `https://app.fccareer.top`, `http://localhost`, and
`http://localhost:3000`. This JavaScript callback flow needs no redirect URI.

Configure Google Auth Platform with the `fccareer.top` authorized domain,
`https://www.fccareer.top` homepage, `/privacy` privacy policy and `/terms` terms
links. Production use requires the Audience publishing status to be **In
production**. This integration requests only the default basic identity scopes.

Apply `0008_google_login.sql` before deploying the API. Google identifiers are
unique and separate from email. Google-authoritative Gmail/Workspace emails automatically link existing accounts
and retain career data. An unverified old registration's password is cleared and upload key rotated
unless linking is initiated from an authenticated session of that account.
Existing third-party email accounts must first sign in normally and use the
Google button in Settings to prove ownership; there is no password-link dialog.
New Google accounts have no email/password login. Deleted or disabled
accounts cannot sign in or recreate an account using their existing email.
Google login issues the same application session used by REST and WebSockets.

Run `pnpm --filter @fc-career-top/backend test:google` for signature, audience,
issuer, nonce, expiry and account-linking tests, and `test:integration` against
the local API for the existing account/game-data regression suite.

## Upload key naming and password-manager behavior

Migration `0009_fct_upload_key_prefix.sql` replaces the historical `fcd-` prefix
with `fct-`, preserving the random suffix. Deploy the alias-aware API first,
then apply the migration. The API accepts either prefix for the same active
secret, so old Live Editor scripts continue uploading. Regenerating a key
changes its random suffix and invalidates both old prefix variants.

Settings displays keys as text with an optional reveal control, never as
password inputs. Login uses named email/password fields with `username` and
`current-password` autocomplete hints. Registration and password changes use
`new-password`; the password-change form includes the account email for
password-manager association. Browser credentials saved incorrectly in older
versions may still need to be removed in the user's password manager.

## Career/history upgrade (0011–0012)

Back up D1 and record current Worker deployment versions first. This is a two-phase upgrade: apply **0011 only** using a temporary Wrangler config whose `migrations_dir` includes migrations through 0011. It adds careers and history columns while retaining the old conflict indexes. Deploy the career-aware API, then apply **0012** using the normal config. The cutover reconciles in-flight legacy uploads, including accounts first uploading during the transition, and removes the old cross-career uniqueness constraints. Only after both migrations and API checks pass, deploy Frontend, Admin and Website. Do not publish the multi-career UI before 0012.

Existing rows are assigned to a default career per account/game version. Old scripts keep that target; new scripts include a fixed career ID. Recopying a script enables version metadata and per-career diagnostics. Historical detailed attributes and upload analytics are not invented or backfilled. Rewound saves need a separate career; no automatic timeline merge is performed.

After this schema cutover, rolling back the API to a pre-career version requires a deliberate schema/data recovery plan; use a compatible forward fix when possible. Never restore an old database over new user uploads without reconciling them.

## Verified release — 2026-10-17

Careers, sync status, growth summaries/comparisons, attribute history, upload conversion metrics, public demo and downloadable squad/player cards were deployed together. The interface uses separate Growth, Compare, History and Share views; detailed help is collapsed by default.

| Application | Deployed version |
| --- | --- |
| API | `011d822e-6205-4824-8c87-17ec5618c90d` |
| Frontend | `5f1f5b3a-8060-4577-8816-10f7485af7a7` |
| Admin | `77c701ab-177b-4cf5-8ca1-0c566a7437a9` |
| Website | `c2d715a2-cf99-468f-8aa8-cc22aa83cbbd` |

Production migrations through 0012 were applied. Builds/type checks, customer/Admin/Google regression tests, nonempty legacy migration tests, career isolation/history tests, Lua 5.3 and 5.4 simulations, website redirect checks, and desktop/mobile browser flows passed. Live production checks covered a disposable account, per-career uploads/history/notifications/watchlists, rewind protection, archive/restore, old-key compatibility, generated scripts, application pages and service-binding authentication. Test records were removed, and all original business records matched their pre-release fingerprints. Backups, deployment records and a source snapshot are retained privately outside Git. Actual Windows Live Editor gameplay was not exercised on this Mac.


## Verified combined release — 2026-11-03

The current API combines automatic shared Tencent COS player photographs with
batched snapshot receipt support. Publish from source including both features
(commit `1479730` or later); an isolated older photo snapshot omits receipt support.

| Application | Deployed version |
| --- | --- |
| API | `c6231c82-cd8d-476b-b5e8-6e6663927674` |
| Frontend | `3ddb61ab-5b36-4c52-b310-4aec97ef299f` |

D1 migrations 0014 (photo catalog) and 0015 (snapshot receipts) are applied.
The photo store is the dedicated private Hong Kong Tencent COS bucket
`fc-career-photos-prod-1308248386`, using only its project photo prefix. Credentials
are Cloudflare Secrets; no R2 or KV image storage is required. Existing static
photo fallbacks remain available. One-minute scheduled maintenance and successful
uploads discover/import missing shared photographs; the frontend refreshes ready
photo revisions without a release. See the [frontend guide](components/frontend.md).

Combined verification: 12 photo tests and 20 frontend tests, production build and
backend typechecks, plus full authentication/WebSocket and expanded receipt/career
regressions. Live verification covered exact-hash new-photo delivery, private COS
access, same-session automatic avatar updates, and the existing API health check.
Keep the private D1 backup in the Codex backup cache outside Git. No website or
Admin release is needed for this change.


## WebP-only avatar update — 2026-11-03

API098291ee-881d-491c-a555-c2f91ae5e814 (source8d193ed) retains combined
snapshot/receipt support and stores avatar imports as compressed WebP only.
The frontend remains3ddb61ab-5b36-4c52-b310-4aec97ef299f. No schema or access
policy change was needed. Bundled WASM encodes max256px, quality82 with alpha
before COS PUT; originals are not retained. All35 legacy PNG objects were
replaced in place in the unversioned private bucket. Total58 images now occupy
619,978 bytes instead of11,556,943. All58 live files passed actual WebP decoding,
hash/size/MIME and dimension checks. Seventeen photo/codec/Worker tests plus
authentication and batched receipt/career regressions passed.


## FC27 official-roster photo preload — 2026-11-03

API3b3ad8bb-e848-4a64-8140-9e3c76982bfe adds internal-only bounded FC27
preload RPC and migration0016's partial legacy-PNG index, preserving combined
snapshot/receipt and WebP-only behavior. Frontend is unchanged. The explicit
preload attempted all19,789 unique IDs from EA's FC27 webpage snapshot:11,436
WebP photographs saved,8,353 published photo URLs unavailable (HTTP403), and0
transport failures. Actual storage is126,823,478 bytes. Missing portraits are
recorded for later retry. The protected temporary helper and local image cache
were removed after64 live image hash/size/decode checks passed. See the
[internal result record](data/fc27-photo-preload-2026-11-03.json).

## Paddle Live

The default payment link is `https://app.fccareer.top/billing/checkout`. The app verifies the signed-in owner's transaction before loading Paddle.js for a payment link. The apex domain keeps its existing redirects.

- Set `PADDLE_LIVE_PRICE_ID` to the annual USD 10 Pro price. Store `PADDLE_LIVE_API_KEY` (Transactions read/write) and `PADDLE_LIVE_WEBHOOK_SECRET` as API Worker secrets.
- `PADDLE_LIVE_ENABLED=true` enables signed notifications and subscription status. Send platform events to `https://api.fccareer.top/api/v1/billing/live/webhook`. Use the subscription, transaction and adjustment event sets in `paddle-billing.ts`.
- Live sales require both `PADDLE_LIVE_CHECKOUT_ENABLED` on the API and `VITE_PADDLE_LIVE_CHECKOUT_ENABLED` in the frontend build. To stop new purchases, disable both while keeping webhook processing enabled. The disabled checkout POST returns 404. An unsigned webhook returns 401.
- Supply `VITE_PADDLE_LIVE_CLIENT_TOKEN` via the frontend production build environment. Use a Live client token only. Keep server secrets out of frontend builds.
