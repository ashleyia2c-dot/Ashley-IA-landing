/* Ashley on the phone: the smallest service worker there is.
 *
 * It's here so every browser counts the page as an app that can be
 * installed (some older Chrome and Samsung Internet versions still want one).
 * It keeps nothing: opening the app always loads the page from the site, and
 * every request to the PC goes straight through, untouched. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (event) => {
  // Only opening the page itself; nothing else is touched.
  if (event.request.mode !== 'navigate') return;
  event.respondWith(fetch(event.request));
});
