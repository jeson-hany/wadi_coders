
const CACHE_NAME = 'wadi-coders-v4';
const OFFLINE_URL = 'index.html';

const ASSETS_TO_CACHE = [
  'index.html',
  'manifest.json',
  'css/style.css',
  'js/app.js',
  'js/quiz.js',
  'js/progress.js',
  'js/codeblock.js',
  'js/challenge.js',
  'data/courses.json',
  'assets/icons/icon-192.svg',
  'assets/icons/icon-512.svg',

  'courses/python/index.html',
  'courses/python/variables.html',
  'courses/python/conditions.html',
  'courses/python/loops.html',
  'courses/python/functions.html',
  'courses/python/lists.html',
  'courses/python/projects.html',

  'courses/cpp/index.html',
  'courses/cpp/variables.html',
  'courses/cpp/input-output.html',
  'courses/cpp/conditions.html',
  'courses/cpp/loops.html',
  'courses/cpp/functions.html',
  'courses/cpp/arrays.html',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      Promise.all(
        ASSETS_TO_CACHE.map(function (url) {
          return cache.add(url).catch(function () {
          
            return Promise.resolve();
          });
        })
      )
    )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('message', event => {
  var data = event.data || {};
  if (!data || !data.type) return;

  if (data.type === 'WARMUP_OFFLINE') {
    event.waitUntil((async function () {
      const cache = await caches.open(CACHE_NAME);
      await Promise.all(
        ASSETS_TO_CACHE.map(function (url) {
          return cache.add(url).catch(function () { return Promise.resolve(); });
        })
      );

      // Notify all clients that offline is ready.
      const clients = await self.clients.matchAll({ includeUncontrolled: true, type: 'window' });
      clients.forEach(function (c) {
        try { c.postMessage({ type: 'OFFLINE_READY' }); } catch (e) {}
      });
    })());
  }
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  const reqUrl = new URL(event.request.url);
  const sameOrigin = reqUrl.origin === self.location.origin;
  if (!sameOrigin) return;

  event.respondWith((async function () {
    const cache = await caches.open(CACHE_NAME);

    // Pages: try network first, then cache.
    if (event.request.mode === 'navigate') {
      try {
        const fresh = await fetch(event.request);
        if (fresh && fresh.ok) cache.put(event.request, fresh.clone());
        return fresh;
      } catch (e) {
        // Support trailing slash navigations: /courses/python/ => /courses/python/index.html
        if (reqUrl.pathname.endsWith('/')) {
          const mapped = await cache.match(reqUrl.pathname + 'index.html');
          if (mapped) return mapped;
        }

        const cachedNav = await cache.match(event.request);
        if (cachedNav) return cachedNav;

        return (await cache.match(OFFLINE_URL)) || new Response('Offline', { status: 503 });
      }
    }

    // Assets: cache first; if missing, fetch and store.
    const cached = await cache.match(event.request);
    if (cached) return cached;

    try {
      const fresh = await fetch(event.request);
      if (fresh && fresh.ok) cache.put(event.request, fresh.clone());
      return fresh;
    } catch (e) {
      return new Response('', { status: 503, statusText: 'Offline' });
    }
  })());
});