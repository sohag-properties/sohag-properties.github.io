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
        pal.innerHTML = '<i class="fa-solid fa-droplet"></i><span>الألوان</span>';
      }
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
  window.addEventListener('load', apply);
  setTimeout(apply, 1200);
  setTimeout(apply, 3000);
})();
