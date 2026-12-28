/* prem-ready908.js — ملف إنتاج (لايف) — لازم يفضل في جذر الموقع.
   بيتحمّل من index.html بعد cadfix36-patch.js مباشرة (بعد bundle05).
   -----------------------------------------------------------------------------
   بيصلّح عيبين في تجربة المشترك، من غير أي لمس للباندل:

   (١) البحث برقم العمارة قبل ما بيانات المنطقة توصل:
       فتح مجاورة ٣٦ بياخد ٥–٨ ثواني (RPC نقاط العمارات + تحميل الكاد + بلوب الخريطة
       ٦٥١ كيلو + الرسم). المستخدم بيكتب الرقم بسرعة ويضغط «تم/بحث»، والبحث بيرجّع
       «مفيش قطعة رقم …» — رسالة غلط، لأن البيانات لسه جاية.
       الحل: البحث (window.premMapFind — اللي بيتنادى من Enter ومن حدث search ومن زرار
       «بحث») بيتغلّف: طول ما المنطقة مش جاهزة، بيرجّع فورًا ويكتب
       «لسه بنجيب بيانات المنطقة… البحث هيتنفّذ لوحده»، والرقم بيتخزن ويتنفّذ لوحده أول
       ما الجاهزية تتحقق. ممنوع تطلع «مفيش قطعة رقم» قبل الجاهزية.
       الجاهزية بنفس شرط open() في الباندل: وجود #mAFixed و#mN + انتهاء pmCadLoad
       (window.__pmCad). مفيش setTimeout عشوائي — بس شبكة أمان ١٢ ثانية لو التحميل فشل
       تمامًا عشان المستخدم ما يعلقش.

   (٢) زرار «إلغاء» في نافذة دخول المشتركين:
       كان onclick مضمّن بيخفي النافذة بس، فبيرجّع للرئيسية. بقى يخفيها ويرجّع آخر
       فيو بريميوم (window.__pmView) — يعني للوحة، مش للصفحة الرئيسية.

   تشغيل/إيقاف: امسح السكربت من index.html وارفع — مفيش أي أثر تاني في الريبو.
   — ٢٨ ديسمبر ٢٠٢٦ */
(function () {
  'use strict';
  if (window.__premReady908) return;
  window.__premReady908 = 1;

  var READY = true;          /* الافتراضي: مفيش تعطيل. بنعطّل بس جوه pmSocOpen */
  var PENDING = null;        /* رقم اتطلب قبل الجاهزية */
  var WAIT_T0 = 0;
  var FAIL_OPEN_MS = 12000;  /* شبكة أمان */
  var PH_ORIG = null;

  function el(id) { try { return document.getElementById(id); } catch (e) { return null; } }
  function note(txt) { try { var m = el('mMsg'); if (m) m.textContent = txt; } catch (e) { } }
  function inputVal() {
    var n = el('mN');
    return n ? String(n.value == null ? '' : n.value) : '';
  }

  /* ---------- شريط وplaceholder حالة الانتظار ---------- */
  function applyLoading(on) {
    var n = el('mN');
    if (n) {
      if (on) {
        if (PH_ORIG == null) PH_ORIG = n.getAttribute('placeholder') || '';
        n.setAttribute('placeholder', 'بنجهز بيانات المنطقة…');
        n.setAttribute('data-pr908', '1');
      } else {
        n.setAttribute('placeholder', PH_ORIG || '');
        n.removeAttribute('data-pr908');
      }
    }
    var bar = el('pr908bar');
    if (on) {
      if (!bar) {
        var w = el('mapWrap');
        if (w && w.parentNode) {
          bar = document.createElement('div');
          bar.id = 'pr908bar';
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
    try { window.__pr908Ready = why || 'ok'; } catch (e) { }
    var v = PENDING != null ? PENDING : inputVal();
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

  /* ---------- بوابة البحث: ممنوع «مفيش» قبل الجاهزية ---------- */
  function wrapFind() {
    if (typeof window.premMapFind !== 'function' || window.premMapFind.__pr908) return;
    var orig = window.premMapFind;
    var wrapped = function () {
      if (!READY) {
        PENDING = inputVal() || PENDING;
        note('لسه بنجيب بيانات المنطقة… البحث هيتنفّذ لوحده أول ما تجهز');
        return;
      }
      return orig.apply(this, arguments);
    };
    wrapped.__pr908 = 1;
    window.premMapFind = wrapped;
  }

  /* تغليف pmSocOpen: أول ما المنطقة تفتح، ندخل حالة الانتظار */
  function wrapSocOpen() {
    if (typeof window.pmSocOpen !== 'function' || window.pmSocOpen.__pr908) return;
    var orig = window.pmSocOpen;
    var wrapped = function (nm) {
      READY = false; PENDING = null; WAIT_T0 = Date.now();
      applyLoading(true);
      var r;
      try { r = orig.apply(this, arguments); } catch (e) { markReady('error'); throw e; }
      watchReady();
      return r;
    };
    wrapped.__pr908 = 1;
    window.pmSocOpen = wrapped;
  }

  /* ---------- زرار «إلغاء» في نافذة الدخول ---------- */
  function backToPanel() {
    var v = null;
    try { v = window.__pmView || null; } catch (e) { }
    try {
      if (v && v.f && typeof window[v.f] === 'function') { window[v.f].apply(window, v.a || []); return true; }
      if (window.premCats) { window.premCats(); return true; }
    } catch (e) { }
    return false;
  }

  function fixCancel(ov) {
    if (!ov || ov.__pr908) return;
    ov.__pr908 = 1;
    var btns = ov.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      (function (b) {
        if ((b.textContent || '').trim() !== 'إلغاء') return;
        b.onclick = function (ev) {
          try { if (ev) { ev.preventDefault(); ev.stopPropagation(); } } catch (e) { }
          try { ov.style.display = 'none'; } catch (e) { }
          backToPanel();
          return false;
        };
      })(btns[i]);
    }
  }

  /* مراقب واحد: نافذة الدخول + تطبيق حالة الانتظار على الخانة لما تظهر */
  var mo = new MutationObserver(function () {
    var ov = el('pmLoginOv');
    if (ov) fixCancel(ov);
    if (!READY && el('mN') && !el('pr908bar')) applyLoading(true);
  });
  try { mo.observe(document.documentElement, { childList: true, subtree: true }); } catch (e) { }

  function boot() {
    wrapFind();
    wrapSocOpen();
    if (typeof window.pmSocOpen !== 'function') setTimeout(wrapSocOpen, 600);
    if (typeof window.premMapFind !== 'function') setTimeout(wrapFind, 600);
    var ov = el('pmLoginOv'); if (ov) fixCancel(ov);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
