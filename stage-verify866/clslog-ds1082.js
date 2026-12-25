/* 1082 — قياس CLS من أول لحظة (مؤقت للتشخيص، بيتقرأ من window.__clsLog) */
(function () {
  window.__clsLog = [];
  try {
    new PerformanceObserver(function (list) {
      list.getEntries().forEach(function (e) {
        if (e.hadRecentInput) return;
        var src = (e.sources || []).map(function (s) {
          var n = s.node, d = '?';
          if (n) {
            d = (n.tagName || '').toLowerCase();
            if (n.id) d += '#' + n.id;
            if (typeof n.className === 'string' && n.className) d += '.' + n.className.split(' ').slice(0, 2).join('.');
          }
          return d + ' ' + (s.previousRect ? Math.round(s.previousRect.y) + '/' + Math.round(s.previousRect.height) : '-') + '->' + (s.currentRect ? Math.round(s.currentRect.y) + '/' + Math.round(s.currentRect.height) : '-');
        });
        window.__clsLog.push({ t: Math.round(e.startTime), v: +e.value.toFixed(4), s: src });
      });
    }).observe({ type: 'layout-shift', buffered: true });
  } catch (e) { }
})();
