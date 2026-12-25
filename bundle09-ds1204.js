/* ==== icons-ds499.js?v=42 ==== */
/* تنظيم الأيقونات — ستيدج فقط (499). بيقرا ?icons=a|b وبيدّي الحاويات كلاسات بس. */
(function () {
  'use strict';
  var m = /[?&]icons=(a|b)(&|$)/.exec(location.search || '');
  var v = m ? m[1] : 'b';   /* الافتراضي على الستيدج = النسخة النهائية (ب) */
  function apply() {
    try {
      document.documentElement.classList.add('icons-' + v);
      var trio = document.getElementById('hdrTrio');
      if (trio) trio.classList.add('ic-trio');
      var add = document.querySelector('header button[onclick="openClientSubmitModal()"]');
      if (add && add.parentElement) add.parentElement.classList.add('ic-actions');
      /* زرار الألوان: أيقونة أوضح ونص سطر واحد «الألوان» */
      var pal = document.querySelector('header button[onclick="toggleThemePaletteDropdown()"]');
      if (pal) {
        pal.innerHTML = '<i class="fa-solid fa-palette"></i><span>الألوان</span>';
        /* الألوان اللي طلبها المالك جوه قائمة الألوان */
        var dd = pal.parentElement && pal.parentElement.querySelector('div');
        if (dd && !dd.querySelector('.ds-swatch-row')) {
          var row = document.createElement('div');
          row.className = 'ds-swatch-row';
          row.style.cssText = 'display:flex;gap:8px;padding:6px 8px;border-bottom:1px solid #334155;margin-bottom:4px';
          var pals = [
            { k: 'navy', c: '#0b1626', t: 'كحلي' },
            { k: 'black', c: '#0A0D0C', t: 'أسود' },
            { k: 'charcoal', c: '#1F1F1F', t: 'فحمي' }
          ];
          pals.forEach(function (pz) {
            var b = document.createElement('button');
            b.type = 'button';
            b.title = pz.t;
            b.setAttribute('data-pal', pz.k);
            b.style.cssText = 'width:30px;height:30px;border-radius:9999px;background:' + pz.c + ';border:2px solid #D4AF37;cursor:pointer';
            b.onclick = function () {
              document.documentElement.classList.remove('ds-pal-navy', 'ds-pal-black', 'ds-pal-charcoal');
              document.documentElement.classList.add('ds-pal-' + pz.k);
              try { localStorage.setItem('sohag_pal', pz.k); } catch (e) {}
            };
            row.appendChild(b);
          });
          dd.insertBefore(row, dd.firstChild);
        }
        try {
          var saved = localStorage.getItem('sohag_pal');
          if (saved) document.documentElement.classList.add('ds-pal-' + saved);
        } catch (e) {}
      }
      /* الذهبية: فوق قصاد اللوجو بنفس مقاس اللوجو */
      var prem = document.getElementById('premBtn');
      var logoRow = document.querySelector('header div.flex.items-center.gap-2\.5:not(.flex-wrap)');
      if (prem && logoRow && prem.parentElement !== logoRow) logoRow.appendChild(prem);

      /* 506: الألوان + نبّهني كأيقونات جانبية صغيرة خارج الشبكة */
      var sideRow = window.__hdr720 ? null : document.getElementById('dsSideIcons');   /* 720: صف الأيقونات اتقفل قبل أول رسم */
      var palW = window.__hdr720 ? null : document.querySelector('.ic-actions > div.relative');
      var demandBtn = document.querySelector('.ic-actions > button[onclick="openDemandAlertModal()"]');
      if ((palW || demandBtn) && !sideRow) {
        sideRow = document.createElement('div');
        sideRow.id = 'dsSideIcons';
        var actions = document.querySelector('.ic-actions');
        if (actions && actions.parentElement) actions.parentElement.insertBefore(sideRow, actions.nextSibling);
        if (palW) sideRow.appendChild(palW);
        if (demandBtn) sideRow.appendChild(demandBtn);
      }

      /* ===== 501: الذهبية فوق قصاد اللوجو (عبر زر اللوجو نفسه) ===== */
      var logoBtn = document.querySelector('header button[onclick="handleAppLogoAdminTrigger()"]');
      var prem3 = document.getElementById('premBtn');
      if (logoBtn && prem3 && logoBtn.parentElement && prem3.parentElement !== logoBtn.parentElement) {
        logoBtn.parentElement.appendChild(prem3);
      }
      /* ===== 501: شيل أي صندوق تحميل دائم «يتحمّل...» في الخدمات الذهبية ===== */
      function killLoaders(root) {
        try {
          var all = (root || document).querySelectorAll('#premModal div');
          for (var q = 0; q < all.length; q++) {
            var t = (all[q].textContent || '').replace(/[\u064B-\u0652]/g, '').trim();
            if (/^يتحمل\.{0,3}$/.test(t) && all[q].children.length === 0) {
              var box = all[q];
              for (var up = 0; up < 3 && box.parentElement; up++) {
                box = box.parentElement;
                var r = box.getBoundingClientRect();
                if (r.width > 200 && r.height > 30) { box.style.display = 'none'; break; }
              }
              if (box.style.display !== 'none') all[q].style.display = 'none';
            }
          }
        } catch (e) {}
      }
      if (!window.__dsKillBound) {
        window.__dsKillBound = 1;
        setInterval(function () { if (document.getElementById('premModal')) killLoaders(); }, 1500);
      }

      /* ===== تظبيط بوابة التصميم ٣:٠٢ص: أيقونات ≥١٦px · بلاطة الألوان كاملة · نقطة الذهبية ===== */
      var SOLID = "'Font Awesome 6 Free','Font Awesome 5 Free','Font Awesome 6 Pro'";
      var BRAND = "'Font Awesome 6 Brands','Font Awesome 5 Brands'";
      function bigIcon(i) {
        if (!i) return;
        i.style.setProperty('font-size', '14px', 'important');
        i.style.setProperty('line-height', '1', 'important');
        i.style.setProperty('display', 'inline-block', 'important');
        var cl = i.className || '';
        if (cl.indexOf('fa-brands') >= 0) i.style.setProperty('font-family', BRAND, 'important');
        else i.style.setProperty('font-family', SOLID, 'important');
        i.style.setProperty('font-weight', '900', 'important');
      }
      var tiles = document.querySelectorAll('#hdrTrio > *, .ic-actions > *');
      for (var t = 0; t < tiles.length; t++) {
        var ic = tiles[t].querySelector('i');
        bigIcon(ic);
        tiles[t].style.setProperty('overflow', 'visible', 'important');
      }
      /* بلاطة الألوان: الزرار الداخلي يملأ البلاطة (مفيش حبة جوه البلاطة) */
      var palWrap = document.querySelector('.ic-actions > div.relative');
      if (palWrap) {
        palWrap.style.setProperty('border', '1px solid #D4AF37', 'important');
        palWrap.style.setProperty('border-radius', '14px', 'important');
        palWrap.style.setProperty('height', '60px', 'important');
        var pb = palWrap.querySelector('button');
        if (pb) {
          pb.style.setProperty('width', '100%', 'important');
          pb.style.setProperty('height', '100%', 'important');
          pb.style.setProperty('min-height', '60px', 'important');
          pb.style.setProperty('border', '0', 'important');
          pb.style.setProperty('border-radius', '13px', 'important');
          pb.style.setProperty('background', 'transparent', 'important');
          pb.style.setProperty('display', 'flex', 'important');
          pb.style.setProperty('flex-direction', 'column', 'important');
          pb.style.setProperty('align-items', 'center', 'important');
          pb.style.setProperty('justify-content', 'center', 'important');
          pb.style.setProperty('gap', '4px', 'important');
          pb.style.setProperty('font-size', '12px', 'important');
          bigIcon(pb.querySelector('i'));
        }
      }
      /* نقطة «الذهبية» تبان كاملة */
      var prem2 = document.getElementById('premBtn');
      if (prem2) {
        prem2.style.setProperty('overflow', 'visible', 'important');
        var dot = prem2.querySelector('span');
        if (dot) { dot.style.setProperty('z-index', '3', 'important'); dot.style.setProperty('right', '-2px', 'important'); dot.style.setProperty('top', '-2px', 'important'); }
      }
      /* أيقونات كروت الإعلانات (واتساب/اتصال) */
      var cardIcons = document.querySelectorAll('.hb-sh i, .hb-in i, #propertiesGrid i');
      for (var c = 0; c < cardIcons.length; c++) bigIcon(cardIcons[c]);

    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
  window.addEventListener('load', apply);
  setTimeout(apply, 1200);
  setTimeout(apply, 3000);
})();
;
/* ==== filters-ds499.js?v=42 ==== */
/* فلاتر البحث كصفوف منسدلة بأيقونة (accordion) — ستيدج 499.
   الأصل (select) بيفضل في الصفحة ومخفي، وبنغيّر قيمته ونطلق change عشان نفس الدالة تشتغل. */
(function () {
  'use strict';
  var MAP = [
    { id: 'filterSubcat', icon: 'fa-tags' },
    { id: 'filterStatus', icon: 'fa-circle-check' },
    { id: 'sortSelect', icon: 'fa-arrow-down-wide-short' }
  ];
  function build() {
    MAP.forEach(function (cfg) {
      var sel = document.getElementById(cfg.id);
      if (!sel || sel.getAttribute('data-dsacc') === '1') return;
      sel.setAttribute('data-dsacc', '1');
      var wrap = document.createElement('div');
      wrap.className = 'ds-acc';
      var head = document.createElement('button');
      head.type = 'button';
      head.className = 'ds-acc-head';
      var ico = document.createElement('i');
      ico.className = 'fa-solid ' + cfg.icon;
      var label = document.createElement('span');
      label.className = 'ds-acc-label';
      var chev = document.createElement('i');
      chev.className = 'fa-solid fa-chevron-down ds-acc-chev';
      head.appendChild(ico); head.appendChild(label); head.appendChild(chev);
      var panel = document.createElement('div');
      panel.className = 'ds-acc-panel';
      wrap.appendChild(head); wrap.appendChild(panel);
      sel.parentNode.insertBefore(wrap, sel);
      sel.style.display = 'none';
      function syncLabel() {
        var o = sel.options[sel.selectedIndex];
        label.textContent = o ? o.textContent : '';
      }
      function closeAll() {
        var open = document.querySelectorAll('.ds-acc.open');
        for (var i = 0; i < open.length; i++) open[i].classList.remove('open');
      }
      function render() {
        panel.innerHTML = '';
        for (var i = 0; i < sel.options.length; i++) {
          (function (o) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'ds-acc-opt' + (o.selected ? ' on' : '');
            b.textContent = o.textContent;
            b.onclick = function () {
              sel.value = o.value;
              try { sel.dispatchEvent(new Event('change', { bubbles: true })); }
              catch (e) { if (typeof sel.onchange === 'function') sel.onchange(); }
              syncLabel(); closeAll();
            };
            panel.appendChild(b);
          })(sel.options[i]);
        }
      }
      head.onclick = function () {
        var wasOpen = wrap.classList.contains('open');
        closeAll();
        if (!wasOpen) { render(); wrap.classList.add('open'); }
      };
      sel.addEventListener('change', syncLabel);
      syncLabel();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  window.addEventListener('load', build);
  setTimeout(build, 1200);
  setTimeout(build, 3000);
})();
;
/* ==== bottomnav-ds499.js?v=43 ==== */
/* شريط سفلي ثابت + زر «سجل الآن» — ستيدج 499. بيستخدم دوال التطبيق الموجودة، مفيش وظيفة جديدة. */
(function () {
  'use strict';
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function go(fn) { try { if (typeof window[fn] === 'function') { window[fn](); return true; } } catch (e) {} return false; }
  function buildNav() {
    if (document.getElementById('dsBottomNav')) return;
    var nav = el('div', ''); nav.id = 'dsBottomNav'; nav.setAttribute('data-test','bottom-nav');
    var items = [
      { ic: 'fa-house', t: 'الرئيسية', f: function () { try { switchTab('latest'); window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {} } },
      { ic: 'fa-location-dot', t: 'الخريطة', f: function () { try { switchTab('citymap'); } catch (e) {} } },
      { ic: 'fa-pen-to-square', t: 'أضف إعلان', mid: true, f: function () { go('openClientSubmitModal'); } },
      { ic: 'fa-bullhorn', t: 'الأخبار', f: function () { try { switchTab('news'); } catch (e) {} } },
      /* ٦١٥: «تواصل معنا» انتقلت لأيقونة في الهيدر — التاب الخامس بقى «فيديوهات تهمك» */
      { ic: 'fa-video', t: 'فيديوهات تهمك', f: function () {
          try { switchTab('videos'); window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
        } }
    ];
    items.forEach(function (it) {
      var b = el('button', it.mid ? 'ds-mid' : ''); b.type = 'button';
      b.innerHTML = '<i class="' + (it.brand ? 'fa-brands' : 'fa-solid') + ' ' + it.ic + '"></i><span>' + it.t + '</span>';
      b.onclick = it.f; nav.appendChild(b);
    });
    document.body.appendChild(nav);
  }
  function buildSignup() {
    if (document.getElementById('dsSignupBtn')) return;
    var host = document.querySelector('header .flex.items-center.gap-2\\.5') || document.querySelector('header');
    if (!host) return;
    var b = el('button', '', '<i class="fa-solid fa-user-plus"></i> سجل الآن'); b.id = 'dsSignupBtn'; b.type = 'button';
    b.onclick = function () {
      var m = document.getElementById('dsSignupModal');
      if (!m) {
        m = el('div', ''); m.id = 'dsSignupModal';
        m.innerHTML = '<div class="box"><h3>إنشاء حساب جديد</h3>' +
          '<p class="note">التسجيل هيتفتح مع تحديث الحسابات — البيانات تحت للعرض بس ومش بتتحفظ.</p>' +
          '<input placeholder="الاسم بالكامل" disabled><input placeholder="رقم التليفون" disabled>' +
          '<input placeholder="اسم المستخدم" disabled><input placeholder="الإيميل" disabled>' +
          '<input placeholder="كلمة السر" type="password" disabled>' +
          '<div class="row"><button type="button" class="close">إغلاق</button>' +
          '<button type="button" class="send" disabled style="opacity:.6">إنشاء الحساب (قريبًا)</button></div></div>';
        document.body.appendChild(m);
        m.querySelector('.close').onclick = function () { m.classList.remove('on'); };
        m.onclick = function (e) { if (e.target === m) m.classList.remove('on'); };
      }
      m.classList.add('on');
    };
    var grid = document.querySelector('.ic-actions');
    var row = document.createElement('div');
    row.id = 'dsAuthRow';
    row.style.cssText = 'display:flex;gap:8px;width:100%;margin-top:2px';
    var login = document.createElement('button');
    login.type = 'button';
    login.id = 'dsLoginBtn';
    login.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> تسجيل الدخول';
    login.onclick = function () {
      var m = document.getElementById('dsLoginModal');
      if (!m) {
        m = document.createElement('div');
        m.id = 'dsLoginModal';
        m.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl';
        m.innerHTML = '<div style="width:100%;max-width:420px;background:#0b1626;border:1px solid #D4AF37;border-radius:18px;padding:16px;color:#e2e8f0">' +
          '<h3 style="color:#E6C36A;font-size:15px;font-weight:900;margin-bottom:4px">تسجيل الدخول</h3>' +
          '<p style="font-size:11px;color:#94a3b8;font-weight:700;margin-bottom:10px">للدخول هيتفتح مع تحديث الحسابات — البيانات تحت للعرض بس.</p>' +
          '<input placeholder="الإيميل أو اسم المستخدم" disabled style="width:100%;min-height:44px;margin-bottom:8px;padding:0 12px;border-radius:12px;border:1px solid #334155;background:#0f1f35;color:#fff;font-size:13px">' +
          '<input placeholder="كلمة السر" type="password" disabled style="width:100%;min-height:44px;margin-bottom:8px;padding:0 12px;border-radius:12px;border:1px solid #334155;background:#0f1f35;color:#fff;font-size:13px">' +
          '<div style="display:flex;gap:8px;margin-top:4px">' +
          '<button type="button" id="dsLoginClose" style="flex:1;min-height:44px;border-radius:12px;border:0;background:#1f2d3d;color:#e2e8f0;font-size:13px;font-weight:900">إغلاق</button>' +
          '<button type="button" disabled style="flex:1;min-height:44px;border-radius:12px;border:0;background:#D4AF37;color:#0b1626;font-size:13px;font-weight:900;opacity:.6">دخول (قريبًا)</button>' +
          '</div></div>';
        document.body.appendChild(m);
        m.querySelector('#dsLoginClose').onclick = function () { m.remove(); };
        m.onclick = function (e) { if (e.target === m) m.remove(); };
      }
    };
    login.style.cssText = 'flex:1;min-height:46px;border-radius:12px;border:1px solid #D4AF37;background:transparent;color:#E6C36A;font-size:12px;font-weight:900;font-family:inherit;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px';
    b.style.cssText = 'flex:1;min-height:46px;border-radius:12px;border:0;background:#D4AF37;color:#0b1626;font-size:12px;font-weight:900;font-family:inherit;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px';
    row.appendChild(b); row.appendChild(login);
    (grid || host).appendChild(row);
  }
  function boot() { buildNav(); } /* ٦٤٠: صف «سجل الآن/تسجيل الدخول» مش جزء من تصميم الهيدر — اتشال من الستيدج */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.addEventListener('load', boot); setTimeout(boot, 1500); setTimeout(boot, 3500);
})();
;
/* ==== navfix-ds719.js?v=42 ==== */
/* 719: عناوين الشريط السفلي متتقصّش على أي عرض شاشة أو أي تكبير خط.
   القياس على عرض الخانة الفعلي (مش ميديا كويري ثابتة): لو العنوان مش داخل في خانته
   بنستبدله بالصيغة القصيرة، ولو لسه فيه تجاوز بنصغّر خط الشريط خطوة صغيرة لحد ما يدخل. */
(function () {
  'use strict';
  var SHORT = { 'فيديوهات تهمك': 'فيديوهات' };
  var full = null;

  function css() {
    if (document.getElementById('navfix719css')) return;
    var s = document.createElement('style');
    s.id = 'navfix719css';
    s.textContent = '#dsBottomNav span{white-space:nowrap !important;max-width:100% !important;}' +
      '#dsBottomNav button{overflow:visible !important;}' +
      '#dsBottomNav .ds-mid span{margin-top:32px !important;}';
    document.head.appendChild(s);
  }

  function fit() {
    var nav = document.getElementById('dsBottomNav');
    if (!nav) return;
    var btns = [].slice.call(nav.querySelectorAll('button'));
    if (!btns.length) return;
    if (!full) {
      full = btns.map(function (b) {
        var sp = b.querySelector('span');
        return sp ? sp.textContent.trim() : '';
      });
    }
    // ١) نرجّع العنوان الكامل ونمسح أي تصغير سابق
    btns.forEach(function (b, i) {
      var sp = b.querySelector('span');
      if (!sp || !full[i]) return;
      sp.textContent = full[i];
      sp.style.removeProperty('font-size');
    });
    // ٢) لو العنوان مش داخل في خانته: الصيغة القصيرة
    btns.forEach(function (b, i) {
      var sp = b.querySelector('span');
      if (!sp) return;
      var slot = b.getBoundingClientRect().width - 10;
      if (slot > 0 && sp.getBoundingClientRect().width > slot && SHORT[full[i]]) sp.textContent = SHORT[full[i]];
    });
    // ٣) حماية أخيرة: أي عنوان لسه خارج حدود الشريط بنصغّره نص درجة (بحد أدنى ٩.٥px)
    for (var pass = 0; pass < 8; pass++) {
      var n = nav.getBoundingClientRect();
      var bad = null;
      btns.forEach(function (b) {
        var sp = b.querySelector('span');
        if (!sp || bad) return;
        var r = sp.getBoundingClientRect();
        if (r.width && (r.left < n.left + 1 || r.right > n.right - 1)) bad = sp;
      });
      if (!bad) break;
      var fs = parseFloat(getComputedStyle(bad).fontSize) || 12;
      if (fs <= 9.5) break;
      bad.style.setProperty('font-size', (fs - 0.5) + 'px', 'important');
    }
  }

  function boot() { css(); fit(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.addEventListener('load', boot);
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', fit);
  try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); } catch (e) {}
  [120, 400, 900, 1600, 3000, 5000].forEach(function (t) { setTimeout(boot, t); });
})();
;
/* ==== coldstart-ds500.js?v=42 ==== */
/* 501: فتح بارد = الرئيسية دايماً · الرجوع من الخلفية = نفس الصفحة · البروفايل بس لما المستخدم يطلبه */
(function () {
  'use strict';
  var KEY = 'sohag_boot_home';
  function norm(t) { return String(t || '').replace(/[أإآ]/g, 'ا').replace(/[\u064B-\u0652]/g, '').trim(); }
  function home() {
    try { if (typeof switchTab === 'function') switchTab('latest'); } catch (e) {}
    try { window.scrollTo(0, 0); } catch (e) {}
    /* أي مودال حساب/بروفايل اتفتح لوحده على الفتح البارد يتقفل */
    ['cloudLoginModal', 'adminLoginModal'].forEach(function (id) {
      var e = document.getElementById(id);
      if (e && !e.classList.contains('hidden')) e.classList.add('hidden');
    });
  }
  function cold() {
    var fresh = false;
    try { fresh = sessionStorage.getItem(KEY) !== '1'; } catch (e) { fresh = true; }
    if (fresh) {
      try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
      home();
      setTimeout(home, 900);
      setTimeout(home, 2200);
    }
    if (cold._bound) return;
    cold._bound = true;
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t) return;
      var txt = norm(t.textContent);
      if (t.id === 'oldApkLater' || txt === norm('لاحقًا') || txt === norm('لاحقاً')) setTimeout(home, 250);
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', cold); else cold();
  window.addEventListener('load', cold);
})();
;
/* ==== prem-top-ds576.js?v=42 ==== */
/* 562: مفيش أي كتابة مقاسات ولا polling — الشريط الذهبي في الـHTML، والقمر بيتنقل مرة واحدة لصف الهيدر */
(function () {
  'use strict';
  function once() {
    try {
      var fab = document.getElementById('nightDayFab');
      var logo = document.querySelector('header button[onclick="handleAppLogoAdminTrigger()"]');
      var row = logo && logo.parentElement;
      var iconRow = document.getElementById('dsIconRow');
      var bell = document.querySelector('header button[onclick="openDemandAlertModal()"]');
      var pal = document.querySelector('header div.relative');
      if (iconRow) {
        if (bell && bell.parentElement !== iconRow) iconRow.appendChild(bell);
        if (pal && pal.parentElement !== iconRow) iconRow.appendChild(pal);
      }
      var back = document.getElementById('dsBack');
      if (back && iconRow) {
        if (back.parentElement !== iconRow) iconRow.insertBefore(back, iconRow.firstChild);
        back.style.setProperty('position', 'static', 'important');
        back.style.setProperty('inset', 'auto', 'important');
        back.style.setProperty('left', 'auto', 'important');
        back.style.setProperty('top', 'auto', 'important');
      }
      if (fab && iconRow) {
        if (fab.parentElement !== iconRow) iconRow.appendChild(fab);
        fab.style.setProperty('position', 'static', 'important');
        fab.style.setProperty('inset', 'auto', 'important');
        fab.style.setProperty('right', 'auto', 'important');
        fab.style.setProperty('bottom', 'auto', 'important');
        fab.style.setProperty('left', 'auto', 'important');
        fab.style.setProperty('width', '44px', 'important');
        fab.style.setProperty('min-width', '44px', 'important');
        fab.style.setProperty('height', '44px', 'important');   /* القمر مع الجرس والألوان في الهيدر — مفيش أي عنصر عايم فوق الكروت */
        return true;
      }
      return !!(fab && row);
    } catch (e) { return false; }
  }
  var tries = 0;
  function tick() { if (once() || ++tries > 40) return; requestAnimationFrame(tick); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick); else tick();
  [400, 1200, 2500, 4500, 7000].forEach(function (t) { setTimeout(function () { tries = 0; tick(); }, t); });
})();
;
/* ==== msg-ds512.js?v=42 ==== */
/* 512: موديول الرسائل — نجاح/خطأ/تعليمات بشكل مختلف + عربي واضح + aria-live */
(function () {
  'use strict';
  var HOST;
  function host() {
    if (HOST && document.body.contains(HOST)) return HOST;
    HOST = document.getElementById('dsMsgHost');
    if (!HOST) {
      HOST = document.createElement('div');
      HOST.id = 'dsMsgHost';
      HOST.setAttribute('role', 'status');
      HOST.setAttribute('aria-live', 'polite');
      HOST.setAttribute('aria-atomic', 'true');
      document.body.appendChild(HOST);
    }
    return HOST;
  }
  var ERR_WORDS = ['خطأ', 'فشل', 'مقدرتش', 'تعذر', 'مش قادر', 'غير صحيح', 'مرفوض', 'ممنوع', 'مش متاح', 'حصلت مشكلة'];
  function looksError(t) {
    for (var i = 0; i < ERR_WORDS.length; i++) if (t.indexOf(ERR_WORDS[i]) >= 0) return true;
    return false;
  }
  function clean(t) {
    var s = String(t == null ? '' : t);
    var i = s.indexOf(':');
    if (i > 0) {
      var tail = s.slice(i + 1);
      if (/[A-Za-z]{4,}|Error|undefined|null|object/.test(tail)) s = s.slice(0, i).trim() + ' — حاول تاني، ولو المشكلة كملت كلّم الدعم.';
    }
    s = s.replace(/\b(Error|TypeError|undefined|null|NaN)\b/g, '').replace(/\s{2,}/g, ' ').trim();
    return s || 'حصلت مشكلة غير متوقعة — حاول تاني.';
  }
  function show(kind, text) {
    var h = host();
    var t = clean(text);
    if (kind === 'auto') kind = looksError(t) ? 'error' : 'success';
    var el = document.createElement('div');
    el.className = 'ds-msg ds-msg-' + kind;
    el.innerHTML = '<i class="fa-solid ' + (kind === 'error' ? 'fa-circle-exclamation' : kind === 'info' ? 'fa-circle-info' : 'fa-circle-check') + '"></i><span></span>';
    el.querySelector('span').textContent = t;
    h.appendChild(el);
    setTimeout(function () { el.classList.add('out'); }, kind === 'error' ? 6000 : 3200);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, kind === 'error' ? 6500 : 3700);
    return el;
  }
  window.dsMsg = { show: show, success: function (t) { return show('success', t); }, error: function (t) { return show('error', t); }, info: function (t) { return show('info', t); } };
  /* showToast الأصلي كان لون واحد للنجاح والخطأ — بقى بيفرّق */
  var oldToast = window.showToast;
  window.showToast = function (msg) {
    try { return show('auto', msg); } catch (e) { if (oldToast) return oldToast.apply(this, arguments); }
  };
  /* alert() كان بيطلع بره نظام الرسائل */
  window.alert = function (msg) { try { show('auto', msg); } catch (e) {} };
  /* #toastBox كان من غير aria-live */
  function aria() {
    var b = document.getElementById('toastBox');
    if (b && !b.getAttribute('role')) { b.setAttribute('role', 'status'); b.setAttribute('aria-live', 'polite'); }
  }
  aria(); setTimeout(aria, 1500); setTimeout(aria, 4000);
  /* كارت «قريباً»: زراره يقول إنه لسه مش متاح بدل «دخول» */
  function soonBtn() {
    try {
      var b = document.querySelector('#stageGate .sgCard.w .sgGo, #stageGate .sgGo.off');
      if (b && b.textContent.trim() === 'دخول') {
        b.textContent = 'لسه مش متاح';
        b.style.opacity = '.55';
        b.title = 'القسم هيفتح لما بياناته تجهز';
      }
    } catch (e) {}
  }
  soonBtn(); setTimeout(soonBtn, 1200); setTimeout(soonBtn, 3000);

})();
;
/* ==== guard-ds514.js?v=42 ==== */
/* 577: cloudSaveVerified بترجّع {ok,msg} — تقول الحقيقة: نجح فعلاً، ولا فشل، ولا لسه على الجهاز */
(function () {
  'use strict';
  window.cloudSaveVerified = function (key) {
    return new Promise(function (resolve) {
      function fail(msg) { resolve({ ok: false, msg: msg || 'مش متأكد إن الحفظ وصل' }); }
      try {
        if (typeof window.cloudHasSession === 'function' && !window.cloudHasSession()) { fail('مفيش تسجيل دخول للسحابة — التغيير اتحفظ على جهازك بس'); return; }
        if (typeof window.cloudFlushAll !== 'function') { fail('مفيش دالة رفع للسحابة'); return; }
        var p = window.cloudFlushAll();
        if (!p || typeof p.then !== 'function') { fail('الرفع ما رجعش وعد'); return; }
        p.then(function (r) {
          if (r && typeof r === 'object' && typeof r.ok !== 'undefined') {
            resolve({ ok: !!r.ok, msg: r.ok ? '' : (r.msg || 'ما اترفعش') });
          } else { resolve({ ok: !!r, msg: r ? '' : 'الرفع ما رجعش نتيجة' }); }
        }).catch(function (e) { fail(String((e && e.message) || e).slice(0, 90)); });
      } catch (e) { fail(String((e && e.message) || e).slice(0, 90)); }
    });
  };
})();
;
/* ==== layout-ds517.js?v=42 ==== */
/* 517: تقليل الزحمة فوق أول إعلان + حالة فراغ للأقسام + شارة النسخة تحت الشريط */
(function () {
  'use strict';
  function moveBelowProps(el) {
    try {
      var props = document.getElementById('propertiesSection');
      if (!el || !props || !props.parentElement) return;
      if (el === props || el.contains(props)) return;
      if (!(props.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING)) return;
      props.parentElement.insertBefore(el, props.nextSibling);
    } catch (e) {}
  }
  function declutter() {
    /* كارت الإحصائيات */
    var stats = null;
    var secs = document.querySelectorAll('main > section');
    for (var i = 0; i < secs.length; i++) {
      if ((secs[i].innerText || '').indexOf('إحصائيات العروض المتاحة') >= 0 && secs[i].id !== 'propertiesSection') { stats = secs[i]; break; }
    }
    if (stats) moveBelowProps(stats);
    /* ٦٧١: شريط الأخبار مايتنقلش تحت — المالك عايزه تحت الهيدر على طول في كل المقاسات */
    /* (كان هنا moveBelowProps على .ticker-sticky — اتشال بطلب المالك) */
  }
  function emptyStates() {
    try {
      var boxes = document.querySelectorAll('[id$="Grid"], [id$="List"]');
      for (var i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        if (!b || b.children.length > 0) continue;
        if (b.getBoundingClientRect().height === 0) continue;
        if (b.getAttribute('data-ds-empty') === '1') continue;
        b.setAttribute('data-ds-empty', '1');
        var d = document.createElement('div');
        d.className = 'ds-empty';
        d.innerHTML = '<i class="fa-solid fa-inbox"></i><div>لسه مفيش إعلانات في القسم ده.</div>' +
          '<button type="button">أضف إعلانك</button>';
        d.querySelector('button').onclick = function () { try { openClientSubmitModal(); } catch (e) {} };
        b.appendChild(d);
      }
    } catch (e) {}
  }
  function badge() {
    try {
      var all = document.querySelectorAll('body div, body span');
      for (var i = 0; i < all.length; i++) {
        var t = (all[i].textContent || '').trim();
        if (t.indexOf('نسخة تجريبية') === 0 && t.length < 30) {
          var r = all[i].getBoundingClientRect();
          if (r.height > 0 && r.height < 40) { all[i].style.setProperty('z-index', '30', 'important'); }
        }
      }
    } catch (e) {}
  }
  function boot() { declutter(); emptyStates(); badge(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.addEventListener('load', boot);
  setTimeout(boot, 1200); setTimeout(boot, 3000); setTimeout(boot, 6000);
})();
;
/* ==== nav-ds518.js?v=43 ==== */
/* 518: رجوع موحّد لكل قسم + شيل زر «سوهاج» العريض من الهيدر + زرار رجوع الجهاز مبيطلعوش من التطبيق */
(function () {
  'use strict';
  function hideSohagTile() {
    var t = document.getElementById('hdrSohagBtn');
    if (t) t.style.setProperty('display', 'none', 'important');
  }
  function back() {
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
    return false;
  }
  function mkBtn() {
    if (document.getElementById('dsBack')) return;
    var b = document.createElement('button');
    b.id = 'dsBack';
    b.setAttribute('data-test','back-btn');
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
      b.style.setProperty('display', gateHidden ? 'inline-flex' : 'none', 'important');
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
    if (b) b.style.display = inApp ? 'inline-flex' : 'none';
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
;
/* ==== pal-ds528.js?v=42 ==== */
/* 528: كارت الألوان — شيت مثبّت تحت أيقونة الألوان، جوّه الشاشة على أي عرض، وبيشتغل فعلاً */
(function () {
  'use strict';
  function init() {
    try {
      var btn = document.querySelector('header button[onclick="toggleThemePaletteDropdown()"]');
      var panel = document.getElementById('themePaletteDropdown');
      if (!btn || !panel) return false;
      if (panel.dataset.ds528) return true;
      panel.dataset.ds528 = '1';

      /* X للإغلاق */
      if (!panel.querySelector('.ds528-x')) {
        var x = document.createElement('button');
        x.type = 'button';
        x.className = 'ds528-x';
        x.setAttribute('aria-label', 'إغلاق');
        x.innerHTML = '&times;';
        x.onclick = function (e) { e.stopPropagation(); close(); };
        panel.insertBefore(x, panel.firstChild);
      }

      function place() {
        panel.style.setProperty('position', 'fixed', 'important');
        panel.style.setProperty('inset', 'auto', 'important');
        panel.style.setProperty('margin', '0', 'important');
        panel.style.setProperty('width', Math.min(300, window.innerWidth - 24) + 'px', 'important');
        panel.style.setProperty('max-height', 'none', 'important');
        panel.style.setProperty('overflow-y', 'auto', 'important');
        panel.style.setProperty('z-index', '99999', 'important');
        var b = btn.getBoundingClientRect();
        var w = Math.min(300, window.innerWidth - 24);
        var left = b.left + b.width / 2 - w / 2;
        left = Math.max(12, Math.min(left, window.innerWidth - w - 12));
        var top = b.bottom + 8;
        panel.style.setProperty('left', left + 'px', 'important');
        panel.style.setProperty('right', 'auto', 'important');
        panel.style.setProperty('top', top + 'px', 'important');
        panel.style.setProperty('bottom', 'auto', 'important');
      }

      function open() {
        place();
        panel.classList.remove('hidden');
        panel.style.setProperty('display', 'block', 'important');
        document.documentElement.classList.add('ds528-open');
      }
      function close() {
        panel.classList.add('hidden');
        panel.style.setProperty('display', 'none', 'important');
        document.documentElement.classList.remove('ds528-open');
      }
      window.ds528Close = close;

      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (panel.classList.contains('hidden') || panel.style.display === 'none') { open(); } else { close(); }
      }, true);

      document.addEventListener('click', function (e) {
        if (!document.documentElement.classList.contains('ds528-open')) return;
        if (panel.contains(e.target) || btn.contains(e.target)) return;
        close();
      }, true);
      window.addEventListener('resize', function () {
        if (document.documentElement.classList.contains('ds528-open')) place();
      });
      window.addEventListener('scroll', function () {
        if (document.documentElement.classList.contains('ds528-open')) place();
      }, true);
      return true;
    } catch (e) { return false; }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  setTimeout(init, 1200); setTimeout(init, 3000);
})();
