/* بوابة سوهاج العقارية — Service Worker: استقبال إشعارات Web Push (VAPID) */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  var title = d.title || 'بوابة سوهاج العقارية';
  var body = d.body || '';
  var url = d.url || './';
  var opts = {
    body: body, dir: 'rtl', lang: 'ar', tag: d.tag || 'sohag',
    icon: 'icon-192.png', badge: 'badge-96.png', data: { url: url }
  };
  e.waitUntil(Promise.all([
    self.registration.showNotification(title, opts),
    logPush({ title: title, body: body, url: url, at: Date.now() })
  ]));
});

/* سجل آخر الإشعارات — إثبات إن الإشعار وصل فعلاً (بيتقرأ من الصفحة) */
function logPush(rec) {
  return caches.open('sh-push-log').then(function (c) {
    return c.put('/__push/' + rec.at, new Response(JSON.stringify(rec), { headers: { 'Content-Type': 'application/json' } }));
  }).catch(function () {});
}

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c.url.indexOf('sohag-properties.github.io') >= 0) {
        c.postMessage({ sh_open_url: url });
        return c.focus();
      }
    }
    return self.clients.openWindow(url);
  }));
});

/* ١٥ ديسمبر: تحديث الصفحة أول بأول — أي طلب صفحة (navigation) بيروح للشبكة الأول،
   والكاش بيبقى احتياطي لو النت قطع. من غير ما نلمس منطق الإشعارات. */
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (!req || req.method !== 'GET') return;
  if (req.mode !== 'navigate') return;
  e.respondWith(
    fetch(req, { cache: 'no-store' }).then(function (r) {
      try { var cp = r.clone(); caches.open('sh-html').then(function (c) { c.put(req, cp); }); } catch (_) {}
      return r;
    }).catch(function () {
      return caches.match(req).then(function (r) { return r || caches.match('./'); });
    })
  );
});
