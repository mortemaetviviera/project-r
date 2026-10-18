import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Automatic HMR port resolver for HTTPS Cloudflare tunnels & reverse proxies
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

// https://vite.dev/config/
export default defineConfig(() => {
  const isTunnel = process.env.TUNNEL === 'true' || process.env.CLOUDFLARE_TUNNEL === 'true';

  return {
    plugins: [react(), cloudflareTunnelHmr()],
    server: {
      host: true, // Listen on 0.0.0.0 & :: (IPv4 and IPv6)
      port: 5173,
      strictPort: true,
      allowedHosts: true, // Allow *.trycloudflare.com and any custom tunnel domain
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
            if (id.includes('node_modules/react') && !id.includes('node_modules/react-dom')) return 'vendor-react';
            if (id.includes('node_modules/react-dom')) return 'vendor-react';
            if (id.includes('node_modules/react-router-dom')) return 'vendor-router';
          }
        }
      }
    }
  };
})

