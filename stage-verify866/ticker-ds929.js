/* 929 — شريط آخر الأخبار من بيانات الأخبار، الأحدث الأول.
   توليد مرة واحدة عند التحميل، بدون أي MutationObserver (اللي علّق الصفحة قبل كده). */
(function () {
  'use strict';
  if (window.__tk929) return; window.__tk929 = 1;
  var done = false, tries = 0;

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem('abuelhamd_news') || '[]');
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }

  function run() {
    if (done) return;
    var el = document.getElementById('liveNewsTickerText');
    if (!el) return;
    var list = read().filter(function (n) { return n && (n.title || n.body); });
    if (!list.length) {
      tries++;
      if (tries <= 12) { setTimeout(run, 1200); return; }
      return;
    }
    /* 931: تاريخ تنازلي، ولو التاريخ متساوي → id تنازلي (الأحدث إضافةً) */
    list.sort(function (a, b) {
      var da = String(a.date || a.published_at || a.createdAt || a.ts || '');
      var db = String(b.date || b.published_at || b.createdAt || b.ts || '');
      if (da !== db) return da < db ? 1 : -1;
      var ia = String(a.id || ''), ib = String(b.id || '');
      return ia === ib ? 0 : (ia < ib ? 1 : -1);
    });
    var txt = list.slice(0, 6).map(function (n) {
      return String(n.title || n.body || '').replace(/\s+/g, ' ').trim();
    }).filter(Boolean).join('   •   ');
    if (!txt) return;
    el.textContent = txt;
    /* 936: التطبيق بيحط inline (-webkit-line-clamp + white-space:normal) فالنص بيلف ٣ سطور
       ويغطي زرار الأقسام — بنفرض سطر واحد بقصّ */
    try {
      el.style.setProperty('white-space', 'nowrap', 'important');
      el.style.setProperty('display', 'block', 'important');
      el.style.setProperty('-webkit-line-clamp', 'unset', 'important');
      el.style.setProperty('max-height', '1.7em', 'important');
      el.style.setProperty('overflow', 'hidden', 'important');
      el.style.setProperty('text-overflow', 'ellipsis', 'important');
      el.style.setProperty('width', '100%', 'important');
    } catch (e) { }
    el.setAttribute('data-tk', 'newest-first');
  }

  /* 930: التطبيق بيكتب نصه بعد التحميل، فبنكتب تاني في أوقات متباعدة (محدودة، مفيش مراقب) */
  [300, 900, 1800, 3200, 5000, 8000, 11000, 14000].forEach(function (t) { setTimeout(run, t); });
})();
