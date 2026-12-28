/* prem-ready910.js — ملف إنتاج (لايف) — لازم يفضل في جذر الموقع.
   بيتحمّل من index.html بعد cadfix36-patch.js مباشرة (بعد bundle05).
   -----------------------------------------------------------------------------
   تلات حاجات، من غير أي لمس للباندل:

   (١) اللوحة متتقفلش بعد الدخول (العيب الأخطر):
       index.html فيه بلوك __authFresh905 (بايت ~٨٨١٬٤٣٠) بيشغّل مؤقت كل ٤٠٠ms: أول ما
       window.priceVisible() تبقى true (أي دخول) بينادي fresh() اللي بيمسح
       localStorage.abuelhamd_properties وبعدين location.reload() — فالريلوود بيعيد بناء
       المستند و#premModal يرجع مخفي، يعني المشترك بيرجع للصفحة الرئيسية بعد كل دخول.
       الحل (هجين، بقرار المالك):
         • والدخول من جوه القسم الذهبي (#premModal مفتوح): مفيش ري لوود. بنلف مدخل واحد
           محدود — window.priceVisible (مصدّرة من custgate-ds1203.js) — ترجّع false وقت
           محاولة الدخول بس، وأول ما التوكن يوصل بنكتب sessionStorage.__authFresh905='1'
           فورًا، فـfresh() ترجع فورًا من حماية الموقع نفسها. وبنعمل اللي كانت بتعمله في مكانه:
           مسح الكاش + إعادة جلب الإعلانات بالتوكن الجديد (__initCloudSync1204،
           ولو مش موجودة __retryProps1204). وأول ما التوكن الجديد يوصل بنكتب المفتاح
           الحقيقي، فمايحصلش ري لوود بعد كده لما اللوحة تتقفل.
         • والدخول من برّه القسم: الري لوود يفضل زي ما هو — مش بيضر حد.
       السبب الأصلي للري لوود (من تعليقهم): «المدفوع ٠ ج.م … حوالي undefined سنة» من كاش
       الزائر — وده اللي بنعمله من غير ري لوود.

   (٢) البحث برقم العمارة قبل ما بيانات المنطقة توصل:
       فتح مجاورة ٣٦ بياخد ٥–٨ ثواني. البحث كله بيتنادى من window.premMapFind (Enter على
       #mN · حدث search · زرار «بحث»). طول ما المنطقة مش جاهزة: «لسه بنجيب بيانات المنطقة…
       البحث هيتنفّذ لوحده»، والرقم بيتخزن ويتنفّذ لوحده أول ما تجهز.
       الجاهزية: وجود #mAFixed و#mN + انتهاء pmCadLoad (window.__pmCad) — نفس شرط open()
       في الباندل. مفيش تايمر عشوائي؛ فيه شبكة أمان ١٢ ثانية لو التحميل فشل تمامًا.

   (٣) اللابل القديم «منطقة ١٣٨ عمارة» بيفضل معروض لحد ما البيانات تجي:
       بنمسح #mInfo / #mDesc / #mN متزامن أول ما pmSocOpen تتنادى — نفس إصلاح الباندل
       المعتمد (patch-bundle05-socpanel) بس من غير لمس الباندل.

   (٤) اختيار المنطقة في SELECT#mA (جذر عيب «الكارت بيفتح على منطقة تانية»):
       pmSocOpen بتكتب اللابل #mAFixed مرة واحدة وبتخفي #mA، لكنها ما بتغيّرش قيمته أبدًا،
       وبعدها premMap('soc_build') بيعيد بناء الشاشة وmapInit بيعمل fill() اللي بيقرا
       areas[+sel.value] — فيرجّع اللابل والزون لاختيار الـselect القديم (مثلاً «منطقة ١٣٨ عمارة»).
       الحل: نلاقي الاختيار المطابق للاسم، نظبط sel.value، ونطلق change حقيقي (هاندلر
       الـchange في الباندل بيقبل الأحداث البرمجية — كلمة isTrusted مش موجودة في الباندل)،
       ونعيد المحاولة ٣٠٠/٨٠٠/١٥٠٠/٢٥٠٠/٤٠٠٠ms لحد ما #mAFixed يبقى = الاسم.
       وchange بينادي fill() اللي بيمسح #mN — فبنرجّع الرقم اللي المستخدم كتبه بعده.

   تشغيل/إيقاف: امسح السطر من index.html وارفع — مفيش أي أثر تاني في الريبو.
   — ٢٨ ديسمبر ٢٠٢٦ */
(function () {
  'use strict';
  if (window.__premReady910) return;
  window.__premReady910 = 1;

  function el(id) { try { return document.getElementById(id); } catch (e) { return null; } }
  function note(txt) { try { var m = el('mMsg'); if (m) m.textContent = txt; } catch (e) { } }
  function inputVal() { var n = el('mN'); return n ? String(n.value == null ? '' : n.value) : ''; }

  /* آخر رقم كتبه المستخدم فعليًا في #mN — الباندل بيمسح الخانة (n.value='') جوّه open()
     بعد ما المستخدم ممكن يكون كتب، فبنحتفظ بالرقم ونرجّعه وقت البحث. */
  var LAST_TYPED = '';
  function rememberTyped(ev) {
    try {
      var t = ev && ev.target;
      if (t && t.id === 'mN') LAST_TYPED = String(t.value == null ? '' : t.value);
    } catch (e) { }
  }
  document.addEventListener('input', rememberTyped, true);
  document.addEventListener('change', rememberTyped, true);
  document.addEventListener('keyup', rememberTyped, true);
  function restoreTyped() {
    var n = el('mN');
    if (n && !String(n.value || '') && LAST_TYPED) { try { n.value = LAST_TYPED; } catch (e) { } }
    return inputVal() || LAST_TYPED;
  }
  function panelOpen() {
    try {
      var m = el('premModal');
      if (!m || m.classList.contains('hidden')) return false;
      return getComputedStyle(m).display !== 'none';
    } catch (e) { return false; }
  }

  /* ================= (١) منع الري لوود بعد الدخول من جوه القسم ================= */
  var KEY = '__authFresh905';
  var loginBusy = false, loginT0 = 0;

  /* مدخل واحد محدود: window.priceVisible (مصدّرة من custgate-ds1203.js).
     بنرجّع false بس وقت محاولة الدخول من جوه القسم — وفي الحالة دي هي أصلًا false
     (مفيش cust() ولا prem_tok قبل الدخول)، فمفيش أي إخفاء لأسعار حقيقية.
     الغرض الوحيد: مؤقت __authFresh905 مايشوفش true قبل ما نحط المفتاح. */
  function wrapPriceVisible() {
    var _pv = window.priceVisible;
    if (typeof _pv !== 'function' || _pv.__pr909) return;
    var w = function () {
      try { if (loginBusy && Date.now() - loginT0 < 25000) return false; } catch (e) { }
      return _pv.apply(this, arguments);
    };
    w.__pr909 = 1;
    window.priceVisible = w;
  }

  window.__prem910Refresh = function () {
    var how = 'none';
    try { localStorage.removeItem('abuelhamd_properties'); } catch (e) { }
    try {
      if (typeof window.__initCloudSync1204 === 'function') { window.__initCloudSync1204(); how = 'init'; }
      else if (typeof window.__retryProps1204 === 'function') { window.__retryProps1204(); how = 'retry'; }
    } catch (e2) { how = 'error'; }
    try { sessionStorage.setItem(KEY, '1'); } catch (e3) { }   /* بعد الجلب: مفيش ري لوود حتى لو اللوحة اتقفلت */
    try { window.__prem910Last = how; } catch (e4) { }
    return how;
  };

  function wrapLogin() {
    if (typeof window.premLogin !== 'function' || window.premLogin.__pr909) return;
    var orig = window.premLogin;
    var w = function () {
      if (!panelOpen()) return orig.apply(this, arguments);   /* دخول من برّه: الري لوود زي ما هو */
      var before = '';
      try { before = localStorage.getItem('prem_tok') || sessionStorage.getItem('prem_tok') || ''; } catch (e) { }
      loginBusy = true; loginT0 = Date.now();
      var r = orig.apply(this, arguments);
      var tries = 0;
      var iv = setInterval(function () {
        tries++;
        var now = '';
        try { now = localStorage.getItem('prem_tok') || sessionStorage.getItem('prem_tok') || ''; } catch (e) { }
        if (now && now !== before) {
          clearInterval(iv);
          loginBusy = false;
          /* فورًا: المفتاح الحقيقي — فالمؤقت مايشوفش (true + مفتاح فاضي) في أي لقطة */
          try { sessionStorage.setItem(KEY, '1'); } catch (e) { }
          setTimeout(function () { try { window.__prem910Refresh(); } catch (e) { } }, 800);
        } else if (tries > 125) {
          clearInterval(iv); loginBusy = false;                /* ٢٥ ثانية: الدخول ما كملش */
        }
      }, 200);
      return r;
    };
    w.__pr909 = 1;
    window.premLogin = w;
  }

  /* ================= (٢) بوابة البحث + (٣) مسح البانل القديم ================= */
  var READY = true;
  var ZN = null;
  var PENDING = null;
  var WAIT_T0 = 0;
  var FAIL_OPEN_MS = 12000;
  var PH_ORIG = null;

  function applyLoading(on) {
    var n = el('mN');
    if (n) {
      if (on) {
        if (PH_ORIG == null) PH_ORIG = n.getAttribute('placeholder') || '';
        n.setAttribute('placeholder', 'بنجهز بيانات المنطقة…');
        n.setAttribute('data-pr910', '1');
      } else {
        n.setAttribute('placeholder', PH_ORIG || '');
        n.removeAttribute('data-pr910');
      }
    }
    var bar = el('pr910bar');
    if (on) {
      if (!bar) {
        var w = el('mapWrap');
        if (w && w.parentNode) {
          bar = document.createElement('div');
          bar.id = 'pr910bar';
          bar.style.cssText = 'margin:8px 0;background:#13233b;border:1px solid #c9a24a55;color:#e6c36a;' +
            'border-radius:12px;padding:9px 12px;font:800 12.5px Cairo,Tahoma,sans-serif;text-align:center';
          bar.textContent = 'لسه بنجيب بيانات المنطقة… البحث هيتنفّذ لوحده أول ما تجهز';
          w.parentNode.insertBefore(bar, w);
        }
      }
    } else if (bar && bar.parentNode) {
      bar.parentNode.removeChild(bar);
    }
  }

  function clearStalePanel() {
    /* (٣) اللابل القديم بيتبدل متزامن — نفس إصلاح الباندل المعتمد */
    try { var i = el('mInfo'); if (i) i.textContent = 'بنجيب بيانات المنطقة…'; } catch (e) { }
    try { var d = el('mDesc'); if (d) d.innerHTML = ''; } catch (e) { }
    try { var n = el('mN'); if (n) n.value = ''; } catch (e) { }
    try { var m = el('mMsg'); if (m) m.textContent = ''; } catch (e) { }
  }

  function isReadyNow() {
    try {
      if (!el('mAFixed') || !el('mN')) return false;
      if (!window.__pmCad) return false;
      return true;
    } catch (e) { return false; }
  }

  function markReady(why) {
    if (READY) return;
    READY = true;
    applyLoading(false);
    try { window.__pr910Ready = why || 'ok'; } catch (e) { }
    var v = PENDING != null && PENDING !== '' ? PENDING : restoreTyped();
    PENDING = null;
    if (v) {
      var n = el('mN');
      try { if (n) n.value = v; } catch (e) { }
      try { if (window.premMapFind) window.premMapFind(); } catch (e) { }
    }
  }

  function watchReady() {
    var tick = function () {
      if (READY) return;
      if (isReadyNow()) { markReady('ready'); return; }
      if (Date.now() - WAIT_T0 > FAIL_OPEN_MS) { markReady('fail-open'); return; }
      try { if (LAST_TYPED && el('mN') && !String(el('mN').value || '')) el('mN').value = LAST_TYPED; } catch (e) { }
      try { if (ZN) syncSelect(ZN); } catch (e) { }
      setTimeout(tick, 200);
    };
    setTimeout(tick, 100);
    try {
      if (window.pmCadLoad) {
        window.pmCadLoad().then(function () {
          if (!READY && el('mAFixed') && el('mN')) markReady('cad');
        }).catch(function () { });
      }
    } catch (e) { }
  }

  function wrapFind() {
    if (typeof window.premMapFind !== 'function' || window.premMapFind.__pr909) return;
    var orig = window.premMapFind;
    var w = function () {
      var cur = restoreTyped();          /* لو الباندل مسح الخانة بعد ما المستخدم كتب، نرجّع الرقم */
      if (!READY) {
        PENDING = cur || PENDING;
        note('لسه بنجيب بيانات المنطقة… البحث هيتنفّذ لوحده أول ما تجهز');
        return;
      }
      return orig.apply(this, arguments);
    };
    w.__pr909 = 1;
    window.premMapFind = w;
  }

  function normName(t) {
    return String(t == null ? '' : t)
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
      .replace(/\s+/g, ' ').trim();
  }

  /* (٤) تظبيط SELECT#mA على المنطقة المطلوبة + change حقيقي */
  function syncSelect(nm) {
    try {
      var sel = el('mA'); if (!sel || !nm) return false;
      var fx = el('mAFixed');
      if (fx && fx.style.display !== 'none' && String(fx.textContent || '').trim() === nm) return true;
      var opts = [].slice.call(sel.options || []);
      var want = normName(nm);
      var opt = null, i;
      for (i = 0; i < opts.length; i++) { if (String(opts[i].textContent || '').trim() === nm) { opt = opts[i]; break; } }
      if (!opt) {
        for (i = 0; i < opts.length; i++) { if (normName(opts[i].textContent) === want) { opt = opts[i]; break; } }
      }
      if (!opt) return false;
      if (String(sel.value) !== String(opt.value)) {
        var keep = LAST_TYPED;
        try { sel.value = opt.value; } catch (e) { }
        try { sel.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) { }
        /* fill() جوه هاندلر change بيمسح #mN — نرجّع رقم المستخدم فورًا */
        try {
          var n = el('mN');
          if (n && !String(n.value || '') && keep) n.value = keep;
        } catch (e) { }
      }
      return false;
    } catch (e) { return false; }
  }

  function wrapSocOpen() {
    if (typeof window.pmSocOpen !== 'function' || window.pmSocOpen.__pr909) return;
    var orig = window.pmSocOpen;
    var w = function (nm) {
      READY = false; ZN = nm || null; PENDING = null; LAST_TYPED = ''; WAIT_T0 = Date.now();
      clearStalePanel();
      applyLoading(true);
      var r;
      try { r = orig.apply(this, arguments); } catch (e) { markReady('error'); throw e; }
      watchReady();
      [300, 800, 1500, 2500, 4000].forEach(function (ms) {
        setTimeout(function () { try { syncSelect(nm); } catch (e) { } }, ms);
      });
      return r;
    };
    w.__pr909 = 1;
    window.pmSocOpen = w;
  }

  var mo = new MutationObserver(function () {
    if (!READY && el('mN') && !el('pr910bar')) applyLoading(true);
  });
  try { mo.observe(document.documentElement, { childList: true, subtree: true }); } catch (e) { }

  function boot() {
    wrapPriceVisible();
    wrapFind();
    wrapLogin();
    wrapSocOpen();
    if (typeof window.pmSocOpen !== 'function') setTimeout(wrapSocOpen, 600);
    if (typeof window.premMapFind !== 'function') setTimeout(wrapFind, 600);
    if (typeof window.premLogin !== 'function') setTimeout(wrapLogin, 600);
    if (typeof window.priceVisible !== 'function') setTimeout(wrapPriceVisible, 600);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
