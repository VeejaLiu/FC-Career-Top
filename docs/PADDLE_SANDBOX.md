# FC Career Top Paddle Billing sandbox

This integration tracks the sandbox subscription and its account entitlement. No product feature checks this entitlement yet. The checkout route and API are sandbox-only and disabled unless explicitly configured. Keep them disabled on the current production app and API.

## URLs and settings

| Purpose | Local development | Isolated HTTPS preview |
|---|---|---|
| Checkout / Paddle default payment link | http://localhost:3000/billing/sandbox | [Checkout preview](https://fc-career-top-paddle-sandbox-app.veejaliu.workers.dev/billing/sandbox) |
| POST webhook / Paddle notification destination | http://localhost:8888/api/v1/billing/sandbox/webhook | `https://fc-career-top-paddle-sandbox-api.veejaliu.workers.dev/api/v1/billing/sandbox/webhook` |

Localhost works for local verification. Paddle needs an accessible HTTPS notification destination for delivery. Keep the preview frontend and API service binding, accepted origins, customer sessions and D1 state separate from production. Apply migration `0018_paddle_sandbox.sql` to the preview D1. Set the default payment link before trying to create a checkout transaction with Paddle.

| Environment | Variable | Value or source |
|---|---|---|
| Frontend build | `VITE_PADDLE_SANDBOX_ENABLED` | `true` on the sandbox preview |
| Frontend build | `VITE_PADDLE_SANDBOX_CLIENT_TOKEN` | The `test_` token named FC Career Top Sandbox Checkout |
| API Worker | `PADDLE_SANDBOX_ENABLED` | `true` on the sandbox API |
| API Worker | `PADDLE_SANDBOX_PRICE_ID` | `pri_01m8gcsjeny5hmac30r5w7jpyb` |
| API Worker secret | `PADDLE_SANDBOX_API_KEY` | Vault entry `FC Career Top / Paddle Sandbox / API key`, with read and write access to transactions |
| API Worker secret | `PADDLE_SANDBOX_WEBHOOK_SECRET` | Vault entry `FC Career Top / Paddle Sandbox / Webhook signing secret`, from the configured destination |

The Sandbox product is `pro_01m8gcrqqq5xzg8n3zk0hprs1c`. The price is USD $10 per year with automatic renewal. Subscribe the Sandbox notification destination to:

- `transaction.completed`, `transaction.payment_failed`, `transaction.past_due`
- `subscription.created`, `subscription.activated`, `subscription.updated`, `subscription.past_due`, `subscription.paused`, `subscription.resumed`, `subscription.canceled`
- `adjustment.created`, `adjustment.updated`

Use [Paddle's go-live checklist](https://developer.paddle.com/build/go-live-checklist/) for the dashboard configuration. The API always calls Paddle Sandbox and the frontend accepts only a `test_` client token. Future live billing needs its own configuration and activation.

## Preview deployment

The standalone Wrangler configurations are `apps/backend/wrangler.paddle-sandbox.jsonc` and `apps/frontend/wrangler.paddle-sandbox.jsonc`. The API binds D1 database `fc-career-top-paddle-sandbox` and uses its own Durable Object namespace. The app's `API` service binding points to the sandbox API Worker.

From `apps/backend`, deploy the API using the project-local CLI:

```sh
pnpm exec wrangler deploy -c wrangler.paddle-sandbox.jsonc --keep-vars
```

From `apps/frontend`, build a separate sandbox asset directory and deploy it. Before enabling the checkout, inject `VITE_PADDLE_SANDBOX_CLIENT_TOKEN` into the build environment or save it in the git-ignored `.env.paddle-sandbox.local` file. The build can deploy without it for URL setup.

```sh
pnpm exec vite build --mode paddle-sandbox --outDir dist-paddle-sandbox
../backend/node_modules/.bin/wrangler deploy -c wrangler.paddle-sandbox.jsonc
```

The preview URLs are public and the checkout route uses the app's login. Until the sandbox signing secret is installed, a POST to the webhook returns HTTP 503. After setup, unsigned requests should return HTTP 401 and a valid Paddle delivery should return HTTP 200. Set each sandbox secret on the API Worker through Wrangler's protected prompt or stdin.

## Entitlement checks

| Scenario | Expected account result |
|---|---|
| First completed payment with an active subscription | Enabled through the confirmed billing period |
| Successful renewal | Enabled through the new confirmed paid period |
| Failed renewal | Disabled as soon as the failure arrives. A later successful retry can re-enable access once the subscription is active |
| Cancellation scheduled for period end | Enabled through the paid period, then disabled |
| Refund | Disabled on the approved refund event, including an approved partial refund. A pending refund leaves the status unchanged |
| Duplicate delivery or stale event | An older event cannot overwrite later state |
| Another signed-in user | Can see only their own subscription status |

The checkout is associated with the customer account that requested the transaction from the server. Paddle's browser checkout completion notification triggers status refresh only. A later successful payment can grant access for a new period after refund. Confirmed billing data is used only for the sandbox status screen.

## Verification

The local integration fixture `apps/backend/tests/paddle-sandbox.integration.mjs` uses signed Paddle event payloads against an isolated Worker and D1. It covers checkout ownership, renewal and retry, period-end cancellation, approved refunds, and duplicate and out-of-order deliveries.

### Hosted sandbox results, November 28, 2026

| Scenario | Observed outcome |
| --- | --- |
| First payment with the Paddle sandbox test card | Paddle delivered `transaction.completed`, `subscription.created`, and `subscription.activated`. The signed-in account showed Active and Enabled. |
| Renewal success via Paddle Simulator | The Worker accepted `transaction.completed`. A separate test account with an active subscription continued to show Active and Enabled. |
| Renewal failure via Paddle Simulator | The Worker accepted `subscription.past_due`. The test account showed Payment failed and Disabled immediately after the notification. |
| Cancellation at the current period end | Paddle scheduled the cancellation. The app displayed the same cancellation date and kept the entitlement enabled during the paid period. |
| Full sandbox refund | The app showed Refunded and Disabled after Paddle approved the test refund. |

Both service-side credentials are deployed as encrypted sandbox Worker bindings. The simulator uses signed `ntfsimevt_` event IDs, which the sandbox webhook accepts alongside ordinary `evt_` IDs. Production purchasing remains disabled. The product decision about which app features the entitlement unlocks is still open.
