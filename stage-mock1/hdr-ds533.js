/* 533: الجرس + الألوان في صف الهيدر · «سجل الآن/تسجيل الدخول» فوق بلاطات الأقسام */
(function () {
  'use strict';
  if (window.__stageOnly && window.innerWidth > 480) return;   /* 1082: الديسكتوب زي اللايف */
  function go() {
    if (window.__hdr720) return true;   /* 720: الهيدر اتظبط قبل أول رسم — مفيش نقل أيقونات بعد كده */
    try {
      var logo = document.querySelector('header button[onclick="handleAppLogoAdminTrigger()"]');
      var row = logo && logo.parentElement;
      if (row) {
        var palBtn = document.querySelector('header button[onclick="toggleThemePaletteDropdown()"]');
        var bell = document.querySelector('header button[onclick="openDemandAlertModal()"]');
        var palW = palBtn && palBtn.parentElement;
        [palW, bell].forEach(function (el) {
          if (!el) return;
          if (el.parentElement !== row) row.appendChild(el);
          el.style.setProperty('width', '44px', 'important');
          el.style.setProperty('min-width', '44px', 'important');
          el.style.setProperty('max-width', '44px', 'important');
          el.style.setProperty('height', '44px', 'important');
          el.style.setProperty('min-height', '44px', 'important');
          el.style.setProperty('flex', '0 0 44px', 'important');
          el.style.setProperty('align-self', 'center', 'important');
          el.style.setProperty('display', 'inline-flex', 'important');
        });
        if (palBtn) {
          palBtn.style.setProperty('width', '44px', 'important');
          palBtn.style.setProperty('height', '44px', 'important');
          palBtn.style.setProperty('padding', '0', 'important');
          palBtn.style.setProperty('justify-content', 'center', 'important');
        }
        if (bell) {
          bell.style.setProperty('width', '44px', 'important');
          bell.style.setProperty('height', '44px', 'important');
          bell.style.setProperty('padding', '0', 'important');
        }
      }
      var act = document.querySelector('.ic-actions');
      var auth = document.getElementById('dsAuthRow');
      var trio = document.getElementById('hdrTrio');
      if (act && auth && trio && auth.parentElement === act && trio.parentElement === act) {
        if (auth.nextElementSibling !== trio) act.insertBefore(auth, trio);
      }
      var old = document.getElementById('dsSideIcons');
      if (old && !old.children.length) old.style.setProperty('display', 'none', 'important');
      return true;
    } catch (e) { return false; }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  setTimeout(go, 600); setTimeout(go, 1500); setTimeout(go, 3000); setTimeout(go, 5000);
})();
