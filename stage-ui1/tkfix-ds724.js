/* 724: التيكر على الموبايل — عنوان واحد مختصر، مفيش سطر متقطع */
(function () {
  if (window.__tk724) return; window.__tk724 = 1;
  var busy = false;
  function fit() {
    var el = document.getElementById('liveNewsTickerText');
    if (!el) return;
    if (window.innerWidth > 480) return;
    if (busy) return;
    busy = true;
    try {
      var __narrow = window.innerWidth <= 480;
      el.style.setProperty('font-size', __narrow ? '15px' : '19px', 'important');
      el.style.setProperty('line-height', '1.4', 'important');
      el.style.setProperty('white-space', 'nowrap', 'important');
      el.style.setProperty('max-height', 'none', 'important');
      el.style.setProperty('overflow', 'visible', 'important');
      el.style.setProperty('-webkit-line-clamp', 'unset', 'important');
      el.style.setProperty('display', 'block', 'important');
      var box = el.parentElement;
      if (box) {
        box.style.setProperty('min-height', '0', 'important');
        box.style.setProperty('height', (__narrow ? 40 : 52) + 'px', 'important');
        box.style.setProperty('max-height', (__narrow ? 40 : 52) + 'px', 'important');
        box.style.setProperty('overflow', 'hidden', 'important');
        box.style.setProperty('align-items', 'center', 'important');
        var dist = Math.max(0, el.scrollWidth - box.clientWidth);
        el.style.setProperty('--tkd', dist + 'px');
        el.style.setProperty('animation', dist > 4 ? 'tkmarq ' + Math.max(8, Math.round(dist / 22)) + 's linear infinite alternate' : 'none', 'important');
      }
      var full = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (!full) { busy = false; return; }
      var head = full.split('عرض جديد')[0].trim() || full;
      var words = head.split(' ');
      var txt = head;
      el.textContent = txt;
          } catch (e) {}
    busy = false;
  }
  function attach() {
    var el = document.getElementById('liveNewsTickerText');
    if (!el) { setTimeout(attach, 300); return; }
    fit();
    try {
      new MutationObserver(function () { setTimeout(fit, 30); })
        .observe(el, { childList: true, characterData: true, subtree: true });
    } catch (e) {}
  }
  window.addEventListener('resize', function () { setTimeout(fit, 120); });
  setInterval(fit, 1500);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', attach);
  else attach();
})();
