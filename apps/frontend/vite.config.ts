import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const backend = process.env.FCT_PROXY_TARGET || 'http://localhost:8888';

export default defineConfig({
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: backend,
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq, request) => {
            if (request.url?.startsWith('/api/v1/user/google/challenge') && !request.headers.origin)
              proxyReq.setHeader('Origin', `http://${request.headers.host}`);
          });
        },
      },
      '/ws': { target: backend.replace(/^http/, 'ws'), changeOrigin: true, ws: true },
    },
  },
  plugins: [react()],
});
