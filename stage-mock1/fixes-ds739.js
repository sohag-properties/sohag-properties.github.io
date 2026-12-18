/* 739: aria-label للأيقونات + أيقونة الوضع الليلي (شمس/قمر) + الرجوع مخفي على الرئيسية + أيقونة واتساب */
(function () {
  if (window.__fx739) return; window.__fx739 = 1;

  function label() {
    var back = document.getElementById('dsBack');
    if (back) {
      back.setAttribute('aria-label', 'رجوع');
      if (!back.getAttribute('title')) back.setAttribute('title', 'رجوع');
    }
    var bell = document.querySelector('header button[onclick="openDemandAlertModal()"]');
    if (bell) {
      bell.setAttribute('aria-label', 'تنبيهات الطلبات');
      if (!bell.getAttribute('title')) bell.setAttribute('title', 'تنبيهات الطلبات');
    }
    var pal = document.querySelector('header div.relative > button, #hdrTrio #palBtn');
    if (pal && !pal.getAttribute('aria-label')) {
      pal.setAttribute('aria-label', 'تغيير ألوان التطبيق');
      if (!pal.getAttribute('title')) pal.setAttribute('title', 'تغيير ألوان التطبيق');
    }
  }

  function isDark() {
    try {
      var b = getComputedStyle(document.body).backgroundColor || '';
      var m = b.match(/\d+/g);
      if (!m) return false;
      var lum = (0.299 * +m[0] + 0.587 * +m[1] + 0.114 * +m[2]);
      return lum < 110;
    } catch (e) { return false; }
  }

  function nightIcon() {
    var fab = document.getElementById('nightDayFab');
    if (!fab) return;
    var i = fab.querySelector('i');
    if (!i) return;
    var dark = isDark();
    var want = dark ? 'fa-sun' : 'fa-moon';
    if (!i.classList.contains(want)) {
      i.className = 'fa-solid ' + want;
    }
    fab.setAttribute('aria-label', dark ? 'الوضع النهاري' : 'الوضع الليلي');
    fab.setAttribute('title', dark ? 'الوضع النهاري' : 'الوضع الليلي');
  }

  /* الرجوع يظهر جوه الأقسام بس */
  var inSection = false;
  function activeTab() {
    var a = document.querySelector('.tab-btn.bg-gold-500');
    if (!a || !a.id) return '';
    return String(a.id).replace(/^tab-/, '');
  }
  function backVis() {
    var back = document.getElementById('dsBack');
    if (!back) return;
    var gate = document.getElementById('stageGate');
    var gateHidden = gate ? getComputedStyle(gate).display === 'none' : true;
    var tab = activeTab();
    var isHome = (!tab || tab === 'home' || tab === 'latest');
    var show = gateHidden && !isHome;
    window.__inSection = show;
    back.style.setProperty('display', show ? 'inline-flex' : 'none', 'important');
    document.documentElement.classList.toggle('ds-home', !show);
  }
  try {
    var origSwitch = window.switchTab;
    if (typeof origSwitch === 'function' && !origSwitch.__wrapped) {
      var wrapped = function (t) {
        inSection = !!t && String(t) !== 'home'; window.__inSection = inSection;
        setTimeout(backVis, 60); setTimeout(backVis, 400);
        return origSwitch.apply(this, arguments);
      };
      wrapped.__wrapped = 1;
      window.switchTab = wrapped;
    }
  } catch (e) {}

  function waIcon() {
    [].slice.call(document.querySelectorAll('button, a')).forEach(function (el) {
      var t = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (t.indexOf('شارك واتساب') === -1) return;
      var i = el.querySelector('i');
      if (i && !i.classList.contains('fa-whatsapp')) { i.className = 'fa-brands fa-whatsapp'; }
      el.setAttribute('aria-label', 'شارك على واتساب');
    });
  }

  /* إغلاق سوق الجملة: لو wsClose ما سكّرش الشاشة، اقفلها بالقوة */
  function hardClose() {
    setTimeout(function () {
      try {
        var m = document.getElementById('wsRoot');
        if (m && getComputedStyle(m).display !== 'none') {
          m.style.display = 'none';
          document.body.style.overflow = '';
          if (location.hash) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
        }
      } catch (e) {}
    }, 180);
  }
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    var b = t && t.closest ? t.closest('button, a') : null;
    if (!b) return;
    var txt = (b.textContent || '').replace(/\s+/g, ' ').trim();
    if (txt.indexOf('إغلاق') > -1) hardClose();
  }, true);


  /* 744: بلاطة القسم الذهبي جنب التلاتة بنفس المقاس */
  function goldRow() {
    var trio = document.getElementById('hdrTrio');
    var gold = document.getElementById('dsGoldRow');
    if (!trio || !gold) return;
    if (gold.parentElement !== trio) trio.appendChild(gold);
    var kids = [].slice.call(trio.children);
    kids.forEach(function (k) {
      k.style.setProperty('flex', '1 1 0', 'important');
      k.style.setProperty('min-width', '0', 'important');
      k.style.setProperty('width', 'auto', 'important');
      k.style.setProperty('max-width', 'none', 'important');
      k.style.setProperty('min-height', '54px', 'important');
      k.style.setProperty('margin', '0', 'important');
      k.style.setProperty('font-size', '12px', 'important');
    });
    gold.style.setProperty('display', 'flex', 'important');
    gold.style.setProperty('align-items', 'center', 'important');
    gold.style.setProperty('justify-content', 'center', 'important');
    gold.style.setProperty('overflow', 'visible', 'important');
    gold.style.setProperty('padding', '0', 'important');
    var inner = gold.querySelector('#premBtn') || gold.firstElementChild;
    if (inner) {
      var lbl = inner.querySelector('span');
      if (lbl) {
        lbl.id = 'dsGoldLbl';
        lbl.textContent = (window.innerWidth <= 480) ? 'الذهبي' : 'القسم الذهبي';
        lbl.style.setProperty('white-space', 'nowrap', 'important');
        lbl.style.setProperty('overflow', 'visible', 'important');
        lbl.style.setProperty('text-overflow', 'clip', 'important');
        lbl.style.setProperty('display', 'inline-block', 'important');
        lbl.style.setProperty('font-size', '13px', 'important');
        lbl.style.setProperty('line-height', '1.1', 'important');
        lbl.style.setProperty('color', '#09263a', 'important');
        lbl.style.setProperty('visibility', 'visible', 'important');
        lbl.style.setProperty('opacity', '1', 'important');
      }
      inner.style.setProperty('width', '100%', 'important');
      inner.style.setProperty('max-width', 'none', 'important');
      inner.style.setProperty('height', '54px', 'important');
      inner.style.setProperty('min-height', '54px', 'important');
      inner.style.setProperty('box-sizing', 'border-box', 'important');
      inner.style.setProperty('margin', '0', 'important');
      inner.style.setProperty('font-size', '12px', 'important');
      inner.style.setProperty('overflow', 'visible', 'important');
    }
  }


  /* 750: باليتة الألوان — كحلي/أسود/فحمي ظاهرة للعميل */
  function swatches() {
    var panels = [];
    [].slice.call(document.querySelectorAll('button[onclick*="applyAppTheme"]')).forEach(function (b) {
      var p = b.parentElement;
      if (p && panels.indexOf(p) < 0) panels.push(p);
    });
    panels.forEach(function (dd) {
      if (!dd || dd.querySelector('.ds-swatch-row')) return;
      var row = document.createElement('div');
      row.className = 'ds-swatch-row';
      row.style.cssText = 'display:flex!important;gap:10px;padding:8px;border-bottom:1px solid #334155;margin:0 0 6px 0;align-items:center;justify-content:center;position:relative;z-index:9;visibility:visible;opacity:1;height:auto;flex-wrap:nowrap';
      var pal = [{k:'navy',c:'#0b1626',t:'كحلي'},{k:'black',c:'#0A0D0C',t:'أسود'},{k:'charcoal',c:'#1F1F1F',t:'فحمي'}];
      pal.forEach(function (pz) {
        var bt = document.createElement('button');
        bt.type = 'button';
        bt.setAttribute('data-pal', pz.k);
        bt.title = pz.t;
        bt.setAttribute('aria-label', pz.t);
        bt.style.cssText = 'width:44px!important;height:44px!important;min-width:44px;border-radius:9999px;background:' + pz.c +
          ';border:2px solid #D4AF37;cursor:pointer;display:inline-block;padding:0';
        bt.onclick = function () {
          document.documentElement.classList.remove('ds-pal-navy','ds-pal-black','ds-pal-charcoal');
          document.documentElement.classList.add('ds-pal-' + pz.k);
          try { localStorage.setItem('sohag_pal', pz.k); } catch (e) {}
        };
        row.appendChild(bt);
      });
      var firstTheme = dd.querySelector('button[onclick*="applyAppTheme"]');
      if (firstTheme) dd.insertBefore(row, firstTheme); else dd.appendChild(row);
    });
    return;
    if (!dd) return;
    if (dd.querySelector('.ds-swatch-row')) return;
    var row = document.createElement('div');
    row.className = 'ds-swatch-row';
    row.style.cssText = 'display:flex!important;gap:10px;padding:8px;border-bottom:1px solid #334155;margin:0 0 6px 0;align-items:center;justify-content:center;position:relative;z-index:9;visibility:visible;opacity:1;height:auto;flex-wrap:nowrap';
    var pal = [{k:'navy',c:'#0b1626',t:'كحلي'},{k:'black',c:'#0A0D0C',t:'أسود'},{k:'charcoal',c:'#1F1F1F',t:'فحمي'}];
    pal.forEach(function (pz) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-pal', pz.k);
      b.title = pz.t;
      b.setAttribute('aria-label', pz.t);
      b.style.cssText = 'width:34px!important;height:34px!important;min-width:34px;border-radius:9999px;background:' + pz.c +
        ';border:2px solid #D4AF37;cursor:pointer;display:inline-block;padding:0';
      b.onclick = function () {
        document.documentElement.classList.remove('ds-pal-navy','ds-pal-black','ds-pal-charcoal');
        document.documentElement.classList.add('ds-pal-' + pz.k);
        try { localStorage.setItem('sohag_pal', pz.k); } catch (e) {}
      };
      row.appendChild(b);
    });
    var firstTheme = dd.querySelector('button[onclick*="applyAppTheme"]');
    if (firstTheme) dd.insertBefore(row, firstTheme); else dd.appendChild(row);
  }

  function run() { try { window.__inSection = inSection; label(); nightIcon(); backVis(); waIcon(); goldRow(); swatches();
  setTimeout(goldRow, 400); setTimeout(goldRow, 1400);
  [200,600,1200,2500,4000].forEach(function(t){ setTimeout(function(){ backVis(); goldRow(); swatches(); }, t); });
  window.addEventListener('resize', function(){ setTimeout(goldRow, 60); }); } catch (e) {} }
  function loop() { run(); setTimeout(run, 700); setTimeout(run, 2000); setTimeout(run, 4000); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', loop); else loop();
  window.addEventListener('load', loop);
  document.addEventListener('click', function () { setTimeout(run, 120); setTimeout(run, 500); }, true);
  setInterval(run, 3000);
})();
