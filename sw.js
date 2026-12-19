/* Tiempo de Pantallas · funciona sin internet.
   Guarda una copia de la app; si hay internet la actualiza en segundo plano
   (la versión nueva se ve la siguiente vez que se abre la app). */
const VERSION = "tp-v31";
const ARCHIVOS = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return; // Firebase y lo demás pasan directo
  e.respondWith(caches.open(VERSION).then(async c => {
    const guardado = await c.match(r, { ignoreSearch: true }) || (r.mode === "navigate" ? await c.match("index.html") : null);
    const red = fetch(r).then(resp => { if (resp && resp.ok) c.put(r, resp.clone()); return resp; }).catch(() => null);
    if (guardado) { e.waitUntil(red); return guardado; }
    return (await red) || new Response("Sin internet", { status: 503 });
  }));
});
