/* 1082 — مواصفة المالك ١٩ ديسمبر:
   «حمل التطبيق» يبقى على الواجهة الرئيسية (البوابة) بس، ويتشال بعد الدخول. */
(function () {
  function gateOpen() {
    var g = document.getElementById('stageGate');
    if (!g) return false;
    var cs = getComputedStyle(g);
    return cs.display !== 'none' && parseFloat(cs.opacity || '1') > 0.05;
  }
  function apply() {
    var b = document.getElementById('appDlBanner');
    var slot = document.getElementById('hdrSlotDl');
    var show = gateOpen();
    if (b) b.style.setProperty('display', show ? '' : 'none', show ? '' : 'important');
    if (slot) slot.style.setProperty('display', show ? '' : 'none', show ? '' : 'important');
  }
  var i = 0;
  var t = setInterval(function () { apply(); if (++i >= 40) clearInterval(t); }, 500);
  window.addEventListener('load', apply);
  document.addEventListener('click', function () { setTimeout(apply, 400); }, true);
})();
