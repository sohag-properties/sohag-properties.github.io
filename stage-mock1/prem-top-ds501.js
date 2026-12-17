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
      if (back && iconRow && back.parentElement !== iconRow) iconRow.insertBefore(back, iconRow.firstChild);
      if (fab && iconRow && fab.parentElement !== iconRow) {
        iconRow.appendChild(fab);   /* القمر مع الجرس والألوان في الهيدر — مفيش أي عنصر عايم فوق الكروت */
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
