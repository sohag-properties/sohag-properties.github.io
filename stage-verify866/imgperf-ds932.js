/* 932 — أداء الصور: lazy + decoding async + fetchpriority
   التمرير الأفقي والتقطيع من غير ما نلمس روابط التخزين (تحويل Supabase مقفول 403). */
(function () {
  'use strict';
  if (window.__ip932) return; window.__ip932 = 1;

  function tune() {
    var imgs = [].slice.call(document.querySelectorAll('img'));
    if (!imgs.length) return;
    var vh = window.innerHeight || 800;
    imgs.forEach(function (im, i) {
      var r = im.getBoundingClientRect();
      var near = r.top < vh * 1.2;
      if (i < 3 || near) {
        im.setAttribute('loading', 'eager');
        im.setAttribute('fetchpriority', i < 3 ? 'high' : 'auto');
      } else {
        im.setAttribute('loading', 'lazy');
        im.setAttribute('fetchpriority', 'low');
      }
      if (!im.getAttribute('decoding')) im.setAttribute('decoding', 'async');
    });
  }

  [200, 900, 2000, 4000, 7000].forEach(function (t) { setTimeout(tune, t); });
})();
