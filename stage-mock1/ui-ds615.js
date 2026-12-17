/* ٦١٥: (١) فلتر ظاهر بدل المخفي (٢) شيل المكرر من درج «الأقسام والبحث» (٣) أيقونة «تواصل معنا» في الهيدر */
(function () {
  'use strict';
  window.__updateFilterBar = function (q, sub, st) {
    try {
      var bar = document.getElementById('activeFilterBar');
      if (!bar) return;
      var bits = [];
      var inp = document.getElementById('searchInput');
      if (q) bits.push('بحث: «' + String((inp && inp.value) || '').trim() + '»');
      if (sub) bits.push('تصنيف: ' + sub);
      if (st) bits.push(st === 'available' ? 'متاح' : 'مباع');
      if (window.__compFilter) bits.push('كمبوند: ' + window.__compFilter);
      if (bits.length) {
        var t = document.getElementById('activeFilterText');
        if (t) t.textContent = 'فلتر شغّال — ' + bits.join(' · ');
        bar.style.display = 'flex';
      } else {
        bar.style.display = 'none';
      }
    } catch (e) {}
  };
  function refreshBar() {
    try {
      var s = document.getElementById('searchInput');
      var sb = document.getElementById('filterSubcat');
      var st = document.getElementById('filterStatus');
      window.__updateFilterBar(String((s && s.value) || '').trim().toLowerCase(), (sb && sb.value) || '', (st && st.value) || '');
    } catch (e) {}
  }
  function clearRestored() {
    try {
      var s = document.getElementById('searchInput');
      if (s && s.value) { s.value = ''; if (typeof handleSearchFilter === 'function') handleSearchFilter(); }
    } catch (e) {}
  }
  function pruneDrawer() {
    try {
      var d = document.querySelector('header nav') || document.getElementById('flexibleMenuDrawer');
      if (!d) return;
      var RE = /selectSectionFromDrawer\('(citymap|news|videos)'\)|switchTab\('(citymap|news|videos)'\)/;
      var bs = d.querySelectorAll('button');
      for (var i = 0; i < bs.length; i++) {
        if (RE.test(bs[i].getAttribute('onclick') || '')) bs[i].style.setProperty('display', 'none', 'important');
      }
    } catch (e) {}
  }
  /* ٦٤٠: الهيدر يرجع زي التصميم بالظبط — مفيش صف «سجل الآن/تسجيل الدخول» */
  function stripAuthRow() {
    try {
      var row = document.getElementById('dsAuthRow'); if (row) row.remove();
      var sb = document.getElementById('dsSignupBtn'); if (sb) sb.remove();
    } catch (e) {}
  }
  function go() { clearRestored(); pruneDrawer(); refreshBar(); stripAuthRow(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  [500, 1200, 2500, 5000, 8000].forEach(function (t) { setTimeout(go, t); });
  document.addEventListener('input', function (e) { if (e && e.target && e.target.id === 'searchInput') refreshBar(); }, true);
})();
