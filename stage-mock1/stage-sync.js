/* staging only: one reload source, once per build number, never during load, never on slow networks */
(function () {
  var B = (typeof window !== 'undefined' && window.SOHAG_BUILD) ? String(window.SOHAG_BUILD) : '394';
  var V = 'stage-2026-12-09-v' + B;
  var KEY = 'stage_reloaded_' + B;          /* 800: مفتاح برقم البناء نفسه، مش flag في الجلسة */
  var slow = false;
  try {
    var c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    var et = c && c.effectiveType;
    slow = (et === 'slow-2g' || et === '2g' || et === '3g');
  } catch (e) { }
  function clearStageCaches() {
    if (!('caches' in window)) return Promise.resolve();
    return caches.keys().then(function (k) {
      return Promise.all(k.filter(function (x) { return /stage/i.test(x); }).map(function (x) { return caches.delete(x); }));
    }).catch(function () { });
  }
  try {
    if (localStorage.getItem('stage_build') !== V) {
      localStorage.setItem('stage_build', V);
      /* 584: المسح على كاش الستيدج بس — كاش اللايف (sh-html) ممنوع يتلمس من الستيدج */
      clearStageCaches().then(function () {
        /* 800: ريلود واحد بس لكل رقم بناء، وبعد ما الصفحة تخلص تحميل، ومش على شبكة ضعيفة.
           قبل كده كان بيريلود فوراً أثناء التحميل، وupdategate كان بيعمل navigation تانية بـ?_r= */
        if (slow) return;
        if (sessionStorage.getItem(KEY)) return;
        try { sessionStorage.setItem(KEY, '1'); } catch (e) { return; }
        var go = function () { setTimeout(function () { location.reload(); }, 400); };
        if (document.readyState === 'complete') go();
        else window.addEventListener('load', go, { once: true });
      });
    }
  } catch (e) { }
})();
/* staging only: the nav icon rows open and close together with the sections drawer (closed by default) */
(function(){function go(){var d=document.getElementById('flexibleMenuDrawer'),n=document.querySelector('nav');if(!d||!n)return setTimeout(go,500);function s(){n.classList.toggle('ic-closed',d.classList.contains('hidden'))}s();new MutationObserver(s).observe(d,{attributes:true,attributeFilter:['class']});}
addEventListener('DOMContentLoaded',go);})();
/* staging only: drawer always closed when the page shows (incl. back/forward cache restore) */
addEventListener('pageshow',function(){try{var d=document.getElementById('flexibleMenuDrawer');if(d&&!d.classList.contains('hidden')&&typeof toggleFlexibleMenuDrawer==='function')toggleFlexibleMenuDrawer(false);}catch(e){}});
/* 800: آخر ١٠ أخطاء في localStorage — عشان أي بلاغ يبقى له لوج بدل التخمين */
(function () {
  var K = 'sh_errlog';
  function save(m, src, line, col, stack) {
    try {
      var a = [];
      try { a = JSON.parse(localStorage.getItem(K) || '[]'); } catch (e) { a = []; }
      a.push({ at: new Date().toISOString(), b: (window.SOHAG_BUILD || ''), m: String(m).slice(0, 200), s: String(src || '').slice(0, 160), l: line || 0, c: col || 0, st: String(stack || '').slice(0, 400) });
      while (a.length > 10) a.shift();
      localStorage.setItem(K, JSON.stringify(a));
    } catch (e) { }
  }
  window.addEventListener('error', function (e) {
    if (e && e.target && e.target.tagName) { save('resource: ' + (e.target.src || e.target.href || e.target.tagName), '', 0, 0, ''); return; }
    save(e && e.message, e && e.filename, e && e.lineno, e && e.colno, e && e.error && e.error.stack);
  }, true);
  window.addEventListener('unhandledrejection', function (e) { save('unhandledrejection: ' + (e && e.reason && (e.reason.message || e.reason)), '', 0, 0, ''); });
  window.shErrLog = function () { try { return JSON.parse(localStorage.getItem(K) || '[]'); } catch (e) { return []; } };
})();
