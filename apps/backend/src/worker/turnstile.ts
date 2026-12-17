import { HttpError } from './http';

export async function verifyTurnstile(secret: string | undefined, hostname: string, action: string, token: unknown) {
    const invalid = new HttpError(403, 'Verification required', 'TURNSTILE_REQUIRED');
    const unavailable = new HttpError(503, 'Verification unavailable', 'TURNSTILE_UNAVAILABLE');
    if (!secret) throw unavailable;
    if (typeof token !== 'string' || !token || token.length > 2048) throw invalid;
    let result;
    try {
        const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
            method: 'POST',
            body: new URLSearchParams({ secret, response: token }),
            signal: AbortSignal.timeout(6000),
        });
        if (!response.ok) throw unavailable;
        result = await response.json<{ success: boolean; hostname: string; action: string }>();
    } catch {
        throw unavailable;
    }
    if (result?.success !== true || result.hostname !== hostname || result.action !== action) throw invalid;
}
