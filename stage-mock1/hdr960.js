/* 960 — أيقونة البيت اللي في صف لوحدها في الهيدر: البيت موجود في الشريط السفلي */
(function () {
  'use strict';
  if (window.__h960) return; window.__h960 = 1;
  function hide() {
    try {
      var brand = null, row = document.querySelector('header > .max-w-7xl');
      if (!row) return;
      for (var i = 0; i < row.children.length; i++) {
        if ((row.children[i].textContent || '').indexOf('سوهاج الجديدة') > -1) { brand = row.children[i]; break; }
      }
      if (!brand) return;
      var btns = brand.querySelectorAll('button');
      for (var k = 0; k < btns.length; k++) {
        var b = btns[k];
        var ic = b.querySelector('i');
        var cls = ic ? String(ic.className) : '';
        if (/fa-house|fa-home/.test(cls) && b.getBoundingClientRect().width <= 56) {
          b.style.setProperty('display', 'none', 'important');
        }
      }
    } catch (e) { }
  }
  [200, 800, 1600, 3000, 5000].forEach(function (t) { setTimeout(hide, t); });
})();
