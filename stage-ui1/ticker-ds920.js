/* 920 — شريط آخر الأخبار من بيانات الأخبار نفسها، الأحدث الأول.
   كان نص ثابت مكتوب في الـHTML وبيبدأ من النص في النص. */
(function () {
  'use strict';
  if (window.__tk920) return; window.__tk920 = 1;

  function items() {
    var out = [];
    try {
      var raw = localStorage.getItem('abuelhamd_news');
      if (raw) { var v = JSON.parse(raw); if (Array.isArray(v)) out = v; }
    } catch (e) { }
    return out.filter(function (n) { return n && (n.title || n.body); });
  }

  function build() {
    var el = document.getElementById('liveNewsTickerText');
    if (!el) return;
    var list = items();
    if (!list.length) return;
    list.sort(function (a, b) {
      var da = String(a.date || a.ts || ''), db = String(b.date || b.ts || '');
      if (da === db) return 0;
      return da < db ? 1 : -1;   /* الأحدث الأول */
    });
    var txt = list.slice(0, 6).map(function (n) {
      return String(n.title || n.body || '').replace(/\s+/g, ' ').trim();
    }).filter(Boolean).join('   •   ');
    if (!txt) return;
    if ((el.textContent || '').replace(/\s+/g, ' ').trim() !== txt) el.textContent = txt;
    el.setAttribute('data-tk', 'newest-first');
  }

  build();
  [400, 1200, 2500, 5000].forEach(function (t) { setTimeout(build, t); });
  try {
    new MutationObserver(function () { build(); })
      .observe(document.body, { childList: true, subtree: true });
  } catch (e) { }
})();
