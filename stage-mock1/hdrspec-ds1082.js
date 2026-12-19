/* 1082 — مواصفة المالك للهيدر على الموبايل: ٣ بلاطات في صف (١٠٧×٥٨) و«القسم الذهبي» صف كامل تحتها.
   بنوقف goldfix-ds970 (كان بيقسّم ٤ بلاطات بالتساوي) وبنفرض المقاسات inline مهم لأن
   hdr-wire.js بيحط flex-wrap:nowrap !important على نفس العنصر. */
(function () {
  window.__hdrSpec3 = 1;
  try { document.documentElement.classList.add('hdr-spec3'); } catch (e) { }
  var TILES = ['instTopBtn', 'tab-opportunity', 'coBtn'];
  function apply() {
    if (window.innerWidth > 480) return;
    var t = document.getElementById('hdrTrio');
    if (!t) return;
    t.style.setProperty('display', 'flex', 'important');
    t.style.setProperty('flex-wrap', 'wrap', 'important');
    t.style.setProperty('gap', '6px', 'important');
    t.style.setProperty('width', '100%', 'important');
    TILES.forEach(function (id) {
      var e = document.getElementById(id);
      if (!e) return;
      e.style.setProperty('flex', '1 1 0%', 'important');
      e.style.setProperty('width', 'auto', 'important');
      e.style.setProperty('max-width', 'none', 'important');
      e.style.setProperty('min-width', '0', 'important');
      e.style.setProperty('height', '58px', 'important');
      e.style.setProperty('box-sizing', 'border-box', 'important');
    });
    var g = document.getElementById('dsGoldRow');
    if (g) {
      g.style.setProperty('flex', '0 0 100%', 'important');
      g.style.setProperty('width', '100%', 'important');
      g.style.setProperty('max-width', 'none', 'important');
      g.style.setProperty('min-width', '0', 'important');
      g.style.setProperty('height', '58px', 'important');
      g.style.setProperty('box-sizing', 'border-box', 'important');
    }
  }
  [120, 400, 900, 1800, 3000, 5000, 8000, 12000].forEach(function (ms) { setTimeout(apply, ms); });
  window.addEventListener('resize', apply);
  window.addEventListener('load', apply);
})();
