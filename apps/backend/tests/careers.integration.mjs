import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const base = process.env.TEST_API_URL || 'http://localhost:8891';
if (!['localhost', '127.0.0.1'].includes(new URL(base).hostname)) throw new Error('Use a disposable local database');
const password = 'CareerTest!2026',
    suffix = Date.now().toString(36),
    email = `career_${suffix}@example.test`;
async function call(path, { token, key, body, status = 200 } = {}) {
    const response = await fetch(base + path, {
        method: body === undefined ? 'GET' : 'POST',
        headers: {
            'Content-Type': 'application/json',
            'CF-Connecting-IP': `192.0.2.${(Date.now() % 200) + 1}`,
            ...(token ? { Cookie: token } : {}),
            Origin: process.env.TEST_ORIGIN || 'http://localhost:3000',
            ...(key ? { 'secret-key': key } : {}),
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const result = await response.json();
    assert.equal(response.status, status, `${path}: ${JSON.stringify(result)}`);
    if (path === '/api/v1/user/login' && result.success) result.data.token = response.headers.get('set-cookie').split(';')[0];
    return result;
}
await call('/api/v1/user/register', { body: { email, password, confirmPassword: password } });
const {
    data: { token },
} = await call('/api/v1/user/login', { body: { email, password } });
const {
    data: { secretKey: key },
} = await call('/api/v1/user/secret', { token });
const legacy = (await call('/api/v1/careers?gameVersion=27', { token }))[0];
assert.equal(legacy.is_legacy, 1);
assert.equal(legacy.last_upload, null);
const a = await call('/api/v1/careers?gameVersion=27', { token, body: { name: 'Academy A' } });
const b = await call('/api/v1/careers?gameVersion=27', { token, body: { name: 'Academy B' } });
const upload = (id, body, status = 200) =>
    call(`/api/v1/player/bulk?gameVersion=27${id ? `&careerId=${id}` : ''}&scriptVersion=2026.10.17.1`, {
        key,
        body,
        status,
    });
const player = (id, date, ovr, extra = {}) => ({
    playerID: id,
    playerName: `Prospect ${id}`,
    currentDate: date,
    overallrating: ovr,
    potential: 90,
    preferredposition1: 25,
    acceleration: 70,
    finishing: 60,
    skillmoves: 2,
    weakfootabilitytypecode: 3,
    playerStyles: ['Technical'],
    ...extra,
});
await upload(a.id, [player(1, '2026-07-01', 65), player(2, '2026-07-01', 70)]);
await upload(a.id, [player(1, '2026-09-20', 68), player(2, '2026-09-20', 70)]);
const latestSnapshot = [
    player(1, '2026-10-17', 71, {
        acceleration: 77,
        finishing: 66,
        preferredposition1: 23,
        playerStyles: ['Technical', 'Rapid'],
    }),
];
await upload(a.id, latestSnapshot);
await upload(b.id, [player(1, '2025-01-01', 40)]);
await upload(null, [player(3, '2026-10-17', 80)]);
const list = (id) => call(`/api/v1/player?gameVersion=27&careerId=${id}`, { token });
assert.equal((await list(a.id))[0].overallRating, 71);
assert.equal((await list(b.id))[0].overallRating, 40);
assert.equal(
    (await call('/api/v1/player?gameVersion=27', { token }))[0].playerID,
    3,
    'Old clients stay on the legacy career',
);
const summary = await call(`/api/v1/careers/${a.id}/summary?gameVersion=27&period=month`, { token });
assert.equal(summary.start, '2026-09-17');
assert.equal(summary.players[0].overallChange, 3, 'Baseline is the first observation within the period');
assert.ok(summary.players.find((p) => p.playerID === 2).archived);
assert.equal(
    (await call(`/api/v1/careers/${a.id}/summary?gameVersion=27&period=season`, { token })).players[0].overallChange,
    6,
);
await call(`/api/v1/careers/${a.id}/summary?gameVersion=27&period=bad`, { token, status: 400 });
let detail = await call(`/api/v1/player/detail/1?gameVersion=27&careerId=${a.id}`, { token });
assert.equal(detail.history.length, 3);
assert.equal(detail.history[0].attributes.acceleration, 70);
assert.equal(detail.history[2].attributes.acceleration, 77);
assert.equal(detail.history[2].attributes.finishing, 66);
assert.equal(detail.history[2].attributes.preferredposition1, 23);
assert.notEqual(detail.history[0].attributes.play_styles, detail.history[2].attributes.play_styles);
assert.equal(await call(`/api/v1/player/detail/2?gameVersion=27&careerId=${a.id}`, { token }), null);
assert.equal(
    (await call(`/api/v1/player/detail/2?gameVersion=27&careerId=${a.id}&includeArchived=true`, { token })).history
        .length,
    2,
);
const notifications = await call(`/api/v1/notification?gameVersion=27&careerId=${a.id}`, { token });
assert.ok(notifications.total > 0);
// A response can be lost after the server commits. Replaying that exact snapshot
// must neither duplicate growth history nor produce another player-change alert.
await upload(a.id, latestSnapshot);
await upload(a.id, latestSnapshot);
assert.equal(
    (await call(`/api/v1/notification?gameVersion=27&careerId=${a.id}`, { token })).total,
    notifications.total,
    'Snapshot retries do not duplicate player-change notifications',
);
assert.equal(
    (await call(`/api/v1/player/detail/1?gameVersion=27&careerId=${a.id}`, { token })).history.length,
    3,
    'Snapshot retries do not duplicate growth-history observations',
);
const queuedCareer = await call('/api/v1/careers?gameVersion=27', { token, body: { name: 'Durable outbox' } });
const queued = (id, date, rating) => ({ id, players: [player(31, date, rating)] });
const batch = (snapshots, status = 200, career = queuedCareer.id) =>
    call(`/api/v1/player/bulk?gameVersion=27&careerId=${career}&scriptVersion=2026.11.02.2`, {
        key, body: { snapshots }, status,
    });
const backlog = [
    queued('outbox-snapshot-3', '2026-07-15', 73),
    queued('outbox-snapshot-1', '2026-07-01', 70),
    queued('outbox-snapshot-2', '2026-07-08', 71),
];
let delivery = await batch(backlog);
assert.equal(delivery.success, true);
assert.deepEqual(delivery.results.map(r => [r.id, r.success]), [
    ['outbox-snapshot-1', true], ['outbox-snapshot-2', true], ['outbox-snapshot-3', true],
], 'Batched snapshots are committed in game-date order');
let queueDetail = await call(`/api/v1/player/detail/31?gameVersion=27&careerId=${queuedCareer.id}`, { token });
assert.equal(queueDetail.thisPlayer.overallrating, 73);
assert.equal(queueDetail.history.length, 3, 'Original dates from the offline backlog survive');
const queueNotifications = await call(`/api/v1/notification?gameVersion=27&careerId=${queuedCareer.id}`, { token });
const uploadsBeforeReplay = (await call('/api/v1/careers?gameVersion=27', { token })).find(c => c.id === queuedCareer.id).upload_count;
delivery = await batch(backlog);
assert.ok(delivery.results.every(r => r.success), 'Lost acknowledgments can replay older committed snapshots');
assert.equal((await call(`/api/v1/notification?gameVersion=27&careerId=${queuedCareer.id}`, { token })).total, queueNotifications.total);
queueDetail = await call(`/api/v1/player/detail/31?gameVersion=27&careerId=${queuedCareer.id}`, { token });
assert.equal(queueDetail.thisPlayer.overallrating, 73, 'An acknowledged older replay cannot overwrite current state');
assert.equal(queueDetail.history.length, 3);
assert.equal((await call('/api/v1/careers?gameVersion=27', { token })).find(c => c.id === queuedCareer.id).upload_count, uploadsBeforeReplay);
await batch([queued('outbox-rejected-old', '2026-06-01', 20)]);
assert.ok((await call('/api/v1/careers?gameVersion=27', { token })).find(c => c.id === queuedCareer.id).last_error);
await batch([backlog[0]]);
const acknowledgedCareer = (await call('/api/v1/careers?gameVersion=27', { token })).find(c => c.id === queuedCareer.id);
assert.equal(acknowledgedCareer.last_error, null, 'Successful receipt acknowledgment clears a stale sync error');
assert.equal(acknowledgedCareer.last_game_date, '2026-07-15', 'Receipt acknowledgment preserves the latest game date');
assert.equal(acknowledgedCareer.upload_count, uploadsBeforeReplay);
delivery = await batch([
    queued('outbox-snapshot-1', '2026-07-01', 20),
    queued('outbox-unseen-old', '2026-06-01', 20),
    queued('outbox-snapshot-4', '2026-07-22', 74),
]);
assert.equal(delivery.results.find(r => r.id === 'outbox-snapshot-1').code, 'SNAPSHOT_ID_CONFLICT');
assert.equal(delivery.results.find(r => r.id === 'outbox-unseen-old').code, 'OLDER_SNAPSHOT');
assert.equal(delivery.results.find(r => r.id === 'outbox-snapshot-4').success, true, 'Permanent rejected items do not poison a later valid snapshot');
await batch([], 400);
await batch(Array.from({ length: 5 }, (_, i) => queued(`outbox-limit-${i}`, '2026-08-01', 80)), 400);
await batch([backlog[0], backlog[0]], 400);
await batch([{ id: '../invalid', players: [player(31, '2026-08-01', 80)] }], 400);
const otherQueue = await call('/api/v1/careers?gameVersion=27', { token, body: { name: 'Separate outbox' } });
assert.equal((await batch([backlog[1]], 200, otherQueue.id)).results[0].success, true, 'Receipts belong to one career');
const malformedCareer = await call('/api/v1/careers?gameVersion=27', { token, body: { name: 'Malformed item isolation' } });
delivery = await batch([
    queued('outbox-invalid-date', 'invalid', 10),
    { id: 'outbox-invalid-roster', players: Array.from({ length: 201 }, (_, i) => player(i + 1, '2026-07-01', 10)) },
    queued('outbox-valid-sibling', '2026-07-02', 71),
], 200, malformedCareer.id);
assert.equal(delivery.results.find(r => r.id === 'outbox-invalid-date').status, 400);
assert.equal(delivery.results.find(r => r.id === 'outbox-invalid-roster').status, 400);
assert.equal(delivery.results.find(r => r.id === 'outbox-valid-sibling').success, true,
    'Malformed snapshot data cannot quarantine valid sibling snapshots');
if (process.env.TEST_D1_FILE) {
    const localSql = sql => execFileSync('python3', ['-c',
        'import sqlite3,sys; db=sqlite3.connect(sys.argv[1]); db.executescript(sys.argv[2]); db.commit()',
        process.env.TEST_D1_FILE, sql]);
    localSql("CREATE TRIGGER fail_outbox_receipt BEFORE INSERT ON career_snapshot_receipt WHEN NEW.snapshot_id='outbox-rollback' BEGIN SELECT RAISE(ABORT,'fixture receipt failure'); END;");
    try {
        delivery = await batch([
            queued('outbox-rollback', '2026-07-29', 75), queued('outbox-after-failure', '2026-08-05', 76),
        ]);
        assert.equal(delivery.results.length, 1, 'Stop after a transient error so newer data cannot overtake the backlog');
        assert.equal(delivery.results[0].status, 500);
        queueDetail = await call(`/api/v1/player/detail/31?gameVersion=27&careerId=${queuedCareer.id}`, { token });
        assert.equal(queueDetail.thisPlayer.overallrating, 74, 'Receipt failure rolls back player and history changes');
        assert.equal(queueDetail.history.length, 4);
    } finally { localSql('DROP TRIGGER fail_outbox_receipt;'); }
    delivery = await batch([queued('outbox-rollback', '2026-07-29', 75), queued('outbox-after-failure', '2026-08-05', 76)]);
    assert.ok(delivery.results.every(r => r.success), 'Uncommitted items remain deliverable after recovery');
}
await call('/api/v1/notification/mark-all-read', { token, body: { gameVersion: 27, careerId: b.id } });
assert.equal(
    (await call(`/api/v1/notification/unread-count?gameVersion=27&careerId=${a.id}`, { token })).count,
    notifications.total,
);
const older = await upload(a.id, [player(1, '2026-01-01', 20)], 409);
assert.equal(older.code, 'OLDER_SNAPSHOT');
let state = (await call('/api/v1/careers?gameVersion=27', { token })).find((c) => c.id === a.id);
assert.equal(state.last_game_date, '2026-10-17');
assert.ok(state.last_error);
assert.equal(state.player_count, 1);
assert.equal((await list(a.id))[0].overallRating, 71, 'Rejected dates cannot overwrite current data');
await call(`/api/v1/careers/${a.id}?gameVersion=27`, { token, body: { archived: true } });
assert.equal((await upload(a.id, [player(1, '2026-10-24', 72)], 409)).code, 'CAREER_ARCHIVED');
assert.equal((await list(a.id)).length, 1, 'Archived careers retain data');
await call(`/api/v1/careers/${a.id}?gameVersion=27`, { token, body: { archived: false } });
await call(`/api/v1/careers/${a.id}?gameVersion=27`, { token, body: { name: 'Renamed Academy' } });
await upload(a.id, [player(1, '2026-10-24', 72)]);
state = (await call('/api/v1/careers?gameVersion=27', { token })).find((c) => c.id === a.id);
assert.equal(state.name, 'Renamed Academy');
assert.equal(state.last_error, null);
assert.equal(state.script_version, '2026.10.17.1');
await call(`/api/v1/careers/${a.id}/watch?gameVersion=27`, { token, body: { playerId: 1, watched: true } });
assert.equal((await call(`/api/v1/careers/${a.id}/summary?gameVersion=27`, { token })).players[0].watched, true);
assert.equal((await call(`/api/v1/careers/${b.id}/summary?gameVersion=27`, { token })).players[0].watched, false);
await call(`/api/v1/careers/${a.id}/watch?gameVersion=27`, {
    token,
    body: { playerId: 999, watched: true },
    status: 404,
});
await call(`/api/v1/careers/${a.id}?gameVersion=26`, { token, body: { name: 'Cross version' }, status: 404 });
await call('/api/v1/careers?gameVersion=27', { token, body: { name: ' ' }, status: 400 });
await call('/api/v1/careers?gameVersion=27', { status: 401 });
const otherEmail = `other_career_${suffix}@example.test`;
await call('/api/v1/user/register', { body: { email: otherEmail, password, confirmPassword: password } });
const otherToken = (await call('/api/v1/user/login', { body: { email: otherEmail, password } })).data.token;
for (const path of [
    `/api/v1/careers/${a.id}/summary?gameVersion=27`,
    `/api/v1/player?gameVersion=27&careerId=${a.id}`,
    `/api/v1/notification?gameVersion=27&careerId=${a.id}`,
])
    await call(path, { token: otherToken, status: 404 });
await call(`/api/v1/careers/${a.id}?gameVersion=27`, { token: otherToken, body: { archived: true }, status: 404 });
await call('/api/v1/lua/errors', {
    key,
    body: {
        gameVersion: 27,
        careerId: a.id,
        scriptVersion: '2026.10.17.1',
        editorVersion: 'test',
        stage: 'snapshot.collect',
        message: 'Fixture collection error',
        traceback: 'test',
    },
});
assert.match(
    (await call('/api/v1/careers?gameVersion=27', { token })).find((c) => c.id === a.id).last_error,
    /snapshot.collect/,
);
assert.equal((await call('/api/v1/careers?gameVersion=27', { token })).find((c) => c.id === b.id).last_error, null);
await upload(a.id, [player(1, '2026-10-24', 72)]);
await call('/api/v1/careers?gameVersion=27', { token, body: null, status: 400 });
await call(`/api/v1/careers/${a.id}/watch?gameVersion=27`, { token, body: [], status: 400 });
await upload(b.id, [player(1, '2025-01-08', 38, { playerStyles: null })]);
assert.equal((await call(`/api/v1/careers/${b.id}/summary?gameVersion=27`, { token })).players[0].overallChange, -2);
const unknownStyle = await call(`/api/v1/player/detail/1?gameVersion=27&careerId=${b.id}`, { token });
assert.equal(unknownStyle.history.at(-1).attributes.play_styles, null, 'Missing styles remain unobserved in history');
assert.deepEqual(unknownStyle.thisPlayer.playStylesList, ['Technical'], 'Current last-known styles remain compatible');
await call('/api/v1/user/setting', { token, body: { category: 'default_game_version', value: 27 } });
if (process.env.TEST_SESSION_FILE)
    writeFileSync(
        process.env.TEST_SESSION_FILE,
        JSON.stringify({ email, password, token, key, career: a.id, userId: state.user_id }),
        { mode: 0o600 },
    );
console.log(
    'PASS: durable batched snapshots, original dates, per-item failure isolation, receipt replay/digest conflicts/atomic rollback, duplicate alert prevention; legacy compatibility, career/account/version boundaries, date protection, archive/restore, history, watchlists and sync state.',
);
