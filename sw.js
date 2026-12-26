const CACHE_NAME = 'mccare-pwa-shell-v4';
const SHELL_ASSETS = ['./', './index.html', './manifest.json'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Jangan cegat request POST (sinkronisasi data offline ke server)
  if (event.request.method !== 'GET') return;

  // Selalu ambil data terbaru dari jaringan agar data EMR selalu realtime,
  // fallback ke cache / index.html jika HP sedang offline total
  event.respondWith(
    fetch(event.request).catch(() =>
      caches.match(event.request).then((res) => res || caches.match('./index.html'))
    )
  );
});
