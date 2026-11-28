/* Offline-Speicher der Web-App. Lädt beim Installieren alle eigenen Dateien und beantwortet danach jede
 * Anfrage aus dem Speicher. Fremde Adressen werden nie angefragt. Version: 74c831c3e044 */
const CACHE = "notenlesen-74c831c3e044";
const FILES = ["./","app.js","fonts/bravura.otf","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512-maskable.png","icons/icon-512.png","icons/icon.svg","manifest.webmanifest","style.css","worklet.js","index.html"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("notenlesen-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async (c) => {
      const hit = await c.match(e.request, { ignoreSearch: true });
      if (hit) return hit;
      if (e.request.mode === "navigate") {
        const index = await c.match("./");
        if (index) return index;
      }
      return fetch(e.request);
    }),
  );
});
