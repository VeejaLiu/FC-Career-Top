import { verifyTurnstile } from './turnstile';
import { canonicalUploadKey, generateUploadKey as secretKey, uploadKeyAliases } from '../utils/UploadKey';
import { DurableObject } from 'cloudflare:workers';
import bcrypt from 'bcryptjs';
import { googleAccount, verifyGoogleCredential } from './google-auth';
import { passwordValid, tokenId } from './auth';
import { date, game, normalize, positions, positionType, Row, squad, trend } from './players';
import { playerFields } from './player-fields';
import { HttpError } from './http';
import {
    billingEnabled, billingSubscription, checkoutEnabled, handlePaddleWebhook, hasProAccess, hasUnlimitedCareers, startCheckout,
    transactionPayment,
    type BillingMode, type PaddleBillingEnv,
} from './paddle-billing';
import { handleAdmin } from './admin';
import { administrator, adminLogin, requireAdminOrigin } from './admin-auth';
import { careerRoutes, resolveCareer, historyDetails } from './careers';
import { luaErrorBody, saveLuaError } from './lua-errors';
import { createCosPhotoStore, type CosPhotoEnv } from './cos-photos';
import { encodePlayerPhoto } from './photo-codecs';
import { preloadFc27Photos, type Fc27PhotoInput } from './photo-preload';
import { discoverPhotos, processPhotoJobs, reconcilePhotoRosters, servePlayerPhoto, userPhotoCatalog } from './player-photos';
import { logD1Error, logD1Usage } from './d1-observability';

interface Env extends CosPhotoEnv, PaddleBillingEnv {
    PHOTO_MAINTENANCE_PAUSE_UNTIL?: string;
    DB: D1Database;
    BACKEND: DurableObjectNamespace<Backend>;
    TURNSTILE_HOSTNAME?: string;
    TURNSTILE_SECRET?: string;
    SECRET_JWT: string;
    GOOGLE_CLIENT_ID: string;
    ALLOWED_ORIGINS: string;
    ADMIN_ALLOWED_ORIGINS: string;
    CUSTOMER_ALLOWED_ORIGINS?: string;
}

const ok = (data?: unknown, message = 'success') => ({
    success: true,
    message,
    ...(data === undefined ? {} : { data }),
});
const json = (value: unknown, status = 200) =>
    Response.json(value, { status, headers: { 'Cache-Control': 'no-store' } });
const emailValue = (value: unknown): string | null => {
    if (typeof value !== 'string') return null;
    const email = value.trim().toLowerCase();
    return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
};
const sqlDate = () => new Date().toISOString().replace('T', ' ').slice(0, 19);
const notificationKinds = [
    'PlayerUpdate.Overall',
    'PlayerUpdate.SkillMove',
    'PlayerUpdate.WeakFoot',
    'PlayerUpdate.PlayStyles',
];
const settingsNames: Record<string, string> = {
    PlayerUpdate_Overall: notificationKinds[0],
    PlayerUpdate_SkillMove: notificationKinds[1],
    PlayerUpdate_WeakFoot: notificationKinds[2],
    PlayerUpdate_PlayStyles: notificationKinds[3],
};

type SnapshotReceipt = { id: string; hash: string; archived: boolean };

export class Backend extends DurableObject<Env> {
    private readonly openingCheckouts = new Set<string>();
    private queue: Promise<unknown> = Promise.resolve();

    async preloadFc27(entries: Fc27PhotoInput[]) {
        return preloadFc27Photos({DB:this.env.DB,PHOTO_STORE:createCosPhotoStore(this.env)},entries);
    }

    async prepareFc27Preload(total: number) {
        if (!Number.isSafeInteger(total) || total < 1 || total > 30_000) throw new Error('Invalid official roster size');
        const used = await this.env.DB.prepare("SELECT COALESCE(sum(byte_size),0) AS bytes FROM player_photo WHERE status='ready'").first<{bytes:number}>();
        if ((used?.bytes || 0) + total*128*1024 > 50*1024*1024*1024) throw new Error('Preload exceeds photo storage guard');
        return (await this.env.DB.prepare("SELECT player_id AS id FROM player_photo WHERE game_version=27 AND status='ready' AND content_type='image/webp'").all<{id:number}>()).results.map(p=>p.id);
    }

    async photoMaintenance() {
        const store = createCosPhotoStore(this.env);
        if (!store) return 0;
        const now = Math.floor(Date.now() / 1000);
        const reconcile = await this.env.DB.prepare('UPDATE player_photo_control SET last_reconcile=? WHERE id=1 AND last_reconcile<?')
            .bind(now, now - 900).run();
        if (reconcile.meta.changes) await reconcilePhotoRosters(this.env.DB);
        return processPhotoJobs({ DB: this.env.DB, PHOTO_STORE: store, PHOTO_ENCODER: encodePlayerPhoto }, 6);
    }

    constructor(ctx: DurableObjectState, env: Env) {
        super(ctx, env);
        ctx.storage.sql.exec(
            'CREATE TABLE IF NOT EXISTS google_challenge (nonce TEXT PRIMARY KEY, origin TEXT NOT NULL, expires INTEGER NOT NULL)',
        );
        ctx.storage.sql.exec(
            'CREATE TABLE IF NOT EXISTS auth_rate_limit (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL)',
        );
    }

    private statement(sql: string, ...values: any[]) {
        return this.env.DB.prepare(sql).bind(...values);
    }
    private async first(sql: string, ...values: any[]): Promise<Row | null> {
        return this.statement(sql, ...values).first<Row>();
    }
    private async rows(sql: string, ...values: any[]): Promise<Row[]> {
        return (await this.statement(sql, ...values).all<Row>()).results;
    }
    private async run(sql: string, ...values: any[]) {
        return this.statement(sql, ...values).run();
    }

    private rate(request: Request, action: string, limit: number, seconds: number, identity?: string) {
        const now = Date.now();
        const key = `${action}:${identity ?? (request.headers.get('CF-Connecting-IP') || 'local')}`;
        const previous = this.ctx.storage.sql
            .exec<{ count: number; expires: number }>('SELECT count, expires FROM auth_rate_limit WHERE key = ?', key)
            .toArray()[0];
        if (previous && previous.expires > now && previous.count >= limit)
            throw new HttpError(429, 'Too many attempts. Please try again later.');
        this.ctx.storage.sql.exec('DELETE FROM auth_rate_limit WHERE expires < ?', now);
        this.ctx.storage.sql.exec(
            'INSERT INTO auth_rate_limit(key, count, expires) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET count=excluded.count, expires=excluded.expires',
            key,
            previous && previous.expires > now ? previous.count + 1 : 1,
            previous && previous.expires > now ? previous.expires : now + seconds * 1000,
        );
        return previous && previous.expires > now ? previous.count + 1 : 1;
    }

    private closeSockets(id: number, sessionId?: string) {
        for (const socket of this.ctx.getWebSockets(String(id))) {
            const attachment = socket.deserializeAttachment() as { sessionId?: string } | null;
            if (sessionId && attachment?.sessionId !== sessionId) continue;
            try {
                socket.send('Session changed');
                socket.close(1000, 'Session changed');
            } catch { /* Already closed. */ }
        }
    }

    private cookieName(request: Request) {
        return new URL(request.url).protocol === 'https:' ? '__Host-fc_session' : 'fc_dev_session';
    }
    private cookie(request: Request, value: string, maxAge: number) {
        return `${this.cookieName(request)}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${new URL(request.url).protocol === 'https:' ? '; Secure' : ''}`;
    }
    private cookieValue(request: Request) {
        const name = this.cookieName(request) + '=';
        return request.headers.get('Cookie')?.split(';').map(v => v.trim()).find(v => v.startsWith(name))?.slice(name.length);
    }
    private async hash(value: string) {
        return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))), n => n.toString(16).padStart(2, '0')).join('');
    }
    private async createSession(request: Request, userId: number, legacyToken?: string) {
        const now = Math.floor(Date.now() / 1000);
        const value = Array.from(crypto.getRandomValues(new Uint8Array(32)), n => n.toString(16).padStart(2, '0')).join('');
        const id = crypto.randomUUID();
        await this.env.DB.batch([
            ...(legacyToken ? [this.statement('UPDATE user SET token=NULL WHERE id=? AND token=?', userId, legacyToken)] : []),
            this.statement('DELETE FROM customer_session WHERE expires_at<=? OR last_active_at<=?', now, now - 30 * 86400),
            this.statement('DELETE FROM customer_session WHERE id IN (SELECT id FROM customer_session WHERE user_id=? ORDER BY last_active_at DESC, created_at DESC, rowid DESC LIMIT -1 OFFSET 9)', userId),
            this.statement('INSERT INTO customer_session(id,user_id,token_hash,created_at,last_active_at,expires_at) VALUES (?,?,?,?,?,?)', id, userId, await this.hash(value), now, now, now + 90 * 86400),
        ]);
        await this.validateSockets(userId);
        return this.cookie(request, value, 90 * 86400);
    }
    private async sessionValid(sessionId: string) {
        const now = Math.floor(Date.now() / 1000);
        return this.first('SELECT s.id FROM customer_session s JOIN user u ON u.id=s.user_id WHERE s.id=? AND s.expires_at>? AND s.last_active_at>? AND u.is_deleted=0 AND u.is_disabled=0', sessionId, now, now - 30 * 86400);
    }
    private async validateSockets(userId?: number) {
        for (const socket of this.ctx.getWebSockets(userId === undefined ? undefined : String(userId))) {
            const attachment = socket.deserializeAttachment() as { sessionId?: string; legacyToken?: string; id?: number } | null;
            const legacyId = attachment?.legacyToken ? await tokenId(attachment.legacyToken, this.env.SECRET_JWT) : null;
            const legacyValid = legacyId && legacyId === attachment?.id && await this.first('SELECT id FROM user WHERE id=? AND token=? AND is_deleted=0 AND is_disabled=0', legacyId, attachment.legacyToken);
            if (!(attachment?.sessionId ? await this.sessionValid(attachment.sessionId) : legacyValid)) {
                try { socket.send('Session changed'); socket.close(1000, 'Session changed'); } catch { /* disconnected */ }
            }
        }
    }
    async alarm() {
        await this.validateSockets();
        if (this.ctx.getWebSockets().length) await this.ctx.storage.setAlarm(Date.now() + 60_000);
    }
    private async user(request: Request, socket = false): Promise<Row> {
        const value = this.cookieValue(request);
        if (value && /^[a-f0-9]{64}$/.test(value)) {
            const now = Math.floor(Date.now() / 1000);
            const user = await this.first('SELECT u.*,s.id AS session_id,s.last_active_at FROM customer_session s JOIN user u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>? AND s.last_active_at>? AND u.is_deleted=0 AND u.is_disabled=0', await this.hash(value), now, now - 30 * 86400);
            if (user) {
                if (!socket && user.last_active_at < now - 3600) await this.run('UPDATE customer_session SET last_active_at=? WHERE id=?', now, user.session_id);
                return user;
            }
        }
        // Existing clients retain their original token until expiry or migration.
        const token = socket ? request.headers.get('Sec-WebSocket-Protocol')?.split(',')[0].trim() : request.headers.get('token');
        const id = token ? await tokenId(token, this.env.SECRET_JWT) : null;
        const user = id ? await this.first('SELECT * FROM user WHERE id=? AND is_deleted=0 AND is_disabled=0 AND token=?', id, token) : null;
        if (!user) throw new HttpError(401, 'Session is not valid');
        return user;
    }

    private googleOrigin(request: Request): string {
        const origin = request.headers.get('Origin');
        if (
            !origin ||
            !(this.env.ALLOWED_ORIGINS || '')
                .split(',')
                .map((v) => v.trim())
                .includes(origin)
        )
            throw new HttpError(403, 'Origin is not allowed');
        return origin;
    }

    private async body(request: Request): Promise<any> {
        if (Number(request.headers.get('Content-Length') || 0) > 1024 * 1024)
            throw new HttpError(413, 'Upload exceeds 1 MB');
        const text = await request.text();
        if (new TextEncoder().encode(text).length > 1024 * 1024) throw new HttpError(413, 'Upload exceeds 1 MB');
        try {
            return JSON.parse(text || '{}');
        } catch {
            throw new HttpError(400, 'Invalid JSON');
        }
    }

    private async settings(id: number): Promise<Row> {
        await this.run(
            'INSERT INTO user_setting(user_id, default_game_version, enable_notification, notification_items) VALUES (?,25,1,?) ON CONFLICT(user_id) DO NOTHING',
            id,
            JSON.stringify(notificationKinds),
        );
        return (await this.first('SELECT * FROM user_setting WHERE user_id=? AND is_deleted=0', id))!;
    }

    private settingResponse(setting: Row) {
        const kinds: string[] = JSON.parse(setting.notification_items || '[]');
        return {
            userId: setting.user_id,
            defaultGameVersion: setting.default_game_version,
            enableNotification: Boolean(setting.enable_notification),
            notificationItems: Object.fromEntries(
                Object.entries(settingsNames).map(([name, value]) => [name, kinds.includes(value)]),
            ),
        };
    }

    async fetch(request: Request): Promise<Response> {
        const url = new URL(request.url);
        const path = url.pathname.replace(/\/$/, '') || '/';
        const checkoutRoute = request.method === 'POST'
            ? /^\/api\/v1\/billing\/(sandbox|live)\/checkout$/.exec(path)
            : null;
        // Run external Paddle checkout outside the global DO queue so slow upstream
        // API calls cannot block other users' requests. Per-account deduplication is
        // still enforced synchronously via openingCheckouts.
        try {
            if (checkoutRoute) return await this.handleCheckout(request, checkoutRoute[1] as BillingMode);
            // Verify before joining the shared queue. Keep account mutations serialized.
            let authInput: Row = {};
            if (request.method === 'POST' && (path === '/api/v1/user/register' || path === '/api/v1/user/login')) {
                const signup = path === '/api/v1/user/register';
                const attempts = signup ? this.rate(request, 'register', 10, 3600) : this.rate(request, 'login', 30, 600);
                authInput = await this.body(request);
                if (!authInput || typeof authInput !== 'object') throw new HttpError(400, 'Invalid JSON');
                if (this.env.TURNSTILE_HOSTNAME && (signup || attempts > 5)) {
                    await verifyTurnstile(this.env.TURNSTILE_SECRET, this.env.TURNSTILE_HOSTNAME,
                        signup ? 'signup' : 'login', authInput.turnstileToken);
                }
            }
            const work = this.queue.catch(() => undefined).then(() => this.handle(request, authInput));
            this.queue = work;
            return await work;
        } catch (error) {
            if (error instanceof HttpError)
                return json(
                    { success: false, message: error.message, ...(error.code ? { code: error.code } : {}) },
                    error.status,
                );
            const [, , , resource] = url.pathname.split('/');
            const operation = ['admin', 'user', 'player', 'career', 'notification', 'lua'].includes(resource) ? resource : 'other';
            if (!logD1Error(`api.${operation}`, error))
                console.error('Backend request failed', error instanceof Error ? error.message : 'Unknown error');
            return json({ success: false, message: 'Request failed. Please try again.' }, 500);
        }
    }

    private async handleCheckout(request: Request, billingMode: BillingMode): Promise<Response> {
        if (!billingEnabled(this.env, billingMode) || !checkoutEnabled(this.env, billingMode))
            throw new HttpError(404, 'Not found');
        const user = await this.user(request);
        this.rate(request, `paddle-checkout:${billingMode}:${user.id}`, 10, 60);
        // The request body is ignored. Price and account come from the server.
        // Prevent two tabs from creating simultaneous transactions for one account.
        const checkoutKey = billingMode + ':' + user.id;
        if (this.openingCheckouts.has(checkoutKey)) throw new HttpError(409, 'Checkout already opening');
        this.openingCheckouts.add(checkoutKey);
        try {
            return json({ transactionId: await startCheckout(this.env, user.id, billingMode) });
        } finally {
            this.openingCheckouts.delete(checkoutKey);
        }
    }

    private async handle(request: Request, authInput: Row): Promise<Response> {
        const url = new URL(request.url);
        const path = url.pathname.replace(/\/$/, '') || '/';
        const method = request.method;
        if (path === '/api/health_check') return new Response('ok');
        if (path === '/api') return new Response('Welcome to FC Career Top!');
        if (path === '/ws' && request.headers.get('Upgrade')?.toLowerCase() === 'websocket') {
            const user = await this.user(request, true);
            this.rate(request, `ws:${user.id}`, 20, 60);
            if (this.ctx.getWebSockets(String(user.id)).length >= 8)
                throw new HttpError(429, 'Too many active connections');
            const pair = new WebSocketPair();
            this.ctx.acceptWebSocket(pair[1], [String(user.id)]);
            pair[1].serializeAttachment({ id: user.id, sessionId: user.session_id, ...(user.session_id ? {} : { legacyToken: request.headers.get('Sec-WebSocket-Protocol')?.split(',')[0].trim() }) });
            if (!(await this.ctx.storage.getAlarm())) await this.ctx.storage.setAlarm(Date.now() + 60_000);
            pair[1].send('Protocol accepted');
            return new Response(null, {
                status: 101,
                webSocket: pair[0],
                ...(request.headers.get('Sec-WebSocket-Protocol') ? { headers: { 'Sec-WebSocket-Protocol': request.headers.get('Sec-WebSocket-Protocol')!.split(',')[0].trim() } } : {}),
            });
        }
        if (path.startsWith('/api/v1/admin/')) {
            if (method !== 'GET') requireAdminOrigin(request, this.env.ADMIN_ALLOWED_ORIGINS || '');
            if (path === '/api/v1/admin/login' && method === 'POST') {
                this.rate(request, 'admin-login', 20, 600);
                return adminLogin(request, this.env.DB, await this.body(request));
            }
            const actor = await administrator(request, this.env.DB);
            this.rate(request, `admin:${actor.id}`, 180, 60);
            if (path === '/api/v1/admin/password') this.rate(request, `admin-password:${actor.id}`, 10, 600);
            return handleAdmin(
                request,
                this.env.DB,
                actor,
                () => this.body(request),
                (id) => this.closeSockets(id),
            );
        }
        if (path === '/api/v1/user/google/challenge' && method === 'GET') {
            this.rate(request, 'google-challenge', 30, 600);
            if (!this.env.GOOGLE_CLIENT_ID) throw new HttpError(503, 'Google sign-in is not configured');
            const origin = this.googleOrigin(request);
            const nonce = crypto.randomUUID();
            this.ctx.storage.sql.exec('DELETE FROM google_challenge WHERE expires<?', Date.now());
            this.ctx.storage.sql.exec(
                'INSERT INTO google_challenge(nonce,origin,expires) VALUES (?,?,?)',
                nonce,
                origin,
                Date.now() + 600_000,
            );
            return json(ok({ clientId: this.env.GOOGLE_CLIENT_ID, nonce }));
        }
        if (path === '/api/v1/user/google' && method === 'POST') {
            this.rate(request, 'google-login', 30, 600);
            if (!this.env.GOOGLE_CLIENT_ID) throw new HttpError(503, 'Google sign-in is not configured');
            const origin = this.googleOrigin(request);
            if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
                throw new HttpError(415, 'JSON is required');
            const input = await this.body(request);
            if (typeof input.nonce !== 'string' || input.nonce.length > 100)
                throw new HttpError(400, 'Invalid sign-in challenge');
            const challenge = this.ctx.storage.sql
                .exec<{
                    origin: string;
                    expires: number;
                }>('SELECT origin,expires FROM google_challenge WHERE nonce=?', input.nonce)
                .toArray()[0];
            if (!challenge || challenge.expires <= Date.now() || challenge.origin !== origin)
                throw new HttpError(401, 'Sign-in expired. Please try again.');
            const identity = await verifyGoogleCredential(input.credential, this.env.GOOGLE_CLIENT_ID, input.nonce);
            let authenticatedAccountId: number | undefined;
            if (request.headers.has('token') || request.headers.get('X-Link-Account') === '1') authenticatedAccountId = (await this.user(request)).id;
            const user = await googleAccount(this.env.DB, identity, authenticatedAccountId);
            const cookie = await this.createSession(request, user.id);
            this.ctx.storage.sql.exec('DELETE FROM google_challenge WHERE nonce=?', input.nonce);
            return Response.json(ok({ id: user.id, username: user.username, email: user.email }), { headers: { 'Set-Cookie': cookie, 'Cache-Control': 'no-store' } });
        }
        if (path === '/api/v1/user/register' && method === 'POST') {
            const input = authInput;
            const email = emailValue(input.email);
            if (!email) throw new HttpError(400, 'A valid email address is required');
            if (!passwordValid(input.password) || input.password !== input.confirmPassword)
                throw new HttpError(
                    400,
                    'Password must contain 6-72 bytes, three character types, and match its confirmation.',
                );
            if (await this.first('SELECT id FROM user WHERE email=? COLLATE NOCASE', email))
                return json({ success: false, message: 'Email already exists' });
            const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
            let username = '';
            for (let attempt = 0; attempt < 5; attempt++) {
                const suffix = Array.from(
                    crypto.getRandomValues(new Uint8Array(4)),
                    (n) => alphabet[n % alphabet.length],
                ).join('');
                const candidate = email.split('@')[0] + suffix;
                if (!(await this.first('SELECT id FROM user WHERE username=? COLLATE NOCASE', candidate))) {
                    username = candidate;
                    break;
                }
            }
            if (!username) throw new HttpError(503, 'Please try registering again');
            const hash = await bcrypt.hash(input.password, 10);
            const created = await this.env.DB.batch([
                this.statement('INSERT INTO user(username, email, password) VALUES (?,?,?)', username, email, hash),
                this.statement(
                    'INSERT INTO user_secret_key(user_id,secret_key) VALUES ((SELECT id FROM user WHERE username=? COLLATE NOCASE),?)',
                    username,
                    secretKey(),
                ),
                this.statement(
                    'INSERT INTO user_setting(user_id,default_game_version,enable_notification,notification_items) VALUES ((SELECT id FROM user WHERE username=? COLLATE NOCASE),25,1,?)',
                    username,
                    JSON.stringify(notificationKinds),
                ),
            ]);
            const id = created[0].meta.last_row_id;
            return json(ok({ id, username, email }));
        }
        if (path === '/api/v1/user/login' && method === 'POST') {
            const input = authInput;
            const email = emailValue(input.email);
            const valid =
                Boolean(email) &&
                typeof input.password === 'string' &&
                new TextEncoder().encode(input.password).length <= 72;
            const user = valid
                ? await this.first(
                      'SELECT * FROM user WHERE email=? COLLATE NOCASE AND is_deleted=0 AND is_disabled=0',
                      email,
                  )
                : null;
            const hash = user?.password || '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';
            const matches = await bcrypt.compare(
                typeof input.password === 'string' ? input.password.slice(0, 72) : '',
                hash,
            );
            if (!valid || !user || !user.password || !matches)
                return json({ success: false, message: 'Email or password not matched' });
            const cookie = await this.createSession(request, user.id);
            return Response.json(ok({ id: user.id, username: user.username, email: user.email }), { headers: { 'Set-Cookie': cookie, 'Cache-Control': 'no-store' } });
        }
        if (path.startsWith('/api/v1/public/')) {
            if (path.endsWith('/users-count'))
                return json({
                    count: (await this.first('SELECT count(*) AS count FROM user WHERE is_deleted=0'))!.count,
                });
            if (path.endsWith('/daily-new-users-count')) {
                const days = Number(url.searchParams.get('pastDays') || 90);
                if (!Number.isInteger(days) || days < 1 || days > 90)
                    throw new HttpError(400, 'Past days must be 1-90');
                const result = await this.rows(
                    "SELECT date(create_time) AS date,count(*) AS count FROM user WHERE is_deleted=0 AND create_time>=datetime('now',?) GROUP BY date(create_time)",
                    `-${days} days`,
                );
                return json(
                    Array.from({ length: days }, (_, offset) => {
                        const value = new Date(Date.now() - offset * 86400000).toISOString().slice(0, 10);
                        return { date: value, count: result.find((r) => r.date === value)?.count || 0 };
                    }),
                );
            }
            if (path.endsWith('/verify-email')) throw new HttpError(410, 'Email verification is disabled');
        }
        if (path === '/api/v1/lua/errors' && method === 'POST') {
            this.rate(request, 'lua-errors-ip', 60, 600);
            const key = request.headers.get('secret-key');
            if (!key || key.length > 128) throw new HttpError(401, 'Invalid secret key');
            const owner = await this.first(
                'SELECT s.user_id FROM user_secret_key s JOIN user u ON u.id=s.user_id WHERE s.secret_key IN (?,?) AND s.is_deleted=0 AND u.is_deleted=0 AND u.is_disabled=0',
                ...uploadKeyAliases(key),
            );
            if (!owner) throw new HttpError(401, 'Invalid secret key');
            this.rate(request, 'lua-errors-user', 20, 600, String(owner.user_id));
            await saveLuaError(this.env.DB, owner.user_id, key, await luaErrorBody(request));
            return json(ok(undefined, 'Diagnostic saved'));
        }
        if (path === '/api/v1/player/bulk' && method === 'POST') {
            const key = request.headers.get('secret-key');
            if (!key || key.length > 128) throw new HttpError(401, 'Invalid secret key');
            const owner = await this.first(
                'SELECT s.user_id FROM user_secret_key s JOIN user u ON u.id=s.user_id WHERE s.secret_key IN (?,?) AND s.is_deleted=0 AND u.is_deleted=0 AND u.is_disabled=0',
                ...uploadKeyAliases(key),
            );
            if (!owner) throw new HttpError(401, 'Invalid secret key');
            this.rate(request, `upload:${owner.user_id}`, 120, 600);
            const input = await this.body(request);
            const version = game(url.searchParams.get('gameVersion'));
            const snapshots = !Array.isArray(input) && input?.snapshots;
            if (snapshots) {
                if (!Array.isArray(snapshots) || snapshots.length < 1 || snapshots.length > 4 ||
                    snapshots.some(s => !s || typeof s.id !== 'string' || !/^[a-zA-Z0-9_-]{8,80}$/.test(s.id)) ||
                    new Set(snapshots.map(s => s.id)).size !== snapshots.length)
                    throw new HttpError(400, 'Upload must contain 1-4 uniquely identified snapshots');
                const snapshotDate = (snapshot: Row) => {
                    try { return date(snapshot.players?.[0]?.currentDate); }
                    catch { return ''; } // Invalid items receive their own result; valid siblings still run.
                };
                snapshots.sort((a, b) => snapshotDate(a).localeCompare(snapshotDate(b)));
            } else if (!Array.isArray(input) || input.length < 1 || input.length > 200)
                throw new HttpError(400, 'Upload must contain 1-200 players');
            const career = await resolveCareer(this.env.DB, owner.user_id, version, url.searchParams.get('careerId'),
                () => hasUnlimitedCareers(this.env, owner.user_id));
            const scriptVersion = (url.searchParams.get('scriptVersion') || 'legacy')
                .slice(0, 80)
                .replace(/[^a-zA-Z0-9._-]/g, '');
            const editorVersion = (url.searchParams.get('editorVersion') || '')
                .slice(0, 80)
                .replace(/[^a-zA-Z0-9._ -]/g, '');
            const ingest = async (players: Row[], receipt?: SnapshotReceipt) => {
                try {
                    if (career.is_archived && !receipt)
                        throw new HttpError(
                            409,
                            'This career is archived. Restore it before uploading.',
                            'CAREER_ARCHIVED',
                        );
                    await this.upload(owner.user_id, version, players, career.id, scriptVersion, editorVersion, receipt);
                } catch (error) {
                    const message = error instanceof HttpError ? error.message : 'Upload failed. Please try again.';
                    await this.env.DB.batch([
                        this.statement(
                            'UPDATE career SET last_attempt=CURRENT_TIMESTAMP,last_error=? WHERE user_id=? AND id=?',
                            message,
                            owner.user_id,
                            career.id,
                        ),
                        this.statement(
                            "INSERT INTO career_upload_daily(user_id,day,script_version,failures) VALUES (?,date('now'),?,1) ON CONFLICT(user_id,day,script_version) DO UPDATE SET failures=failures+1",
                            owner.user_id,
                            scriptVersion,
                        ),
                    ]);
                    throw error;
                }
            };
            if (snapshots) {
                const results: { id: string; success: boolean; status?: number; code?: string; message?: string }[] = [];
                for (const snapshot of snapshots) {
                    try {
                        if (!Array.isArray(snapshot.players) || snapshot.players.length < 1 || snapshot.players.length > 200)
                            throw new HttpError(400, 'Snapshot must contain 1-200 players');
                        await ingest(snapshot.players, { id: snapshot.id,
                            hash: await this.hash(JSON.stringify(snapshot.players)), archived: Boolean(career.is_archived) });
                        results.push({ id: snapshot.id, success: true });
                    } catch (error) {
                        logD1Error('career.snapshot_upload', error);
                        const status = error instanceof HttpError ? error.status : 500;
                        results.push({ id: snapshot.id, success: false, status,
                            ...(error instanceof HttpError ? { code: error.code, message: error.message } : {}) });
                        // Do not let a later date overtake an earlier transient failure.
                        if ([408, 429].includes(status) || status >= 500) break;
                    }
                }
                return json({ success: true, results });
            }
            await ingest(input);
            return json({ success: true, message: 'Snapshot saved' });
        }

        const billingRoute = /^\/api\/v1\/billing\/(sandbox|live)\/(status|checkout)$/.exec(path);
        const billingMode = billingRoute?.[1] as BillingMode | undefined;
        const billingAction = billingRoute?.[2];
        const transactionRoute = /^\/api\/v1\/billing\/(sandbox|live)\/transactions\/(txn_[a-z0-9]{26})$/.exec(path);
        const transactionMode = transactionRoute?.[1] as BillingMode | undefined;
        const transactionId = transactionRoute?.[2];
        if (transactionMode && !billingEnabled(this.env, transactionMode)) throw new HttpError(404, 'Not found');
        if (billingMode && (!billingEnabled(this.env, billingMode) ||
            (billingAction === 'checkout' && !checkoutEnabled(this.env, billingMode))))
            throw new HttpError(404, 'Not found');
        const photoAccess = path === '/api/v1/player/photo-access' && method === 'GET';
        const photosRestricted = this.env.PLAYER_PHOTO_ENTITLEMENT_ENABLED === 'true';
        if (photoAccess && !photosRestricted) return json({ allowed: true, restricted: false });
        const user = await this.user(request);
        if (photoAccess) return json({ allowed: await hasProAccess(this.env, user.id), restricted: true });
        const protectedPhoto = photosRestricted && /^\/api\/v1\/player\/photo\/(24|25|26|27)\/([1-9]\d{0,8})$/.exec(path);
        if (protectedPhoto && ['GET', 'HEAD'].includes(method)) {
            if (!(await hasProAccess(this.env, user.id))) throw new HttpError(403, 'Player photos require Pro access');
            const response = await servePlayerPhoto(request, { DB: this.env.DB, PHOTO_STORE: createCosPhotoStore(this.env) },
                Number(protectedPhoto[1]), Number(protectedPhoto[2]));
            const headers = new Headers(response.headers);
            headers.set('Cache-Control', 'private, no-store');
            return new Response(response.body, { status: response.status, headers });
        }
        if (billingMode && billingAction === 'status' && method === 'GET')
            return json(await billingSubscription(this.env, user.id, billingMode));
        if (transactionMode && transactionId) {
            if (method !== 'GET') throw new HttpError(405, 'Method not allowed');
            this.rate(request, `paddle-transaction:${transactionMode}:${user.id}`, 30, 60);
            const payment = await transactionPayment(this.env, user.id, transactionMode, transactionId);
            if (!payment) throw new HttpError(404, 'Not found');
            const subscription = await billingSubscription(this.env, user.id, transactionMode);
            // Entitlement follows the signed-in account. The transaction id cannot select another user.
            return json({ transactionId, payment, entitled: subscription.entitled, validUntil: subscription.validUntil });
        }
        if (billingMode && billingAction === 'checkout' && method === 'POST')
            return this.handleCheckout(request, billingMode);
        if (path === '/api/v1/player/photos' && method === 'GET') {
            const allowed = !photosRestricted || await hasProAccess(this.env, user.id);
            const catalog = allowed ? await userPhotoCatalog(this.env.DB, user.id, game(url.searchParams.get('gameVersion'))) : { photos: [] };
            return json({ ...catalog, allowed });
        }
        if (path === '/api/v1/user/session/migrate' && method === 'POST') {
            if (user.session_id) return json(ok());
            const token = request.headers.get('token');
            if (!token) throw new HttpError(401, 'Session is not valid');
            const cookie = await this.createSession(request, user.id, token);
            await this.validateSockets(user.id);
            return Response.json(ok(), { headers: { 'Set-Cookie': cookie, 'Cache-Control': 'no-store' } });
        }
        if (path.startsWith('/api/v1/user/')) {
            if (path.endsWith('/verify-token') && method === 'POST') return json(ok(undefined, 'Token is valid'));
            if (path.endsWith('/info'))
                return json(
                    ok({
                        userID: user.id,
                        username: user.username,
                        email: user.email,
                        isEmailVerified: Boolean(user.is_email_verified),
                        emailLoginEnabled: Boolean(user.password),
                        googleLoginEnabled: Boolean(user.google_sub),
                        authMode: user.google_sub
                            ? user.password
                                ? 'google_and_password'
                                : 'google'
                            : 'email_password',
                    }),
                );
            if (path.endsWith('/logout') && method === 'POST') {
                if (user.session_id) {
                    await this.run('DELETE FROM customer_session WHERE id=?', user.session_id);
                    this.closeSockets(user.id, user.session_id);
                } else {
                    await this.run('UPDATE user SET token=NULL,update_time=CURRENT_TIMESTAMP WHERE id=?', user.id);
                    this.closeSockets(user.id);
                }
                return Response.json(ok(), { headers: { 'Set-Cookie': this.cookie(request, '', 0), 'Cache-Control': 'no-store' } });
            }
            if (path.endsWith('/secret') && method === 'GET') {
                const row = await this.first(
                    'SELECT secret_key FROM user_secret_key WHERE user_id=? AND is_deleted=0',
                    user.id,
                );
                return json(ok({ secretKey: canonicalUploadKey(row!.secret_key) }));
            }
            if (path.endsWith('/secret/refresh') && method === 'POST') {
                const value = secretKey();
                await this.run(
                    'UPDATE user_secret_key SET secret_key=?,update_time=CURRENT_TIMESTAMP WHERE user_id=?',
                    value,
                    user.id,
                );
                return json(ok({ secretKey: value }));
            }
            if (path.endsWith('/password') && method === 'POST') {
                this.rate(request, `password:${user.id}`, 10, 600);
                if (!user.password) throw new HttpError(400, 'This account uses Google sign-in and has no password.');
                const input = await this.body(request);
                if (!passwordValid(input.newPassword) || input.newPassword !== input.confirmNewPassword)
                    throw new HttpError(400, 'New password is invalid or does not match');
                if (
                    typeof input.oldPassword !== 'string' ||
                    new TextEncoder().encode(input.oldPassword).length > 72 ||
                    !(await bcrypt.compare(input.oldPassword, user.password))
                )
                    return json({ success: false, message: 'Old password not matched' });
                const passwordHash = await bcrypt.hash(input.newPassword, 10);
                await this.env.DB.batch([
                    this.statement('UPDATE user SET password=?,token=NULL,update_time=CURRENT_TIMESTAMP WHERE id=?', passwordHash, user.id),
                    this.statement('DELETE FROM customer_session WHERE user_id=?', user.id),
                ]);
                this.closeSockets(user.id);
                return Response.json(ok(undefined, 'Password updated. Please sign in again.'), { headers: { 'Set-Cookie': this.cookie(request, '', 0), 'Cache-Control': 'no-store' } });
            }
            if (path.endsWith('/setting')) {
                const setting = await this.settings(user.id);
                if (method === 'GET') return json(ok(this.settingResponse(setting)));
                if (method === 'POST') {
                    const input = await this.body(request);
                    if (input.category === 'default_game_version')
                        await this.run(
                            'UPDATE user_setting SET default_game_version=? WHERE user_id=?',
                            game(input.value),
                            user.id,
                        );
                    else if (input.category === 'enable_notification' && typeof input.value === 'boolean')
                        await this.run(
                            'UPDATE user_setting SET enable_notification=? WHERE user_id=?',
                            Number(input.value),
                            user.id,
                        );
                    else if (
                        input.category === 'notification_items' &&
                        settingsNames[input.subItem] &&
                        typeof input.value === 'boolean'
                    ) {
                        const list = new Set<string>(JSON.parse(setting.notification_items || '[]'));
                        input.value
                            ? list.add(settingsNames[input.subItem])
                            : list.delete(settingsNames[input.subItem]);
                        await this.run(
                            'UPDATE user_setting SET notification_items=? WHERE user_id=?',
                            JSON.stringify([...list]),
                            user.id,
                        );
                    } else throw new HttpError(400, 'Invalid setting');
                    return json(ok());
                }
            }
            if (path.includes('/email')) throw new HttpError(410, 'Email verification is disabled');
        }

        if (path.startsWith('/api/v1/careers')) {
            this.rate(request, `careers:${user.id}`, 180, 60);
            return careerRoutes(request, this.env.DB, user.id, game(url.searchParams.get('gameVersion')), () => this.body(request),
                () => hasUnlimitedCareers(this.env, user.id),
            );
        }
        if (path.startsWith('/api/v1/player')) {
            const version = game(url.searchParams.get('gameVersion'));
            const career = await resolveCareer(this.env.DB, user.id, version, url.searchParams.get('careerId'),
                () => hasUnlimitedCareers(this.env, user.id));
            if (method !== 'GET') throw new HttpError(405, 'Method not allowed');
            const players = await this.rows(
                `SELECT * FROM player WHERE user_id=? AND game_version=? AND save_id=? AND is_deleted=0 ${url.searchParams.get('includeArchived') === 'true' ? '' : 'AND is_archived=0'}`,
                user.id,
                version,
                career.id,
            );
            if (path === '/api/v1/player') return json(squad(players));
            if (path.endsWith('/count')) return json(players.length);
            if (path.endsWith('/trends')) {
                const history = await this.rows(
                    'SELECT player_id,in_game_date,overallrating,potential FROM player_status_history WHERE user_id=? AND game_version=? AND save_id=? AND is_deleted=0 ORDER BY in_game_date',
                    user.id,
                    version,
                    career.id,
                );
                return json(
                    players.map((p) => ({
                        playerID: p.player_id,
                        playerName: p.player_name,
                        preferredposition1: positions[Number(p.preferredposition1)],
                        positionType: positionType(p.preferredposition1),
                        trends: history.filter((r) => r.player_id === p.player_id).map(trend),
                    })),
                );
            }
            if (path.startsWith('/api/v1/player/detail/')) {
                const id = Number(path.split('/').pop());
                if (!Number.isSafeInteger(id) || id < 0) throw new HttpError(400, 'Invalid player ID');
                const player = players.find((p) => p.player_id === id) || (id === 0 ? players[0] : null);
                if (!player) return json(null);
                const history = await this.rows(
                    'SELECT * FROM player_status_history WHERE user_id=? AND game_version=? AND save_id=? AND player_id=? AND is_deleted=0 ORDER BY in_game_date',
                    user.id,
                    version,
                    career.id,
                    player.player_id,
                );
                return json({
                    thisPlayer: {
                        ...player,
                        playStylesList: JSON.parse(player.play_styles || '[]'),
                        playerProfile: player.player_profile ? JSON.parse(player.player_profile) : null,
                    },
                    trends: history.map(trend),
                    history: history.map((h) => ({
                        ...trend(h),
                        attributes: h.details ? JSON.parse(h.details) : null,
                    })),
                });
            }
        }
        if (path.startsWith('/api/v1/notification')) {
            const input = method === 'POST' ? await this.body(request) : null;
            const version = game(input?.gameVersion ?? url.searchParams.get('gameVersion'));
            const career = await resolveCareer(
                this.env.DB,
                user.id,
                version,
                input?.careerId ?? url.searchParams.get('careerId'),
                () => hasUnlimitedCareers(this.env, user.id),
            );
            if (path.endsWith('/unread-count') && method === 'GET')
                return json({
                    count: (await this.first(
                        'SELECT count(*) AS count FROM user_notification WHERE user_id=? AND game_version=? AND save_id=? AND is_deleted=0 AND is_read=0',
                        user.id,
                        version,
                        career.id,
                    ))!.count,
                });
            if (path.endsWith('/mark-read') && method === 'POST') {
                const id = Number(input.id);
                if (!Number.isSafeInteger(id) || id < 1) throw new HttpError(400, 'Invalid notification ID');
                await this.run(
                    'UPDATE user_notification SET is_read=1 WHERE id=? AND user_id=? AND game_version=? AND save_id=?',
                    id,
                    user.id,
                    version,
                    career.id,
                );
                return json(ok());
            }
            if (path.endsWith('/mark-all-read') && method === 'POST') {
                await this.run(
                    'UPDATE user_notification SET is_read=1 WHERE user_id=? AND game_version=? AND save_id=? AND is_read=0',
                    user.id,
                    version,
                    career.id,
                );
                return json(ok());
            }
            if (path === '/api/v1/notification' && method === 'GET') {
                const page = Number(url.searchParams.get('page') || 1),
                    limit = Number(url.searchParams.get('limit') || 10);
                if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100)
                    throw new HttpError(400, 'Invalid pagination');
                const filter = url.searchParams.get('filter') || 'all';
                if (filter !== 'all' && !notificationKinds.includes(filter)) throw new HttpError(400, 'Invalid filter');
                let where = 'n.user_id=? AND n.game_version=? AND n.save_id=? AND n.is_deleted=0';
                const values: any[] = [user.id, version, career.id];
                if (url.searchParams.get('onlyUnread') === 'true') where += ' AND n.is_read=0';
                if (filter !== 'all') {
                    where += ' AND n.message_subtype=?';
                    values.push(filter);
                }
                if (url.searchParams.get('pagination') === 'cursor') {
                    const beforeDate = url.searchParams.get('beforeDate');
                    const beforeId = url.searchParams.get('beforeId');
                    if (beforeDate !== null || beforeId !== null) {
                        const id = Number(beforeId);
                        if (beforeDate === null || beforeDate.length > 64 || !Number.isSafeInteger(id) || id < 1)
                            throw new HttpError(400, 'Invalid notification cursor');
                        where += ' AND (n.in_game_date,n.id) < (?,?)';
                        values.push(beforeDate, id);
                    }
                    const rows = await this.rows(
                        `SELECT n.*,p.player_name,p.preferredposition1 FROM user_notification n LEFT JOIN player p ON p.user_id=n.user_id AND p.game_version=n.game_version AND p.save_id=n.save_id AND p.player_id=n.player_id WHERE ${where} ORDER BY n.in_game_date DESC,n.id DESC LIMIT ?`,
                        ...values,
                        limit + 1,
                    );
                    const items = rows.slice(0, limit);
                    const last = items[items.length - 1];
                    return json({
                        items: items.map((n) => ({ ...n, player_position: positions[Number(n.preferredposition1)] })),
                        nextCursor: rows.length > limit ? { date: last.in_game_date, id: last.id } : null,
                    });
                }
                const total = (await this.first(
                    `SELECT count(*) AS count FROM user_notification n WHERE ${where}`,
                    ...values,
                ))!.count;
                const items = await this.rows(
                    `SELECT n.*,p.player_name,p.preferredposition1 FROM user_notification n LEFT JOIN player p ON p.user_id=n.user_id AND p.game_version=n.game_version AND p.save_id=n.save_id AND p.player_id=n.player_id WHERE ${where} ORDER BY n.in_game_date DESC,n.id DESC LIMIT ? OFFSET ?`,
                    ...values,
                    limit,
                    (page - 1) * limit,
                );
                return json({
                    total,
                    items: items.map((n) => ({ ...n, player_position: positions[Number(n.preferredposition1)] })),
                });
            }
        }
        throw new HttpError(404, 'Not found');
    }

    private async upload(
        userId: number,
        version: number,
        input: Row[],
        careerId: number,
        scriptVersion: string,
        editorVersion: string,
        receipt?: SnapshotReceipt,
    ) {
        if (receipt) {
            const saved = await this.first(
                'SELECT payload_hash FROM career_snapshot_receipt WHERE user_id=? AND save_id=? AND snapshot_id=?',
                userId, careerId, receipt.id,
            );
            if (saved) {
                if (saved.payload_hash !== receipt.hash)
                    throw new HttpError(409, 'Snapshot ID belongs to different data.', 'SNAPSHOT_ID_CONFLICT');
                // Receipt acknowledgment is a successful sync attempt, but must
                // not rewrite newer player/history data or increment uploads.
                await this.run(
                    'UPDATE career SET last_attempt=CURRENT_TIMESTAMP,last_error=NULL WHERE user_id=? AND id=?',
                    userId, careerId,
                );
                return;
            }
            if (receipt.archived) throw new HttpError(409, 'This career is archived. Restore it before uploading.', 'CAREER_ARCHIVED');
        }
        if (this.env.CAREER_LIMIT_ENABLED === 'true') {
            const primary = await this.first(
                'SELECT id FROM career WHERE user_id=? AND is_archived=0 ORDER BY last_upload DESC,id LIMIT 1',
                userId,
            );
            if (primary?.id !== careerId && !(await hasUnlimitedCareers(this.env, userId)))
                throw new HttpError(409, 'Free accounts can sync one active save. Archive the current syncing save to switch.', 'ACTIVE_CAREER_LIMIT');
        }
        let players: Row[];
        try {
            players = input.map((p) => {
                const normalized = { ...normalize(p, [...playerFields], userId, version), save_id: careerId };
                return { ...normalized, history_details: historyDetails(normalized) };
            });
        } catch (e) {
            throw new HttpError(400, e instanceof Error ? e.message : 'Invalid snapshot');
        }
        if (
            new Set(players.map((p) => p.player_id)).size !== players.length ||
            new Set(players.map((p) => p.in_game_date)).size !== 1
        )
            throw new HttpError(400, 'Snapshot must contain unique players and a single in-game date');
        const latest = await this.first(
            'SELECT max(in_game_date) AS date FROM player_status_history WHERE user_id=? AND game_version=? AND save_id=?',
            userId,
            version,
            careerId,
        );
        if (latest?.date && players[0].in_game_date < latest.date)
            throw new HttpError(
                409,
                'An older snapshot cannot replace newer career data. Create a new career and copy its script to track this earlier save.',
                'OLDER_SNAPSHOT',
            );
        const previous = await this.rows(
            'SELECT * FROM player WHERE user_id=? AND game_version=? AND save_id=?',
            userId,
            version,
            careerId,
        );
        const previousMap = new Map(previous.map((p) => [p.player_id, p]));
        // Missing masks in a particular editor must not erase known PlayStyles.
        for (const player of players) {
            if (player.play_styles == null) player.play_styles = previousMap.get(player.player_id)?.play_styles || '[]';
            if (player.player_profile == null)
                player.player_profile = previousMap.get(player.player_id)?.player_profile || null;
        }
        const setting = await this.settings(userId);
        const enabled: string[] = JSON.parse(setting.notification_items || '[]');
        const notifications: Row[] = [];
        const messages: { type: string; payload: Row }[] = [];
        for (const p of players) {
            const old = previousMap.get(p.player_id);
            if (!old || !setting.enable_notification) continue;
            const common = {
                user_id: userId,
                game_version: version,
                save_id: careerId,
                in_game_date: p.in_game_date,
                player_id: p.player_id,
                message_type: 'PlayerUpdate',
            };
            const payload = { playerID: p.player_id, playerName: p.player_name, gameVersion: version, careerId };
            const push = (kind: string, values: Row, details: Row) => {
                if (enabled.includes(kind)) {
                    notifications.push({ ...common, message_subtype: kind, ...values });
                    messages.push({ type: kind, payload: { ...payload, ...details } });
                }
            };
            if (Number(old.overallrating) !== Number(p.overallrating) || Number(old.potential) !== Number(p.potential))
                push(
                    notificationKinds[0],
                    {
                        old_overall_rating: old.overallrating,
                        overall_rating: p.overallrating,
                        old_potential: old.potential,
                        potential: p.potential,
                    },
                    {
                        oldOverallrating: old.overallrating,
                        overallrating: p.overallrating,
                        oldPotential: old.potential,
                        potential: p.potential,
                    },
                );
            if (Number(old.skillmoves) !== Number(p.skillmoves))
                push(
                    notificationKinds[1],
                    { old_skillmoves: old.skillmoves, skillmoves: p.skillmoves },
                    { oldSkillMoves: old.skillmoves, skillMoves: p.skillmoves },
                );
            if (Number(old.weakfootabilitytypecode) !== Number(p.weakfootabilitytypecode))
                push(
                    notificationKinds[2],
                    { old_weakfoot: old.weakfootabilitytypecode, weakfoot: p.weakfootabilitytypecode },
                    {
                        oldWeakFootAbilityTypeCode: old.weakfootabilitytypecode,
                        weakFootAbilityTypeCode: p.weakfootabilitytypecode,
                    },
                );
            if (old.play_styles !== p.play_styles)
                push(
                    notificationKinds[3],
                    { old_play_styles: old.play_styles, play_styles: p.play_styles },
                    { oldPlayStyles: old.play_styles, playStyles: p.play_styles },
                );
        }
        const columns = playerFields.filter(
            (name) => !['id', 'is_archived', 'is_deleted', 'create_time', 'update_time'].includes(name),
        );
        const selection = columns.map((name) => `json_extract(value,'$.${name}')`).join(',');
        const updates = columns
            .filter((name) => !['user_id', 'game_version', 'player_id'].includes(name))
            .map((name) => `${name}=excluded.${name}`)
            .join(',');
        const data = JSON.stringify(players);
        const batch = [
            this.statement(
                `INSERT INTO player(${columns.join(',')}) SELECT ${selection} FROM json_each(?) WHERE true ON CONFLICT(user_id,game_version,save_id,player_id) DO UPDATE SET ${updates},is_archived=0,is_deleted=0,update_time=CURRENT_TIMESTAMP`,
                data,
            ),
            this.statement(
                "UPDATE player SET is_archived=1,update_time=CURRENT_TIMESTAMP WHERE user_id=? AND game_version=? AND save_id=? AND player_id NOT IN (SELECT json_extract(value,'$.player_id') FROM json_each(?))",
                userId,
                version,
                careerId,
                data,
            ),
            this.statement(
                "INSERT INTO player_status_history(user_id,game_version,save_id,player_id,in_game_date,overallrating,potential,details) SELECT json_extract(value,'$.user_id'),json_extract(value,'$.game_version'),json_extract(value,'$.save_id'),json_extract(value,'$.player_id'),json_extract(value,'$.in_game_date'),json_extract(value,'$.overallrating'),json_extract(value,'$.potential'),json_extract(value,'$.history_details') FROM json_each(?) WHERE true ON CONFLICT(user_id,game_version,save_id,player_id,in_game_date) DO UPDATE SET overallrating=excluded.overallrating,potential=excluded.potential,details=excluded.details,update_time=CURRENT_TIMESTAMP",
                data,
            ),
        ];
        if (notifications.length) {
            const names = [
                'user_id',
                'game_version',
                'save_id',
                'in_game_date',
                'player_id',
                'message_type',
                'message_subtype',
                'old_overall_rating',
                'overall_rating',
                'old_potential',
                'potential',
                'old_skillmoves',
                'skillmoves',
                'old_weakfoot',
                'weakfoot',
                'old_play_styles',
                'play_styles',
            ];
            batch.push(
                this.statement(
                    `INSERT INTO user_notification(${names.join(',')}) SELECT ${names.map((name) => `json_extract(value,'$.${name}')`).join(',')} FROM json_each(?)`,
                    JSON.stringify(notifications),
                ),
            );
        }
        batch.push(
            this.statement(
                'UPDATE career SET last_upload=CURRENT_TIMESTAMP,last_attempt=CURRENT_TIMESTAMP,last_error=NULL,last_game_date=?,player_count=?,script_version=?,editor_version=?,upload_count=upload_count+1 WHERE user_id=? AND id=?',
                players[0].in_game_date,
                players.length,
                scriptVersion,
                editorVersion,
                userId,
                careerId,
            ),
            this.statement(
                'INSERT INTO career_upload(user_id,save_id,in_game_date,script_version,editor_version) VALUES (?,?,?,?,?) ON CONFLICT(user_id,save_id,in_game_date) DO UPDATE SET last_seen=CURRENT_TIMESTAMP,script_version=excluded.script_version,editor_version=excluded.editor_version',
                userId,
                careerId,
                players[0].in_game_date,
                scriptVersion,
                editorVersion,
            ),
            this.statement(
                "INSERT INTO career_upload_daily(user_id,day,script_version,successes) VALUES (?,date('now'),?,1) ON CONFLICT(user_id,day,script_version) DO UPDATE SET successes=successes+1",
                userId,
                scriptVersion,
            ),
        );
        if (receipt) batch.push(this.statement(
            'INSERT INTO career_snapshot_receipt(user_id,save_id,snapshot_id,payload_hash) VALUES (?,?,?,?)',
            userId, careerId, receipt.id, receipt.hash,
        ));
        logD1Usage('career.snapshot_upload', ...await this.env.DB.batch(batch));
        if (createCosPhotoStore(this.env)) {
            this.ctx.waitUntil(
                discoverPhotos(this.env.DB, version, players.map(p => Number(p.player_id)))
                    .then(() => processPhotoJobs({ DB: this.env.DB, PHOTO_STORE: createCosPhotoStore(this.env), PHOTO_ENCODER: encodePlayerPhoto }, 3))
                    .catch(error => {
                        if (!logD1Error('photo.discovery', error)) console.error('player_photo_discovery', String(error));
                    }),
            );
        }
        messages.push({ type: 'Snapshot.Saved', payload: { gameVersion: version, careerId } });
        await this.validateSockets(userId);
        for (const socket of this.ctx.getWebSockets(String(userId)))
            for (const message of messages) {
                try {
                    socket.send(JSON.stringify(message));
                } catch {
                    /* Disconnected client; notification is stored in D1. */
                }
            }
    }

    async webSocketMessage(socket: WebSocket, message: string | ArrayBuffer) {
        if (message === 'ping') socket.send('pong');
    }
    async webSocketClose(socket: WebSocket, code: number, reason: string) {
        socket.close([1005, 1006, 1015].includes(code) ? 1000 : code, reason);
    }
    async webSocketError(socket: WebSocket) {
        socket.close(1011, 'Connection error');
    }
}

export default {
    async scheduled(_controller: ScheduledController, env: Env, ctx: ExecutionContext) {
        if (Date.now() < Date.parse(env.PHOTO_MAINTENANCE_PAUSE_UNTIL ?? '')) return;
        if (!createCosPhotoStore(env)) return;
        ctx.waitUntil(env.BACKEND.getByName('fc-career-top').photoMaintenance()
            .catch(error => {
                if (!logD1Error('photo.scheduled', error)) console.error('player_photo_scheduled', String(error));
            }));
    },
    async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
        const photo = /^\/api\/v1\/player\/photo\/(24|25|26|27)\/([1-9]\d{0,8})$/.exec(new URL(request.url).pathname);
        if (photo && env.PLAYER_PHOTO_ENTITLEMENT_ENABLED !== 'true') {
            if (!['GET', 'HEAD'].includes(request.method)) return new Response('Method not allowed', { status: 405, headers: { 'Cache-Control': 'no-store' } });
            const imageUrl = new URL(request.url);
            const revision = imageUrl.searchParams.get('v') || '';
            const cacheKey = new Request(imageUrl.origin + imageUrl.pathname + '?format=webp-v1' + (/^[a-f0-9]{64}$/.test(revision) ? '&v=' + revision : ''));
            const cached = await caches.default.match(cacheKey);
            const response = cached || await servePlayerPhoto(cacheKey, { DB: env.DB, PHOTO_STORE: createCosPhotoStore(env) }, Number(photo[1]), Number(photo[2]));
            if (!cached && response.status === 200 && response.headers.get('Content-Type') === 'image/webp') ctx.waitUntil(caches.default.put(cacheKey, response.clone()));
            if (request.headers.get('If-None-Match') === response.headers.get('ETag') && response.headers.has('ETag')) return new Response(null, { status: 304, headers: response.headers });
            return request.method === 'HEAD' ? new Response(null, response) : response;
        }
        // Buffer a bounded upload before forwarding it. This also lets the actor
        // reject authentication without leaving the caller's stream unread.
        if (request.body) {
            const diagnostic = new URL(request.url).pathname.replace(/\/$/, '') === '/api/v1/lua/errors';
            const limit = diagnostic ? 16 * 1024 : 1024 * 1024;
            const reader = request.body.getReader();
            const parts: Uint8Array[] = [];
            let length = 0;
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                length += value.byteLength;
                if (length > limit) {
                    await reader.cancel();
                    return json(
                        { success: false, message: diagnostic ? 'Diagnostic exceeds 16 KB' : 'Upload exceeds 1 MB' },
                        413,
                    );
                }
                parts.push(value);
            }
            const bytes = new Uint8Array(length);
            let offset = 0;
            for (const part of parts) {
                bytes.set(part, offset);
                offset += part.byteLength;
            }
            request = new Request(request, { body: bytes });
        }
        const origin = request.headers.get('Origin');
        const allowed = (env.ALLOWED_ORIGINS || '')
            .split(',')
            .map((v) => v.trim())
            .filter(Boolean);
        if (origin && !allowed.includes(origin)) return json({ success: false, message: 'Origin is not allowed' }, 403);
        const path = new URL(request.url).pathname;
        const webhookMode = /^\/api\/v1\/billing\/(sandbox|live)\/webhook$/.exec(path)?.[1] as BillingMode | undefined;
        if (webhookMode) {
            if (!billingEnabled(env, webhookMode)) return json({ message: 'Not found' }, 404);
            if (request.method !== 'POST') return json({ message: 'Method not allowed' }, 405);
            try {
                await handlePaddleWebhook(env, request, webhookMode);
                return json({ success: true });
            } catch (error) {
                if (error instanceof HttpError) return json({ message: error.message }, error.status);
                logD1Error(`api.billing.${webhookMode}_webhook`, error);
                return json({ message: 'Webhook processing failed' }, 500);
            }
        }
        const cookieAuth = request.headers.has('Cookie') && !path.startsWith('/api/v1/admin/');
        if ((cookieAuth && !['GET', 'HEAD', 'OPTIONS'].includes(request.method)) || path === '/ws' || path === '/api/v1/user/session/migrate' || path === '/api/v1/user/login' || path === '/api/v1/user/google') {
            const local = Boolean(origin && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin));
            const customerOrigins = (local ? env.ALLOWED_ORIGINS : env.CUSTOMER_ALLOWED_ORIGINS || env.ALLOWED_ORIGINS || '').split(',').map(v => v.trim());
            if (!origin || !customerOrigins.includes(origin)) return json({ success: false, message: 'Origin is not allowed' }, 403);
        }
        const headers: Record<string, string> = {
            'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type,token,secret-key',
            Vary: 'Origin',
        };
        if (origin) headers['Access-Control-Allow-Origin'] = origin;
        if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
        const response = await env.BACKEND.getByName('fc-career-top').fetch(request);
        if (response.status === 101) return response;
        const output = new Response(response.body, response);
        for (const [name, value] of Object.entries(headers)) output.headers.set(name, value);
        return output;
    },
} satisfies ExportedHandler<Env>;
