export interface StoredPhotoMetadata { contentType: string; revision: string; bytes: number }
export interface PhotoStore {
    get(key: string): Promise<{ value: ArrayBuffer | null; metadata: StoredPhotoMetadata | null }>;
    put(key: string, bytes: Uint8Array, metadata: StoredPhotoMetadata): Promise<void>;
}
export interface CosPhotoEnv {
    COS_PHOTO_BUCKET?: string;
    COS_PHOTO_REGION?: string;
    COS_PHOTO_SECRET_ID?: string;
    COS_PHOTO_SECRET_KEY?: string;
}

const hex = (bytes: ArrayBuffer) => Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
const encode = (value: string) => encodeURIComponent(value).replace(/[!'()*]/g, c => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
async function hmac(key: string, value: string) {
    const cryptoKey = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
    return hex(await crypto.subtle.sign('HMAC', cryptoKey, new TextEncoder().encode(value)));
}

// COS XML API signing as documented at cloud.tencent.com/document/product/436/7778.
// SHA-1 here is the provider's HMAC protocol; credentials never enter URLs.
export async function cosAuthorization(method: string, url: URL, headers: Headers, secretId: string, secretKey: string, now = Math.floor(Date.now() / 1000)) {
    const time = `${now - 30};${now + 300}`;
    const values = new Map<string, string>();
    headers.forEach((v, k) => { if (k !== 'authorization') values.set(encode(k).toLowerCase(), encode(v)); });
    values.set('host', encode(url.host));
    const names = [...values.keys()].sort();
    const httpHeaders = names.map(k => `${k}=${values.get(k)}`).join('&');
    const httpString = `${method.toLowerCase()}\n${url.pathname}\n\n${httpHeaders}\n`;
    const digest = hex(await crypto.subtle.digest('SHA-1', new TextEncoder().encode(httpString)));
    const signature = await hmac(await hmac(secretKey, time), `sha1\n${time}\n${digest}\n`);
    return `q-sign-algorithm=sha1&q-ak=${secretId}&q-sign-time=${time}&q-key-time=${time}&q-header-list=${names.join(';')}&q-url-param-list=&q-signature=${signature}`;
}

export function createCosPhotoStore(env: CosPhotoEnv, fetcher: typeof fetch = fetch): PhotoStore | undefined {
    const { COS_PHOTO_BUCKET: bucket, COS_PHOTO_REGION: region, COS_PHOTO_SECRET_ID: id, COS_PHOTO_SECRET_KEY: secret } = env;
    if (!bucket || !region || !id || !secret) return undefined;
    if (!/^[a-z0-9][a-z0-9-]+-\d+$/.test(bucket) || !/^ap-[a-z-]+$/.test(region)) throw new Error('Invalid COS photo configuration');
    const objectUrl = (key: string) => {
        if (!/^players\/(24|25|26|27)\/[1-9]\d{0,8}$/.test(key)) throw new Error('Invalid photo storage key');
        return new URL(`https://${bucket}.cos.${region}.myqcloud.com/fc-career-top/player-photos/${key}`);
    };
    const request = async (method: string, key: string, headers = new Headers(), body?: Uint8Array) => {
        const url = objectUrl(key);
        headers.set('Authorization', await cosAuthorization(method, url, headers, id, secret));
        return fetcher(url, { method, headers, body, redirect: 'manual', signal: AbortSignal.timeout(10_000) });
    };
    return {
        async get(key) {
            const response = await request('GET', key);
            if (response.status === 404) { await response.body?.cancel(); return { value: null, metadata: null }; }
            if (!response.ok) { await response.body?.cancel(); throw new Error(`COS photo read HTTP ${response.status}`); }
            const contentType = response.headers.get('Content-Type')?.split(';')[0] || '';
            const revision = response.headers.get('x-cos-meta-sha256') || '';
            const size = Number(response.headers.get('Content-Length'));
            if (!['image/png', 'image/webp'].includes(contentType) || !/^[a-f0-9]{64}$/.test(revision) || !size || size > 2 * 1024 * 1024) {
                await response.body?.cancel(); throw new Error('Invalid stored COS photo');
            }
            const value = await response.arrayBuffer();
            if (value.byteLength !== size) throw new Error('Truncated stored COS photo');
            return { value, metadata: { contentType, revision, bytes: size } };
        },
        async put(key, bytes, metadata) {
            if (metadata.contentType !== 'image/webp' || bytes.length < 16 || String.fromCharCode(...bytes.slice(0,4)) !== 'RIFF' || String.fromCharCode(...bytes.slice(8,12)) !== 'WEBP')
                throw new Error('Only compressed WebP photographs may be stored');
            const headers = new Headers({ 'Content-Type': metadata.contentType, 'x-cos-meta-sha256': metadata.revision, 'Cache-Control': 'private, no-store' });
            const response = await request('PUT', key, headers, bytes);
            await response.body?.cancel();
            if (!response.ok) throw new Error(`COS photo write HTTP ${response.status}`);
        },
    };
}
