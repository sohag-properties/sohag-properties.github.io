/* 726: مفيش نص مقطوع في نص الكلمة — أي نص مايدخلش في علبته بيتقصّر بنقط (…) والكامل في title */
(function () {
  if (window.__clamp726) return; window.__clamp726 = 1;
  var busy = false;
  function fit(el, lines) {
    var full = el.getAttribute('data-ds-full');
    if (!full) { full = (el.textContent || '').replace(/\s+/g, ' ').trim(); if (!full) return; el.setAttribute('data-ds-full', full); }
    var cs = getComputedStyle(el);
    var lh = parseFloat(cs.lineHeight);
    if (!lh || isNaN(lh)) lh = (parseFloat(cs.fontSize) || 12) * 1.45;
    var maxH = Math.round(lh * lines) + 1;
    el.style.setProperty('display', 'block', 'important');
    el.style.setProperty('white-space', 'normal', 'important');
    el.style.setProperty('overflow', 'hidden', 'important');
    el.style.setProperty('height', maxH + 'px', 'important');
    el.style.setProperty('max-height', maxH + 'px', 'important');
    el.textContent = full;
    if (el.scrollHeight <= maxH + 1) { el.removeAttribute('title'); return; }
    el.setAttribute('title', full);
    var words = full.split(' '), lo = 1, hi = words.length, best = '';
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      el.textContent = words.slice(0, mid).join(' ') + '…';
      if (el.scrollHeight <= maxH + 1) { best = el.textContent; lo = mid + 1; } else { hi = mid - 1; }
    }
    el.textContent = best || words.slice(0, 2).join(' ') + '…';
  }
  function run() {
    if (busy) return; busy = true;
    try {
      /* عناوين كروت الفيديو */
      [].slice.call(document.querySelectorAll('span[style*="line-clamp"], [data-ds-2line]')).forEach(function (el) {
        if (el.closest('#liveNewsTickerText')) return;
        el.setAttribute('data-ds-2line', '1'); fit(el, 2);
      });
      /* مسح عام: أي عنصر نصه متقطع جوه علبته */
      var all = document.body.querySelectorAll('*');
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        if (el.children.length) continue;
        if (el.closest('#liveNewsTickerText,#dsBottomNav,nav,header .ticker-sticky,script,style')) continue;
        var txt = (el.textContent || '').trim();
        if (!txt || txt.length < 6) continue;
        var cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) continue;
        if (cs.overflow !== 'hidden' && cs.overflowY !== 'hidden') continue;
        var r = el.getBoundingClientRect();
        if (r.width < 20 || r.height < 8) continue;
        if (el.scrollHeight <= el.clientHeight + 1) continue;
        var lh = parseFloat(cs.lineHeight) || (parseFloat(cs.fontSize) || 12) * 1.45;
        var lines = Math.max(1, Math.round(el.clientHeight / lh));
        fit(el, lines);
      }
    } catch (e) {}
    busy = false;
  }
  function loop() { run(); setTimeout(run, 700); setTimeout(run, 2000); setTimeout(run, 4000); }
  window.addEventListener('resize', function () { setTimeout(run, 200); });
  setInterval(run, 2500);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', loop); else loop();
  window.addEventListener('load', loop);
})();
