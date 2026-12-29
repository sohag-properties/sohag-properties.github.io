/* ١٢٠٣: بوابة السعر — العميل العادي المسجل (رقم تليفون + PIN) يشوف السعر، والذهبي برضه.
   الزائر بيشوف نص البوابة بدل الرقم. التسجيل برقم التليفون (مش يوزر نيم ولا إيميل). */
(function () {
  'use strict';
  var KEY = 'sohag_cust';
  window.PRICE_GATE_TEXT = 'السعر للعملاء المسجلين — سجّل برقم تليفونك';

  function norm(p) {
    var d = String(p || '').replace(/\D/g, '');
    if (d.indexOf('00') === 0) d = d.slice(2);
    if (d.charAt(0) === '0' && d.length === 11) d = '20' + d.slice(1);
    if (d.length === 10 && d.charAt(0) === '1') d = '20' + d;
    return d;
  }
  function cust() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  /* 925: التوكن المحفوظ كان بيفتح الأسعار للأبد — لازم ينتهي بانتهاء prem_remember_until،
     والمنتهي يتمسح ويتعامل زائر. توكن التاب الحالي (sessionStorage) سارٍ طول الجلسة. */
  function gold() {
    try {
      var st = sessionStorage.getItem('prem_tok') || '';
      if (st) return st;
      var lt = localStorage.getItem('prem_tok') || '';
      if (!lt) return '';
      var raw = localStorage.getItem('prem_remember_until');
      /* 927: توكن قديم مالوش تاريخ انتهاء = مش منتهي، ده مكتوب قبل ما الحقل ده يتولد.
         بنعتبره ساري وبنكتب له تاريخ (٣٠ يوم) بدل ما نطرد مشترك حقيقي لصفحة الزوار. */
      if (raw == null || String(raw).trim() === '') {
        try { localStorage.setItem('prem_remember_until', String(Date.now() + 30 * 864e5)); } catch (e2) { }
        return lt;
      }
      var until = Number(raw) || 0;
      if (!until || until < Date.now()) {
        try { localStorage.removeItem('prem_tok'); localStorage.removeItem('prem_remember_until'); } catch (e1) { }
        return '';
      }
      return lt;
    } catch (e) { return ''; }
  }
  window.__goldSession = gold;

  /* 914: جلسة العميل — «حفظ تسجيل الدخول على الجهاز» بيحدد إذا الجلسة تفضل بعد قفل التطبيق. */
  var SESS = 'sohag_sess';
  function sess() {
    try { if (sessionStorage.getItem(SESS) === '1') return true; } catch (e) {}
    try { return localStorage.getItem(SESS) === '1'; } catch (e) { return false; }
  }
  function setSess(remember) {
    try {
      if (remember) { localStorage.setItem(SESS, '1'); sessionStorage.removeItem(SESS); }
      else { sessionStorage.setItem(SESS, '1'); localStorage.removeItem(SESS); }
    } catch (e) {}
  }
  window.custRemembered = function () { try { return localStorage.getItem(SESS) === '1'; } catch (e) { return false; } };
  window.custSetRemember = function (r) { setSess(!!r); };

  window.custGet = cust;
  window.custPhone = function () { var c = cust(); return c && c.phone ? c.phone : ''; };
  window.priceVisible = function () { return !!((cust() && sess()) || gold()); };
  /* ترحيل: أي حساب اتعمل قبل 917 (مالوش v) وما لوش مفتاح جلسة = محفوظ على الجهاز.
     الحسابات الجديدة بتتحط عليها v=2 فمش بتترحّل — عشان «بدون حفظ» يفضل «بدون حفظ» بعد قفل التاب. */
  try { var _c0 = cust(); if (_c0 && !(_c0.v >= 2) && !sess() && !sessionStorage.getItem(SESS)) { localStorage.setItem(SESS, '1'); } } catch (e) {}
  window.priceText = function (v) {
    if (!window.priceVisible()) return window.PRICE_GATE_TEXT;
    var n = Number(v) || 0;
    if (!n) return 'حسب الإعلان';
    try { return n.toLocaleString('ar-EG') + ' ج.م'; } catch (e) { return n + ' ج.م'; }
  };
  window.custRegister = function (phone, name, pin, remember) {
    var p = norm(phone), n = String(name || '').trim(), k = String(pin || '').trim();
    if (p.length < 11) return { ok: false, msg: 'رقم التليفون مش صحيح' };
    if (n.length < 3) return { ok: false, msg: 'اكتب اسمك' };
    if (!/^[0-9]{6,64}$/.test(k)) return { ok: false, msg: 'الرقم السري ٦ أرقام على الأقل' };
    var rec = { phone: p, name: n, pin: k, at: Date.now(), tok: 'c-' + p + '-' + Date.now(), v: 2 };
    try { localStorage.setItem(KEY, JSON.stringify(rec)); } catch (e) { return { ok: false, msg: 'مش قادر أحفظ على الجهاز' }; }
    setSess(remember !== false);
    return { ok: true, rec: rec };
  };
  window.custLogin = function (phone, pin, remember) {
    var p = norm(phone), k = String(pin || '').trim(), c = cust();
    if (!c) return { ok: false, msg: 'مفيش حساب على الجهاز ده — سجّل الأول' };
    if (c.phone !== p) return { ok: false, msg: 'الرقم مختلف عن المسجل على الجهاز' };
    if (String(c.pin) !== k) return { ok: false, msg: 'الرقم السري غلط' };
    setSess(remember !== false);
    return { ok: true, rec: c };
  };
  /* ١٢٠٤: تنقية الوصف من المبالغ المالية للزائر غير المسجل (عرض فقط — الداتا ما تتلمسش) */
  window.scrubText = function (t) {
    if (t == null) return t;
    if (window.priceVisible && window.priceVisible()) return String(t);
    var s = String(t);
    var N = '(?:[\u0660-\u06690-9]{1,3}(?:[\u066c,][\u0660-\u06690-9]{3})+(?:[.,][\u0660-\u06690-9]+)?|[\u0660-\u06690-9]+(?:[.,][\u0660-\u06690-9]+)?)';
    var C = '\\s*(?:\u062c\\s*\\.?\\s*\u0645|\u062c\u0646\u064a\u0647|\u0645\u0644\u064a\u0648\u0646|\u0623\u0644\u0641|\u0627\u0644\u0641)';
    try {
      s = s.replace(new RegExp(N + '(?:' + C + '){1,2}', 'g'), '\u2022\u2022\u2022');
      s = s.replace(new RegExp('[\u0660-\u06690-9]{1,3}(?:[\u066c,][\u0660-\u06690-9]{3})+(?:[.,][\u0660-\u06690-9]+)?', 'g'), '\u2022\u2022\u2022');
      s = s.replace(new RegExp('(\u0633\u0639\u0631|\u0625\u062c\u0645\u0627\u0644\u064a|\u0627\u062c\u0645\u0627\u0644\u064a|\u0645\u0637\u0644\u0648\u0628|\u0643\u0627\u0634|\u0645\u0642\u062f\u0645|\u0642\u0633\u0637|\u0627\u0644\u0645\u062f\u0641\u0648\u0639|\u0627\u0644\u0645\u062a\u0628\u0642\u064a|\u0627\u0644\u0625\u062c\u0645\u0627\u0644\u064a)(\\s*[:\\s]*)' + N, 'g'), '$1$2\u2022\u2022\u2022');
    } catch (e) {}
    return s;
  };
  window.custLogout = function () {
    try { localStorage.removeItem(KEY); } catch (e) { }
    try { localStorage.removeItem(SESS); sessionStorage.removeItem(SESS); } catch (e) { }
    /* 925: الخروج يمسح توكن القسم الذهبي من الاتنين — كان بيفضل في localStorage فالسعر يبان بعد الخروج */
    try { localStorage.removeItem('prem_tok'); localStorage.removeItem('prem_remember_until'); sessionStorage.removeItem('prem_tok'); } catch (e) { }
    try { if (window.__priceRefresh) window.__priceRefresh(); } catch (e) { }
    try { setTimeout(function () { if (window.scrubGuestPrices) window.scrubGuestPrices(); }, 60); } catch (e) { }
  };

  /* كاش قديم فيه أسعار: لو مفيش عميل مسجل، بنشيل مفاتيح السعر من نسخة العرض اللي في الذاكرة
     (من غير أي كتابة على الKV — عشان منضيعش الأسعار من السيرفر) */
  if (!window.priceVisible()) {
    try {
      var strip = function (o) {
        if (!o || typeof o !== 'object') return o;
        if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) strip(o[i]); return o; }
        ['totalPrice', 'price', 'pricePerMeter', 'unitTotal', 'cashAmount'].forEach(function (k) { if (k in o) delete o[k]; });
        for (var k2 in o) if (o[k2] && typeof o[k2] === 'object') strip(o[k2]);
        return o;
      };
      if (Array.isArray(window.properties)) strip(window.properties);
    } catch (e) {}
  }

  /* الزائر مش بيشوف ترتيب بالسعر (الترتيب بيكشف الفروق) */
  function hidePriceSort() {
    try {
      if (window.priceVisible && window.priceVisible()) return;
      var ss = document.getElementById('sortSelect');
      if (!ss) return;
      [].forEach.call(ss.querySelectorAll('option'), function (o) {
        if (o.value === 'priceAsc' || o.value === 'priceDesc') o.parentNode.removeChild(o);
      });
      if (ss.value === 'priceAsc' || ss.value === 'priceDesc') ss.value = 'newest';
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hidePriceSort);
  else hidePriceSort();
})();

/* ===== حجب السعر للزائر في التفاصيل والأخبار (قرار المالك ٩:٣١م: الخارج والداخل) ===== */
(function () {
  var GATE = 'السعر للعملاء المسجلين';
  var MONEY = /[0-9\u0660-\u0669][0-9\u0660-\u0669\u066C\u066B.,\s]{0,15}?(?:ج\.م|جنيه)/g;
  var BIG = /(?<![0-9\u0660-\u0669])[0-9\u0660-\u0669]{5,}(?![0-9\u0660-\u0669])/g;
  function isGuest() { return !(window.priceVisible && window.priceVisible()); }
  function scrubRoot(root) {
    if (!root || !isGuest()) return 0;
    var n = 0;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(function (t) {
      var p = t.parentNode;
      if (!p || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(p.nodeName)) return;
      var s = t.nodeValue || '';
      if (!s || s.length < 2) return;
      if (p.closest && p.closest('#v3hdr,header,.ticker-sticky,#bottomBar,.v3-bottom-bar')) return;
      /* 933: استثناء ضيّق — كارت الخطط #plans بس، وأي عنصر معلّم صريح بـdata-nogate (زي قايمة الباقات).
         ممنوع استثناء #premModal أو #premBody كاملين: ممكن يتعرض فيهم سعر عقار. */
      if (p.closest && p.closest('#plans,[data-nogate]')) return;
      var out = s.replace(MONEY, GATE).replace(BIG, GATE);
      if (out !== s) { t.nodeValue = out; n++; }
    });
    [].forEach.call(root.querySelectorAll('[title],[aria-label],[alt],[data-price],[data-totalprice]'), function (e) {
      ['title', 'aria-label', 'alt', 'data-price', 'data-totalprice'].forEach(function (a) {
        var v = e.getAttribute(a);
        if (v && (MONEY.test(v) || BIG.test(v))) { e.setAttribute(a, GATE); n++; }
        MONEY.lastIndex = 0; BIG.lastIndex = 0;
      });
    });
    return n;
  }
  window.scrubGuestPrices = function (sel) {
    try {
      if (!isGuest()) return 0;
      var roots = [];
      if (sel) { var e = document.querySelector(sel); if (e) roots.push(e); }
      ['#imageGalleryModal', '#newsSection', '#propertiesSection', '#homeBlocks'].forEach(function (s) {
        var e = document.querySelector(s); if (e) roots.push(e);
      });
      var n = 0; roots.forEach(function (r) { n += scrubRoot(r); });
      return n;
    } catch (e) { return -1; }
  };
  /* بعد أي فتح للتفاصيل أو الأخبار: مسحة واحدة (مفيش MutationObserver) */
  document.addEventListener('click', function (ev) {
    if (!isGuest()) return;
    if (!ev.target.closest) return;
    if (!ev.target.closest('.hb-card,article,[onclick*="openImageGallery"],[onclick*="openNews"],#newsGrid,#newsSection')) return;
    setTimeout(function () { window.scrubGuestPrices(); }, 120);
    setTimeout(function () { window.scrubGuestPrices(); }, 600);
  }, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(function () { window.scrubGuestPrices(); }, 900); });
  else setTimeout(function () { window.scrubGuestPrices(); }, 900);
})();
