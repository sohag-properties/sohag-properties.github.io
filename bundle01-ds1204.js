/* ==== imgfast-1109.js?v=42 ==== */
/* 1109: أقل حمولة — الصور base64 اللي جوه مفتاح public_kv بتتبدّل بمسارات ملفات محلية وقت الجلب،
   فالعميل بيستقبل ~40KB بدل ~1.8MB. مفيش عناصر جديدة ومفيش لوب: تعديل على الرد بس. */
(function () {
  if (window.__imgfast1109) return; window.__imgfast1109 = 1;
  var MAP = null, loading = false, queue = [];
  function loadMap(cb) {
    if (MAP) { try { cb(MAP); } catch (e) {} return; }
    queue.push(cb);
    if (loading) return;
    loading = true;
    fetch('data/props.json', { cache: 'force-cache' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var items = Array.isArray(j) ? j : (j.properties || []);
        var m = {};
        items.forEach(function (p) {
          if (!p || !p.id) return;
          m[p.id] = { imgOk: p.imgOk || [], images: p.images || [] };
        });
        MAP = m;
      })
      .catch(function () { MAP = {}; })
      .then(function () {
        var q = queue; queue = [];
        q.forEach(function (f) { try { f(MAP || {}); } catch (e) {} });
      });
  }
  function patch(items) {
    items.forEach(function (p) {
      if (!p || !p.id || !MAP) return;
      var m = MAP[p.id];
      if (!m) return;
      ['imgOk', 'images'].forEach(function (k) {
        var arr = p[k];
        if (!arr || !arr.length || !m[k] || !m[k].length) return;
        p[k] = arr.map(function (src, i) {
          if (typeof src === 'string' && src.indexOf('data:') === 0) return m[k][i] || src;
          return src;
        });
      });
    });
  }
  var of = window.fetch;
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : ((input && input.url) || '');
    var pr = of.apply(this, arguments);
    if (url.indexOf('public_kv') === -1 || url.indexOf('abuelhamd_properties') === -1) return pr;
    return pr.then(function (res) {
      return res.clone().json().then(function (j) {
        return new Promise(function (resolve) {
          loadMap(function () {
            try {
              j.forEach(function (row) {
                var v = row && row.value;
                if (!v) return;
                patch(Array.isArray(v) ? v : (v.properties || []));
              });
            } catch (e) {}
            resolve(new Response(JSON.stringify(j), {
              status: res.status, statusText: res.statusText,
              headers: { 'Content-Type': 'application/json' }
            }));
          });
        });
      }).catch(function () { return res; });
    });
  };
})();
;
/* ==== kv-once-ds819.js?v=2 ==== */
/* kv-once-ds819: طلب واحد بس لمفتاح abuelhamd_properties في التحميل الواحد.
   المشكلة: ٧ طلبات public_kv متداخلة، منهم ٢–٣ بيجيبوا نفس الـ1.87MB، فالتحميل البارد بيقعد ١٦ ثانية.
   الحل: بنلمّ الطلبات على نفس المفتاح في طلب واحد، وأي طلب تاني (eq أو in.) بياخد نفس النتيجة من الذاكرة.
   مفيش عناصر جديدة، مفيش MutationObserver، مفيش لوب. */
(function () {
  if (window.__kvOnce) return; window.__kvOnce = 1;

  var PROP = 'abuelhamd_properties';
  var of = window.fetch;
  var propP = null;      /* promise -> {key, value, updated_at} */
  var propRow = null;    /* النتيجة بعد ما توصل */

  function isKV(u) {
    /* public_kv بس — جدول الستيدج app_kv ليه نسخة تانية ومش بنلمسها */
    return u.indexOf('/rest/v1/public_kv') > -1;
  }
  function jsonRes(body, status) {
    return new Response(JSON.stringify(body), {
      status: status || 200, statusText: 'OK',
      headers: { 'Content-Type': 'application/json' }
    });
  }
  function loadProps(url, init) {
    if (propRow) return Promise.resolve(propRow);
    if (propP) return propP;
    /* بنجيب المفتاح مرة واحدة: value + updated_at */
    var base = url.split('?')[0];
    var one = base + '?select=value,updated_at&key=eq.' + PROP;
    propP = of.call(window, one, init).then(function (r) {
      return r.ok ? r.json() : null;
    }).then(function (j) {
      propRow = (j && j[0]) || null;
      propP = null;
      return propRow;
    }).catch(function () { propP = null; return null; });
    return propP;
  }
  function pick(row, url) {
    var sel = (url.match(/[?&]select=([^&]*)/) || [])[1] || '';
    if (!sel) return row;
    var cols = sel.split(',');
    var out = {};
    cols.forEach(function (c) { if (row[c] !== undefined) out[c] = row[c]; });
    return out;
  }

  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : ((input && input.url) || '');
    var self = this, args = arguments;
    if (!isKV(url)) return of.apply(self, args);

    /* (١) المفتاح لوحده */
    if (/[?&]key=eq\.abuelhamd_properties(&|$)/.test(url)) {
      return loadProps(url, init).then(function (row) {
        if (!row) return of.apply(self, args);
        return jsonRes([pick(row, url)]);
      });
    }

    /* (٢) الطلب المجمّع in.(...) — نشيل المفتاح الكبير ونحطه من الذاكرة */
    var m = url.match(/key=in\.\(([^)]*)\)/);
    if (m && m[1].indexOf(PROP) > -1) {
      var rest = m[1].split(',').filter(function (k) { return k !== PROP; });
      var smallUrl = url.replace(m[0], 'key=in.(' + rest.join(',') + ')');
      var smallP = rest.length ? of.call(self, smallUrl, init) : Promise.resolve(null);
      return Promise.all([loadProps(url, init), smallP]).then(function (res) {
        var row = res[0], sr = res[1];
        var rowsP = sr && sr.ok ? sr.json() : Promise.resolve([]);
        return rowsP.then(function (rows) {
          rows = Array.isArray(rows) ? rows : [];
          if (row) rows.push(pick(row, url));
          return jsonRes(rows);
        });
      }).catch(function () { return of.apply(self, args); });
    }

    /* (٣) أي طلب تاني على public_kv: لو نفس الـURL شغال، نشارك نفس الطلب بدل ما نكرره */
    return dedupe(url, init, self, args);
  };

  var pending = {};
  function dedupe(url, init, self, args) {
    var method = ((init && init.method) || 'GET').toUpperCase();
    if (method !== 'GET') return of.apply(self, args);
    if (pending[url]) return pending[url].then(function (r) { return r.clone(); });
    var p = of.apply(self, args);
    pending[url] = p;
    setTimeout(function () { delete pending[url]; }, 1500);
    return p.then(function (r) { return r.clone(); });
  }
})();
