interface Env { API: Fetcher; ASSETS: Fetcher }
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const path = new URL(request.url).pathname;
    if (path.startsWith('/api/v1/') || path === '/ws') {
      if (path === '/api/v1/user/google/challenge' && !request.headers.has('Origin')) {
        const headers = new Headers(request.headers);
        headers.set('Origin', new URL(request.url).origin);
        return env.API.fetch(new Request(request, { headers }));
      }
      return env.API.fetch(request);
    }
    if (path.startsWith('/player-photos/')) {
      const headers = new Headers();
      const cookie = request.headers.get('Cookie');
      if (cookie) headers.set('Cookie', cookie);
      const access = await env.API.fetch(new Request(new URL('/api/v1/player/photo-access', request.url), { headers }));
      const policy: { allowed?: boolean; restricted?: boolean } = access.ok ? await access.json() : {};
      if (!policy.allowed) return new Response(null, { status: access.ok ? 403 : access.status, headers: { 'Cache-Control': 'no-store' } });
      const asset = await env.ASSETS.fetch(request);
      if (!policy.restricted) return asset;
      const response = new Response(asset.body, asset);
      response.headers.set('Cache-Control', 'private, no-store');
      return response;
    }
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
