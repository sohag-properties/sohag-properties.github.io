/* 1082 — مواصفة المالك ١٩ ديسمبر: «حمل التطبيق» على الواجهة الرئيسية (البوابة) بس، ويتشال بعد الدخول. */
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
    [b, slot].forEach(function (el) {
      if (!el) return;
      if (show) { el.style.removeProperty('display'); }
      else { el.style.setProperty('display', 'none', 'important'); }
    });
  }
  window.__specDlApply = apply;
  /* البوابة بتتفتح من دالة معروفة — بنلفّها */
  try {
    var of = window.__stageGateShow;
    if (typeof of === 'function' && !of.__dl) {
      window.__stageGateShow = function () { var r = of.apply(this, arguments); setTimeout(apply, 60); setTimeout(apply, 600); return r; };
      window.__stageGateShow.__dl = 1;
    }
  } catch (e) { }
  /* وأي دخول (ضغط على كارت) = الشريط يختفي */
  document.addEventListener('click', function () { setTimeout(apply, 250); setTimeout(apply, 900); }, true);
  setInterval(apply, 2000);   /* شبكة أمان رخيصة: قراءتين ستايل كل ثانيتين */
  apply();
})();
