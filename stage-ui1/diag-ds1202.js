/* ١٢٠٢: وضع تشخيص (?diag=1) — بيشتغل قبل أي سكربت تاني عشان يبان حتى لو الصفحة فشلت.
   بيعرض: السكرول، عدّاد اللمس، حالة البوابة، الأخطاء، UA، عدد العناصر المبنية، لون الخلفية. */
(function () {
  try {
    window.__jsErr = window.__jsErr || '';
    if (!window.__errHooked) {
      window.__errHooked = 1;
      window.onerror = function (m, s, l) {
        window.__jsErr = String(m) + ' @' + l + (s ? ' ' + String(s).split('/').pop() : '');
        return false;
      };
      window.addEventListener('unhandledrejection', function (e) {
        var r = e && e.reason;
        window.__jsErr = 'promise: ' + ((r && r.message) || r || '');
      });
    }
    if (!/[?&]diag=1/.test(location.search)) return;
    var st = { ts: 0, tm: 0, pt: '-', last: null };
    window.addEventListener('touchstart', function (e) { st.ts++; var t = e.touches && e.touches[0]; if (t) st.last = [t.clientX, t.clientY]; }, { passive: true, capture: true });
    window.addEventListener('touchmove', function (e) { st.tm++; var t = e.touches && e.touches[0]; if (t) st.last = [t.clientX, t.clientY]; }, { passive: true, capture: true });
    window.addEventListener('pointerdown', function (e) { st.pt = e.pointerType || '-'; }, { passive: true, capture: true });
    function ua() {
      var u = navigator.userAgent || '';
      var m = u.match(/Chrome\/([0-9.]+)/);
      var a = u.match(/Android ([0-9.]+)/);
      return (m ? 'Ch' + m[1].split('.')[0] : (u.indexOf('Safari') >= 0 ? 'Safari' : 'other')) + (a ? ' / A' + a[1] : '') + (u.indexOf('wv') >= 0 ? ' / wv' : '');
    }
    var bar = null;
    function build() {
      if (bar && bar.parentNode) return;
      if (!document.body) return;
      bar = document.getElementById('v3diag');
      if (!bar) {
        bar = document.createElement('div');
        bar.id = 'v3diag';
        bar.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:2147483647;background:#000;color:#7CFC7C;font:700 11px/1.45 monospace;padding:3px 6px;direction:ltr;text-align:left;pointer-events:none;white-space:pre;overflow:hidden';
        document.body.appendChild(bar);
      }
    }
    function tick() {
      try {
        build();
        if (!bar) return;
        var d = document.scrollingElement;
        var g = document.getElementById('stageGate');
        var gc = g ? getComputedStyle(g) : null;
        var el = st.last ? document.elementFromPoint(st.last[0], st.last[1]) : null;
        var cards = document.querySelectorAll('.card,[data-card],#propertiesGrid > *').length;
        bar.textContent =
          'y:' + Math.round(window.scrollY) + '  h:' + window.innerHeight + '  sh:' + (d ? d.scrollHeight : 0) +
          '  touch:' + st.ts + '  mv:' + st.tm + '  pt:' + st.pt +
          '  gate:' + (gc ? gc.display + (g.classList.contains('out') ? '/out' : '') : 'none') +
          '  ov:' + getComputedStyle(document.body).overflow.replace(/\s+/g, '-') + '\n' +
          'ua:' + ua() + '  err:' + (window.__jsErr ? window.__jsErr.slice(0, 70) : '-') +
          '  kids:' + (document.body ? document.body.children.length : 0) + '  cards:' + cards +
          '  bg:' + (document.body ? getComputedStyle(document.body).backgroundColor : '-') + '\n' +
          'bY:' + (document.body ? Math.round(document.body.scrollTop) : 0) +
          '  dY:' + Math.round(document.documentElement.scrollTop) +
          '  sc:' + (document.scrollingElement ? document.scrollingElement.tagName : '-') +
          '  ta:' + (el ? getComputedStyle(el).touchAction : '-') +
          '  el:' + (el ? (el.tagName + '#' + (el.id || '') + '.' + (el.className || '').toString().slice(0, 14)) : '-') +
          '  ready:' + document.readyState;
      } catch (e) {}
    }
    setInterval(tick, 250);
    document.addEventListener('DOMContentLoaded', tick);
    tick();
  } catch (e) {}
})();
