/* 1091 — مواصفة ١٩ ديسمبر (الجزء الأول):
   شيل الواتساب من الشريط العلوي · شيل سطر «للتسويق» · شيل «حمل التطبيق» من الداخل
   ونزّلها على بوابة الكروت · القمر زرار عائم قصاد الدردشة. */
(function () {
  'use strict';
  if (window.__ui1091) return; window.__ui1091 = 1;

  function css() {
    if (document.getElementById('ui1091css')) return;
    var s = document.createElement('style');
    s.id = 'ui1091css';
    s.textContent = [
      '#dsContactWrap a[href*="wa.me"]{display:none!important}',
      '#headerDlBtn{display:none!important}',
      '#nightDayFab{position:fixed!important;bottom:96px!important;right:14px!important;left:auto!important;top:auto!important;z-index:60!important;width:48px!important;height:48px!important;border-radius:9999px!important;box-shadow:0 6px 18px rgba(0,0,0,.35)!important}',
      '#sgDlWrap{display:flex;justify-content:center;margin:6px auto 2px}',
      '#sgDlBtn{display:inline-flex;align-items:center;gap:8px;background:#e6c36a;color:#0b1626;font-weight:900;font-size:14px;padding:11px 20px;border-radius:14px;text-decoration:none;box-shadow:0 4px 14px rgba(230,195,106,.35)}',
      '#sgDlBtn i{font-size:15px}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(s);
  }

  function hideMarketing() {
    var h = document.querySelector('header');
    if (!h) return;
    [].slice.call(h.querySelectorAll('span,div,p,small')).forEach(function (e) {
      var t = (e.textContent || '').replace(/\s+/g, ' ').trim();
      if (!t || t.length > 60) return;
      if (/للتسويق/.test(t) && e.children.length === 0) e.style.setProperty('display', 'none', 'important');
    });
  }

  function gateDownload() {
    var g = document.getElementById('stageGate');
    if (!g || document.getElementById('sgDlBtn')) return;
    var wrap = document.createElement('div');
    wrap.id = 'sgDlWrap';
    wrap.innerHTML = '<a id="sgDlBtn" href="./download/" onclick="event.stopPropagation()"><i class="fa-solid fa-download"></i><span>حمل التطبيق</span></a>';
    var rows = g.querySelectorAll('.sgRow');
    var last = rows.length ? rows[rows.length - 1] : g.lastElementChild;
    if (last && last.parentNode) last.parentNode.insertBefore(wrap, last.nextSibling); else g.appendChild(wrap);
  }

  function run() { css(); hideMarketing(); gateDownload(); }
  var n = 0, t = setInterval(function () { run(); if (++n > 60) clearInterval(t); }, 400);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  window.addEventListener('load', run);
})();
