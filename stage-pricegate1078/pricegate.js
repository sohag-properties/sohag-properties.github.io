/* pricegate.js — ٣١ ديسمبر ٢٠٢٦ — الأسعار ما تعيشش في بيانات الصفحة للزائر.
   -----------------------------------------------------------------------------
   المشكلة (قياس الجارد ٨:٠٥ص على ١٠٧٢): الزائر بيفتح الكونسول يلاقي
   window.__props[0].totalPrice = ١٬٢٥٠٬٠٠٠ وكل الـ٣٤ وحدة بأسعارها الحقيقية،
   وكذلك نسخة الجهاز في localStorage. العرض نفسه كان سليم — الرقم مخفي في الكارت
   بـ priceText() — بس الداتا نفسها كانت مكشوفة.

   السبب: ١٠٤٦ كان بينزع السعر من الداتا، و١٠٧٢ شاله بقرار
   («ممنوع نزع السعر من الذاكرة أو من الكاش») لأن النزع كان بيحصل قبل التحقق،
   فبيوصل لعميل مسجل ويشيل أسعاره، وبعدها الجلب بيقارن ويلاقي نفس الداتا فيرجع.
   فكان لازم نختار: تسريب للزائر أو فقد أسعار للعميل. الملف ده بيرفض الاختيار.

   الحل: النزع بعد التحقق وقبل العرض، ومش بنلمس صاحب الحق:
   ١) البوابة واحدة: window.priceVisible() (نفس شرط الكروت) + استثناء جهاز الإدارة.
   ٢) أي إسناد لـ window.__props بيتفلتر لو الزائر مش من حقه.
   ٣) أي كتابة على مفاتيح الكاش اللي فيها أسعار بتتفلتر قبل ما تتحفظ (setItem).
   ٤) مسحة عند التحميل وبعد كل جلب. والعميل المسجل لما الحساب يبقى شغّال بيمسح
      الكاش المفلتر ويجيب من السحابة بالتوكن، فأسعاره ترجع زي ما هي.
   مفيش أي كتابة على السيرفر من هنا: داتا السحابة ما تتلمسش.

   التشخيص: window.__priceGate.scan() بيرجّع عدّاد لكل سطح (ذاكرة/كاش).
   ----------------------------------------------------------------------------- */
(function () {
  'use strict';
  var KEYS = ['totalPrice', 'price', 'pricePerMeter', 'unitTotal', 'cashAmount'];
  var STORE_KEYS = ['abuelhamd_properties', 'abuelhamd_props_sent', 'abuelhamd_properties_slim'];
  /* اسم مفتاح سعر: "totalPrice": أو الشكل المهروب \"totalPrice\": جوه لقطة props_sent.
     مش substring خام — أسماء الصور فيها "noprice" فبتدي إنذار كاذب. */
  var HAS = new RegExp('\\\\?"(' + KEYS.join('|') + ')\\\\?"\\s*:');
  function hasPriceText(raw) { return typeof raw === 'string' && raw.length > 6 && HAS.test(raw); }
  var st = { strips: 0, storeWrites: 0, lastAt: 0, lastProps: 0, lastStores: 0 };

  function entitled() { try { return !!(window.priceVisible && window.priceVisible()); } catch (e) { return true; } }
  function adminDevice() {
    try {
      if (document.documentElement.classList.contains('adm-on')) return true;
      if (localStorage.getItem('abuelhamd_admin_device') === '1') return true;
      if (window.__admOn === true) return true;
    } catch (e) { return true; }
    return false;
  }
  /* الحالة لازم تكون استقرّت: AUTH.state === 'pending' معناها التحقق لسه شغّال،
     وساعتها منلمسش حاجة — عشان المشترك ما يتنزعش سعره وهو لسه بيتحقق. */
  function authState() { try { return window.__authState ? window.__authState() : null; } catch (e) { return null; } }
  /* مفيش موديل دخول على الصفحة لسه (السكربت بيحمل قبل AUTH) = مش مستقر، منلمسش حاجة.
     الحالة pending = التحقق شغّال، برضه منلمسش. */
  /* فيه بيانات دخول على الجهاز؟ لو أيوه، ممكن يكون صاحب حق — نستنى التحقق.
     لو مفيش أي أثر لدخول، الزائر ده زائر مهما كانت الحالة لسه pending. */
  function hasCredential() {
    try {
      if (sessionStorage.getItem('prem_tok') || localStorage.getItem('prem_tok')) return true;
      if (localStorage.getItem('sohag_cust') || sessionStorage.getItem('sohag_cust')) return true;
      if (typeof window.custGet === 'function' && window.custGet()) return true;
    } catch (e) { return true; }
    return false;
  }
  function settled() {
    var s = authState();
    if (s && s.state) {
      if (s.state !== 'pending') return true;
      /* pending: بلا أي بيانات دخول = زائر، ننزع فورًا. وفيه بيانات = نستنى التحقق. */
      if (!hasCredential()) return true;
      /* شبكة أمان: pending مطوّل (الجارد شافه فوق دقيقة) — ننزع برضه، والتحقق لو نجح بيجيب الأسعار تاني. */
      try { if (st.pendingSince && Date.now() - st.pendingSince > 8000) return true; } catch (e2) { }
      return false;
    }
    if (typeof window.priceVisible === 'function') return true;
    return false;
  }
  /* الزائر = التحقق خلص، ومش صاحب حق، ومش جهاز إدارة. أي شك بيرجّع false (منلمسش حاجة). */
  function guest() { return settled() && !entitled() && !adminDevice(); }

  function stripObj(o) {
    if (!o || typeof o !== 'object') return 0;
    var n = 0, i, k;
    if (Array.isArray(o)) { for (i = 0; i < o.length; i++) n += stripObj(o[i]); return n; }
    for (k = 0; k < KEYS.length; k++) {
      var f = KEYS[k];
      if (Object.prototype.hasOwnProperty.call(o, f)) {
        try { delete o[f]; n++; } catch (e) { try { o[f] = undefined; n++; } catch (e2) { } }
      }
    }
    for (k in o) {
      if (!Object.prototype.hasOwnProperty.call(o, k)) continue;
      var v = o[k];
      if (v && typeof v === 'object') n += stripObj(v);
      else if (typeof v === 'string' && hasPriceText(v)) {
        /* لقطة الرفع قيمها نصوص JSON مش كائنات */
        try { var p = JSON.parse(v); var c = stripObj(p); if (c) { o[k] = JSON.stringify(p); n += c; } } catch (e3) { }
      }
    }
    return n;
  }

  function scrubStore(key) {
    try {
      var raw = localStorage.getItem(key);
      if (!hasPriceText(raw)) return 0;
      var v = JSON.parse(raw);
      var n = stripObj(v);
      if (n) { localStorage.setItem(key, JSON.stringify(v)); st.storeWrites++; }
      return n;
    } catch (e) { return 0; }
  }

  /* كل كتابة على مفاتيح الكاش بتعدي من هنا — الزائر ما ينكتبش عنده سعر أصلاً */
  try {
    var proto = window.Storage && Storage.prototype;
    if (proto && proto.setItem && !proto.setItem.__pg) {
      var _set = proto.setItem;
      var wrapped = function (k, v) {
        try {
          if (STORE_KEYS.indexOf(String(k)) !== -1 && typeof v === 'string' && hasPriceText(v) && guest()) {
            try {
              var o = JSON.parse(v); var n = stripObj(o);
              if (n) { v = JSON.stringify(o); st.storeWrites++; }
            } catch (e1) { }
          }
        } catch (e2) { }
        return _set.call(this, k, v);
      };
      wrapped.__pg = 1;
      proto.setItem = wrapped;
    }
  } catch (e) { }

  /* أي إسناد لـ __props بيتفلتر — ده السطح اللي الجارد قاسه */
  try {
    var _p = window.__props;
    Object.defineProperty(window, '__props', {
      configurable: true, enumerable: true,
      get: function () { return _p; },
      set: function (v) {
        try {
          if (guest()) {
            var n = stripObj(v);
            if (n) { st.strips++; st.lastProps = n; st.lastAt = Date.now(); }
          } else {
            /* ١٠٧٨: الداتا رجعت بأسعار بعد التحقق — الشبكة ما بتترسمش لوحدها بعد الجلب،
               فارسمها هنا بعد ما البيانات تستقر. */
            var has = 0;
            try { for (var i = 0; i < (v || []).length; i++) { if (v[i] && ('totalPrice' in v[i])) { has++; break; } } } catch (eH) { }
            if (has && !st.pendingRedraw) {
              st.pendingRedraw = 1;
              setTimeout(function () { st.pendingRedraw = 0; redrawCards('data-landed'); }, 120);
            }
          }
        } catch (e) { }
        _p = v;
      }
    });
    if (_p !== undefined) window.__props = _p;
  } catch (e) { }

  function stripAll() {
    var out = { props: 0, stores: 0, guest: guest() };
    if (!out.guest) return out;
    try { if (window.__props) out.props += stripObj(window.__props); } catch (e) { }
    try { if (Array.isArray(window.properties)) out.props += stripObj(window.properties); } catch (e) { }
    for (var i = 0; i < STORE_KEYS.length; i++) { try { out.stores += scrubStore(STORE_KEYS[i]); } catch (e2) { } }
    if (out.props) { st.strips++; st.lastProps = out.props; }
    if (out.stores) { st.lastStores = out.stores; }
    if (out.props || out.stores) st.lastAt = Date.now();
    return out;
  }
  window.__priceStripGuest = stripAll;

  /* بعد التحقق: العميل المسجل بيمسح الكاش المفلتر ويجيب من السحابة بالتوكن */
  window.__priceRefresh = function () {
    try {
      if (guest()) { stripAll(); return 'stripped'; }
      /* ١٠٧٨: ممنوع نمسح الكاش هنا — مسحه وهو داخل بيسيب الصفحة من غير داتا (رجعت لشاشة اختيار المدينة).
         الجلب بيكتب فوق الداتا المتنزوعة أصلاً لأنها مختلفة، فالمسح مش محتاجينه. */
      if (typeof window.__prem910Refresh === 'function') { window.__prem910Refresh(); return 'refetch'; }
      if (typeof window.__initCloudSync1204 === 'function') { window.__initCloudSync1204(); return 'init'; }
      if (typeof window.__retryProps1204 === 'function') { window.__retryProps1204(); return 'retry'; }
      return 'entitled';
    } catch (e) { return 'error'; }
  };

  /* تشخيص: الأرقام اللي بتتقاس */
  window.__priceGate = {
    on: guest, entitled: entitled, admin: adminDevice, strip: stripAll, state: st,
    scan: function () {
      var r = { guest: guest(), settled: settled(), auth: (authState() || {}).state || null, propsTotal: 0, propsWithPrice: 0, lsWithPrice: [], lsKeys: 0 };
      try {
        var a = window.__props || [];
        r.propsTotal = a.length;
        for (var i = 0; i < a.length; i++) {
          var p = a[i] || {};
          for (var k = 0; k < KEYS.length; k++) { if (Object.prototype.hasOwnProperty.call(p, KEYS[k])) { r.propsWithPrice++; break; } }
        }
      } catch (e) { }
      try {
        for (var j = 0; j < localStorage.length; j++) {
          var key = localStorage.key(j); r.lsKeys++;
          if (hasPriceText(localStorage.getItem(key) || '')) r.lsWithPrice.push(key);
        }
      } catch (e2) { }
      return r;
    }
  };

  /* ١٠٧٧: بعد ما التحقق يستقر، الكروت لازم تعيد الرسم — من غير reload.
     الكارت بيقرا __authState().state وقت الرسم، بس الشبكة بتتخطى الرسم لو البصمة (sig) ما اتغيرتش،
     فالدخول جوه صفحة مفتوحة كان بيسيب الكروت مقفولة. __home.invalidate() بتفضّي البصمة،
     و__home.render() بترسم. */
  function redrawCards(why) {
    try {
      if (window.__home && typeof window.__home.invalidate === 'function' && typeof window.__home.render === 'function') {
        window.__home.invalidate();
        window.__home.render();
        st.redraws = (st.redraws || 0) + 1; st.lastRedrawWhy = why || '';
        return true;
      }
    } catch (e) { }
    return false;
  }
  window.__priceRedraw = redrawCards;
  /* هل البوابة مفتوحة والكروت لسه مقفولة؟ (البصمة في الشبكة ما بتشوفش تغيّر الحالة) */
  function gateOpenButCardsGated() {
    try {
      if (!entitled()) return false;
      var g = document.querySelectorAll('.hb-pr');
      for (var i = 0; i < g.length; i++) { if ((g[i].innerText || '').indexOf('السعر للعملاء') !== -1) return true; }
    } catch (e) { return false; }
    return false;
  }

  /* الحالة بتتغير (دخول/خروج) من setState اللي بينادي الهوك ده — بنمسح لحظة الخروج */
  try {
    var _hook = window.__authChipHook;
    window.__authChipHook = function (a) {
      try { if (_hook) _hook.apply(this, arguments); } catch (e) { }
      try {
        if (a && a.state === 'ok') {
          st.lastOkAt = Date.now();
          /* الجلسة بقت صالحة: هات الأسعار تاني (الكاش كان متنزوع للزائر) وبعدها ارسم.
             النزع كان بيشيل الأسعار من الداتا، فإعادة الرسم لوحدها بترسم خانة فاضية. */
          try { window.__priceRefresh(); } catch (eR) { }
          setTimeout(function () { if (gateOpenButCardsGated()) redrawCards('auth-ok'); }, 1500);
          setTimeout(function () { if (gateOpenButCardsGated()) redrawCards('auth-ok-late'); }, 3500);
        }
        else if (a && a.state && a.state !== 'pending') stripAll();
      } catch (e2) { }
    };
  } catch (e) { }

  function pass() {
    try {
      var a = authState();
      if (a && a.state === 'pending') { if (!st.pendingSince) st.pendingSince = Date.now(); }
      else { st.pendingSince = 0; }
    } catch (eP) { }
    try { stripAll(); } catch (e) { }
    /* تحميل بارد: الجلسة بتستقر بعد أول رسم — نعيد الرسم مرة واحدة لما البوابة تفتح */
    try {
      if (entitled() && !st.redrewForOk) { st.redrewForOk = true; setTimeout(function () { redrawCards('settle'); }, 0); }
    } catch (e2) { }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pass);
  else pass();
  window.addEventListener('load', pass);
  [0, 250, 800, 2000, 5000, 9000].forEach(function (ms) { setTimeout(pass, ms); });
})();
