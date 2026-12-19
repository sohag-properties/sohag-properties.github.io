/* 1082 — مواصفة المالك للهيدر على الموبايل: ٣ بلاطات في صف (١٠٧×٥٨) و«القسم الذهبي» صف كامل تحتها.
   بنوقف goldfix-ds970 (كان بيقسّم ٤ بلاطات بالتساوي) وبنشيل أي عرض inline اتحط قبل كده. */
(function () {
  window.__hdrSpec3 = 1;
  try { document.documentElement.classList.add('hdr-spec3'); } catch (e) { }
  function clean() {
    var t = document.getElementById('hdrTrio');
    if (!t) return;
    [].slice.call(t.children).forEach(function (e) {
      if (!e.style) return;
      e.style.removeProperty('flex');
      e.style.removeProperty('width');
      e.style.removeProperty('max-width');
      e.style.removeProperty('min-width');
    });
  }
  clean();
  [120, 400, 900, 1800, 3000, 5000].forEach(function (ms) { setTimeout(clean, ms); });
  window.addEventListener('resize', clean);
})();
