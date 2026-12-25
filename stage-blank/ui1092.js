/* 1092 — الهيدر: لوجو أكبر + الاسم الرسمي + صف رموز ٥ في السطر. */
(function () {
  'use strict';
  if (window.__ui1092) return; window.__ui1092 = 1;

  function css() {
    if (document.getElementById('ui1092css')) return;
    var s = document.createElement('style');
    s.id = 'ui1092css';
    s.textContent = [
      'header .w-11.h-11{width:52px!important;height:52px!important;border-radius:16px!important}',
      'header .w-11.h-11 i,header .w-11.h-11 img{font-size:26px!important;width:40px!important;height:40px!important}',
      'header .flex.items-center.gap-2\\.5{flex-wrap:nowrap!important;align-items:center!important}',
      'header .flex.items-center.gap-2\\.5 > div{flex:0 1 auto!important;min-width:0!important}',
      '@media(max-width:767px){#dsIconRow{display:flex!important;flex-wrap:nowrap!important;gap:5px!important;width:auto!important}}',
      '@media(max-width:767px){#dsIconRow > *{width:36px!important;min-width:36px!important;max-width:36px!important;height:36px!important;min-height:36px!important;border-radius:12px!important}}',
      '@media(max-width:767px){#dsIconRow > * i{font-size:14px!important}}',
      '@media(max-width:767px){#dsIconRow #dsBack{width:36px!important;min-width:36px!important;max-width:36px!important}}'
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
        e.textContent = t.replace(/\s+/g, ' ').trim(); /* 1105: صيغة الموكاب بالحرف «إدارة أ / …» */
      }
    });
  }

  function row() {
    var r = document.getElementById('dsIconRow');
    if (!r) return;
    if (window.innerWidth > 767) {
      r.style.removeProperty('display');
      [].slice.call(r.children).forEach(function (c) {
        ['width','min-width','max-width','height','min-height','max-height','padding'].forEach(function (k) { c.style.removeProperty(k); });
      });
      return;
    }
    /* 1107: صف الأيقونات يفضل في نفس سطر الاسم على الموبايل — مش جريد ٥ أعمدة بينزل لسطر لوحده */
    r.style.setProperty('display', 'flex', 'important');
    r.style.removeProperty('grid-template-columns');
    r.style.setProperty('flex-wrap', 'nowrap', 'important');
    r.style.setProperty('gap', '5px', 'important');
    r.style.setProperty('width', 'auto', 'important');
    [].slice.call(r.children).forEach(function (c) {
      c.style.setProperty('width', '36px', 'important');
      c.style.setProperty('min-width', '36px', 'important');
      c.style.setProperty('max-width', '36px', 'important');
      c.style.setProperty('height', '36px', 'important');
      c.style.setProperty('min-height', '36px', 'important');
      c.style.setProperty('max-height', '36px', 'important');
      c.style.setProperty('border-radius', '12px', 'important');
      c.style.setProperty('padding', '0', 'important');
    });
  }

  function run() { css(); name(); row(); }
  var n = 0, t = setInterval(function () { run(); if (++n > 60) clearInterval(t); }, 400);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  window.addEventListener('load', run);
})();
