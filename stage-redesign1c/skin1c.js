/* ============================================================
   skin1c.js — طبقة العرض الجديدة للرئيسية (اتجاه ١-ج)
   بتضيف: صف الأقسام بالأيقونات + شريط «فرصة» الرفيع.
   مفيش أي منطق جديد: كل زرار بينده على نفس عناصر القايمة الموجودة
   (#v3secMenu .sec-dd-item) و #v3Opp — نفس الهاندلرز بالظبط.
   ============================================================ */
(function () {
  'use strict';
  if (window.__skin1c) return;
  window.__skin1c = 1;

  var SHORT = {
    'الكل': 'الكل',
    'الأراضي': 'أراضي',
    'الوحدات السكنية': 'شقق',
    'شقق': 'شقق',
    'المنازل والفيلات': 'منازل',
    'المنازل والفلل': 'منازل',
    'وحدات الكمبوندات': 'كمبوندات',
    'الكمبوندات': 'كمبوندات',
    'الوحدات التجارية والإدارية': 'محلات',
    'الوحدات التجارية': 'محلات',
    'سوق الجملة': 'سوق الجملة',
    'المولات التجارية': 'مولات',
    'المصانع والمخازن': 'مصانع',
    'الخريطة': 'الخريطة',
    'المعالم': 'معالم'
  };

  function shortLabel(t) {
    var s = String(t || '').replace(/\s+/g, ' ').trim();
    if (SHORT[s]) return SHORT[s];
    var w = s.split(' ');
    return w[w.length - 1].slice(0, 12);
  }

  function buildRow() {
    var sec = document.getElementById('v3sec');
    var menu = document.getElementById('v3secMenu');
    if (!sec || !menu) return false;
    var items = [].slice.call(menu.querySelectorAll('.sec-dd-item'));
    if (!items.length) return false;

    var row = document.getElementById('skinRow');
    if (!row) {
      row = document.createElement('div');
      row.id = 'skinRow';
      row.className = 'skin-row';
      row.setAttribute('dir', 'rtl');
      row.setAttribute('role', 'navigation');
      row.setAttribute('aria-label', 'أقسام سريعة');
    }

    row.innerHTML = '';
    items.slice(0, 7).forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'skin-row-item';
      var ic = document.createElement('span');
      ic.className = 'ic';
      var svg = it.querySelector('svg');
      if (svg) ic.appendChild(svg.cloneNode(true));
      var lb = document.createElement('span');
      lb.className = 'lb';
      lb.textContent = shortLabel(it.textContent);
      b.appendChild(ic);
      b.appendChild(lb);
      b.title = String(it.textContent || '').trim();
      b.addEventListener('click', function (e) {
        e.preventDefault();
        try { it.click(); } catch (err) {}
      });
      row.appendChild(b);
    });

    if (!row.parentNode) sec.appendChild(row);
    return true;
  }

  function buildOpp() {
    var sec = document.getElementById('v3sec');
    if (!sec) return false;
    var src = document.getElementById('v3Opp');
    if (!src) return false;
    if (document.getElementById('skinOpp')) return true;

    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'skinOpp';
    b.className = 'skin-opp';
    b.innerHTML =
      '<span class="bolt"><svg viewBox="0 0 24 24"><path d="M13 2 4.5 13.5H11l-1 8.5 8.5-11.5H12l1-8.5z"/></svg></span>' +
      '<span class="txt">فرصة اليوم — عروض حصرية لفترة محدودة</span>' +
      '<span class="tag">فرصة</span>';
    b.addEventListener('click', function (e) {
      e.preventDefault();
      try { src.click(); } catch (err) {}
    });
    sec.appendChild(b);
    return true;
  }

  function init() {
    try { document.documentElement.setAttribute('data-skin1c', '1'); } catch (e) {}
    var tries = 0;
    (function loop() {
      var ok = buildRow() && buildOpp();
      if (ok || ++tries > 40) {
        var menu = document.getElementById('v3secMenu');
        if (menu && !menu.__skinObs) {
          menu.__skinObs = 1;
          try {
            new MutationObserver(function () { buildRow(); }).observe(menu, { childList: true });
          } catch (e) {}
        }
        return;
      }
      setTimeout(loop, 250);
    })();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
