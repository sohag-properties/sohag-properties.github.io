/* sync-guard-ds1093.js — حارس مفاتيح المحتوى المكتوبة من الجهاز (ستيدج ui1).
   ليه الملف ده: الحارس الأصلي (1079) موجود جوه index.html بتاع stage-mock1 بس،
   وstage-ui1 مبني على نسخة 751 فمفيهوش أي حارس. الملف ده بيلفّ cloudFlushKey
   ويرفض أي رفع لمصفوفة أقصر من اللي على السحابة لنفس المفتاح.
   المفاتيح المحمية: أخبار / أقسام مخفية / مولات / مولات للبيع.
   مفيش أي كتابة هنا: الحارس بيرفض ويسيب القيمة المحلية زي ما هي. */
(function () {
  'use strict';
  if (window.__syncGuard1093) return;
  window.__syncGuard1093 = 1;

  var URL_ = (typeof SUPABASE_URL !== 'undefined' && SUPABASE_URL) ? SUPABASE_URL : 'https://ddjdejmzuucdbsprigbz.supabase.co';
  var KEY = (typeof SUPABASE_ANON_KEY !== 'undefined' && SUPABASE_ANON_KEY) ? SUPABASE_ANON_KEY : 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var GUARDED = ['abuelhamd_news', 'abuelhamd_hidden_sections', 'abuelhamd_malls', 'abuelhamd_malls_sale'];
  var log = [];
  window.__syncGuard1093Log = log;
  function note(o) { try { log.push(o); if (log.length > 30) log.shift(); } catch (e) {} }

  function install() {
    var orig = window.cloudFlushKey;
    if (typeof orig !== 'function' || orig.__guarded1093) { return false; }
    var wrapped = function (key) {
      if (GUARDED.indexOf(key) === -1) return orig.apply(this, arguments);
      var raw = null;
      try { raw = localStorage.getItem(key); } catch (e) { return orig.apply(this, arguments); }
      if (raw === null) return orig.apply(this, arguments);
      var localArr = null;
      try { localArr = JSON.parse(raw); } catch (e) { return orig.apply(this, arguments); }
      if (!Array.isArray(localArr)) return orig.apply(this, arguments);
      return fetch(URL_ + '/rest/v1/public_kv?select=value&key=eq.' + encodeURIComponent(key), {
        headers: { apikey: KEY, Authorization: 'Bearer ' + KEY }, cache: 'no-store'
      }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        var cloud = (j && j[0] && j[0].value) || null;
        if (Array.isArray(cloud) && cloud.length > localArr.length) {
          var msg = 'الرفع اتوقف: النسخة المحلية أقل من السحابة (' + localArr.length + ' مقابل ' + cloud.length + ')';
          note({ key: key, rejected: true, local: localArr.length, cloud: cloud.length });
          try { if (typeof window.updateCloudSyncBanner === 'function') window.updateCloudSyncBanner(); } catch (e) {}
          return { uploaded: false, reason: msg };
        }
        note({ key: key, allowed: true, local: localArr.length, cloud: Array.isArray(cloud) ? cloud.length : null });
        return orig.apply(this, arguments);
      }).catch(function () { return orig.apply(this, arguments); });
    };
    wrapped.__guarded1093 = 1;
    window.cloudFlushKey = wrapped;
    return true;
  }

  function loadDual() {
    try {
      if (window.__syncDual1095) return;
      if (!window.__newsUnionEnabled) {
        try { sessionStorage.setItem('sf1091_union:' + location.pathname, 'denied:' + Date.now()); } catch (e) {}
      }
      var d = document.createElement('script');
      d.src = '/stage-mock1/sync-dualwrite-ds1095.js?v=1';
      d.async = true;
      (document.head || document.documentElement).appendChild(d);
    } catch (e) {}
  }

  function boot() {
    loadDual();
    if (!install()) {
      var tries = 0;
      var t = setInterval(function () { tries++; if (install() || tries > 40) clearInterval(t); }, 250);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
