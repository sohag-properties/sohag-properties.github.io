/* 1082 — فاصل الآلاف: «٬» (U+066C) بيتقري في المتصفح كخط صغير فوق الأرقام وبيتلغبط مع «ج.م».
   بنستبدله بفاصلة عادية «,» في النصوص المعروضة بس (الأرقام العربية زي ما هي).
   مفيش MutationObserver — مسح محدود بعدد مرات وبس. */
(function () {
  var SEP = '\u066C';
  function fix(el) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var n, changed = 0;
    while ((n = w.nextNode())) {
      var t = n.nodeValue;
      if (t && t.indexOf(SEP) > -1) { n.nodeValue = t.split(SEP).join(','); changed++; }
    }
    return changed;
  }
  function sweep() {
    try { fix(document.body); } catch (e) { }
  }
  var i = 0;
  var t = setInterval(function () { sweep(); if (++i >= 60) clearInterval(t); }, 700);
  window.addEventListener('load', sweep);
  window.addEventListener('scroll', function () { if (i < 60) sweep(); }, { passive: true });
  setTimeout(sweep, 300);
})();
