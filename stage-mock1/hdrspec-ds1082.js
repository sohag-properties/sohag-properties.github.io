/* 1082 — مواصفة المالك للهيدر على الموبايل: ٣ بلاطات في صف (١٠٧×٥٨) و«القسم الذهبي» صف كامل تحتها.
   بنوقف goldfix-ds970 (كان بيقسّم ٤ بلاطات بالتساوي) وبنفرض المقاسات inline مهم لأن
   hdr-wire.js بيحط flex-wrap:nowrap !important على نفس العنصر. */
(function () {
  if (window.innerWidth > 480) return;   /* 1082: على الديسكتوب الهيدر زي اللايف — منلمسوش */
  window.__hdrSpec3 = 1;
  window.__stageBackGate = 1;
  window.__stageNoAuthMargin = 1;   /* hdrspec-ds983 هي مالك margin شريط الدخول/الأيقونات */   /* يخلي سهم الرجوع ظاهر على الرئيسية ويفتح بوابة المدن */
  try { document.documentElement.classList.add('hdr-spec3'); } catch (e) { }
  var TILES = ['instTopBtn', 'tab-opportunity', 'coBtn'];
  function apply() {
    var t = document.getElementById('hdrTrio');
    if (!t) return;
    t.style.setProperty('display', 'grid', 'important');
    t.style.setProperty('grid-template-columns', 'repeat(3, 1fr)', 'important');
    t.style.setProperty('gap', '6px', 'important');
    t.style.setProperty('width', '100%', 'important');
    TILES.forEach(function (id) {
      var e = document.getElementById(id);
      if (!e) return;
      e.style.setProperty('width', 'auto', 'important');
      e.style.setProperty('max-width', 'none', 'important');
      e.style.setProperty('min-width', '0', 'important');
      e.style.setProperty('height', '58px', 'important');
      e.style.setProperty('box-sizing', 'border-box', 'important');
    });
    var g = document.getElementById('dsGoldRow');
    if (g) {
      g.style.setProperty('grid-column', '1 / -1', 'important');
      g.style.setProperty('width', 'auto', 'important');
      g.style.setProperty('max-width', 'none', 'important');
      g.style.setProperty('min-width', '0', 'important');
      g.style.setProperty('height', '58px', 'important');
      g.style.setProperty('box-sizing', 'border-box', 'important');
    }
  }
  [120, 400, 900, 1800, 3000, 5000, 8000, 12000].forEach(function (ms) { setTimeout(apply, ms); });
  /* سهم الرجوع = مدخل بوابة المدن على الستيدج */
  function wireBack() {
    var b = document.getElementById('dsBack');
    if (!b) return;
    if (b.__gateWired) return;
    b.__gateWired = 1;
    b.onclick = function () {
      try { if (window.__stageGateShow) { window.__stageGateShow(1); return; } } catch (e) { }
      try { history.back(); } catch (e2) { }
    };
  }
  [300, 900, 1800, 3000, 6000, 10000].forEach(function (ms) { setTimeout(wireBack, ms); });
  window.addEventListener('load', wireBack);
  window.addEventListener('resize', apply);
  window.addEventListener('load', apply);
})();
