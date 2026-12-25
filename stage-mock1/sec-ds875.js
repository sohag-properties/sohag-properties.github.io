/* 875 — القسم في الـURL: ?sec=aradi يفتح القسم على طول، والاختيار بيتكتب في الـURL.
   فايدة للمستخدم (لينك قسم لعميل) وللمراجعة (قياس ثابت من غير ضغط). */
(function () {
  'use strict';
  if (window.__sec875) return; window.__sec875 = 1;
  var MAP = {
    aradi: 'lands', units: 'apartments', compound: 'compounds', houses: 'houses',
    commercial: 'commercial', malls: 'malls', factories: 'factories', landmarks: 'landmarks',
    map: 'citymap', news: 'news'
  };

  function current() {
    try { return new URLSearchParams(location.search).get('sec') || ''; } catch (e) { return ''; }
  }

  /* 943: لينك القسم لازم يدخل المدينة الأول — كان بيضغط الزرار والبابا (بوابة المدن) لسه فوقه */
  function ensureCity() {
    try {
      var g = document.getElementById('stageGate');
      var onGate = !!(g && !g.classList.contains('out') && g.style.display !== 'none');
      if (!onGate) return;
      if (typeof window.sgEnterNew === 'function') { window.sgEnterNew(); return; }
      if (typeof window.sohagOpen === 'function') { window.sohagOpen(); }
    } catch (e) { }
  }

  function apply() {
    var k = current();
    if (!k) return false;
    ensureCity();
    /* 925: قيمة غير معروفة = الرئيسية (مش نسيبه على قسم محفوظ) */
    if (!MAP[k]) {
      try { if (typeof window.switchTab === 'function') window.switchTab('latest'); } catch (e) { }
      return true;
    }
    /* 925: نضغط زرار القسم الحقيقي بدل ما ننادي switchTab —
       عشان العنوان والعداد والمحتوى ييجوا من نفس مسار التطبيق */
    var btn = document.querySelector('[data-test="sec-' + k + '"]');
    if (btn && btn.getAttribute('data-sec-clicked') !== '1') {
      btn.setAttribute('data-sec-clicked', '1');
      try { btn.click(); return true; } catch (e) { btn.removeAttribute('data-sec-clicked'); }
    }
    if (typeof window.switchTab !== 'function') return false;
    try { window.switchTab(MAP[k]); } catch (e) { return false; }
    try { document.documentElement.setAttribute('data-sec', k); } catch (e) { }
    return true;
  }

  /* 912: التطبيق بيرجّع القسم المحفوظ بعد التحميل — بنعيد التطبيق كذا مرة
     لحد ما يثبت، والباراميتر يبقى هو اللي كسب في الآخر */
  /* 948: أزرار قايمة الأقسام كانت بتظهر ومش بتنادي حاجة — بنربط delegation
     على المستند كله، وبنستخدم نفس المسار اللي ?sec= بيستخدمه (switchTab) */
  document.addEventListener('click', function (e) {
    var b = null;
    try { b = e.target && e.target.closest ? e.target.closest('[data-test^="sec-"]') : null; } catch (e0) { }
    if (!b) return;
    var key = (b.getAttribute('data-test') || '').replace(/^sec-/, '');
    if (!key || !MAP[key]) return;
    try {
      /* 955: التطبيق بيرسم الشبكة كلها بعد الضغطة (تحميل/تايمر) فبيرجّع ٣٢ —
         بنعيد تثبيت القسم كذا مرة زي ما ?sec= بيعمل */
      var tok = window.__secTok955 = (window.__secTok955 || 0) + 1;
      [0, 600, 1500, 3000, 5000].forEach(function (ms) {
        setTimeout(function () {
          if (window.__secTok955 !== tok) return;
          try { if (typeof window.switchTab === 'function') window.switchTab(MAP[key]); } catch (eR) { }
        }, ms);
      });
      var dr = document.getElementById('sectionsMenu') || document.getElementById('flexibleMenuDrawer');
      if (dr) { dr.classList.add('hidden'); dr.style.setProperty('display', 'none', 'important'); }
      try { if (typeof window.toggleFlexibleMenuDrawer === 'function') window.toggleFlexibleMenuDrawer(false); } catch (e1) { }
      try { document.documentElement.setAttribute('data-sec', key); } catch (e2) { }
    } catch (e3) { }
  }, true);

  /* 958: قسم فاضي (landmarks) كان بيرجع «أحدث العروض» — بنعيد التثبيت لآخر ١٦ ثانية */
  [300, 900, 1800, 3000, 5000, 7500, 10000, 13000, 16000].forEach(function (t) { setTimeout(apply, t); });
  var tries = 0;
  (function loop() {
    tries++;
    if (apply() || tries > 40) return;
    setTimeout(loop, 250);
  })();

  /* اختيار قسم من الواجهة يكتب في الـURL */
  document.addEventListener('click', function (e) {
    var t = e.target;
    var b = t && t.closest ? t.closest('[data-test^="sec-"]') : null;
    if (!b) return;
    var k = (b.getAttribute('data-test') || '').replace('sec-', '');
    if (!MAP[k]) return;
    try {
      var u = new URL(location.href);
      u.searchParams.set('sec', k);
      history.replaceState(null, '', u.toString());
      document.documentElement.setAttribute('data-sec', k);
    } catch (e2) { }
  }, true);
})();
