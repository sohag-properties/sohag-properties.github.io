/* بوابة سوهاج العقارية — Service Worker: استقبال إشعارات Web Push (VAPID) */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

/* ١٠٨٢: كارت الإشعار — العنوان من المرسل، والجسم سطرين، وصورة العقار، والدوس يفتح الإعلان نفسه.
   المرسل (notify-listing) بيبعت line1/line2/image/url لو موجودين؛ لو لأ بنفكّ body القديم. */
function adIdOf(d) {
  var s = String((d && d.url) || '');
  var m = /[?&]sh_ad=(\d+)/.exec(s);
  if (m) return m[1];
  var t = String((d && (d.id || d.ref || d.url)) || '');
  m = /prop-(\d+)/.exec(t) || /(\d{10,})/.exec(t);
  return m ? m[1] : '';
}
function buildCard(d) {
  var out = { line1: '', line2: '', image: '', url: './' };
  var id = adIdOf(d);
  if (id) out.url = './?sh_ad=' + id;
  else if (d.url && /^\.?\/|^https?:/.test(d.url)) out.url = d.url;
  if (d.line1) {
    out.line1 = String(d.line1);
    out.line2 = d.line2 ? String(d.line2) : '';
  } else {
    var parts = String(d.body || '').split(' • ').map(function (s) { return s.trim(); }).filter(Boolean);
    var price = '';
    if (parts.length > 1 && /ج\.م\s*$/.test(parts[parts.length - 1])) price = parts.pop();
    var name = parts.shift() || '';
    var rest = parts.filter(function (p) { return name.indexOf(p) < 0; });
    out.line1 = [name].concat(rest).join(' · ');
    out.line2 = price;
  }
  var img = String(d.image || '');
  if (/^https?:\/\//i.test(img)) out.image = img;
  return out;
}

self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  var title = d.title || 'بوابة سوهاج العقارية';
  var card = buildCard(d);
  var body = card.line1 + (card.line2 ? '\n' + card.line2 : '');
  var opts = {
    body: body, dir: 'rtl', lang: 'ar', tag: d.tag || 'sohag',
    icon: 'icon-192-clean.png', badge: 'badge-96.png', data: { url: card.url }
  };
  if (card.image) opts.image = card.image;
  /* v445: الإشعار بيوصل للتطبيق المفتوح كمان عشان كارت الإشعار العريض يظهر جواه */
  var _rec = { title: title, body: body, url: card.url, at: Date.now() };
  if (card.image) _rec.img = card.image;
  if (card.line1) _rec.name = card.line1;
  if (card.line2) _rec.price = card.line2;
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
