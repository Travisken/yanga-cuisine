/*
  Yanga Cuisine service worker.
  Purpose: faster repeat visits and a friendly offline page on weak connections.

  - Pages: network first, but if the network takes longer than 3 seconds the last visited copy is shown.
  - Build files (/_next/static): cached forever (their names change when the code changes).
  - Pictures and fonts: served from cache instantly and refreshed in the background.
  - Never touches /admin, /api, form posts, video range requests or Next's own navigation data.

  To force every visitor onto fresh copies after a big change, bump VERSION.
*/
const VERSION = "v1";
const STATIC = "yanga-static-" + VERSION;
const MEDIA = "yanga-media-" + VERSION;
const PAGES = "yanga-pages-" + VERSION;
const OFFLINE_URL = "/offline";
const MAX_MEDIA = 80;
const MAX_PAGES = 30;
const SLOW_NETWORK_MS = 3000;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then((cache) => cache.add(new Request(OFFLINE_URL, { cache: "reload" })))
      .catch(() => {})
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = [STATIC, MEDIA, PAGES];
      for (const key of await caches.keys()) {
        if (key.startsWith("yanga-") && !keep.includes(key)) await caches.delete(key);
      }
      if (self.registration.navigationPreload) {
        try {
          await self.registration.navigationPreload.enable();
        } catch (e) {
          /* not supported */
        }
      }
      await self.clients.claim();
    })(),
  );
});

async function trim(name, max) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  if (keys.length > max) await Promise.all(keys.slice(0, keys.length - max).map((k) => cache.delete(k)));
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function pageResponse(event) {
  const request = event.request;
  const cache = await caches.open(PAGES);
  const cached = await cache.match(request);

  const network = Promise.resolve(event.preloadResponse)
    .then((preloaded) => preloaded || fetch(request))
    .then((response) => {
      if (response && response.ok && !response.redirected) {
        cache.put(request, response.clone());
        trim(PAGES, MAX_PAGES);
      }
      return response;
    });
  // Let the page cache finish updating even after the visitor has already been served.
  event.waitUntil(network.catch(() => {}));

  if (!cached) {
    return network.catch(async () => (await cache.match(OFFLINE_URL)) || Response.error());
  }
  return Promise.race([network, delay(SLOW_NETWORK_MS).then(() => cached)]).catch(() => cached);
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response && response.ok) cache.put(request, response.clone());
  return response;
}

async function staleWhileRevalidate(event, cacheName, max) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(event.request);
  const refresh = fetch(event.request)
    .then((response) => {
      if (response && response.ok) {
        cache.put(event.request, response.clone());
        trim(cacheName, max);
      }
      return response;
    })
    .catch(() => undefined);
  if (hit) {
    event.waitUntil(refresh);
    return hit;
  }
  return (await refresh) || Response.error();
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/admin") || url.pathname.startsWith("/api")) return;
  if (request.headers.has("range")) return;
  if (request.headers.get("rsc") || url.searchParams.has("_rsc")) return;

  if (request.mode === "navigate") {
    event.respondWith(pageResponse(event));
    return;
  }
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request, STATIC));
    return;
  }
  if (url.pathname.startsWith("/_next/image") || /\.(?:png|jpe?g|webp|avif|svg|ico|woff2?)$/.test(url.pathname)) {
    event.respondWith(staleWhileRevalidate(event, MEDIA, MAX_MEDIA));
  }
});
