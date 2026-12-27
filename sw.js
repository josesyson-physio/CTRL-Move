// Ctrl+Move service worker: offline-first app shell.
const CACHE = 'ctrlmove-1798392465225';
const SHELL = ['./', './index.html', './assets/app.js', './assets/app.css', './manifest.webmanifest', './icon.svg', './icon-192.png', './badge-96.png', './fonts/figtree.woff2', './fonts/schibsted-grotesk.woff2', './fonts/dm-mono-500.woff2'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // other sites go straight to the network
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});

// Tapping a reminder focuses Ctrl+Move (or opens it) on the screen the reminder points to.
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './#/home', self.registration.scope);
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      const open = list.find((c) => c.url.startsWith(self.registration.scope));
      if (open) {
        open.postMessage({ type: 'open', hash: url.hash || '#/home' });
        return open.focus();
      }
      return self.clients.openWindow(url.href);
    })
  );
});

// Ready for Web Push from a server: a JSON message { title, body, url, tag }.
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Ctrl+Move', {
    body: d.body || 'Time for a short break.',
    tag: d.tag || 'ctrlmove-push',
    icon: './icon-192.png',
    badge: './badge-96.png',
    data: { url: d.url || './#/move' },
  }));
});
