/* ١٣٠٠ — قاعدة العرض اللي المالك قالها ٢٥ ديسمبر ٢٠٢٦ ٥:٠٦ص:
   (١) السعر يظهر لأي حد عامل تسجيل عادي — مش للزائر اللي مش مسجل.
   (٢) لوكيشن القطعة للمشتركين في القسم الذهبي فقط، وعليه تاج على الكارت إنه حصري للمشتركين.
   (٣) لينك اللوكيشن بيتجاب من خريطة القسم الذهبي (المنطقة + رقم القطعة) وبيتحط في الإعلان.
   السكربت ده بيقفل اللوكيشن لغير المشتركين ويحط التاج — ومش بيلمس الأسعار (بوابة السعر موجودة في custgate). */
(function () {
  'use strict';
  var MAP_BASE = 'https://sohag-properties.github.io/';
  function gold() { try { return !!(sessionStorage.getItem('prem_tok') || localStorage.getItem('prem_tok')); } catch (e) { return false; } }
  function reg() { try { return !!(window.priceVisible && window.priceVisible()); } catch (e) { return false; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var BADGE_LOCK = '<span data-locbadge="1" style="display:inline-flex;align-items:center;gap:4px;background:#0b1626;color:#E6C36A;border:1px solid #c9a24a;font:900 10px/1.4 Cairo,sans-serif;padding:3px 8px;border-radius:999px;white-space:nowrap"><i class="fa-solid fa-lock" style="font-size:9px"></i> لوكيشن حصري للمشتركين</span>';
  var BADGE_SUB = '<span data-locbadge="1" style="display:inline-flex;align-items:center;gap:4px;background:linear-gradient(90deg,#8a6d1f,#e8c658);color:#0b1626;border:1px solid #e8c658;font:900 10px/1.4 Cairo,sans-serif;padding:3px 8px;border-radius:999px;white-space:nowrap"><i class="fa-solid fa-location-dot" style="font-size:9px"></i> لوكيشن المشتركين</span>';
  var PILL_ARTICLE = /<span class="bg-amber-100 text-amber-900 px-2\.5 py-0\.5 rounded-full">[^<]*<\/span>/g;

  /* ===== (٣) لينك اللوكيشن من خريطة القسم الذهبي ===== */
  function det(p) {
    if (!p) return {};
    return p.distinguishedVillaAptDetails || p.apartmentUnitDetails || p.smallInvestorDetails || p.mallDetails || {};
  }
  function plotOf(p) {
    if (!p) return '';
    var d = det(p);
    var c = [p.plotNo, p.plot, p.plotNumber, p.secretNumber, d.plotNo, d.buildingOrPlot, p.unitNo, d.unitNo];
    for (var i = 0; i < c.length; i++) { var v = String(c[i] == null ? '' : c[i]).trim(); if (v && v !== '0') return v; }
    return '';
  }
  function zoneOf(p) {
    if (!p) return '';
    var d = det(p);
    var z = String(d.mujawara || p.zone || p.location || '').trim();
    var m = z.match(/مجاور[ةه]\s*[0-9\u0660-\u0669]+/);
    return m ? m[0].replace('مجاوره', 'مجاورة') : z;
  }
  window.sohagPlotOf = plotOf; window.sohagZoneOf = zoneOf;
  window.sohagMapLink = function (p) {
    var z = zoneOf(p), n = plotOf(p);
    if (!n) return '';
    return MAP_BASE + '?prem=1&z=' + encodeURIComponent(z) + '&p=' + encodeURIComponent(n);
  };

  /* ===== مودال بسيط (نفس شكل مودال القسم الذهبي) ===== */
  function modal(title, body, btnText, btnFn) {
    var old = document.getElementById('locGateModal'); if (old) old.remove();
    var d = document.createElement('div');
    d.id = 'locGateModal'; d.dir = 'rtl';
    d.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:rgba(3,8,16,.86);display:flex;align-items:center;justify-content:center;padding:18px;font-family:Cairo,sans-serif';
    d.innerHTML = '<div style="width:100%;max-width:360px;background:#0b1626;border:1px solid #c9a24a66;border-radius:18px;padding:16px;color:#e2e8f0;text-align:center">'
      + '<div style="font-size:15px;font-weight:900;color:#E6C36A;margin-bottom:8px">' + esc(title) + '</div>'
      + '<div style="font-size:12.5px;line-height:1.9;color:#cbd5e1">' + esc(body) + '</div>'
      + '<div style="display:flex;gap:8px;margin-top:14px">'
      + '<button type="button" id="lgOk" style="flex:1;min-height:44px;border:0;border-radius:12px;background:#e8c658;color:#0b1626;font:900 12.5px Cairo,sans-serif;cursor:pointer">' + esc(btnText || 'تمام') + '</button>'
      + '<button type="button" id="lgClose" style="flex:1;min-height:44px;border:1px solid #334155;border-radius:12px;background:#16273f;color:#cbd5e1;font:900 12.5px Cairo,sans-serif;cursor:pointer">إغلاق</button>'
      + '</div></div>';
    document.body.appendChild(d);
    d.querySelector('#lgClose').onclick = function () { d.remove(); };
    d.querySelector('#lgOk').onclick = function () { if (btnFn) { d.remove(); btnFn(); } else d.remove(); };
    d.onclick = function (e) { if (e.target === d) d.remove(); };
  }
  window.sohagLocGateModal = modal;

  /* ===== (٢) تاج الكارت + قفل اللوكيشن ===== */
  function patchRender() {
    if (typeof window.createPropertyCardHTML !== 'function' || window.__loc1300) return;
    var orig = window.createPropertyCardHTML;
    window.createPropertyCardHTML = function (item) {
      var g = gold(), it = item;
      if (!g && item && item.location) { try { it = Object.assign({}, item); it.location = 'لوكيشن المشتركين'; } catch (e) { it = item; } }
      var h = orig.call(this, it);
      try {
        if (!g) {
          h = h.replace(PILL_ARTICLE, BADGE_LOCK);
          h = h.replace(/<div class="text-xs font-black text-gold-300">[^<]*<\/div>/g, '<div class="text-xs font-black text-gold-300">لوكيشن المشتركين</div>');
        } else {
          h = h.replace(PILL_ARTICLE, function (m) { return m + BADGE_SUB; });
        }
      } catch (e) { }
      return h;
    };
    window.__loc1300 = 1;
  }

  /* مسحة على الكروت المرسومة فعلًا (الرئيسية hb-card + شبكة الإعلانات) */
  function sweep() {
    try {
      var g = gold();
      var badge = g ? BADGE_SUB : BADGE_LOCK;
      [].forEach.call(document.querySelectorAll('.hb-card'), function (c) {
        if (c.querySelector('[data-locbadge]')) return;
        var row = c.querySelector('.hb-bd .flex.flex-wrap');
        if (!row) return;
        if (!g) [].forEach.call(row.querySelectorAll('.hb-pill.bg-amber-100'), function (p) { p.remove(); });
        row.insertAdjacentHTML('afterbegin', badge);
      });
      [].forEach.call(document.querySelectorAll('article[data-pid]'), function (a) {
        if (a.querySelector('[data-locbadge]')) return;
        var pill = a.querySelector('span.bg-amber-100');
        if (!pill || !pill.parentNode) return;
        var host = pill.parentNode;
        if (!g) pill.remove();
        host.insertAdjacentHTML('afterbegin', badge);
      });
      /* أي بيل لوكيشن لسه ظاهر لمشترك ذهبي؟ التاج لازم يبقى موجود على كل كارت فيه لوكيشن */
    } catch (e) { }
  }

  /* ===== زرار لوكيشن القطعة: للمشترك بيفتح خريطة القسم الذهبي على القطعة، ولغيره رسالة ===== */
  function patchButton() {
    if (typeof window.showPlotLocation !== 'function' || window.__locBtn1300) return;
    var orig = window.showPlotLocation;
    window.showPlotLocation = function (id) {
      var p = null;
      try { var _pp = propsList(); p = _pp.filter(function (x) { return String(x.id) === String(id); })[0] || null; } catch (e) { }
      if (!gold()) {
        modal('لوكيشن القطعة', 'لوكيشن القطعة لمشتركي القسم الذهبي فقط. اشترك في الخدمات الذهبية وشوف مكان القطعة على خريطة المدينة.', 'اشترك في القسم الذهبي', function () {
          try { if (window.premOpen) window.premOpen(); } catch (e) { }
        });
        return;
      }
      /* لو مفيش رقم قطعة/منطقة بنسيب الأصلي يتصرف (هو بيقول «لسه مش متحدد») */
      return orig.apply(this, arguments);
    };
    window.__locBtn1300 = 1;
  }

  /* ===== لينك مباشر للإعلان: ?prem=1&z=<منطقة>&p=<قطعة> ===== */
  function deepLink() {
    try {
      var q = new URLSearchParams(location.search);
      if (q.get('prem') !== '1') return;
      var z = q.get('z') || '', n = q.get('p') || '';
      if (!n) return;
      if (!gold()) {
        setTimeout(function () { modal('لوكيشن القطعة', 'لينك اللوكيشن ده لمشتركي القسم الذهبي فقط. اشترك في الخدمات الذهبية وشوف مكان القطعة على خريطة المدينة.', 'اشترك في القسم الذهبي', function () { try { if (window.premOpen) window.premOpen(); } catch (e) { } }); }, 1200);
        return;
      }
      setTimeout(function () {
        try { if (window.premOpen) window.premOpen(); } catch (e) { }
        setTimeout(function () {
          try { if (window.premMap) window.premMap(); } catch (e) { }
          setTimeout(function () { try { if (window.premFindInZone) window.premFindInZone(z, n); } catch (e) { } }, 800);
        }, 700);
      }, 900);
    } catch (e) { }
  }

  /* ===== تقرير: إعلانات منشورة من غير لوكيشن على خريطة القسم الذهبي ===== */
  window.sohagLocAudit = function () {
    var out = { total: 0, withPlot: 0, missing: [], areas: [] };
    try {
      var A = window.__premAreasAll || [];
      out.areas = A.map(function (a) { return a && a.name; });
      var props = propsList();
      out.total = props.length;
      props.forEach(function (p) {
        var n = plotOf(p), z = zoneOf(p);
        var area = A.filter(function (a) { return a && String(a.name).trim() === String(z).trim(); })[0];
        var found = false;
        if (area && area.p) { found = !!area.p.filter(function (x) { return String(x[0]) === String(n); })[0]; }
        if (n && found) out.withPlot++; else out.missing.push({ id: p.id, title: String(p.title || '').slice(0, 60), zone: z, plot: n });
      });
    } catch (e) { }
    return out;
  };

  /* ===== (٣) اللينك بيتحط في الإعلان نفسه (وقت الحفظ/النشر) ===== */
  function propsList() {
    try { if (typeof properties !== 'undefined' && properties && properties.length) return properties; } catch (e) { }
    try { if (window.__sohagPropsList) { var _a = window.__sohagPropsList(); if (_a && _a.length) return _a; } } catch (e) { }
    try { if (window.properties && window.properties.length) return window.properties; } catch (e) { }
    try { return JSON.parse(localStorage.getItem('abuelhamd_properties') || '[]'); } catch (e) { return []; }
  }
  function attachLinks() {
    var n = 0;
    try {
      propsList().forEach(function (p) {
        if (!p) return;
        var link = window.sohagMapLink(p);
        if (link) { if (p.mapLink !== link) { p.mapLink = link; n++; } }
        else if (p.mapLink) { delete p.mapLink; n++; }
      });
    } catch (e) { }
    return n;
  }
  window.sohagAttachLinks = attachLinks;
  function patchSave() {
    if (window.__saveLink1300) return;
    try {
      if (typeof window.saveProperty === 'function' && !window.saveProperty.__link1300) {
        var os = window.saveProperty;
        var w = function () {
          /* بنمسك السجل اللي التطبيق بيحطه في مصفوفته بنفس اللحظة (نفس المرجع)
             وبنحط عليه اللينك قبل أي حفظ/رفع */
          var op = Array.prototype.push, ou = Array.prototype.unshift;
          function tag(o) {
            try {
              if (o && typeof o === 'object' && (o.location || o.title)) {
                var l = window.sohagMapLink(o);
                if (l) { o.mapLink = l; } else if (o.mapLink) { try { delete o.mapLink; } catch (e) { } }
              }
            } catch (e) { }
          }
          Array.prototype.push = function () { for (var i = 0; i < arguments.length; i++) tag(arguments[i]); return op.apply(this, arguments); };
          Array.prototype.unshift = function () { for (var i = 0; i < arguments.length; i++) tag(arguments[i]); return ou.apply(this, arguments); };
          try { return os.apply(this, arguments); }
          finally { Array.prototype.push = op; Array.prototype.unshift = ou; setTimeout(attachLinks, 120); }
        };
        w.__link1300 = 1;
        window.saveProperty = w;
      }
      /* الحفظ الفعلي: بنحط اللينك على الإعلانات اللي بتتحفظ فعلاً (المصفوفة اللي بتتبعت للتخزين)
         قبل الكتابة — عشان الحقل يفضل موجود بعد إعادة تحميل الصفحة. */
      if (typeof window.safeSaveStorage === 'function' && !window.safeSaveStorage.__link1300) {
        var _sss = window.safeSaveStorage;
        var _w = function (k, v) {
          try {
            if (k === 'abuelhamd_properties' && v && v.length) {
              for (var i = 0; i < v.length; i++) {
                var p = v[i]; if (!p) continue;
                var l = window.sohagMapLink(p);
                if (l) p.mapLink = l; else if (p.mapLink) { try { delete p.mapLink; } catch (e) { } }
              }
            }
          } catch (e) { }
          return _sss.apply(this, arguments);
        };
        _w.__link1300 = 1;
        try { window.safeSaveStorage = _w; } catch (e) { }
      }
      ['cloudPush', 'cloudFlushAll', 'cloudFlushKey'].forEach(function (fn) {
        if (typeof window[fn] !== 'function' || window[fn].__link1300) return;
        var o = window[fn];
        var w = function () { try { attachLinks(); } catch (e) { } return o.apply(this, arguments); };
        w.__link1300 = 1;
        try { window[fn] = w; } catch (e) { }
      });
      window.__saveLink1300 = 1;
    } catch (e) { }
  }

  function all() { patchRender(); patchButton(); patchSave(); attachLinks(); sweep(); }
  /* الدوال دي بتتعمل بعد تحميل لوحة الإدارة — بنعيد الربط لحد ما تظهر */
  setInterval(function () { try { if (typeof window.saveProperty === 'function' && !window.saveProperty.__link1300) { window.__saveLink1300 = 0; } patchSave(); } catch (e) { } }, 1500);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { all(); deepLink(); }); else { all(); deepLink(); }
  [300, 900, 1800, 3000, 5000, 8000, 12000].forEach(function (t) { setTimeout(all, t); });
  try {
    ['propertiesGrid', 'homeBlocks', 'homeFeatured'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && window.MutationObserver) new MutationObserver(function () { sweep(); }).observe(el, { childList: true, subtree: true });
    });
  } catch (e) { }
})();
