/* 952 — موكاب المالك: عمودين وصفين.
   الشمال: «حمل التطبيق» فوق، وتحته ٣ دواير.
   اليمين: الاسم، وتحته الرقم + واتساب + البيت. */
(function () {
  'use strict';
  if (window.__hdr952) return; window.__hdr952 = 1;

  function once() {
    var row = document.querySelector('header > .max-w-7xl');
    var contact = document.getElementById('dsContactWrap');
    var icons = document.getElementById('dsIconRow');
    if (!row || !contact || !icons) return false;
    if (row.getAttribute('data-mock952') === '1') return true;

    var nameBlock = null;
    for (var i = 0; i < row.children.length; i++) {
      var c = row.children[i];
      if (c !== contact && c !== icons && c.querySelector('h1, div')) { nameBlock = c; break; }
    }
    if (!nameBlock) return false;

    /* ١) صف الرقم + واتساب ينقل جوه عمود الاسم */
    var links = [].slice.call(contact.querySelectorAll('a')).filter(function (a) { return a.id !== 'headerDlBtn'; });
    var phoneRow = null;
    if (links.length) {
      phoneRow = links[0].parentElement;
      if (phoneRow === contact || !phoneRow) {
        phoneRow = document.createElement('div');
        phoneRow.id = 'dsPhoneRow952';
        phoneRow.style.cssText = 'display:flex;align-items:center;gap:6px;justify-content:flex-end';
        links.forEach(function (a) { phoneRow.appendChild(a); });
      }
      nameBlock.appendChild(phoneRow);
      phoneRow.style.setProperty('display', 'flex', 'important');
      phoneRow.style.setProperty('justify-content', 'flex-end', 'important');
      phoneRow.style.setProperty('gap', '6px', 'important');
    }

    /* ٢) أيقونة البيت تنزل جنب الرقم/واتساب مش صف لوحدها */
    var homeBtn = nameBlock.querySelector('button');
    if (homeBtn && phoneRow) {
      phoneRow.appendChild(homeBtn);
      homeBtn.style.setProperty('width', '36px', 'important');
      homeBtn.style.setProperty('height', '36px', 'important');
      homeBtn.style.setProperty('min-width', '36px', 'important');
    }

    /* ٣) العمودين */
    var st = document.createElement('style');
    st.id = 'hdr952css';
    st.textContent = [
      '@media (max-width:640px){',
      'header > .max-w-7xl{display:grid!important;grid-template-columns:auto 1fr!important;',
      'grid-template-rows:auto auto!important;gap:6px 8px!important;align-items:center!important}',
      '#dsContactWrap{grid-column:1!important;grid-row:1!important;justify-self:start!important;margin:0!important;width:auto!important}',
      '#dsIconRow{grid-column:1!important;grid-row:2!important;justify-self:start!important;margin:0!important;width:auto!important}',
      'header > .max-w-7xl > div:not(#dsIconRow):not(#dsContactWrap){grid-column:2!important;grid-row:1/span 2!important;',
      'justify-self:stretch!important;min-width:0!important}',
      'header > .max-w-7xl > div:last-child{grid-column:1/-1!important;grid-row:3!important}',
      '}'
    ].join('');
    document.head.appendChild(st);
    row.setAttribute('data-mock952', '1');
    return true;
  }

  if (!once()) {
    [300, 900, 1800, 3000, 5000].forEach(function (t) { setTimeout(once, t); });
  }
})();
