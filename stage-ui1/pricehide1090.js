/* 1090 — الزائر المجهول ميشوفش السعر: أي كارت سعره ظاهر بيتبدّل بسطر الحجب.
   المشترك الذهبي (عنده prem_tok) بيفضل شايف سعره زي ما هو. */
(function () {
  'use strict';
  if (window.__ph1090) return; window.__ph1090 = 1;
  var GATE = 'السعر والموقع للمشتركين الذهبيين';

  /* ١٠٩٠هـ: الحجب من المصدر — بنشيل حقول السعر من بيانات العروض المخزنة قبل أي رسم،
     وبنفس الحقول في أي كتابة جديدة. كده الكارت ما بيترندرش بسعر من أصله. */
  var PRICE_KEYS = ['totalPrice','price','pricePerMeter','downPayment','paid','remaining','instValue','singleInstallmentVal','lastInstallmentVal','paidAmount','remainingAmount','remainingYears','lastInstValue','paidPercent','installmentsCount','remainingCount','paidCount','instCount','currency','negotiable','unitTotal','totalUnit','unitPrice','cashAmount','cashToSeller','sellerCash','totalAmount','amount','installmentVal'];
  function strip(o) {
    if (o === null || typeof o !== 'object') return o;
    if (Array.isArray(o)) return o.map(strip);
    var r = {};
    for (var k in o) { if (PRICE_KEYS.indexOf(k) > -1) continue; r[k] = strip(o[k]); }
    return r;
  }
  function stripStore() {
    if (tok()) return;
    try {
      var raw = localStorage.getItem('abuelhamd_properties');
      if (!raw) return;
      var v = JSON.parse(raw);
      if (Array.isArray(v) && v.some(function (x) { return x && x.totalPrice != null && x.totalPrice !== ''; })) {
        localStorage.setItem('abuelhamd_properties', JSON.stringify(v.map(strip)));
      }
    } catch (e) {}
  }
  try {
    var _si = localStorage.setItem.bind(localStorage);
    localStorage.setItem = function (k, val) {
      if (k === 'abuelhamd_properties' && !tok()) {
        try { var o = JSON.parse(val); if (Array.isArray(o)) val = JSON.stringify(o.map(strip)); } catch (e) {}
      }
      return _si(k, val);
    };
  } catch (e) {}
  stripStore();
  setTimeout(stripStore, 3000);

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

  /* ١٠٩٠هـ: الحجب من المصدر — بنشيل حقول السعر من بيانات العروض المخزنة قبل أي رسم،
     وبنفس الحقول في أي كتابة جديدة. كده الكارت ما بيترندرش بسعر من أصله. */
  var PRICE_KEYS = ['totalPrice','price','pricePerMeter','downPayment','paid','remaining','instValue','singleInstallmentVal','lastInstallmentVal','paidAmount','remainingAmount','remainingYears','lastInstValue','paidPercent','installmentsCount','remainingCount','paidCount','instCount','currency','negotiable','unitTotal','totalUnit','unitPrice','cashAmount','cashToSeller','sellerCash','totalAmount','amount','installmentVal'];
  function strip(o) {
    if (o === null || typeof o !== 'object') return o;
    if (Array.isArray(o)) return o.map(strip);
    var r = {};
    for (var k in o) { if (PRICE_KEYS.indexOf(k) > -1) continue; r[k] = strip(o[k]); }
    return r;
  }
  function stripStore() {
    if (tok()) return;
    try {
      var raw = localStorage.getItem('abuelhamd_properties');
      if (!raw) return;
      var v = JSON.parse(raw);
      if (Array.isArray(v) && v.some(function (x) { return x && x.totalPrice != null && x.totalPrice !== ''; })) {
        localStorage.setItem('abuelhamd_properties', JSON.stringify(v.map(strip)));
      }
    } catch (e) {}
  }
  try {
    var _si = localStorage.setItem.bind(localStorage);
    localStorage.setItem = function (k, val) {
      if (k === 'abuelhamd_properties' && !tok()) {
        try { var o = JSON.parse(val); if (Array.isArray(o)) val = JSON.stringify(o.map(strip)); } catch (e) {}
      }
      return _si(k, val);
    };
  } catch (e) {}
  stripStore();
  setTimeout(stripStore, 3000);

  var MONEY = /ج\.م|[٠-٩0-9]{1,3}([,٬][٠-٩0-9]{3})+/;
  function sweepText() {
    if (tok()) return;
    var cards = document.querySelectorAll('.hb-card');
    for (var i = 0; i < cards.length; i++) {
      var els = cards[i].querySelectorAll('*');
      for (var j = 0; j < els.length; j++) {
        var e = els[j];
        if (e.children.length) continue;
        var t = e.textContent || '';
        if (!MONEY.test(t)) continue;
        if (/للمشتركين/.test(t)) continue;
        e.textContent = 'السعر والموقع للمشتركين الذهبيين';
      }
    }
  }

  function flag() {
    try {
      if (tok()) document.documentElement.classList.remove('no-prem');
      else document.documentElement.classList.add('no-prem');
    } catch (e) {}
  }
  css(); flag();

  var n = 0, t = setInterval(function () { flag(); run(); if (++n > 400) clearInterval(t); }, 700);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  window.addEventListener('load', run);
})();
