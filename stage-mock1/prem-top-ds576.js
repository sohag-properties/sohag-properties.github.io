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
        wrapCells(iconRow);
        return true;
      }
      return !!(fab && row);
    } catch (e) { return false; }
  }
  /* 576: أربع خلايا متساوية بعرض المحتوى — كل أيقونة جوه خلية بحد ذهبي زي اللايف */
  function wrapCells(row) {
    try {
      var kids = [].slice.call(row.children);
      kids.forEach(function (k) {
        if (k.classList && k.classList.contains('dsCell')) return;
        var c = document.createElement('div');
        c.className = 'dsCell';
        row.insertBefore(c, k);
        c.appendChild(k);
      });
    } catch (e) {}
  }

  var tries = 0;
  function tick() { if (once() || ++tries > 40) return; requestAnimationFrame(tick); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick); else tick();
  [400, 1200, 2500, 4500, 7000].forEach(function (t) { setTimeout(function () { tries = 0; tick(); }, t); });
})();
