/* 514/562: cloudSaveVerified بترجّع Promise حقيقي بيعمل flush فعلي ويقول الحقيقة — مش رسالة فشل مش متأكد منها */
(function () {
  'use strict';
  window.cloudSaveVerified = function (key) {
    return new Promise(function (resolve) {
      try {
        if (typeof window.cloudFlushAll !== 'function') { resolve(false); return; }
        var p = window.cloudFlushAll();
        if (!p || typeof p.then !== 'function') { resolve(false); return; }
        p.then(function () { resolve(true); }).catch(function () { resolve(false); });
      } catch (e) { resolve(false); }
    });
  };
})();
