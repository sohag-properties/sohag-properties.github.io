/* 577: showSaveBanner كانت بتتنادى في مكانين ومالهاش وجود — كل حفظ لازم يقول نتيجته */
(function () {
  'use strict';
  var tmr = null;
  function el() {
    var b = document.getElementById('saveTruthBanner');
    if (b) return b;
    b = document.createElement('div');
    b.id = 'saveTruthBanner';
    b.dir = 'rtl';
    b.style.cssText = 'position:fixed;z-index:9999;inset-inline:10px;top:10px;max-width:520px;margin:0 auto;' +
      'border-radius:14px;padding:11px 13px;font:900 12px/1.5 Cairo,sans-serif;display:none;' +
      'box-shadow:0 10px 26px rgba(0,0,0,.35);align-items:flex-start;gap:8px;';
    b.innerHTML = '<i class="fa-solid fa-circle-check" style="margin-top:2px"></i><div id="saveTruthText" style="flex:1"></div>' +
      '<button type="button" aria-label="إغلاق" style="background:transparent;border:0;color:inherit;font:900 14px Cairo,sans-serif;cursor:pointer">×</button>';
    b.querySelector('button').onclick = function () { b.style.display = 'none'; };
    document.body.appendChild(b);
    return b;
  }
  window.showSaveBanner = function (ok, msg) {
    try {
      var b = el();
      var ic = b.querySelector('i');
      b.style.background = ok ? '#065f46' : '#7f1d1d';
      b.style.color = '#fff';
      b.style.border = '1px solid ' + (ok ? '#10b981' : '#ef4444');
      b.style.display = 'flex';
      ic.className = 'fa-solid ' + (ok ? 'fa-circle-check' : 'fa-triangle-exclamation');
      ic.style.marginTop = '2px';
      document.getElementById('saveTruthText').textContent = String(msg || (ok ? 'تم الحفظ في السحابة' : 'ما اتحفظش في السحابة'));
      if (tmr) clearTimeout(tmr);
      tmr = setTimeout(function () { b.style.display = 'none'; }, ok ? 4000 : 9000);
      return true;
    } catch (e) { return false; }
  };
})();
