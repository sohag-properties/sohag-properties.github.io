/* ١٢٠١: حارس النسخة — لو build.json على السيرفر أحدث من البناء اللي الصفحة شايلاه،
   نعمل ريلود واحد لنسخة جديدة. بيمنع المالك يشوف نسخة قديمة من كاش المتصفح.
   ريلود واحد بس في الجلسة (sessionStorage) عشان مفيش أي حلقة إعادة تحميل. */
(function () {
  try {
    if (!window.fetch) return;
    var KEY = 'sh_build_seen';
    fetch('build.json?ts=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var srv = String((j && j.build) || '');
        var cur = String(window.SOHAG_BUILD || '');
        if (!srv || !cur || srv === cur) return;
        var seen = '';
        try { seen = sessionStorage.getItem(KEY) || ''; } catch (e) {}
        if (seen === srv) return;
        try { sessionStorage.setItem(KEY, srv); } catch (e) {}
        /* ٨٤٩: المسار اللي بينتهي بملف تاني (زي stage-wa1219/index-2632.html) مكانش بيطابق الـregex فكان بيطلع index-2632.htmlindex.html */
        var p = location.pathname;
        var base = /\/$/.test(p) ? (p + 'index.html') : p;
        location.replace(base + '?r=' + Date.now());
      })
      .catch(function () {});
  } catch (e) {}
})();
