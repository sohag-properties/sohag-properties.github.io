/* egress-stage.js — ستيدج تقليل الـegress (٢٠ ديسمبر ٢٠٢٦)
   المشكلة: مفتاح public_kv.abuelhamd_properties حجمه 1.87MB (صور base64 جواه) وبيتسحب مع كل تحميل صفحة.
   الحل هنا: نفس البيانات بالصور كملفات محلية (data/props-lite.json = 33KB) بتتقرا من GitHub Pages،
   والطلب على Supabase مايتعملش خالص — بنسأل بس عن updated_at (60 بايت) عشان ختم المزامنة يفضل صح.
   مفيش عناصر جديدة، مفيش MutationObserver، مفيش لوب. */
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
  function jsonRes(body, like) {
    return new Response(JSON.stringify(body), {
      status: 200, statusText: 'OK',
      headers: { 'Content-Type': 'application/json' }
    });
  }
  function isKv(url) {
    return url.indexOf('/rest/v1/public_kv') > -1 || url.indexOf('/rest/v1/app_kv') > -1;
  }

  var of = window.fetch;
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : ((input && input.url) || '');
    var self = this, args = arguments;

    if (!isKv(url)) return of.apply(self, args);

    /* (١) طلب المفتاح لوحده — بنستبدله بالكامل: updated_at بس من السيرفر + البيانات من الملف المحلي */
    if (/[?&]key=eq\.abuelhamd_properties(&|$)/.test(url)) {
      var verUrl = url.replace('select=value,updated_at', 'select=updated_at').replace('select=value&', 'select=updated_at&');
      return of.call(self, verUrl, init).then(function (r) {
        return r.ok ? r.json() : [];
      }).catch(function () { return []; }).then(function (rows) {
        return lite().then(function (L) {
          if (!L) return of.apply(self, args);
          var ts = (rows && rows[0] && rows[0].updated_at) || null;
          return jsonRes([{ key: 'abuelhamd_properties', value: L, updated_at: ts }]);
        });
      });
    }

    /* (٢) الطلب المجمّع in.(...) — بنشيل منه المفتاح الكبير وبنحط بياناته المحلية في الرد */
    var m = url.match(/key=in\.\(([^)]*)\)/);
    if (m && m[1].indexOf('abuelhamd_properties') > -1) {
      var rest = m[1].split(',').filter(function (k) { return k !== 'abuelhamd_properties'; });
      var newUrl = url.replace(m[0], 'key=in.(' + rest.join(',') + ')');
      return of.call(self, newUrl, init).then(function (res) {
        if (!res.ok) return res;
        return res.json().then(function (j) {
          return lite().then(function (L) {
            if (!L) return jsonRes(j);
            j = Array.isArray(j) ? j : [];
            j.push({ key: 'abuelhamd_properties', value: L, updated_at: null });
            return jsonRes(j);
          });
        });
      }).catch(function () { return of.apply(self, args); });
    }

    /* (٣) شبكة أمان: أي رد فيه المفتاح بقيمة كبيرة — نبدّلها بالنسخة المحلية */
    var pr = of.apply(self, args);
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
          return changed ? jsonRes(j) : res;
        });
      }).catch(function () { return res; });
    });
  };
})();
