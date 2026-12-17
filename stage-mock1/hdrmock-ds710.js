/* ٧١٠: موكاب المالك للهيدر — عمود شمال: «حمل التطبيق» فوق لوحده وتحته صف الأيقونات؛
   عمود يمين: اللوجو والاسم، وتحته الرقم + واتساب + «رجوع». الترتيب بس — مفيش تغيير في الوظائف. */
(function () {
  'use strict';
  if (window.__dsHdr710) return; window.__dsHdr710 = 1;
  function css() {
    if (document.getElementById('ds710css')) return;
    var st = document.createElement('style'); st.id = 'ds710css';
    st.textContent = [
      '@media(min-width:1px){',
      'html body header > .max-w-7xl{display:grid!important;grid-template-columns:1fr auto!important;',
      'grid-template-areas:"brand pill" "contact icons"!important;align-items:center!important;gap:8px 10px!important;padding-top:8px!important;padding-bottom:8px!important}',
      'html body header > .max-w-7xl > *:first-child{grid-area:brand!important;min-width:0!important}',
      'html body #headerDlBtn{grid-area:pill!important;justify-self:start!important;align-self:start!important;position:static!important}',
      'html body #dsContactWrap{grid-area:contact!important;position:static!important;justify-self:start!important;width:auto!important;display:flex!important;align-items:center!important;gap:8px!important;margin-top:2px!important}',
      'html body #dsIconRow{grid-area:icons!important;justify-self:end!important;align-self:center!important;margin:0!important;display:flex!important;align-items:center!important;gap:10px!important}',
      /* على الموبايل: الرقم وواتساب و«رجوع» في صف لوحدهم، وصف الأيقونات تحته — عشان العنوان مايتزنقش */
      '@media(max-width:767px){',
      'html body header > .max-w-7xl{grid-template-columns:1fr auto!important;grid-template-areas:"brand pill" "contact contact" "icons icons"!important}',
      'html body #dsContactWrap{justify-self:center!important}',
      'html body #dsIconRow{justify-self:center!important;margin-top:2px!important}',
      '}',
      '}',
      /* زر «رجوع» مكتوب عليه الكلمة */
      '#ds710back{display:inline-flex!important;align-items:center!important;gap:6px!important;background:#12233d!important;color:#facc15!important;',
      'border:1px solid #c9a24a66!important;border-radius:999px!important;padding:6px 12px!important;font:900 12.5px Cairo,sans-serif!important;cursor:pointer!important;white-space:nowrap!important}',
      '#ds710back i{font-size:12px!important;color:#facc15!important}',
      '@media(max-width:420px){#ds710back{padding:5px 9px!important;font-size:11.5px!important;gap:4px!important}}'
    ].join('');
    document.head.appendChild(st);
  }
  function backBtn() {
    var wrap = document.getElementById('dsContactWrap');
    if (!wrap || document.getElementById('ds710back')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'ds710back'; b.setAttribute('aria-label', 'رجوع');
    b.innerHTML = '<i class="fa-solid fa-arrow-right"></i><span>رجوع</span>';
    b.onclick = function (e) {
      e.preventDefault(); e.stopPropagation();
      try {
        var db = document.getElementById('dsBack');
        if (db) { db.click(); return; }
      } catch (er) {}
      try { history.back(); } catch (er) {}
    };
    wrap.insertBefore(b, wrap.firstChild);
  }
  function go() {
    var hdr = document.querySelector('header > .max-w-7xl'); if (!hdr) return;
    var dl = document.getElementById('headerDlBtn');
    var wrap = document.getElementById('dsContactWrap');
    var row = document.getElementById('dsIconRow');
    if (!dl || !wrap || !row) return;
    css();
    if (dl.parentElement !== hdr) hdr.appendChild(dl);
    backBtn();
    /* عرض الـpill: 250 على الديسكتوب، 140 على الموبايل */
    dl.style.setProperty('width', window.innerWidth >= 768 ? '250px' : '140px', 'important');
    dl.style.setProperty('height', '48px', 'important');
    dl.style.setProperty('justify-content', 'center', 'important');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  [400, 1200, 2500, 5000, 9000].forEach(function (t) { setTimeout(go, t); });
  window.addEventListener('resize', function () { go(); });
})();
