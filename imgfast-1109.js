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
