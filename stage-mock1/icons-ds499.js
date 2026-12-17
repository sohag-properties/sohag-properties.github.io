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
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
  window.addEventListener('load', apply);
  setTimeout(apply, 1200);
  setTimeout(apply, 3000);
})();
