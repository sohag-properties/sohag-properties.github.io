/* 728: مفيش نص مقطوع في نص الكلمة — اللي مايدخلش في علبته بيتقصّر بنقط (…) والكامل في title */
(function () {
  if (window.__clamp729) return; window.__clamp729 = 1;
  var busy = false;
  function lhOf(cs) { var lh = parseFloat(cs.lineHeight); if (!lh || isNaN(lh)) lh = (parseFloat(cs.fontSize) || 12) * 1.45; return lh; }
  function fit(el, lines) {
    var r0 = el.getBoundingClientRect();
    if (r0.height < 8 || r0.width < 20) return;            /* مش متعرض للشاشة — مش بنلمسه */
    var full = el.getAttribute('data-ds-full');
    if (!full) { full = (el.textContent || '').replace(/\s+/g, ' ').trim(); if (!full) return; el.setAttribute('data-ds-full', full); }
    el.style.setProperty('display', 'block', 'important');
    el.style.setProperty('white-space', 'normal', 'important');
    el.style.setProperty('overflow', 'hidden', 'important');
    el.style.removeProperty('height'); el.style.removeProperty('max-height');
    el.textContent = full;
    var cs = getComputedStyle(el), lh = lhOf(cs), maxH = Math.round(lh * lines), limit = maxH + Math.ceil(lh * 0.35);
    var clampTo = function () {
      el.style.setProperty('height', maxH + 'px', 'important');
      el.style.setProperty('max-height', maxH + 'px', 'important');
    };
    if (el.scrollHeight <= limit) { clampTo(); el.removeAttribute('title'); return; }
    el.setAttribute('title', full);
    var words = full.split(' ');
    function cut(n) { var t = words.slice(0, n).join(' ').replace(/[\s.…]+$/, ''); return t + '…'; }
    var lo = 1, hi = words.length, best = '';
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      el.textContent = cut(mid);
      if (el.scrollHeight <= limit) { best = el.textContent; lo = mid + 1; } else { hi = mid - 1; }
    }
    el.textContent = best || cut(2);
    clampTo();
  }
  function run() {
    if (busy) return; busy = true;
    try {
      [].slice.call(document.querySelectorAll('span[style*="line-clamp"], [data-ds-2line]')).forEach(function (el) {
        if (el.closest('#liveNewsTickerText')) return;
        el.setAttribute('data-ds-2line', '1'); fit(el, 2);
      });
      var all = document.body.querySelectorAll('*');
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        if (el.children.length) continue;
        if (el.closest('#liveNewsTickerText,#dsBottomNav,nav,header .ticker-sticky,script,style')) continue;
        var txt = (el.textContent || '').trim();
        if (txt.length < 6) continue;
        var cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) continue;
        var r = el.getBoundingClientRect();
        if (r.width < 20 || r.height < 8) continue;
        var lh = lhOf(cs);
        /* قطع أفقي (سطر واحد أطول من علبته) — نقط بدل القطع */
        if (el.scrollWidth > el.clientWidth + 2) {
          if (cs.whiteSpace === 'normal' || cs.whiteSpace === 'pre-wrap') el.style.setProperty('overflow-wrap', 'anywhere', 'important');
          else el.style.setProperty('white-space', 'nowrap', 'important');
          el.style.setProperty('text-overflow', 'ellipsis', 'important');
          el.style.setProperty('overflow', 'hidden', 'important');
        }
        if (cs.overflow !== 'hidden' && cs.overflowY !== 'hidden' && el.scrollHeight <= el.clientHeight + lh * 0.5) continue;
        if (el.scrollHeight <= el.clientHeight + lh * 0.5) continue;   /* زيادة بسيطة من تقريب السطر — مش قطع */
        fit(el, Math.max(1, Math.round(el.clientHeight / lh)));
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
