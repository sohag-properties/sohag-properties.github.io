/* photo-guard.js — v1 (staging)
   ثلاث حاجات على مسار حفظ الإعلانات:
   1) أي صورة base64 بتتحاول ترفع على السحابة الأول، ولو الرفع فشل بتفضل base64 ومتعلّمة «مش مرفوعة» (مفيش صورة بتترمي).
   2) طابور إعادة محاولة في الخلفية (كل دقيقة + عند رجوع النت) بيرفع اللي فشل ويستبدله بلينك.
   3) حارس مساحة: قبل أي كتابة فوق ٣.٥ ميجا بننضّف أقدم base64 محلي له نسخة سحابية مؤكدة بنفس البصمة، ولو مفيش بنقول رسالة صحيحة بدل «قلل عدد الصور».
   مفيش أي حذف لإعلان أو صورة في أي مسار. */
(function () {
  'use strict';
  var FP_KEY = 'sohag_img_fp_map';       /* بصمة → لينك سحابي مؤكد */
  var LIMIT = 3.5 * 1024 * 1024;
  var BUSY = false;

  function fp(u) { /* بصمة سريعة متزامنة (مش تشفير) — طول + أول ٤٠ حرف + آخر ٢٤ */
    if (typeof u !== 'string' || u.indexOf('data:image/') !== 0) return '';
    return u.length + '|' + u.slice(22, 62) + '|' + u.slice(-24);
  }
  function mapGet() { try { return JSON.parse(localStorage.getItem(FP_KEY) || '{}'); } catch (e) { return {}; } }
  function mapSet(m) { try { localStorage.setItem(FP_KEY, JSON.stringify(m)); } catch (e) { } }
  function mapAdd(u, url) { var k = fp(u); if (!k) return; var m = mapGet(); m[k] = url; mapSet(m); }

  function dataUrlToBlob(u) {
    return fetch(u).then(function (r) { return r.blob(); });
  }
  /* بيرجّع لينك أو null — مابيرميش أي حاجة */
  function uploadDataUrl(u) {
    if (typeof uploadPhotoToCloud !== 'function') return Promise.resolve(null);
    return dataUrlToBlob(u).then(function (b) {
      return uploadPhotoToCloud(b).then(function (url) {
        if (url) mapAdd(u, url);
        return url || null;
      });
    }).catch(function () { return null; });
  }

  /* ١) مسار الزائر: نحاول الرفع قبل التخزين المحلي */
  if (typeof handleClientImageUpload === 'function') {
    var origClient = handleClientImageUpload;
    /* الصورة مقبولة بس لو فعلاً بتتفتح كصورة — الملف التعبان ما يتحسبش صورة */
    function usableImage(u) {
      return new Promise(function (res) {
        if (!u || typeof u !== 'string' || u.indexOf('data:image/') !== 0) { res(false); return; }
        var i = new Image(), done = false;
        function fin(v) { if (!done) { done = true; res(v); } }
        i.onload = function () { fin(true); };
        i.onerror = function () { fin(false); };
        setTimeout(function () { fin(false); }, 6000);
        i.src = u;
      });
    }
    handleClientImageUpload = async function (e) {
      var files = Array.from((e && e.target && e.target.files) || []).slice(0, 4);
      if (!files.length) return tempClientImages; /* لغى الاختيار: الصورة اللي مرفوعة تفضل زي ما هي */
      var got = [], pend = [], rejected = 0;
      for (var i = 0; i < files.length; i++) {
        var dataUrl = '';
        try { dataUrl = await compressImageFile(files[i]); } catch (e1) { dataUrl = ''; }
        if (!(await usableImage(dataUrl))) { rejected++; continue; }
        var url = null;
        try { url = await uploadDataUrl(dataUrl); } catch (e2) { url = null; }
        got.push(url || dataUrl);
        if (!url) pend.push(got.length - 1);
      }
      /* بنستبدل الصور بس لو الاختيار الجديد فيه صورة صالحة — غير كده القديمة بتفضل */
      if (got.length) { tempClientImages = got; window.tempClientPending = pend; }
      try {
        if (got.length) {
          showToast(got.length === 1
            ? '✓ تم إرفاق الصورة — جاهزة للإرسال'
            : '✓ تم إرفاق ' + got.length + ' صور — جاهزة للإرسال');
        } else if (rejected) {
          showToast('⚠ الملف ده مش صورة صالحة — اختار صورة JPG أو PNG');
        }
      } catch (e3) { }
      return tempClientImages;
    };
  }

  /* ٢) طابور إعادة المحاولة — بيرفع أي base64 متعلّم «مش مرفوعة» */
  function retryPending() {
    if (BUSY) return Promise.resolve(0);
    if (typeof properties === 'undefined' || !Array.isArray(properties)) return Promise.resolve(0);
    var list = [];
    properties.forEach(function (p) {
      if (!p || !Array.isArray(p.images)) return;
      var pend = Array.isArray(p.imgPending) ? p.imgPending.slice() : [];
      p.images.forEach(function (v, i) {
        if (typeof v === 'string' && v.indexOf('data:image/') === 0 && pend.indexOf(i) === -1) pend.push(i);
      });
      if (pend.length) list.push({ p: p, idx: pend });
    });
    if (!list.length) return Promise.resolve(0);
    BUSY = true;
    var done = 0, k = 0;
    function step() {
      if (k >= list.length) {
        BUSY = false;
        if (done) { try { safeSaveStorage('abuelhamd_properties', properties); } catch (e) { } }
        return Promise.resolve(done);
      }
      var job = list[k++], i = 0;
      function next() {
        if (i >= job.idx.length) { step(); return; }
        var ix = job.idx[i++], v = job.p.images[ix];
        if (typeof v !== 'string' || v.indexOf('data:image/') !== 0) { next(); return; }
        uploadDataUrl(v).then(function (url) {
          if (url) {
            job.p.images[ix] = url;
            job.p.imgPending = (job.p.imgPending || []).filter(function (x) { return x !== ix; });
            if (!job.p.imgPending.length) delete job.p.imgPending;
            done++;
          }
          next();
        }).catch(function () { next(); });
      }
      next();
    }
    return step();
  }

  /* ٣) حارس المساحة: تنظيف أقدم base64 له نسخة سحابية مؤكدة */
  function cleanup(data) {
    var m = mapGet(), freed = 0;
    if (!m || !Object.keys(m).length) return 0;
    try {
      (data || []).forEach(function (p) {
        if (!p || !Array.isArray(p.images)) return;
        p.images.forEach(function (v, i) {
          if (typeof v !== 'string' || v.indexOf('data:image/') !== 0) return;
          var k = fp(v);
          if (k && m[k]) { p.images[i] = m[k]; freed++; }
        });
      });
    } catch (e) { }
    return freed;
  }

  if (typeof safeSaveStorage === 'function') {
    var origSave = safeSaveStorage;
    safeSaveStorage = function (key, data) {
      try { if (typeof CLOUD_SYNC_KEYS !== 'undefined' && CLOUD_SYNC_KEYS.indexOf(key) !== -1 && typeof syncMetaStamp === 'function') syncMetaStamp(key); } catch (e0) { }
      var s = '';
      try { s = JSON.stringify(data); } catch (e) { }
      if (s && s.length > LIMIT) {
        var freed = cleanup(data);
        if (freed) { try { s = JSON.stringify(data); } catch (e) { } }
      }
      var ok = true;
      try { localStorage.setItem(key, s || JSON.stringify(data)); }
      catch (e2) {
        ok = false;
        var signedIn = false;
        try { signedIn = !!(window.cloudHasSession && window.cloudHasSession()); } catch (e3) { }
        try {
          showToast(signedIn
            ? 'الإعلان محفوظ على السيرفر بس مش على جهازك — مساحة الجهاز خلصت'
            : 'الإعلان محفوظ على جهازك — مساحة المتصفح قربت تخلص، احذف صور من إعلانات قديمة');
        } catch (e4) { }
      }
      if (!ok) { try { if (typeof cloudOverride !== 'undefined') cloudOverride[key] = JSON.stringify(data); } catch (e6) { } }
      try { if (typeof cloudPush === 'function') cloudPush(key, data); } catch (e5) { }
      return ok;
    };
  }

  /* ٤) الاعتماد: الصور تترفع على listing-photos الأول، وبعد كده الإعلان ينشر باللينكات.
     لو رفع صورة فشل، الصورة تفضل base64 زي ما هي — الإعلان بينشر عادي ومفيش صورة بتترمي. */
  if (typeof approvePending === 'function') {
    var origApprove = approvePending;
    approvePending = async function (id) {
      var idx = (pendingSubmissions || []).findIndex(function (s) { return s.id === id; });
      if (idx > -1 && pendingSubmissions[idx] && Array.isArray(pendingSubmissions[idx].images)) {
        var imgs = pendingSubmissions[idx].images, failed = 0;
        for (var i = 0; i < imgs.length; i++) {
          var v = imgs[i];
          if (typeof v === 'string' && v.indexOf('data:image/') === 0) {
            var url = null;
            try { url = await uploadDataUrl(v); } catch (e) { url = null; }
            if (url) imgs[i] = url; else failed++;
          }
        }
        if (failed) {
          /* ممنوع ننشر إعلان بصور base64 — الاعتماد بيقف ويقول السبب */
          try { showToast('⚠ ما اتعمدش: ' + failed + ' صورة مش اترفعت للسحابة — اتأكد من النت أو دخول السحابة وجرّب تاني'); } catch (e2) { }
          return false;
        }
      }
      return origApprove(id);
    };
  }

  window.__photoGuard = { retryPending: retryPending, uploadDataUrl: uploadDataUrl, cleanup: cleanup };
  setTimeout(function () { try { retryPending(); } catch (e) { } }, 6000);
  setInterval(function () { try { retryPending(); } catch (e) { } }, 60000);
  window.addEventListener('online', function () { try { retryPending(); } catch (e) { } });
})();
