import type { PhotoEnv } from './player-photos';

export interface Fc27PhotoInput { id: number; bytes?: Uint8Array; unavailable?: string }
interface Outcome { id: number; success: boolean; unavailable?: boolean; error?: string }

function validateWebp(bytes: Uint8Array) {
    if (bytes.length < 30 || bytes.length > 128 * 1024 || String.fromCharCode(...bytes.slice(0,4)) !== 'RIFF' || String.fromCharCode(...bytes.slice(8,12)) !== 'WEBP') throw new Error('Invalid compressed WebP');
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (view.getUint32(4, true) + 8 !== bytes.length) throw new Error('Truncated WebP');
    const type = String.fromCharCode(...bytes.slice(12,16));
    let width = 0, height = 0;
    if (type === 'VP8X') {
        if (bytes[20] & 2) throw new Error('Animated images are not photographs');
        width = 1 + bytes[24] + (bytes[25] << 8) + (bytes[26] << 16);
        height = 1 + bytes[27] + (bytes[28] << 8) + (bytes[29] << 16);
    } else if (type === 'VP8 ') {
        if (bytes[23] !== 0x9d || bytes[24] !== 1 || bytes[25] !== 0x2a) throw new Error('Invalid WebP frame');
        width = view.getUint16(26,true) & 0x3fff; height = view.getUint16(28,true) & 0x3fff;
    } else if (type === 'VP8L' && bytes[20] === 0x2f) {
        const bits = view.getUint32(21,true); width = (bits & 0x3fff) + 1; height = ((bits >>> 14) & 0x3fff) + 1;
    }
    if (!width || !height || width > 256 || height > 256) throw new Error('Invalid compressed photo dimensions');
}

// Internal service-binding RPC only: the explicit FC27 preload is separate from
// the small daily budget for ordinary incremental roster uploads.
export async function preloadFc27Photos(env: PhotoEnv, entries: Fc27PhotoInput[]) {
    if (!env.PHOTO_STORE) throw new Error('Photo storage unavailable');
    if (!Array.isArray(entries) || !entries.length || entries.length > 32) throw new Error('Preload batch must contain 1–32 players');
    const ids = new Set<number>();
    for (const entry of entries) {
        if (!entry || !Number.isSafeInteger(entry.id) || entry.id <= 0 || entry.id > 100_000_000 || ids.has(entry.id)) throw new Error('Invalid/duplicate preload player ID');
        ids.add(entry.id);
        if (entry.bytes instanceof Uint8Array) validateWebp(entry.bytes);
        else if (typeof entry.unavailable !== 'string' || !entry.unavailable.length) throw new Error('Missing preload photo/result');
    }
    const now = Math.floor(Date.now()/1000), owner = crypto.randomUUID();
    const lock = await env.DB.prepare('UPDATE player_photo_control SET lease_until=?,lease_owner=? WHERE id=1 AND lease_until<=?').bind(now+300,owner,now).run();
    if (!lock.meta.changes) return { busy: true, results: [] as Outcome[] };
    try {
        const ready = new Set((await env.DB.prepare("SELECT player_id FROM player_photo WHERE game_version=27 AND status='ready' AND content_type='image/webp' AND player_id IN (SELECT value FROM json_each(?))").bind(JSON.stringify([...ids])).all<{player_id:number}>()).results.map(p=>p.player_id));
        const records: Record<string,unknown>[] = [], results: Outcome[] = [];
        let index = 0;
        const work = async () => {
            while (index < entries.length) {
                const entry = entries[index++];
                if (ready.has(entry.id)) { results.push({id:entry.id,success:true}); continue; }
                const source = `https://ratings-images-prod.pulse.ea.com/FC25/full/player-portraits/p${entry.id}.png?padding=0.7`;
                if (!entry.bytes) {
                    records.push({id:entry.id,status:'missing',key:null,revision:null,bytes:0,source,error:entry.unavailable!.slice(0,160),next:now+7*86400+entry.id%3600});
                    results.push({id:entry.id,success:true,unavailable:true}); continue;
                }
                try {
                    const revision = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',entry.bytes)),b=>b.toString(16).padStart(2,'0')).join('');
                    const key = `players/27/${entry.id}`;
                    await env.PHOTO_STORE!.put(key,entry.bytes,{contentType:'image/webp',revision,bytes:entry.bytes.length});
                    records.push({id:entry.id,status:'ready',key,revision,bytes:entry.bytes.length,source,error:null,next:0});
                    results.push({id:entry.id,success:true});
                } catch (error) { results.push({id:entry.id,success:false,error:(error instanceof Error?error.message:'Photo store failed').slice(0,160)}); }
            }
        };
        await Promise.all(Array.from({length:4},work));
        if (records.length) await env.DB.prepare(`INSERT INTO player_photo(game_version,player_id,status,attempts,next_attempt,object_key,content_type,revision,byte_size,source_url,last_error,updated_at)
            SELECT 27,json_extract(value,'$.id'),json_extract(value,'$.status'),1,json_extract(value,'$.next'),json_extract(value,'$.key'),
            CASE WHEN json_extract(value,'$.status')='ready' THEN 'image/webp' ELSE NULL END,
            json_extract(value,'$.revision'),json_extract(value,'$.bytes'),json_extract(value,'$.source'),json_extract(value,'$.error'),?
            FROM json_each(?) WHERE true ON CONFLICT(game_version,player_id) DO UPDATE SET
            status=excluded.status,next_attempt=excluded.next_attempt,object_key=excluded.object_key,content_type=excluded.content_type,revision=excluded.revision,
            byte_size=excluded.byte_size,source_url=excluded.source_url,last_error=excluded.last_error,lease_until=0,updated_at=excluded.updated_at
            WHERE player_photo.status<>'ready' OR player_photo.content_type<>'image/webp'`).bind(now,JSON.stringify(records)).run();
        return {busy:false,results};
    } finally { await env.DB.prepare('UPDATE player_photo_control SET lease_until=0,lease_owner=NULL WHERE id=1 AND lease_owner=?').bind(owner).run(); }
}
