/* 501: «الذهبية» فوق قصاد لوجو التطبيق بنفس مقاسه — سكربت مستقل عشان ميفشلش مع غيره */
(function () {
  'use strict';
  function move() {
    try {
      var logo = document.querySelector('header button[onclick="handleAppLogoAdminTrigger()"]');
      var prem = document.getElementById('premBtn');
      if (!logo || !prem) return false;
      var row = logo.parentElement;
      if (!row) return false;
      if (prem.parentElement !== row) row.appendChild(prem);
      prem.style.setProperty('width', '52px', 'important');
      prem.style.setProperty('min-width', '52px', 'important');
      prem.style.setProperty('max-width', '52px', 'important');
      prem.style.setProperty('height', '52px', 'important');
      prem.style.setProperty('border-radius', '16px', 'important');
      prem.style.setProperty('display', 'inline-flex', 'important');
      prem.style.setProperty('flex-direction', 'column', 'important');
      prem.style.setProperty('align-items', 'center', 'important');
      prem.style.setProperty('justify-content', 'center', 'important');
      prem.style.setProperty('gap', '2px', 'important');
      prem.style.setProperty('font-size', '12px', 'important');
      prem.style.setProperty('line-height', '1.05', 'important');
      prem.style.setProperty('margin', '0 0 0 6px', 'important');
      prem.style.setProperty('overflow', 'visible', 'important');
      var ic = prem.querySelector('i');
      if (ic) { ic.style.setProperty('font-size', '15px', 'important'); ic.style.setProperty('font-family', "'Font Awesome 6 Free','Font Awesome 5 Free'", 'important'); }
      return true;
    } catch (e) { return false; }
  }
  var n = 0;
  var t = setInterval(function () { n++; if (move() || n > 20) { if (n > 20) clearInterval(t); } }, 600);
  window.addEventListener('load', move);
  setTimeout(move, 1500); setTimeout(move, 4000);
})();
