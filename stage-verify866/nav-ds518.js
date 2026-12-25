/* 518: رجوع موحّد لكل قسم + شيل زر «سوهاج» العريض من الهيدر + زرار رجوع الجهاز مبيطلعوش من التطبيق */
(function () {
  'use strict';
  function hideSohagTile() {
    var t = document.getElementById('hdrSohagBtn');
    if (t) t.style.setProperty('display', 'none', 'important');
  }
  function back() {
    /* 815: المودالات اللي بتفتح من غير ما تدخل الـhistory — الرجوع يقفلها بالترتيب */
    var extra = ['imageGalleryModal', 'coModal', 'coIntro', 'propertyModal'];
    for (var e0 = 0; e0 < extra.length; e0++) {
      var em = document.getElementById(extra[e0]);
      if (em && getComputedStyle(em).display !== 'none') {
        try { em.style.display = 'none'; } catch (e1) { }
        try { em.classList.add('hidden'); } catch (e2) { }
        try { if (window.backVis) window.backVis(); } catch (e3) { }
        return true;
      }
    }
    var modals = ['sohagModal', 'premModal', 'cityGate', 'premSubModal'];
    for (var i = 0; i < modals.length; i++) {
      var m = document.getElementById(modals[i]);
      if (m && getComputedStyle(m).display !== 'none') {
        try { m.style.display = 'none'; } catch (e) {}
        m.classList.add('hidden');
        return true;
      }
    }
    var g = document.getElementById('stageGate');
    /* ٦٥٧: البوابة تظهر بس لو الزائر واقف عليها فعلاً — جوّه المدينة الرجوع مايطلعوش بره */
    var atGate = !!(g && !g.classList.contains('out') && g.style.display !== 'none');
    if (g && atGate) {
      /* 531: الرجوع يرجّع صفحة الكروت (سوهاج · سوهاج الجديدة · المدن الجديدة) — كانت بتفضل مخفية */
      g.classList.remove('out');
      g.style.setProperty('display', 'block', 'important');
      g.style.setProperty('opacity', '1', 'important');
      g.style.setProperty('pointer-events', 'auto', 'important');
      g.scrollTop = 0;
      try { if (typeof window.__stageGateShow === 'function') window.__stageGateShow(); } catch (e) {}
      try { document.documentElement.classList.add('ds-gate-back'); } catch (e) {}
      return true;
    }
    /* 919: الرجوع من أي قسم/صفحة داخلية يرجع لكروت المدن (قرار المالك) */
    try {
      if (typeof window.__stageGateShow === 'function') {
        window.__stageGateShow();
        return true;
      }
    } catch (eG) { }
    /* 825: مفيش مودال معروف — الرجوع خطوة في الـhistory (تفاصيل العرض والخريطة بيدخلوا history
       من غير مودال، وكانت الضغطة بترجع false من غير أي أثر). */
    try { if (history.length > 1) { history.back(); return true; } } catch (e) { }
    return false;
  }
  function mkBtn() {
    if (document.getElementById('dsBack')) return;
    var b = document.createElement('button');
    b.id = 'dsBack';
    b.type = 'button';
    b.innerHTML = '<i class="fa-solid fa-arrow-right"></i><span>رجوع</span>';
    b.onclick = function () { back(); };
    document.body.appendChild(b);
  }

  /* 521: زر الرجوع تحت شريط «حمّل التطبيق» مش فوقه */
  function placeBack() {
    try {
      var b = document.getElementById('dsBack');
      if (!b) return;
      var dl = document.getElementById('appDlBanner');
      var off = 10;
      if (dl && getComputedStyle(dl).display !== 'none') off = Math.round(dl.getBoundingClientRect().bottom) + 8;
      b.style.removeProperty('top');
      var gt = document.getElementById('stageGate');
      var gateHidden = gt ? (getComputedStyle(gt).display === 'none') : true;
      /* 817: ممنوع نتحكم في display هنا — backVis هي المالك الوحيد، وكانت بتحطها none بسبب بوابة المدن */
      b.style.setProperty('height', '44px', 'important');
      b.style.setProperty('min-height', '44px', 'important');
      b.style.setProperty('max-height', '44px', 'important');
    } catch (e) {}
  }
  function sync() {
    placeBack();
    hideSohagTile();
    mkBtn();
    var gate = document.getElementById('stageGate');
    var inApp = gate ? (getComputedStyle(gate).display === 'none') : true;
    var b = document.getElementById('dsBack');
    /* 817: نفس السبب — display ملك backVis */
  }
  /* زرار رجوع الجهاز/إيماءة المتصفح */
  try {
    /* ٥٩١: push مرة واحدة في الجلسة، وبعد كده replace — عشان reload مايزوّدش خطوة في زرار الرجوع */
    /* ٥٩٦: مرة واحدة بس — الـreload بيستعيد الحالة فمايتضافش تاني */
    if (!(history.state && (history.state.dsNav || history.state.__trap))) {
      var _dsA = false; try { _dsA = sessionStorage.getItem('sh_trap') === '1'; } catch (e) {}
      if (!_dsA) { history.pushState({ dsNav: 1 }, ''); try { sessionStorage.setItem('sh_trap', '1'); } catch (e) {} }
    }
    window.addEventListener('popstate', function () {
      back();
      try { history.pushState({ dsNav: 1 }, ''); } catch (e) {}
    });
  } catch (e) {}

  /* 519: أرقام عربية-هندية موحّدة في عدّاد العرض */
  function arDigits() {
    try {
      var c = document.getElementById('resultsCounter');
      if (c) {
        var t = c.textContent;
        var ar = t.replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
        if (ar !== t) c.textContent = ar;
      }
    } catch (e) {}
  }
  setTimeout(arDigits, 2000); setTimeout(arDigits, 5000);
  setTimeout(arDigitsAll, 2200); setTimeout(arDigitsAll, 5200);
  /* 524 (مجهّز، مش منشور): توحيد الأرقام عربية-هندية في كل عدّادات الواجهة */
  function arDigitsAll() {
    try {
      var sel = ['resultsCounter', 'propsCount', 'offersCount'];
      sel.forEach(function (id) {
        var e = document.getElementById(id);
        if (e) e.textContent = e.textContent.replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
      });
      var chips = document.querySelectorAll('#propertiesSection span, #propertiesSection div');
      for (var i = 0; i < chips.length; i++) {
        var el = chips[i];
        if (el.children.length) continue;
        var t = (el.textContent || '').trim();
        if (t && /[0-9]/.test(t) && t.length < 20) {
          el.textContent = t.replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
        }
      }
    } catch (e) {}
  }


  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync); else sync();
  window.addEventListener('load', sync);
  setTimeout(sync, 1200); setTimeout(sync, 3000); setTimeout(sync, 6000);
  var _n = 0; var _t = setInterval(function () { _n++; sync(); if (_n > 40) clearInterval(_t); }, 800);
})();
