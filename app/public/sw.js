const CACHE_NAME = "sienna-studio-v6";
const PRECACHE = [
  "./",
  "./boot.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./fonts/bricolage-var.woff2",
  "./brand/sienna-plate-light.webp",
  "./fonts/instrument-serif-italic.woff2",
  "./fonts/jetbrains-mono-var.woff2",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then(async (keys) => {
      await Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)));
      await self.clients.claim();
      // v1 to v4 served pages from the cache first, so those tabs show the previous design: refresh them once
      if (keys.some((k) => /^sienna-studio-v[1-4]$/.test(k))) {
        const tabs = await self.clients.matchAll({ type: "window" });
        for (const tab of tabs) tab.navigate(tab.url).catch(() => {});
      }
    })
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/i/") ||
    url.pathname.startsWith("/samples/") || // video is fetched in ranges, and a 206 cannot be cached
    url.pathname === "/try" ||
    url.pathname === "/reset" ||
    url.pathname.startsWith("/.well-known/") ||
    url.pathname === "/openapi.json" ||
    url.pathname === "/llms.txt" ||
    url.pathname === "/mcp" ||
    url.pathname === "/robots.txt" ||
    url.pathname === "/sitemap.xml"
  ) {
    return;
  }
  // Pages come from the network first so a deploy shows on the first visit; cache HTML only for offline fallback
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const ct = res.headers.get("content-type") || "";
          if (res.ok && !res.redirected && ct.includes("text/html")) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put("./", copy));
          }
          return res;
        })
        .catch(() => caches.match("./"))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const network = fetch(event.request)
        .then((res) => {
          if (res.ok && !res.redirected) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
