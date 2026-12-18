/* Update gate: if the server's build.json differs from this page's build, block the app with an "update required" screen. */
(function () {
  'use strict';
  var BUILD = '746', shown = false;
  function show() {
    if (shown) return; shown = true;
    /* ٦٢٢: على الستيدج البوابة بتعمل reload مرة واحدة بدل ما تقفل الشاشة — رقم البيلد بيتغير كل نشرة */
    try {
      if (location.pathname.indexOf('/stage-mock1') === 0) {
        if (!sessionStorage.getItem('stageGateReload')) {
          sessionStorage.setItem('stageGateReload', '1');
          var u = location.href.replace(/([?&])_r=\d+/, '$1').replace(/([?&])$/, '$1');
          u += (u.indexOf('?') > -1 ? '&' : '?') + '_r=' + Date.now();
          location.replace(u);
          return;
        }
        sessionStorage.removeItem('stageGateReload');
        return;
      }
    } catch (e) {}
    var d = document.createElement('div'); d.id = 'updGate';
    d.style.cssText = 'position:fixed;left:8px;right:8px;bottom:calc(74px + env(safe-area-inset-bottom));z-index:9000;background:#12263a;color:#fff;border:1px solid rgba(234,179,8,.55);border-radius:14px;display:flex;align-items:center;gap:8px;direction:rtl;font-family:Cairo,sans-serif;padding:8px 10px;box-shadow:0 6px 18px rgba(0,0,0,.35);pointer-events:auto';
    d.innerHTML = '<span style="flex:1 1 auto;min-width:0;font-size:13px;font-weight:800;color:#f1e3b8">فيه نسخة جديدة — تحديث</span>' +
      '<button id="updGo" type="button" aria-label="تحديث الآن" style="flex:0 0 auto;min-height:44px;min-width:44px;background:linear-gradient(90deg,#c9a24a,#e6c36a);color:#0b1626;font-weight:900;border:0;border-radius:12px;padding:8px 16px;font-size:14px;cursor:pointer">تحديث</button>' +
      '<button id="updNo" type="button" aria-label="إغلاق التنبيه" style="flex:0 0 auto;min-height:44px;min-width:44px;background:transparent;color:#cbd5e1;border:1px solid #334155;border-radius:12px;font-weight:900;cursor:pointer">لاحقًا</button>';
    document.body.appendChild(d);
    var close = function () { try { d.remove(); } catch (e) {} };
    document.getElementById('updNo').onclick = close;
    document.getElementById('updGo').onclick = function () {
      var go = function () { location.reload(); };
      Promise.all([
        ('caches' in window) ? caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return /stage/i.test(String(x)); }).map(function (x) { return caches.delete(x); })); }) : 0,
        navigator.serviceWorker ? navigator.serviceWorker.getRegistrations().then(function (r) { return Promise.all(r.map(function (x) { return x.update().catch(function () { }); })); }) : 0
      ]).then(go, go);
    };
  }
  function check() {
    fetch('build.json?_=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.build && j.build !== BUILD) show(); }).catch(function () { });
  }
  window.addEventListener('load', function () { setTimeout(check, 1500); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  setInterval(check, 10 * 60 * 1000);
})();
