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
        var dd = document.getElementById('themePaletteDropdown') || (pal.parentElement && pal.parentElement.querySelector('#themePaletteDropdown'));
        if (dd) {
          var act = (String(document.documentElement.className).match(/ds-pal-(navy|black|charcoal)/) || [])[1] || 'navy';
          var row = dd.querySelector('.ds-swatch-row');
          if (!row || row.getAttribute('data-act') !== act) {
            if (!row) {
              row = document.createElement('div');
              row.className = 'ds-swatch-row';
              dd.insertBefore(row, dd.firstChild);
            }
            row.setAttribute('data-act', act);
            row.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:14px;padding:10px 8px;border-bottom:1px solid #334155;margin:0 0 4px;width:100%;box-sizing:border-box';
            row.innerHTML = '';
            [{ k: 'navy', c: '#0b1626', t: 'كحلي' }, { k: 'black', c: '#0A0D0C', t: 'أسود' }, { k: 'charcoal', c: '#1F1F1F', t: 'فحمي' }].forEach(function (pz) {
              var col = document.createElement('div');
              col.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:4px';
              var b = document.createElement('button');
              b.type = 'button';
              b.title = pz.t;
              b.setAttribute('aria-label', pz.t);
              b.setAttribute('data-pal', pz.k);
              b.style.cssText = 'width:44px;height:44px;min-width:44px;border-radius:9999px;box-sizing:border-box;padding:0;cursor:pointer;' +
                'display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:900;line-height:1;color:#D4AF37;' +
                'background-color:' + pz.c + ';border:' + (pz.k === act ? '2px solid #D4AF37' : '1px solid rgba(255,255,255,.2)');
              b.textContent = pz.k === act ? '\u2713' : '';
              b.onclick = function () {
                document.documentElement.classList.remove('ds-pal-navy', 'ds-pal-black', 'ds-pal-charcoal');
                document.documentElement.classList.add('ds-pal-' + pz.k);
                try { localStorage.setItem('sohag_pal', pz.k); } catch (e) {}
                row.setAttribute('data-act', '');
                apply();
  document.addEventListener('click', function (e) {
    if (e.target && e.target.closest && e.target.closest('button[onclick*="toggleThemePaletteDropdown"]')) setTimeout(apply, 0);
  }, true);
              };
              var lab = document.createElement('span');
              lab.textContent = pz.t;
              lab.style.cssText = 'font-size:11px;font-weight:800;line-height:1;color:#E2E8F0;white-space:nowrap';
              col.appendChild(b);
              col.appendChild(lab);
              row.appendChild(col);
            });
          }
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
