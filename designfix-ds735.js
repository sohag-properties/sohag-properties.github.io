/* 735: أيقونات حقيقية بدل الإيموجي + مقاسات المراجع (لمس 44، خط 12، أنصاف أقطار السلّم، فجوة 8) */
(function () {
  if (window.__df735) return; window.__df735 = 1;
  var MAP = {
    '\uD83D\uDC41': 'fa-eye',
    '\uD83D\uDD04': 'fa-arrows-rotate',
    '\uD83D\uDCDE': 'fa-phone',
    '\u260E': 'fa-phone',
    '\uD83D\uDCCD': 'fa-location-dot',
    '\uD83C\uDFE2': 'fa-building',
    '\uD83C\uDFEC': 'fa-store',
    '\uD83C\uDFE0': 'fa-house',
    '\uD83C\uDFE1': 'fa-house',
    '\u26A1': 'fa-bolt',
    '\uD83D\uDCCA': 'fa-chart-simple',
    '\uD83D\uDCC8': 'fa-arrow-trend-up',
    '\uD83D\uDD14': 'fa-bell',
    '\uD83D\uDC65': 'fa-users',
    '\uD83D\uDC64': 'fa-user',
    '\u23F1': 'fa-stopwatch',
    '\uD83D\uDD52': 'fa-clock',
    '\uD83D\uDCC5': 'fa-calendar-days',
    '\uD83C\uDFAC': 'fa-film',
    '\uD83C\uDFA5': 'fa-video',
    '\u25B6': 'fa-play',
    '\u2705': 'fa-circle-check',
    '\u2B50': 'fa-star',
    '\uD83D\uDCB0': 'fa-coins',
    '\uD83D\uDCB5': 'fa-money-bill',
    '\uD83D\uDD17': 'fa-link',
    '\uD83D\uDCF7': 'fa-camera',
    '\uD83D\uDCF8': 'fa-camera',
    '\uD83D\uDCF1': 'fa-mobile-screen',
    '\uD83D\uDCAC': 'fa-comment-dots',
    '\u2709': 'fa-envelope',
    '\uD83D\uDCE7': 'fa-envelope',
    '\uD83D\uDD0D': 'fa-magnifying-glass',
    '\uD83D\uDED2': 'fa-cart-shopping',
    '\uD83C\uDFD7': 'fa-helmet-safety',
    '\uD83D\uDDFA': 'fa-map',
    '\uD83E\uDDED': 'fa-compass',
    '\u2699': 'fa-gear',
    '\uD83D\uDCCC': 'fa-thumbtack',
    '\uD83D\uDE80': 'fa-rocket',
    '\uD83D\uDD25': 'fa-fire',
    '\uD83D\uDC8E': 'fa-gem',
    '\uD83D\uDC51': 'fa-crown',
    '\uD83C\uDFAF': 'fa-bullseye',
    '\uD83D\uDCE6': 'fa-box',
    '\uD83D\uDE97': 'fa-car',
    '\uD83C\uDFE6': 'fa-building-columns',
    '\uD83D\uDCDD': 'fa-pen-to-square',
    '\u270F': 'fa-pen',
    '\u26A0': 'fa-triangle-exclamation'
  };
  var RE = /[\uD800-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF]|[\u2B00-\u2BFF]|\uFE0F|\u20E3/;
  var keys = Object.keys(MAP).sort(function (a, b) { return b.length - a.length; });
  var unknown = [];
  function walk(node) {
    var t = node.nodeValue;
    if (!t || !RE.test(t)) return;
    var p = node.parentElement;
    if (!p || p.closest('script,style,#liveNewsTickerText,.fa,.fas,.far,.fa-solid,.ds-eico')) return;
    var out = '', i = 0, changed = false;
    while (i < t.length) {
      var hit = null, len = 1;
      for (var k = 0; k < keys.length; k++) {
        var key = keys[k];
        if (t.substr(i, key.length) === key) { hit = MAP[key]; len = key.length; break; }
      }
      if (hit) {
        out += '<i class="fa-solid ' + hit + ' ds-eico" aria-hidden="true"></i>';
        changed = true; i += len; continue;
      }
      var cp = t.codePointAt(i), s = String.fromCodePoint(cp);
      if (RE.test(s)) { unknown.push(s); changed = true; i += s.length; continue; }
      out += s; i += s.length;
    }
    if (changed) {
      var span = document.createElement('span');
      span.className = 'ds-eico-wrap';
      span.innerHTML = out;
      p.replaceChild(span, node);
    }
  }
  function emojiPass() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(walk);
  }
  function scalePass() {
    [].slice.call(document.querySelectorAll('body *')).forEach(function (e) {
      if (!(e.textContent || '').trim()) return;
      var fs = parseFloat(getComputedStyle(e).fontSize);
      if (fs > 10.4 && fs < 11.6) e.style.setProperty('font-size', '12px', 'important');
    });
    [].slice.call(document.querySelectorAll('body *')).forEach(function (e) {
      var r = parseFloat(getComputedStyle(e).borderTopLeftRadius);
      if (!r) return;
      var n = null;
      if (r >= 9.5 && r <= 10.5) n = 12;
      else if (r >= 13.5 && r <= 14.5) n = 16;
      else if (r >= 3.5 && r <= 4.5) n = 12;
      if (n !== null) e.style.setProperty('border-radius', n + 'px', 'important');
    });
    [].slice.call(document.querySelectorAll('header *, #dsIconRow, #hdrTrio')).forEach(function (e) {
      var cs = getComputedStyle(e);
      var g = parseFloat(cs.columnGap || cs.gap);
      if (g > 5.5 && g < 6.5) e.style.setProperty('gap', '8px', 'important');
    });
    [].slice.call(document.querySelectorAll('button, a[role="button"], [onclick]')).forEach(function (e) {
      var r = e.getBoundingClientRect();
      if (r.width < 12 || r.height < 12) return;
      if (r.height < 44) e.style.setProperty('min-height', '44px', 'important');
      if (r.width < 44) e.style.setProperty('min-width', '44px', 'important');
    });
  }
  function run() { try { emojiPass(); scalePass(); } catch (e) {} }
  function loop() { run(); setTimeout(run, 800); setTimeout(run, 2200); setTimeout(run, 4500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', loop); else loop();
  window.addEventListener('load', loop);
  var tmr = null;
  function kick() { clearTimeout(tmr); tmr = setTimeout(run, 250); }
  try { new MutationObserver(kick).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  setInterval(run, 3000);
})();
