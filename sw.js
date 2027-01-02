/* Ayadati service worker.
   Two jobs: (1) carry a push while the app is closed, with its two reminder actions;
   (2) keep the app shell so the app opens fast and still opens with no connection.

   What is cached: the shell only — the HTML, the manifest and the icons. Nothing from
   Firestore, Google APIs, the invite endpoint or any other API is ever cached or served
   from a cache: a doctor must never see yesterday's queue because of us. */

const SHELL_CACHE = 'aya-shell-2027-01-02-1506';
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


/* No request may hang the page: every fetch races a timer and gives up. */
function timedFetch(request, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    fetch(request).then((r) => { clearTimeout(t); resolve(r); }, (e) => { clearTimeout(t); reject(e); });
  });
}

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
    /* Every older cache goes, not only the ones with our prefix: a browser that carries the
       previous build must not be able to serve its old HTML or its old scripts from anywhere. */
    const names = await caches.keys();
    await Promise.all(names.filter((n) => n !== SHELL_CACHE).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

function isShellRequest(url, request) {
  if (url.origin !== self.location.origin) return false;
  // The build number must never come from a cache: it is how an open page learns a new
  // build is live. Serving it from the shell cache would hide every deploy.
  if (url.pathname === '/version.json') return false;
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
        // Bypass the browser's HTTP cache: GitHub Pages sends max-age=600 on the HTML, and a
        // cache hit there would hand back the previous deploy for up to ten minutes even though
        // this handler is network-first.
        const fresh = await timedFetch(new Request(request, { cache: 'no-store' }), 6000);
        if (fresh && fresh.ok) {
          const cache = await caches.open(SHELL_CACHE);
          cache.put('/index.html', fresh.clone()).catch(() => {});
          return fresh;
        }
        throw new Error('bad response');
      } catch (e) {
        /* The cached copy is the app shell, so it may only stand in for the app's own address.
           Any other page (/doctors/, /book.html) must fail honestly rather than be replaced by
           the app's HTML. */
        const p = url.pathname;
        if (p !== '/' && p !== '/index.html') return Response.error();
        const cache = await caches.open(SHELL_CACHE);
        return (await cache.match('/index.html')) || (await cache.match('/')) || Response.error();
      }
    })());
    return;
  }

  // Code with a name that changes when the code changes: the content hash in the filename
  // (app-217e078af3.js) or the ?v= we bump by hand. Those are immutable, so they are served
  // from the cache at once and fetched only when they are not in it yet. A deploy always
  // brings a new name, so nothing can be a deploy behind.
  const isImmutable = /^\/assets\/.*(-[0-9a-f]{8,}\.(js|css)|\.[a-z]+\?v=\d+)$/i.test(url.pathname + url.search);
  if (isImmutable) {
    event.respondWith((async () => {
      const cache = await caches.open(SHELL_CACHE);
      const hit = await cache.match(request);
      if (hit) return hit;
      try {
        const fresh = await timedFetch(request, 8000);
        if (fresh && fresh.ok) cache.put(request, fresh.clone()).catch(() => {});
        return fresh;
      } catch (e) {
        return Response.error();
      }
    })());
    return;
  }

  // Anything else under /assets/ (an unhashed script) still goes to the network first.
  const isCode = /^\/assets\/.*\.(js|css)$/i.test(url.pathname);
  if (isCode) {
    event.respondWith((async () => {
      const cache = await caches.open(SHELL_CACHE);
      try {
        const fresh = await timedFetch(new Request(request, { cache: 'no-store' }), 8000);
        if (fresh && fresh.ok) {
          cache.put(request, fresh.clone()).catch(() => {});
          return fresh;
        }
        throw new Error('bad response');
      } catch (e) {
        return (await cache.match(request)) || Response.error();
      }
    })());
    return;
  }

  // Other shell files: serve from cache at once, refresh in the background.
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
