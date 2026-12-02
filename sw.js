/* Офлайн для метро: приложение открывается и работает без интернета.
   Свои файлы — «сначала сеть»: при связи всегда свежая версия (и она же кладётся в кэш),
   без связи или если сеть не ответила за 3 секунды — из кэша.
   Шрифты и Firebase SDK — из кэша, обновляются в фоне.
   Firestore, Gemini и всё остальное чужое не трогаем: прогресс лежит в localStorage
   и уходит в облако, когда связь вернётся. */
const CACHE = "enapp-v1";
const CDN = /^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|www\.gstatic\.com\/firebasejs)\//;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["./", "manifest.webmanifest", "icon-192.png"])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

function networkFirst(req) {
  return caches.open(CACHE).then((cache) => new Promise((resolve) => {
    let done = false;
    const fallback = () => cache.match(req, { ignoreSearch: req.mode === "navigate" }).then((hit) => hit || cache.match("./"));
    const timer = setTimeout(() => { fallback().then((hit) => { if (hit && !done) { done = true; resolve(hit); } }); }, 3000);
    fetch(req).then((res) => {
      if (res && res.ok) cache.put(req, res.clone());
      clearTimeout(timer);
      if (!done) { done = true; resolve(res); }
    }).catch(() => {
      clearTimeout(timer);
      fallback().then((hit) => { if (!done) { done = true; resolve(hit || Response.error()); } });
    });
  }));
}
function staleWhileRevalidate(req) {
  return caches.open(CACHE).then((cache) => cache.match(req).then((hit) => {
    const net = fetch(req).then((res) => { if (res && (res.ok || res.type === "opaque")) cache.put(req, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    if (url.hash.startsWith("#import")) return;
    e.respondWith(networkFirst(req));
  } else if (CDN.test(req.url)) {
    e.respondWith(staleWhileRevalidate(req));
  }
});
