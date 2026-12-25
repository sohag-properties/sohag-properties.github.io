/* 702: إصلاح نافذة «اختر لون ومظهر التطبيق».
   السبب: قاعدة icons-ds499.css بتخفي أي span جوه أزرار الهيدر، والنافذة جوه الهيدر، فالدواير والنصوص اختفت.
   الحل: أنماط inline بـimportant على عناصر النافذة نفسها (أقوى من أي stylesheet) — مفيش تغيير في المنطق.
   ٧٠٥: البانل بيبدأ مقفول (مفيش فرض display وهو عليه hidden)، وبيفتح متمركز في نص الشاشة،
   وبيتقفل بـ✕ / دوس بره / Escape / لمس. */
(function () {
  'use strict';
  if (window.__dsPal702) return; window.__dsPal702 = 1;
  function css() {
    if (document.getElementById('dsPal702css')) return;
    var st = document.createElement('style'); st.id = 'dsPal702css';
    st.textContent = [
      'html body #themePaletteDropdown{position:fixed!important;left:50%!important;right:auto!important;top:50%!important;bottom:auto!important;',
      'transform:translate(-50%,-50%)!important;margin:0!important;flex-direction:column!important;gap:6px!important;padding:10px!important;',
      /* ٧٠٥: ممنوع فرض display وهو مقفول — كان بيمنع الإغلاق ويخلي البانل مفتوح على طول */
      'html body #themePaletteDropdown:not(.hidden){display:flex!important}',
      'html body #themePaletteDropdown.hidden{display:none!important}',
      'background:#0b1626!important;color:#e5e7eb!important;border:1px solid #c9a24a66!important;border-radius:16px!important;',
      'width:250px!important;max-height:78vh!important;overflow:auto!important;z-index:99999!important}',
      /* ٧٠٦: عنوان البانل سطر واحد كامل، ومساحة لل✕ على الشمال عشان مايتغطاش */
      'html body #themePaletteDropdown > div:not(.ds-swatch-row){order:0!important;color:#facc15!important;border-bottom:1px solid #ffffff22!important;padding:0 0 4px 30px!important;white-space:nowrap!important;text-align:right!important;font-size:11.5px!important;line-height:1.6!important}',
      'html body #themePaletteDropdown > .ds-swatch-row{order:1!important;border-bottom:1px solid #ffffff22!important}',
      'html body #themePaletteDropdown > button:not(.ds528-x):not([data-pal]){order:2!important;display:flex!important;align-items:center!important;',
      'justify-content:space-between!important;width:100%!important;background:#12233d!important;border:1px solid #ffffff1f!important;',
      'border-radius:10px!important;padding:8px 10px!important;cursor:pointer!important}',
      /* ٧٠٦: ال✕ في الركن الشمال فوق، 26×26، مش فوق العنوان */
      'html body #themePaletteDropdown > .ds528-x{position:absolute!important;top:4px!important;left:4px!important;right:auto!important;order:-1!important;',
      'display:flex!important;align-items:center!important;justify-content:center!important;padding:0!important;border-radius:8px!important;',
      'color:#facc15!important;background:transparent!important;border:0!important;font-size:19px!important;line-height:1!important;width:26px!important;height:26px!important;cursor:pointer!important;z-index:2!important}'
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
  /* ٧٠٥: pal-ds528 بيحط left/top تحت الأيقونة — بنغلبها وبنمركز البانل في نص الشاشة */
  var CENTER = [['position', 'fixed'], ['left', '50%'], ['right', 'auto'], ['top', '50%'], ['bottom', 'auto'],
    ['transform', 'translate(-50%,-50%)'], ['margin', '0'], ['width', '250px'], ['max-height', '78vh'], ['display', 'flex']];
  function center(d) {
    try {
      if (d.classList.contains('hidden')) return;
      CENTER.forEach(function (kv) {
        if (d.style.getPropertyValue(kv[0]) !== kv[1]) d.style.setProperty(kv[0], kv[1], 'important');
      });
    } catch (e) {}
  }
  function closePanel() {
    var d = document.getElementById('themePaletteDropdown');
    if (!d) return;
    d.classList.add('hidden');
    d.style.setProperty('display', 'none', 'important');
    try { document.documentElement.classList.remove('ds528-open'); } catch (e) {}
  }
  /* ٧٠٦: الدواير الفاضية اللي كانت تحت العنوان مالهاش لازمة — بتتشال */
  function dropSwatches(d) {
    try {
      d.querySelectorAll('.ds-swatch-row').forEach(function (sw) { sw.remove(); });
    } catch (e) {}
  }
  /* ٧٠٧: ✕ بحجم 26×26 بأنماط inline — قاعدة تانية في الستايلشيت بتفرض 44×44 وبتغلب الورقة */
  function styleX(d) {
    try {
      var x = d.querySelector('.ds528-x');
      if (!x) return;
      [['position', 'absolute'], ['top', '4px'], ['left', '4px'], ['right', 'auto'],
        ['width', '26px'], ['height', '26px'], ['min-width', '0'], ['max-width', '26px'],
        ['font-size', '19px'], ['line-height', '1'], ['padding', '0'], ['border-radius', '8px'],
        ['display', 'flex'], ['align-items', 'center'], ['justify-content', 'center'],
        ['z-index', '2'], ['color', '#facc15'], ['background', 'transparent'], ['border', '0']].forEach(function (kv) {
        if (x.style.getPropertyValue(kv[0]) !== kv[1]) x.style.setProperty(kv[0], kv[1], 'important');
      });
    } catch (e) {}
  }
  function go() {
    var d = document.getElementById('themePaletteDropdown');
    if (!d) return;
    css(); dropSwatches(d); paint(d); center(d); styleX(d);
    if (!d.__dsPal702mo) {
      d.__dsPal702mo = 1;
      new MutationObserver(function () {
        if (d.classList.contains('hidden')) return;
        dropSwatches(d); paint(d); center(d); styleX(d);
      }).observe(d, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
    }
    if (!window.__dsPal702esc) {
      window.__dsPal702esc = 1;
      document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape' && e.key !== 'Esc') return;
        var p = document.getElementById('themePaletteDropdown');
        if (!p || p.classList.contains('hidden')) return;
        closePanel();
      }, true);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  [400, 1200, 3000, 6000, 10000].forEach(function (t) { setTimeout(go, t); });
})();
