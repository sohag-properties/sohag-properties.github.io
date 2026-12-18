/* قسم «سوهاج» — قسم مستقل تماماً عن سوهاج الجديدة (المدينة).
   المالك 4 ديسمبر 2026: 5 أنواع، فورم 13 حقل، تصنيف بالمناطق، إضافة مكان جديد،
   وكل إعلان يدخل بانل المراجعة pending لحد موافقته. إخفاء بس، مفيش حذف. */
(function () {
  'use strict';
  var URL_ = 'https://ddjdejmzuucdbsprigbz.supabase.co';
  var KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var TYPES = ['شقق', 'محلات', 'عيادات', 'أراضي', 'صيدليات'];
  var BG = '#0b1626', CARD = '#13233b', GOLD = '#e8c658', LINE = '#c9a24a55';
  var LOGO_GOLD = '#e9a73e'; /* ذهبي اللوجو المسحوب من بيكسلات الشكل — لكلمة «سوهاج» بس */
  var C = 'background:' + CARD + ';border:1px solid ' + LINE + ';border-radius:16px;padding:14px;margin:10px 0';
  var IN = 'width:100%;padding:11px;border-radius:12px;border:1px solid #c9a24a66;background:#0b1626;color:#fff;margin:4px 0 10px;font-size:14px;box-sizing:border-box;font-family:inherit';
  var LB = 'display:block;font-size:12.5px;font-weight:800;color:#cbd5e1;margin-top:8px';
  var B1 = 'display:block;width:100%;padding:13px;border-radius:14px;border:0;background:' + GOLD + ';color:#0b1626;font-weight:900;font-size:15px;cursor:pointer;font-family:inherit';
  var B2 = 'display:block;width:100%;padding:11px;border-radius:12px;border:1px solid #c9a24a66;background:#16273f;color:#e6c36a;font-weight:900;font-size:13.5px;cursor:pointer;font-family:inherit;margin-top:8px';
  var ERRMSG = {
    TYPE: 'اختار نوع العقار', NAME: 'اكتب الاسم', PHONE: 'اكتب رقم تليفون مصري صح (11 رقم ويبدأ بـ 01)',
    SIZE: 'اكتب المساحة', LOCATION: 'اكتب لوكيشن المكان',
    WHATSAPP: 'رقم الواتساب مش صح (11 رقم ويبدأ بـ 01)', AREA: 'اختار المنطقة', PRICE: 'اكتب السعر المطلوب',
    TOTAL: 'اكتب السعر الإجمالي بالتقسيط', DOWN: 'اكتب المقدم', YEARS: 'اكتب على كام سنة',
    QUARTER: 'اكتب قيمة القسط ربع السنوي', AREA_NAME: 'اكتب اسم المكان', AREA_LONG: 'اسم المكان طويل',
    IMG: 'في مشكلة في الصور، جرب تاني', PIN: 'حرّك الدبوس على مكان الإعلان على الخريطة', NET: 'مفيش اتصال بالنت، جرب تاني', VIDEO: 'رابط الفيديو لازم يكون فيسبوك أو تيك توك أو يوتيوب'
  };
  var st = { type: '', area: '', ads: [], areas: [], view: 'home', ad: null, busy: false };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function rpc(fn, args) {
    return fetch(URL_ + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(args || {})
    }).then(function (r) { return r.json().then(function (d) { if (!r.ok) { var m = (d && d.message) || ''; throw new Error(ERRMSG[m] || 'حصل خطأ، جرب تاني'); } return d; }); },
      function () { throw new Error(ERRMSG.NET); });
  }
  /* 585: شبكة أمان في العميل — القسم ما يعرضش غير المعتمد. لو الدالة رجّعت حالة، بنفلتر؛
     ولو ما رجّعتش حالة خالص بنعرض زي الأول (عشان ما نفضّيش القسم بالغلط). */
  function pubOnly(rows) {
    return (rows || []).filter(function (x) { return !x || (x.status || 'approved') === 'approved'; });
  }
  function devId() {
    var d = localStorage.getItem('sohag_dev');
    if (!d || d.length < 12) { d = 's' + Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('sohag_dev', d); }
    return d;
  }
  function root() {
    var m = document.getElementById('sohagModal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'sohagModal';
      m.style.cssText = 'position:fixed;inset:0;z-index:999999;background:' + BG + ';overflow:auto;direction:rtl;color:#fff;font-family:inherit;display:none;-webkit-overflow-scrolling:touch';
      document.body.appendChild(m);
    }
    return m;
  }
  function show(html, title) {
    var m = root();
    m.style.display = 'block'; m.scrollTop = 0;
    m.innerHTML = '<div style="max-width:560px;margin:0 auto;padding:12px 12px 90px">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px">' +
      '<div id="shHead" style="font-weight:900;font-size:19px;color:' + LOGO_GOLD + '">' + esc(title || 'سوهاج') + '</div>' +
      '<button type="button" onclick="sohagClose()" style="padding:8px 12px;border-radius:12px;border:1px solid #c9a24a66;background:#16273f;color:#e6c36a;font-weight:900;cursor:pointer;font-family:inherit">إغلاق ✕</button>' +
      '</div>' + html + '</div>';
  }
  window.sohagClose = function () { var m = root(); m.style.display = 'none'; document.body.style.overflow = ''; };
  function money(v) {
    if (v == null || v === '') return '—';
    var t = String(v).trim(), n = t.replace(/[^0-9]/g, '');
    if (n && /^[0-9,.\s]+$/.test(t)) return Number(n).toLocaleString('en-US') + ' ج';
    return esc(t);
  }

  /* ================= الرئيسية — صفوف بالأحياء (Netflix rows) ================= */
  function rowCards(list) {
    return '<div style="display:flex;gap:10px;overflow-x:auto;padding:0 2px 4px;scrollbar-width:none">' + list.map(function (a) {
      var img = (a.images && a.images[0])
        ? '<img src="' + esc(a.images[0]) + '" alt="" loading="lazy" style="width:100%;height:118px;object-fit:cover;display:block;background:#0b1626">'
        : '<div style="height:118px;background:#0f1d31;display:flex;align-items:center;justify-content:center;color:#5b708f;font-size:12px">بدون صور</div>';
      return '<div style="width:208px;flex:none;cursor:pointer" onclick="sohagOpenAd(' + a.id + ')">'
        + '<div style="border-radius:14px;overflow:hidden;border:1px solid ' + LINE + '">' + img + '</div>'
        + '<div style="font-weight:900;font-size:13px;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(a.name) + '</div>'
        + '<div style="color:#93a7c2;font-size:11px">' + esc(a.type) + ' · ' + esc(a.area_name) + '</div>'
        + '<div style="color:' + GOLD + ';font-weight:900;font-size:13.5px;margin-top:2px">' + money(a.asking_price) + (a.pay_mode === 'installment' ? ' <span style="color:#9fd0ff;font-size:10px;font-weight:800">— تقسيط</span>' : '') + '</div>'
        + '</div>';
    }).join('') + '</div>';
  }
  /* قرار الأستاذ ٦ ديسمبر: الرئيسية شبكة كروت بتنزل لتحت (مالية الصفحة) — مش صف أفقي */
  function gridCards(list) {
    return '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:0 2px 4px">' + list.map(function (a) {
      var img = (a.images && a.images[0])
        ? '<img src="' + esc(a.images[0]) + '" alt="" loading="lazy" style="width:100%;height:104px;object-fit:cover;display:block;background:#0b1626">'
        : '<div style="height:104px;background:#0f1d31;display:flex;align-items:center;justify-content:center;color:#5b708f;font-size:12px">بدون صور</div>';
      return '<div style="cursor:pointer;min-width:0" onclick="sohagOpenAd(' + a.id + ')">'
        + '<div style="border-radius:14px;overflow:hidden;border:1px solid ' + LINE + '">' + img + '</div>'
        + '<div style="font-weight:900;font-size:12.5px;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(a.name) + '</div>'
        + '<div style="color:#93a7c2;font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(a.type) + ' · ' + esc(a.area_name) + '</div>'
        + '<div style="color:' + GOLD + ';font-weight:900;font-size:13px;margin-top:2px">' + money(a.asking_price) + (a.pay_mode === 'installment' ? ' <span style="color:#9fd0ff;font-size:10px;font-weight:800">— تقسيط</span>' : '') + '</div>'
        + '</div>';
    }).join('') + '</div>';
  }
  function rowBlock(title, list, areaKey) {
    return '<div style="margin:0 0 16px">'
      + '<div style="display:flex;align-items:center;justify-content:space-between;padding:0 2px 8px">'
      + '<span style="font-weight:900;font-size:15.5px;color:' + GOLD + '">' + esc(title) + '</span>'
      + '<button type="button" onclick="sohagAreaView(\'' + String(areaKey).replace(/'/g, '') + '\')" style="background:none;border:0;color:#93a7c2;font-weight:800;font-size:11.5px;cursor:pointer;font-family:inherit">شوف الكل ←</button>'
      + '</div>' + rowCards(list) + '</div>';
  }
  function home() {
    st.view = 'home';
    var chips = TYPES.map(function (t) {
      var on = st.type === t;
      return '<button type="button" onclick="sohagSetType(\'' + t + '\')" style="padding:9px 14px;border-radius:12px;border:1px solid ' + (on ? GOLD : '#c9a24a55') + ';background:' + (on ? GOLD : '#16273f') + ';color:' + (on ? '#0b1626' : '#e6c36a') + ';font-weight:900;font-size:13px;white-space:nowrap;cursor:pointer;font-family:inherit">' + t + '</button>';
    }).join('');
    var ads = st.ads || [];
    var body = '';
    if (ads.length) {
      body += '<div style="margin:0 0 14px">'
        + '<div style="display:flex;align-items:center;justify-content:space-between;padding:0 2px 8px">'
        + '<span style="font-weight:900;font-size:15.5px;color:' + GOLD + '">أحدث الإعلانات</span>'
        + '<span style="color:#93a7c2;font-weight:800;font-size:11.5px">' + ads.length + ' إعلان</span>'
        + '</div>' + gridCards(ads.slice(0, 60)) + '</div>';
    }
    var by = {};
    ads.forEach(function (a) { var k = a.area_name || ''; if (!k) return; (by[k] = by[k] || []).push(a); });
    /* كل الأماكن بتظهر — المكان الفاضي صفه بيظهر مكتوب عليه مفيش إعلانات */
    var seen = {};
    var order = (st.areas || []).map(function (a) { return a.name; });
    order.forEach(function (k) { seen[k] = 1; });
    Object.keys(by).forEach(function (k) { if (!seen[k]) { seen[k] = 1; order.push(k); } });
    if (st.secOpen) order.forEach(function (k) {
      var list = by[k] || [];
      body += '<div style="margin:0 0 16px">'
        + '<div style="display:flex;align-items:center;justify-content:space-between;padding:0 2px 8px">'
        + '<span style="font-weight:900;font-size:15.5px;color:' + GOLD + '">' + esc(k) + '</span>'
        + (list.length ? '<button type="button" onclick="sohagAreaView(\'' + String(k).replace(/'/g, '') + '\')" style="background:none;border:0;color:#93a7c2;font-weight:800;font-size:11.5px;cursor:pointer;font-family:inherit">شوف الكل ←</button>' : '')
        + '</div>'
        + (list.length ? rowCards(list.slice(0, 10))
          : '<div style="' + C + ';color:#93a7c2;font-size:12.5px;text-align:center;padding:16px">مفيش إعلانات لحد الآن</div>')
        + '</div>';
    });
    if (!ads.length) {
      var what = st.type ? ('إعلانات «' + esc(st.type) + '»') : 'إعلانات';
      if (st.area) what += ' في «' + esc(st.area) + '»';
      body += '<div style="' + C + ';text-align:center;color:#cbd5e1;font-size:13px;padding:22px 14px;line-height:1.7">'
        + 'مفيش ' + what + ' معتمدة في سوهاج القديمة لسه — كن أول من يضيف'
        + '<div style="margin-top:12px"><button type="button" onclick="sohagForm()" style="' + B1 + ';display:inline-block;width:auto;padding:10px 18px">+ أضف إعلانك</button></div>'
        + '</div>';
    }
    var areaChips = (st.areas || []).slice(0, 14).map(function (a) {
      var nm = a.name || '';
      var on = st.area === nm;
      return '<button type="button" onclick="sohagSetArea(\'' + String(nm).replace(/'/g, '') + '\')" style="padding:7px 11px;border-radius:11px;border:1px solid ' + (on ? GOLD : '#c9a24a44') + ';background:' + (on ? GOLD : 'transparent') + ';color:' + (on ? '#0b1626' : '#cbd5e1') + ';font-weight:800;font-size:11.5px;white-space:nowrap;cursor:pointer;font-family:inherit">' + esc(nm) + '</button>';
    }).join('');
    show(
      '<div style="display:flex;gap:8px;flex-wrap:wrap;padding:6px 0 6px">' + chips + '</div>' +
      (areaChips ? '<div style="display:flex;gap:6px;flex-wrap:wrap;padding:0 0 10px">' + areaChips + '</div>' : '') +
      sohagPushCard() +
      '<div style="display:flex;gap:8px;align-items:center;padding:2px 0 12px;flex-wrap:wrap">' +
      '<button type="button" onclick="sohagNewArea()" style="padding:8px 12px;border-radius:11px;border:1px dashed ' + GOLD + ';background:transparent;color:' + GOLD + ';font-weight:900;font-size:12px;cursor:pointer;font-family:inherit">+ إضافة مكان جديد</button>' +
      '<button type="button" onclick="sohagToggleSections()" style="padding:8px 14px;border-radius:11px;border:1px solid ' + GOLD + ';background:' + (st.secOpen ? GOLD : 'transparent') + ';color:' + (st.secOpen ? '#0b1626' : GOLD) + ';font-weight:900;font-size:12px;cursor:pointer;font-family:inherit">' + (st.secOpen ? 'إخفاء الأقسام' : 'الأقسام') + '</button>' +
      '</div>' +
      body +
      '<div style="color:#93a7c2;font-size:11.5px;margin:8px 2px 96px">كل إعلان بيتبعت للمراجعة الأول، ومبيظهرش غير بعد موافقة الإدارة.</div>' +
      '<div style="position:fixed;bottom:0;left:0;right:0;padding:10px 12px 14px;background:linear-gradient(to top,#0b1626 55%,rgba(11,22,38,0));z-index:5">' +
      '<button type="button" onclick="sohagForm()" style="' + B1 + '">+ أضف إعلانك</button></div>',
      'سوهاج');
    shHomeHead();
  }
  /* مدخل الإدارة: ضغط مستمر 5 ثواني على اسم القسم — مفيش زرار ظاهر */
  function shHomeHead() {
    var h = document.getElementById('shHead');
    if (!h) return;
    h.innerHTML = '<span id="shPress" style="position:relative;display:inline-flex;align-items:center;padding:3px 6px;border-radius:12px;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:manipulation">'
      + '<span style="font-weight:900;font-size:19px;color:' + GOLD + '">سوهاج</span>'
      + '<span id="shRing" style="position:absolute;inset:-4px;border-radius:14px;pointer-events:none"></span>'
      + '</span>';
    var el = document.getElementById('shPress'), ring = document.getElementById('shRing');
    var timer = null, raf = null, t0 = 0, fired = false;
    function clearRing() {
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      ring.style.background = 'none'; ring.style.border = '0';
      el.style.transform = '';
    }
    function stop() { if (timer) { clearTimeout(timer); timer = null; } clearRing(); }
    function start() {
      if (timer || fired) return;
      t0 = Date.now();
      (function tick() {
        var p = Math.min(1, (Date.now() - t0) / 5000);
        ring.style.background = 'conic-gradient(' + GOLD + ' ' + (p * 360) + 'deg, rgba(232,198,88,0.18) 0)';
        ring.style.webkitMask = 'radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 3px))';
        ring.style.mask = ring.style.webkitMask;
        el.style.transform = 'scale(' + (1 + 0.025 * p) + ')';
        if (p < 1) raf = requestAnimationFrame(tick);
      })();
      timer = setTimeout(function () { timer = null; clearRing(); fired = true; sohagAdmin(); }, 5000);
    }
    el.addEventListener('pointerdown', start);
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
      el.addEventListener(ev, function () { if (!fired) stop(); });
    });
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  window.sohagHome = function () { loadAds(); };
  window.sohagToggleSections = function () { st.secOpen = !st.secOpen; home(); };
  window.sohagAreaView = function (area) {
    shPush('inner');
    st.area = area || '';
    show('<div style="' + C + ';text-align:center;color:#93a7c2">جاري التحميل…</div>', area || 'سوهاج');
    rpc('sohag_ads_list', { p_type: st.type, p_area: st.area }).then(function (r) {
      var list = pubOnly(r);
      show('<button type="button" onclick="sohagHome()" style="' + B2 + ';margin:0 0 10px">← رجوع للرئيسية</button>' +
        (list.length ? list.map(adCard).join('') : '<div style="' + C + ';text-align:center;color:#93a7c2">مفيش إعلانات في المكان ده.</div>'),
        area || 'كل الأماكن');
    }).catch(function (e) { show('<div style="' + C + '">' + esc(e.message) + '</div>', 'سوهاج'); });
  };

  function adCard(a) {
    var img = (a.images && a.images[0]) ? '<img src="' + esc(a.images[0]) + '" alt="" loading="lazy" style="width:100%;height:150px;object-fit:cover;border-radius:12px;display:block;background:#0b1626">' : '<div style="height:110px;border-radius:12px;background:#0f1d31;display:flex;align-items:center;justify-content:center;color:#5b708f;font-size:12px">بدون صور</div>';
    return '<div style="' + C + ';cursor:pointer" onclick="sohagOpenAd(' + a.id + ')">' + img +
      '<div style="display:flex;align-items:center;gap:6px;margin-top:8px"><span style="background:#1f3a5c;color:#9fd0ff;border-radius:8px;padding:2px 8px;font-size:11px;font-weight:900">' + esc(a.type) + '</span>' +
      '<span style="color:#93a7c2;font-size:11.5px">' + esc(a.area_name) + '</span></div>' +
      '<div style="font-weight:900;font-size:15px;margin-top:5px">' + esc(a.name) + '</div>' +
      '<div style="color:' + GOLD + ';font-weight:900;font-size:14px;margin-top:3px">' + money(a.asking_price) + (a.pay_mode === 'installment' ? ' <span style="color:#9fd0ff;font-size:11px;font-weight:800">— تقسيط</span>' : '') + '</div>' +
      (a.area_size ? '<div style="color:#93a7c2;font-size:12px;margin-top:2px">' + esc(a.area_size) + ' ' + esc(a.area_unit || 'متر مربع') + '</div>' : '') +
      '</div>';
  }
  window.sohagSetType = function (t) { st.type = (st.type === t ? '' : t); loadAds(); };
  window.sohagSetArea = function (a) { st.area = a; loadAds(); };

  function loadAds() {
    return rpc('sohag_ads_list', { p_type: st.type, p_area: st.area || '' }).then(function (r) { st.ads = pubOnly(r); home(); }).catch(function (e) { show('<div style="' + C + '">' + esc(e.message) + '</div>', 'سوهاج'); });
  }
  function loadAreas() {
    return rpc('sohag_areas_list', { p_dev: devId() }).then(function (r) { st.areas = r || []; });
  }
  /* زرار الرجوع: كل طبقة بتتفتح بتعمل pushState، و__shBack بيرجع خطوة خطوة */
  function shPush(tag) { try { history.pushState({ nav: 'sohag', sh: tag || '' }, ''); } catch (_) {} }
  function shOpen_() { var m = document.getElementById('sohagModal'); return !!(m && m.style.display !== 'none'); }
  window.__shBack = function () {
    if (!shOpen_()) return false;
    if (st.view !== 'home') { loadAds(); return true; }
    window.sohagClose(); return true;
  };
  window.sohagOpen = function () {
    document.body.style.overflow = 'hidden';
    if (!shOpen_()) shPush('open');
    show('<div style="' + C + ';text-align:center;color:#93a7c2">جاري التحميل…</div>', 'سوهاج');
    loadAreas().then(loadAds).catch(function (e) { show('<div style="' + C + '">' + esc(e.message) + '</div>', 'سوهاج'); });
  };

  /* ================= إضافة مكان جديد ================= */
  window.sohagNewArea = function () {
    shPush('inner');
    var v = prompt('اسم المكان الجديد:');
    if (v == null) return;
    var nm = String(v).trim();
    if (nm.length < 2) { alert(ERRMSG.AREA_NAME); return; }
    rpc('sohag_area_add', { p_name: nm, p_dev: devId() }).then(function (r) {
      st.area = r.name;
      return loadAreas();
    }).then(loadAds).catch(function (e) { alert(e.message); });
  };

  /* ================= الفورم ================= */
  window.sohagForm = function () {
    shPush('inner');
    st.view = 'form';
    var areaOpts = st.areas.map(function (a) { return '<option value="' + esc(a.name) + '"' + (st.area === a.name ? ' selected' : '') + '>' + esc(a.name) + '</option>'; }).join('');
    var typeOpts = TYPES.map(function (t) { return '<option value="' + t + '"' + (st.type === t ? ' selected' : '') + '>' + t + '</option>'; }).join('');
    show(
      '<div style="' + C + '">' +
      '<label style="' + LB + '">نوع العقار *</label><select id="sh_type" style="' + IN + '">' + typeOpts + '</select>' +
      '<label style="' + LB + '">المنطقة *</label><select id="sh_area" style="' + IN + '">' + areaOpts + '</select>' +
      '<label style="' + LB + '">١) الاسم *</label><input id="sh_name" style="' + IN + '" placeholder="اسم صاحب الإعلان">' +
      '<label style="' + LB + '">٢) رقم التليفون *</label><input id="sh_phone" type="tel" inputmode="numeric" style="' + IN + '" placeholder="01xxxxxxxxx">' +
      '<label style="' + LB + '">٣) الواتساب</label>' +
      '<label style="display:flex;align-items:center;gap:8px;background:#0b1626;border:1px solid #c9a24a66;border-radius:12px;padding:10px;margin:2px 0 6px;font-size:13px;font-weight:800"><input type="checkbox" id="sh_wasame" checked onchange="sohagWa()"> نفس رقم التليفون</label>' +
      '<input id="sh_wa" type="tel" inputmode="numeric" style="' + IN + ';display:none" placeholder="01xxxxxxxxx">' +
      '<label style="' + LB + '">٤) القطعة أو الوحدة</label><input id="sh_unit" style="' + IN + '" placeholder="رقم القطعة أو الوحدة">' +
      '<label style="' + LB + '">٥) المساحة *</label>' +
      '<div style="display:flex;gap:8px">' +
      '<input id="sh_size" style="' + IN + ';flex:2" inputmode="decimal" placeholder="مثال: 120">' +
      '<select id="sh_unit2" style="' + IN + ';flex:1"><option value="متر مربع">متر مربع</option><option value="قيراط">قيراط</option><option value="فدان">فدان</option></select>' +
      '</div>' +
      '<label style="' + LB + '">٦) طريقة الدفع *</label>' +
      '<div style="display:flex;gap:8px;margin:4px 0 10px">' +
      '<label style="flex:1;display:flex;align-items:center;gap:6px;background:#0b1626;border:1px solid #c9a24a66;border-radius:12px;padding:10px;font-size:13.5px;font-weight:800"><input type="radio" name="sh_pay" value="cash" checked onchange="sohagPay()"> كاش</label>' +
      '<label style="flex:1;display:flex;align-items:center;gap:6px;background:#0b1626;border:1px solid #c9a24a66;border-radius:12px;padding:10px;font-size:13.5px;font-weight:800"><input type="radio" name="sh_pay" value="installment" onchange="sohagPay()"> تقسيط</label>' +
      '</div>' +
      '<div id="sh_inst" style="display:none;background:#0f1d31;border:1px dashed #c9a24a55;border-radius:12px;padding:10px;margin-bottom:8px">' +
      '<label style="' + LB + '">المقدم *</label><input id="sh_down" style="' + IN + '" placeholder="مثال: 200000">' +
      '<label style="' + LB + '">على كام سنة *</label><input id="sh_years" style="' + IN + '" placeholder="مثال: 5">' +
      '<label style="' + LB + '">قيمة القسط ربع السنوي *</label><input id="sh_q" style="' + IN + '" placeholder="مثال: 50000">' +
      '<label style="' + LB + '">السعر الإجمالي بالتقسيط *</label><input id="sh_total" style="' + IN + '" placeholder="إجمالي المبلغ بالتقسيط">' +
      '</div>' +
      '<label style="' + LB + '">٧) السعر المطلوب *</label><input id="sh_price" style="' + IN + '" placeholder="الرقم اللي البايع عايزه كاش">' +
      '<label style="' + LB + '">٨) لوكيشن المكان *</label><input id="sh_loc" style="' + IN + '" placeholder="علامة مميزة أو وصف المكان">' +
      '<label style="' + LB + '">دبوس المكان على الخريطة *</label>' +
      '<div id="sh_map" style="height:240px;border-radius:14px;border:1px solid #c9a24a66;margin:4px 0 6px;background:#0f1d31"></div>' +
      '<div id="sh_pinhint" style="color:#93a7c2;font-size:12px;margin:0 0 10px">اضغط على الخريطة أو اسحب الدبوس على مكان الإعلان بالظبط</div>' +
      '<label style="' + LB + '">٩) التفاصيل كاملة</label><textarea id="sh_det" rows="3" style="' + IN + ';resize:vertical" placeholder="تفاصيل العقار"></textarea>' +
      '<label style="' + LB + '">١٠) العنوان</label><input id="sh_addr" style="' + IN + '" placeholder="العنوان بالتفصيل">' +
      '<label style="' + LB + '">١١) السعر قابل للتفاوض؟ *</label>' +
      '<div style="display:flex;gap:8px;margin:4px 0 10px">' +
      '<label style="flex:1;display:flex;align-items:center;gap:6px;background:#0b1626;border:1px solid #c9a24a66;border-radius:12px;padding:10px;font-size:13px;font-weight:800"><input type="radio" name="sh_neg" value="1" checked> قابل للتفاوض</label>' +
      '<label style="flex:1;display:flex;align-items:center;gap:6px;background:#0b1626;border:1px solid #c9a24a66;border-radius:12px;padding:10px;font-size:13px;font-weight:800"><input type="radio" name="sh_neg" value="0"> غير قابل</label>' +
      '</div>' +
      '<label style="' + LB + '">١٢) صور (٦ صور كتير)</label>' +
      '<input id="sh_imgs" type="file" accept="image/*" multiple onchange="sohagPickImgs(this)" style="display:none">' +
      '<button type="button" id="sh_pickBtn" onclick="document.getElementById(\'sh_imgs\').click()" style="' + B2 + ';margin:4px 0 6px">اختار صور (لحد 6)</button>' +
      '<div id="sh_thumbs" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px"></div>' +
      '<label style="' + LB + '">١٣) رابط فيديو (فيسبوك / تيك توك / يوتيوب)</label><input id="sh_vid" style="' + IN + '" placeholder="https://...">' +
      '<div id="sh_err" style="color:#fca5a5;font-size:13px;font-weight:800;margin:6px 0"></div>' +
      '<button type="button" onclick="sohagSubmit()" style="' + B1 + ';margin-top:6px">إرسال للمراجعة</button>' +
      '<button type="button" onclick="sohagBack()" style="' + B2 + '">رجوع</button>' +
      '</div>', 'إضافة إعلان — سوهاج');
    shInitMap();
  };
  /* خريطة اللوكيشن: Leaflet + OpenStreetMap (مجاني، مفيش مفتاح) */
  var SOHAG = [26.5591, 31.6957];
  function loadLeaflet() {
    return new Promise(function (res, rej) {
      if (window.L && window.L.map) { res(); return; }
      if (!document.getElementById('leaflet_css')) {
        var l = document.createElement('link'); l.id = 'leaflet_css'; l.rel = 'stylesheet';
        l.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(l);
      }
      var sc = document.getElementById('leaflet_js');
      if (sc) { sc.addEventListener('load', function () { res(); }); sc.addEventListener('error', function () { rej(new Error('MAP')); }); return; }
      sc = document.createElement('script'); sc.id = 'leaflet_js'; sc.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      sc.onload = function () { res(); }; sc.onerror = function () { rej(new Error('MAP')); };
      document.head.appendChild(sc);
    });
  }
  function shInitMap() {
    st.pin = null;
    var box = document.getElementById('sh_map');
    if (!box) return;
    box.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#93a7c2;font-size:12.5px">جاري تحميل الخريطة…</div>';
    loadLeaflet().then(function () {
      var el = document.getElementById('sh_map');
      if (!el || !window.L) return;
      el.innerHTML = '';
      if (st.map) { try { st.map.remove(); } catch (_) {} st.map = null; }
      var map = L.map(el, { center: SOHAG, zoom: 13, zoomControl: true });
      st.map = map;
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19, attribution: '&copy; OpenStreetMap'
      }).addTo(map);
      var mk = L.marker(SOHAG, { draggable: true }).addTo(map);
      function set(lat, lng, moved) {
        st.pin = { lat: +lat.toFixed(6), lng: +lng.toFixed(6), moved: !!moved };
        var h = document.getElementById('sh_pinhint');
        if (h) h.innerHTML = moved ? 'الدبوس اتحدد ✔' : 'اضغط على الخريطة أو اسحب الدبوس على مكان الإعلان بالظبط';
        if (h) h.style.color = moved ? '#86efac' : '#93a7c2';
      }
      mk.on('dragend', function () { var ll = mk.getLatLng(); set(ll.lat, ll.lng, true); });
      map.on('click', function (e) { mk.setLatLng(e.latlng); set(e.latlng.lat, e.latlng.lng, true); });
      set(SOHAG[0], SOHAG[1], false);
      setTimeout(function () { try { map.invalidateSize(); } catch (_) {} }, 250);
    }).catch(function () {
      var el = document.getElementById('sh_map');
      if (el) el.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#fca5a5;font-size:12.5px;text-align:center;padding:10px">الخريطة مش بتحمّل، اتأكد من النت وجرب تاني</div>';
    });
  }
  window.sohagBack = function () { home(); };
  window.sohagWa = function () {
    var c = document.getElementById('sh_wasame'), i = document.getElementById('sh_wa');
    if (i) i.style.display = (c && c.checked) ? 'none' : 'block';
  };
  window.sohagPay = function () {
    var v = (document.querySelector('input[name=sh_pay]:checked') || {}).value;
    var box = document.getElementById('sh_inst');
    if (box) box.style.display = (v === 'installment') ? 'block' : 'none';
  };
  var picked = [];
  window.sohagPickImgs = function (inp) {
    var files = Array.prototype.slice.call(inp.files || []);
    if (!files.length) return;
    if (files.length + picked.length > 6) { alert('٦ صور كتير'); files = files.slice(0, 6 - picked.length); }
    var box = document.getElementById('sh_thumbs');
    files.forEach(function (f) {
      var rd = new FileReader();
      rd.onload = function () {
        var im = new Image();
        im.onload = function () {
          var mx = 1000, w = im.width, h = im.height;
          if (w > mx || h > mx) { var s = Math.min(mx / w, mx / h); w = Math.round(w * s); h = Math.round(h * s); }
          var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
          cv.getContext('2d').drawImage(im, 0, 0, w, h);
          var data = cv.toDataURL('image/jpeg', 0.7);
          picked.push(data);
          if (box) box.innerHTML = picked.map(function (u, i) { return '<img src="' + u + '" style="width:100%;height:70px;object-fit:cover;border-radius:8px" alt="صورة ' + (i + 1) + '">'; }).join('');
          var pb = document.getElementById('sh_pickBtn');
          if (pb) pb.textContent = picked.length === 1 ? 'صورة واحدة مختارة — تغيير' : (picked.length + ' صور مختارة — تغيير');
        };
        im.src = rd.result;
      };
      rd.readAsDataURL(f);
    });
    inp.value = '';
  };
  function uploadImg(dataUrl) {
    var bin = atob(dataUrl.split(',')[1]);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    var name = 'a/' + Date.now() + '-' + Math.random().toString(36).slice(2) + '.jpg';
    var H = { apikey: KEY, Authorization: 'Bearer ' + KEY };
    return fetch(URL_ + '/storage/v1/object/upload/sign/sohag/' + name, {
      method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: '{}'
    }).then(function (r) { if (!r.ok) throw new Error(ERRMSG.IMG); return r.json(); })
    .then(function (j) {
      return fetch(URL_ + '/storage/v1' + j.url, { method: 'PUT', headers: { apikey: KEY, 'Content-Type': 'image/jpeg' }, body: arr });
    }).then(function (r) { if (!r.ok) throw new Error(ERRMSG.IMG); return URL_ + '/storage/v1/object/public/sohag/' + name; });
  }
  function val(id) { var e = document.getElementById(id); return e ? String(e.value || '').trim() : ''; }
  function err(t) { var e = document.getElementById('sh_err'); if (e) e.textContent = t; }
  window.sohagSubmit = function () {
    if (st.busy) return;
    var p = {
      type: val('sh_type'), area_name: val('sh_area'), name: val('sh_name'),
      phone: val('sh_phone'), whatsapp: ((document.getElementById('sh_wasame') || {}).checked ? val('sh_phone') : val('sh_wa')),
      unit_no: val('sh_unit'), area_size: val('sh_size'), area_unit: val('sh_unit2'),
      pay_mode: ((document.querySelector('input[name=sh_pay]:checked') || {}).value) || 'cash',
      down_payment: val('sh_down'), years: val('sh_years'), quarterly_installment: val('sh_q'),
      total_price: val('sh_total'), asking_price: val('sh_price'), location: val('sh_loc'),
      details: val('sh_det'), address: val('sh_addr'),
      negotiable: ((document.querySelector('input[name=sh_neg]:checked') || {}).value) === '1',
      video_url: val('sh_vid'), images: [],
      lat: (st.pin ? st.pin.lat : null), lng: (st.pin ? st.pin.lng : null)
    };
    if (!p.type) return err(ERRMSG.TYPE);
    if (!p.area_name) return err(ERRMSG.AREA);
    if (!p.name) return err(ERRMSG.NAME);
    if (!/^01[0-9]{9}$/.test(p.phone.replace(/\D/g, ''))) return err(ERRMSG.PHONE);
    if (p.whatsapp && !/^01[0-9]{9}$/.test(p.whatsapp.replace(/\D/g, ''))) return err(ERRMSG.WHATSAPP);
    if (!p.area_size) return err(ERRMSG.SIZE);
    if (!p.location) return err(ERRMSG.LOCATION);
    if (!st.pin || !st.pin.moved || typeof st.pin.lat !== 'number' || typeof st.pin.lng !== 'number') return err(ERRMSG.PIN);
    if (!p.asking_price) return err(ERRMSG.PRICE);
    if (p.pay_mode === 'installment') {
      if (!p.total_price) return err(ERRMSG.TOTAL);
      if (!p.down_payment) return err(ERRMSG.DOWN);
      if (!p.years) return err(ERRMSG.YEARS);
      if (!p.quarterly_installment) return err(ERRMSG.QUARTER);
    }
    if (p.video_url && !/(facebook\.com|fb\.watch|tiktok\.com|youtube\.com|youtu\.be)/i.test(p.video_url)) return err(ERRMSG.VIDEO);
    st.busy = true;
    err('');
    var btn = document.querySelector('#sohagModal button[onclick="sohagSubmit()"]');
    if (btn) { btn.textContent = 'جاري الإرسال…'; btn.disabled = true; }
    Promise.all(picked.map(uploadImg)).then(function (urls) {
      p.images = urls;
      return rpc('sohag_ad_create', { p: p, p_dev: devId() });
    }).then(function (r) {
      st.busy = false; picked = [];
      show('<div style="' + C + ';text-align:center">' +
        '<div style="font-size:40px">✅</div>' +
        '<div style="font-weight:900;font-size:16px;margin:8px 0">إعلانك اتبعت للمراجعة</div>' +
        '<div style="color:#93a7c2;font-size:13px;line-height:1.7">مش هيظهر في القسم غير بعد موافقة الإدارة.<br>رقم الإعلان: ' + (r && r.id ? r.id : '') + '</div>' +
        '<button type="button" onclick="sohagOpen()" style="' + B1 + ';margin-top:12px">رجوع للقسم</button></div>', 'تم الإرسال');
    }).catch(function (e) {
      st.busy = false;
      if (btn) { btn.textContent = 'إرسال للمراجعة'; btn.disabled = false; }
      err(e.message || 'حصل خطأ');
    });
  };

  /* ================= كارت الإعلان ================= */
  window.sohagOpenAd = function (id) {
    shPush('inner');
    var a = (st.ads || []).filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    var imgs = (a.images || []).map(function (u, i) { return '<img src="' + esc(u) + '" alt="صورة ' + (i + 1) + '" style="width:100%;height:150px;object-fit:cover;border-radius:12px">'; }).join('');
    var wa = (a.whatsapp || a.phone || '').replace(/\D/g, '').replace(/^0/, '');
    var rows = [
      ['النوع', a.type], ['المنطقة', a.area_name], ['القطعة/الوحدة', a.unit_no], ['المساحة', a.area_size ? a.area_size + ' ' + (a.area_unit || 'متر مربع') : ''],
      ['طريقة الدفع', a.pay_mode === 'installment' ? 'تقسيط' : 'كاش'],
      ['المقدم', a.down_payment ? money(a.down_payment) : ''], ['عدد السنين', a.years], ['القسط ربع السنوي', a.quarterly_installment ? money(a.quarterly_installment) : ''],
      ['السعر الإجمالي بالتقسيط', a.total_price ? money(a.total_price) : ''], ['السعر المطلوب', a.asking_price ? money(a.asking_price) : ''],
      ['قابل للتفاوض', a.negotiable ? 'قابل للتفاوض' : 'غير قابل للتفاوض'],
      ['لوكيشن المكان', a.location], ['العنوان', a.address], ['التفاصيل', a.details]
    ].filter(function (r) { return r[1]; }).map(function (r) {
      return '<div style="display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid #ffffff12"><span style="color:#93a7c2;font-size:12.5px">' + esc(r[0]) + '</span><span style="font-weight:800;font-size:13px;text-align:left">' + esc(r[1]) + '</span></div>';
    }).join('');
    show(
      '<div style="' + C + '"><div style="font-weight:900;font-size:17px">' + esc(a.name) + '</div>' +
      '<div style="color:' + GOLD + ';font-weight:900;margin-top:4px">' + money(a.asking_price) + '</div></div>' +
      (imgs ? '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + imgs + '</div>' : '') +
      '<div style="' + C + '">' + rows + '</div>' +
      '<a href="tel:' + esc(a.phone) + '" style="' + B1 + ';text-decoration:none;text-align:center">اتصل: ' + esc(a.phone) + '</a>' +
      (wa ? '<a href="https://wa.me/20' + esc(wa) + '" target="_blank" rel="noopener" style="' + B2 + ';text-decoration:none;text-align:center">واتساب</a>' : '') +
      (a.video_url ? '<a href="' + esc(a.video_url) + '" target="_blank" rel="noopener" style="' + B2 + ';text-decoration:none;text-align:center">فيديو العقار</a>' : '') +
      '<button type="button" onclick="sohagBack()" style="' + B2 + '">رجوع</button>', a.type + ' — ' + a.area_name);
  };

  /* ================= بانل المراجعة ================= */
  /* لوحة إدارة سوهاج — مستقلة، بنفس كلمة سر الإدارة (نفس إيميل الإدارة ونفس جلسة التطبيق) */
  var ADM_EMAIL = 'admin@sohag-new.app';
  var ADM_KEY = 'abuelhamd_cloud_auth';
  function admSession() { try { return JSON.parse(sessionStorage.getItem(ADM_KEY) || 'null'); } catch (e) { return null; } }
  function admSave(a) { try { sessionStorage.setItem(ADM_KEY, JSON.stringify(a)); } catch (e) {} }
  function admLogin(pw) {
    return fetch(URL_ + '/auth/v1/token?grant_type=password', {
      method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: ADM_EMAIL, password: pw })
    }).then(function (r) { if (!r.ok) throw new Error('كلمة السر غلط'); return r.json(); })
      .then(function (d) { var a = { access_token: d.access_token, refresh_token: d.refresh_token, expires_at: Date.now() + (d.expires_in || 3600) * 1000 }; admSave(a); return a.access_token; });
  }
  /* v404: _admin_ok في السيرفر بيقرا إيميل الأدمن من الـJWT بتاع الطلب، والبانل كان بيبعت
     المفتاح العام في الهيدر، فكل طلبات البانل (قايمة/موافقة/رفض/مناطق) كانت بترجع unauthorized.
     الحل: طلبات البانل تبعت جلسة الأدمن نفسها. باقي طلبات الموقع تفضل بالمفتاح العام. */
  function rpcAdm(fn, args) {
    var a = admSession();
    var tok = (a && a.access_token) ? a.access_token : KEY;
    return fetch(URL_ + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' },
      body: JSON.stringify(args || {})
    }).then(function (r) { return r.json().then(function (d) { if (!r.ok) { var m = (d && d.message) || ''; throw new Error(ERRMSG[m] || 'حصل خطأ، جرب تاني'); } return d; }); },
      function () { throw new Error(ERRMSG.NET); });
  }
  window.sohagAdmin = function () {
    shPush('inner');
    var a = admSession();
    if (!a) { admAskPass(); return; }
    show('<div style="' + C + ';text-align:center;color:#93a7c2">جاري التحميل…</div>', 'إدارة سوهاج');
    Promise.resolve(window.cloudGetToken ? window.cloudGetToken() : null).then(function (t) {
      /* v401: admLogin بيحفظ الجلسة في admSession()، والبانل كان بيقرا جلسة السحابة بس،
         فلو كلمة السر صح والجهاز مش داخل السحابة كان البانل يعيد الطلب في لوب. */
      if (!t && a && a.access_token) t = a.access_token;
      if (!t) { admAskPass(); return; }
      return rpcAdm('sohag_admin_list', { p_token: t }).then(function (rows) { drawAdmin(rows || [], t); });
    }).catch(function (e) { admAskPass(); });
  };
  function admAskPass(msg) {
    show('<div style="' + C + '">' +
      '<div style="font-weight:900;font-size:15px;margin-bottom:6px">دخول إدارة سوهاج</div>' +
      '<div style="color:#93a7c2;font-size:12px;margin-bottom:10px">بنفس كلمة سر الإدارة بتاعتك.</div>' +
      '<input id="shAdmPass" type="password" inputmode="text" autocomplete="current-password" placeholder="كلمة السر" style="' + IN + '">' +
      (msg ? '<div style="color:#fca5a5;font-size:12.5px;font-weight:800;margin-bottom:8px">' + esc(msg) + '</div>' : '') +
      '<button type="button" onclick="sohagAdminLogin()" style="' + B1 + '">دخول</button></div>', 'إدارة سوهاج');
    var i = document.getElementById('shAdmPass'); if (i) setTimeout(function () { i.focus(); }, 150);
  }
  window.sohagAdminLogin = function () {
    var i = document.getElementById('shAdmPass'); var pw = i ? i.value : '';
    if (!pw) { admAskPass('اكتب كلمة السر'); return; }
    admLogin(pw).then(function () { window.sohagAdmin(); }).catch(function (e) { admAskPass(e.message); });
  };
  window.sohagAdminAreas = function () {
    var t = window.__sohagAdminTok;
    rpcAdm('sohag_admin_areas', { p_token: t }).then(function (rows) { drawAdminAreas(rows || [], t); }).catch(function (e) { alert(e.message); });
  };
  function drawAdminAreas(rows, t) {
    /* v399: نفس القاعدة على لوحة إعلانات المناطق */
    rows = (rows || []).filter(function (x) { return (x.status || 'pending') === 'pending'; });
    window.__sohagAdminTok = t;
    var html = '<button type="button" onclick="sohagAdmin()" style="' + B2 + ';margin:0 0 10px">← إعلانات سوهاج</button>' +
      (rows.length ? rows.map(function (a) {
        var col = a.status === 'approved' ? '#16a34a' : a.status === 'rejected' ? '#dc2626' : a.status === 'hidden' ? '#64748b' : '#d97706';
        var lbl = { approved: 'معتمد', rejected: 'مرفوض', hidden: 'مخفي', pending: 'منتظر المراجعة' }[a.status] || a.status;
        return '<div style="' + C + '"><div style="font-weight:900;font-size:14px">' + esc(a.name) +
          ' <span style="background:' + col + ';color:#fff;border-radius:8px;padding:1px 7px;font-size:10.5px">' + lbl + '</span></div>' +
          '<div style="display:flex;gap:6px;margin-top:8px">' +
          '<button type="button" onclick="sohagAdminAreaSet(' + a.id + ',\'approved\')" style="' + B2 + ';width:auto;flex:1;margin:0;padding:9px">موافقة</button>' +
          '<button type="button" onclick="sohagAdminAreaSet(' + a.id + ',\'rejected\')" style="' + B2 + ';width:auto;flex:1;margin:0;padding:9px">رفض</button>' +
          '</div></div>';
      }).join('') : '<div style="' + C + ';text-align:center;color:#93a7c2">مفيش مناطق.</div>');
    show(html, 'مناطق سوهاج');
  }
  window.sohagAdminAreaSet = function (id, status) {
    var t = window.__sohagAdminTok;
    rpcAdm('sohag_admin_area_set', { p_token: t, p_id: id, p_status: status }).then(function () { window.sohagAdminAreas(); }).catch(function (e) { alert(e.message); });
  };
  function drawAdmin(rows, t) {
    /* v400 (طلب المالك ٧ ديسمبر ١:٣١م): جرس للمالك — إعلانات جديدة اتضافت من آخر مرة فتح، ومن أنهي قسم.
       للمالك/الأدمن بس (اللوحة أصلًا ورا كلمة سر)، ومفيش أي push لأن المفتاح الخاص مش موجود. */
    var _bell = '';
    try {
      var _appr = (rows || []).filter(function (x) { return x.status === 'approved'; });
      var _seen = [];
      try { _seen = JSON.parse(localStorage.getItem('sohag_seen_ads') || '[]') || []; } catch (e2) { _seen = []; }
      var _new = _appr.filter(function (x) { return _seen.indexOf(String(x.id)) < 0; });
      if (_seen.length && _new.length) {
        var _secs = [];
        _new.forEach(function (x) { var q = x.area_name || x.type || 'قسم'; if (_secs.indexOf(q) < 0) _secs.push(q); });
        _bell = '<div style="background:#0b2a1b;border:1px solid #16a34a;border-radius:12px;padding:10px;margin:0 0 10px;color:#86efac;font-weight:900;font-size:13px;line-height:1.7"><i class="fa-solid fa-bell" aria-hidden="true"></i> ' + _new.length + ' إعلان جديد اتضاف' + (_secs.length ? ' — في: ' + _secs.slice(0, 4).map(esc).join('، ') : '') + '</div>';
      }
      try { localStorage.setItem('sohag_seen_ads', JSON.stringify(_appr.map(function (x) { return String(x.id); }))); } catch (e3) { }
    } catch (e4) { }
    /* v399 (طلب المالك ٦ ديسمبر ٨:٢١م): اللوحة تعرض المنتظر بس — المعتمد والمرفوض يخرجوا منها على طول */
    rows = (rows || []).filter(function (x) { return (x.status || 'pending') === 'pending'; });
    window.__sohagAdminRows = rows; window.__sohagAdminTok = t;
    if (!rows.length) { show(_bell + '<div style="' + C + ';text-align:center;color:#93a7c2">مفيش إعلانات.</div>', 'مراجعة إعلانات سوهاج'); return; }
    var html = _bell + rows.map(function (a) {
      var col = a.status === 'approved' ? '#16a34a' : a.status === 'rejected' ? '#dc2626' : a.status === 'hidden' ? '#64748b' : '#d97706';
      var lbl = { approved: 'معتمد', rejected: 'مرفوض', hidden: 'مخفي', pending: 'منتظر المراجعة' }[a.status] || a.status;
      var img = (a.images && a.images[0]) ? '<img src="' + esc(a.images[0]) + '" style="width:64px;height:64px;object-fit:cover;border-radius:10px;flex:none">' : '<div style="width:64px;height:64px;border-radius:10px;background:#0f1d31;flex:none"></div>';
      return '<div style="' + C + '"><div style="display:flex;gap:10px">' + img +
        '<div style="flex:1"><div style="font-weight:900;font-size:14px">' + esc(a.name) + ' <span style="background:' + col + ';color:#fff;border-radius:8px;padding:1px 7px;font-size:10.5px">' + lbl + '</span></div>' +
        '<div style="color:#93a7c2;font-size:12px;margin-top:3px">' + esc(a.type) + ' — ' + esc(a.area_name) + ' — ' + money(a.asking_price) + '</div>' +
        '<div style="color:#93a7c2;font-size:11.5px;margin-top:2px">' + esc(a.phone) + '</div></div></div>' +
        '<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">' +
        '<button type="button" onclick="sohagAdminSet(' + a.id + ',\'approved\')" style="' + B2 + ';width:auto;flex:1;margin:0;padding:9px">موافقة</button>' +
        '<button type="button" onclick="sohagAdminSet(' + a.id + ',\'rejected\')" style="' + B2 + ';width:auto;flex:1;margin:0;padding:9px">رفض</button>' +
        '<button type="button" onclick="sohagAdminSet(' + a.id + ',\'hidden\')" style="' + B2 + ';width:auto;flex:1;margin:0;padding:9px">إخفاء</button>' +
        '</div></div>';
    }).join('');
    show('<button type="button" onclick="sohagAdminAreas()" style="' + B2 + ';margin:0 0 10px">الموافقة على المناطق ←</button>' + html, 'إعلانات سوهاج');
  }
  window.sohagAdminSet = function (id, status) {
    var t = window.__sohagAdminTok;
    rpcAdm('sohag_admin_set', { p_token: t, p_id: id, p_status: status }).then(function () { window.sohagAdmin(); })
      .catch(function (e) { alert(e.message); });
  };
  /* ================= إشعارات Web Push (VAPID) ================= */
  /* المفتاح العام بس اللي في الكود. المفتاح الخاص برة الريبو. */
  var VAPID_PUB = 'BEl01ufJ98Ed7sDOTh9H_rXA7bVZhIoPnEEEVccKuNmh0OaRi3inUGhcxrWZYOfg2HsoN7Z5mr5kvLzi2yDrIFE';
  function pushState_() { try { return localStorage.getItem('sohag_push') || ''; } catch (_) { return ''; } }
  function pushSet_(v) { try { localStorage.setItem('sohag_push', v); } catch (_) {} }
  function b64u(s) {
    var p = '='.repeat((4 - s.length % 4) % 4);
    var b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/'));
    var a = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    return a;
  }
  function pushSupported() { return ('serviceWorker' in navigator) && ('PushManager' in window) && ('Notification' in window); }
  /* ٦٠٩: متصفحات فيسبوك/انستجرام/تيك توك الداخلية مفيهاش بوش أصلاً — البانر بيسيب العميل يكمل،
     ومفيش قفل للتطبيق. لو الاشتراك نفسه بيرمي NotSupportedError نعتبرها نفس الحالة. */
  function isNotSupported(err) {
    var n = (err && err.name) || '', m = String((err && err.message) || '');
    return n === 'NotSupportedError' || /NotSupported|not supported/i.test(m);
  }
  function pushGaveUp() {
    try { return sessionStorage.getItem('sohag_push_skip_session') === '1'; } catch (e) { return false; }
  }
  window.sohagPushGiveUp = function () {
    try { var b = document.getElementById('shPushAsk'); if (b) b.remove(); } catch (e) {}
    try { sessionStorage.setItem('sohag_push_skip_session', '1'); } catch (e) {}
  };
  function swReg() {
    return navigator.serviceWorker.register('sw.js', { scope: './' })
      .then(function () { return navigator.serviceWorker.ready; });
  }
  /* ٦١٠: الاشتراك بيتكتب في push_subscriptions — نفس الجدول اللي notify-listing بيبعت منه.
     role='sohag_banner' عشان نعرف مين جه من بانر سوهاج. الجدول عنده anon INSERT بس،
     فالكتابة إدخال عادي والتكرار (409) يعتبر نجاح. */
  function pushSave(sub) {
    var j = sub.toJSON ? sub.toJSON() : sub;
    var body = {
      endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth,
      role: 'sohag_banner',
      ua: String(navigator.userAgent || '').slice(0, 180)
    };
    return fetch(URL_ + '/rest/v1/push_subscriptions', {
      method: 'POST',
      headers: {
        apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify(body)
    }).then(function (r) {
      if (r.ok || r.status === 409) return true;
      throw new Error('SUB');
    });
  }
  /* بيتنادى من زرار — الإذن بيطلب بضغطة من المستخدم بس، مش أول ما التطبيق يفتح */
  window.sohagPushEnable = function () {
    if (!pushSupported()) { window.sohagPushGiveUp(); return; }
    var rq;
    try { rq = Notification.requestPermission(); } catch (e) {
      if (isNotSupported(e)) { window.sohagPushGiveUp(); return; }
      alert('معرفناش نطلب إذن الإشعارات، جرب تاني.'); return;
    }
    rq.then(function (perm) {
      if (perm !== 'granted') {
        pushSet_('denied');
        try { var b = document.getElementById('shPushAsk'); if (b) b.remove(); } catch (e) {}
        if (perm === 'denied') { window.sohagPushSteps(); }
        setTimeout(function () { try { window.sohagPushPrompt(); } catch (e) {} }, 400);
        return;
      }
      return swReg().then(function (reg) {
        return reg.pushManager.getSubscription().then(function (old) { return old; })
          .then(function (old) {
            return old || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID_PUB) });
          }).then(function (sub) { return pushSave(sub).then(function () { pushSet_('on'); }); });
      }).then(function () {
        try { var b = document.getElementById('shPushAsk'); if (b) b.remove(); } catch (e) {}
        alert('تم تفعيل إشعارات سوهاج ✔'); loadAds();
      })
        .catch(function (err) {
          if (isNotSupported(err)) { window.sohagPushGiveUp(); return; }
          alert('معرفناش نفعّل الإشعارات، جرب تاني.');
        });
    });
  };
  /* ٦٠٧: الإشعارات إجبارية — مفيش «مش دلوقتي» ومفيش تخطي، البانر بيفضل لحد ما الإذن يتفتح */
  window.sohagPushSteps = function () {
    try {
      var old = document.getElementById('shPushSteps');
      if (old) old.remove();
      var m = document.createElement('div');
      m.id = 'shPushSteps';
      m.dir = 'rtl';
      m.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(3,8,16,.82);display:flex;align-items:center;justify-content:center;padding:18px;font-family:Cairo,sans-serif';
      m.innerHTML = '<div style="background:#0b1626;border:1px solid #c9a24a66;border-radius:18px;padding:16px;max-width:360px;width:100%;color:#e8eefc">'
        + '<div style="font-weight:900;font-size:15px;margin-bottom:10px">إزاي تفتح الإشعارات في كروم؟</div>'
        + '<div style="font-size:13px;font-weight:700;line-height:2">١) اضغط على <b>القفل</b> اللي جنب عنوان الموقع فوق.<br>'
        + '٢) اختار <b>إعدادات الموقع</b>.<br>'
        + '٣) اختار <b>الإشعارات</b>.<br>'
        + '٤) اختار <b>سماح</b>.<br>'
        + '٥) ارجع للتطبيق واضغط <b>«فعّل الإشعارات»</b> تاني.</div>'
        + '<button type="button" id="shPushStepsOk" style="width:100%;margin-top:14px;background:#e8c658;color:#0b1626;border:0;border-radius:12px;padding:12px;font:900 13.5px Cairo,sans-serif;cursor:pointer">فهمت، هروح أفتحها</button>'
        + '</div>';
      document.body.appendChild(m);
      document.getElementById('shPushStepsOk').onclick = function () { m.remove(); };
    } catch (e) {}
  };
  function closeAsk() {
    try { localStorage.setItem('sh_push_ask_off', '1'); } catch (e) {}
    try { var b = document.getElementById('shPushAsk'); if (b) b.remove(); } catch (e) {}
    try { document.body.style.removeProperty('padding-bottom'); } catch (e) {}
  }
  window.closePushAsk = closeAsk;
  window.sohagPushPrompt = function () {
    try {
      try { if (localStorage.getItem('sh_push_ask_off') === '1') { var gg = document.getElementById('shPushAsk'); if (gg) gg.remove(); return; } } catch (e) {}
      if (!pushSupported() || pushGaveUp()) { var g = document.getElementById('shPushAsk'); if (g) g.remove(); return; }
      var perm = 'default';
      try { perm = Notification.permission; } catch (e) {}
      if (perm === 'granted') { var x = document.getElementById('shPushAsk'); if (x) x.remove(); return; }
      if (document.getElementById('shPushAsk')) return;
      var denied = perm === 'denied';
      var w = document.createElement('div');
      w.id = 'shPushAsk';
      w.dir = 'rtl';
      /* ٦١٥: البانر بقى رفيع وفوق الشريط السفلي — مايغطيش التنقل ولا أزرار الكروت */
      /* ٦٢٦: رجعنا لموضعه الآمن القديم (فوق البار السفلي) لحد ما النسخة الرفيعة تتأكد على الستيدج */
      w.style.cssText = 'position:relative;left:auto;right:auto;bottom:auto;z-index:1;margin:6px;background:#0b1626;color:#fff;border:1px solid #c9a24a66;border-radius:14px;padding:5px 9px;box-shadow:none;font-family:Cairo,sans-serif';
      var head = '<div style="font-weight:900;font-size:11.5px;line-height:1.3;margin-bottom:1px">الإشعارات مطلوبة للتطبيق</div>';
      if (denied) {
        w.innerHTML = '<div style="display:flex;align-items:center;gap:8px">'
          + '<span style="flex:1;min-width:0;color:#fca5a5;font-size:12px;font-weight:800;line-height:1.35">الإشعارات مقفولة من إعدادات المتصفح</span>'
          + '<button type="button" id="shPushStepsBtn" style="flex:0 0 auto;background:#16273f;color:#e6c36a;border:1px solid #c9a24a66;border-radius:9px;padding:7px 10px;font:900 12px Cairo,sans-serif;cursor:pointer">الخطوات</button>'
          + '</div>';
      } else {
        /* ٦٥٠: سطر واحد رفيع — اسم التطبيق لازم يفضل أول حاجة والزائر ميزعلش */
        w.innerHTML = '<div style="display:flex;align-items:center;gap:8px">'
          + '<span style="flex:1;min-width:0;color:#cbd5e1;font-size:11px;font-weight:800;line-height:1.35"><i class="fa-solid fa-bell" aria-hidden="true"></i> فعّل الإشعارات يوصلك أول ما ينزل إعلان جديد</span>'
          + '<button type="button" id="shPushYes" style="flex:0 0 auto;background:#e8c658;color:#0b1626;border:0;border-radius:9px;padding:7px 12px;font:900 11.5px Cairo,sans-serif;cursor:pointer">فعّل</button>'
          + '</div>';
      }
      try { var hdr = document.querySelector('header'); if (hdr && hdr.parentElement) hdr.insertAdjacentElement('afterend', w); else document.body.appendChild(w); } catch (e) { document.body.appendChild(w); }
      /* ٦١٨: زر إغلاق + إزاحة للصفحة + ما يظهرش تاني بعد القفل */
      try {
        var xb = document.createElement('button');
        xb.type = 'button'; xb.id = 'shPushClose'; xb.setAttribute('aria-label', 'إغلاق');
        xb.innerHTML = '×';
        xb.style.cssText = 'position:absolute;top:2px;left:4px;width:32px;height:32px;border:0;background:transparent;color:#cbd5e1;font:900 18px Cairo,sans-serif;cursor:pointer;line-height:1;z-index:2';
        xb.onclick = function () { closeAsk(); };
        w.appendChild(xb);
        /* 802: زر × (على الشمال) كان فوق «الخطوات»/«فعّل» فالكلمة بقت «الخطو×ات».
           إزاحة على جهة النهاية في RTL بتخلي محتوى الصف يبدأ بعد الـ×. */
        try { w.style.paddingLeft = '54px'; } catch (ePX) { }
        /* ٦٢١: الصفحة فيها padding-bottom بـ!important للبار السفلي — لازم نفس الأولوية */
        setTimeout(function () { try { document.body.style.setProperty('padding-bottom', (w.getBoundingClientRect().height + 18) + 'px', 'important'); } catch (e) {} }, 60);
      } catch (e) {}
      document.getElementById('shPushYes').onclick = function () { window.sohagPushEnable(); };
      var sb = document.getElementById('shPushStepsBtn');
      if (sb) sb.onclick = function () { window.sohagPushSteps(); };
    } catch (e) {}
  };
  (function () {
    var fired = false;
    function once() {
      if (fired) return; fired = true;
      try {
        if (Notification.permission === 'default') {
          Notification.requestPermission().catch(function (err) { if (isNotSupported(err)) window.sohagPushGiveUp(); });
        }
      } catch (e) { if (isNotSupported(e)) window.sohagPushGiveUp(); }
      setTimeout(function () { try { window.sohagPushPrompt(); } catch (e) {} }, 6500);
    }
    ['click', 'touchstart', 'keydown'].forEach(function (ev) {
      window.addEventListener(ev, once, { once: true, passive: true });
    });
    setTimeout(function () { try { window.sohagPushPrompt(); } catch (e) {} }, 7000);
    setTimeout(function () { try { healOldSub(); } catch (e) {} }, 2000);
  })();
  /* ٦١٠: إصلاح تلقائي للاشتراك القديم — أي اشتراك اتعمل بمفتاح VAPID قديم بيتبدّل
     بالمفتاح الحالي من غير أي سؤال أو رسالة للمستخدم، والصف الجديد بيتكتب في push_subscriptions. */
  function sameKey(buf) {
    try {
      var want = b64u(VAPID_PUB);
      if (!buf) return false;
      var have = new Uint8Array(buf);
      if (have.length !== want.length) return false;
      for (var i = 0; i < have.length; i++) { if (have[i] !== want[i]) return false; }
      return true;
    } catch (e) { return false; }
  }
  function healOldSub() {
    try {
      if (!pushSupported()) return;
      if (Notification.permission !== 'granted') return;
      navigator.serviceWorker.ready.then(function (reg) {
        return reg.pushManager.getSubscription().then(function (sub) {
          /* ٦١١: إذن مفتوح ومفيش اشتراك أصلاً (مسح كاش / تصفير) → يشترك صامت من غير سؤال */
          if (!sub) {
            return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID_PUB) })
              .then(function (ns) { return pushSave(ns).then(function () { try { pushSet_('on'); } catch (e) {} }); });
          }
          if (sameKey(sub.options && sub.options.applicationServerKey)) return;
          var oldEp = String(sub.endpoint || '');
          return sub.unsubscribe().then(function () {
            return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID_PUB) });
          }).then(function (ns) {
            return pushSave(ns).then(function () {
              try { pushSet_('on'); } catch (e) {}
              try { console.log('push healed ' + oldEp.slice(-8) + ' -> ' + String(ns.endpoint).slice(-8)); } catch (e) {}
            });
          });
        });
      }).catch(function () {});
    } catch (e) {}
  }
  window.sohagPushOff = function () {
    swReg().then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) {
      if (sub) return sub.unsubscribe();
    }).then(function () { pushSet_(''); loadAds(); }).catch(function () {});
  };
  function sohagPushCard() {
    if (!pushSupported() || pushGaveUp()) return '';
    if (pushState_() === 'on') {
      return '<div style="' + C + ';display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px">' +
        '<span style="color:#86efac;font-weight:900;font-size:12.5px">إشعارات سوهاج مفعّلة ✔</span>' +
        '<button type="button" onclick="sohagPushOff()" style="background:none;border:0;color:#93a7c2;font-weight:800;font-size:11.5px;cursor:pointer;font-family:inherit">إيقاف</button></div>';
    }
    /* ٦٠٧: الإشعارات إجبارية — الكارت بيفضل لحد ما الإذن يتفتح، ومفيش تخطي */
    var perm = 'default';
    try { perm = Notification.permission; } catch (e) {}
    var denied = perm === 'denied';
    var body = denied
      ? '<div style="color:#fca5a5;font-size:12.5px;font-weight:900;line-height:1.8">الإشعارات مطلوبة للتطبيق، وهي مقفولة للموقع ده من إعدادات المتصفح. لازم تفتحها عشان يوصلك أي إعلان جديد.</div>'
        + '<button type="button" onclick="sohagPushSteps()" style="width:100%;margin-top:8px;background:#16273f;color:#e6c36a;border:1px solid #c9a24a66;border-radius:12px;padding:10px;font:900 12.5px Cairo,sans-serif;cursor:pointer">خطوات فتح الإشعارات</button>'
      : '<div style="color:#cbd5e1;font-size:12.5px;font-weight:800;line-height:1.7">الإشعارات مطلوبة للتطبيق. فعّلها عشان يوصلك أول ما ينزل إعلان جديد في القسم.</div>';
    return '<div style="' + C + ';padding:12px">' + body +
      '<button type="button" onclick="sohagPushEnable()" style="' + B2 + '"><i class="fa-solid fa-bell" aria-hidden="true"></i> فعّل إشعارات سوهاج</button></div>';
  }

  /* فتح الإعلان نفسه من الإشعار: ?sh_ad=<id> */
  window.sohagDeepAd = function (id) {
    window.sohagOpen();
    var t = setInterval(function () {
      if (st.ads && st.ads.length) {
        clearInterval(t);
        var hit = st.ads.filter(function (x) { return x.id === id; });
        if (hit.length) window.sohagOpenAd(id);
      }
    }, 400);
    setTimeout(function () { clearInterval(t); }, 15000);
  };
  function shDeepFromUrl(u) {
    var m = /[?&]sh_ad=(\d+)/.exec(String(u || ''));
    if (m) window.sohagDeepAd(parseInt(m[1], 10));
  }
  try {
    if (navigator.serviceWorker) {
      navigator.serviceWorker.addEventListener('message', function (e) {
        if (e.data && e.data.sh_open_url) shDeepFromUrl(e.data.sh_open_url);
      });
    }
  } catch (_) {}
  window.addEventListener('load', function () { shDeepFromUrl(location.href); });

  /* ================= v445 (اختيار المالك ١١ ديسمبر ٢٠٢٦): كارت الإشعار العريض ================= */
  function nAr(v) { return String(v == null ? '' : v).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function nMoney(v) { if (v == null || v === '') return ''; var n = String(v).replace(/[^0-9]/g, ''); if (!n) return ''; return nAr(String(Number(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '٬')) + ' ج.م'; }
  function shNId(rec) {
    var s = String((rec && (rec.url || rec.ref || '')) || '');
    var m = /prop-(\d+)/.exec(s) || /[?&]sh_ad=(\d+)/.exec(s);
    return m ? m[1] : null;
  }
  window.shNotifCard = function (rec) {
    try {
      var old = document.getElementById('shNC'); if (old) old.remove();
      if (!rec) return;
      var box = document.createElement('div');
      box.id = 'shNC';
      box.style.cssText = 'position:fixed;left:10px;right:10px;bottom:12px;z-index:2147483000;display:flex;flex-direction:row-reverse;gap:12px;background:#fff;color:#0f172a;border-radius:14px;overflow:hidden;box-shadow:0 10px 30px #000a;direction:rtl;font-family:Cairo,Tahoma,Arial,sans-serif';
      box.innerHTML = '<div style="width:120px;flex:0 0 120px;background:#e2e8f0;overflow:hidden;align-self:stretch;min-height:120px"><img id="shNImg" alt="" style="width:100%;height:100%;object-fit:cover;display:block"></div>' +
        '<div style="padding:10px 10px 10px 4px;display:flex;flex-direction:column;justify-content:space-between;min-width:0;flex:1;gap:6px">' +
          '<div style="min-width:0">' +
            '<div id="shNT" style="font-size:13px;font-weight:900;line-height:1.45;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical"></div>' +
            '<div id="shNM" style="font-size:11px;color:#475569;font-weight:700;margin-top:2px"></div>' +
          '</div>' +
          '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
            '<div id="shNP" style="font-size:14px;font-weight:900;color:#0f766e;white-space:nowrap;margin-inline-end:auto"></div>' +
            '<button id="shNB" style="background:#0b1729;color:#e6c36a;font-weight:900;font-size:12px;border:0;border-radius:10px;padding:8px 14px;cursor:pointer">شوف الإعلان</button>' +
            '<button id="shNX" style="background:#f1f5f9;color:#334155;font-weight:900;font-size:15px;border:0;border-radius:10px;padding:6px 12px;cursor:pointer">×</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(box);
      document.getElementById('shNT').textContent = rec.title || 'إعلان جديد';
      document.getElementById('shNX').onclick = function () { try { localStorage.setItem('sh_notif_off', String((rec && rec.at) || Date.now())); } catch (e) { } box.remove(); };
      var id = shNId(rec);
      document.getElementById('shNB').onclick = function () { try { if (id) window.sohagDeepAd(id); } catch (e) { } box.remove(); };
      /* لو الإشعار نفسه شايل بيانات الإعلان (img/name/price/meta) بنستخدمها من غير نداء شبكة */
      if (rec.img || rec.name || rec.price || rec.meta) {
        if (rec.img) document.getElementById('shNImg').src = rec.img;
        if (rec.name) document.getElementById('shNT').textContent = rec.name;
        if (rec.meta) document.getElementById('shNM').textContent = rec.meta;
        if (rec.price) document.getElementById('shNP').textContent = nMoney(rec.price);
      }
      if (!id) return;
      rpc('sohag_ads_list', { p_type: '', p_area: '' }).then(function (list) {
        var a = pubOnly(list).filter(function (x) { return String(x.id) === String(id); })[0];
        if (!a) return;
        var im = (a.images && a.images[0]) || '';
        if (im) document.getElementById('shNImg').src = im;
        document.getElementById('shNT').textContent = a.name || rec.title || '';
        var meta = [a.location || a.area_name, (a.area_size ? nAr(a.area_size) + ' ' + (a.area_unit || 'م²') : '')].filter(Boolean).join(' · ');
        document.getElementById('shNM').textContent = meta;
        document.getElementById('shNP').textContent = nMoney(a.total_price || a.asking_price);
      }).catch(function () { });
    } catch (e) { }
  };
  /* إشعار وصل والتطبيق مفتوح */
  try {
    if (navigator.serviceWorker) {
      navigator.serviceWorker.addEventListener('message', function (e) {
        if (e.data && e.data.sh_notif) { try { window.shNotifCard(e.data.sh_notif); } catch (er) { } }
      });
    }
  } catch (_) { }
  /* إشعار وصل والتطبيق مقفول: الكارت يظهر أول ما الصفحة تفتح — آخر ٢٤ ساعة، وما اتدفعش × */
  window.addEventListener('load', function () {
    try {
      if (!window.caches) return;
      caches.open('sh-push-log').then(function (c) { return c.keys(); }).then(function (keys) {
        if (!keys || !keys.length) return;
        var last = keys.map(function (k) { var m = /\/__push\/(\d+)/.exec(String(k.url)); return m ? Number(m[1]) : 0; }).sort(function (a, b) { return b - a; })[0];
        if (!last || (Date.now() - last) > 86400000) return;
        var off = Number(localStorage.getItem('sh_notif_off') || 0);
        if (off >= last) return;
        return caches.open('sh-push-log').then(function (c) { return c.match('/__push/' + last); })
          .then(function (r) { return r ? r.json() : null; })
          .then(function (rec) { if (rec) window.shNotifCard(rec); });
      }).catch(function () { });
    } catch (e) { }
  });
})();
