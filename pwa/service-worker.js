/* BUILD_CONFIG is replaced with a content-derived version and scope at build time. */
const { cacheName, basePath, precache } = BUILD_CONFIG;
const cachePrefix = `matorin:${basePath || '/'}:`;
const root = `${basePath}/`;
const fallback = `${basePath}/offline.html`;
const runtimeCache = `${cacheName}:runtime`;
const withinScope = pathname => pathname.startsWith(root);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(precache)));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(cachePrefix) && name !== cacheName && name !== runtimeCache).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});
self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});
async function save(request, response) {
  if (!response.ok || response.type === 'opaque') return;
  const cache = await caches.open(runtimeCache);
  await cache.put(request, response.clone());
  const keys = await cache.keys();
  // Bound runtime artwork / RSC caches; no visitor form data is stored.
  for (const key of keys.slice(0, Math.max(0, keys.length - 120))) await cache.delete(key);
}
async function cached(request) {
  return (await (await caches.open(runtimeCache)).match(request)) || (await caches.open(cacheName)).match(request);
}
async function onlineFirst(request, navigation) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    const response = await fetch(request, { signal: controller.signal });
    await save(request, response);
    return response;
  } catch {
    const match = await cached(request);
    if (match) return match;
    // Next.js adds a request hash to static RSC payload URLs. Match the
    // exported .txt resource without that hash, never an HTML document.
    const resource = new URL(request.url);
    if (resource.pathname.endsWith('.txt')) {
      resource.searchParams.delete('_rsc');
      const payload = await (await caches.open(cacheName)).match(resource.href);
      if (payload) return payload;
    }
    if (navigation) {
      const url = new URL(request.url);
      const documentPath = url.pathname.endsWith('/') ? url.pathname : `${url.pathname}/`;
      const document = await (await caches.open(cacheName)).match(documentPath);
      if (document) return document;
      const offline = await (await caches.open(cacheName)).match(fallback);
      if (offline) return offline;
    }
    return new Response('Нет соединения', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  } finally { clearTimeout(timeout); }
}
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !withinScope(url.pathname)) return;
  const isDocument = request.mode === 'navigate';
  const isRsc = request.headers.get('RSC') === '1' || url.searchParams.has('_rsc') || url.pathname.endsWith('.txt');
  if (isDocument || isRsc) {
    event.respondWith(onlineFirst(request, isDocument));
    return;
  }
  event.respondWith((async () => {
    const match = await cached(request);
    if (match) return match;
    try { const response = await fetch(request); await save(request, response); return response; }
    catch { return new Response('', { status: 503 }); }
  })());
});
