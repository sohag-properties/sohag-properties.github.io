/* 584: الحفظ بيرفع فعلاً عبر cloudPush، والحكم على المفتاح نفسه بالترتيب: failed/skipped → dirty → غير متزامن → نجاح.
   وبيرجّع دايماً (resolve) وعمره ما يرمي — عشان البانر يظهر في كل الحالات. */
(function () {
  'use strict';
  window.cloudSaveVerified = function (key) {
    return new Promise(function (resolve) {
      function fail(msg) { resolve({ ok: false, msg: msg || 'مش متأكد إن الحفظ وصل' }); }
      try {
        if (typeof window.cloudHasSession === 'function' && !window.cloudHasSession()) { fail('مفيش تسجيل دخول للسحابة — التغيير اتحفظ على جهازك بس'); return; }
        var push = window.__cloudPush;
        if (typeof push !== 'function') { fail('مفيش دالة رفع للسحابة'); return; }
        var p;
        try { p = push(key); } catch (e) { fail(String((e && e.message) || e).slice(0, 90)); return; }
        if (!p || typeof p.then !== 'function') { fail('الرفع ما رجعش وعد'); return; }
        p.then(function (r) {
          try {
            var failed = (r && r.failed) || [];
            var skipped = (r && r.skipped) || [];
            var mineF = failed.filter(function (f) { return f && f.key === key; })[0];
            var mineS = skipped.filter(function (s) { return s && s.key === key; })[0];
            if (mineF) { fail('فشل الرفع — ' + (mineF.reason || 'خطأ في الشبكة')); return; }
            if (mineS) { fail(mineS.reason || 'ما اترفعش'); return; }
            var dirty = (typeof window.__cloudDirtyGet === 'function') ? (window.__cloudDirtyGet() || []) : [];
            if (dirty.indexOf(key) > -1) { fail('لسه على الجهاز — هيترفع لما تسجل دخول السحابة'); return; }
            if (typeof r === 'undefined') { fail('المفتاح ده مش متزامن مع السحابة'); return; }
            resolve({ ok: true, msg: '' });
          } catch (e2) { fail(String((e2 && e2.message) || e2).slice(0, 90)); }
        }).catch(function (e) { fail(String((e && e.message) || e).slice(0, 90)); });
      } catch (e) { fail(String((e && e.message) || e).slice(0, 90)); }
    });
  };
})();
