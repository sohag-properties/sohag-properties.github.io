/* Update gate: if the server's build.json differs from this page's build, block the app with an "update required" screen. */
(function () {
  'use strict';
  /* 1226c: الرقم من الصفحة نفسها مش مدفون */
  var BUILD = String((window.SOHAG_BUILD != null ? window.SOHAG_BUILD : '')), shown = false;
  function show() {
    if (shown) return; shown = true;
    /* 800: على الستيدج مفيش أي navigation من هنا — stage-sync.js هو المصدر الوحيد للريلود.
       قبل كده الاتنين كانوا بيريلودوا، فالزائر كان بياخد تحميلين بكاش ممسوح. */
    try { if (location.pathname.indexOf('/stage-mock1') === 0) return; } catch (e) { }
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
      /* 800: نقارن أرقام — رقم أقدم من الصفحة (كاش CDN) مش «نسخة جديدة» */
      .then(function (j) { var a = parseInt(j && j.build, 10), b = parseInt(BUILD, 10); if (isFinite(a) && isFinite(b) && a > b) show(); }).catch(function () { });
  }
  window.addEventListener('load', function () { setTimeout(check, 1500); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  setInterval(check, 10 * 60 * 1000);
})();
