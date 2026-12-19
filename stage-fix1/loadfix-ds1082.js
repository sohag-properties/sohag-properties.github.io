/* 1082 — «٠ عرض» بتفضل مكتوبة لحد ما الداتا توصل (٥٠–٦٠ ثانية أحيانًا) من غير أي مؤشر.
   بنحوّلها لـ«جاري التحميل…» لحد ما properties تبقى فيها عناصر، وبعدها بنسيب الرقم زي ما هو. */
(function () {
  var done = false;
  function hasData() {
    try { return (typeof properties !== 'undefined') && properties && properties.length > 0; } catch (e) { return false; }
  }
  function tick() {
    if (done) return;
    if (hasData()) { done = true; clearInterval(t); return; }
    try {
      var els = document.querySelectorAll('span,div,b,strong,p');
      for (var i = 0; i < els.length; i++) {
        var e = els[i];
        if (e.children.length) continue;
        var tx = (e.textContent || '').trim();
        if (/^[٠-٩0-9]{1,3}\s*عرض$/.test(tx) || tx === 'عرض' || tx === '٠ عرض') {
          e.textContent = 'جاري التحميل…';
        }
      }
    } catch (er) { }
  }
  var t = setInterval(tick, 400);
  setTimeout(function () { clearInterval(t); }, 90000);
  tick();
})();
