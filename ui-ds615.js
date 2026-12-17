/* ٦١٥ (لايف): الفلتر المخفي — شريط فلتر ظاهر + مسح أي فلتر محفوظ عند فتح التطبيق */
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
  /* ٦١٥: الزائر اللي رجع بيلاقي التطبيق مفلتر على بحث قديم — نمسح الفلتر المحفوظ ونشيله من الستيت */
  function clearRestored() {
    try {
      var s = document.getElementById('searchInput');
      var sb = document.getElementById('filterSubcat');
      var st = document.getElementById('filterStatus');
      var dirty = (s && s.value) || (sb && sb.value) || (st && st.value) || window.__compFilter;
      if (dirty) {
        if (s) s.value = '';
        if (sb) sb.value = '';
        if (st) st.value = '';
        window.__compFilter = null;
        if (typeof handleSearchFilter === 'function') handleSearchFilter();
        try { if (window.appStateSave) window.appStateSave(); } catch (e) {}
      }
      /* امسح q/sub/st من الستيت المحفوظ نفسه */
      try {
        var raw = localStorage.getItem('sohag_nav_state_v1');
        if (raw) {
          var o = JSON.parse(raw);
          if (o && (o.q || o.sub || o.st)) { o.q = ''; o.sub = ''; o.st = ''; localStorage.setItem('sohag_nav_state_v1', JSON.stringify(o)); }
        }
      } catch (e) {}
    } catch (e) {}
  }
  function go() { clearRestored(); refreshBar(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  [400, 1000, 2000, 3500, 6000, 9000].forEach(function (t) { setTimeout(go, t); });
  document.addEventListener('input', function (e) { if (e && e.target && e.target.id === 'searchInput') refreshBar(); }, true);
})();
