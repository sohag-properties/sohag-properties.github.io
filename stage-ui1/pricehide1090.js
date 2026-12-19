/* 1090 — الزائر المجهول ميشوفش السعر: أي كارت سعره ظاهر بيتبدّل بسطر الحجب.
   المشترك الذهبي (عنده prem_tok) بيفضل شايف سعره زي ما هو. */
(function () {
  'use strict';
  if (window.__ph1090) return; window.__ph1090 = 1;
  var GATE = 'السعر والموقع للمشتركين الذهبيين';
  var MONEY = /(ج\.م|جنيه)/;
  function tok() { try { return sessionStorage.getItem('prem_tok') || localStorage.getItem('prem_tok') || ''; } catch (e) { return ''; } }
  function run() {
    if (tok()) return;
    var boxes = document.querySelectorAll('.hb-pr');
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i];
      if (b.getAttribute('data-ph1090') === '1') continue;
      var t = (b.textContent || '');
      if (!MONEY.test(t)) continue;
      b.setAttribute('data-ph1090', '1');
      b.innerHTML = '<span style="font-size:12px;font-weight:900;color:#B21119;line-height:1.5">' + GATE + '</span>';
    }
  }
  var n = 0, t = setInterval(function () { run(); if (++n > 120) clearInterval(t); }, 500);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  window.addEventListener('load', run);
})();
