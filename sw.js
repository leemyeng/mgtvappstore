/* ── Service Worker ── Samsung Internet 13+ / Chrome 80+ 兼容 */
const CACHE = 'store-v1';
const PRECACHE = ['/', '/index.html', '/manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const { request } = e;
  const url = new URL(request.url);

  /* APK 文件直接走网络，不缓存 */
  if (url.pathname.endsWith('.apk')) {
    e.respondWith(fetch(request));
    return;
  }

  /* 其余资源：网络优先，失败回落缓存 */
  e.respondWith(
    fetch(request)
      .then(res => {
        if (request.method === 'GET' && res.ok) {
          caches.open(CACHE).then(c => c.put(request, res.clone()));
        }
        return res;
      })
      .catch(() => caches.match(request))
  );
});

self.addEventListener('message', e => {
  if (e.data?.type === 'SKIP_WAITING') self.skipWaiting();
});
