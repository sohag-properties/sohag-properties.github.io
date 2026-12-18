/* 517: تقليل الزحمة فوق أول إعلان + حالة فراغ للأقسام + شارة النسخة تحت الشريط */
(function () {
  'use strict';
  function moveBelowProps(el) {
    try {
      var props = document.getElementById('propertiesSection');
      if (!el || !props || !props.parentElement) return;
      if (el === props || el.contains(props)) return;
      if (!(props.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING)) return;
      props.parentElement.insertBefore(el, props.nextSibling);
    } catch (e) {}
  }
  function declutter() {
    /* كارت الإحصائيات */
    var stats = null;
    var secs = document.querySelectorAll('main > section');
    for (var i = 0; i < secs.length; i++) {
      if ((secs[i].innerText || '').indexOf('إحصائيات العروض المتاحة') >= 0 && secs[i].id !== 'propertiesSection') { stats = secs[i]; break; }
    }
    if (stats) moveBelowProps(stats);
    /* ٦٧١: شريط الأخبار مايتنقلش تحت — المالك عايزه تحت الهيدر على طول في كل المقاسات */
    /* (كان هنا moveBelowProps على .ticker-sticky — اتشال بطلب المالك) */
  }
  function emptyStates() {
    try {
      var boxes = document.querySelectorAll('[id$="Grid"], [id$="List"]');
      for (var i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        if (!b || b.children.length > 0) continue;
        if (b.getBoundingClientRect().height === 0) continue;
        if (b.getAttribute('data-ds-empty') === '1') continue;
        b.setAttribute('data-ds-empty', '1');
        var d = document.createElement('div');
        d.className = 'ds-empty';
        d.innerHTML = '<i class="fa-solid fa-inbox"></i><div>لسه مفيش إعلانات في القسم ده.</div>' +
          '<button type="button">أضف إعلانك</button>';
        d.querySelector('button').onclick = function () { try { openClientSubmitModal(); } catch (e) {} };
        b.appendChild(d);
      }
    } catch (e) {}
  }
  function badge() {
    try {
      var all = document.querySelectorAll('body div, body span');
      for (var i = 0; i < all.length; i++) {
        var t = (all[i].textContent || '').trim();
        if (t.indexOf('نسخة تجريبية') === 0 && t.length < 30) {
          var r = all[i].getBoundingClientRect();
          if (r.height > 0 && r.height < 40) { all[i].style.setProperty('z-index', '30', 'important'); }
        }
      }
    } catch (e) {}
  }
  function boot() { declutter(); emptyStates(); badge(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.addEventListener('load', boot);
  setTimeout(boot, 1200); setTimeout(boot, 3000); setTimeout(boot, 6000);
})();
