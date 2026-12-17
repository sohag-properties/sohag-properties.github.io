/* 702: إصلاح نافذة «اختر لون ومظهر التطبيق» — كانت الدواير والنصوص مخفية والترتيب مقلوب.
   السبب: قواعد icons-ds499.css بتخفي span جوه أزرار الهيدر، والنافذة جواه. مفيش تغيير في المنطق. */
(function () {
  'use strict';
  if (window.__dsPal702) return; window.__dsPal702 = 1;
  function css() {
    if (document.getElementById('dsPal702css')) return;
    var st = document.createElement('style'); st.id = 'dsPal702css';
    st.textContent = [
      /* النافذة نفسها: عمود مرتب */
      '#themePaletteDropdown{display:flex!important;flex-direction:column!important;gap:6px!important;padding:10px!important;',
      'background:#0b1626!important;color:#e5e7eb!important;border:1px solid #c9a24a66!important;border-radius:16px!important;',
      'width:250px!important;max-height:78vh!important;overflow:auto!important;z-index:99999!important}',
      /* الترتيب: العنوان أولاً، ثم صف الدواير، ثم الصفوف */
      '#themePaletteDropdown > div:not(.ds-swatch-row){order:0!important;color:#facc15!important;border-bottom:1px solid #ffffff22!important;padding-bottom:4px!important}',
      '#themePaletteDropdown > .ds-swatch-row{order:1!important;border-bottom:1px solid #ffffff22!important}',
      '#themePaletteDropdown > button:not(.ds528-x){order:2!important}',
      '#themePaletteDropdown > .ds528-x{order:-1!important;align-self:flex-start!important;color:#facc15!important;background:transparent!important;border:0!important;font-size:18px!important;width:24px!important;height:24px!important;cursor:pointer!important}',
      /* النصوص والدواير ترجع تظهر */
      '#themePaletteDropdown button span{display:inline-flex!important;visibility:visible!important;align-items:center!important;gap:8px!important;color:#e5e7eb!important;font-size:12px!important;font-weight:900!important}',
      '#themePaletteDropdown button span span{display:inline-block!important;width:16px!important;height:16px!important;border-radius:9999px!important;flex:0 0 16px!important}',
      '#themePaletteDropdown button i{color:#facc15!important;font-size:13px!important}',
      '#themePaletteDropdown button{display:flex!important;align-items:center!important;justify-content:space-between!important;width:100%!important;',
      'background:#12233d!important;border:1px solid #ffffff1f!important;border-radius:10px!important;padding:8px 10px!important;cursor:pointer!important}',
      '#themePaletteDropdown button:hover{background:#1b3357!important}',
      '#themePaletteDropdown .ds-swatch-row button{width:30px!important;height:30px!important;border-radius:9999px!important;flex:0 0 30px!important}'
    ].join('');
    document.head.appendChild(st);
  }
  function go() { if (document.getElementById('themePaletteDropdown')) css(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  [400, 1200, 3000, 6000].forEach(function (t) { setTimeout(go, t); });
})();
