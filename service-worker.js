const CACHE_NAME = 'monitor-binance-pwa-v1';
const APP_SHELL = [
  'index.html',
  'manifest.webmanifest',
  'icon.svg',
  'app-icon.svg',
  'icon-192.png',
  'icon-512.png'
];
const EXTERNAL_ASSET_HOSTS = new Set([
  'cdn.tailwindcss.com',
  'fonts.googleapis.com',
  'fonts.gstatic.com'
]);
const scopeUrl = new URL(self.registration.scope);
const appShellUrls = APP_SHELL.map(path => new URL(path, scopeUrl).href);
const indexUrl = new URL('index.html', scopeUrl).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(appShellUrls);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames
      .filter(name => name.startsWith('monitor-binance-pwa-') && name !== CACHE_NAME)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function networkFirst(request, fallbackUrl = request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (response.ok || response.type === 'opaque') {
      await cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cachedResponse = await cache.match(fallbackUrl);
    if (cachedResponse) return cachedResponse;
    throw error;
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const requestUrl = new URL(request.url);
  if (request.mode === 'navigate' &&
    requestUrl.origin === scopeUrl.origin &&
    requestUrl.href.startsWith(scopeUrl.href)) {
    event.respondWith(networkFirst(request, indexUrl));
    return;
  }

  if (EXTERNAL_ASSET_HOSTS.has(requestUrl.hostname) &&
    ['script', 'style', 'font'].includes(request.destination)) {
    event.respondWith(networkFirst(request));
    return;
  }

  if (requestUrl.origin === scopeUrl.origin &&
    requestUrl.href.startsWith(scopeUrl.href)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cachedResponse = await cache.match(request);
      if (cachedResponse) return cachedResponse;

      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    })());
  }
});
