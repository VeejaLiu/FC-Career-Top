import assert from 'node:assert/strict';
import { verifyTurnstile } from '../src/worker/turnstile';

async function main() {
    const host = 'app.fccareer.top';
    const check = (token: unknown) => verifyTurnstile('test', host, 'signup', token);
    const valid = { success: true, hostname: host, action: 'signup' };
    const original = globalThis.fetch;
    try {
        globalThis.fetch = async () => { throw new Error('offline'); };
        for (const token of [undefined, '', 'x'.repeat(2049)])
            await assert.rejects(check(token), { status: 403 });
        await assert.rejects(check('token'), { status: 503 });
        await assert.rejects(verifyTurnstile(undefined, host, 'signup', 'token'), { status: 503 });
        for (const change of [{ success: false }, { action: 'login' }, { hostname: 'other.example' }]) {
            globalThis.fetch = async () => Response.json({ ...valid, ...change });
            await assert.rejects(check('token'), { status: 403 });
        }
        globalThis.fetch = async () => Response.json(valid);
        await check('token');
    } finally {
        globalThis.fetch = original;
    }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
