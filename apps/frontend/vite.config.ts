import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const backend = process.env.FCT_PROXY_TARGET || 'http://localhost:8888';

function validatePaddleEnv(): Plugin {
  return {
    name: 'validate-paddle-env',
    configResolved(config) {
      if (config.command !== 'build') return;
      const env = loadEnv(config.mode, config.envDir || process.cwd(), 'VITE_');
      if (
        env.VITE_PADDLE_LIVE_CHECKOUT_ENABLED === 'true' &&
        !env.VITE_PADDLE_LIVE_CLIENT_TOKEN?.startsWith('live_')
      ) {
        throw new Error(
          'VITE_PADDLE_LIVE_CHECKOUT_ENABLED is true, but VITE_PADDLE_LIVE_CLIENT_TOKEN is missing or does not start with "live_".',
        );
      }
      if (
        env.VITE_PADDLE_SANDBOX_ENABLED === 'true' &&
        !env.VITE_PADDLE_SANDBOX_CLIENT_TOKEN?.startsWith('test_')
      ) {
        throw new Error(
          'VITE_PADDLE_SANDBOX_ENABLED is true, but VITE_PADDLE_SANDBOX_CLIENT_TOKEN is missing or does not start with "test_".',
        );
      }
    },
  };
}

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
  plugins: [react(), validatePaddleEnv()],
});
