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

  /* 804: اللف بيدور جوّه أي لف تاني (dualwrite) فيبقى الحارس هو الظاهر.
     makeWrapper بيرجّع لفّة جديدة، وrearm بيخلّيها الأحدث — عشان __guarded1093 يبان true
     والرفض يحصل قبل أي فحص جلسة. */
  function makeWrapper(inner) {
    var wrapped = function (key) {
      if (GUARDED.indexOf(key) === -1) return inner.apply(this, arguments);
      var raw = null;
      try { raw = localStorage.getItem(key); } catch (e) { return inner.apply(this, arguments); }
      if (raw === null) return inner.apply(this, arguments);
      var localArr = null;
      try { localArr = JSON.parse(raw); } catch (e) { return inner.apply(this, arguments); }
      if (!Array.isArray(localArr)) return inner.apply(this, arguments);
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
        return inner.apply(this, arguments);
      }).catch(function () { return inner.apply(this, arguments); });
    };
    wrapped.__guarded1093 = 1;
    return wrapped;
  }

  function install() {
    var orig = window.cloudFlushKey;
    if (typeof orig !== 'function' || orig.__guarded1093) { return false; }
    window.cloudFlushKey = makeWrapper(orig);
    return true;
  }

  /* يخلّي الحارس هو اللفّة الخارجية حتى لو حد لفّ بعده */
  function rearm() {
    try {
      var cur = window.cloudFlushKey;
      if (typeof cur !== 'function') return;
      if (cur.__guarded1093) return;
      window.cloudFlushKey = makeWrapper(cur);
      note({ rearmed: true });
    } catch (e) {}
  }

  function loadDual() {
    /* 803: اتشال حقن نسخة /stage-mock1 من sync-dualwrite — بيتحمّل من الجذر في index.html */
    return;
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
  /* 804: إعادة التسليح بعد ما أي سكربت تاني يلفّ cloudFlushKey */
  [600, 1500, 3000, 6000].forEach(function (t) { setTimeout(rearm, t); });
})();
