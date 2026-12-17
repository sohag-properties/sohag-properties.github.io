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
  function contactIcon() {
    try {
      if (document.getElementById('dsWaBtn')) return;
      var pal = document.querySelector('.ic-actions > div.relative');
      var host = pal && pal.parentElement ? pal : (document.querySelector('.ic-actions') || document.querySelector('header'));
      if (!host) return;
      /* ٦٣٠: رابط حقيقي مش window.open جوه handler — الجارد أثبت إن الزرار كان ميت */
      var a = document.createElement('a');
      a.id = 'dsWaBtn';
      a.href = 'https://wa.me/201112303616';
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.title = 'تواصل معنا على واتساب';
      a.setAttribute('aria-label', 'تواصل معنا على واتساب');
      a.style.cssText = 'width:40px;height:40px;border-radius:12px;border:1px solid rgba(234,179,8,.55);background:#0b1626;color:#25D366;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;font-size:18px;margin-inline-start:6px;text-decoration:none';
      a.innerHTML = '<i class="fa-brands fa-whatsapp"></i>';
      if (pal && pal.parentElement) pal.parentElement.insertBefore(a, pal.nextSibling); else host.appendChild(a);
    } catch (e) {}
  }
  function go() { clearRestored(); pruneDrawer(); contactIcon(); refreshBar(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  [500, 1200, 2500, 5000, 8000].forEach(function (t) { setTimeout(go, t); });
  document.addEventListener('input', function (e) { if (e && e.target && e.target.id === 'searchInput') refreshBar(); }, true);
})();
