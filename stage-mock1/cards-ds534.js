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

  function go() { sizeGold(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  [400, 1200, 2500, 4500].forEach(function (t) { setTimeout(go, t); });
  window.addEventListener('resize', go);
  cards();
})();
