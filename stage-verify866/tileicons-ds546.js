/* 546: أيقونات بلاطات الأقسام — الشركات ووحدات سكنية بالتقسيط، بنفس وزن ولون البرق في «فرصة» */
(function () {
  'use strict';
  var MAP = [
    { id: 'coBtn', cls: 'fa-solid fa-building' },
    { id: 'instTopBtn', cls: 'fa-solid fa-house-chimney-window' }
  ];
  function go() {
    MAP.forEach(function (m) {
      var el = document.getElementById(m.id);
      if (!el || el.querySelector('i.tile-ic')) return;
      var i = document.createElement('i');
      i.className = m.cls + ' tile-ic';
      i.style.cssText = 'font-size:13px;color:#E6C36A;display:block;margin-bottom:2px';
      el.insertBefore(i, el.firstChild);
      el.style.setProperty('flex-direction', 'column', 'important');
      el.style.setProperty('align-items', 'center', 'important');
      el.style.setProperty('justify-content', 'center', 'important');
      el.style.setProperty('gap', '2px', 'important');
      el.style.setProperty('text-align', 'center', 'important');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  [500, 1500, 3000, 6000].forEach(function (t) { setTimeout(go, t); });
})();
