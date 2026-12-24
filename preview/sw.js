/* Preview service worker.
   Exists so a registration from /preview/ resolves inside the preview scope instead of 404ing
   against the root worker. It caches nothing and does not touch navigation: the preview always
   loads the live files. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
