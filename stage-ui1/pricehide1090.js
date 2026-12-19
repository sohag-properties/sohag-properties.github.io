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
  /* ١٠٩٠ب: طبقة CSS كمان — بتشتغل حتى لو الكروت اترندرت من جديد بعد آخر فحص */
  function css() {
    if (document.getElementById('ph1090css')) return;
    var st = document.createElement('style');
    st.id = 'ph1090css';
    st.textContent = 'html.no-prem .hb-pr{position:relative!important}' +
      'html.no-prem .hb-pr > *{visibility:hidden!important}' +
      'html.no-prem .hb-pr::after{content:"السعر والموقع للمشتركين الذهبيين";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;visibility:visible;font-size:12px;font-weight:900;color:#B21119;line-height:1.4;text-align:center}';
    (document.head || document.documentElement).appendChild(st);
  }
  function sweepText() {
    if (tok()) return;
    var root = document.querySelector('main') || document.body;
    if (!root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n, hits = [];
    while ((n = w.nextNode())) {
      var v = n.nodeValue;
      if (v && /ج\.م/.test(v)) hits.push(n);
    }
    for (var i = 0; i < hits.length; i++) {
      hits[i].nodeValue = 'السعر والموقع للمشتركين الذهبيين';
    }
  }

  function flag() {
    try {
      if (tok()) document.documentElement.classList.remove('no-prem');
      else document.documentElement.classList.add('no-prem');
    } catch (e) {}
  }
  css(); flag();

  var n = 0, t = setInterval(function () { flag(); run(); sweepText(); if (++n > 400) clearInterval(t); }, 500);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  window.addEventListener('load', run);
})();
