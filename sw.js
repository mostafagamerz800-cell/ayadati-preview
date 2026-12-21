/* Ayadati push service worker.
   Handles a push while the app is closed, and the two actions a reminder carries:
   confirm attendance, or cancel the booking. Both land in the app as a real write. */
self.addEventListener('install', (e) => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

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
