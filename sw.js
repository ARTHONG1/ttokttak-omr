const FILES=["app.js","scan.js","index.html","style.css","mark.svg","pdf.min.mjs","pdf.worker.min.mjs"],VERSION='d502affc256205bc';
// Cache only the static build manifest, never arbitrary requests or user files.
const prefix = `ttoktak-b20:${self.registration.scope}:`
const name = prefix + VERSION
const assets = FILES.map((path) => new URL(path, self.registration.scope).href)
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(name)
      await cache.addAll(assets.map((url) => new Request(url, { cache: 'reload' })))
    })(),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== name) await caches.delete(key)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return
  const url =
    event.request.url === self.registration.scope
      ? new URL('./index.html', self.registration.scope).href
      : event.request.url
  if (assets.includes(url))
    event.respondWith(
      caches.open(name).then(async (cache) => (await cache.match(url)) || fetch(event.request)),
    )
})
