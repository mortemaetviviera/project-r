import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Resolves HMR port for HTTPS Cloudflare tunnels and reverse proxies.
function cloudflareTunnelHmr() {
  return {
    name: 'cloudflare-tunnel-hmr',
    enforce: 'post',
    transform(code, id) {
      if (id.includes('vite/dist/client/client.mjs') || id.includes('/@vite/client')) {
        return code.replace(
          'hmrPort || importMetaUrl.port',
          'hmrPort || (importMetaUrl.protocol === "https:" ? 443 : (importMetaUrl.port || 80))'
        );
      }
    }
  };
}

export default defineConfig(() => {
  const isTunnel = process.env.TUNNEL === 'true' || process.env.CLOUDFLARE_TUNNEL === 'true';

  return {
    plugins: [react(), cloudflareTunnelHmr()],
    server: {
      host: true,
      port: 5173,
      strictPort: true,
      allowedHosts: isTunnel ? true : undefined, // Allow *.trycloudflare.com only when tunnel mode is active
      ...(isTunnel ? {
        hmr: {
          clientPort: 443
        }
      } : {})
    },
    preview: {
      host: true,
      port: 4173,
      strictPort: true,
      allowedHosts: true
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: (id) => {
            const normalized = id.replace(/\\/g, '/');
            if (normalized.includes('/node_modules/react-router')) return 'vendor-router';
            if (
              normalized.includes('/node_modules/react-dom/') ||
              normalized.includes('/node_modules/react/') ||
              normalized.includes('/node_modules/scheduler/')
            ) {
              return 'vendor-react';
            }
          }
        }
      }
    }
  };
})

