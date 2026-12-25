/* 1106 — آخر طبقة ترتيب للهيدر: بتتحقن بعد كل السكربتات فبتغلب قواعدهم المحقونة.
   مش بتشيل سكربت ومش بتعمل عناصر — CSS بس. */
(function () {
  'use strict';
  function css() {
    return [
      'header > div{display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;align-items:center!important;column-gap:8px!important;row-gap:6px!important}',
      'header > div > div:first-child{flex:0 1 auto!important;max-width:calc(100% - 132px)!important}',
      '#dsIconRow{flex:0 0 auto!important}',
      '#dsIconRow,#dsIconRow > *{animation:none!important;transform:none!important}',
      '#dsIconRow > *{border-radius:50%!important}',
      '#dsIconRow #dsBack span{display:none!important}',
      '.ticker-sticky > div{min-height:56px!important;height:auto!important}',
      '#liveNewsTickerText{font-size:19px!important;line-height:1.4!important;white-space:normal!important;overflow:visible!important;max-height:none!important;-webkit-line-clamp:3!important;display:block!important}',
      '@media(max-width:420px){header > div > div:first-child{min-width:0!important;max-width:calc(100% - 128px)!important}header > div > div:first-child > div{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;max-width:100%!important}header > div > div:first-child > div:nth-child(2),header > div > div:first-child > div:nth-child(3){font-size:9.5px!important;line-height:1.25!important}}',
      'header > div > div:first-child{grid-column:1!important;grid-row:1!important;width:auto!important;min-width:0!important;display:flex!important;align-items:center!important;gap:8px!important;flex:0 0 auto!important}',
      '#dsIconRow{grid-column:2!important;grid-row:1!important;justify-self:start!important;align-self:center!important;width:auto!important;min-width:0!important;display:flex!important;flex-wrap:nowrap!important;gap:6px!important;margin:0!important;padding:0!important;overflow:visible!important}',
      '#dsIconRow > *{flex:0 0 40px!important;width:40px!important;min-width:40px!important;max-width:40px!important;height:40px!important;min-height:40px!important;border-radius:12px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;padding:0!important}',
      'header .ic-actions{grid-column:1/-1!important;grid-row:2!important;width:100%!important;min-width:0!important;display:flex!important;flex-wrap:wrap!important;gap:6px!important}',
      '#dsGoldRow{grid-column:1/-1!important;grid-row:3!important;width:100%!important;min-width:0!important;transform:none!important;position:static!important;left:auto!important;right:auto!important;margin:0!important}',
      '#dsContactWrap{display:none!important}',
      '@media(max-width:640px){',
      'header > div > div:first-child{gap:6px!important}',
      '#dsIconRow > *{flex:0 0 36px!important;width:36px!important;min-width:36px!important;max-width:36px!important;height:36px!important;min-height:36px!important;border-radius:50%!important}',
      'header h1{font-size:15px!important;line-height:1.15!important}',
      '}',
      '@keyframes tkmarq{from{transform:translateX(var(--tkd,0px))}to{transform:translateX(0)}}',
      '.ticker-sticky > div{min-height:52px!important;height:52px!important;max-height:52px!important;overflow:hidden!important;padding-top:2px!important;padding-bottom:2px!important;align-items:center!important}',
      '@media(max-width:480px){.ticker-sticky > div{min-height:40px!important;height:40px!important;max-height:40px!important}#liveNewsTickerText{font-size:15px!important}}',
      '#liveNewsTickerText{font-size:19px!important;line-height:1.4!important;white-space:nowrap!important;overflow:visible!important;max-height:none!important;-webkit-line-clamp:unset!important;display:block!important;will-change:transform}'
    ].join('\n');
  }
  function apply() {
    try {
      var s = document.getElementById('hdr1106css');
      if (!s) { s = document.createElement('style'); s.id = 'hdr1106css'; (document.head || document.documentElement).appendChild(s); }
      s.textContent = css();
    } catch (e) { }
  }
  function clearInline() {
    try {
      var ic = document.getElementById('dsIconRow');
  if (ic) { try { ic.style.setProperty('flex','0 0 auto','important'); ic.style.setProperty('flex-basis','auto','important'); ic.style.setProperty('align-self','center','important'); } catch(e){} }
      if (!ic) return;
      ['display', 'grid-template-columns', 'gap', 'width', 'flex', 'flex-basis', 'flex-grow', 'flex-shrink'].forEach(function (k) { ic.style.removeProperty(k); });
      try { ic.style.setProperty('flex', '0 0 auto', 'important'); ic.style.setProperty('flex-basis', 'auto', 'important'); } catch (e) { }
      [].slice.call(ic.children).forEach(function (e) {
        ['width', 'min-width', 'max-width', 'height', 'min-height', 'flex'].forEach(function (k) { e.style.removeProperty(k); });
      });
    } catch (e) { }
  }
  function pulse() {
    try {
      var ic = document.getElementById('dsIconRow');
      var back = document.getElementById('dsBack');
      if (back) {
        try {
          var gi = back.querySelector('i');
          if (gi && gi.className.indexOf('fa-gear') === -1) { gi.className = 'fa-solid fa-gear'; }
          if (back.getAttribute('data-gear') !== '1') {
            back.setAttribute('data-gear', '1');
            back.title = 'الإعدادات';
            back.setAttribute('aria-label', 'الإعدادات');
            back.onclick = function (e) { try { e.preventDefault(); e.stopPropagation(); } catch (x) {} try { toggleNightDayFab(); } catch (x) {} };
          }
          var __sz = window.innerWidth <= 420 ? '36px' : '38px';
          ['width', 'min-width', 'max-width', 'height', 'min-height', 'max-height'].forEach(function (k) { back.style.setProperty(k, __sz, 'important'); });
          [].slice.call(ic.children).forEach(function (e) { try { e.style.setProperty('border-radius', '50%', 'important'); e.style.setProperty('width', __sz, 'important'); e.style.setProperty('height', __sz, 'important'); } catch (x) {} });
          back.style.setProperty('border-radius', '50%', 'important');
          back.style.setProperty('flex', '0 0 auto', 'important');
        } catch (e) {}
      }
      if (ic) { ic.style.setProperty('grid-row', '1', 'important'); ic.style.setProperty('grid-column', '2', 'important'); ic.style.setProperty('flex', '0 0 auto', 'important'); ic.style.setProperty('flex-basis', 'auto', 'important'); ic.style.setProperty('width', 'auto', 'important'); ic.style.setProperty('max-width', 'none', 'important'); ic.style.setProperty('align-self', 'center', 'important'); ic.style.setProperty('justify-content', 'flex-start', 'important'); }
      var t = document.getElementById('liveNewsTickerText');
      var tw = document.querySelector('.ticker-sticky > div');
      if (tw) { var __nh = window.innerWidth <= 480 ? '40px' : '52px'; tw.style.setProperty('height', __nh, 'important'); tw.style.setProperty('max-height', __nh, 'important'); tw.style.setProperty('overflow', 'hidden', 'important'); }
    } catch (e) { }
  }
  apply(); clearInline(); pulse();
  var n = 0, iv = setInterval(function () { var h = document.querySelector('header > div'); if (h) { try { h.style.setProperty('flex-direction', 'row', 'important'); h.style.setProperty('flex-wrap', 'wrap', 'important'); } catch (e) { } } pulse(); if (++n > 50) clearInterval(iv); }, 500);
  window.addEventListener('load', apply);
  setTimeout(function(){apply();clearInline();}, 800); setTimeout(function(){apply();clearInline();}, 2500);
  window.addEventListener('resize', function () { setTimeout(function(){apply();clearInline();}, 60); });
})();
