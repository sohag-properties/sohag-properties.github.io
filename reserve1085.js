/* 1085 — حجز ارتفاع الشبكة قبل ما الداتا توصل: سكيلتون + حد أدنى لارتفاع main.
   الهدف: الفوتر ما يتزحش لما الكروت ترسم. مفيش MutationObserver — فحص بفاصل زمني محدود. */
(function () {
  'use strict';
  if (window.__rs1085) return; window.__rs1085 = 1;
  var N = 34;

  function cols() { var w = window.innerWidth; return w < 640 ? 1 : (w < 1024 ? 2 : 3); }
  function cardH() { var w = window.innerWidth; return w < 640 ? 443 : (w < 1024 ? 458 : 491); }
  function reserved() {
    var rows = Math.ceil(N / cols());
    return 54 + rows * cardH() + (rows - 1) * 12;
  }

  function paint() {
    /* ١٠٨٦: الحجز على سكشن العروض نفسه — ده اللي بيدفع سكشن الإحصائيات والفوتر */
    var ps = document.getElementById('propertiesSection');
    if (ps && !document.querySelector('.hb-card')) ps.style.minHeight = reserved() + 'px';
    var g = document.getElementById('hb-grid');
    if (!g) return false;
    if (g.querySelector('.hb-card')) { clear(); return true; }
    if (!g.querySelector('.sk1085')) {
      var f = document.createDocumentFragment();
      for (var i = 0; i < N; i++) { var d = document.createElement('div'); d.className = 'sk1085'; f.appendChild(d); }
      g.appendChild(f);
    }
    return false;
  }

  function enough() {
    var cards = document.querySelectorAll('.hb-card').length;
    var g = document.getElementById('hb-grid');
    var gh = g ? g.getBoundingClientRect().height : 0;
    return cards >= 25 && gh >= reserved() * 0.9;
  }

  function clear() {
    var s = document.querySelectorAll('.sk1085');
    for (var i = 0; i < s.length; i++) if (s[i].parentNode) s[i].parentNode.removeChild(s[i]);
    var ps = document.getElementById('propertiesSection');
    if (ps) ps.style.minHeight = '';
  }

  var n = 0, t = setInterval(function () {
    if (enough()) { clear(); clearInterval(t); return; }
    paint();
    if (++n > 140) clearInterval(t);
  }, 300);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();
  window.addEventListener('resize', function () { var ps = document.getElementById('propertiesSection'); if (ps && !document.querySelector('.hb-card')) ps.style.minHeight = reserved() + 'px'; });
})();
