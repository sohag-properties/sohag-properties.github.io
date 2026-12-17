/* 702: إصلاح نافذة «اختر لون ومظهر التطبيق».
   السبب: قاعدة icons-ds499.css بتخفي أي span جوه أزرار الهيدر، والنافذة جوه الهيدر، فالدواير والنصوص اختفت.
   الحل: أنماط inline بـimportant على عناصر النافذة نفسها (أقوى من أي stylesheet) — مفيش تغيير في المنطق. */
(function () {
  'use strict';
  if (window.__dsPal702) return; window.__dsPal702 = 1;
  function css() {
    if (document.getElementById('dsPal702css')) return;
    var st = document.createElement('style'); st.id = 'dsPal702css';
    st.textContent = [
      'html body #themePaletteDropdown{position:fixed!important;left:50%!important;right:auto!important;top:50%!important;bottom:auto!important;',
      'transform:translate(-50%,-50%)!important;margin:0!important;flex-direction:column!important;gap:6px!important;padding:10px!important;',
      /* ٧١٤: ممنوع فرض display — كان بيمنع الإغلاق (البانل بيفضل مفتوح) */
      'html body #themePaletteDropdown:not(.hidden){display:flex!important}',
      'html body #themePaletteDropdown.hidden{display:none!important}',
      'background:#0b1626!important;color:#e5e7eb!important;border:1px solid #c9a24a66!important;border-radius:16px!important;',
      'width:250px!important;max-height:78vh!important;overflow:auto!important;z-index:99999!important}',
      'html body #themePaletteDropdown > div:not(.ds-swatch-row){order:0!important;color:#facc15!important;border-bottom:1px solid #ffffff22!important;padding-bottom:4px!important}',
      'html body #themePaletteDropdown > .ds-swatch-row{order:1!important;border-bottom:1px solid #ffffff22!important}',
      'html body #themePaletteDropdown > button:not(.ds528-x):not([data-pal]){order:2!important;display:flex!important;align-items:center!important;',
      'justify-content:space-between!important;width:100%!important;background:#12233d!important;border:1px solid #ffffff1f!important;',
      'border-radius:10px!important;padding:8px 10px!important;cursor:pointer!important}',
      'html body #themePaletteDropdown > .ds528-x{order:-1!important;align-self:flex-start!important;color:#facc15!important;background:transparent!important;',
      'border:0!important;font-size:18px!important;width:24px!important;height:24px!important;cursor:pointer!important}',
      /* ٧٠٦: الثيمين الجديدين الأسود والفحمي */
      'body.theme-black header,body.theme-black nav,body.theme-black #dsBottomNav,body.theme-black #bottomBar{background:#0A0D0C!important;border-color:#ffffff1a!important}',
      'body.theme-charcoal header,body.theme-charcoal nav,body.theme-charcoal #dsBottomNav,body.theme-charcoal #bottomBar{background:#1F1F1F!important;border-color:#ffffff1f!important}'
    ].join('');
    document.head.appendChild(st);
  }
  function paint(d) {
    /* النصوص والدواير: inline مهم عشان نغلب قواعد الهيدر */
    d.querySelectorAll('button').forEach(function (b) {
      if (b.classList.contains('ds528-x')) return;
      if (b.dataset && b.dataset.pal) return;
      b.querySelectorAll('span').forEach(function (sp) {
        sp.style.setProperty('display', 'inline-flex', 'important');
        sp.style.setProperty('visibility', 'visible', 'important');
        sp.style.setProperty('align-items', 'center', 'important');
        sp.style.setProperty('gap', '8px', 'important');
        sp.style.setProperty('color', '#e5e7eb', 'important');
        sp.style.setProperty('font-size', '12px', 'important');
        sp.style.setProperty('font-weight', '900', 'important');
        if (sp.classList.contains('w-4')) {
          sp.style.setProperty('width', '16px', 'important');
          sp.style.setProperty('height', '16px', 'important');
          sp.style.setProperty('border-radius', '9999px', 'important');
          sp.style.setProperty('flex', '0 0 16px', 'important');
        }
      });
      var i = b.querySelector('i');
      if (i) { i.style.setProperty('color', '#facc15', 'important'); i.style.setProperty('font-size', '13px', 'important'); }
    });
  }
  function dropSwatches(d) {
    try { var sw = d.querySelector('.ds-swatch-row'); if (sw) sw.remove(); } catch (e) {}
  }
  function addDarkRows(d) {
    try {
      if (d.querySelector('[data-dstheme]')) return;
      var sample = [].slice.call(d.querySelectorAll('button')).filter(function (b) { return !b.classList.contains('ds528-x') && !(b.dataset && b.dataset.pal) && /applyAppTheme/.test(b.getAttribute('onclick') || ''); })[0];
      if (!sample) return;
      [['black', 'الأسود', '#0A0D0C'], ['charcoal', 'الفحمي', '#1F1F1F']].forEach(function (t) {
        var b = sample.cloneNode(true);
        b.setAttribute('data-dstheme', t[0]);
        b.setAttribute('onclick', "applyAppTheme('" + t[0] + "')");
        b.innerHTML = '<span class="flex items-center gap-2"><span class="w-4 h-4 rounded-full" style="background:' + t[2] + ';border:1px solid #ffffff55;width:16px;height:16px;border-radius:9999px;display:inline-block"></span> ' + t[1] + '</span><i class="fa-solid fa-circle-half-stroke"></i>';
        d.appendChild(b);
      });
    } catch (e) {}
  }
  /* ٧١٠ب: تمركز البانل في كل مسارات الفتح — pal-ds528 بيحط left/top inline، فبنغلبها inline كمان */
  function center(d) {
    try {
      if (d.classList.contains('hidden')) return;
      d.style.setProperty('position', 'fixed', 'important');
      d.style.setProperty('left', '50%', 'important');
      d.style.setProperty('right', 'auto', 'important');
      d.style.setProperty('top', '50%', 'important');
      d.style.setProperty('bottom', 'auto', 'important');
      d.style.setProperty('transform', 'translate(-50%,-50%)', 'important');
      d.style.setProperty('width', '250px', 'important');
      d.style.setProperty('max-height', '78vh', 'important');
    } catch (e) {}
  }
  function go() {
    var d = document.getElementById('themePaletteDropdown');
    if (!d) return;
    css(); dropSwatches(d); addDarkRows(d); paint(d); center(d);
    if (!d.__dsPal702mo) {
      d.__dsPal702mo = 1;
      new MutationObserver(function () {
        if (d.classList.contains('hidden')) return;
        paint(d); center(d);
      }).observe(d, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  [400, 1200, 3000, 6000, 10000].forEach(function (t) { setTimeout(go, t); });
})();
