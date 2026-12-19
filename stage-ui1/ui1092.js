/* 1092 — الهيدر: لوجو أكبر + الاسم الرسمي + صف رموز ٥ في السطر. */
(function () {
  'use strict';
  if (window.__ui1092) return; window.__ui1092 = 1;

  function css() {
    if (document.getElementById('ui1092css')) return;
    var s = document.createElement('style');
    s.id = 'ui1092css';
    s.textContent = [
      'header .w-11.h-11{width:68px!important;height:68px!important;border-radius:22px!important}',
      'header .w-11.h-11 i,header .w-11.h-11 img{font-size:30px!important;width:44px!important;height:44px!important}',
      '#dsIconRow{display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:6px!important;width:100%!important}',
      '#dsIconRow > *{width:100%!important;min-width:0!important;height:36px!important;min-height:36px!important}',
      '#dsIconRow > * i{font-size:14px!important}',
      '#dsIconRow #dsBack{width:100%!important;min-width:0!important;max-width:none!important}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(s);
  }

  function name() {
    var h = document.querySelector('header');
    if (!h) return;
    [].slice.call(h.querySelectorAll('div,span')).forEach(function (e) {
      if (e.children.length) return;
      var t = (e.textContent || '').replace(/\s+/g, ' ').trim();
      if (/^إدارة أ/.test(t) && t.length < 70 && t.indexOf('أستاذ') === -1) {
        e.textContent = t.replace(/^إدارة أ\s*\/?\s*/, 'إدارة أستاذ ').replace(/\s+/g, ' ').trim();
      }
    });
  }

  function run() { css(); name(); }
  var n = 0, t = setInterval(function () { run(); if (++n > 60) clearInterval(t); }, 400);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  window.addEventListener('load', run);
})();
