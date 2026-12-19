/* 1093 — الكارت ميقصّش نصه برّه حدوده. */
(function () {
  'use strict';
  if (window.__ui1093) return; window.__ui1093 = 1;
  function css() {
    if (document.getElementById('ui1093css')) return;
    var s = document.createElement('style');
    s.id = 'ui1093css';
    s.textContent = [
      '.hb-card{overflow:hidden!important}',
      '.hb-card .hb-bd{overflow:hidden!important}',
      '.hb-card .hb-bd > div{overflow:hidden!important;display:-webkit-box!important;-webkit-line-clamp:2!important;-webkit-box-orient:vertical!important}',
      '.hb-card .hb-pr{overflow:hidden!important}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(s);
  }
  css();
  window.addEventListener('load', css);
  setTimeout(css, 1500);
})();
