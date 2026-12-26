/* plot-resolve.js — استنتاج المجاورة من رقم القطعة + التصنيف
   بيقرا window.PLOT_INDEX (plot-index.json / plot-index-1.js + -2.js).
   قاعدة صارمة: لو أكتر من منطقة واحدة تطابق → ambiguous:true وعدد الاحتمالات،
   وممنوع نرجّع أول واحدة في القايمة. */
(function () {
  'use strict';

  function idx() {
    var I = window.PLOT_INDEX;
    if (!I || !I.areas || !I.plots) return null;
    return I;
  }

  /* تطبيع الرقم: أرقام عربية → لاتينية، شيل المسافات والأصفار البادئة */
  function normPlot(v) {
    var s = String(v == null ? '' : v);
    s = s.replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); });
    s = s.replace(/[۰-۹]/g, function (c) { return String(c.charCodeAt(0) - 0x06f0); });
    s = s.replace(/[^\d]/g, '');
    s = s.replace(/^0+(?=\d)/, '');
    return s;
  }

  /* المتاح دلوقتي: منطقة واحدة → مجاورة واحدة، أو قايمة احتمالات */
  function candidates(plot, landClass) {
    var I = idx();
    if (!I) return { ok: false, reason: 'NO_INDEX', candidates: [] };
    var n = normPlot(plot);
    if (!n) return { ok: false, reason: 'NO_PLOT', candidates: [] };
    var hits = I.plots[n];
    if (!hits || !hits.length) return { ok: false, reason: 'NOT_FOUND', candidates: [] };
    var names = hits.map(function (i) { return I.areas[i].n; });
    if (landClass) {
      var filtered = hits.filter(function (i) { return I.areas[i].c === landClass; })
        .map(function (i) { return I.areas[i].n; });
      if (filtered.length) names = filtered;
    }
    return { ok: true, reason: names.length === 1 ? 'UNIQUE' : 'AMBIGUOUS', candidates: names };
  }

  /* النتيجة النهائية: unique أو ambiguous أو not_found — مفيش تخمين */
  function resolve(plot, landClass) {
    var r = candidates(plot, landClass);
    if (!r.ok) return { ok: false, status: r.reason, plot: normPlot(plot), candidates: [] };
    if (r.candidates.length === 1) {
      return { ok: true, status: 'unique', plot: normPlot(plot), area: r.candidates[0], candidates: r.candidates };
    }
    return { ok: false, status: 'ambiguous', plot: normPlot(plot), area: null, candidates: r.candidates, count: r.candidates.length };
  }

  /* نص جاهز للعرض في الفورم — مفيش اختيار أول واحد في حالة الغموض */
  function label(plot, landClass) {
    var r = resolve(plot, landClass);
    if (r.status === 'unique') return { kind: 'ok', text: r.area, result: r };
    if (r.status === 'ambiguous') return { kind: 'ambiguous', text: 'تُحدد من الإدارة — الرقم ده موجود في ' + r.count + ' منطقة', result: r };
    if (r.status === 'not_found') return { kind: 'missing', text: 'رقم القطعة مش موجود في بياناتنا — تُحدد من الإدارة', result: r };
    return { kind: 'error', text: 'الفهرس لسه ما اتحمّلش', result: r };
  }

  window.PLOT_RESOLVE = {
    resolve: resolve, label: label, candidates: candidates, normPlot: normPlot,
    ready: function () { return !!idx(); }
  };
})();
