/* 501: «الذهبية» فوق قصاد لوجو التطبيق بنفس مقاسه — سكربت مستقل عشان ميفشلش مع غيره */
(function () {
  'use strict';
  function move() {
    try {
      var prem = document.getElementById('premBtn');
      var sec = document.querySelector('nav button[onclick="toggleFlexibleMenuDrawer()"]');
      if (!prem || !sec) return false;
      /* 526: بلاطة الذهبية تنزل جنب «الأقسام والبحث» في نفس الصف */
      /* 538: الذهبية بلاطة رابعة في صف الأقسام بنفس المقاس بالظبط */
      /* 547: الذهبية صف لوحدها تحت التلاتة، بنفس مقاس بلاطة قسم ومحاذية لبداية الصف */
      var trio = document.getElementById('hdrTrio');
      if (trio) {
        trio.style.setProperty('flex-wrap', 'nowrap', 'important');
        trio.style.setProperty('gap', '6px', 'important');
        trio.style.setProperty('display', 'flex', 'important');
        [].forEach.call(trio.children, function (el) {
          if (el === prem) return;
          el.style.setProperty('flex', '0 0 calc((100% - 12px)/3)', 'important');
          el.style.setProperty('width', 'calc((100% - 12px)/3)', 'important');
          el.style.setProperty('max-width', 'calc((100% - 12px)/3)', 'important');
          el.style.setProperty('height', '54px', 'important');
          el.style.setProperty('border-radius', '16px', 'important');
        });
        var gold = document.getElementById('dsGoldRow');
        if (!gold) {
          gold = document.createElement('div');
          gold.id = 'dsGoldRow';
          trio.parentElement.insertBefore(gold, trio.nextSibling);
        }
        if (prem.parentElement !== gold) gold.appendChild(prem);
        /* 549: عرض الشريط بالبكسل من عرض صف البلاطات نفسه — نفس عرض «الأقسام والبحث» */
        var tw2 = Math.round(trio.getBoundingClientRect().width);
        if (tw2 > 100) {
          gold.style.setProperty('width', tw2 + 'px', 'important');
          gold.style.setProperty('display', 'flex', 'important');
          gold.style.setProperty('justify-content', 'stretch', 'important');
          gold.style.setProperty('margin', '6px 0 0', 'important');
          prem.style.setProperty('flex', '1 1 auto', 'important');
          prem.style.setProperty('width', tw2 + 'px', 'important');
          prem.style.setProperty('max-width', tw2 + 'px', 'important');
          prem.style.setProperty('height', '46px', 'important');
          prem.style.setProperty('min-height', '46px', 'important');
          prem.style.setProperty('max-height', '46px', 'important');
          prem.style.setProperty('border-radius', '12px', 'important');
        }
      }
      prem.style.setProperty('border-radius', '12px', 'important');
      prem.style.setProperty('display', 'inline-flex', 'important');
      prem.style.setProperty('flex', '1 1 auto', 'important');
      prem.style.setProperty('flex-direction', 'row', 'important');
      prem.style.setProperty('align-items', 'center', 'important');
      prem.style.setProperty('justify-content', 'center', 'important');
      prem.style.setProperty('gap', '3px', 'important');
      prem.style.setProperty('font-size', '12px', 'important');
      prem.style.setProperty('line-height', '1', 'important');
      prem.style.setProperty('margin', '0', 'important');
      prem.style.setProperty('padding', '0 4px', 'important');
      prem.style.setProperty('overflow', 'visible', 'important');
      var lbl = prem.querySelector('span:not([style])');
      if (lbl && lbl.textContent.trim() !== 'القسم الذهبي') lbl.textContent = 'القسم الذهبي';
      var ic = prem.querySelector('i');
      if (ic) { ic.style.setProperty('font-size', '16px', 'important'); ic.style.setProperty('font-family', "'Font Awesome 6 Free','Font Awesome 5 Free'", 'important'); }
      return true;
    } catch (e) { return false; }
  }

  /* 530: القمر جوه الشريط السفلي على اليمين — مش بيغطي أي كارت */
  function dockMoon() {
    try {
      var fab = document.getElementById('nightDayFab');
      var nav = document.getElementById('dsBottomNav');
      if (!fab || !nav) return false;
      /* 561: القمر عايم فوق الشريط السفلي — مش سِلوْت جواه */
      if (fab.parentElement !== document.body) { document.body.appendChild(fab); }
      return true;
    } catch (e) { return false; }
  }
  setInterval(dockMoon, 1500); setTimeout(dockMoon, 800);

  /* 507: الألوان + نبّهني أيقونات جانبية 44px خارج الشبكة (سكربت مستقل) */
  function sideIcons() {
    try {
      var actions = document.querySelector('.ic-actions');
      if (!actions) return false;
      var palW = actions.querySelector('div.relative');
      var dem = actions.querySelector('button[onclick="openDemandAlertModal()"]');
      /* 532: الألوان والجرس فوق في صف الهيدر قصاد الاسم واللوجو */
      var logo = document.querySelector('header button[onclick="handleAppLogoAdminTrigger()"]');
      var row = logo && logo.parentElement;
      if (!row) return false;
      if (palW && palW.parentElement !== row) row.appendChild(palW);
      if (dem && dem.parentElement !== row) row.appendChild(dem);
      [palW, dem].forEach(function (el) {
        if (!el) return;
        el.style.setProperty('width', '44px', 'important');
        el.style.setProperty('min-width', '44px', 'important');
        el.style.setProperty('max-width', '44px', 'important');
        el.style.setProperty('height', '44px', 'important');
        el.style.setProperty('min-height', '44px', 'important');
        el.style.setProperty('flex', '0 0 44px', 'important');
        el.style.setProperty('align-self', 'center', 'important');
      });
      var pb = palW && palW.querySelector('button');
      if (pb) {
        pb.style.setProperty('width', '44px', 'important');
        pb.style.setProperty('height', '44px', 'important');
        pb.style.setProperty('padding', '0', 'important');
        pb.style.setProperty('justify-content', 'center', 'important');
      }
      var old = document.getElementById('dsSideIcons');
      if (old && !old.children.length) old.style.setProperty('display', 'none', 'important');
      return true;
    } catch (e) { return false; }
  }

  /* 530: القمر جوه الشريط السفلي على اليمين — مش بيغطي أي كارت */
  function dockMoon() {
    try {
      var fab = document.getElementById('nightDayFab');
      var nav = document.getElementById('dsBottomNav');
      if (!fab || !nav) return false;
      /* 561: القمر عايم فوق الشريط السفلي — مش سِلوْت جواه */
      if (fab.parentElement !== document.body) { document.body.appendChild(fab); }
      return true;
    } catch (e) { return false; }
  }
  setInterval(dockMoon, 1500); setTimeout(dockMoon, 800);

  /* 507: الألوان + نبّهني أيقونات جانبية 44px خارج الشبكة (سكربت مستقل) */
  function sideIcons() {
    try {
      var actions = document.querySelector('.ic-actions');
      if (!actions) return false;
      var row = document.getElementById('dsSideIcons');
      if (!row) {
        row = document.createElement('div');
        row.id = 'dsSideIcons';
        actions.parentElement.insertBefore(row, actions.nextSibling);
      }
      var palW = actions.querySelector('div.relative');
      var dem = actions.querySelector('button[onclick="openDemandAlertModal()"]');
      if (dem && dem.parentElement !== row) row.appendChild(dem);
      if (palW && palW.parentElement !== row) row.appendChild(palW);
      /* 526: زرار الرجوع في صف اللوجو — مش هيعّمي على كارت ولا سعر، ومش بياخد مكان في صف الأيقونات */
      var bk = document.getElementById('dsBack');
      var logoRow = document.querySelector('header button[onclick="handleAppLogoAdminTrigger()"]');
      var lr = logoRow && logoRow.parentElement;
      if (bk && lr && bk.parentElement !== lr) { lr.appendChild(bk); }
      [palW, dem].forEach(function (el) {
        if (!el) return;
        el.style.setProperty('width', '44px', 'important');
        el.style.setProperty('min-width', '44px', 'important');
        el.style.setProperty('max-width', '44px', 'important');
        el.style.setProperty('height', '44px', 'important');
        el.style.setProperty('flex', '0 0 44px', 'important');
      });
      var pb = palW && palW.querySelector('button');
      if (pb) {
        pb.style.setProperty('width', '44px', 'important');
        pb.style.setProperty('height', '44px', 'important');
        pb.style.setProperty('min-height', '0', 'important');
        pb.style.setProperty('padding', '0', 'important');
        pb.style.setProperty('border', '0', 'important');
        pb.style.setProperty('background', 'transparent', 'important');
        var psp = pb.querySelector('span');
        if (psp) psp.style.setProperty('display', 'none', 'important');
      }
      return true;
    } catch (e) { return false; }
  }

  /* 515: قائمة الألوان متفضلش مفتوحة على الشاشة — تتقفل عند التحميل وعند أي دوسة برّاها */
  function closePalette() {
    try {
      var w = document.querySelector('header div.relative');
      if (!w) return;
      var dd = w.querySelector('div');
      if (dd && getComputedStyle(dd).display !== 'none') { dd.classList.add('hidden'); dd.style.display = 'none'; }
    } catch (e) {}
  }
  closePalette(); setTimeout(closePalette, 1500); setTimeout(closePalette, 4000);
  document.addEventListener('click', function (ev) {
    try {
      var w = document.querySelector('header div.relative');
      if (w && !w.contains(ev.target)) closePalette();
    } catch (e) {}
  }, true);


  /* 516: زر الوضع الليلي/النهاري يدخل صف الأيقونات الجانبية — مفيش حاجة عايمة فوق المحتوى */
  function dockNight() { return; /* 524: القمر رجع يطفو تحت على اليمين زي اللايف */
  }
  function _unusedDockNight() {
    try {
      var fab = document.getElementById('nightDayFab');
      var row = document.getElementById('dsSideIcons');
      if (!fab || !row) return;
      if (fab.parentElement !== row) row.appendChild(fab);
      fab.style.setProperty('position', 'static', 'important');
      fab.style.setProperty('width', '44px', 'important');
      fab.style.setProperty('height', '44px', 'important');
      fab.style.setProperty('border-radius', '12px', 'important');
      fab.style.setProperty('background', '#0f1f35', 'important');
      fab.style.setProperty('border', '1px solid #D4AF37', 'important');
      fab.style.setProperty('color', '#E6C36A', 'important');
      fab.style.setProperty('box-shadow', 'none', 'important');
      fab.style.setProperty('margin', '0', 'important');
      fab.style.setProperty('font-size', '16px', 'important');
    } catch (e) {}
  }

  var k = 0;
  var tt = setInterval(function () { k++; sideIcons(); dockNight(); if (k > 25) clearInterval(tt); }, 600);
  setTimeout(sideIcons, 1200); setTimeout(sideIcons, 3500); setTimeout(sideIcons, 6000);

  var n = 0;
  var t = setInterval(function () { n++; if (move() || n > 20) { if (n > 20) clearInterval(t); } }, 600);
  window.addEventListener('load', move);
  setTimeout(move, 1500); setTimeout(move, 4000);
})();
