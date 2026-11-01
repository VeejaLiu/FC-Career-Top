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
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
