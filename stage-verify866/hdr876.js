/* 876 — هيدر بعمودين حسب موكاب المالك:
   شمال: «حمل التطبيق» + تحته صف الأيقونات.
   يمين: اللوجو والاسم والوصف + تحته سطر الدخول + سطر (الرقم · واتساب).
   الحاوية من عندنا، والعناصر بتتنقل بالكود بعد ما تظهر. */
(function () {
  'use strict';
  if (window.__hdr876) return; window.__hdr876 = 1;

  function el(tag, css) { var d = document.createElement(tag); if (css) d.style.cssText = css; return d; }

  function build() {
    var hdr = document.querySelector('header');
    if (!hdr) return false;
    var row = hdr.querySelector('.max-w-7xl') || hdr;

    var grid = document.getElementById('dsHeaderGrid');
    if (!grid) {
      grid = el('div', 'display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);' +
        'column-gap:10px;row-gap:8px;align-items:start;width:100%;box-sizing:border-box;direction:ltr');
      /* العمود الشمال ltr عشان flex-start = الشمال فعلاً (مش يمين زي RTL) */
      var L = el('div', 'display:flex;flex-direction:column;gap:8px;align-items:flex-start;min-width:0;direction:ltr');
      L.id = 'dsColLeft';
      var R = el('div', 'display:flex;flex-direction:column;gap:8px;align-items:flex-end;min-width:0;direction:rtl');
      R.id = 'dsColRight';
      grid.appendChild(L); grid.appendChild(R);
      row.appendChild(grid);
    }
    var Lc = document.getElementById('dsColLeft');
    var Rc = document.getElementById('dsColRight');

    var dl = document.getElementById('headerDlBtn');
    var icons = document.getElementById('dsIconRow');
    var strip = document.getElementById('dsAuthStrip');
    var logo = null;
    var kids = [].slice.call(row.children);
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (k === grid || k.id === 'dsContactWrap') continue;
      if (k.querySelector && (k.querySelector('h1') || /سوهاج/.test(k.textContent || ''))) { logo = k; break; }
    }
    if (!dl || !icons || !logo) return false;

    /* الـpill: سكربتات تانية بتحط عليه position مطلق */
    try { dl.style.setProperty('position', 'static', 'important'); } catch (e) { }
    dl.style.margin = '0';
    if (dl.parentElement !== Lc) Lc.insertBefore(dl, Lc.firstChild);

    icons.style.width = 'fit-content';
    icons.style.margin = '0';
    icons.style.justifyContent = 'flex-start';
    if (icons.parentElement !== Lc) Lc.appendChild(icons);
    dl.style.order = '0'; icons.style.order = '1';

    if (logo.parentElement !== Rc) Rc.appendChild(logo);
    logo.style.margin = '0';
    logo.style.textAlign = 'right';

    if (strip) {
      strip.style.display = 'flex';
      strip.style.justifyContent = 'flex-end';
      strip.style.flexWrap = 'nowrap';
      strip.style.gap = '8px';
    }

    /* الرقم وواتساب في سطر تحت الاسم على اليمين */
    var wrap = document.getElementById('dsContactWrap');
    var phoneRow = document.getElementById('dsPhoneRow');
    if (wrap) {
      var anchors = [].slice.call(wrap.children).filter(function (c) { return c !== dl; });
      if (anchors.length) {
        if (!phoneRow) {
          phoneRow = el('div', 'display:flex;align-items:center;gap:8px;flex-wrap:nowrap;direction:rtl');
          phoneRow.id = 'dsPhoneRow';
        }
        anchors.forEach(function (a) { if (a.parentElement !== phoneRow) phoneRow.appendChild(a); });
        if (phoneRow.parentElement !== Rc) Rc.appendChild(phoneRow);
      }
    }

    /* أي عنصر تاني في الصف القديم (زي صف الأقسام) يفضل تحت، بعرض كامل */
    kids.forEach(function (k) {
      if (k === grid || k === dl || k === icons || k === logo || k === wrap) return;
      if (Lc.contains(k) || Rc.contains(k)) return;
      k.style.gridColumn = '1 / -1';
      k.style.gridRow = '3';
    });

    if (window.innerWidth <= 480) {
      grid.style.columnGap = '6px';
      dl.style.maxWidth = '150px';
      dl.style.padding = '4px 8px';
    } else {
      dl.style.maxWidth = '';
      dl.style.padding = '';
    }
    return true;
  }

  build();
  [120, 350, 700, 1200, 2000, 3200, 5000].forEach(function (t) { setTimeout(build, t); });
  try {
    var pend = false;
    new MutationObserver(function () {
      if (pend) return; pend = true;
      setTimeout(function () { pend = false; build(); }, 300);
    }).observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) { }
  window.addEventListener('resize', function () { setTimeout(build, 200); });
  window.__hdrBuild = build;
})();
