/* staging only — قسم «منازل الإسكان المتميز والفيلات» (sections/homes.js)
   المساحات كلها من رسم الأوتوكاد (shoelace على إحداثيات المضلع):
   v395: مساحات كل المدينة (ومنها فيلات الحي الثالث) بقت بتيجي من مصدر واحد عند
   الديف الأساسي، فالملف ده مابيكتبش مساحات غير التصحيح الواحد اللي تحت (بأمر المالك).
   الاقتصادي المتميز قطعة 258: الكارت كان بيعرض 193.59 م² والداتا غلط —
      مضلع الكاد (حلقة واحدة) 207.79 م²، ولافتة الرقم جوه نفس المضلع، فبنصحّحها.
   باقي قطع القسم مطابقة للكاد في حدود 3٪، فمااتلمستش.
   الملف بيحقن المساحات في حمولة الخريطة قبل رسم الكروت، من غير لمس أي ملف مشترك. */
(function () {
  'use strict';
  var NBSP = String.fromCharCode(160);
  function norm(s) {
    var t = String(s == null ? '' : s).split(NBSP).join(' ');
    return t.split(' ').filter(function (x) { return x !== ''; }).join(' ');
  }
  var ZONES = {
    'الاقتصادي المتميز': {
      258:207.8
    }
  };
  var filled = 0, seen = 0, touched = {};
  function patchZone(obj) {
    if (!obj || typeof obj !== 'object') return;
    if (Array.isArray(obj)) {
      for (var i = 0; i < obj.length; i++) patchZone(obj[i]);
      return;
    }
    if (obj.n != null && Array.isArray(obj.p)) {
      var map = ZONES[norm(obj.n)];
      if (map) {
        for (var j = 0; j < obj.p.length; j++) {
          var it = obj.p[j];
          if (!Array.isArray(it) || it.length < 6) continue;
          var a = map[String(it[0])];
          if (a == null) continue;
          seen++;
          if (it[3] !== a) { it[3] = a; filled++; }
        }
        touched[norm(obj.n)] = (touched[norm(obj.n)] || 0) + 1;
      }
    }
    for (var k in obj) { if (Object.prototype.hasOwnProperty.call(obj, k)) patchZone(obj[k]); }
  }
  function patchJson(d) { try { patchZone(d); } catch (e) {} return d; }

  if (typeof window.fetch === 'function') {
    var origFetch = window.fetch;
    window.fetch = function (input, init) {
      var url = (typeof input === 'string') ? input : ((input && input.url) || '');
      var p = origFetch.apply(this, arguments);
      if (url.indexOf('/rest/v1/rpc/') < 0) return p;
      return p.then(function (res) {
        try {
          if (!res || !res.ok) return res;
          var ct = (res.headers && res.headers.get && res.headers.get('content-type')) || '';
          if (ct.indexOf('json') < 0) return res;
          return res.clone().json().then(function (d) {
            patchJson(d);
            return new Response(JSON.stringify(d), {
              status: res.status, statusText: res.statusText,
              headers: { 'Content-Type': 'application/json' }
            });
          }).catch(function () { return res; });
        } catch (e) { return res; }
      });
    };
  }

  function patchStored() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || k.indexOf('pmZ') !== 0) continue;
        var raw = localStorage.getItem(k);
        if (!raw) continue;
        var wrap = JSON.parse(raw);
        if (wrap && typeof wrap === 'object' && 'd' in wrap) {
          patchJson(wrap.d);
          localStorage.setItem(k, JSON.stringify(wrap));
        }
      }
    } catch (e) {}
  }

  window.HOMES_AREAS = ZONES;
  window.HOMES_STATS = function () { return { seen: seen, written: filled, zones: touched }; };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', patchStored);
  else patchStored();
})();
/* probe2 */
