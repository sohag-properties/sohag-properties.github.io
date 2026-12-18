/* 577: cloudSaveVerified بترجّع {ok,msg} — تقول الحقيقة: نجح فعلاً، ولا فشل، ولا لسه على الجهاز */
(function () {
  'use strict';
  window.cloudSaveVerified = function (key) {
    return new Promise(function (resolve) {
      function fail(msg) { resolve({ ok: false, msg: msg || 'مش متأكد إن الحفظ وصل' }); }
      try {
        if (typeof window.cloudHasSession === 'function' && !window.cloudHasSession()) { fail('مفيش تسجيل دخول للسحابة — التغيير اتحفظ على جهازك بس'); return; }
        if (typeof window.cloudFlushAll !== 'function') { fail('مفيش دالة رفع للسحابة'); return; }
        var p = window.cloudFlushAll();
        if (!p || typeof p.then !== 'function') { fail('الرفع ما رجعش وعد'); return; }
        p.then(function (r) {
          if (r && typeof r === 'object' && typeof r.ok !== 'undefined') {
            resolve({ ok: !!r.ok, msg: r.ok ? '' : (r.msg || 'ما اترفعش') });
          } else { resolve({ ok: !!r, msg: r ? '' : 'الرفع ما رجعش نتيجة' }); }
        }).catch(function (e) { fail(String((e && e.message) || e).slice(0, 90)); });
      } catch (e) { fail(String((e && e.message) || e).slice(0, 90)); }
    });
  };
})();
