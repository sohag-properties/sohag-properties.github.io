/* 818 — بوابة المراجعة: حالة كل بند (إعلان/قسم/فيديو) ظاهرة جنب الكارت.
   المصدر: جدول item_reviews (مين راجعه · امتى · الحالة).
   الافتراضي: نقطة صغيرة على الكارت. مع ?review=1: شريط نصي كامل بالاسم والتاريخ. */
(function () {
  'use strict';
  var URL_ = 'https://ddjdejmzuucdbsprigbz.supabase.co';
  var KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var DATA = null, FULL = /[?&]review=1/.test(location.search);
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

  function badge(rec) {
    var st = (rec && rec.status) || 'pending';
    var d = document.createElement('span');
    d.setAttribute('data-review-badge', '1');
    if (!FULL) {
      d.style.cssText = 'display:inline-block;width:9px;height:9px;border-radius:50%;margin-inline-start:6px;vertical-align:middle;background:' + (COL[st] || COL.pending) + ';box-shadow:0 0 0 1px rgba(0,0,0,.35)';
      d.title = AR[st] || AR.pending;
      return d;
    }
    var who = rec && rec.reviewer ? rec.reviewer : '';
    var when = rec && rec.updated_at ? String(rec.updated_at).slice(0, 10) : '';
    d.style.cssText = 'display:inline-block;margin-top:5px;padding:2px 8px;border-radius:999px;font:900 10.5px Cairo,sans-serif;background:rgba(15,23,42,.85);border:1px solid ' + (COL[st] || COL.pending) + ';color:' + (COL[st] || COL.pending);
    d.textContent = (AR[st] || AR.pending) + (who ? ' · ' + who : '') + (when ? ' · ' + when : '');
    return d;
  }

  function apply() {
    if (!DATA) return;
    /* كروت الإعلانات */
    [].slice.call(document.querySelectorAll('[data-pid]')).forEach(function (c) {
      if (c.querySelector('[data-review-badge]')) return;
      var id = c.getAttribute('data-pid');
      var rec = DATA['ad:' + id];
      var host = c.querySelector('.hb-bd') || c;
      try { host.appendChild(badge(rec)); } catch (e) { }
    });
    /* بلاطات الأقسام */
    [].slice.call(document.querySelectorAll('[data-sec],#sectionsGrid [data-k],nav [data-k]')).forEach(function (c) {
      if (c.querySelector('[data-review-badge]')) return;
      var k = c.getAttribute('data-sec') || c.getAttribute('data-k');
      if (!k) return;
      try { c.appendChild(badge(DATA['sec:' + k])); } catch (e) { }
    });
  }

  fetchReviews().then(function (m) {
    if (!m) return;
    DATA = m;
    apply();
    try {
      var mo = new MutationObserver(function () { apply(); });
      mo.observe(document.body, { childList: true, subtree: true });
      setTimeout(function () { try { mo.disconnect(); } catch (e) { } }, 45000);
    } catch (e) { }
    setTimeout(apply, 3000);
    setTimeout(apply, 7000);
  });

  window.__reviewGate = {
    data: function () { return DATA; },
    pending: function () {
      if (!DATA) return null;
      return Object.keys(DATA).filter(function (k) { return DATA[k].status !== 'approved'; });
    }
  };
})();
