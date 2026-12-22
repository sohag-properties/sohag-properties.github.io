/* ==== uifix1093.js?v=42 ==== */
/* 1093 — الكارت ميقصّش نصه برّه حدوده. */
(function () {
  'use strict';
  if (window.__ui1093) return; window.__ui1093 = 1;
  function css() {
    if (document.getElementById('ui1093css')) return;
    var s = document.createElement('style');
    s.id = 'ui1093css';
    s.textContent = [
      '.hb-card{overflow:hidden!important}',
      '.hb-card .hb-bd{overflow:hidden!important}',
      '.hb-card .hb-bd > div{overflow:hidden!important;display:-webkit-box!important;-webkit-line-clamp:2!important;-webkit-box-orient:vertical!important}',
      '.hb-card .hb-pr{overflow:hidden!important}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(s);
  }
  css();
  window.addEventListener('load', css);
  setTimeout(css, 1500);
})();
;
/* ==== review-ds818.js?v=42 ==== */
/* 818 — بوابة المراجعة: حالة كل بند (إعلان/قسم/فيديو) ظاهرة جنب الكارت.
   المصدر: جدول item_reviews (مين راجعه · امتى · الحالة).
   الافتراضي: نقطة صغيرة على الكارت. مع ?review=1: شريط نصي كامل بالاسم والتاريخ. */
(function () {
  'use strict';
  var URL_ = 'https://ddjdejmzuucdbsprigbz.supabase.co';
  var KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var DATA = null, FULL = /[?&]review=1/.test(location.search);
  var NET = false, T0 = Date.now();
  /* 1101: شارة المراجعة حالة داخلية للمالك — الزائر المجهول مايشوفش ولا شارة */
  function isAdmin() { try { return document.documentElement.classList.contains('adm-on') || window.isAdminMode === true; } catch (e) { return false; } }
  var COL = { approved: '#22c55e', flagged: '#f59e0b', rejected: '#ef4444', pending: '#94a3b8' };
  var AR = { approved: 'متراجع', flagged: 'فيه ملاحظة', rejected: 'مرفوض', pending: 'مش متراجع' };

  function fetchReviews() {
    return fetch(URL_ + '/rest/v1/item_reviews?select=key,status,reviewer,updated_at', {
      headers: { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY }
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (rows) {
      if (!Array.isArray(rows)) return null;
      var m = {};
      rows.forEach(function (x) { m[x.key] = x; });
      return m;
    }).catch(function () { return null; });
  }

  var MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function shortDate(v) {
    if (!v) return '';
    var d = new Date(v);
    if (isNaN(d.getTime())) return '';
    return d.getDate() + ' ' + MON[d.getMonth()];
  }
  /* 823: سطر نص مقروء على الموبايل — مفيش hover ومفيش نقطة صامتة.
     «مش متراجع» / «متراجع · فلان · ١٨ ديسمبر» */
  /* 1100: قبل ما بيانات المراجعة توصل مفيش «مش متراجع» — مكان فاضي أو «…» محايدة */
  function neutral() {
    var d = document.createElement('span');
    d.setAttribute('data-review-badge', '1');
    d.setAttribute('data-st', 'loading');
    d.style.cssText = 'display:block;margin-top:6px;padding:3px 8px;border-radius:9px;font:900 11.5px Cairo,sans-serif;' +
      'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;box-sizing:border-box;' +
      'background:rgba(15,23,42,.04);border:1px solid rgba(148,163,184,.45);color:#94a3b8';
    d.textContent = '…';
    return d;
  }
  function unregistered() {
    var d = document.createElement('span');
    d.setAttribute('data-review-badge', '1');
    d.setAttribute('data-st', 'unregistered');
    d.style.cssText = 'display:block;margin-top:6px;padding:3px 8px;border-radius:9px;font:900 11.5px Cairo,sans-serif;' +
      'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;box-sizing:border-box;' +
      'background:rgba(15,23,42,.04);border:1px dashed rgba(148,163,184,.6);color:#64748b';
    d.textContent = 'مش متسجل في المراجعة';
    return d;
  }
  function badge(rec) {
    if (!rec) return unregistered();
    var st = (rec && rec.status) || 'pending';
    var d = document.createElement('span');
    d.setAttribute('data-review-badge', '1');
    var who = rec && rec.reviewer ? String(rec.reviewer).trim() : '';
    if (who.length > 14) who = who.slice(0, 14) + '…';
    var when = shortDate(rec && rec.updated_at);
    var txt = (AR[st] || AR.pending) + (who ? ' · ' + who : '') + (when ? ' · ' + when : '');
    d.style.cssText = 'display:block;margin-top:6px;padding:3px 8px;border-radius:9px;font:900 11.5px Cairo,sans-serif;' +
      'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;box-sizing:border-box;' +
      'background:rgba(15,23,42,.06);border:1px solid ' + (COL[st] || COL.pending) + ';color:' + (COL[st] || COL.pending);
    d.textContent = txt;
    return d;
  }

  function paint(b, rec) {
    if (!rec && NET) {
      var ut = 'مش متسجل في المراجعة';
      if (b.textContent !== ut) b.textContent = ut;
      if (b.getAttribute('data-st') !== 'unregistered') b.setAttribute('data-st', 'unregistered');
      if (b.style.color !== 'rgb(100, 116, 139)') b.style.color = '#64748b';
      return;
    }
    if (!rec && !NET) {
      if (b.textContent !== '…') b.textContent = '…';
      var cc = 'rgba(148,163,184,.45)';
      if (b.style.borderColor !== cc) b.style.borderColor = cc;
      if (b.style.color !== cc.replace(',.45)',',1)')) b.style.color = '#94a3b8';
      if (b.getAttribute('data-st') !== 'loading') b.setAttribute('data-st', 'loading');
      return;
    }
    var st = (rec && rec.status) || 'pending';
    var who = rec && rec.reviewer ? String(rec.reviewer).trim() : '';
    if (who.length > 14) who = who.slice(0, 14) + '…';
    var when = shortDate(rec && rec.updated_at);
    /* 835: ممنوع نكتب نفس النص تاني — الكتابة بتطلق MutationObserver تاني = لوب لانهائي كان بيعلّق التاب */
    var txt = (AR[st] || AR.pending) + (who ? ' · ' + who : '') + (when ? ' · ' + when : '');
    if (b.textContent !== txt) b.textContent = txt;
    var c = COL[st] || COL.pending;
    if (b.style.borderColor !== c) b.style.borderColor = c;
    if (b.style.color !== c) b.style.color = c;
    if (b.getAttribute('data-st') !== st) b.setAttribute('data-st', st);
  }

  var applying = false;
  function apply() {
    if (!DATA || applying) return;
    applying = true;
    try { applyInner(); } finally { setTimeout(function () { applying = false; }, 300); }
  }
  function applyInner() {
    if (!isAdmin()) {
      [].slice.call(document.querySelectorAll('[data-review-badge]')).forEach(function (b) { try { b.remove(); } catch (e) { } });
      return;
    }
    /* كروت الإعلانات — بنحدّث الشارة الموجودة كمان، مش بنضيف واحدة جديدة */
    /* ١٠٩٨ب: الشارة على كروت العروض بس — كان فيه ٨٠ عنصر data-pid في الصفحة فبتترسم شارات على حاجات مخفية */
    [].slice.call(document.querySelectorAll('.hb-card')).forEach(function (c) {
      var id = c.getAttribute('data-pid');
      var rec = DATA['ad:' + id];
      if (!rec && !NET && (Date.now() - T0) < 5000) return;
      /* ١٠٩٨: عنصرين [data-pid] لكل كارت كانوا بيرسموا شارتين — بنشوف الكارت نفسه */
      var card = (c.closest && c.closest('.hb-card')) || c;
      var ex = card.querySelector('[data-review-badge]') || c.querySelector('[data-review-badge]');
      if (ex) { paint(ex, rec); return; }
      var host = card.querySelector('.hb-bd') || card;
      try { host.appendChild(badge(rec)); } catch (e) { }
    });
    /* بلاطات الأقسام */
    [].slice.call(document.querySelectorAll('[data-sec],#sectionsGrid [data-k],nav [data-k]')).forEach(function (c) {
      if (c.querySelector('[data-review-badge]')) return;
      var k = c.getAttribute('data-sec') || c.getAttribute('data-k');
      if (!k) return;
      if (!DATA['sec:' + k] && !NET && (Date.now() - T0) < 5000) return;
      try { c.appendChild(badge(DATA['sec:' + k])); } catch (e) { }
    });
  }

  /* 849: الشارة تظهر من أول رندر — نسخة محلية من آخر حالة معروفة، والتحديث من الشبكة بعدها */
  try {
    var cached = localStorage.getItem('sh_reviews_cache');
    if (cached) {
      var cm = JSON.parse(cached);
      if (cm && typeof cm === 'object') {
        var ok = {};
        Object.keys(cm).forEach(function (k) { if (cm[k] && cm[k].status && cm[k].status !== 'pending') ok[k] = cm[k]; });
        if (Object.keys(ok).length) { DATA = ok; setTimeout(apply, 60); setTimeout(apply, 400); }
      }
    }
  } catch (e) { }

  /* 853: لو قراءة الشبكة فشلت أو اتأخرت، بنعيد المحاولة لحد ما تنجح — الشارة مش تتعلق بنداء واحد */
  function loadLoop(tries) {
    fetchReviews().then(function (m) {
      if (!m && tries < 8) { setTimeout(function () { loadLoop(tries + 1); }, 3000); return; }
      if (!m) return;
      NET = true; DATA = m;
      try { localStorage.setItem('sh_reviews_cache', JSON.stringify(m)); } catch (e) { }
      apply();
    });
  }
  loadLoop(0);

  fetchReviews().then(function (m) {
    if (!m) return;
    NET = true; DATA = m;
    try { localStorage.setItem('sh_reviews_cache', JSON.stringify(m)); } catch (e) { }
    apply();
    try {
      var mo = new MutationObserver(function () { apply(); });
      mo.observe(document.body, { childList: true, subtree: true });
      setTimeout(function () { try { mo.disconnect(); } catch (e) { } }, 45000);
    } catch (e) { }
    setTimeout(apply, 3000);
    setTimeout(apply, 7000);
    /* 831: المراجعة بتتسجل في صفحة تانية — التطبيق لازم يشوفها من غير ريلود */
    function refresh() {
      fetchReviews().then(function (m2) { if (m2) { DATA = m2; apply(); } }).catch(function () { });
    }
    setInterval(refresh, 60000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) refresh(); });
    window.addEventListener('focus', refresh);
  });

  var wasAdmin = isAdmin();
  setInterval(function () { var a = isAdmin(); if (a !== wasAdmin) { wasAdmin = a; apply(); } }, 1500);

  window.__reviewGate = {
    data: function () { return DATA; },
    pending: function () {
      if (!DATA) return null;
      return Object.keys(DATA).filter(function (k) { return DATA[k].status !== 'approved'; });
    }
  };
})();
