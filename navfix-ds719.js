/* 719: عناوين الشريط السفلي متتقصّش على أي عرض شاشة أو أي تكبير خط.
   القياس على عرض الخانة الفعلي (مش ميديا كويري ثابتة): لو العنوان مش داخل في خانته
   بنستبدله بالصيغة القصيرة، ولو لسه فيه تجاوز بنصغّر خط الشريط خطوة صغيرة لحد ما يدخل. */
(function () {
  'use strict';
  var SHORT = { 'فيديوهات تهمك': 'فيديوهات' };
  var full = null;

  function css() {
    if (document.getElementById('navfix719css')) return;
    var s = document.createElement('style');
    s.id = 'navfix719css';
    s.textContent = '#dsBottomNav span{white-space:nowrap !important;max-width:100% !important;}' +
      '#dsBottomNav button{overflow:visible !important;}' +
      '#dsBottomNav .ds-mid span{margin-top:32px !important;}';
    document.head.appendChild(s);
  }

  function fit() {
    var nav = document.getElementById('dsBottomNav');
    if (!nav) return;
    var btns = [].slice.call(nav.querySelectorAll('button'));
    if (!btns.length) return;
    if (!full) {
      full = btns.map(function (b) {
        var sp = b.querySelector('span');
        return sp ? sp.textContent.trim() : '';
      });
    }
    // ١) نرجّع العنوان الكامل ونمسح أي تصغير سابق
    btns.forEach(function (b, i) {
      var sp = b.querySelector('span');
      if (!sp || !full[i]) return;
      sp.textContent = full[i];
      sp.style.removeProperty('font-size');
    });
    // ٢) لو العنوان مش داخل في خانته: الصيغة القصيرة
    btns.forEach(function (b, i) {
      var sp = b.querySelector('span');
      if (!sp) return;
      var slot = b.getBoundingClientRect().width - 10;
      if (slot > 0 && sp.getBoundingClientRect().width > slot && SHORT[full[i]]) sp.textContent = SHORT[full[i]];
    });
    // ٣) حماية أخيرة: أي عنوان لسه خارج حدود الشريط بنصغّره نص درجة (بحد أدنى ٩.٥px)
    for (var pass = 0; pass < 8; pass++) {
      var n = nav.getBoundingClientRect();
      var bad = null;
      btns.forEach(function (b) {
        var sp = b.querySelector('span');
        if (!sp || bad) return;
        var r = sp.getBoundingClientRect();
        if (r.width && (r.left < n.left + 1 || r.right > n.right - 1)) bad = sp;
      });
      if (!bad) break;
      var fs = parseFloat(getComputedStyle(bad).fontSize) || 12;
      if (fs <= 9.5) break;
      bad.style.setProperty('font-size', (fs - 0.5) + 'px', 'important');
    }
  }

  function boot() { css(); fit(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.addEventListener('load', boot);
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', fit);
  try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); } catch (e) {}
  [120, 400, 900, 1600, 3000, 5000].forEach(function (t) { setTimeout(boot, t); });
})();
