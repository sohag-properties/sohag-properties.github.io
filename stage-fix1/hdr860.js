/* 860 — ترتيب هيدر بعمودين: إحنا بنبني الأب، مش بنعتمد على أب موجود.
   شمال: «حمل التطبيق» + صف الأيقونات. يمين: اللوجو/الاسم + سطر الدخول. */
(function () {
  'use strict';
  if (window.__hdr860) return; window.__hdr860 = 1;

  function build() {
    var hdr = document.querySelector('header');
    if (!hdr) return;
    var row = hdr.querySelector('.max-w-7xl') || hdr;
    var pill = document.getElementById('dsContactWrap');
    var icons = document.getElementById('dsIconRow');
    var logo = null;
    var kids = [].slice.call(row.children);
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (k === pill || k === icons || k.id === 'dsHeaderGrid') continue;
      if (k.querySelector('h1') || /سوهاج/.test(k.textContent || '')) { logo = k; break; }
    }
    if (!pill || !icons || !logo) return;

    var grid = document.getElementById('dsHeaderGrid');
    if (!grid) {
      grid = document.createElement('div');
      grid.id = 'dsHeaderGrid';
      grid.style.cssText = 'display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);' +
        'column-gap:12px;row-gap:8px;align-items:start;width:100%;box-sizing:border-box';
      var left = document.createElement('div');
      left.id = 'dsColLeft';
      left.style.cssText = 'display:flex;flex-direction:column;gap:8px;align-items:flex-start;min-width:0';
      var right = document.createElement('div');
      right.id = 'dsColRight';
      right.style.cssText = 'display:flex;flex-direction:column;gap:8px;align-items:flex-end;min-width:0';
      /* RTL: العمود الأول على اليمين — فاليمين بياخد 1 والشمال 2 */
      left.style.gridColumn = '2';
      right.style.gridColumn = '1';
      grid.appendChild(left); grid.appendChild(right);
      row.appendChild(grid);
    }
    var L = document.getElementById('dsColLeft');
    var R = document.getElementById('dsColRight');

    /* 865: #dsContactWrap فيه الـpill + الرقم + واتساب مع بعض.
       الموكاب: الـpill شمال، والرقم وواتساب يمين تحت الاسم. فبنفصلهم. */
    try { pill.style.setProperty('position', 'static', 'important'); } catch (e) { }
    var dl = document.getElementById('headerDlBtn');
    var anchors = [].slice.call(pill.children).filter(function (c) { return c !== dl; });
    if (dl && dl.parentElement !== L) { dl.style.margin = '0'; L.appendChild(dl); }
    var phoneRow = document.getElementById('dsPhoneRow');
    if (!phoneRow) {
      phoneRow = document.createElement('div');
      phoneRow.id = 'dsPhoneRow';
      phoneRow.style.cssText = 'display:flex;align-items:center;gap:8px;flex-wrap:nowrap;direction:rtl';
      R.appendChild(phoneRow);
    }
    anchors.forEach(function (a) { if (a.parentElement !== phoneRow) phoneRow.appendChild(a); });
    if (pill.parentElement === L || pill.parentElement === R) { try { pill.style.display = 'none'; } catch (e) { } }
    if (phoneRow.parentElement !== R) R.appendChild(phoneRow);
    /* الأيقونات تحت الـpill بعرض مضموم */
    icons.style.width = 'fit-content';
    icons.style.justifyContent = 'flex-start';
    if (icons.parentElement !== L) L.appendChild(icons);
    if (logo.parentElement !== R) R.appendChild(logo);

    /* صف الدخول: أي عنصر تاني في الصف القديم بينتمي لليمين تحت الاسم */
    kids.forEach(function (k) {
      if (k === pill || k === icons || k === logo || k === grid) {
        if (k !== pill && k !== icons && k !== logo && k !== grid && R.contains(k)) return;
      }
      if (k === pill || k === icons || k === logo || k === grid) return;
      if (R.contains(k)) return;
      R.appendChild(k);
    });

    icons.style.width = 'auto';
    icons.style.margin = '0';
    pill.style.margin = '0';
    logo.style.margin = '0';
    logo.style.textAlign = 'right';

    var strip = document.getElementById('dsAuthStrip');
    if (strip) {
      strip.style.display = 'flex';
      strip.style.justifyContent = 'flex-end';
      strip.style.flexWrap = 'nowrap';
      strip.style.gap = '8px';
    }
    if (window.innerWidth <= 480) {
      grid.style.gridTemplateColumns = 'minmax(0,1fr) minmax(0,1fr)';
      pill.style.maxWidth = '150px';
    } else {
      pill.style.maxWidth = '';
    }
  }

  build();
  [120, 350, 700, 1200, 2000, 3200].forEach(function (t) { setTimeout(build, t); });
  try {
    var pend = false;
    new MutationObserver(function () {
      if (pend) return; pend = true;
      setTimeout(function () { pend = false; build(); }, 250);
    }).observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) { }
  window.addEventListener('resize', function () { setTimeout(build, 150); });
  window.__hdrBuild = build;
})();
