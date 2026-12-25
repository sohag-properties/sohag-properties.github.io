/* 1082 — كارت العقار: ما تسيبش صورة فاضية.
   لو الصورة (base64) مااتفكّتش أو ضربت، بنجيب نفس الصورة من النسخة المستضافة (data-wm-orig).
   ولو دي كمان فشلت، بنشيل الـimg ونخلي خلفية الهوية تبان. مفيش MutationObserver ولا إعادة ترتيب. */
(function () {
  var pending = {};           // img -> عدد المرات اللي شفناه فيها لسه مش متحمّل
  var given = {};             // img -> استعملنا البديل خلاص

  function hosted(im) {
    return im.getAttribute('data-wm-orig') || '';
  }

  function fallback(im) {
    if (!im || given[im]) return;
    var h = hosted(im);
    given[im] = 1;
    if (h && im.getAttribute('src') !== h) {
      im.setAttribute('src', h);
      im.removeAttribute('loading');
      return;
    }
    im.style.visibility = 'hidden';
    var ph = im.parentNode;
    if (ph && ph.classList) ph.classList.add('hb-ph-empty');
  }

  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG' && t.closest && t.closest('.hb-ph')) fallback(t);
  }, true);

  document.addEventListener('load', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG' && t.closest && t.closest('.hb-ph') && t.naturalWidth > 0) {
      var ph = t.parentNode;
      if (ph && ph.classList) ph.classList.remove('hb-ph-empty');
      t.style.visibility = '';
    }
  }, true);

  function inView(im) {
    var r = im.getBoundingClientRect();
    return r.bottom > -200 && r.top < (window.innerHeight || 800) + 400;
  }

  function sweep() {
    var list = document.querySelectorAll('.hb-ph img');
    for (var i = 0; i < list.length; i++) {
      var im = list[i];
      if (given[im]) continue;
      if (im.complete && im.naturalWidth > 0) { pending[im] = 0; continue; }
      if (!inView(im)) continue;
      pending[im] = (pending[im] || 0) + 1;
      if (pending[im] >= 2) fallback(im);   // مرتين (~1.6 ثانية) وهو في الشاشة ومش متحمّل
    }
  }

  var n = 0;
  var t = setInterval(function () {
    sweep();
    if (++n >= 24) clearInterval(t);        // ~٢٠ ثانية وبعدها بنقف
  }, 800);
  window.addEventListener('load', sweep);
  window.addEventListener('scroll', function () { if (n < 24) sweep(); }, { passive: true });
  setTimeout(sweep, 400);
})();
