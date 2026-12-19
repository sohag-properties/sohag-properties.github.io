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
      el.style.setProperty('font-size', '19px', 'important');
      el.style.setProperty('line-height', '1.4', 'important');
      el.style.setProperty('-webkit-line-clamp', '4', 'important');
      el.style.setProperty('max-height', 'none', 'important');
      el.style.setProperty('overflow', 'visible', 'important');
      var box = el.parentElement;
      if (box) { box.style.setProperty('min-height', '0', 'important'); box.style.setProperty('height', 'auto', 'important'); box.style.setProperty('overflow', 'visible', 'important'); }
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
