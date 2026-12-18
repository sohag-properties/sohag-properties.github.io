/* 856 — تنظيم الهيدر في عمودين حسب موكاب المالك (١٧ ديسمبر ١١:٤٧م)
   شمال: «حمل التطبيق» وفوقه صف الأيقونات التلاتة.
   يمين: اللوجو + الاسم + الوصف، وتحته سطر الدخول/سجل الآن.
   كل عنصر بينتمي لعمود — مفيش صف بعرض كامل. */
(function () {
  'use strict';
  if (window.__hdr856) return; window.__hdr856 = 1;

  var css = ''
    + '@media (min-width: 481px){'
    + 'header > .max-w-7xl{display:grid !important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);'
    + 'column-gap:14px;row-gap:8px;align-items:start !important;}'
    + 'header > .max-w-7xl > #dsContactWrap{grid-column:1;grid-row:1;justify-self:start;margin:0 !important;max-width:100%;}'
    + 'header > .max-w-7xl > #dsIconRow{grid-column:1;grid-row:2;justify-self:start;width:auto !important;'
    + 'max-width:100%;margin:0 !important;padding:0 !important;display:flex;align-items:center;gap:8px;}'
    + 'header > .max-w-7xl > div:has(h1){grid-column:2;grid-row:1;justify-self:end;text-align:right;'
    + 'margin:0 !important;max-width:100%;}'
    + 'header > .max-w-7xl > div:not(#dsIconRow):not(#dsContactWrap):not(:has(h1)){grid-column:2;grid-row:2;'
    + 'justify-self:end;width:auto !important;margin:0 !important;max-width:100%;}'
    + '#dsAuthStrip{display:flex !important;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:nowrap;}'
    + '#dsAuthStrip button{height:34px !important;min-width:96px;display:inline-flex;align-items:center;'
    + 'justify-content:center;white-space:nowrap;}'
    + '}'
    + '@media (max-width: 480px){'
    + 'header > .max-w-7xl{display:grid !important;grid-template-columns:auto minmax(0,1fr);'
    + 'column-gap:8px;row-gap:8px;align-items:start !important;}'
    + 'header > .max-w-7xl > #dsContactWrap{grid-column:1;grid-row:1;justify-self:start;margin:0 !important;max-width:150px;}'
    + 'header > .max-w-7xl > div:has(h1){grid-column:2;grid-row:1;justify-self:end;text-align:right;margin:0 !important;min-width:0;}'
    + 'header > .max-w-7xl > #dsIconRow{grid-column:1;grid-row:2;justify-self:start;width:auto !important;display:flex;gap:8px;margin:0 !important;}'
    + 'header > .max-w-7xl > div:not(#dsIconRow):not(#dsContactWrap):not(:has(h1)){grid-column:2;grid-row:2;'
    + 'justify-self:end;width:auto !important;margin:0 !important;}'
    + '#dsAuthStrip{display:flex !important;gap:6px;flex-wrap:nowrap;}'
    + '#dsAuthStrip button{height:32px !important;min-width:0;padding:0 10px !important;font-size:12px !important;}'
    + '}';

  function add() {
    if (document.getElementById('hdr856')) return;
    var s = document.createElement('style');
    s.id = 'hdr856';
    s.textContent = css;
    document.head.appendChild(s);
  }
  /* 857: تحديد الأعمدة بالكود على العناصر الفعلية — أوثق من :has() */
  function place() {
    var row = document.querySelector('header > .max-w-7xl');
    if (!row) return;
    var kids = [].slice.call(row.children);
    var pill = document.getElementById('dsContactWrap');
    var icons = document.getElementById('dsIconRow');
    var logo = null;
    for (var i = 0; i < kids.length; i++) {
      if (kids[i] === pill || kids[i] === icons) continue;
      if (kids[i].querySelector('h1') || /سوهاج/.test(kids[i].textContent || '')) { logo = kids[i]; break; }
    }
    if (!logo) return;
    kids.forEach(function (k) {
      if (k === pill) { k.style.gridColumn = '1'; k.style.gridRow = '1'; k.style.justifySelf = 'start'; }
      else if (k === icons) { k.style.gridColumn = '1'; k.style.gridRow = '2'; k.style.justifySelf = 'start'; k.style.width = 'auto'; }
      else if (k === logo) { k.style.gridColumn = '2'; k.style.gridRow = '1'; k.style.justifySelf = 'end'; k.style.textAlign = 'right'; }
      else { k.style.gridColumn = '1 / -1'; k.style.gridRow = '3'; }
    });
  }
  place();
  [120, 400, 900, 1800, 3000].forEach(function (t) { setTimeout(place, t); });
  try { new MutationObserver(function () { place(); }).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) { }

  add();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add);
})();
