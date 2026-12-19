/* 1090 — الزائر المجهول ميشوفش السعر: نزع على مستوى الاستجابة (مرة لكل رد) + طبقة عرض كضمانة.
   المشترك الذهبي (prem_tok) بيفضل شايف سعره. */
(function () {
  'use strict';
  if (window.__ph1090) return; window.__ph1090 = 1;
  var GATE = 'السعر والموقع للمشتركين الذهبيين';
  var PRICE_KEYS = ['totalPrice','price','pricePerMeter','downPayment','paid','remaining','instValue','singleInstallmentVal','lastInstallmentVal','paidAmount','remainingAmount','remainingYears','lastInstValue','paidPercent','installmentsCount','remainingCount','paidCount','instCount','currency','negotiable','unitTotal','totalUnit','unitPrice','cashAmount','cashToSeller','sellerCash','totalAmount','amount','installmentVal','lat','lng','latitude','longitude'];
  var MONEY = /ج\.م|مليون|المطلوب كاش|إجمالي الوحدة|[٠-٩0-9]{1,3}[,٬][٠-٩0-9]{3}/;

  function tok() { try { return sessionStorage.getItem('prem_tok') || localStorage.getItem('prem_tok') || ''; } catch (e) { return ''; } }

  function cleanText(t) {
    if (typeof t !== 'string' || !t) return t;
    return t.split(/(?<=[.،؛\n])/).map(function (s) {
      return MONEY.test(s) ? '' : s;
    }).join('').replace(/\s{2,}/g, ' ').trim();
  }

  function stripObj(o) {
    if (o === null || typeof o !== 'object') return o;
    if (Array.isArray(o)) return o.map(stripObj);
    var r = {};
    for (var k in o) {
      if (PRICE_KEYS.indexOf(k) > -1) continue;
      var v = o[k];
      if (typeof v === 'string') r[k] = cleanText(v);
      else r[k] = stripObj(v);
    }
    return r;
  }

  var of = window.fetch;
  if (of && !of.__ph1090) {
    window.fetch = function (input, init) {
      var url = (typeof input === 'string') ? input : ((input && input.url) || '');
      var p = of.apply(this, arguments);
      if (tok()) return p;
      if (url.indexOf('/rest/v1/public_kv') < 0 || url.indexOf('abuelhamd_properties') < 0) return p;
      return p.then(function (r) {
        if (!r || !r.ok) return r;
        return r.clone().json().then(function (rows) {
          var out = (Array.isArray(rows) ? rows : []).map(function (row) {
            if (!row || !row.value) return row;
            var o = {}; for (var k in row) o[k] = row[k];
            try { o.value = stripObj(row.value); } catch (e) {}
            return o;
          });
          return new Response(JSON.stringify(out), { status: r.status, statusText: r.statusText, headers: r.headers });
        }).catch(function () { return r; });
      });
    };
    window.fetch.__ph1090 = 1;
  }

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
    var els = document.querySelectorAll('main *, header *, footer *, [id*=Modal] *, [class*=modal] *');
    for (var j = 0; j < els.length; j++) {
      var e = els[j];
      if (e.children.length) continue;
      if (e.tagName === 'SCRIPT' || e.tagName === 'STYLE' || e.tagName === 'TEXTAREA' || e.tagName === 'INPUT') continue;
      var t = e.textContent || '';
      if (!MONEY.test(t) || t.indexOf('للمشتركين') > -1) continue;
      e.textContent = GATE;
    }
  }

  function flag() {
    try {
      if (tok()) document.documentElement.classList.remove('no-prem');
      else document.documentElement.classList.add('no-prem');
    } catch (e) {}
  }

  /* ١٠٩٠ك: سكربتات الأقسام بتلفّ fetch بعدنا — بنعيد تركيب الغلاف بتاعنا فوقهم */
  function install() {
    var cur = window.fetch;
    if (!cur || cur.__ph1090) return;
    var base = cur;
    var w = function (input, init) {
      var url = (typeof input === 'string') ? input : ((input && input.url) || '');
      var p = base.apply(this, arguments);
      if (tok()) return p;
      if (url.indexOf('/rest/v1/public_kv') < 0 || url.indexOf('abuelhamd_properties') < 0) return p;
      return p.then(function (r) {
        if (!r || !r.ok) return r;
        return r.clone().json().then(function (rows) {
          var out = (Array.isArray(rows) ? rows : []).map(function (row) {
            if (!row || !row.value) return row;
            var o = {}; for (var k in row) o[k] = row[k];
            try { o.value = stripObj(row.value); } catch (e) {}
            return o;
          });
          return new Response(JSON.stringify(out), { status: r.status, statusText: r.statusText, headers: r.headers });
        }).catch(function () { return r; });
      });
    };
    w.__ph1090 = 1;
    window.fetch = w;
  }
  css(); flag();
  install();
  var n = 0, t = setInterval(function () { flag(); install(); sweep(); if (++n > 400) clearInterval(t); }, 700);
  window.addEventListener('load', sweep);
})();
