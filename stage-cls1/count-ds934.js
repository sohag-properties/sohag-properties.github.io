/* 934 — عدّاد الإعلانات في شاشة القسم: [data-test="sec-count"] بنص «N إعلان» */
(function () {
  'use strict';
  if (window.__cnt934) return; window.__cnt934 = 1;

  function vis() {
    return [].slice.call(document.querySelectorAll('[data-pid]')).filter(function (c) {
      var r = c.getBoundingClientRect(); return r.width > 0 && r.height > 0;
    }).length;
  }

  function paint() {
    var h = document.getElementById('sectionHeading');
    if (!h) return;
    var n = vis();
    var el = h.querySelector('[data-test="sec-count"]');
    if (!el) {
      el = document.createElement('span');
      el.setAttribute('data-test', 'sec-count');
      el.style.cssText = 'display:inline-block;margin-inline-start:8px;padding:2px 9px;border-radius:999px;' +
        'background:rgba(234,179,8,.14);border:1px solid rgba(234,179,8,.45);color:#b45309;' +
        'font:900 12px Cairo,sans-serif;line-height:1.5;white-space:nowrap';
      h.appendChild(el);
    }
    var txt = n === 0 ? 'مفيش إعلانات' : (n + ' إعلان');
    if (el.textContent !== txt) el.textContent = txt;
    el.setAttribute('data-n', String(n));
  }

  [600, 1500, 2800, 4500, 7000, 10000].forEach(function (t) { setTimeout(paint, t); });
})();
