/* 884 — تقليل ارتفاع الهيدر على الموبايل (كان ٤٧٧px على ٣٦٠).
   الشعار والاسم والتعريفي وأزرار الدخول بياخدوا ١٧٤px لوحدهم. */
(function () {
  if (window.innerWidth > 480) return;   /* 1082: الهيدر على الديسكتوب زي اللايف — السكربتات دي للموبايل بس */
  'use strict';
  if (window.__hdr884) return; window.__hdr884 = 1;
  function css() {
    if (document.getElementById('hdr884')) return;
    var s = document.createElement('style');
    s.id = 'hdr884';
    s.textContent = ''
      + '@media (max-width:480px){'
      + 'header .max-w-7xl > div:first-child{gap:6px !important;align-items:flex-start !important}'
      + 'header #hdrLogoImg{width:32px !important;height:32px !important}'
      + 'header .max-w-7xl > div:first-child > button{width:34px !important;height:34px !important}'
      + 'header h1{font-size:15px !important;line-height:1.2 !important}'
      + 'header .max-w-7xl > div:first-child p{font-size:9.5px !important;line-height:1.25 !important;'
      + 'display:-webkit-box !important;-webkit-line-clamp:2 !important;-webkit-box-orient:vertical !important;overflow:hidden !important}'
      + '#dsAuthStrip button{height:30px !important;min-height:30px !important;padding:0 10px !important;font-size:12px !important}'
      + '#dsIconRow button,#dsIconRow a{width:36px !important;height:36px !important}'
      + '#hdrGrid{grid-template-columns:112px minmax(0,1fr) !important;row-gap:8px !important;column-gap:8px !important}'
      /* الموكاب على الموبايل: pill + أيقونات شمال · لوجو + رقم يمين · الدخول تحته.
         أزرار الأقسام والذهبي موجودة في القائمة السفلية، فمش محتاجينها في الهيدر. */
      + '#hdrRight > div.flex.flex-wrap.items-center.gap-1\.5,#hdrRight #dsGoldRow{display:none !important}'
      + 'header .max-w-7xl > div:first-child p{display:none !important}'
      + '#hdrDlBtn{padding:7px 8px !important;font-size:11px !important;gap:4px !important;max-width:112px !important}'
      + '#hdrRight,#hdrLeft{min-width:0 !important;overflow:hidden !important}'
      + '#hdrRight > *,#hdrLeft > *{min-width:0 !important;max-width:100% !important}'
      + '#hdrRight h1,#hdrRight p{white-space:normal !important;overflow-wrap:anywhere !important;max-width:100% !important}'
      + '}'
      + '@media (min-width:481px){'
      + '#hdrRight,#hdrLeft{min-width:0 !important}'
      + '#hdrRight > *,#hdrLeft > *{min-width:0 !important;max-width:100% !important}'
      + '#hdrRight h1,#hdrRight p{max-width:100% !important}'
      + '}';
    document.head.appendChild(s);
  }
  css();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', css);
})();
