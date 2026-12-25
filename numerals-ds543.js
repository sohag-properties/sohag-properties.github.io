/* 543: أرقام عربية-هندية بعد أي إعادة رسم متأخرة (الكروت بتترسم بعد وصول السحابة) */
(function () {
  'use strict';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function conv(t) { return t.replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function run() {
    try {
      ['resultsCounter', 'propsCount', 'offersCount'].forEach(function (id) {
        var e = document.getElementById(id);
        if (e && /[0-9]/.test(e.textContent)) e.textContent = conv(e.textContent);
      });
      var host = document.getElementById('propertiesSection');
      if (!host) return;
      var els = host.querySelectorAll('span, div, b, strong, small');
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (el.children.length) continue;
        var t = el.textContent || '';
        if (t && /[0-9]/.test(t) && t.length < 24) el.textContent = conv(t);
      }
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  [800, 2000, 3500, 5500, 8000].forEach(function (t) { setTimeout(run, t); });
  setInterval(run, 1500);
  try {
    var host = document.getElementById('propertiesSection');
    if (host) new MutationObserver(function () { setTimeout(run, 120); }).observe(host, { childList: true, subtree: true });
  } catch (e) {}
})();
