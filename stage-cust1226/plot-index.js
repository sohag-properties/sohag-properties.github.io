/* plot-index-loader.js — بيجمّع فهرس القطع من جزئين (حد رفع GitHub ~٨٠ كيلو)
   بيجرب مسار نسبي للصفحة، وبعده مسار من جذر الموقع. */
(function () {
  'use strict';
  function get(u) { return fetch(u, { cache: 'force-cache' }).then(function (r) { if (!r.ok) throw new Error(u + ' ' + r.status); return r.text(); }); }
  function pair(base) {
    return Promise.all([get(base + 'plot-index-1.json'), get(base + 'plot-index-2.json')]).then(function (p) {
      return JSON.parse(p[0] + p[1]);
    });
  }
  window.__plotIndexReady = pair('')
    .catch(function () { return pair('stage-cust1226/'); })
    .then(function (I) { window.PLOT_INDEX = I; return I; })
    .catch(function (e) { try { console.warn('plot index load failed', e); } catch (_) { } return null; });
})();
