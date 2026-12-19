/* 961 — اللوجو والاسم في سطر واحد (اللوجو كان لوحده في صف) */
(function () {
  'use strict';
  if (window.__h961) return; window.__h961 = 1;
  function run() {
    var row = document.querySelector('header > .max-w-7xl');
    if (!row || row.getAttribute('data-h961') === '1') return !!row;
    var brand = null;
    for (var i = 0; i < row.children.length; i++) {
      if ((row.children[i].textContent || '').indexOf('سوهاج الجديدة') > -1) { brand = row.children[i]; break; }
    }
    if (!brand) return false;
    brand.id = 'hdrBrand961';
    var st = document.createElement('style');
    st.id = 'hdr961css';
    st.textContent = [
      '@media (max-width:640px){',
      '#hdrBrand961{display:flex!important;flex-direction:row!important;align-items:center!important;',
      'justify-content:flex-end!important;gap:8px!important;flex-wrap:wrap!important}',
      '#hdrBrand961 > button{flex:0 0 auto!important;order:2!important}',
      '#hdrBrand961 > div{order:1!important;min-width:0!important;text-align:right!important}',
      '}'
    ].join('');
    document.head.appendChild(st);
    row.setAttribute('data-h961', '1');
    return true;
  }
  if (!run()) { [300, 900, 1800, 3000, 5000].forEach(function (t) { setTimeout(run, t); }); }
})();
