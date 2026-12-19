/* بوابة سوهاج العقارية — Service Worker: استقبال إشعارات Web Push (VAPID) */
/* ١٢٠١: رقم نسخة الـSW — بيتزوّد مع كل دفعة (data/bump-ui1.sh) عشان أي كاش قديم يتشال */
var SW_BUILD = 'ui1-15';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k === 'sh-push-log') return null;
        return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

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
  /* v445: الإشعار بيوصل للتطبيق المفتوح كمان عشان كارت الإشعار العريض يظهر جواه */
  var _rec = { title: title, body: body, url: url, at: Date.now() };
  var _tell = self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { try { list[i].postMessage({ sh_notif: _rec }); } catch (_) { } }
  }).catch(function () { });
  e.waitUntil(Promise.all([
    self.registration.showNotification(title, opts),
    logPush(_rec),
    _tell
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
