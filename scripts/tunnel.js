import { spawn } from 'node:child_process';
import http from 'node:http';

const PORT = 5173;
const LOCAL_URL = `http://127.0.0.1:${PORT}`;

function isServerListening(url) {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      res.resume();
      resolve(true);
    });
    req.on('error', () => resolve(false));
    req.setTimeout(1500, () => {
      req.destroy();
      resolve(false);
    });
  });
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  console.log('\n======================================================');
  console.log('   Starting Project R with Cloudflare Tunnel');
  console.log('======================================================\n');

  let viteProcess = null;
  const isRunning = await isServerListening(LOCAL_URL);

  if (isRunning) {
    console.log(`[vite] Dev server already active on ${LOCAL_URL}`);
  } else {
    console.log('[vite] Starting local Vite dev server...');
    viteProcess = spawn('npx', ['vite'], {
      stdio: ['inherit', 'pipe', 'pipe'],
      shell: true,
      env: { ...process.env, TUNNEL: 'true' },
    });

    viteProcess.stdout.on('data', (data) => {
      const text = data.toString();
      // Optional: forward vite messages or filter
      if (text.includes('ready in') || text.includes('Local:')) {
        process.stdout.write(`[vite] ${text.trim()}\n`);
      }
    });

    viteProcess.stderr.on('data', (data) => {
      process.stderr.write(`[vite error] ${data.toString()}`);
    });

    // Wait until Vite is responding
    let attempts = 0;
    while (attempts < 20) {
      await wait(500);
      const ready = await isServerListening(LOCAL_URL);
      if (ready) break;
      attempts++;
    }
  }

  console.log('\n[cloudflared] Launching Cloudflare Tunnel (protocol: http2)...');

  // Using --protocol http2 for maximum stability on Windows
  const cfProcess = spawn(
    'npx',
    ['--yes', 'cloudflared', 'tunnel', '--url', LOCAL_URL, '--protocol', 'http2'],
    {
      stdio: ['ignore', 'pipe', 'pipe'],
      shell: true,
    }
  );

  let tunnelUrlFound = false;

  const handleTunnelOutput = (chunk) => {
    const text = chunk.toString();
    const match = text.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/i);
    if (match && !tunnelUrlFound) {
      tunnelUrlFound = true;
      const tunnelUrl = match[0];
      console.log('\n' + '='.repeat(68));
      console.log('  \x1b[32m\x1b[1mSUCCESS: Cloudflare Tunnel is LIVE!\x1b[0m');
      console.log('  ------------------------------------------------------------------');
      console.log(`  \x1b[1mPublic Tunnel URL:\x1b[0m  \x1b[36m\x1b[1m${tunnelUrl}\x1b[0m`);
      console.log(`  \x1b[1mLocal Dev Server:\x1b[0m   ${LOCAL_URL}`);
      console.log('  ------------------------------------------------------------------');
      console.log('  Access your app from any device (phone, laptop, external network)!');
      console.log('  Press Ctrl+C to safely shut down Vite and the Tunnel.');
      console.log('='.repeat(68) + '\n');
    }
  };

  cfProcess.stdout.on('data', handleTunnelOutput);
  cfProcess.stderr.on('data', handleTunnelOutput);

  const cleanup = () => {
    console.log('\n[cleanup] Shutting down Cloudflare Tunnel and Vite...');
    if (cfProcess && !cfProcess.killed) {
      try {
        if (process.platform === 'win32') {
          spawn('taskkill', ['/pid', cfProcess.pid.toString(), '/T', '/F']);
        } else {
          cfProcess.kill('SIGTERM');
        }
      } catch {
        // ignore
      }
    }
    if (viteProcess && !viteProcess.killed) {
      try {
        if (process.platform === 'win32') {
          spawn('taskkill', ['/pid', viteProcess.pid.toString(), '/T', '/F']);
        } else {
          viteProcess.kill('SIGTERM');
        }
      } catch {
        // ignore
      }
    }
    process.exit(0);
  };

  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);
  process.on('exit', cleanup);
}

main().catch((err) => {
  console.error('[tunnel error]', err);
  process.exit(1);
});
