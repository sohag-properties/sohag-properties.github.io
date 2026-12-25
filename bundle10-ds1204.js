/* ==== cards-ds534.js?v=42 ==== */
/* 534: دخلة كروت العروض + حالة الضغط · ومعاها مقاس «الذهبية» زي بلاطات الأقسام */
(function () {
  'use strict';
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  function sizeGold() {
    try {
      var tile = document.querySelector('#hdrTrio > *');
      var prem = document.getElementById('premBtn');
      if (!tile || !prem) return false;
      var w = Math.round(tile.getBoundingClientRect().width);
      var h = Math.round(tile.getBoundingClientRect().height);
      if (w < 60 || h < 30) return false;
      prem.style.setProperty('width', w + 'px', 'important');
      prem.style.setProperty('min-width', w + 'px', 'important');
      prem.style.setProperty('max-width', w + 'px', 'important');
      prem.style.setProperty('flex', '0 0 ' + w + 'px', 'important');
      prem.style.setProperty('height', h + 'px', 'important');
      prem.style.setProperty('min-height', h + 'px', 'important');
      return true;
    } catch (e) { return false; }
  }

  function cards() {
    if (reduce) return;
    var seen = new WeakSet();
    var io = new IntersectionObserver(function (rows) {
      rows.forEach(function (r, i) {
        if (!r.isIntersecting) return;
        var el = r.target;
        io.unobserve(el);
        if (seen.has(el)) return;
        seen.add(el);
        el.style.transitionDelay = (i * 40) + 'ms';
        el.classList.add('ds-card-in');
      });
    }, { threshold: 0.12 });
    function hook() {
      document.querySelectorAll('.hb-card').forEach(function (c) {
        if (c.dataset.ds534) return;
        c.dataset.ds534 = '1';
        c.classList.add('ds-card-anim');
        io.observe(c);
      });
    }
    hook();
    setInterval(hook, 2000);
  }

  function go() { /* 563: مقاسات الشريط الذهبي من الـCSS بس — مفيش كتابة px */ }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  cards();
})();
;
/* ==== home-ds536.js?v=42 ==== */
/* 536: «الرئيسية» في الشريط السفلي تفتح صفحة الكروت (سوهاج · سوهاج الجديدة · المدن الجديدة) */
(function () {
  'use strict';
  function openGate() {
    var g = document.getElementById('stageGate');
    if (!g) return false;
    g.classList.remove('out');
    g.style.setProperty('display', 'block', 'important');
    g.style.setProperty('opacity', '1', 'important');
    g.style.setProperty('pointer-events', 'auto', 'important');
    g.scrollTop = 0;
    try { if (typeof window.__stageGateShow === 'function') window.__stageGateShow(); } catch (e) {}
    document.documentElement.classList.add('ds-gate-back');
    return true;
  }
  window.__dsOpenGate = openGate;
  function hook() {
    try {
      var nav = document.getElementById('dsBottomNav');
      if (!nav) return false;
      var btns = [].slice.call(nav.querySelectorAll('button'));
      var home = btns.filter(function (b) { return /الرئيسية/.test(b.textContent || ''); })[0];
      if (!home) return false;
      /* ٦٤٣: «الرئيسية» كانت بتفتح بوابة المدن وتقفل الزائر بره التطبيق — بقت ترجّع للصفحة الرئيسية */
      home.onclick = function () {
        try {
          var g = document.getElementById('stageGate');
          if (g) { g.style.setProperty('display', 'none', 'important'); g.classList.add('out'); }
          document.documentElement.classList.remove('ds-gate-back');
          switchTab('latest');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (e) {}
      };
      return true;
    } catch (e) { return false; }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
  [500, 1500, 3000, 6000].forEach(function (t) { setTimeout(hook, t); });
})();
