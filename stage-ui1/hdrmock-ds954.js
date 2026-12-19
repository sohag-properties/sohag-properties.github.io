/* 954 — هيدر الموكاب: عمودين وصفين، وكل عنصر بـid صريح.
   الشمال: «حمل التطبيق» فوق، وتحته ٣ دواير.
   اليمين: الاسم، وتحته الرقم + واتساب. البلاطات تحتهم في صف لوحدها. */
(function () {
  'use strict';
  if (window.__hdr954) return; window.__hdr954 = 1;

  function run() {
    var row = document.querySelector('header > .max-w-7xl');
    if (!row) return false;
    if (row.getAttribute('data-m954') === '1') return true;

    /* ١) بانر التحميل اللي فوق — زر التحميل موجود في الهيدر */
    var ban = document.getElementById('appDlBanner');
    if (ban) ban.style.setProperty('display', 'none', 'important');

    var contact = document.getElementById('dsContactWrap');
    var icons = document.getElementById('dsIconRow');
    if (!contact || !icons) return false;

    /* ٢) عمود الاسم — بـid صريح */
    var brand = null;
    for (var i = 0; i < row.children.length; i++) {
      var c = row.children[i];
      if (c === contact || c === icons) continue;
      if ((c.textContent || '').indexOf('سوهاج الجديدة') > -1) { brand = c; break; }
    }
    if (!brand) return false;
    brand.id = 'hdrBrand954';

    /* ٣) صف الرقم + واتساب بره dsContactWrap */
    var phoneRow = document.getElementById('dsPhoneRow954');
    if (!phoneRow) {
      phoneRow = document.createElement('div');
      phoneRow.id = 'dsPhoneRow954';
      var dl = document.getElementById('headerDlBtn');
      [].slice.call(contact.querySelectorAll('a')).forEach(function (a) {
        if (a !== dl) phoneRow.appendChild(a);
      });
      row.appendChild(phoneRow);
    }

    /* ٤) أيقونة البيت اللي في صف لوحدها — البيت موجود في الشريط السفلي */
    var home = brand.querySelector('button');
    if (home) home.style.setProperty('display', 'none', 'important');

    /* ٥) البلاطات: id صريح عشان تفضل تحت الهيدر */
    for (var k = 0; k < row.children.length; k++) {
      var el = row.children[k];
      if (el === contact || el === icons || el === brand || el === phoneRow) continue;
      el.id = 'hdrTiles954';
    }

    var st = document.createElement('style');
    st.id = 'hdr954css';
    st.textContent = [
      '@media (max-width:640px){',
      'header > .max-w-7xl{display:grid!important;grid-template-columns:auto 1fr!important;',
      'grid-template-areas:"dl brand" "icons contact" "tiles tiles"!important;',
      'gap:6px 8px!important;align-items:center!important}',
      '#dsContactWrap{grid-area:dl!important;justify-self:start!important;margin:0!important;width:auto!important}',
      '#dsIconRow{grid-area:icons!important;justify-self:start!important;margin:0!important;width:auto!important}',
      '#hdrBrand954{grid-area:brand!important;justify-self:stretch!important;min-width:0!important;justify-content:flex-end!important}',
      '#dsPhoneRow954{grid-area:contact!important;justify-self:end!important;display:flex!important;gap:6px!important;align-items:center!important}',
      '#hdrTiles954{grid-area:tiles!important;width:100%!important}',
      '}'
    ].join('');
    document.head.appendChild(st);
    row.setAttribute('data-m954', '1');
    return true;
  }

  if (!run()) { [300, 900, 1800, 3000, 5000, 8000].forEach(function (t) { setTimeout(run, t); }); }
})();
