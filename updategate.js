/* Update gate (v1201): لو build.json على السيرفر مختلف عن BUILD المدفون هنا،
   بنعمل ريلود تلقائي واحد بس، ولو الفرق فضل بنعرض شريط صغير فوق — مش شاشة تقفل التطبيق.
   مفيش أي قفل للشاشة ومفيش body.overflow:hidden. */
(function () {
  'use strict';
  /* 1226c: الرقم من الصفحة نفسها مش مدفون */
  var BUILD = String((window.SOHAG_BUILD != null ? window.SOHAG_BUILD : '')), barShown = false;
  var ATTEMPT_KEY = 'updAttempt', WINDOW_MS = 120000;

  function clearLock() { try { document.body.style.overflow = ''; } catch (e) {} }

  function removeBar() {
    var b = document.getElementById('updBar');
    if (b && b.parentNode) b.parentNode.removeChild(b);
    barShown = false;
    clearLock();
  }

  function hardReload() {
    try {
      var u = location.href.replace(/([?&])_r=\d+/, '$1').replace(/[?&]$/, '');
      u += (u.indexOf('?') > -1 ? '&' : '?') + '_r=' + Date.now();
      location.replace(u);
    } catch (e) { try { location.reload(); } catch (e2) {} }
  }

  /* شريط صغير فوق بدل الشاشة اللي كانت بتقفل التطبيق */
  function banner() {
    if (barShown || document.getElementById('updBar')) return;
    barShown = true;
    clearLock();
    var d = document.createElement('div');
    d.id = 'updBar';
    d.style.cssText = 'position:fixed;bottom:78px;left:8px;right:8px;z-index:9000;pointer-events:none;border-radius:12px;background:linear-gradient(90deg,#c9a24a,#e6c36a);color:#0b1626;font-family:Cairo,sans-serif;font-weight:800;font-size:13px;line-height:1.4;padding:8px 10px;display:flex;align-items:center;justify-content:center;gap:10px;direction:rtl;box-shadow:0 4px 14px rgba(0,0,0,.28)';
    d.innerHTML = '<span>فيه نسخة جديدة من التطبيق</span>' +
      '<button id="updBarGo" style="background:#0b1626;color:#f6d976;border:0;border-radius:10px;padding:6px 14px;font:900 12.5px Cairo,sans-serif;cursor:pointer;pointer-events:auto">تحديث</button>' +
      '<button id="updBarX" aria-label="إغلاق" title="إغلاق" style="background:rgba(11,22,38,.12);color:#0b1626;border:0;border-radius:10px;width:26px;height:26px;font:900 15px Cairo,sans-serif;cursor:pointer;line-height:1;pointer-events:auto">×</button>';
    try { document.body.appendChild(d); } catch (e) { return; }
    var go = document.getElementById('updBarGo');
    if (go) go.onclick = function () { removeBar(); hardReload(); };
    var x = document.getElementById('updBarX');
    if (x) x.onclick = function () { removeBar(); };
  }

  function check() {
    try {
      fetch('build.json?_=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (!j || !j.build || j.build === BUILD) return;
          var last = 0;
          try { last = Number(sessionStorage.getItem(ATTEMPT_KEY) || 0) || 0; } catch (e) {}
          if (!last || (Date.now() - last) > WINDOW_MS) {
            try { sessionStorage.setItem(ATTEMPT_KEY, String(Date.now())); } catch (e) {}
            hardReload();
            return;
          }
          banner();
        })
        .catch(function () {});
    } catch (e) {}
  }

  /* خطاف للاختبار بس (بيستخدمه المطور في الفحص، مش بيتنادى لوحده) */
  window.__updTestBanner = banner;
  window.__updTestRemove = removeBar;

/* updategate.js — replaces line 69 */
window.addEventListener('load', function () { setTimeout(check, 1500); });
document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
setInterval(check, 30 * 60 * 1000);
})();
