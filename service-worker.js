/* KILL SWITCH. A browser that once ran the site's service worker under this name keeps showing the copy it saved.
   This file answers at the same address: it installs, empties every cache, unregisters itself, and reloads the open
   pages, which then reach scripturesinhebrew.com. It must never grow a fetch handler. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) { return Promise.all(keys.map(function (k) { return caches.delete(k); })); })
      .then(function () { return self.registration.unregister(); })
      .then(function () { return self.clients.matchAll({ type: 'window' }); })
      .then(function (clients) { clients.forEach(function (c) { c.navigate(c.url); }); })
  );
});
