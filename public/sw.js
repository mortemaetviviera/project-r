const CACHE_NAME = 'lycoris-cache-v14';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/logo/logo-purple.svg',
  '/logo/logo-red.svg',
  '/logo/logo-white.svg',
];

const ROUTES = ['/', '/rules', '/modules', '/masteran', '/leader'];

// Netlify rewrites every unknown path to index.html with 200. Cache HTML only for
// known route navigations so missing assets / junk URLs never poison the cache.
const shouldCache = (request, response) => {
  if (!response || response.status !== 200 || response.type !== 'basic') return false;
  const isHtml = (response.headers.get('content-type') || '').includes('text/html');
  if (!isHtml) return true;
  return request.mode === 'navigate' && ROUTES.includes(new URL(request.url).pathname);
};

const putInCache = async (request, response) => {
  if (!shouldCache(request, response)) return;
  const cache = await caches.open(CACHE_NAME);
  await cache.put(request, response.clone());
};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        STATIC_ASSETS.map(async (asset) => {
          try {
            const response = await fetch(asset);
            if (response.ok) {
              await cache.put(asset, response);
            } else {
              console.warn(`[Lycoris SW] Precache returned status ${response.status} for: ${asset}`);
            }
          } catch (err) {
            console.warn(`[Lycoris SW] Failed to precache asset ${asset}:`, err);
          }
        })
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(cacheNames.map((cache) => (cache !== CACHE_NAME ? caches.delete(cache) : undefined)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/.netlify/')) return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          event.waitUntil(putInCache(event.request, networkResponse).catch(() => {}));
          return networkResponse;
        })
        .catch(async () => {
          return (
            (await caches.match(event.request)) ||
            (await caches.match('/')) ||
            (await caches.match('/index.html')) ||
            Response.error()
          );
        })
    );
    return;
  }

  // Hashed Vite chunks under /assets/ are immutable; skip background revalidation.
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(event.request).then(async (cachedResponse) => {
        if (cachedResponse) return cachedResponse;
        const networkResponse = await fetch(event.request);
        event.waitUntil(putInCache(event.request, networkResponse).catch(() => {}));
        return networkResponse;
      })
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        event.waitUntil(
          fetch(event.request)
            .then((networkResponse) => putInCache(event.request, networkResponse))
            .catch(() => {})
        );
        return cachedResponse;
      }

      return fetch(event.request)
        .then((networkResponse) => {
          event.waitUntil(putInCache(event.request, networkResponse).catch(() => {}));
          return networkResponse;
        })
        .catch(() => Response.error());
    })
  );
});
