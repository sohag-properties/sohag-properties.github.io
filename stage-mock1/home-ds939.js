/* 939 — الفتحة الأولى دايماً «أحدث العروض»، إلا لو اللينك جاي بـ?sec= */
(function () {
  'use strict';
  if (window.__home939) return; window.__home939 = 1;

  var tapped = false;
  document.addEventListener('click', function (e) {
    try { if (e.target && e.target.closest && e.target.closest('.tab-btn')) tapped = true; } catch (e1) { }
  }, true);

  function go() {
    if (tapped) return;
    var s = '';
    try { s = new URLSearchParams(location.search).get('sec') || ''; } catch (e) { }
    if (s) return;                       /* اللينك طالب قسم بعينه */
    var act = document.querySelector('.tab-btn.bg-gold-500');
    if (act && act.id === 'tab-latest') return;
    try { if (typeof window.switchTab === 'function') window.switchTab('latest'); } catch (e2) { }
  }

  [400, 1200, 2400, 4000].forEach(function (t) { setTimeout(go, t); });
})();
