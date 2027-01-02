const prefix = `omr2:${self.registration.scope}:`
const current = prefix + '9c17ac772105a8f65cbc014ed815c173b87886a838d580a9c7c50ab601a1de2d'
const assets = ["index.html","main.js","main.css","scan.js","pdf.min.mjs","pdf.worker.min.mjs","inter-latin-400-normal.woff2","inter-latin-500-normal.woff2","inter-latin-600-normal.woff2","inter-latin-700-normal.woff2","inter-latin-800-normal.woff2","NOTICE.txt"]
const urls = assets.map((path) => new URL(path, self.registration.scope).href)

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(current)
      .then((cache) =>
        cache.addAll(urls.map((url) => new Request(url, { cache: 'reload', redirect: 'error' }))),
      ),
  )
})

self.addEventListener('message', (event) => {
  if (event.data !== 'check-offline' || !event.ports[0]) return
  event.waitUntil(
    caches
      .keys()
      .then(async (keys) => {
        if (!keys.includes(current)) return false
        const cache = await caches.open(current)
        const entries = new Set((await cache.keys()).map((request) => request.url))
        return urls.every((url) => entries.has(url))
      })
      .catch(() => false)
      .then((ready) => event.ports[0].postMessage(ready)),
  )
})

// Wait for the previous version's tabs to close before retiring its files.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(prefix) && key !== current)
            .map((key) => caches.delete(key)),
        ),
      ),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = request.url === self.registration.scope ? urls[0] : request.url
  if (request.method !== 'GET' || !urls.includes(url)) return
  event.respondWith(
    caches.open(current).then(async (cache) => (await cache.match(url)) ?? fetch(request)),
  )
})
