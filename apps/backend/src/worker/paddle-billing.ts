import { HttpError } from './http';

export interface PaddleBillingEnv {
    DB: D1Database;
    PADDLE_LIVE_ENABLED?: string;
    PADDLE_LIVE_CHECKOUT_ENABLED?: string;
    PADDLE_LIVE_PRICE_ID?: string;
    PADDLE_LIVE_API_KEY?: string;
    PADDLE_LIVE_WEBHOOK_SECRET?: string;
    CAREER_LIMIT_ENABLED?: string;
    PLAYER_PHOTO_ENTITLEMENT_ENABLED?: string;
    PADDLE_SANDBOX_ENABLED?: string;
    PADDLE_SANDBOX_PRICE_ID?: string;
    PADDLE_SANDBOX_API_KEY?: string;
    PADDLE_SANDBOX_WEBHOOK_SECRET?: string;
}

export function sandboxEnabled(env: PaddleBillingEnv) {
    return env.PADDLE_SANDBOX_ENABLED === 'true';
}

export type BillingMode = 'sandbox' | 'live';

export function billingEnabled(env: PaddleBillingEnv, mode: BillingMode) {
    return mode === 'live' ? env.PADDLE_LIVE_ENABLED === 'true' : sandboxEnabled(env);
}

export function checkoutEnabled(env: PaddleBillingEnv, mode: BillingMode) {
    return billingEnabled(env, mode) && (mode === 'sandbox' || env.PADDLE_LIVE_CHECKOUT_ENABLED === 'true');
}

function configuredPrice(env: PaddleBillingEnv, mode: BillingMode) {
    if (!billingEnabled(env, mode)) throw new HttpError(404, 'Not found');
    const price = mode === 'live' ? env.PADDLE_LIVE_PRICE_ID : env.PADDLE_SANDBOX_PRICE_ID;
    if (!price || !/^pri_[a-z0-9]{26}$/.test(price))
        throw new HttpError(503, 'Billing is not configured');
    return price;
}

const subscriptionEvents = new Set([
    'subscription.created', 'subscription.activated', 'subscription.updated', 'subscription.past_due',
    'subscription.paused', 'subscription.resumed', 'subscription.canceled',
]);
const paymentEvents = new Set(['transaction.completed', 'transaction.payment_failed', 'transaction.past_due']);
const refundEvents = new Set(['adjustment.created', 'adjustment.updated']);

function id(value: unknown, prefix: string): string | null {
    return typeof value === 'string' && new RegExp(`^${prefix}_[a-z0-9]{26}$`).test(value) ? value : null;
}

// Paddle sends UTC timestamps with variable subsecond precision. Normalize
// them for chronological SQL comparisons without dropping submilliseconds.
function instant(value: unknown): string | null {
    if (typeof value !== 'string') return null;
    const match = /^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)(?:\.(\d{1,9}))?Z$/.exec(value);
    return match && Number.isFinite(Date.parse(value))
        ? `${match[1]}.${(match[2] || '').padEnd(9, '0')}Z` : null;
}

async function checkSignature(text: string, header: string, secret: string) {
    const parts = header.split(';').map((part) => part.trim().split('='));
    const timestamp = parts.find(([key]) => key === 'ts')?.[1];
    if (!timestamp || !/^\d{10}$/.test(timestamp) || Math.abs(Date.now() / 1000 - Number(timestamp)) > 5) return false;
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', encoder.encode(secret), {name:'HMAC',hash:'SHA-256'}, false, ['verify']);
    for (const [name, value] of parts) {
        if (name !== 'h1' || !/^[0-9a-f]{64}$/i.test(value || '')) continue;
        const signature = Uint8Array.from(value.match(/../g)!, (byte) => parseInt(byte, 16));
        if (await crypto.subtle.verify('HMAC', key, signature, encoder.encode(`${timestamp}:${text}`))) return true;
    }
    return false;
}

type PaddleEvent = {
    event_id?: unknown;
    event_type?: unknown;
    occurred_at?: unknown;
    data?: {
        id?: unknown;
        status?: string;
        created_at?: unknown;
        action?: string;
        transaction_id?: unknown;
        subscription_id?: unknown;
        items?: { price?: { id?: string } }[];
        billing_period?: { ends_at?: unknown };
        current_billing_period?: { ends_at?: unknown };
        scheduled_change?: { action?: string; effective_at?: unknown };
    };
};

export async function handlePaddleWebhook(env: PaddleBillingEnv, request: Request, mode: BillingMode = 'sandbox') {
    const price = configuredPrice(env, mode);
    const secret = mode === 'live' ? env.PADDLE_LIVE_WEBHOOK_SECRET : env.PADDLE_SANDBOX_WEBHOOK_SECRET;
    if (!secret) throw new HttpError(503, 'Billing is not configured');
    const text = await request.text();
    if (!(await checkSignature(text, request.headers.get('Paddle-Signature') || '', secret)))
        throw new HttpError(401, 'Invalid webhook signature');

    let event: PaddleEvent;
    try {
        event = JSON.parse(text);
    } catch {
        throw new HttpError(400, 'Invalid webhook body');
    }
    const eventId = id(event?.event_id, 'evt') ?? (mode === 'sandbox' ? id(event?.event_id, 'ntfsimevt') : null);
    const at = instant(event?.occurred_at);
    const eventType = event?.event_type;
    const data = event?.data;
    if (!eventId || !at || typeof eventType !== 'string' || !data || typeof data !== 'object')
        throw new HttpError(400, 'Invalid webhook event');
    const db = env.DB;
    let change: D1PreparedStatement | undefined;
    if (subscriptionEvents.has(eventType)) {
        const subscription = id(data.id, 'sub');
        const status = data.status;
        if (!subscription || !status || !['active', 'canceled', 'past_due', 'paused', 'trialing'].includes(status))
            throw new HttpError(400, 'Invalid subscription event');
        // Also retain status changes if a subscription no longer contains our
        // price, so an older active snapshot cannot keep granting access.
        const eligible = Array.isArray(data.items) && data.items.some((item) => item.price?.id === price);
        change = db.prepare(`INSERT INTO paddle_${mode}_subscription(id,status,period_end,cancel_at,occurred_at)
            VALUES (?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET
            status=excluded.status,period_end=excluded.period_end,cancel_at=excluded.cancel_at,occurred_at=excluded.occurred_at
            WHERE excluded.occurred_at > occurred_at
                OR (excluded.occurred_at = occurred_at AND excluded.status <> 'active' AND status = 'active')`)
            .bind(subscription, eligible ? status : 'ineligible', instant(data.current_billing_period?.ends_at),
                data.scheduled_change?.action === 'cancel' ? instant(data.scheduled_change.effective_at) : null, at);
    } else if (paymentEvents.has(eventType)) {
        const transaction = id(data.id, 'txn');
        const subscription = id(data.subscription_id, 'sub');
        if (transaction && subscription && Array.isArray(data.items) && data.items.some((item) => item.price?.id === price)) {
            const status = eventType === 'transaction.completed' ? 'paid' : 'failed';
            change = db.prepare(`INSERT INTO paddle_${mode}_transaction(id,subscription_id,status,period_end,created_at,occurred_at)
                VALUES (?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET
                status=excluded.status,period_end=excluded.period_end,occurred_at=excluded.occurred_at
                WHERE excluded.occurred_at > occurred_at
                    OR (excluded.occurred_at = occurred_at AND excluded.status = 'failed' AND status = 'paid')`)
                .bind(transaction, subscription, status, instant(data.billing_period?.ends_at), instant(data.created_at) ?? at, at);
        }
    } else if (refundEvents.has(eventType) && data.action === 'refund' && data.status === 'approved') {
        const refund = id(data.id, 'adj');
        const transaction = id(data.transaction_id, 'txn');
        if (!refund || !transaction) throw new HttpError(400, 'Invalid refund event');
        change = db.prepare(`INSERT OR IGNORE INTO paddle_${mode}_refund(id,transaction_id,occurred_at) VALUES (?,?,?)`)
            .bind(refund, transaction, at);
    }
    if (change) {
        // The projection and event receipt share one atomic batch. All writes
        // are convergent even if Paddle delivers duplicates concurrently.
        await db.batch([change, db.prepare(`INSERT OR IGNORE INTO paddle_${mode}_event(id,occurred_at) VALUES (?,?)`).bind(eventId, at)]);
    }
}

export async function billingSubscription(env: PaddleBillingEnv, userId: number, mode: BillingMode = 'sandbox') {
    configuredPrice(env, mode);
    const rows = await env.DB.prepare(`WITH owned AS (
        SELECT DISTINCT initial.subscription_id FROM paddle_${mode}_checkout c
        JOIN paddle_${mode}_transaction initial ON initial.id = c.transaction_id WHERE c.user_id = ?
    )
    SELECT s.status,s.period_end AS periodEnd,s.cancel_at AS cancelAt,
        p.status AS payment,p.period_end AS paidUntil,
        (SELECT max(r.occurred_at) FROM paddle_${mode}_refund r
            JOIN paddle_${mode}_transaction refunded ON refunded.id=r.transaction_id
            WHERE refunded.subscription_id=o.subscription_id
                AND (r.transaction_id=p.id OR r.occurred_at >= p.occurred_at)) AS refundedAt
    FROM owned o LEFT JOIN paddle_${mode}_subscription s ON s.id=o.subscription_id
    JOIN paddle_${mode}_transaction p ON p.id=(
        SELECT latest.id FROM paddle_${mode}_transaction latest
        WHERE latest.subscription_id=o.subscription_id
        ORDER BY latest.created_at DESC, latest.occurred_at DESC, (latest.status='failed') DESC, latest.id DESC LIMIT 1
    ) ORDER BY p.occurred_at DESC`).bind(userId).all<{
        status: string | null; periodEnd: string | null; cancelAt: string | null; payment: string;
        paidUntil: string | null; refundedAt: string | null;
    }>();
    const now = instant(new Date().toISOString())!;
    const subscriptions = rows.results.map((row) => {
        const paidUntil = row.paidUntil ?? row.periodEnd;
        const validUntil = row.cancelAt && paidUntil && row.cancelAt < paidUntil ? row.cancelAt : paidUntil;
        const refunded = !!row.refundedAt;
        return {
            status: refunded ? 'refunded' : row.payment === 'failed' ? 'past_due' : row.status ?? 'pending',
            providerStatus: row.status,
            validUntil,
            cancelAt: row.cancelAt,
            entitled: row.status === 'active' && row.payment === 'paid' && !refunded && !!validUntil && validUntil > now,
        };
    });
    const latest = subscriptions.find((subscription) => subscription.entitled) ?? subscriptions[0];
    return {
        checkoutEnabled: checkoutEnabled(env, mode),
        status: latest?.status ?? 'none',
        validUntil: latest?.validUntil ?? null,
        cancelAt: latest?.cancelAt ?? null,
        entitled: latest?.entitled ?? false,
        checkoutAllowed: !subscriptions.some((subscription) =>
            subscription.providerStatus === null || ['active', 'past_due', 'paused', 'trialing'].includes(subscription.providerStatus)),
    };
}

export async function transactionPayment(
    env: PaddleBillingEnv,
    userId: number,
    mode: BillingMode,
    transactionId: string,
): Promise<'pending' | 'paid' | 'failed' | 'refunded' | null> {
    if (!/^txn_[a-z0-9]{26}$/.test(transactionId)) return null;
    configuredPrice(env, mode);
    const row = await env.DB.prepare(`SELECT t.status AS payment,
        (SELECT 1 FROM paddle_${mode}_refund r WHERE r.transaction_id=c.transaction_id LIMIT 1) AS refunded
        FROM paddle_${mode}_checkout c
        LEFT JOIN paddle_${mode}_transaction t ON t.id=c.transaction_id
        WHERE c.transaction_id=? AND c.user_id=?`).bind(transactionId, userId).first<{ payment: string | null; refunded: number | null }>();
    if (!row) return null;
    if (row.refunded) return 'refunded';
    if (row.payment === 'paid' || row.payment === 'failed') return row.payment;
    return 'pending';
}

type CheckoutTransaction = { data?: { id?: string; status?: string } };
async function paddleApi(env: PaddleBillingEnv, mode: BillingMode, path: string, payload?: unknown): Promise<CheckoutTransaction> {
    const key = mode === 'live' ? env.PADDLE_LIVE_API_KEY : env.PADDLE_SANDBOX_API_KEY;
    if (!key?.startsWith(mode === 'live' ? 'pdl_live_apikey_' : 'pdl_sdbx_apikey_'))
        throw new HttpError(503, 'Billing is not configured');
    const host = mode === 'live' ? 'api.paddle.com' : 'sandbox-api.paddle.com';
    const response = await fetch(`https://${host}${path}`, {
        method: payload ? 'POST' : 'GET',
        headers: {
            Authorization: `Bearer ${key}`,
            'Content-Type': 'application/json',
            'Paddle-Version': '1',
        },
        ...(payload ? { body: JSON.stringify(payload) } : {}),
        signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new HttpError(502, 'Checkout is unavailable');
    return response.json() as Promise<CheckoutTransaction>;
}

export async function startCheckout(env: PaddleBillingEnv, userId: number, mode: BillingMode = 'sandbox') {
    if (!checkoutEnabled(env, mode)) throw new HttpError(404, 'Not found');
    const price = configuredPrice(env, mode);
    if (!(await billingSubscription(env, userId, mode)).checkoutAllowed)
        throw new HttpError(409, 'A subscription already exists for this account');
    const previous = await env.DB.prepare(`SELECT c.transaction_id FROM paddle_${mode}_checkout c
        LEFT JOIN paddle_${mode}_transaction t ON t.id=c.transaction_id
        WHERE c.user_id=? AND t.id IS NULL ORDER BY c.created_at DESC, c.rowid DESC LIMIT 1`)
        .bind(userId).first<{transaction_id: string}>();
    if (previous) {
        const checkout = await paddleApi(env, mode, `/transactions/${previous.transaction_id}`);
        if (['draft', 'ready'].includes(checkout.data?.status || '')) return previous.transaction_id;
        if (checkout.data?.status !== 'canceled')
            throw new HttpError(409, 'The previous checkout is still being processed');
    }
    const created = await paddleApi(env, mode, '/transactions', {
        items: [{ price_id: price, quantity: 1 }], collection_mode: 'automatic',
    });
    const transaction = id(created.data?.id, 'txn');
    if (!transaction) throw new HttpError(502, 'Checkout is unavailable');
    await env.DB.prepare(`INSERT INTO paddle_${mode}_checkout(transaction_id,user_id) VALUES (?,?)`).bind(transaction,userId).run();
    return transaction;
}

export async function hasUnlimitedCareers(env: PaddleBillingEnv, userId: number) {
    return env.CAREER_LIMIT_ENABLED !== 'true' || hasProAccess(env, userId);
}

export async function hasProAccess(env: PaddleBillingEnv, userId: number) {
    const grant = await env.DB.prepare(
        'SELECT user_id FROM manual_pro_grant WHERE user_id=? AND (expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP)',
    ).bind(userId).first();
    return grant !== null || hasPaidSubscription(env, userId);
}

async function hasPaidSubscription(env: PaddleBillingEnv, userId: number) {
    const mode = billingEnabled(env, 'live') ? 'live' : 'sandbox';
    return billingEnabled(env, mode) && (await billingSubscription(env, userId, mode)).entitled;
}
