/* 567: «تواصل معنا» تبقى «تواصل» على 374px وأقل */
(function () {
  'use strict';
  function apply() {
    try {
      var nav = document.getElementById('dsBottomNav');
      if (!nav) return;
      var b = [].slice.call(nav.querySelectorAll('button')).filter(function (x) { return /تواصل/.test(x.textContent || ''); })[0];
      if (!b) return;
      var sp = b.querySelector('span');
      if (!sp) return;
      var short = window.innerWidth <= 374;
      var want = short ? 'تواصل' : 'تواصل معنا';
      if (sp.textContent !== want) sp.textContent = want;
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
  [600, 1500, 3000].forEach(function (t) { setTimeout(apply, t); });
  window.addEventListener('resize', apply);
})();
