/* ===== طبقة الهوية الجديدة (نسخة تجريبية) =====
   بتحوّل ألوان الكحلي/الذهبي القديمة اللي مكتوبة inline لبالِت الهوية الجديدة،
   وبتبني الشريط السفلي للتنقل. مفيش أي لمس لدوال التطبيق أو البيانات. */
(function () {
  var MAP = [
    /* خلفيات كحلي → أسود/رمادي غامق */
    ['#0d1a2d', '#101012'], ['#0d1a30', '#101012'], ['#0f1f35', '#101012'], ['#0b1320', '#101012'],
    ['#0e1b2e', '#161618'], ['#0b1728', '#161618'], ['#0b1626', '#161618'], ['#152a45', '#161618'],
    ['#16294a', '#161618'], ['#1d3354', '#1b1b1e'], ['#1e293b', '#1b1b1e'], ['#10233d', '#161618'],
    ['#2a1f0a', '#1b1b1e'], ['#1a2c1f', '#1b1b1e'],
    /* ذهبي قديم → الذهبي الجديد */
    ['#e6c36a', '#e3ba58'], ['#e8c658', '#e3ba58'], ['#c9a24a', '#c9a24a'], ['#facc15', '#e3ba58'],
    ['#eab308', '#e3ba58'], ['#f3d77a', '#e3ba58'],
    /* نصوص */
    ['#cbd5e1', '#9b9ba1'], ['#94a3b8', '#9b9ba1'], ['#93a7c2', '#9b9ba1'],
    ['#f2e3ac', '#f4f4f5'], ['#f3e6c8', '#f4f4f5'], ['#e2e8f0', '#f4f4f5']
  ];
  /* أي خلفية ملوّنة (ذهبي/أزرق/أحمر/أخضر) بتبقى كارت غامق — ما عدا زرار «أضف عقارك للبيع» */
  var COLORED = /#(facc15|eab308|ca8a04|fde047|e6c36a|e8c658|c9a24a|e3ba58|1e40af|1d4ed8|2563eb|dc2626|b91c1c|ef4444|0f766e|059669|047857|7e22ce|581c87|881337|d97706|0284c7|0369a1|16a34a)/i;
  var DARKTXT = /#(0b1626|0b1728|0d1a2d|0d1a30|0f1f35|152a45|16294a|091322|0b1320)/i;
  function killFills(el, st) {
    if (/أضف عقارك/.test(el.textContent || '')) return st;
    st = st.replace(/(background(?:-color)?\s*:\s*)([^;]+)/gi, function (m, p, v) {
      return COLORED.test(v) ? p + '#161618' : m;
    });
    st = st.replace(/(^|;)(\s*color\s*:\s*)([^;]+)/gi, function (m, a, p, v) {
      return DARKTXT.test(v) ? a + p + '#f4f4f5' : m;
    });
    return st;
  }
  function remap(styleText) {
    var s = styleText, i;
    for (i = 0; i < MAP.length; i++) {
      if (s.indexOf(MAP[i][0]) < 0) continue;
      s = s.split(MAP[i][0]).join(MAP[i][1]);
      s = s.split(MAP[i][0].toUpperCase()).join(MAP[i][1]);
    }
    return s;
  }
  function scan(root) {
    try {
      var els = (root || document).querySelectorAll('[style]');
      for (var i = 0; i < els.length; i++) {
        var el = els[i], st = el.getAttribute('style');
        if (!st || st.length < 8) continue;
        var nv = remap(killFills(el, st));
        if (nv !== st) el.setAttribute('style', nv);
      }
    } catch (e) { }
  }
  window.pmThemeScan = scan;

  function icon(k) {
    var p = {
      home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V21h13V9.5"/>',
      grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
      crown: '<path d="M3 8l4 3 5-6 5 6 4-3-2 11H5z"/>',
      user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 21c1.4-4 4-6 7.5-6s6.1 2 7.5 6"/>'
    };
    return '<svg viewBox="0 0 24 24">' + p[k] + '</svg>';
  }
  function nav() {
    if (document.getElementById('pmBottomNav')) return;
    var d = document.createElement('div');
    d.id = 'pmBottomNav';
    d.innerHTML =
      '<button data-k="home">' + icon('home') + '<span>الرئيسية</span></button>' +
      '<button data-k="sections">' + icon('grid') + '<span>الأقسام</span></button>' +
      '<button data-k="search">' + icon('search') + '<span>البحث</span></button>' +
      '<button data-k="gold">' + icon('crown') + '<span>الذهبية</span></button>' +
      '<button data-k="me">' + icon('user') + '<span>حسابي</span></button>';
    document.body.appendChild(d);
    d.addEventListener('click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('button[data-k]') : null;
      if (!b) return;
      var k = b.getAttribute('data-k');
      try {
        if (k === 'home') { if (window.switchTab) window.switchTab('latest'); window.scrollTo(0, 0); }
        else if (k === 'sections') { if (window.switchTab) window.switchTab('lands'); }
        else if (k === 'search') { if (window.switchTab) window.switchTab('citymap'); }
        else if (k === 'gold') { if (window.premOpen) window.premOpen(); }
        else if (k === 'me') { if (window.premOpen) window.premOpen(); }
      } catch (e) { }
      var all = d.querySelectorAll('button');
      for (var i = 0; i < all.length; i++) all[i].classList.toggle('on', all[i] === b);
      setTimeout(function () { scan(document); }, 260);
      setTimeout(function () { scan(document); }, 900);
    });
  }
  function boot() {
    scan(document); nav();
    /* التطبيق بيرسم كتير بعد التحميل — بنعيد التلوين ١٢ مرة في أول ٩ ثواني */
    var _n = 0, _iv = setInterval(function () { scan(document); if (++_n > 12) clearInterval(_iv); }, 750);
    /* إعادة التلوين بعد أي تنقل — مرة واحدة بعد كل ضغطة، من غير مراقب DOM دائم */
    var t1 = null, t2 = null;
    document.addEventListener('click', function () {
      clearTimeout(t1); clearTimeout(t2);
      t1 = setTimeout(function () { scan(document); }, 220);
      t2 = setTimeout(function () { scan(document); }, 800);
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
