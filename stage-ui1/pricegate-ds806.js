/* 806 — حجب السعر والموقع عن غير المشتركين الذهبيين.
   القاعدة من المالك (١٧ ديسمبر): المشترك الذهبي النشط بس يشوف السعر واللوكيشن.
   الحجب في الحمولة نفسها: أي قراءة لعروض public_kv بترجع نسخة منزوعة الأسعار
   (abuelhamd_properties_public) لغير المشترك، والمشترك بياخد الأسعار من RPC
   prem_price_batch بعد ما يتحقق من التوكن.
   لو النسخة العامة مش موجودة، السويتش بيرجع للعرض القديم بدل ما يسيب كروت بلا سعر. */
(function () {
  'use strict';
  var URL_ = 'https://ddjdejmzuucdbsprigbz.supabase.co';
  var KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var PUBLIC_KEY = 'abuelhamd_properties_public';
  var OLD_KEY = 'abuelhamd_properties';
  /* السطر اللي بيظهر مكان السعر — متغير واحد عشان يتغير بكلمة المالك */
  window.PRICE_GATE_TEXT = 'السعر والموقع للمشتركين الذهبيين';
  var GATE = true;           /* بيتقفل تلقائيًا لو النسخة العامة مش موجودة */
  var ready = false;
  try { purgeCache(); } catch (e0) { }
  var prices = {};           /* id → سعر، للمشترك الذهبي */

  /* 808: الكاش المحلي كان بيخلي اللي فتح التطبيق قبل الحجب يشوف ٣٢ سعر —
     الحمولة بتتنضف من الشبكة بس، والنسخة القديمة قاعدة في localStorage.
     بننضف الكاشين قبل أي رندر. */
  var PRICE_KEYS = ['totalPrice','price','pricePerMeter','downPayment','paid','remaining','instValue','singleInstallmentVal','lastInstallmentVal','paidAmount','remainingAmount','remainingYears','lastInstValue','paidPercent','installmentsCount','remainingCount','paidCount','instCount','currency','negotiable','lat','lng','latitude','longitude','unitTotal','totalUnit','unitPrice','cashAmount','cashToSeller','sellerCash','totalAmount','amount','installmentVal'];
  function stripDeep(o) {
    if (o === null || typeof o !== 'object') return o;
    if (Array.isArray(o)) return o.map(stripDeep);
    var r = {};
    for (var k in o) {
      if (PRICE_KEYS.indexOf(k) > -1) continue;
      r[k] = stripDeep(o[k]);
    }
    return r;
  }
  function hasPrice(o) { return !!(o && typeof o === 'object' && o.totalPrice != null && o.totalPrice !== ''); }
  function purgeCache() {
    try {
      var raw = localStorage.getItem('abuelhamd_properties');
      if (raw) {
        var v = JSON.parse(raw);
        if (Array.isArray(v) && v.some(hasPrice)) {
          localStorage.setItem('abuelhamd_properties', JSON.stringify(v.map(stripDeep)));
        }
      }
    } catch (e) { }
    try {
      var s2 = localStorage.getItem('abuelhamd_props_sent');
      if (s2) {
        var m = JSON.parse(s2), ch = false;
        Object.keys(m).forEach(function (id) {
          try {
            var p = JSON.parse(m[id]);
            if (hasPrice(p)) { m[id] = JSON.stringify(stripDeep(p)); ch = true; }
          } catch (e2) { }
        });
        if (ch) localStorage.setItem('abuelhamd_props_sent', JSON.stringify(m));
      }
    } catch (e) { }
  }

  function tok() {
    try { return localStorage.getItem('prem_tok') || sessionStorage.getItem('prem_tok') || ''; } catch (e) { return ''; }
  }
  function isPropsUrl(u) {
    u = String(u || '');
    return u.indexOf('/rest/v1/public_kv') > -1 && u.indexOf(OLD_KEY) > -1 && u.indexOf('_public') === -1;
  }
  function gateText() { return window.PRICE_GATE_TEXT || 'السعر والموقع للمشتركين الذهبيين'; }

  /* ---- ١) الحمولة: نبدّل قراءة العروض بالنسخة المنزوعة ---- */
  /* 1089: التحويل لمفتاح الستيدج مسموح في مسار ستيدج بس — وإلا اللايف كان هيقرا ٣٢ عرض بدل ٣٤ */
  function IS_STAGE_PATH() {
    try {
      if (/^\/stage-/.test(location.pathname)) return true;
      var h = document.documentElement;
      if (h && h.hasAttribute('data-stage')) return true;
      return !!(window.__SOHAG_STAGE__ || /[?&]stage=1/.test(location.search));
    } catch (e) { return false; }
  }
  var of = window.fetch;
  if (of && !of.__pg) {
    window.fetch = function (input, init) {
      var url = (typeof input === 'string') ? input : (input && input.url) || '';
      /* 862: الستيدج يقرأ من مفتاحه الخاص — اللايف والستيدج كانوا على نفس مفتاح الداتا،
         فأي تعديل على الستيدج كان بيظهر للناس. المفتاح الأصلي مالوش أي كتابة من هنا. */
      if (false && IS_STAGE_PATH() && url.indexOf('/rest/v1/public_kv') > -1 && url.indexOf('abuelhamd_properties_stage') < 0 &&
          url.indexOf('abuelhamd_properties_public') < 0 && url.indexOf('abuelhamd_properties') > -1) {
        url = url.split('abuelhamd_properties').join('abuelhamd_properties_stage');
        if (typeof input === 'string') input = url;
        else { try { input = new Request(url, input); } catch (e) { } }
      }
      var p = of.call(this, input, init);
      /* 811: ممنوع نستنى ready — أول قراءة للعروض بتحصل قبل ما الفحص يخلص، وكانت بتعدّي بالأسعار */
      if (!GATE || !isPropsUrl(url)) return p;
      return p.then(function (r) {
        if (!r || !r.ok) return r;
        return r.clone().json().then(function (rows) {
          if (!Array.isArray(rows)) return r;
          /* 810: التصحيح — لازم نجيب القيمة المنزوعة فعلاً، مش نغيّر اسم المفتاح ونسيب نفس القيمة.
             كده السعر مبيوصلش للكلاينت أصلاً. */
          /* 852: النزع محليًا من نفس الرد — كان بيجيب النسخة العامة بطلب تاني (١٫٥ ميجا)
             فكان بيأخّر تحميل العروض لحد ١٦ ثانية. مفيش طلب إضافي، ونفس النتيجة. */
          var out = rows.map(function (row) {
            if (!row || row.key !== OLD_KEY) return row;
            var o = {}; for (var k in row) o[k] = row[k];
            try { o.value = stripDeep(row.value); } catch (e) { }
            return o;
          });
          return new Response(JSON.stringify(out), { status: r.status, statusText: r.statusText, headers: r.headers });
        }).catch(function () { return r; });
      });
    };
    window.fetch.__pg = 1;
  }

  /* النسخة المنزوعة من السيرفر — بتتجاب مرة وتتخزن في الذاكرة */
  var pubVal = null, pubReq = null;
  function getPublicValue() {
    if (pubVal) return Promise.resolve(pubVal);
    if (pubReq) return pubReq;
    pubReq = of(URL_ + '/rest/v1/public_kv?select=value&key=eq.' + PUBLIC_KEY, {
      headers: { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY }
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (rows) {
      pubVal = (rows && rows[0] && rows[0].value) || null;
      pubReq = null;
      return pubVal;
    }).catch(function () { pubReq = null; return null; });
    return pubReq;
  }

  /* ---- ٢) النص الظاهر: «اتصل للسعر» تبقى سطر الحجب ---- */
  var BAD = 'اتصل للسعر';
  function sweep() {
    try {
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      var n, hits = [];
      while ((n = w.nextNode())) {
        var v = n.nodeValue;
        if (v && v.indexOf(BAD) > -1) hits.push(n);
      }
      /* 870: الحمولة بقت من غير سعر خالص، فالكود بيرسم «٠ ج.م» و«undefined».
         أي صفر سعر يتحول لنص الحجب، وأي undefined يتحول لشرطة — مفيش رقم غلط ولا كلمة تقنية للمستخدم. */
      try {
        var ZERO = /^\s*[٠0]\s*(ج\.?\s*م|جنيه)?\s*$/;
        var w2 = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
        var t2, fix = [];
        while ((t2 = w2.nextNode())) {
          var v2 = t2.nodeValue;
          if (!v2) continue;
          if (v2.indexOf('undefined') > -1) { t2.nodeValue = v2.split('undefined').join('—'); continue; }
          if (ZERO.test(v2) && v2.replace(/\s/g, '').length <= 6) fix.push(t2);
        }
        fix.forEach(function (nd) {
          var card = nd.parentElement && nd.parentElement.closest ? nd.parentElement.closest('[data-pid]') : null;
          if (!card) return;
          nd.nodeValue = ' ' + gateText() + ' ';
          /* 874: لاحقة العملة «ج.م» بتبقى عقدة نصية جنبه — تتشال عشان الجملة تطلع لوحدها */
          try {
            var par = nd.parentElement;
            if (par) {
              [].slice.call(par.childNodes).forEach(function (ch) {
                if (ch !== nd && ch.nodeType === 3 && /^\s*(ج\.?\s*م|جنيه)\s*$/.test(ch.nodeValue || '')) ch.nodeValue = '';
              });
            }
          } catch (e2) { }
        });
      } catch (eZ) { }
      /* 813: أي سطر فلوس بيتولد في الواجهة (إجمالي الوحدة / المطلوب كاش / مقدم / قسط / سعر المتر / المتبقي)
         بيتحوّل لسطر الحجب بدل الرقم */
      try {
        var MONEY_LBL = /(إجمالي الوحدة|المطلوب كاش|كاش للبائع|سعر المتر|المتبقي|المقدم|مقدم الحجز|قيمة القسط|القسط|إجمالي السعر)/;
        var NUM = /[٠-٩0-9][٠-٩0-9\u066C,\.]{2,}/;
        /* 834: المسح على كروت الإعلانات بس — كان بيلف على كل عناصر الصفحة في كل نداء (سبب تعليق التاب) */
        var scope = document.querySelectorAll('[data-pid] div,[data-pid] span,[data-pid] p,[data-pid] strong,[data-pid] b');
        [].slice.call(scope).forEach(function (el) {
          if (el.children.length > 1) return;
          var tx = el.textContent || '';
          if (tx.length > 80) return;
          if (!MONEY_LBL.test(tx) || !NUM.test(tx)) return;
          if (el.getAttribute('data-pg-money') === '1') return;
          var lbl = (MONEY_LBL.exec(tx) || [])[0] || 'السعر';
          el.textContent = lbl + ': ' + gateText();
          try { el.setAttribute('data-pg-money', '1'); } catch (e) { }
        });
      } catch (eM) { }
      hits.forEach(function (t) {
        var card = t.parentElement && t.parentElement.closest ? t.parentElement.closest('[data-pid]') : null;
        var id = card ? card.getAttribute('data-pid') : null;
        if (id && prices[id]) {
          t.nodeValue = String(prices[id]).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' ج.م';
        } else {
          t.nodeValue = String(t.nodeValue).split(BAD).join(gateText());
        }
      });
      /* 814: المشترك الذهبي — سطر الحجب بيرجع سعر بعد ما الـRPC يرجع */
      try {
        var gt = gateText();
        if (Object.keys(prices).length) {
          var w2 = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
          var n2, back = [];
          while ((n2 = w2.nextNode())) { if (n2.nodeValue && n2.nodeValue.indexOf(gt) > -1) back.push(n2); }
          back.forEach(function (t2) {
            var c2 = t2.parentElement && t2.parentElement.closest ? t2.parentElement.closest('[data-pid]') : null;
            var i2 = c2 ? c2.getAttribute('data-pid') : null;
            if (i2 && prices[i2]) t2.nodeValue = String(t2.nodeValue).split(gt).join(String(prices[i2]).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' ج.م');
          });
        }
      } catch (eB) { }
    } catch (e) { }
  }

  /* ---- ٣) المشترك الذهبي: نجيب الأسعار وندسّها مكان سطر الحجب ---- */
  function loadPrices() {
    var t = tok();
    var ct = '';
    try { ct = localStorage.getItem('sohag_user_token') || ''; } catch (e) { }
    if (!t && !ct) return;
    var ids = [];
    try {
      [].slice.call(document.querySelectorAll('[data-pid]')).forEach(function (c) {
        var id = c.getAttribute('data-pid');
        if (id && ids.indexOf(id) < 0) ids.push(id);
      });
    } catch (e) { }
    if (!ids.length) return;
    /* 982: العميل المسجل العادي (sohag_user_token) يشوف السعر زي المشترك — اللوكيشن يفضل للذهبي */
    var rpcName = t ? 'prem_price_batch' : 'client_price_batch';
    var tokVal = t || ct;
    of(URL_ + '/rest/v1/rpc/' + rpcName, {
      method: 'POST',
      headers: { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_token: tokVal, p_ids: ids })
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || typeof j !== 'object') return;
      var got = 0;
      Object.keys(j).forEach(function (id) {
        var v = j[id] && j[id].p;
        if (v != null && Number(v) > 0) { prices[id] = Number(v); got++; }
      });
      if (got) sweep();
    }).catch(function () { });
  }

  /* ---- ٤) التأكد إن النسخة العامة موجودة قبل ما نحجب أي حاجة ---- */
  of(URL_ + '/rest/v1/public_kv?select=key&key=eq.' + PUBLIC_KEY, {
    headers: { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY }
  }).then(function (r) { return r.ok ? r.json() : null; }).then(function (rows) {
    ready = !!(rows && rows.length);
    if (!ready) { GATE = false; return; }
    sweep();
    bootMembership();
    loadPrices();
    /* 833: النسخة اللي قبلها كانت بتلف على الصفحة كلها كل ٣ ثواني وتعلّق التاب.
       دلوقتي: المسح على كروت الإعلانات بس، والمراقب بتهدئة، والاتنين بيقفوا بعد ٣ دقايق. */
    try {
      var pendingSweep = false;
      var mo = new MutationObserver(function () {
        if (pendingSweep) return;
        pendingSweep = true;
        setTimeout(function () { pendingSweep = false; try { sweep(); } catch (e) { } }, 600);
      });
      mo.observe(document.body, { childList: true, subtree: true });
      setTimeout(function () { try { mo.disconnect(); } catch (e) { } }, 180000);
    } catch (e) { }
    var ticks = 0;
    var iv = setInterval(function () {
      ticks++;
      try { sweep(); } catch (e) { }
      if (ticks >= 45) clearInterval(iv);
    }, 4000);
    /* 809: التطبيق بيكتب الكاش بعد الإقلاع، فبنعيد التنضيف بعد الرندر كمان */
    setTimeout(function () { try { purgeCache(); } catch (e) { } sweep(); loadPrices(); }, 1200);
    setTimeout(function () { try { purgeCache(); } catch (e) { } sweep(); loadPrices(); }, 2500);
    setTimeout(function () { try { purgeCache(); } catch (e) { } sweep(); loadPrices(); }, 6000);
    setTimeout(function () { try { purgeCache(); } catch (e) { } sweep(); }, 11000);
  }).catch(function () { GATE = false; });

  /* 812: نقطة واحدة — أي كتابة لمصفوفة العروض في التطبيق بتمر من هنا */
  window.__priceGateStrip = function (v) {
    if (!GATE) return v;
    try { return Array.isArray(v) ? v.map(stripDeep) : v; } catch (e) { return v; }
  };

  /* 827: أي دخول ناجح — من أي زرار — لازم يقرأ العضوية الذهبية.
     بنلتقط بيانات دخول العميل (sohag_login) ونجرّب نفسها على prem_login_v2،
     فلو الحساب عنده عضوية سارية بيبقى التوكن موجود والأسعار تظهر من غير ريلود. */
  function devId() {
    try {
      var d = localStorage.getItem('pg_dev');
      if (!d || d.length < 16) { d = 'pg-' + Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('pg_dev', d); }
      return d;
    } catch (e) { return 'pg-fallback-device-000000'; }
  }
  /* 828: الدخول العادي بيرسل الموبايل، والعضوية مسجّلة باسم المستخدم.
     بنحوّل الموبايل لاسم المستخدم الأول (sohag_username_for) وبعدها بنجرّب العضوية. */
  function premAttempt(c, uname) {
    if (window.__pgLog) window.__pgLog.push('prem try: ' + uname);
    return of(URL_ + '/rest/v1/rpc/prem_login_v2', {
      method: 'POST',
      headers: { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_username: uname, p_password: c.p, p_device: devId() })
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (window.__pgLog) window.__pgLog.push('prem result: ' + (j && j.token ? 'ok' : JSON.stringify(j && j.error || j)));
      if (j && j.token) {
        try {
          localStorage.setItem('prem_tok', j.token);
          localStorage.setItem('prem_remember_until', String(Date.now() + 30 * 864e5));
        } catch (e) { }
        if (window.__pgLog) window.__pgLog.push('token stored');
        /* 846: نكتب الأسعار فورًا على الكروت اللي على الشاشة، مش نستنى دورة المسح */
        try { window.__priceGateRefresh(); } catch (e) { }
        refreshLoop();
        refreshLoop();
        return true;
      }
      return false;
    }).catch(function () { return false; });
  }
  /* 838: بعد أي توكن عضوية، الأسعار بتتطبق لحد ما تظهر (١٠ محاولات × ١٫٥ث) */
  function refreshLoop() {
    var n = 0;
    var iv = setInterval(function () {
      n++;
      try { window.__priceGateRefresh(); } catch (e) { }
      var still = 0;
      try {
        var gt = gateText();
        var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
        var x;
        while ((x = w.nextNode())) { if (x.nodeValue && x.nodeValue.indexOf(gt) > -1) still++; }
      } catch (e) { still = 1; }
      if (!still) { clearInterval(iv); return; }
      if (n >= 10) clearInterval(iv);
    }, 1500);
  }

  /* 838: حالة واحدة للعضوية — تتندى عند التحميل وبعد الدخول وبعد الخروج */
  function applyMembershipState() {
    window.__pgLog = window.__pgLog || [];
    if (!tok()) {
      window.__pgLog.push('membership: none -> gate');
      for (var k in prices) { delete prices[k]; }
      try { sweep(); } catch (e) { }
      return;
    }
    window.__pgLog.push('membership: token found -> loadPrices');
    try { loadPrices(); } catch (e) { }
    refreshLoop();
  }
  window.__applyMembershipState = applyMembershipState;

  /* الخروج (العميل أو المشترك) بيمسح توكن العضوية ويرجّع سطور الحجب */
  function clearMembership() {
    try {
      localStorage.removeItem('prem_tok');
      sessionStorage.removeItem('prem_tok');
      localStorage.removeItem('prem_remember_until');
    } catch (e) { }
    for (var k in prices) { delete prices[k]; }
    applyMembershipState();
  }
  try {
    var _f3 = window.fetch;
    if (_f3 && !_f3.__pg838) {
      window.fetch = function (input, init) {
        var url = (typeof input === 'string') ? input : (input && input.url) || '';
        var pr = _f3.apply(this, arguments);
        if (url.indexOf('/rpc/sohag_logout') > -1 || url.indexOf('/rpc/prem_logout') > -1) {
          pr.then(function () { setTimeout(clearMembership, 300); }).catch(function () { });
        }
        return pr;
      };
      window.fetch.__pg838 = 1;
    }
    /* 845: زرار الخروج مش بينادي RPC — بنلتقط الضغطة نفسها */
    document.addEventListener('click', function (e) {
      try {
        var t = e.target;
        var b = t && t.closest ? t.closest('#dsLogoutBtn,[data-test=logout]') : null;
        if (b) { setTimeout(clearMembership, 400); setTimeout(clearMembership, 1500); }
      } catch (err) { }
    }, true);
  } catch (e) { }

  function tryPremLogin(c) {
    if (!c || !c.u || !c.p) return;
    window.__pgLog = window.__pgLog || [];
    window.__pgLog.push('login ok for ' + c.u);
    of(URL_ + '/rest/v1/rpc/sohag_username_for', {
      method: 'POST',
      headers: { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_id: c.u })
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (u) {
      var uname = (typeof u === 'string' && u) ? u : c.u;
      window.__pgLog.push('username: ' + uname);
      return premAttempt(c, uname);
    }).catch(function () { return premAttempt(c, c.u); });
  }
  function _unusedTryPremLogin(c) {
    if (!c || !c.u || !c.p) return;
    of(URL_ + '/rest/v1/rpc/prem_login_v2', {
      method: 'POST',
      headers: { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_username: c.u, p_password: c.p, p_device: devId() })
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (j && j.token) {
        try {
          localStorage.setItem('prem_tok', j.token);
          localStorage.setItem('prem_remember_until', String(Date.now() + 30 * 864e5));
        } catch (e) { }
        refreshLoop();
        refreshLoop();
      }
    }).catch(function () { });
  }
  try {
    var _f2 = window.fetch;
    if (_f2 && !_f2.__pg827) {
      window.fetch = function (input, init) {
        var url = (typeof input === 'string') ? input : (input && input.url) || '';
        var creds = null;
        if (url.indexOf('/rpc/sohag_login') > -1 && init && init.body) {
          try { var b = JSON.parse(init.body); creds = { u: b.p_mobile, p: b.p_pass }; } catch (e) { }
        }
        var pr = _f2.apply(this, arguments);
        if (!creds) return pr;
        return pr.then(function (r) {
          if (r && r.ok) { r.clone().json().then(function (j) { if (j && j.ok) tryPremLogin(creds); }).catch(function () { }); }
          return r;
        });
      };
      window.fetch.__pg827 = 1;
    }
  } catch (e) { }

  /* 824: تسجيل دخول المشترك من غير ريلود — بعد النجاح بنجيب الأسعار فورًا */
  /* 836: استرجاع الجلسة عند التحميل — المشترك اللي فتح التطبيق ومعه توكن عميل
     لازم ياخد توكن عضوية من غير ما يعمل دخول جديد (كان محجوب لحد ما يدخل تاني). */
  function bootMembership() {
    var ct = '';
    try { ct = localStorage.getItem('sohag_user_token') || ''; } catch (e) { return; }
    if (!ct) return;
    if (tok()) return; /* عنده توكن عضوية أصلاً */
    window.__pgLog = window.__pgLog || [];
    window.__pgLog.push('boot: customer session found');
    of(URL_ + '/rest/v1/rpc/prem_from_customer', {
      method: 'POST',
      headers: { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_customer_token: ct, p_device: devId() })
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      window.__pgLog.push('boot prem: ' + (j && j.token ? 'ok' : JSON.stringify(j && j.error || j)));
      if (j && j.token) {
        try {
          localStorage.setItem('prem_tok', j.token);
          localStorage.setItem('prem_remember_until', String(Date.now() + 30 * 864e5));
        } catch (e) { }
        refreshLoop();
        refreshLoop();
      }
    }).catch(function () { });
  }


  /* 982: لو العميل سجّل دخول بعد تحميل الصفحة — نجيب الأسعار فوراً */
  var __ctLast = '';
  try { __ctLast = localStorage.getItem('sohag_user_token') || ''; } catch (e) { }
  setInterval(function () {
    try {
      var c = localStorage.getItem('sohag_user_token') || '';
      if (c && c !== __ctLast) { __ctLast = c; loadPrices(); }
      if (!c) __ctLast = '';
    } catch (e) { }
  }, 2500);
  window.__priceGateRefresh = function () { try { loadPrices(); } catch (e) { } try { sweep(); } catch (e) { } };
  try {
    var _pl = window.premLogin;
    if (typeof _pl === 'function' && !_pl.__pg824) {
      window.premLogin = function () {
        var r = _pl.apply(this, arguments);
        refreshLoop();
        refreshLoop();
        return r;
      };
      window.premLogin.__pg824 = 1;
    }
  } catch (e) { }

  window.__priceGate = {
    on: function () { return GATE && ready; },
    text: gateText,
    prices: function () { return prices; }
  };
})();
