/* Ayadati service worker.
   Two jobs: (1) carry a push while the app is closed, with its two reminder actions;
   (2) keep the app shell so the app opens fast and still opens with no connection.

   What is cached: the shell only — the HTML, the manifest and the icons. Nothing from
   Firestore, Google APIs, the invite endpoint or any other API is ever cached or served
   from a cache: a doctor must never see yesterday's queue because of us. */

const SHELL_CACHE = 'aya-shell-2026-12-26-1';
const SHELL_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable-512.png',
  '/doctor-landing-logo.png',
];

/* Never let these reach the cache, even by accident. */
const NEVER_CACHE = [
  'firestore.googleapis.com',
  'identitytoolkit.googleapis.com',
  'securetoken.googleapis.com',
  'firebaseinstallations.googleapis.com',
  'googleapis.com',
  'script.google.com',
  'resend.com',
  'gstatic.com/firebasejs',
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    // One failed asset must not abort the whole install.
    await Promise.all(SHELL_ASSETS.map((u) => cache.add(new Request(u, { cache: 'reload' })).catch(() => {})));
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((n) => n.startsWith('aya-shell-') && n !== SHELL_CACHE).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

function isShellRequest(url, request) {
  if (url.origin !== self.location.origin) return false;
  if (NEVER_CACHE.some((h) => url.hostname.endsWith(h) || url.href.includes(h))) return false;
  if (request.mode === 'navigate') return true;
  return /\.(html|webmanifest|png|svg|ico|css|js|woff2?)$/i.test(url.pathname) || url.pathname === '/';
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (!isShellRequest(url, request)) return; // straight to the network, never cached

  if (request.mode === 'navigate') {
    // Network first, so a deploy always reaches the app; the cache is only the offline floor.
    event.respondWith((async () => {
      try {
        const fresh = await Promise.race([
          fetch(request),
          new Promise((_, reject) => setTimeout(() => reject(new Error('slow')), 4000)),
        ]);
        if (fresh && fresh.ok) {
          const cache = await caches.open(SHELL_CACHE);
          cache.put('/index.html', fresh.clone()).catch(() => {});
          return fresh;
        }
        throw new Error('bad response');
      } catch (e) {
        const cache = await caches.open(SHELL_CACHE);
        return (await cache.match('/index.html')) || (await cache.match('/')) || Response.error();
      }
    })());
    return;
  }

  // Static shell files: serve from cache at once, refresh in the background.
  event.respondWith((async () => {
    const cache = await caches.open(SHELL_CACHE);
    const hit = await cache.match(request);
    const network = fetch(request).then((res) => {
      if (res && res.ok) cache.put(request, res.clone()).catch(() => {});
      return res;
    }).catch(() => null);
    return hit || (await network) || Response.error();
  })());
});

/* ---------- push ---------- */

self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { d = {}; }
  const title = d.title || 'عيادتي حالًا';
  const opts = {
    body: d.body || '',
    lang: 'ar',
    dir: 'rtl',
    tag: d.tag || 'aya-booking',
    renotify: true,
    icon: 'doctor-landing-logo.png',
    badge: 'doctor-landing-logo.png',
    data: { url: d.url || '/', bookingId: d.bookingId || '', kind: d.kind || 'info' },
  };
  if (d.kind === 'reminder') {
    opts.actions = [
      { action: 'confirm', title: 'تأكيد الحضور' },
      { action: 'cancel', title: 'إلغاء الحجز' },
    ];
  }
  event.waitUntil(self.registration.showNotification(title, opts));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  let url = data.url || self.registration.scope;
  if (event.action === 'confirm' && data.bookingId) url = '/?v=push#/patient?confirm=' + encodeURIComponent(data.bookingId);
  else if (event.action === 'cancel' && data.bookingId) url = '/?v=push#/patient?cancel=' + encodeURIComponent(data.bookingId);
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) {
      if (c.url.includes(self.registration.scope) && 'focus' in c) {
        try { await c.focus(); c.postMessage({ type: 'aya-push-open', url, action: event.action, bookingId: data.bookingId || '' }); return; } catch (e) {}
      }
    }
    if (self.clients.openWindow) await self.clients.openWindow(url);
  })());
});
