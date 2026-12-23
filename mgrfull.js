/* لوحة التحكم الكاملة — 1210
   صفحة كاملة جوه التطبيق بنفس نمط pubPanelBox. كل تاب بينادي دالة موجودة في التطبيق.
   ملف مستقل: تركيبها على اللايف = سطر <script src="mgrfull.js?v=1"> بس. */
(function () {
  'use strict';
  if (window.__mgrFullLoaded) return;
  window.__mgrFullLoaded = 1;
  var ICONS = ['fa-folder','fa-building','fa-city','fa-house','fa-map-location-dot','fa-shop','fa-industry','fa-briefcase','fa-store','fa-hotel','fa-warehouse','fa-tree','fa-star','fa-handshake','fa-newspaper','fa-map'];
  var TABS = [
    { k: 'home',     t: 'نظرة عامة',        ic: 'fa-chart-line' },
    { k: 'props',    t: 'الإعلانات',        ic: 'fa-house' },
    { k: 'sections', t: 'الأقسام',          ic: 'fa-layer-group' },
    { k: 'malls',    t: 'المولات',          ic: 'fa-store' },
    { k: 'news',     t: 'الأخبار',          ic: 'fa-newspaper' },
    { k: 'pending',  t: 'طلبات العملاء',    ic: 'fa-inbox' },
    { k: 'admins',   t: 'المشرفين والتقارير', ic: 'fa-users-gear' },
    { k: 'chats',    t: 'المحادثات',        ic: 'fa-comments' },
    { k: 'backup',   t: 'النسخ الاحتياطي',  ic: 'fa-database' },
    { k: 'publish',  t: 'النشر',            ic: 'fa-paper-plane' }
  ];
  var cur = 'home';
  var E = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
  function $(id) { return document.getElementById(id); }
  function toast(m, bad) { try { showToast(m); } catch (e) {} if (bad) console.warn(m); }

  function box() { return $('mgrFullBox'); }
  function shell() {
    var b = box();
    if (b) return b;
    b = document.createElement('div');
    b.id = 'mgrFullBox';
    b.setAttribute('dir', 'rtl');
    b.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#0b1626;display:none;flex-direction:column;direction:rtl;font-family:Cairo,sans-serif';
    b.innerHTML =
      '<div style="display:flex;align-items:center;gap:10px;padding:9px 12px;background:#0f1d33;border-bottom:1px solid #c9a24a55;flex:0 0 auto">' +
        '<button type="button" onclick="window.closeMgrFull()" style="background:#c9a24a;color:#0b1626;font-weight:800;border:0;border-radius:10px;padding:8px 14px;cursor:pointer">رجوع للتطبيق</button>' +
        '<span style="color:#e6c36a;font-weight:900;font-size:15px">لوحة التحكم</span>' +
        '<span id="mgrFullNote" style="margin-inline-start:auto;color:#93a7c2;font-size:11px;font-weight:700"></span>' +
      '</div>' +
      '<style id="mgrTabs1213">' +
        '#mgrTabsWrap{position:relative;background:#0b1626;border-bottom:1px solid #22314a;flex:0 0 auto;padding:8px 10px}' +
        '#mgrTabBtn{display:flex;align-items:center;gap:8px;width:100%;min-height:48px;padding:10px 12px;border:1px solid #c9a24a66;border-radius:12px;background:#132339;color:#e6c36a;font:900 13px Cairo,sans-serif;cursor:pointer}' +
        '#mgrTabBtn .t{flex:1;text-align:start}' +
        '#mgrTabMenu{display:none;position:absolute;inset-inline:10px;top:calc(100% - 4px);z-index:5;background:#0e1c2e;border:1px solid #22314a;border-radius:14px;padding:6px;max-height:62vh;overflow-y:auto;box-shadow:0 12px 30px rgba(0,0,0,.55)}' +
        '#mgrTabMenu.open{display:block}' +
        '#mgrTabMenu .mgrtab{display:flex;align-items:center;gap:10px;width:100%;min-height:46px;padding:10px 12px;border:0;border-radius:10px;background:transparent;color:#dbe6f2;font:800 13px Cairo,sans-serif;cursor:pointer;text-align:start}' +
        '#mgrTabMenu .mgrtab i{width:18px;text-align:center;color:#c9a24a}' +
        '#mgrTabMenu .mgrtab.on{background:#c9a24a;color:#0b1626}#mgrTabMenu .mgrtab.on i{color:#0b1626}' +
        '#mgrFullTabs{display:none}' +
        '@media(min-width:640px){#mgrTabsWrap{display:none}#mgrFullTabs{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:6px;padding:8px 10px;background:#0b1626;border-bottom:1px solid #22314a;flex:0 0 auto}}' +
        '#mgrFullTabs .mgrtab{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;min-height:62px;padding:8px 4px;border:1px solid #22314a;background:#0e1c2e;color:#c9d6e6;border-radius:12px;cursor:pointer;font:800 12px/1.15 Cairo,sans-serif;white-space:normal;word-break:keep-all;text-align:center}' +
        '#mgrFullTabs .mgrtab i{font-size:15px;color:#c9a24a}' +
        '</style>' +
        '<div id="mgrTabsWrap"><button type="button" id="mgrTabBtn"><i class="fa-solid fa-chart-line"></i><span class="t">نظرة عامة</span><i class="fa-solid fa-chevron-down" style="font-size:11px"></i></button><div id="mgrTabMenu"></div></div>' +
        '<div id="mgrFullTabs"></div>' +
      '<div id="mgrFullBody" style="flex:1;overflow-y:auto;padding:12px;background:#0b1626"><div id="mgrFullInner" style="max-width:1120px;margin:0 auto"></div></div>';
    document.body.appendChild(b);
    var tb = $('mgrFullTabs');
    tb.innerHTML = TABS.map(function (x) {
      return '<button type="button" class="mgrtab" data-mgrtab="' + x.k + '"><i class="fa-solid ' + x.ic + '"></i><span>' + x.t + '</span></button>';
    }).join('');
    var menu = $('mgrTabMenu');
    menu.innerHTML = TABS.map(function (x) {
      return '<button type="button" class="mgrtab" data-mgrtab="' + x.k + '"><i class="fa-solid ' + x.ic + '"></i><span>' + x.t + '</span></button>';
    }).join('');
    var pick = function (k) { cur = k; $('mgrTabMenu').classList.remove('open'); paint(); };
    Array.prototype.forEach.call(document.querySelectorAll('[data-mgrtab]'), function (btn) {
      btn.onclick = function () { pick(btn.getAttribute('data-mgrtab')); };
    });
    $('mgrTabBtn').onclick = function (ev) {
      ev.stopPropagation();
      $('mgrTabMenu').classList.toggle('open');
    };
    document.addEventListener('click', function (ev) {
      var m = $('mgrTabMenu');
      if (!m || !m.classList.contains('open')) return;
      if (m.contains(ev.target) || ev.target.closest('#mgrTabBtn')) return;
      m.classList.remove('open');
    }, true);
    return b;
  }
  function paint() {
    var b = shell();
    Array.prototype.forEach.call($('mgrFullTabs').querySelectorAll('[data-mgrtab]'), function (btn) {
      var on = btn.getAttribute('data-mgrtab') === cur;
      btn.style.background = on ? '#c9a24a' : '#0e1c2e';
      btn.style.color = on ? '#0b1626' : '#c9d6e6';
      var ic = btn.querySelector('i');
      if (ic) ic.style.color = on ? '#0b1626' : '#c9a24a';
    });
    var body = $('mgrFullInner') || $('mgrFullBody');
    body.innerHTML = (VIEWS[cur] || VIEWS.home)();
    var curTab = TABS.filter(function (x) { return x.k === cur; })[0] || TABS[0];
    var pb = $('mgrTabBtn');
    if (pb) {
      pb.querySelector('.t').textContent = curTab.t;
      var pi = pb.querySelector('i');
      if (pi) pi.className = 'fa-solid ' + curTab.ic;
    }
    var menu = $('mgrTabMenu');
    if (menu) Array.prototype.forEach.call(menu.querySelectorAll('[data-mgrtab]'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-mgrtab') === cur);
    });
    var note = $('mgrFullNote');
    if (note) note.textContent = 'الأرقام من التطبيق الحالي';
    try { (BIND[cur] || function () {})(); } catch (e) { console.warn(e); }
  }
  var VIEWS = {}, BIND = {};

  function card(title, inner, extra) {
    return '<section style="background:#0e1c2e;border:1px solid #22314a;border-radius:16px;padding:12px;margin-bottom:12px">' +
      '<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><b style="color:#e6c36a;font-size:13px">' + title + '</b>' + (extra || '') + '</div>' + inner + '</section>';
  }
  function stat(l, v) {
    return '<div style="background:#132339;border:1px solid #22314a;border-radius:12px;padding:10px 12px"><div style="color:#93a7c2;font-size:11px;font-weight:800">' + l + '</div><div style="color:#fff;font-size:19px;font-weight:900;margin-top:2px">' + v + '</div></div>';
  }
  function act(label, fn, color) {
    return '<button type="button" data-act="' + fn + '" style="background:' + (color || '#1e293b') + ';color:#fff;border:0;border-radius:10px;padding:8px 12px;font:800 12px Cairo,sans-serif;cursor:pointer">' + label + '</button>';
  }
  function arr(x) { return Array.isArray(x) ? x : []; }
  function G(fn, fb) { try { return fn(); } catch (e) { return fb; } }
  function LS(k, fb) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? fb : v; } catch (e) { return fb; } }
  function P() { var v = LS('abuelhamd_properties', []); return Array.isArray(v) ? v : []; }
  function NW() { var v = LS('abuelhamd_news', []); return Array.isArray(v) ? v : []; }
  function ML() { var v = LS('abuelhamd_malls', []); return Array.isArray(v) ? v : []; }
  function AD() {
    var v = LS('abuelhamd_admins', null);
    if (Array.isArray(v) && v.length) return v;
    var d = G(function () { return DEFAULT_ADMINS; }, null);
    return Array.isArray(d) ? d : [];
  }
  var BASE_SEC = [
    { k: 'lands', label: 'قسم الأراضي', icon: 'fa-map-location-dot' },
    { k: 'apartments', label: 'قسم الوحدات السكنية', icon: 'fa-building' },
    { k: 'compounds', label: 'قسم وحدات الكمبوندات', icon: 'fa-city' },
    { k: 'houses', label: 'قسم المنازل والفيلات', icon: 'fa-house-chimney' },
    { k: 'malls', label: 'قسم المولات التجارية', icon: 'fa-shop' },
    { k: 'factories', label: 'قسم المصانع والمخازن', icon: 'fa-industry' },
    { k: 'citymap', label: 'قسم خريطة المدينة', icon: 'fa-map' },
    { k: 'landmarks', label: 'قسم المعالم', icon: 'fa-landmark' },
    { k: 'news', label: 'قسم أخبار الجهاز', icon: 'fa-newspaper' }
  ];

  var SUPA_URL = 'https://ddjdejmzuucdbsprigbz.supabase.co';
  var SUPA_KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var STATS = null;
  function loadStats() {
    if (STATS) return;
    STATS = { ready: false };
    try {
      fetch(SUPA_URL + '/rest/v1/rpc/app_stats', { method: 'POST', headers: { apikey: SUPA_KEY, Authorization: 'Bearer ' + SUPA_KEY, 'Content-Type': 'application/json' }, body: '{}' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          STATS = { ready: true, data: (j && typeof j === 'object') ? j : null };
          try { if (cur === 'home') { var b = $('mgrFullInner'); if (b) b.innerHTML = VIEWS.home(); } } catch (e) {}
        })
        .catch(function () { STATS = { ready: true, data: null }; });
    } catch (e) { STATS = { ready: true, data: null }; }
  }
  VIEWS.home = function () {
    loadStats();
    var props = arr(P()), news = arr(NW()), malls = arr(ML()), adm = arr(AD());
    var pend = 0;
    try { pend = arr(JSON.parse(localStorage.getItem('abuelhamd_pending') || '[]')).length; } catch (e) {}
    var secs = 0; try { secLoad(); secs = SEC.items.length; } catch (e) {}
    var vis = 0, inst = 0, today = 0, opens = 0, statNote = '';
    if (STATS && STATS.ready && STATS.data) {
      vis = STATS.data.visitors || 0; inst = STATS.data.installs || 0;
      today = STATS.data.visitors_today || 0; opens = STATS.data.page_opens || 0;
      statNote = 'من عدّاد التطبيق على السيرفر. العدد تقديري: مسح بيانات المتصفح بيتحسب زائر جديد.';
    } else if (STATS && STATS.ready) {
      statNote = 'لسه مفيش بيانات: جدول العدّ (app_events) مش متفعّل على السيرفر بعد. الرقم ٠ لحد ما يتفعّل.';
    } else {
      statNote = 'بيتحمّل…';
    }
    var cats = ['lands','apartments','compounds','houses','malls','factories'];
    var perCat = cats.map(function (k) {
      var n = props.filter(function (p) { return p && p.category === k; }).length;
      var lbl = k; try { lbl = getCategoryLabel(k); } catch (e) {}
      return stat(lbl, n);
    }).join('');
    return card('📊 الأرقام',
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px">' +
        stat('إجمالي الإعلانات', props.length) + stat('الأقسام', secs) + stat('الأخبار', news.length) +
        stat('المولات', malls.length) + stat('طلبات واردة', pend) + stat('المشرفين', adm.length) +
        stat('الزوار', vis) + stat('التحميلات / أول فتح', inst) +
        stat('زوار النهاردة', today) + stat('مرات الفتح', opens) +
        '</div>' +
        (statNote ? '<div style="color:#93a7c2;font-size:10.5px;font-weight:700;margin-top:7px">' + E(statNote) + '</div>' : '')) +
      card('🗂 الإعلانات حسب القسم', '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px">' + perCat + '</div>') +
      card('⚡ اختصارات', '<div style="display:flex;flex-wrap:wrap;gap:8px">' +
        act('➕ إضافة عرض', 'openPropertyModal()', '#059669') +
        act('🧩 الأقسام', "window.__mgrFullGo('sections')", '#6d28d9') +
        act('🏪 المولات', "window.__mgrFullGo('malls')", '#1e293b') +
        act('📰 الأخبار', "window.__mgrFullGo('news')", '#0369a1') +
        act('📥 طلبات العملاء', "window.__mgrFullGo('pending')", '#b45309') +
        act('👥 المشرفين', "window.__mgrFullGo('admins')", '#a16207') +
        act('🚀 لوحة النشر', "window.__mgrFullGo('publish')", '#0f766e') +
        '</div>');
  };

  VIEWS.props = function () {
    var props = arr(P());
    if (!props.length) return card('🏠 الإعلانات', '<div style="color:#93a7c2;font-size:12px">مفيش إعلانات محمّلة — استنى التحميل أو اضغط تحديث.</div>',
      '<button type="button" data-act="reload" style="margin-inline-start:auto;background:#1e293b;color:#fff;border:0;border-radius:9px;padding:6px 10px;font:800 11px Cairo;cursor:pointer">تحديث</button>');
    var rows = props.map(function (p) {
      var lbl = p.category || ''; try { lbl = getCategoryLabel(p.category); } catch (e) {}
      return '<tr style="border-bottom:1px solid #1b2b42">' +
        '<td style="padding:7px 6px;color:#dbe6f2;font-size:12px;font-weight:800">' + E(p.title || p.id) + '</td>' +
        '<td style="padding:7px 6px;color:#93a7c2;font-size:11px">' + E(lbl) + (p.hidden ? ' • مخفي' : '') + '</td>' +
        '<td style="padding:7px 6px;white-space:nowrap">' +
          '<button type="button" data-act="editProperty(\'' + safeId(p.id) + '\')" style="background:#1d4ed8;color:#fff;border:0;border-radius:8px;padding:5px 9px;font:800 11px Cairo;cursor:pointer;margin-inline-end:4px">تعديل</button>' +
          '<button type="button" data-act="togglePropertyHidden(\'' + safeId(p.id) + '\')" style="background:#334155;color:#fff;border:0;border-radius:8px;padding:5px 9px;font:800 11px Cairo;cursor:pointer;margin-inline-end:4px">' + (p.hidden ? 'إظهار' : 'إخفاء') + '</button>' +
          '<button type="button" data-act="deleteProperty(\'' + safeId(p.id) + '\')" style="background:#b91c1c;color:#fff;border:0;border-radius:8px;padding:5px 9px;font:800 11px Cairo;cursor:pointer">حذف</button>' +
        '</td></tr>';
    }).join('');
    var arch = [];
    try { arch = (window.__deletedArchive ? window.__deletedArchive() : []); } catch (e) { arch = []; }
    var archHtml = '';
    if (arch.length) {
      archHtml = card('🗑 المحذوفات (' + arch.length + ') — أرشيف قبل الحذف',
        '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr style="color:#93a7c2;font-size:11px;text-align:start"><th style="text-align:start;padding:4px 6px">العرض</th><th style="text-align:start;padding:4px 6px">تاريخ الحذف</th><th style="text-align:start;padding:4px 6px">أمر</th></tr></thead><tbody>' +
        arch.map(function (r) {
          var it = (r && r.item) || {};
          var dt = ''; try { dt = new Date(r.at).toLocaleString('ar-EG'); } catch (e) { dt = ''; }
          return '<tr style="border-bottom:1px solid #1b2b42">' +
            '<td style="padding:7px 6px;color:#dbe6f2;font-size:12px;font-weight:800">' + E(it.title || it.id || '—') + '</td>' +
            '<td style="padding:7px 6px;color:#93a7c2;font-size:11px">' + E(dt) + '</td>' +
            '<td style="padding:7px 6px;white-space:nowrap"><button type="button" data-act="restoreArchivedProperty(\'' + safeId(it.id) + '\')" style="background:#059669;color:#fff;border:0;border-radius:8px;padding:5px 9px;font:800 11px Cairo;cursor:pointer">استرجاع</button></td></tr>';
        }).join('') + '</tbody></table></div>',
        '<span style="font-size:10.5px;color:#93a7c2;margin-inline-start:auto">الاسترجاع بيرجّع الإعلان على الجهاز — احفظه تاني عشان يوصل باقي الأجهزة</span>');
    }
    return archHtml + card('🏠 الإعلانات (' + props.length + ')',
      '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr style="color:#93a7c2;font-size:11px;text-align:start"><th style="text-align:start;padding:4px 6px">العرض</th><th style="text-align:start;padding:4px 6px">القسم</th><th style="text-align:start;padding:4px 6px">أوامر</th></tr></thead><tbody>' + rows + '</tbody></table></div>',
      '<button type="button" data-act="openPropertyModal()" style="margin-inline-start:auto;background:#059669;color:#fff;border:0;border-radius:9px;padding:7px 11px;font:800 11px Cairo;cursor:pointer">➕ إضافة عرض</button>');
  };

  /* ===== الأقسام: المحرر الكامل (إضافة / تعديل / حذف / تغيير اسم / ترتيب) ===== */
  var SEC = null;
  function secLoad() {
    var h = G(function () { return hiddenSections; }, null) || LS('abuelhamd_hidden_sections', {});
    var c = (h && h.__custom) || {};
    var csec = c.sections || {}, del = c.deleted || {}, labels = h.__labels || {};
    var base = BASE_SEC.map(function (x) { return x.k; });
    var order = (Array.isArray(c.order) && c.order.length) ? c.order.slice() : base.slice();
    base.forEach(function (k) { if (order.indexOf(k) < 0) order.push(k); });
    Object.keys(csec).forEach(function (k) { if (order.indexOf(k) < 0) order.push(k); });
    var keys = order.filter(function (k) { return !del[k]; });
    SEC = { items: keys.map(function (k) {
      var meta = BASE_SEC.filter(function (m) { return m.k === k; })[0];
      var cu = csec[k] || {};
      return {
        k: k,
        label: cu.label || labels[k] || (meta && meta.label) || k,
        icon: cu.icon || (meta && meta.icon) || 'fa-folder',
        hidden: !!h[k],
        custom: !meta
      };
    }), deleted: del, cat: c.cat || {}, orig: keys.slice() };
  }
  function secLabelOf(k) {
    try {
      var h = G(function () { return hiddenSections; }, null) || LS('abuelhamd_hidden_sections', {});
      var cu = ((h.__custom || {}).sections || {})[k] || {};
      if (cu.label) return cu.label;
      if (h.__labels && h.__labels[k]) return h.__labels[k];
      var b = BASE_SEC.filter(function (x) { return x.k === k; })[0];
      if (b) return b.label;
    } catch (e) {}
    return '';
  }
  function secSave() {
    var h = G(function () { return hiddenSections; }, null) || LS('abuelhamd_hidden_sections', {});
    if (!h || typeof h !== 'object') { toast('مش قادر أوصل لبيانات الأقسام'); return false; }
    if (!h.__custom || typeof h.__custom !== 'object') h.__custom = { v: 1, order: [], sections: {}, cat: {}, deleted: {} };
    var c = h.__custom;
    c.order = SEC.items.map(function (x) { return x.k; });
    c.deleted = SEC.deleted || {};
    c.cat = c.cat || SEC.cat || {};
    c.sections = c.sections || {};
    if (!h.__labels) h.__labels = {};
    SEC.items.forEach(function (it) {
      if (it.custom) { c.sections[it.k] = { label: it.label, icon: it.icon }; delete h.__labels[it.k]; }
      else { h.__labels[it.k] = it.label; }
      if (it.hidden) h[it.k] = true; else delete h[it.k];
    });
    try { hiddenSections = h; } catch (e) {}
    try { safeSaveStorage('abuelhamd_hidden_sections', h); } catch (e) { toast('مش قادر أحفظ على الجهاز', true); return false; }
    try { applySectionVisibilityUI(); } catch (e) {}
    try { logAdminAction('أقسام', 'حفظ الأقسام من لوحة التحكم'); } catch (e) {}
    /* ١٢٢٤: بدل ما الصفحة ترجع لوحدها — نعيد رسم التاب في مكانه */
    if (!window.__mgrNoReload) setTimeout(function () { try { paint(); } catch (e) {} }, 300);
    return true;
  }
  VIEWS.sections = function () {
    secLoad();
    var rows = SEC.items.map(function (it, i) {
      return '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px;border:1px solid ' + (it.hidden ? '#7f1d1d' : '#22314a') + ';border-radius:12px;margin-bottom:7px;background:' + (it.hidden ? '#2a1218' : '#132339') + '">' +
        '<i class="fa-solid ' + E(it.icon) + '" style="color:#c9a24a;width:16px"></i>' +
        '<input data-msec="label" data-i="' + i + '" value="' + E(it.label) + '" style="flex:1;min-width:120px;background:#0b1626;border:1px solid #22314a;color:#e8eef7;border-radius:9px;padding:7px 9px;font:800 12px Cairo">' +
        '<select data-msec="icon" data-i="' + i + '" style="background:#0b1626;border:1px solid #22314a;color:#c9d6e6;border-radius:9px;padding:7px;font:800 11px Cairo">' +
          ICONS.map(function (ic) { return '<option value="' + ic + '"' + (ic === it.icon ? ' selected' : '') + '>' + ic.replace('fa-', '') + '</option>'; }).join('') +
        '</select>' +
        '<button type="button" data-msec="hide" data-i="' + i + '" style="background:' + (it.hidden ? '#166534' : '#7f1d1d') + ';color:#fff;border:0;border-radius:9px;padding:6px 9px;font:800 11px Cairo;cursor:pointer">' + (it.hidden ? 'إظهار' : 'إخفاء') + '</button>' +
        '<button type="button" data-msec="up" data-i="' + i + '" style="background:#334155;color:#fff;border:0;border-radius:9px;padding:6px 9px;font:800 11px Cairo;cursor:pointer">▲</button>' +
        '<button type="button" data-msec="down" data-i="' + i + '" style="background:#334155;color:#fff;border:0;border-radius:9px;padding:6px 9px;font:800 11px Cairo;cursor:pointer">▼</button>' +
        '<button type="button" data-msec="del" data-i="' + i + '" style="background:#b91c1c;color:#fff;border:0;border-radius:9px;padding:6px 9px;font:800 11px Cairo;cursor:pointer">حذف</button>' +
        (it.custom ? '<span style="color:#93a7c2;font-size:10px;font-weight:800">قسم مخصص</span>' : '') +
      '</div>';
    }).join('');
    var delKeys = Object.keys(SEC.deleted || {});
    var delNames = delKeys.map(function (k) { var n = secLabelOf(k); return n ? E(n) : E(k); });
    var delHtml = delKeys.length ? '<div style="color:#f87171;font-size:11.5px;font-weight:800;margin-top:6px">محذوف (مخفي من التطبيق، البيانات لسه موجودة): ' + delNames.join(' · ') +
      '<div style="color:#64748b;font-size:10px;font-weight:700;margin-top:3px">المفاتيح: ' + delKeys.map(E).join(' · ') + '</div></div>' : '';
    return card('🧩 الأقسام (' + SEC.items.length + ')',
        '<div style="color:#93a7c2;font-size:11.5px;font-weight:700;margin-bottom:8px">ده المحرر الوحيد للأقسام: الاسم والأيقونة والترتيب والإخفاء والحذف. الحفظ بيمشي على نفس مخزن التطبيق (abuelhamd_hidden_sections) فمفيش تعارض بين لوحة والتطبيق.</div>' +
        rows + delHtml,
        '<button type="button" data-msec="save" style="margin-inline-start:auto;background:#059669;color:#fff;border:0;border-radius:9px;padding:7px 12px;font:800 11.5px Cairo;cursor:pointer">💾 حفظ الأقسام</button>') +
      card('➕ قسم جديد',
        '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center">' +
        '<input id="mgrNewSecName" placeholder="اسم القسم" style="flex:1;min-width:140px;background:#0b1626;border:1px solid #22314a;color:#e8eef7;border-radius:9px;padding:8px 10px;font:800 12px Cairo">' +
        '<select id="mgrNewSecIcon" style="background:#0b1626;border:1px solid #22314a;color:#c9d6e6;border-radius:9px;padding:8px;font:800 11px Cairo">' +
          ICONS.map(function (ic) { return '<option value="' + ic + '">' + ic.replace('fa-', '') + '</option>'; }).join('') +
        '</select>' +
        '<button type="button" data-msec="add" style="background:#6d28d9;color:#fff;border:0;border-radius:9px;padding:8px 12px;font:800 11.5px Cairo;cursor:pointer">إضافة</button>' +
        '</div>');
  };

  BIND.sections = function () {
    var body = $('mgrFullBody');
    /* ١٢٢٤: المستمعين كانوا بيتضافوا من جديد مع كل رسم للتاب → الحفظ والإضافة بيتنفذوا مرتين وتلاتة */
    if (body.__secBound) return; body.__secBound = 1;
    body.addEventListener('input', function (ev) {
      var t = ev.target; if (!t || !t.getAttribute) return;
      var kind = t.getAttribute("data-msec"); if (!kind) return;
      var i = parseInt(t.getAttribute('data-i'), 10); if (isNaN(i) || !SEC.items[i]) return;
      if (kind === 'label') SEC.items[i].label = t.value;
      if (kind === 'icon') SEC.items[i].icon = t.value;
    });
    body.addEventListener('change', function (ev) {
      var t = ev.target; if (!t || !t.getAttribute) return;
      if (t.getAttribute("data-msec") === 'icon') { var i = parseInt(t.getAttribute('data-i'), 10); if (SEC.items[i]) SEC.items[i].icon = t.value; }
    });
    body.addEventListener('click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('[data-msec]') : null; if (!b) return;
      var kind = b.getAttribute("data-msec"), i = parseInt(b.getAttribute('data-i'), 10);
      if (kind === 'save') { if (secSave()) { toast('اتحفظ ✓ — الصفحة هتتحدث'); } return; }
      if (kind === 'add') {
        var nm = ($('mgrNewSecName') || {}).value || '';
        nm = String(nm).trim(); if (nm.length < 2) { toast('اكتب اسم القسم'); return; }
        var ic = ($('mgrNewSecIcon') || {}).value || 'fa-folder';
        var k = 'c' + Date.now().toString(36);
        SEC.items.push({ k: k, label: nm, icon: ic, hidden: false, custom: true });
        if (secSave()) { toast('اتضاف ✓'); }
        return;
      }
      if (isNaN(i) || !SEC.items[i]) return;
      if (kind === 'hide') SEC.items[i].hidden = !SEC.items[i].hidden;
      if (kind === 'up' && i > 0) { var a = SEC.items.splice(i, 1)[0]; SEC.items.splice(i - 1, 0, a); }
      if (kind === 'down' && i < SEC.items.length - 1) { var c = SEC.items.splice(i, 1)[0]; SEC.items.splice(i + 1, 0, c); }
      if (kind === 'del') {
        var it = SEC.items[i];
        if (!window.confirm('حذف قسم «' + it.label + '»؟ الإعلانات اللي جواه مش هتتمسح، القسم بس هيختفي.')) return;
        SEC.deleted[it.k] = 1;
        SEC.items.splice(i, 1);
        if (secSave()) toast('اتحذف من العرض ✓');
      }
      paint();
    });
  };

  /* ١٢٢٤: قايمة أفعال معروفة — مفيش eval ولا تنفيذ نص */
  var ALLOWED = { exportBackup: 1, openAdminsManager: 1, openMallsManager: 1, openNewsModal: 1, openPubPanel: 1,
    openPropertyModal: 1, editProperty: 1, togglePropertyHidden: 1, deleteProperty: 1, restoreArchivedProperty: 1,
    openSectionsManager: 1, openChatsAdminEntry: 1, openMallSalePanel: 1, openOfferPanel: 1, openVideoPlayer: 1, openDemandAlertModal: 1 };
  function callApp(fn, arg) {
    if (!ALLOWED[fn]) { toast('الدالة مش متاحة: ' + fn); return false; }
    try {
      var f = window[fn];
      if (typeof f === 'function') { closeMgr(); if (arg === undefined) f(); else f(arg); return true; }
    } catch (e) { console.warn(e); }
    toast('الدالة مش متاحة: ' + fn);
    return false;
  }
  VIEWS.malls = function () {
    var m = arr(ML());
    return card('🏪 المولات (' + m.length + ')',
      '<div style="color:#93a7c2;font-size:12px;font-weight:700;margin-bottom:8px">إدارة قايمة المولات التجارية (إضافة / تعديل / حذف / تفاصيل وأنظمة الدفع) بتفتح في مدير المولات الموجود في التطبيق.</div>' +
      (m.length ? '<div style="color:#dbe6f2;font-size:12px;font-weight:800">' + m.slice(0, 40).map(function (x) { return E(typeof x === 'string' ? x : (x && x.name) || ''); }).join(' · ') + '</div>' : ''),
      '<button type="button" data-do="openMallsManager" style="margin-inline-start:auto;background:#1e293b;color:#fff;border:0;border-radius:9px;padding:7px 12px;font:800 11.5px Cairo;cursor:pointer">فتح إدارة المولات</button>');
  };
  VIEWS.news = function () {
    var n = arr(NW());
    var rows = n.slice(0, 60).map(function (x) {
      return '<div style="display:flex;gap:6px;align-items:center;border-bottom:1px solid #1b2b42;padding:6px 0"><span style="flex:1;color:#dbe6f2;font-size:12px;font-weight:800">' + E(x.title || x.id || '') + '</span>' +
        '<button type="button" data-do="deleteNews" data-id="' + E(x.id || '') + '" style="background:#b91c1c;color:#fff;border:0;border-radius:8px;padding:5px 9px;font:800 11px Cairo;cursor:pointer">حذف</button></div>';
    }).join('');
    return card('📰 الأخبار (' + n.length + ')', rows || '<div style="color:#93a7c2;font-size:12px">مفيش أخبار.</div>',
      '<button type="button" data-do="openNewsModal" style="margin-inline-start:auto;background:#0369a1;color:#fff;border:0;border-radius:9px;padding:7px 12px;font:800 11.5px Cairo;cursor:pointer">➕ خبر جديد</button>');
  };
  VIEWS.pending = function () {
    var p = []; try { p = arr(JSON.parse(localStorage.getItem('abuelhamd_pending') || '[]')); } catch (e) {}
    return card('📥 طلبات العملاء (' + p.length + ')',
      '<div style="color:#93a7c2;font-size:12px;font-weight:700">المراجعة والقبول والرفض في تاب «طلبات العملاء» الأصلي في التطبيق.</div>',
      '<button type="button" data-do="goPending" style="margin-inline-start:auto;background:#b45309;color:#fff;border:0;border-radius:9px;padding:7px 12px;font:800 11.5px Cairo;cursor:pointer">فتح الطلبات</button>');
  };
  VIEWS.admins = function () {
    var a = arr(AD());
    return card('👥 المشرفين والتقارير (' + a.length + ')',
      '<div style="color:#93a7c2;font-size:12px;font-weight:700">إضافة وحذف المشرفين وكلمات السر وتقرير الأداء بيتم في مدير المشرفين الموجود في التطبيق.</div>',
      '<button type="button" data-do="openAdminsManager" style="margin-inline-start:auto;background:#a16207;color:#fff;border:0;border-radius:9px;padding:7px 12px;font:800 11.5px Cairo;cursor:pointer">فتح مدير المشرفين</button>');
  };
  VIEWS.chats = function () {
    return card('💬 المحادثات',
      '<div style="color:#93a7c2;font-size:12px;font-weight:700">محادثات العملاء بتفتح من تاب المحادثات في التطبيق.</div>',
      '<button type="button" data-do="goChats" style="margin-inline-start:auto;background:#334155;color:#fff;border:0;border-radius:9px;padding:7px 12px;font:800 11.5px Cairo;cursor:pointer">فتح المحادثات</button>');
  };
  VIEWS.backup = function () {
    var n = arr(P()).length, nw = arr(NW()).length, ml = arr(ML()).length;
    return card('💾 النسخ الاحتياطي',
      '<div style="color:#93a7c2;font-size:12px;font-weight:700;margin-bottom:8px">تصدير نسخة JSON فيها: الإعلانات (' + n + ') + الأخبار (' + nw + ') + المولات (' + ml + ').</div>',
      '<button type="button" data-do="exportBackup" style="background:#0f766e;color:#fff;border:0;border-radius:9px;padding:8px 13px;font:800 12px Cairo;cursor:pointer">⬇️ تصدير نسخة احتياطية</button>') +
      card('ℹ️ الاسترجاع',
        '<div style="color:#93a7c2;font-size:12px;font-weight:700">استرجاع السجل وإنقاذ IndexedDB (mgrJournalRestore / mgrRescueOpen / mgrRescueRestore) كانوا في اللوحة القديمة وكودهم مش موجود في التطبيق الحالي. ده بند المرحلة ٢ ومش هخترع بديل.</div>');
  };
  VIEWS.publish = function () {
    return card('🚀 النشر',
      '<div style="color:#93a7c2;font-size:12px;font-weight:700;margin-bottom:8px">لوحة النشر (فيسبوك وواتساب) بقت في مكانها: بتفتح شاشة كاملة جوه التطبيق.</div>',
      '<button type="button" data-do="openPubPanel" style="background:#0f766e;color:#fff;border:0;border-radius:9px;padding:8px 13px;font:800 12px Cairo;cursor:pointer">فتح لوحة النشر</button>');
  };

  function safeId(x) { return String(x == null ? '' : x).replace(/[^A-Za-z0-9_.:-]/g, ''); }
  function closeMgr() { var b = box(); if (b) b.style.display = 'none'; }
  function doIt(kind, id) {
    if (kind === 'openMallsManager') return callApp('openMallsManager');
    if (kind === 'openNewsModal') return callApp('openNewsModal');
    if (kind === 'openAdminsManager') return callApp('openAdminsManager');
    if (kind === 'exportBackup') return callApp('exportBackup');
    if (kind === 'openPubPanel') return callApp('openPubPanel');
    if (kind === 'goPending') { closeMgr(); try { switchTab('pending'); } catch (e) {} return; }
    if (kind === 'goChats') { closeMgr(); try { switchTab('chats'); } catch (e) { toast('تاب المحادثات مش موجود'); } return; }
    if (kind === 'deleteNews') {
      if (!id) return;
      if (!window.confirm('حذف الخبر؟')) return;
      try { deleteNewsItem(id); toast('اتحذف ✓'); } catch (e) { toast('مش قادر أحذف', true); }
      paint(); return;
    }
  }
  function runAct(expr) {
    var s = String(expr == null ? '' : expr).trim();
    var m = /^([A-Za-z_$][\w$]*)(?:\s*\(\s*(?:'([^']*)'|"([^"]*)")?\s*\))?$/.exec(s);
    if (!m) { toast('أمر غير معروف'); return false; }
    var fn = m[1], arg = (m[2] != null ? m[2] : (m[3] != null ? m[3] : null));
    if (fn === 'reload') { try { location.reload(); } catch (e) {} return true; }
    return callApp(fn, arg == null ? undefined : arg);
  }
  function dispatch() {
    var body = $('mgrFullBody'); if (!body || body.__wired) return; body.__wired = 1;
    body.addEventListener('click', function (ev) {
      var d = ev.target.closest ? ev.target.closest('[data-do]') : null;
      if (d) { doIt(d.getAttribute('data-do'), d.getAttribute('data-id')); return; }
      var a = ev.target.closest ? ev.target.closest('[data-act]') : null;
      if (a) { runAct(a.getAttribute('data-act')); }
    });
  }
  window.openMgrFull = function () {
    if (!document.documentElement.classList.contains('adm-on')) return;
    shell().style.display = 'flex'; paint(); dispatch();
  };
  window.closeMgrFull = closeMgr;
  window.__mgrFullGo = function (k) { cur = k; paint(); };

  function inject() {
    var row = document.getElementById('adminRow');
    if (row && !document.getElementById('mgrFullBtn')) {
      var b = document.createElement('button');
      b.type = 'button'; b.id = 'mgrFullBtn'; b.className = 'admin-only-btn';
      b.style.cssText = 'display:inline-flex;align-items:center;gap:6px;font:900 12px/1 Cairo,sans-serif;padding:9px 12px;border-radius:12px;border:1px solid rgba(201,162,74,.6);color:#0b1626;cursor:pointer;white-space:nowrap;flex:0 0 auto;background:#c9a24a';
      b.innerHTML = '<i class="fa-solid fa-sliders"></i> لوحة التحكم';
      b.onclick = function () { window.openMgrFull(); };
      row.insertBefore(b, row.firstChild);
    }
    if (!document.getElementById('mgrAdminBar')) {
      var bar = document.createElement('div');
      bar.id = 'mgrAdminBar';
      bar.setAttribute('dir', 'rtl');
      bar.style.cssText = 'position:fixed;top:0;right:0;z-index:8500;display:none;align-items:center;gap:8px;background:#0b1626ee;border:1px solid #c9a24a66;border-radius:0 0 0 14px;padding:6px 10px;font:900 12px Cairo,sans-serif;color:#e6c36a';
      bar.innerHTML = '<i class="fa-solid fa-shield-halved"></i> لوحة الإدارة' +
        '<button type="button" onclick="window.openMgrFull()" style="background:#c9a24a;color:#0b1626;border:0;border-radius:9px;padding:5px 9px;font:900 11px Cairo,sans-serif;cursor:pointer">فتح</button>' +
        '<button type="button" onclick="this.parentNode.style.display=\'none\'" style="background:transparent;color:#93a7c2;border:0;font:900 12px Cairo;cursor:pointer">✕</button>';
      document.body.appendChild(bar);
    }
    if (!document.getElementById('mgrFab')) {
      var f = document.createElement('button');
      f.id = 'mgrFab'; f.type = 'button'; f.title = 'لوحة التحكم';
      f.style.cssText = 'position:fixed;bottom:84px;left:14px;z-index:8500;display:none;width:52px;height:52px;border-radius:16px;border:1px solid #c9a24a88;background:#0b1626f2;color:#e6c36a;font-size:19px;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.45)';
      f.innerHTML = '<i class="fa-solid fa-sliders"></i>';
      f.onclick = function () { window.openMgrFull(); };
      document.body.appendChild(f);
    }
    syncAdminUi();
  }
  function syncAdminUi() {
    var on = document.documentElement.classList.contains('adm-on');
    var bar = document.getElementById('mgrAdminBar'), fab = document.getElementById('mgrFab');
    if (bar) bar.style.display = on ? 'flex' : 'none';
    if (fab) fab.style.display = on ? 'block' : 'none';
  }
  function boot() {
    inject();
    try { new MutationObserver(syncAdminUi).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  try { new MutationObserver(function () { if (!document.getElementById('mgrFullBtn')) inject(); }).observe(document.body, { childList: true, subtree: false }); } catch (e) {}

  /* خطاف تشخيص — شغال في نسخة المعاينة بس (/mgrpreview/) ومش بيتحمّل على اللايف */
  if (location.pathname.indexOf('/mgrpreview/') === 0) {
    window.__mgrFullDebug = {
      keys: function () { try { secLoad(); return SEC.items.map(function (x) { return x.k; }); } catch (e) { return null; } },
      label: function (k) { try { secLoad(); var f = SEC.items.filter(function (x) { return x.k === k; })[0]; return f ? f.label : null; } catch (e) { return null; } },
      snap: function () { try { return JSON.stringify(hiddenSections); } catch (e) { return null; } },
      restore: function (json) {
        try {
          hiddenSections = JSON.parse(json);
          safeSaveStorage('abuelhamd_hidden_sections', hiddenSections);
          applySections(); applySectionVisibilityUI();
          if (window.__sec2 && window.__sec2.apply) window.__sec2.apply();
          return true;
        } catch (e) { return false; }
      }
    };
  }
})();
