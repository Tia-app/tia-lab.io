const CACHE_PREFIX = "tia-lab-";
const STATIC_CACHE = CACHE_PREFIX + "static-v1";
const PAGE_CACHE = CACHE_PREFIX + "pages-v1";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== STATIC_CACHE && key !== PAGE_CACHE).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          const cache = await caches.open(PAGE_CACHE);
          await cache.put(request, response.clone());
        }
        return response;
      } catch (error) {
        const cached = await caches.match(request);
        if (cached) return cached;
        const fallback = await caches.match(new URL("./", self.registration.scope).href);
        if (fallback) return fallback;
        throw error;
      }
    })());
    return;
  }

  if (url.pathname.includes("/api/")) return;
  const isStatic = /\.(?:js|css|mjs|woff2?|ttf|otf|png|jpe?g|webp|svg|ico|json|webmanifest)$/i.test(url.pathname);
  if (!isStatic) return;

  const cachePromise = caches.open(STATIC_CACHE);
  const refreshPromise = cachePromise.then((cache) => fetch(request).then(async (response) => {
    if (response && response.ok && response.type === "basic") {
      await cache.put(request, response.clone());
    }
    return response;
  }));

  event.waitUntil(refreshPromise.then(() => undefined).catch(() => undefined));
  event.respondWith(cachePromise.then(async (cache) => {
    const cached = await cache.match(request);
    if (cached) return cached;
    return refreshPromise;
  }));
});
