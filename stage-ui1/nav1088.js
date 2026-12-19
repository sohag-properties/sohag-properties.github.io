/* 1088 — التنقل: التطبيق يفتح على الرئيسية كل مرة، وزرار الرجوع يرجّع فعلًا. */
(function () {
  'use strict';
  if (window.__nav1088) return; window.__nav1088 = 1;

  function home() {
    /* ١٠٨٨ب: «الرئيسية» = قسم العروض ظاهر وباقي الأقسام مخفية — من غير switchTab
       لأن 'properties' مش تاب حقيقي وكان بيرسم قسم فاضي اسمه properties */
    try {
      var ps = document.getElementById('propertiesSection');
      if (ps) { ps.classList.remove('hidden'); ps.style.removeProperty('display'); }
      ['newsSection', 'citymapSection', 'landmarksSection', 'pendingSection', 'calculatorSection', 'clientsSection', 'videosSection', 'filterSection']
        .forEach(function (id) { var e = document.getElementById(id); if (e) e.classList.add('hidden'); });
      var pv = document.getElementById('propertiesView'); if (pv) pv.classList.remove('hidden');
    } catch (e) {}
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function gateShown() {
    var g = document.getElementById('stageGate');
    if (!g) return false;
    var cs = getComputedStyle(g);
    return cs.display !== 'none' && !g.classList.contains('out');
  }
  function anyModal() {
    var ids = ['sohagModal', 'premModal', 'premSubModal', 'cityGate', 'clientSubmitModal', 'newsModal'];
    for (var i = 0; i < ids.length; i++) {
      var m = document.getElementById(ids[i]);
      if (!m) continue;
      var cs = getComputedStyle(m);
      if (cs.display !== 'none' && cs.visibility !== 'hidden' && !m.classList.contains('hidden')) return m;
    }
    return null;
  }

  function myBack() {
    var m = anyModal();
    if (m) {
      m.classList.add('hidden');
      m.style.setProperty('display', 'none', 'important');
      return;
    }
    var st = document.getElementById('stageGate');
    if (gateShown()) return;                       /* على بوابة الكروت: مفيش ورا */
    if (st) {                                      /* جوّه التطبيق: ارجع للرئيسية، ولو إحنا فيها → البوابة */
      var ps = document.getElementById('propertiesSection');
      var atHome = ps && ps.getBoundingClientRect().height > 0 && window.scrollY < 40;
      if (!atHome) { home(); return; }
      st.classList.remove('out');
      st.style.setProperty('display', 'block', 'important');
      st.style.setProperty('opacity', '1', 'important');
      st.style.setProperty('pointer-events', 'auto', 'important');
      try { if (typeof window.__stageGateShow === 'function') window.__stageGateShow(true); } catch (e) {}
      return;
    }
    home();
  }

  function bind() {
    var b = document.getElementById('dsBack');
    if (b && b.__nav1088 !== 1) { b.__nav1088 = 1; b.onclick = function (e) { try { e && e.preventDefault(); } catch (x) {} myBack(); }; }
  }

  /* أول تحميل: لو البوابة متخطّية (فيه مدينة محفوظة)، افتح على الرئيسية */
  function bootHome() {
    try {
      if (gateShown()) return;
      if (anyModal()) return;
      var g = document.getElementById('stageGate');
      if (!g) return;
      home();
    } catch (e) {}
  }

  var n = 0;
  var t = setInterval(function () { bind(); if (++n > 40) clearInterval(t); }, 250);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind); else bind();
  window.addEventListener('load', function () { bind(); setTimeout(bootHome, 900); });
  setTimeout(function () { bind(); bootHome(); }, 2500);
})();
