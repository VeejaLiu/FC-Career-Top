import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { createHmac, randomUUID } from 'node:crypto';

const base = process.env.TEST_API_URL;
const database = process.env.TEST_D1_SQLITE_PATH;
const secret = process.env.PADDLE_SANDBOX_WEBHOOK_SECRET;
const price = process.env.PADDLE_SANDBOX_PRICE_ID;
if (!base || !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(base) || !database || !secret || !price)
    throw new Error('Set the disposable local Worker URL, D1 SQLite path, test signing secret and sandbox price.');

const origin = process.env.TEST_ORIGIN || 'http://localhost:3000';
const mode = process.env.TEST_BILLING_MODE === 'live' ? 'live' : 'sandbox';
const billing = `/api/v1/billing/${mode}/`;
const providerId = (prefix) => `${prefix}_${randomUUID().replaceAll('-', '').slice(0, 26)}`;
const sub = providerId('sub');
const first = providerId('txn');
const renewal = providerId('txn');
const successfulRenewal = providerId('txn');
const refund = providerId('adj');
const now = Date.now();
const when = (seconds) => new Date(now + seconds * 1000).toISOString();
const periodEnd = when(86400 * 365);
const renewEnd = when(86400 * 730);
const items = [{ price: { id: price } }];
const password = 'Sandbox-Test!44';

async function request(path, { body, cookie, key, expected = 200 } = {}) {
    const response = await fetch(base + path, {
        method: body === undefined ? 'GET' : 'POST',
        headers: { Origin: origin, 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}), ...(key ? { 'secret-key': key } : {}) },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const result = await response.json();
    assert.equal(response.status, expected, JSON.stringify(result));
    return { result, cookie: response.headers.get('set-cookie')?.split(';')[0] };
}

async function user() {
    const email = `paddle-sandbox-${randomUUID()}@example.test`;
    const { result } = await request('/api/v1/user/register', { body: { email, password, confirmPassword: password } });
    assert.equal(result.success, true);
    const login = await request('/api/v1/user/login', { body: { email, password } });
    assert.ok(login.cookie);
    return { id: result.data.id, cookie: login.cookie };
}

function event(type, offset, data, idPrefix = 'evt') {
    return { event_id: providerId(idPrefix), event_type: type, occurred_at: when(offset), data };
}
async function deliver(payload, { expected = 200, signatureSecret = secret, timestamp = Math.floor(Date.now() / 1000) } = {}) {
    const body = JSON.stringify(payload);
    const signature = createHmac('sha256', signatureSecret).update(`${timestamp}:${body}`).digest('hex');
    const response = await fetch(base + billing + 'webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Paddle-Signature': `ts=${timestamp};h1=${signature}` },
        body,
    });
    assert.equal(response.status, expected, await response.text());
}
async function status(cookie, expectedStatus, entitled) {
    const { result } = await request(billing + 'status', { cookie });
    assert.equal(result.status, expectedStatus);
    assert.equal(result.entitled, entitled);
    return result;
}

await request(billing + 'status', { expected: 401 });
const account = await user();
const other = await user();
assert.ok(Number.isSafeInteger(account.id));
// Mimic the association created by the server before returning a checkout ID.
// No provider API or browser checkout is simulated by this fixture.
const db = new DatabaseSync(database);
db.prepare(`INSERT INTO paddle_${mode}_checkout(transaction_id,user_id) VALUES (?,?)`).run(first, account.id);
db.close();

await request(`${billing}transactions/${first}`, { expected: 401 });
await request(`${billing}transactions/${first}?userId=${account.id}`, { cookie: other.cookie, expected: 404 });
await request(`${billing}transactions/txn_short`, { cookie: account.cookie, expected: 404 });
assert.equal((await request(`${billing}transactions/${first}`, { cookie: account.cookie })).result.payment, 'pending');
assert.equal((await request(`${billing}transactions/${first}`, { cookie: account.cookie })).result.entitled, false);

const initialPaid = event('transaction.completed', -50, {
    id: first, subscription_id: sub, created_at: when(-60), items,
});
const activated = event('subscription.activated', -51, {
    id: sub, status: 'active', items, current_billing_period: { ends_at: periodEnd },
});
await deliver(initialPaid, { expected: 401, signatureSecret: 'wrong-secret' });
await deliver(initialPaid, { expected: 401, timestamp: Math.floor(Date.now() / 1000) - 3600 });
await status(account.cookie, 'none', false);
await deliver(initialPaid);
await status(account.cookie, 'pending', false);
await deliver(activated);
assert.equal((await status(account.cookie, 'active', true)).checkoutAllowed, false);
const paidOrder = await request(`${billing}transactions/${first}`, { cookie: account.cookie });
assert.equal(paidOrder.result.payment, 'paid');
assert.equal(paidOrder.result.entitled, true);
await request(`${billing}transactions/${first}`, { cookie: other.cookie, expected: 404 });
await deliver(initialPaid);
await status(other.cookie, 'none', false);
let extraSaveId;
if (mode === 'live') {
    const create = (cookie, name, expected = 200, version = 25) =>
        request(`/api/v1/careers?gameVersion=${version}`, { body: { name }, cookie, expected });
    const update = (cookie, id, archived, expected = 200) =>
        request(`/api/v1/careers/${id}?gameVersion=25`, { body: { archived }, cookie, expected });
    await request(billing + 'checkout', {
        body: { priceId: price, userId: other.id, tier: 'pro' },
        cookie: account.cookie,
        expected: (await status(account.cookie, 'active', true)).checkoutEnabled ? 409 : 404,
    });
    await request('/api/v1/player/photo-access', { expected: 401 });
    assert.deepEqual((await request('/api/v1/player/photo-access', { cookie: account.cookie })).result,
        { allowed: true, restricted: true });
    assert.deepEqual((await request('/api/v1/player/photos?gameVersion=25', { cookie: other.cookie })).result,
        { allowed: false, photos: [] });
    await request('/api/v1/player/photo/25/158023', { cookie: other.cookie, expected: 403 });
    const free = await create(other.cookie, 'First free save');
    await create(other.cookie, 'Second free save', 409, 26);
    const legacy = await request('/api/v1/careers?gameVersion=26', { cookie: other.cookie });
    assert.equal(legacy.result[0].is_archived, 1);
    await update(other.cookie, free.result.id, true);
    const replacement = await create(other.cookie, 'Replacement free save');
    await update(other.cookie, free.result.id, false, 409);
    await update(other.cookie, replacement.result.id, true);
    await update(other.cookie, free.result.id, false);
    await create(account.cookie, 'Subscriber first save');
    extraSaveId = (await create(account.cookie, 'Subscriber second save')).result.id;
}

await deliver(event('transaction.completed', -40, {
    id: successfulRenewal, subscription_id: sub, created_at: when(-45), items,
    billing_period: { ends_at: when(86400 * 550) },
}, mode === 'sandbox' ? 'ntfsimevt' : 'evt'));
assert.equal(Date.parse((await status(account.cookie, 'active', true)).validUntil), Date.parse(when(86400 * 550)));

const upcoming = { id: renewal, subscription_id: sub, created_at: when(-30), items, billing_period: { ends_at: renewEnd } };
const failed = event('transaction.payment_failed', -29, upcoming);
await deliver(failed);
await status(account.cookie, 'past_due', false);
if (mode === 'live') {
    await request('/api/v1/careers?gameVersion=25', {
        body: { name: 'Save after failed renewal' }, cookie: account.cookie, expected: 409,
    });
    assert.deepEqual((await request('/api/v1/player/photo-access', { cookie: account.cookie })).result,
        { allowed: false, restricted: true });
    await request('/api/v1/player/photo/25/158023', { cookie: account.cookie, expected: 403 });
    const { result: secret } = await request('/api/v1/user/secret', { cookie: account.cookie });
    const rejected = await request(`/api/v1/player/bulk?gameVersion=25&careerId=${extraSaveId}`, {
        body: [{ playerID: 1, playerName: 'Player', currentDate: '2026-11-28', overallrating: 70 }],
        key: secret.data.secretKey,
        expected: 409,
    });
    assert.equal(rejected.result.code, 'ACTIVE_CAREER_LIMIT');
}
await deliver(activated);
await status(account.cookie, 'past_due', false);
const renewed = event('transaction.completed', -25, upcoming);
await deliver(renewed);
await deliver(failed);
const current = await status(account.cookie, 'active', true);
assert.equal(Date.parse(current.validUntil), Date.parse(renewEnd));

const cancel = { id: sub, items, current_billing_period: { ends_at: renewEnd } };
await deliver(event('subscription.updated', -20, {
    ...cancel, status: 'active', scheduled_change: { action: 'cancel', effective_at: renewEnd },
}));
assert.equal(Date.parse((await status(account.cookie, 'active', true)).cancelAt), Date.parse(renewEnd));

await deliver(event('adjustment.created', -18, { id: refund, transaction_id: renewal, action: 'refund', status: 'pending_approval' }));
await status(account.cookie, 'active', true);
const approved = event('adjustment.updated', -15, { id: refund, transaction_id: renewal, action: 'refund', status: 'approved' });
await deliver(approved);
await deliver(renewed);
await deliver(approved);
await status(account.cookie, 'refunded', false);
assert.equal((await request(`${billing}transactions/${first}`, { cookie: account.cookie })).result.entitled, false);

await deliver(event('subscription.canceled', -10, { ...cancel, status: 'canceled' }));
assert.equal((await status(account.cookie, 'refunded', false)).checkoutAllowed, true);
await status(other.cookie, 'none', false);

console.log(`PASS (${mode}): signed webhooks, ownership, payment, failed renewal, retry, cancellation, refund and ordering${mode === 'live' ? ', plus duplicate subscription prevention and save limits' : ''}.`);
