/* plot-index-loader.js — بيجمّع الفهرس من جزئين (حد رفع GitHub ~٨٠ كيلو) */
(function () {
  'use strict';
  var base = 'stage-cust1226/';
  function get(u) { return fetch(u, { cache: 'force-cache' }).then(function (r) { if (!r.ok) throw new Error(u + ' ' + r.status); return r.text(); }); }
  window.__plotIndexReady = Promise.all([get(base + 'plot-index-1.json'), get(base + 'plot-index-2.json')])
    .then(function (p) {
      var I = JSON.parse(p[0] + p[1]);
      window.PLOT_INDEX = I;
      return I;
    })
    .catch(function (e) { try { console.warn('plot index load failed', e); } catch (_) {} return null; });
})();
