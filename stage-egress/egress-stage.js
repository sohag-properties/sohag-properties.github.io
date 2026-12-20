/* egress-stage.js — ستيدج تقليل الـegress (٢٠ ديسمبر ٢٠٢٦)
   الفكرة: مفتاح public_kv.abuelhamd_properties حجمه 1.87MB (صور base64 جواه) وبيتسحب كل تحميل.
   هنا بنجرّب الشكل النهائي: نفس البيانات بس بالصور كملفات محلية = ~33KB بدل 1.87MB.
   مفيش عناصر جديدة، مفيش MutationObserver، مفيش لوب — تعديل على الرد بس (نفس أسلوب imgfast). */
(function () {
  if (window.__egressStage) return; window.__egressStage = 1;

  var LITE = 'data/props-lite.json?v=1';
  var liteP = null;
  function lite() {
    if (!liteP) {
      liteP = fetch(LITE, { cache: 'force-cache' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
    }
    return liteP;
  }

  var of = window.fetch;
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : ((input && input.url) || '');
    var pr = of.apply(this, arguments);
    if (url.indexOf('/rest/v1/public_kv') === -1 && url.indexOf('/rest/v1/app_kv') === -1) return pr;
    return pr.then(function (res) {
      if (!res || !res.ok) return res;
      return res.clone().json().then(function (j) {
        if (!Array.isArray(j)) return res;
        return lite().then(function (L) {
          if (!L) return res;
          var changed = false;
          j.forEach(function (row) {
            if (!row || row.value === undefined || row.value === null) return;
            if (row.key === 'abuelhamd_properties' || (row.key === undefined && Array.isArray(row.value))) {
              row.value = L; changed = true;
            }
          });
          if (!changed) return res;
          return new Response(JSON.stringify(j), {
            status: res.status, statusText: res.statusText,
            headers: { 'Content-Type': 'application/json' }
          });
        });
      }).catch(function () { return res; });
    });
  };
})();
