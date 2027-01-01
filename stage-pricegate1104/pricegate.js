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

  /* ==== ١٠٧٩: النصيب الشرعي — الأسعار بقت على السيرفر، والعميل المسجل بياخدها بدالة بتتحقق من توكنه ====
     بعد ما الأسعار تتنزع من الداتا المخزّنة، الزائر مش هيلاقي سعر في أي حتة.
     العميل المسجل بقى بيجيب نصيبه من prices_for(p_kind,p_token) — دالة SECURITY DEFINER
     بتتحقق من جلسة السيرفر بنفسها، ومبترجّعش حاجة لأي توكن مش سليم.
     - مشترك (prem_tok)  -> p_kind='prem'
     - عميل مسجل (sohag_cust.tok = uuid من cust_login2) -> p_kind='cust'
     ملاحظة مقاسة: الدالة بترجّع ٢٠٠ حتى للتوكن الغلط، والفرق في الجسم بس — فبنقرا الجسم مش الحالة. */
  var API = 'https://ddjdejmzuucdbsprigbz.supabase.co/rest/v1/rpc/';
  var API_KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var PKEYS = ['totalPrice', 'pricePerMeter', 'installments4Info', 'apartmentPaymentDelivery'];
  var pf = { inFlight: 0, kind: '', last: '', at: 0, keys: 0, merged: 0, calls: 0, seq: 0, mergedSeq: 0, holds: 0, releases: 0, priceGen: 0 };
  function premTok() { try { return sessionStorage.getItem('prem_tok') || localStorage.getItem('prem_tok') || ''; } catch (e) { return ''; } }
  function custTok() {
    try {
      var c = window.custGet ? window.custGet() : null;
      if (!c) { try { c = JSON.parse(localStorage.getItem('sohag_cust') || 'null'); } catch (e0) { c = null; } }
      var t = (c && (c.tok || c.token)) || '';
      return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(t) ? t : '';
    } catch (e) { return ''; }
  }
  function mergePrices(map) {
    var arr = window.__props || [], n = 0, i, k;
    if (!map || typeof map !== 'object') return 0;
    for (i = 0; i < arr.length; i++) {
      var row = arr[i]; if (!row || !row.id) continue;
      var r = map[row.id]; if (!r || typeof r !== 'object') continue;
      for (k = 0; k < PKEYS.length; k++) {
        var f = PKEYS[k];
        if (r[f] === null || r[f] === undefined) continue;
        row[f] = r[f]; n++;
      }
    }
    pf.merged = n;
    return n;
  }
  function priceFetch(why) {
    try {
      var a = authState();
      if (!a || a.state !== 'ok') return 'no-auth';
      if (guest()) return 'guest';
      if (pf.inFlight) return 'busy';
      var tries = [];
      var pt = premTok(); if (pt) tries.push(['prem', pt]);
      var ct = custTok(); if (ct) tries.push(['cust', ct]);
      if (!tries.length) return 'no-token';
      pf.inFlight = 1; pf.calls++; pf.at = Date.now();
      pf.authAtCall = a.state + '/' + (a.verified ? 'verified' : 'unverified') + '/' + (a.kind || '');
      (function next(i) {
        if (i >= tries.length) { pf.inFlight = 0; pf.last = 'empty'; return; }
        var kind = tries[i][0], tok = tries[i][1];
        fetch(API + 'prices_for', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'apikey': API_KEY, 'Authorization': 'Bearer ' + API_KEY },
          body: JSON.stringify({ p_kind: kind, p_token: tok })
        }).then(function (r) { return r.text(); }).then(function (t) {
          var j = null; try { j = JSON.parse(t); } catch (e1) { j = null; }
          var keys = (j && typeof j === 'object' && !Array.isArray(j)) ? Object.keys(j).length : 0;
          pf.keys = keys; pf.kind = kind;
          if (keys) {
            var n = mergePrices(j);
            pf.last = n ? 'merged' : 'nomerge';
            pf.inFlight = 0;
            if (n) {
              pf.mergedSeq = pf.seq;
              pf.priceGen = (pf.priceGen || 0) + 1;   /* ١٠٨٩: دفعة أسعار جديدة */
              redrawCards('prices-' + why);
              rebuildGridIfGated('merge-' + why);
              try { armGridSettle('merge'); } catch (eGS2) { }
            }
            return;
          }
          next(i + 1);
        }).catch(function () { next(i + 1); });
      })(0);
      return 'fetching';
    } catch (e) { pf.inFlight = 0; pf.last = 'error'; return 'error'; }
  }
  window.__priceFetch = priceFetch;

  /* ==== ١٠٨٣: الشبكة ما تترسمش بالداتا المتنزوعة قبل ما السعر يوصل ====
     المشكلة المقاسة: الداتا بتوصل من غير أسعار، الشبكة بترسم فورًا، السعر بيوصل بعدها،
     وبعض الكروت بس بتعيد الرسم — والعدد بيتغيّر من تحميل لتحميل لأنه سباق.
     الحل: أول ما داتا توصل من غير أسعار لصاحب حق، نعتبرها «معلّقة» لحد ما السعر يوصل
     أو ٢٫٥ ثانية تعدّي، وبعدها نرسم مرة واحدة. */
  function holdGrid() {
    pf.holds++;
    var mySeq = pf.seq;
    setTimeout(function () {
      try {
        if (!entitled()) return;
        if (pf.mergedSeq >= mySeq) return;      /* السعر وصل ورسمنا خلاص */
        pf.releases++;
        redrawCards('hold-timeout');            /* ما نسيبهاش فاضية لو prices_for اتأخر أو فشل */
      } catch (e) { }
    }, 2500);
  }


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


  /* ==== ١٠٧٨: الأسعار المكتوبة في وصف الإعلان (نص حر) ====
     الزائر ما يشوفش سعر في notes/title كمان، مش في الحقول الرقمية بس.
     النص الأصلي ما يتغيّرش في الداتا المخزّنة — التنقيح على حدود العرض بس،
     وصاحب الحق بياخد النص زي ما هو بعد الجلب. */
  var _D='[0-9\u0660-\u0669]';
  var _NUM=_D+'[0-9\u0660-\u0669.,\u066c\u066b]*';
  var _SCALE='(?:\u0645\u0644\u064a\u0648\u0646|\u0645\u0644\u064a\u0648\u0646\u0627\u062a|\u0645\u0644\u0627\u064a\u064a\u0646|\u0645\u0644\u0627\u064a\u064a\u0646|\u0623\u0644\u0641|\u0627\u0644\u0641|\u0622\u0644\u0627\u0641|\u0627\u0644\u0627\u0641)';
  var _CUR='(?:\u062c\u0646\u064a\u0647|\u062c\\s*\\.?\\s*\u0645|\u062c\u0645)';
  var _PREF='(?:\u0627\u0644\u0645\u0637\u0644\u0648\u0628|\u0627\u0644\u062b\u0645\u0646|\u062b\u0645\u0646|\u0627\u0644\u0633\u0639\u0631|\u0633\u0639\u0631|\u0627\u0644\u0625\u062c\u0645\u0627\u0644\u064a|\u0627\u062c\u0645\u0627\u0644\u064a|\u0625\u062c\u0645\u0627\u0644\u064a|\u0645\u0642\u062f\u0645|\u0642\u0633\u0637|\u0643\u0627\u0634|\u0639\u0627\u0626\u062f)';
  var _AMT='(?:'+_NUM+'(?:\\s*(?:'+_SCALE+'))?(?:\\s*(?:'+_CUR+'))?(?:\\s*\u0648\\s*'+_NUM+'(?:\\s*(?:'+_SCALE+'))?)?(?:\\s*(?:'+_CUR+'))?)';
  var _RX_PREF=new RegExp('('+_PREF+')([\\s:\\u061b]*)(?:\\u0648\\s*)?'+_AMT,'g');
  var _RX_MAG=new RegExp('(?:\u0628\u0645\u0644\u064a\u0648\u0646|\u0628\u0623\u0644\u0641|\u0628\u0627\u0644\u0641)(?:\\s*\u0648?\\s*)'+_AMT,'g');
  var _RX_SCALE=new RegExp(_NUM+'\\s*'+_SCALE+'(?:\\s*(?:'+_CUR+'))?','g');
  var _RX_CUR=new RegExp(_NUM+'\\s*(?:'+_CUR+')','g');
  var DOT='\u2022\u2022\u2022';
  function redactMoney(t) {
    if (typeof t !== 'string' || t.length < 4) return t;
    var o = t;
    o = o.replace(_RX_PREF, function (m, p1, p2) { return p1 + p2 + DOT; });
    o = o.replace(_RX_MAG, DOT);
    o = o.replace(_RX_SCALE, DOT);
    o = o.replace(_RX_CUR, DOT);
    /* كلمة مقدار فضلت جنب النقط: «مليون و •••» أو «••• مليون» */
    o = o.replace(new RegExp('(?:'+_SCALE+')\\s*\\u0648?\\s*'+DOT, 'g'), DOT);
    o = o.replace(new RegExp(DOT+'\\s*\\u0648?\\s*(?:'+_SCALE+')', 'g'), DOT);
    return o;
  }
  var TEXT_KEYS = { notes: 1, title: 1, description: 1, desc: 1, details: 1, address: 1 };
  function redactObj(o) {
    if (!o || typeof o !== 'object') return 0;
    var n = 0, k;
    if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) n += redactObj(o[i]); return n; }
    for (k in o) {
      if (!Object.prototype.hasOwnProperty.call(o, k)) continue;
      var v = o[k];
      if (typeof v === 'string') {
        if (TEXT_KEYS[k] || (v.length > 12 && (_RX_CUR.test(v) || _RX_SCALE.test(v) || _RX_PREF.test(v)))) {
          _RX_CUR.lastIndex = 0; _RX_SCALE.lastIndex = 0; _RX_PREF.lastIndex = 0;
          var r = redactMoney(v);
          if (r !== v) { o[k] = r; n++; }
        }
      } else if (v && typeof v === 'object') n += redactObj(v);
    }
    return n;
  }

  function scrubStore(key) {
    try {
      var raw = localStorage.getItem(key);
      if (!hasPriceText(raw)) return 0;
      var v = JSON.parse(raw);
      var n = stripObj(v) + redactObj(v);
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
              var o = JSON.parse(v); var n = stripObj(o) + redactObj(o);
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
            var n = stripObj(v) + redactObj(v);
            if (n) { st.strips++; st.lastProps = n; st.lastAt = Date.now(); }
          } else {
            /* ١٠٧٨: الداتا رجعت بأسعار بعد التحقق — الشبكة ما بتترسمش لوحدها بعد الجلب،
               فارسمها هنا بعد ما البيانات تستقر. */
            var has = 0;
            try { for (var i = 0; i < (v || []).length; i++) { if (v[i] && ('totalPrice' in v[i])) { has++; break; } } } catch (eH) { }
            if (has && !st.pendingRedraw) {
              pf.priceGen = (pf.priceGen || 0) + 1;   /* ١٠٨٩: داتا وصلت وفيها أسعار */
              st.pendingRedraw = 1;
              setTimeout(function () { st.pendingRedraw = 0; redrawCards('data-landed'); }, 120);
            } else if (!has) {
              /* ١٠٨٣: داتا بلا أسعار — ما نرسمهاش كحالة نهائية. علّق الرسم، هات السعر، وبعدها ارسم مرة واحدة. */
              pf.seq++;
              holdGrid();
              setTimeout(function () { try { priceFetch('props'); } catch (ePF) { } }, 0);
            } else if (has) {
              pf.seq++; pf.mergedSeq = pf.seq;
            }
          }
        } catch (e) { }
        _p = v;
      }
    });
    if (_p !== undefined) window.__props = _p;
  } catch (e) { }

  function stripAll(force) {
    var out = { props: 0, stores: 0, guest: guest(), forced: !!force };
    if (!out.guest && !force) return out;
    try { if (window.__props) out.props += stripObj(window.__props) + redactObj(window.__props); } catch (e) { }
    try { if (Array.isArray(window.properties)) out.props += stripObj(window.properties) + redactObj(window.properties); } catch (e) { }
    for (var i = 0; i < STORE_KEYS.length; i++) { try { out.stores += scrubStore(STORE_KEYS[i]); } catch (e2) { } }
    if (out.props) { st.strips++; st.lastProps = out.props; }
    if (out.stores) { st.lastStores = out.stores; }
    if (out.props || out.stores) st.lastAt = Date.now();
    return out;
  }
  window.__priceStripGuest = stripAll;

  /* ==== ١٠٧٩: مسحة DOM — نفس دالة التنقيح، على اللي اترسم فعلاً ====
     الخروج كان بيسيب كروت مكتوب فيها السعر لأن الرسم ما وصلهاش.
     المسحة دي بتقرا اللي في الصفحة بعد الرسم وبتنقّحه بنفس redactMoney المستخدمة في الداتا،
     فمفيش مسار تاني بقواعد تانية — دالة واحدة، بيناديها التحميل البارد والخروج. */
  function sweepDom() {
    var n = 0;
    try {
      if (entitled()) return 0;
      var gate = window.PRICE_GATE_TEXT || 'السعر للعملاء المسجلين';
      /* ١١٠٤-أ: الهيرو ممنوع يشيل النص المحايد نهائي. ١١٠٣ كان بيدخله في البلاسهولدر،
         وأول ما الصفحة بتتحمّل بتظهر لحظات الهيدر لسه بيقول «تسجيل الدخول» والهيرو بيقول «جارٍ التحميل…»
         — الشكل ده بيقرأه أي حد كإنه زائر بياخد بلاسهولدر. الشبكة والكروت بس هي اللي بتاخد النص المحايد. */
      var pr = document.querySelectorAll('.hb-pr');
      for (var i = 0; i < pr.length; i++) {
        var el = pr[i], t = (el.textContent || '').trim();
        if (t && t !== gate && /[0-9\u0660-\u0669]/.test(t)) { el.textContent = gate; n++; }
      }
      var all = document.querySelectorAll('#propertiesGrid *');
      for (var j = 0; j < all.length; j++) {
        var e2 = all[j];
        if (e2.children && e2.children.length) continue;
        var txt = e2.textContent || '';
        if (txt.length < 4 || !/[0-9\u0660-\u0669]/.test(txt)) continue;
        var r = redactMoney(txt);
        if (r !== txt) { e2.textContent = r; n++; }
      }
    } catch (e) { }
    return n;
  }
  window.__priceSweepDom = sweepDom;

  /* المسار الواحد: نزع + رسم + مسحة. التحميل البارد والخروج بيستخدموا نفس الدالة. */
  function sanitize(why, force) {
    var r = stripAll(force);
    try { r.swept = sweepDom(); } catch (e) { }
    redrawCards(why);
    try { r.swept += sweepDom(); } catch (e2) { }
    if (r.swept) st.lastSwept = r.swept;
    st.lastSanitize = why;
    return r;
  }
  window.__priceSanitize = sanitize;

  /* ==== ١٠٨١: مسار الخروج في الهيدر ما بيوصلش لـ setState ====
     زرار «خروج» في الهيدر: لو فيه حساب عميل بينادي custLogout (المغلَّف اللي بينادي setState('no'))،
     لكن لو الجلسة جلسة ذهبي بس، بيمسح prem_tok وينادي syncAuth — و setState ما بيتناداش خالص.
     ومعنى كده إن AUTH.state يفضل 'ok'، وpriceVisible (اللي اتغيّر لـ AUTH.state==='ok') يفضل true،
     فالبوابة تفضل مفتوحة والكروت تفضل بأسعار بعد الخروج.
     الحل من غير ما نلمس bundle11: بعد الضغط، لو الحالة لسه ok ومفيش أي توكن، ننادي custLogout بنفسنا —
     هو المغلَّف، فهو اللي بينادي setState، فهو اللي بيشغّل النزع والمسحة. */
  try {
    document.addEventListener('click', function (ev) {
      try {
        var t = ev.target;
        var b = t && t.closest ? t.closest('#v3Login') : null;
        if (!b) return;
        if (String(b.textContent || '').trim() !== 'خروج') return;
        setTimeout(function () {
          try {
            var a = authState();
            if (a && a.state === 'ok' && !premTok() && !custTok() && typeof window.custLogout === 'function') {
              window.custLogout();
              st.headerLogoutForced = (st.headerLogoutForced || 0) + 1;
            }
          } catch (e1) { }
          try { if (!entitled()) sanitize('header-logout', true); } catch (e2) { }
        }, 60);
        setTimeout(function () { try { if (!entitled()) sanitize('header-logout-300', true); } catch (e3) { } }, 300);
      } catch (e) { }
    }, true);
  } catch (e) { }

  /* ==== ١٠٨١: رسالة الرفض لازم تظهر جوه الشيت ====
     مسار الرفض بينادي window.__authMsg1008، وده بيبعت توست بس. #v3CustMsg اللي جنب الزرار ما بيتكتبش.
     index.html بيحمّل بعد الملف ده، فبنلفّ الدالة وقت ما تتحط (setter) بدل ما نلفّها دلوقتي. */
  function inlineMsg(m) {
    try {
      var el = document.getElementById('v3CustMsg');
      if (!el) {
        var go = document.getElementById('v3CustGo');
        if (go && go.parentNode) {
          el = document.createElement('div');
          el.id = 'v3CustMsg';
          go.parentNode.insertBefore(el, go);
        }
      }
      if (!el) return 0;
      el.textContent = String(m || '');
      el.style.display = m ? 'block' : 'none';
      el.style.font = '900 12px/1.6 Cairo,sans-serif';
      el.style.textAlign = 'center';
      el.style.color = '#b91c1c';
      el.style.background = '#fee2e2';
      el.style.borderRadius = '10px';
      el.style.padding = '6px 10px';
      el.style.margin = '6px 0';
      return 1;
    } catch (e) { return 0; }
  }
  try {
    var _am = window.__authMsg1008;
    Object.defineProperty(window, '__authMsg1008', {
      configurable: true, enumerable: true,
      get: function () { return _am; },
      set: function (f) {
        if (typeof f !== 'function') { _am = f; return; }
        var w = function (m) {
          try { if (inlineMsg(m)) st.inlineMsgs = (st.inlineMsgs || 0) + 1; } catch (e) { }
          try { return f.apply(this, arguments); } catch (e2) { return undefined; }
        };
        w.__pgInline = 1;
        _am = w;
      }
    });
    if (typeof _am === 'function') { var _t = _am; _am = null; window.__authMsg1008 = _t; }
  } catch (e) { }

  /* بعد التحقق: العميل المسجل بيمسح الكاش المفلتر ويجيب من السحابة بالتوكن */
  window.__priceRefresh = function () {
    try {
      if (guest()) { stripAll(); return 'stripped'; }
      /* ١٠٧٨: ممنوع نمسح الكاش هنا — مسحه وهو داخل بيسيب الصفحة من غير داتا (رجعت لشاشة اختيار المدينة).
         الجلب بيكتب فوق الداتا المتنزوعة أصلاً لأنها مختلفة، فالمسح مش محتاجينه. */
      /* ١٠٧٩: لو الداتا أصلاً فيها أسعار، مفيش داعي لأي جلب أو إعادة تهيئة —
         إعادة التهيئة هي اللي بترجّع الصفحة لشاشة اختيار المدينة. */
      try {
        var have = 0, arr = window.__props || [];
        for (var i = 0; i < arr.length; i++) { if (arr[i] && ('totalPrice' in arr[i])) { have = 1; break; } }
        if (have) return 'already';
      } catch (e0) { }
      if (typeof window.__prem910Refresh === 'function') { window.__prem910Refresh(); return 'refetch'; }
      if (typeof window.__initCloudSync1204 === 'function') { window.__initCloudSync1204(); return 'init'; }
      if (typeof window.__retryProps1204 === 'function') { window.__retryProps1204(); return 'retry'; }
      return 'entitled';
    } catch (e) { return 'error'; }
  };

  /* تشخيص: الأرقام اللي بتتقاس */
  window.__priceGate = {
    on: guest, entitled: entitled, admin: adminDevice, strip: stripAll, state: st,
    sanitize: function (why) { return sanitize(why || 'manual', true); },
    forcedHeaderLogouts: function () { return st.headerLogoutForced || 0; },
    gridRedraws: function () { return st.gridRedraws || 0; },
    cacheDropped: function () { return st.cacheDropped || 0; },
    cacheHadPrice: function () { return st.cacheHadPrice || 0; },
    inlineMsgs: function () { return st.inlineMsgs || 0; },
    sweep: sweepDom,
    settleEligible: function () { return settleEligible(); },
    settle: function () { return { runs: st.settleRuns || 0, stop: st.settleStop || null, ms: st.settleMs || 0, blocked: st.settleBlocked || 0, timedOut: st.settleTimedOut || 0, okAt: st.okAt || 0, cleanAt: st.cleanAt || 0, okToCleanMs: (st.okAt && st.cleanAt) ? (st.cleanAt - st.okAt) : 0, ticksAfterOk: st.ticksAfterOk || 0, rbDone: st.rbDone || 0, rbGenDeclined: st.rbGenDeclined || 0, rbNoPrice: st.rbNoPrice || 0, rbNotEnt: st.rbNotEnt || 0, rbAlreadyClean: st.rbAlreadyClean || 0, heroPaints: st.heroPaints || 0, rbCapped: st.rbCapped || 0, sigNulls: st.sigNulls || 0 }; },
    pend: function () { return { paints: st.pendPaints || 0, firstAt: st.pendFirstAt || 0, lastAt: st.pendLastAt || 0, sentenceAt: st.pendSentenceAt || 0, clearedAt: st.pendClearedAt || 0, visibleAt: st.pendVisibleAt || 0, visibleFrames: st.pendVisibleFrames || 0, observer: !!_pendObs, state: (authState() || {}).state || null }; },
    prices: function () { return { inFlight: pf.inFlight, kind: pf.kind, last: pf.last, keys: pf.keys, merged: pf.merged, calls: pf.calls, authAtCall: pf.authAtCall || null, authNow: (authState() || {}).state || null, swept: st.lastSwept || 0, lastSanitize: st.lastSanitize || null, hasPremTok: !!premTok(), hasCustTok: !!custTok() }; },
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
      /* ١٠٨٦: رجعنا لسلوك ١٠٨٣ — البلوكات بس. نداء handleSearchFilter من هنا كان بيرسم
         الجريد وسط شغل التطبيق نفسه ويسيبه على ٢٢ من ٣٤. الجريد ليه دالة لوحده، بتتنادى في لحظتين بس. */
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
  /* ١٠٨٦: الجريد ليه دالة واحدة، وبتتنادى في لحظتين بس: بعد الدمج، وبعد ما الكاش المتنزوع يتشال. */
  function redrawGrid(why) {
    try {
      /* ١٠٨٩: البوابة لازم تكون مفتوحة، وبصمة الجريد لازم تتصفّر قبل النداء.
         __pgSig مفيهاش لا حالة الدخول ولا وصول السعر، فكان النداء بيرجع من app-core:2339
         من غير ما يرسم حاجة — والكروت تفضل مقفولة بعد ما البوابة تفتح. */
      if (!entitled()) return false;
      if (typeof window.handleSearchFilter !== 'function') return false;
      window.__pgSig = null;
      st.sigNulls = (st.sigNulls || 0) + 1;   /* ١١٠٤-ب: كل تصفير للبصمة بيتحسب */
      window.handleSearchFilter();
      st.gridRedraws = (st.gridRedraws || 0) + 1;
      st.lastGridWhy = why || '';
      return true;
    } catch (e) { return false; }
  }
  window.__priceGrid = redrawGrid;
  /* ١٠٨٩: الجريد محتاج رسم لو فيه كارت مقفول، أو لو ما اترسمش خالص والفلتر مفتوح والبيانات موجودة.
     الحالة التانية هي اللي كانت ممكن تسيب الجريد فاضي للأبد: مفيش كارت مقفول يعني مفيش سبب للرسم. */
  function hasDigit(t) {
    for (var i = 0; i < t.length; i++) { var c = t.charCodeAt(i); if ((c >= 48 && c <= 57) || (c >= 1632 && c <= 1641)) return true; }
    return false;
  }
  /* ١٠٩٩: الحكم على النص مش على السمة. المسحة بتغيّر نص الخلية وبتسيب data-pricebox-pv زي ما هو،
     فكارت مقنّع بيفضل شايل "1" والمقياس القديم كان بيعدّه سليم. */
  function gridNeedsRebuild() {
    try {
      var g = document.querySelectorAll('#propertiesGrid article[data-pid]');
      if (!g.length) {
        var q = (document.getElementById('searchInput') || {}).value || '';
        var sub = (document.getElementById('filterSubcat') || {}).value || '';
        var stt = (document.getElementById('filterStatus') || {}).value || '';
        return (!q && !sub && !stt && (window.__props || []).length > 0);
      }
      for (var i = 0; i < g.length; i++) {
        var cell = g[i].querySelector('[data-price-txt]');
        if (!cell) return true;                                  /* مفيش خانة سعر خالص */
        if (!hasDigit(cell.textContent || '')) return true;       /* مقنّعة أو فاضية */
      }
      return false;
    } catch (e) { return false; }
  }
  window.__priceGridNeeds = gridNeedsRebuild;

  /* ١٠٨٩: كام كارت في الجريد لسه مقفول؟ (الكارت المقفول بيطلع data-pricebox-pv="0") */
  function gridGatedCount() {
    try {
      var g = document.querySelectorAll('#propertiesGrid article[data-pid]');
      var n = 0;
      for (var i = 0; i < g.length; i++) { if (g[i].querySelector('[data-pricebox-pv="0"]')) n++; }
      return n;
    } catch (e) { return 0; }
  }
  window.__priceGridGated = gridGatedCount;

  /* ١٠٨٩: الجريد يعيد الرسم لما (١) البوابة مفتوحة، (٢) الأسعار بقت في الذاكرة، (٣) فيه كارت مقفول.
     مرة واحدة لكل دفعة أسعار — مش مؤقت بيلف. */
  var _gridGen = '';
  function rebuildGridIfGated(why) {
    try {
      /* ١١٠٣-ج: عدّادات بس، مفيش تغيير سلوك. عايزين نعرف التشغيلين اللي okToCleanMs فيهم
         ٣٧٤٧ و٤٤٥٥ مللي: هل الحارس (rebuild واحد لكل دفعة أسعار) رفض المحاولات، ولا rebuild
         حصل والرسم نفسه اتأخر. */
      /* ١١٠٤-ب: سقف صريح على عدد مرات الرسم لكل تحميل. الحارس (_gridGen) بيمنع التكرار لنفس دفعة
         الأسعار، فالسقف ده شبكة أمان مش الميكانيزم — والعدّاد rbCapped بيقول لو اتلمس. */
      if ((st.rbDone || 0) >= 8) { st.rbCapped = (st.rbCapped || 0) + 1; return false; }
      if (!entitled()) { st.rbNotEnt = (st.rbNotEnt || 0) + 1; return false; }
      var arr = window.__props || [], priced = false;
      for (var i = 0; i < arr.length; i++) { if (arr[i] && ('totalPrice' in arr[i])) { priced = true; break; } }
      if (!priced) { st.rbNoPrice = (st.rbNoPrice || 0) + 1; return false; }
      if (!gridNeedsRebuild()) { st.rbAlreadyClean = (st.rbAlreadyClean || 0) + 1; return false; }
      var gen = (pf.priceGen || 0) + '|' + (window.__pgToken || 0);
      if (_gridGen === gen) { st.rbGenDeclined = (st.rbGenDeclined || 0) + 1; return false; }
      _gridGen = gen;
      var ok = redrawGrid(why);
      if (ok) { st.rbDone = (st.rbDone || 0) + 1; st.rbLastAt = Date.now(); }
      return ok;
    } catch (e) { return false; }
  }
  window.__priceGridRebuild = rebuildGridIfGated;

  /* ١٠٩٩: المحاولة الواحدة مش كفاية. النداء القديم كان بيضرب مرة واحدة عند pass وبعدها مفيش حاجة
     بتحاول تاني، فلو الأسعار ما كانتش وصلت ساعتها الجريد يفضل مقنّع للأبد (اتقاس: ١٤٣ ثانية).
     هنا حلقة محدودة: كل ٤٠٠ مللي، بتقف أول ما الجريد يبقى سليم، وبحد أقصى ٥٠ محاولة (٢٠ ثانية).

     ١١٠٠: شرطين توقّف بس — الجريد نضيف، أو الـ٢٠ ثانية خلصت. مفيش تالت.
     النسخة اللي قبلها كانت بتقف لما __authState يبقى 'no'، والحالة دي الصفحة نفسها بتوصلها في البوت
     (verify بينزل 'no' عند أي فشل نداء أو مفيش اعتماد)، فالحلقة كانت بتخرج في أول تكة من تحميل مشترك حقيقي.
     حماية الزائر بقت من الاعتماد مش من الحالة: الصفحة دي كان فيها prem_tok أو سجل عميل وقت التحميل؟
     لو أيوه الحلقة بتشتغل ٢٠ ثانية مهما حصل بعدها. لو لأ (زائر) الحلقة ما بتبدأش خالص. */
  var _settleTimer = null, _settleLeft = 0, _settleRuns = 0, _settleT0 = 0;
  var _bootCred = false;
  try { _bootCred = !!(premTok() || custTok() || localStorage.getItem('sohag_cust')); } catch (eB0) { }
  var _settleEligible = _bootCred;
  function settleEligible() {
    if (_settleEligible) return true;
    try { if (premTok() || custTok()) { _settleEligible = true; return true; } } catch (eE1) { }
    try { var a = authState(); if (a && a.state === 'ok') { _settleEligible = true; return true; } } catch (eE2) { }
    return false;
  }
  function armGridSettle(why) {
    try {
      if (_settleTimer) return false;
      if (!settleEligible()) { st.settleBlocked = (st.settleBlocked || 0) + 1; return false; }
      _settleLeft = 50; _settleRuns++; _settleT0 = Date.now();
      st.settleRuns = _settleRuns;
      st.settleStop = null; st.settleMs = 0;
      _settleTimer = setInterval(function () {
        try {
          _settleLeft--;
          if (st.okAt && !st.cleanAt) st.ticksAfterOk = (st.ticksAfterOk || 0) + 1;
          try { syncPendingUI(); } catch (ePP) { }
          try { repaintHero(); } catch (ePH) { }
          rebuildGridIfGated('settle-' + (why || ''));
          if (!gridNeedsRebuild()) {                       /* ١) نضيف */
            try { if (entitled() && st.okAt && !st.cleanAt) st.cleanAt = Date.now(); } catch (eCC) { }
            clearInterval(_settleTimer); _settleTimer = null;
            st.settleStop = 'clean'; st.settleMs = Date.now() - _settleT0; return;
          }
          if (_settleLeft <= 0) {                          /* ٢) الـ٢٠ ثانية خلصت */
            clearInterval(_settleTimer); _settleTimer = null;
            st.settleStop = 'timeout'; st.settleMs = Date.now() - _settleT0;
            st.settleTimedOut = (st.settleTimedOut || 0) + 1;
          }
        } catch (e) { }
      }, 400);
      return true;
    } catch (e) { return false; }
  }
  window.__priceGridSettle = armGridSettle;
  window.__priceGridSettleEligible = settleEligible;

  /* ==== ١١٠١: «pending» مش «لا» ====
     أثناء انتظار التحقق الكارت بيقول للعميل «سجّل» — جملة مش صحيحة إلا لما الحالة تبقى 'no' فعلاً.
     العميل اللي بيدفع بيتقاله يسجّل وهو مسجّل. هنا بنستبدل نص البوابة بعنصر تحميل محايد أثناء 'pending'
     فقط، وما بنلمسش حاجة في 'ok' ولا في 'no'. مفيش رقم ولا سعر ولا أي حاجة تتكشف: نص ثابت واحد.
     الرسم بيحصل على نفس تكات الحلقة (٤٠٠ مللي) لأن الكروت بتترسم على دفعات. */
  var PEND_TXT = '\u062c\u0627\u0631\u064d \u0627\u0644\u062a\u062d\u0645\u064a\u0644\u2026';
  function paintPending() {
    try {
      var a = authState();
      if (!a || a.state !== 'pending') return 0;
      /* ١١٠٣-أ: الصفحة اللي ملهاش اعتماد عند التحميل زائر، مش «بتحمّل». الجملة المحايدة
         كانت بتأخّر «سجّل» على مسار التحويل الرئيسي ثانيتين — اتقاس: paints 80 على زائر.
         نفس قرار الأهلية بتاع الحلقة، مرة واحدة، مش قراءة حالة متجددة. */
      if (!settleEligible()) return 0;
      var n = 0, i, t;
      var boxes = document.querySelectorAll('#propertiesGrid [data-pricebox]');
      for (i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        if (b.querySelector('[data-price-txt]')) continue;      /* عنده سعر مرسوم خلاص — ما يتلمسش */
        var host = b.querySelector('[data-gate]');
        if (!host) continue;
        if (host.getAttribute('data-pgwait') === '1') continue;
        t = (host.textContent || '');
        if (!st.pendSentenceAt && (t.indexOf('\u0627\u0644\u0633\u0639\u0631 \u0644\u0644\u0639\u0645\u0644\u0627\u0621') !== -1 || t.indexOf('\u0645\u062a\u0627\u062d \u0644\u0644\u0623\u0639\u0636\u0627\u0621') !== -1)) st.pendSentenceAt = Date.now();
        host.setAttribute('data-pgwait', '1');
        host.innerHTML = '<span style="display:flex;align-items:center;gap:6px;font:900 13px/20px Cairo,sans-serif;color:#B9C4D4">' + PEND_TXT + '</span>';
        n++;
      }
      var pr = document.querySelectorAll('.hb-pr');
      for (i = 0; i < pr.length; i++) {
        var el = pr[i];
        t = (el.textContent || '').trim();
        if (!t) continue;
        if (t.indexOf('\u0627\u0644\u0633\u0639\u0631 \u0644\u0644\u0639\u0645\u0644\u0627\u0621') === -1 && t.indexOf('\u0645\u062a\u0627\u062d \u0644\u0644\u0623\u0639\u0636\u0627\u0621') === -1) continue;
        if (el.getAttribute('data-pgwait') === '1') continue;
        if (!st.pendSentenceAt) st.pendSentenceAt = Date.now();
        el.setAttribute('data-pgwait', '1');
        el.textContent = PEND_TXT;
        n++;
      }
      if (n) { st.pendPaints = (st.pendPaints || 0) + n; st.pendFirstAt = st.pendFirstAt || Date.now(); st.pendLastAt = Date.now(); }
      return n;
    } catch (e) { return 0; }
  }
  /* الحالة خرجت من 'pending': نشيل علامتنا. الـ.hb-pr اللي فضل على النص المحايد وغير مستحق
     يترجّع لجملة البوابة — النص المحايد لغز تاني مش أصدق من الجملة. */
  function clearPending() {
    try {
      var els = document.querySelectorAll('[data-pgwait="1"]'), n = 0;
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        el.removeAttribute('data-pgwait');
        if (el.classList && (el.classList.contains('hb-pr') || el.classList.contains('hs-price')) && !entitled()) {
          el.textContent = (window.PRICE_GATE_TEXT || '\u0627\u0644\u0633\u0639\u0631 \u0644\u0644\u0639\u0645\u0644\u0627\u0621 \u0627\u0644\u0645\u0633\u062c\u0644\u064a\u0646');
        }
        n++;
      }
      if (n) st.pendClearedAt = Date.now();
      return n;
    } catch (e) { return 0; }
  }
  window.__pgPaintPending = paintPending;
  window.__pgClearPending = clearPending;
  /* ١١٠٤-أ: التبديل بيتنادى من مكان حدوثه. ١١٠٣ كان بينده من pass() بس، وpass بتخلص عند ٩ ثواني،
     فصفحة كان معاها توكن وقت التحميل وبعدين الجلسة بقت 'no' بعد ٩ ثواني كانت تسيب النص المحايد
     مكانه للأبد. الهوك بينده على كل تغيّر حالة، والحلقة كل ٤٠٠ مللي. */
  function syncPendingUI() {
    try {
      var a = authState();
      if (a && a.state === 'pending') return paintPending();
      return clearPending();
    } catch (e) { return 0; }
  }
  window.__pgSyncPending = syncPendingUI;

  /* ١١٠٣-ب: جملة السلايدر بعد ما البوابة تفتح. الهيرو بيترسم في bundle11 عند البوت (وقت pending)
     وبعدها مفيش حاجة بتعيد رسمه لما الحالة تبقى ok — اتقاس على اللايف: فضل مقفول دقيقة
     والشبكة تحته مسعّرة. buildHero مش متاح على window، فبنكتب النص من نفس المصدر اللي بيكتب منه
     (الأسعار في __props، والسلايد بيحمل data-id على زراره) وبنفس صيغة bundle11 بالحرف. */
  function heroPriceText(it) {
    var v = it.totalPrice || it.price || it.unitTotal || 0;
    var n = Number(v);
    if (!n) return '\u062d\u0633\u0628 \u0627\u0644\u0625\u0639\u0644\u0627\u0646';
    try { return n.toLocaleString('ar-EG') + ' \u062c.\u0645'; } catch (e) { return n + ' \u062c.\u0645'; }
  }
  function repaintHero() {
    try {
      if (!entitled()) return 0;
      var arr = window.__props;
      if (!arr || !arr.length) { try { arr = window.properties; } catch (e1) { arr = null; } }
      if (!arr || !arr.length) return 0;
      var byId = {}, i;
      for (i = 0; i < arr.length; i++) { if (arr[i] && arr[i].id) byId[String(arr[i].id)] = arr[i]; }
      var slides = document.querySelectorAll('#v3hero .hero-slide'), n = 0;
      for (i = 0; i < slides.length; i++) {
        var btn = slides[i].querySelector('.hs-cta[data-id]');
        var cell = slides[i].querySelector('.hs-price');
        if (!btn || !cell) continue;
        var t = (cell.textContent || '').trim();
        if (t && t.indexOf('\u0644\u0644\u0639\u0645\u0644\u0627\u0621') === -1 && t.indexOf('\u0644\u0644\u0623\u0639\u0636\u0627\u0621') === -1) continue;
        var it = byId[String(btn.getAttribute('data-id'))];
        if (!it) continue;
        cell.removeAttribute('data-pgwait');
        cell.textContent = heroPriceText(it);
        n++;
      }
      if (n) { st.heroPaints = (st.heroPaints || 0) + n; st.heroLastAt = Date.now(); }
      return n;
    } catch (e) { return 0; }
  }
  window.__pgRepaintHero = repaintHero;

  /* ١١٠٢: التكة كل ٤٠٠ مللي مش كفاية. الكارت بيتولد بالجملة ويفضل عليها لحد التكة الجاية،
     يعني المستخدم ممكن يشوف «سجّل» لجزء من الثانية. مراقب على الجريد بيستبدلها في نفس التاسك
     اللي الكارت اتولد فيه — قبل ما البراوز يرسم الفريم، فالجملة ما توصلش للشاشة أصلاً.
     وبنقيس اللي اتشاف فعلاً: في كل فريم بنسأل هل فيه خلية عليها الجملة والحالة لسه pending. */
  var _pendObs = null;
  function startPendWatch() {
    try {
      if (_pendObs) return true;
      if (typeof MutationObserver !== 'function') return false;
      var grid = document.getElementById('propertiesGrid');
      if (!grid) return false;
      _pendObs = new MutationObserver(function () {
        try { if ((authState() || {}).state === 'pending') paintPending(); } catch (e) { }
      });
      _pendObs.observe(grid, { childList: true, subtree: true });
      return true;
    } catch (e) { return false; }
  }
  window.__pgPendWatch = startPendWatch;
  (function frameProbe() {
    try {
      var _pa = (authState() || {}).state;
      /* ١١٠٤-ج: المسبار بيعيش قد ما الحالة pending بس. كان ٩٠ ثانية على كل تحميل، زائر داخل،
         بيدور querySelectorAll على الجريد وquery جوه كل كارت كل فريم — بطارية وسلاسة على غير لزوم. */
      if (_pa !== 'pending') { st.pendProbeStop = 1; return; }
      if (_pa === 'pending') {
        var g = document.querySelectorAll('#propertiesGrid article[data-pid]');
        for (var i = 0; i < g.length; i++) {
          if (g[i].querySelector('[data-price-txt]')) continue;
          var host = g[i].querySelector('[data-gate]');
          if (!host) continue;
          var t = host.textContent || '';
          if (t.indexOf('\u0627\u0644\u0633\u0639\u0631 \u0644\u0644\u0639\u0645\u0644\u0627\u0621') !== -1 || t.indexOf('\u0645\u062a\u0627\u062d \u0644\u0644\u0623\u0639\u0636\u0627\u0621') !== -1) {
            if (!st.pendVisibleAt) st.pendVisibleAt = Date.now();
            st.pendVisibleFrames = (st.pendVisibleFrames || 0) + 1;
            break;
          }
        }
      }
    } catch (e) { }
    if (!st.pendProbeStop) requestAnimationFrame(frameProbe);
  })();
  setTimeout(function () { st.pendProbeStop = 1; }, 90000);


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
          st.lastOkAt = Date.now(); st.okAt = Date.now(); st.cleanAt = 0;
          /* الجلسة بقت صالحة: هات الأسعار تاني (الكاش كان متنزوع للزائر) وبعدها ارسم.
             النزع كان بيشيل الأسعار من الداتا، فإعادة الرسم لوحدها بترسم خانة فاضية. */
          /* ١٠٨٣: ممنوع __priceRefresh هنا — إعادة الجلب بترجّع داتا متنزوعة وتمسح الدمج.
             الأسعار بقت بتيجي من prices_for على الداتا اللي في الذاكرة، فمش محتاجين جلب. */
          try { priceFetch('auth-ok'); } catch (ePF0) { }
          /* ١٠٧٩: ارسم فورًا وعلى التيك اللي بعده، وبعدها كذا محاولة قصيرة —
             الرسم عند التطبيق مؤجّل، فنداء واحد مش كفاية. */
          redrawCards('auth-ok-now');
          setTimeout(function () { redrawCards('auth-ok-tick'); }, 0);
          [300, 900, 2000, 3500].forEach(function (ms) {
            setTimeout(function () { if (gateOpenButCardsGated()) redrawCards('auth-ok-' + ms); }, ms);
          });
          /* ١٠٨٩: نفس اللحظة للجريد — بيمتنع لوحده لو الأسعار لسه ما وصلتش */
          try { rebuildGridIfGated('auth-ok'); } catch (eGG) { }
          /* ١٠٩٩: ولو ما اتعملش، حلقة محدودة تفضل تحاول لحد ما الأسعار توصل */
          try { armGridSettle('auth-ok'); } catch (eGS) { }
          /* ١١٠٣-ب: السلايدر مش جوه الشبكة — الهوك بيعيد رسمه هنا، والحلقة بتحاول تاني لحد ما الأسعار توصل */
          try { repaintHero(); } catch (ePH0) { }
          try { syncPendingUI(); } catch (eSP0) { }
        }
        else if (a && a.state && a.state !== 'pending') {
          /* ١٠٧٩: الخروج بيمشي على نفس مسار التحميل البارد بالظبط — sanitize(force).
             force لأن ساعة الخروج مفيش جلسة نحميها، فما ينفعش أي شرط (جهاز إدارة مثلاً) يوقف النزع. */
          sanitize('logout', true);
          try { syncPendingUI(); } catch (eSP1) { }   /* ١١٠٤-أ: النص المحايد يترجع لجملة البوابة في نفس اللحظة */
          setTimeout(function () { sanitize('logout-tick', true); }, 0);
          setTimeout(function () { sanitize('logout-60', true); }, 60);
          setTimeout(function () { sanitize('logout-250', true); }, 250);
        }
      } catch (e2) { }
    };
  } catch (e) { }

  /* ==== ١٠٨٤: كاش متنزوع على جهاز صاحب حق ====
     app-core بيبدأ من localStorage.abuelhamd_properties. لو الجهاز ده شاف مسحة زائر قبل كده،
     الكاش بقى بلا أسعار، والجريد بيرسم منه في أول رسم — وبيفضل مقفول لأن مفيش حاجة بتعيد رسمه.
     العميل المسجل بيخلص من المشكلة دي بالصدفة: postLoginReload1020 بيمسح الكاش قبل الريلود.
     هنا بنعمل نفس الحاجة للحالة اللي محتاجاها: صاحب حق + كاش بلا أسعار = الكاش يتشال،
     والجريد يستنى السحابة بدل ما يرسم نسخة مقفولة.
     الملف ده بيتحمّل قبل app-core، فالتوقيت صح. */
  (function dropFilteredCache() {
    try {
      /* ١٠٨٥: القرار من التوكن نفسه، مش من الحالة. وقت التحميل الحالة لسه pending،
         فـ entitled() بترجّع false وده اللي خلّى الشرط ما ينفّذش في ١٠٨٤. */
      var hasTok = false;
      try { hasTok = !!premTok(); } catch (e0) { }
      if (!hasTok) { try { hasTok = !!localStorage.getItem('sohag_cust'); } catch (e1) { } }
      if (!hasTok) return;
      var raw = localStorage.getItem('abuelhamd_properties');
      if (!raw || raw.length < 10) return;
      /* ١٠٨٩: كاش فيه أسعار = الحالة اللي كانت بتفضل مقفولة، لأن الفرع ده كان بيرجع هنا
         وخلاص. الكاش نفسه ما يتلمسش، بس الجريد بيعيد الرسم بعد ما البوابة تفتح —
         محاولة واحدة، ونفس حارس rebuildGridIfGated بيمنع أي تكرار. */
      if (hasPriceText(raw)) {
        st.cacheHadPrice = 1;
        setTimeout(function () { try { rebuildGridIfGated('cache-has-price'); } catch (eGP) { } }, 900);
        return;
      }
      var v = JSON.parse(raw);
      if (!v || !v.length) return;
      localStorage.removeItem('abuelhamd_properties');
      st.cacheDropped = (st.cacheDropped || 0) + 1;
      /* لحظة واحدة، بعد ما app-core يحمّل ويجيب: شبكة أمان لو الجريد فضل على حاله */
      setTimeout(function () { try { redrawGrid('cache-drop'); } catch (eG2) { } }, 900);
    } catch (e) { }
  })();

  function pass() {
    try {
      var a = authState();
      if (a && a.state === 'pending') { if (!st.pendingSince) st.pendingSince = Date.now(); }
      else { st.pendingSince = 0; }
    } catch (eP) { }
    try { if (!entitled()) sanitize('pass', false); else stripAll(); } catch (e) { }
    /* ١١٠١: نص البوابة يتبع الحالة — 'pending' تحميل، 'no' تسجيل، 'ok' سعر */
    try { startPendWatch(); } catch (ePW) { }
    try { if ((authState() || {}).state === 'pending') paintPending(); else clearPending(); } catch (ePD) { }
    try { if (entitled() && st.okAt && !st.cleanAt && !gridNeedsRebuild()) st.cleanAt = Date.now(); } catch (eCL) { }
    try { repaintHero(); } catch (ePH1) { }
    /* ١٠٨٩: الجريد يعيد الرسم لما البوابة تفتح والأسعار تكون وصلت — بيمتنع لوحده بعد كده */
    try { rebuildGridIfGated('pass'); } catch (ePG) { }
    try { armGridSettle('pass'); } catch (ePS) { }   /* ١١٠٠: الأهلية جوّه الحلقة — مش شرط على الحالة هنا */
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
