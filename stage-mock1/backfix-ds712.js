/* ٧١٢: «رجوع» يرجّع فعلاً خطوة واحدة.
   السبب: back() في nav-ds518.js كان بيقفل المودالات والبوابة بس — مفيش أي تسجيل لتنقل الأقسام،
   فمفيش حاجة يرجع لها. هنا بنسجّل كل تغيير قسم في مكدّس، والرجوع بيرجع القسم اللي قبله. */
(function () {
  'use strict';
  if (window.__dsBack712) return; window.__dsBack712 = 1;
  var stack = [];
  var current = null;
  var MODALS = ['sohagModal', 'premModal', 'cityGate', 'premSubModal', 'coModal', 'videosModal', 'newsModal'];

  function visible(id) {
    var m = document.getElementById(id);
    if (!m) return false;
    var cs = getComputedStyle(m);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && m.getBoundingClientRect().height > 0;
  }
  function anyModal() {
    for (var i = 0; i < MODALS.length; i++) if (visible(MODALS[i])) return MODALS[i];
    var m = document.querySelector('.coModal, [id^="co"][style*="block"]');
    return null;
  }
  function activeTab() {
    var b = document.querySelector('nav .tab-btn.bg-gold-500, nav .tab-btn[class*="bg-gold-500"]');
    if (b && b.id && b.id.indexOf('tab-') === 0) return b.id.slice(4);
    return null;
  }
  function wrapSwitch() {
    if (typeof window.switchTab !== 'function' || window.switchTab.__ds712) return;
    var orig = window.switchTab;
    var w = function (tab) {
      try {
        var cur = current || activeTab();
        if (tab && tab !== cur) { stack.push(cur || 'latest'); if (stack.length > 25) stack.shift(); }
        current = tab;
      } catch (e) {}
      return orig.apply(this, arguments);
    };
    w.__ds712 = 1;
    window.switchTab = w;
  }
  function doBack() {
    /* ١) مودال مفتوح → اقفله (نفس سلوك زرار الرجوع القديم) */
    var m = anyModal();
    if (m) { var old = document.getElementById('dsBack'); if (old) { old.click(); return 'modal'; } }
    /* ٢) البوابة ظاهرة → سلّم للزرار القديم */
    var g = document.getElementById('stageGate');
    if (g && !g.classList.contains('out') && getComputedStyle(g).display !== 'none') {
      var o2 = document.getElementById('dsBack'); if (o2) { o2.click(); return 'gate'; }
    }
    /* ٣) رجوع قسم واحد */
    if (stack.length) {
      var prev = stack.pop();
      current = prev;
      try { (window.switchTab || function () {})(prev); } catch (e) {}
      return 'tab:' + prev;
    }
    /* ٤) مفيش حاجة → history */
    try { history.back(); return 'history'; } catch (e) { return 'none'; }
  }
  function wire() {
    wrapSwitch();
    if (!current) current = activeTab();
    var b = document.getElementById('ds710back');
    if (b && !b.__ds712) { b.__ds712 = 1; b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); doBack(); }; }
    var d = document.getElementById('dsBack');
    if (d && !d.__ds712) { d.__ds712 = 1; var o = d.onclick; d.onclick = function (e) { if (o) { try { o.call(this, e); } catch (er) {} } }; }
  }
  function go() { wire(); if (!current) current = activeTab(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  [400, 1200, 2500, 5000, 9000].forEach(function (t) { setTimeout(go, t); });
  window.__dsBackInfo = function () { return { stack: stack.slice(), current: current, active: activeTab() }; };
})();
