import type { PhotoStore } from './cos-photos';
import { logD1Error, logD1Usage } from './d1-observability.ts';

export interface PhotoEnv {
    DB: D1Database;
    PHOTO_STORE?: PhotoStore;
    PHOTO_ENCODER?: (bytes: Uint8Array) => Promise<Uint8Array>;
}

interface PhotoJob {
    game_version: number;
    player_id: number;
    attempts: number;
    status: string;
    byte_size: number;
}
interface PhotoMetadata {
    contentType: string;
    revision: string;
    bytes: number;
}

const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const STORAGE_BUDGET = 50 * 1024 * 1024 * 1024; // Operational cost guard; not a COS capacity limit.
const DAILY_WRITES = 1000; // Bound acquisition cost; COS has no KV-style daily write quota.
const validVersion = (v: number) => [24, 25, 26, 27].includes(v);
const validId = (id: number) => Number.isSafeInteger(id) && id > 0 && id <= 100_000_000;
const keyFor = (version: number, id: number) => `players/${version}/${id}`;
const noStore = (message: string, status: number) => new Response(message, { status, headers: { 'Cache-Control': 'no-store' } });

export async function discoverPhotos(db: D1Database, version: number, ids: number[]) {
    if (!validVersion(version)) throw new Error('Unsupported photo game version');
    const unique = [...new Set(ids.filter(validId))];
    if (!unique.length) return;
    if (unique.length > 200) throw new Error('Photo discovery exceeds squad limit');
    await db.prepare(`INSERT INTO player_photo(game_version,player_id)
        SELECT ?,value FROM json_each(?) WHERE true
        ON CONFLICT(game_version,player_id) DO NOTHING`)
        .bind(version, JSON.stringify(unique)).run();
}

// Also repairs discovery if a Worker ended immediately after committing a squad.
export async function reconcilePhotoRosters(db: D1Database) {
    const result = await db.prepare(`INSERT INTO player_photo(game_version,player_id)
        SELECT DISTINCT p.game_version,p.player_id FROM player p
        JOIN career c ON c.id=p.save_id JOIN user u ON u.id=p.user_id
        WHERE p.is_archived=0 AND p.is_deleted=0 AND c.is_archived=0
        AND u.is_deleted=0 AND u.is_disabled=0
        AND p.game_version IN (24,25,26,27) AND p.player_id BETWEEN 1 AND 100000000
        ON CONFLICT(game_version,player_id) DO NOTHING`).run();
    logD1Usage('photo.reconcile_rosters', result);
}

export async function readPngPhoto(response: Response): Promise<Uint8Array> {
    if (!response.ok) throw new Error(`Photo source HTTP ${response.status}`);
    if (response.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'image/png')
        throw new Error('Photo source did not return PNG');
    if (Number(response.headers.get('Content-Length')) > MAX_PHOTO_BYTES || !response.body)
        throw new Error('Photo exceeds size limit');
    const reader = response.body.getReader();
    const parts: Uint8Array[] = [];
    let length = 0;
    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            length += value.byteLength;
            if (length > MAX_PHOTO_BYTES) throw new Error('Photo exceeds size limit');
            parts.push(value);
        }
    } catch (error) {
        await reader.cancel().catch(() => undefined);
        throw error;
    }
    const bytes = new Uint8Array(length);
    let offset = 0;
    for (const part of parts) { bytes.set(part, offset); offset += part.length; }
    if (length < 45 || bytes.slice(0, 8).join(',') !== '137,80,78,71,13,10,26,10')
        throw new Error('Invalid PNG signature');
    const view = new DataView(bytes.buffer);
    if (view.getUint32(8) !== 13 || String.fromCharCode(...bytes.slice(12, 16)) !== 'IHDR')
        throw new Error('Invalid PNG header');
    const width = view.getUint32(16), height = view.getUint32(20);
    if (width < 32 || height < 32 || width > 1024 || height > 1024)
        throw new Error('Invalid photo dimensions');
    let foundData = false, foundEnd = false;
    for (let at = 8; at + 12 <= length;) {
        const size = view.getUint32(at);
        const end = at + 12 + size;
        if (end > length) throw new Error('Truncated PNG');
        const type = String.fromCharCode(...bytes.slice(at + 4, at + 8));
        if (type === 'IDAT' && size > 0) foundData = true;
        if (type === 'IEND') { foundEnd = size === 0 && end === length; break; }
        at = end;
    }
    if (!foundData || !foundEnd) throw new Error('Incomplete PNG');
    return bytes;
}

async function markReady(db: D1Database, job: PhotoJob, key: string, metadata: PhotoMetadata, now: number, source: string) {
    await db.prepare(`UPDATE player_photo SET status='ready',object_key=?,content_type=?,revision=?,byte_size=?,
        source_url=?,last_error=NULL,lease_until=0,updated_at=? WHERE game_version=? AND player_id=?`)
        .bind(key, metadata.contentType, metadata.revision, metadata.bytes, source, now, job.game_version, job.player_id).run();
}

export async function processPhotoJobs(env: PhotoEnv, limit = 6, fetcher: typeof fetch = fetch, now = Math.floor(Date.now() / 1000)) {
    if (!env.PHOTO_STORE) return 0;
    const owner = crypto.randomUUID();
    const lock = await env.DB.prepare('UPDATE player_photo_control SET lease_until=?,lease_owner=? WHERE id=1 AND lease_until<=?')
        .bind(now + 300, owner, now).run();
    if (!lock.meta.changes) return 0;
    let completed = 0;
    try {
        const control = await env.DB.prepare('SELECT writes_day,daily_writes FROM player_photo_control WHERE id=1').first<{ writes_day: number; daily_writes: number }>();
        if (control?.writes_day === Math.floor(now / 86400) && control.daily_writes >= DAILY_WRITES) return 0;
        const queue = await selectDuePhotoJobs(env.DB,limit,now);
        logD1Usage('photo.select_due_jobs', queue);
        const jobs = queue.results;
        for (const job of jobs) {
            const key = keyFor(job.game_version, job.player_id);
            // EA's current ratings website still uses the FC25 photo collection.
            // The game's namespace isolates rosters; this is not a dated-photo claim.
            const source = `https://ratings-images-prod.pulse.ea.com/FC25/full/player-portraits/p${job.player_id}.png?padding=0.7`;
            await env.DB.prepare("UPDATE player_photo SET status=CASE WHEN status='ready' THEN 'ready' ELSE 'processing' END,lease_until=?,attempts=attempts+1,updated_at=? WHERE game_version=? AND player_id=?")
                .bind(now + 300, now, job.game_version, job.player_id).run();
            try {
                // Recover a successful COS write if the subsequent D1 update failed.
                const stored = await env.PHOTO_STORE.get(key);
                if (stored.value && stored.metadata?.revision && stored.metadata.contentType === 'image/webp') {
                    await markReady(env.DB, job, key, stored.metadata, now, source);
                    completed++;
                    continue;
                }
                const response = stored.value && stored.metadata?.contentType === 'image/png'
                    ? new Response(stored.value, { headers: { 'Content-Type': 'image/png' } })
                    : await fetcher(source, { redirect: 'manual', signal: AbortSignal.timeout(10_000) });
                const input = await readPngPhoto(response);
                if (!env.PHOTO_ENCODER) throw new Error('Photo encoder unavailable');
                const bytes = await env.PHOTO_ENCODER(input);
                if (bytes.byteLength < 16 || bytes.byteLength > 128 * 1024 || String.fromCharCode(...bytes.slice(0,4)) !== 'RIFF' || String.fromCharCode(...bytes.slice(8,12)) !== 'WEBP')
                    throw new Error('Photo encoder did not return bounded WebP');
                const used = await env.DB.prepare("SELECT COALESCE(sum(byte_size),0) AS n FROM player_photo WHERE status='ready'").first<{ n: number }>();
                const previousBytes = job.status === 'ready' ? Math.max(0, job.byte_size) : 0;
                if (bytes.byteLength > previousBytes && (used?.n || 0) + bytes.byteLength - previousBytes > STORAGE_BUDGET)
                    throw new Error('Photo storage budget reached');
                const day = Math.floor(now / 86400);
                const budget = await env.DB.prepare(`UPDATE player_photo_control SET writes_day=?,
                    daily_writes=CASE WHEN writes_day=? THEN daily_writes+1 ELSE 1 END
                    WHERE id=1 AND (writes_day<>? OR daily_writes<?)`).bind(day, day, day, DAILY_WRITES).run();
                if (!budget.meta.changes) throw new Error('Photo daily write budget reached');
                const revision = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), b => b.toString(16).padStart(2, '0')).join('');
                const metadata = { contentType: 'image/webp', revision, bytes: bytes.byteLength };
                await env.PHOTO_STORE.put(key, bytes, metadata);
                await markReady(env.DB, job, key, metadata, now, source);
                completed++;
            } catch (error) {
                const message = (error instanceof Error ? error.message : 'Photo import failed').slice(0, 200);
                const missing = message === 'Photo source HTTP 403' || /HTTP (404|410)/.test(message);
                const delay = missing ? 7 * 86400 : /budget/.test(message) ? 86400 : Math.min(86400, 300 * 2 ** Math.min(job.attempts, 8));
                await env.DB.prepare('UPDATE player_photo SET status=?,next_attempt=?,lease_until=0,last_error=?,updated_at=? WHERE game_version=? AND player_id=?')
                    .bind(job.status === 'ready' ? 'ready' : missing ? 'missing' : 'retry', now + delay, message, now, job.game_version, job.player_id).run();
                console.warn('player_photo_import', { version: job.game_version, playerId: job.player_id, error: message });
            }
        }
    } finally {
        await env.DB.prepare('UPDATE player_photo_control SET lease_until=0,lease_owner=NULL WHERE id=1 AND lease_owner=?').bind(owner).run();
    }
    return completed;
}

export function selectDuePhotoJobs(db: D1Database, limit: number, now: number) {
    // Look up each priority in index order, then merge at most two small batches.
    const batchSize = Math.max(1, Math.min(limit, 6));
    const select = `SELECT game_version,player_id,attempts,status,byte_size,
        CASE WHEN status='ready' THEN 0 ELSE 1 END AS priority,
        CASE WHEN status='processing' THEN lease_until ELSE next_attempt END AS due
        FROM player_photo INDEXED BY idx_photo_due_queue
        WHERE (status IN ('pending','retry','missing','processing') OR (status='ready' AND content_type='image/png'))
        AND COALESCE(last_error,'') NOT IN ('Photo source HTTP 403','Official portrait unavailable HTTP403')
        AND (CASE WHEN status='ready' THEN 0 ELSE 1 END)=?
        AND (CASE WHEN status='processing' THEN lease_until ELSE next_attempt END)<=?
        ORDER BY due,attempts,game_version,player_id LIMIT ?`;
    return db.prepare(`WITH legacy AS (${select}), roster AS (${select})
        SELECT * FROM legacy UNION ALL SELECT * FROM roster
        ORDER BY priority,due,attempts,game_version,player_id LIMIT ?`)
        .bind(0, now, batchSize, 1, now, batchSize, batchSize).all<PhotoJob>();
}

export async function servePlayerPhoto(request: Request, env: PhotoEnv, version: number, id: number) {
    if (!['GET', 'HEAD'].includes(request.method)) return noStore('Method not allowed', 405);
    if (!validVersion(version) || !validId(id) || !env.PHOTO_STORE) return noStore('Photo not found', 404);
    try {
        // Public unknown-ID probes must never issue billable object-storage reads.
        const admitted = await env.DB.prepare("SELECT revision FROM player_photo WHERE game_version=? AND player_id=? AND status='ready'")
            .bind(version, id).first<{ revision: string }>();
        if (!admitted) return noStore('Photo not found', 404);
        const result = await env.PHOTO_STORE.get(keyFor(version, id));
        if (!result.value || !result.metadata?.revision || !['image/png', 'image/webp'].includes(result.metadata.contentType))
            return noStore('Photo not found', 404);
        const etag = `"${result.metadata.revision}"`;
        const headers = new Headers({ 'Content-Type': result.metadata.contentType, 'Cache-Control': 'public, max-age=86400', ETag: etag, 'X-Content-Type-Options': 'nosniff' });
        if (request.headers.get('If-None-Match') === etag) return new Response(null, { status: 304, headers });
        return new Response(request.method === 'HEAD' ? null : result.value, { headers });
    } catch (error) {
        logD1Error('photo.serve', error);
        return noStore('Photo temporarily unavailable', 503);
    }
}

export async function userPhotoCatalog(db: D1Database, userId: number, version: number) {
    const result = await db.prepare(`SELECT player_id AS playerID,revision FROM player_photo
        WHERE game_version=? AND status='ready' AND player_id IN
        (SELECT player_id FROM player WHERE user_id=? AND game_version=? AND is_deleted=0)`)
        .bind(version, userId, version).all<{ playerID: number; revision: string }>();
    return { photos: result.results };
}
