/* أمان — Service Worker محلي لنطاق التطبيق فقط.
   الهدف: يمنع الـservice worker بتاع الموقع الرئيسي (scope: /) من التحكم في صفحات أمان.
   مفيش أي كاش للصفحات هنا: كل الطلبات بتروح للشبكة زي ما هي. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    try { await self.clients.claim(); } catch (_) {}
  })());
});
