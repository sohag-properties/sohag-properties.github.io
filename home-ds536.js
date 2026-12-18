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
