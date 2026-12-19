/* 1090 — الزائر المجهول ميشوفش السعر. طبقة عرض فقط (من غير أي لمس للداتا). */
(function () {
  'use strict';
  if (window.__ph1090) return; window.__ph1090 = 1;
  var MONEY = /ج\.م|مليون|المطلوب كاش|إجمالي الوحدة|[٠-٩0-9]{1,3}[,٬][٠-٩0-9]{3}/;
  var GATE = 'السعر والموقع للمشتركين الذهبيين';
  function tok() { try { return sessionStorage.getItem('prem_tok') || localStorage.getItem('prem_tok') || ''; } catch (e) { return ''; } }

  function css() {
    if (document.getElementById('ph1090css')) return;
    var st = document.createElement('style');
    st.id = 'ph1090css';
    st.textContent = 'html.no-prem .hb-pr{position:relative!important}' +
      'html.no-prem .hb-pr > *{visibility:hidden!important}' +
      'html.no-prem .hb-pr::after{content:"' + GATE + '";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;visibility:visible;font-size:12px;font-weight:900;color:#B21119;line-height:1.4;text-align:center}';
    (document.head || document.documentElement).appendChild(st);
  }

  function sweep() {
    if (tok()) return;
    var cards = document.querySelectorAll('.hb-card');
    for (var i = 0; i < cards.length; i++) {
      var els = cards[i].querySelectorAll('*');
      for (var j = 0; j < els.length; j++) {
        var e = els[j];
        if (e.children.length) continue;
        var t = e.textContent || '';
        if (!MONEY.test(t) || t.indexOf('للمشتركين') > -1) continue;
        e.textContent = GATE;
      }
    }
  }

  function flag() {
    try {
      if (tok()) document.documentElement.classList.remove('no-prem');
      else document.documentElement.classList.add('no-prem');
    } catch (e) {}
  }

  css(); flag(); sweep();
  var n = 0, t = setInterval(function () { flag(); sweep(); if (++n > 400) clearInterval(t); }, 700);
  window.addEventListener('load', sweep);
})();
