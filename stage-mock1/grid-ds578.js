/* 542: تنظيف شبكة الأقسام — شيل خريطة المدينة والأخبار والمدن (موجودين في الشريط السفلي/صفحة الدخول)، وفيديوهات تهمك آخر واحدة */
(function () {
  'use strict';
  /* 578: القايمة دي هي صاحبة قرار الإخفاء — applySections بيقراها ومش بيمسح الإخفاء بعد أي تعديل إداري */
  var HIDE = ['tab-citymap', 'tab-news', 'tab-gate'];
  window.__dsHiddenTabs = HIDE.slice();
  function go() {
    try {
      (window.__dsHiddenTabs || HIDE).forEach(function (id) {
        var e = document.getElementById(id);
        if (e) e.style.setProperty('display', 'none', 'important');
      });
      var vids = document.getElementById('tab-videos');
      if (vids && vids.parentElement) {
        var host = vids.parentElement;
        var last = host.querySelector('#tab-chats') || host.lastElementChild;
        if (last && last !== vids && vids.nextElementSibling !== last) host.appendChild(vids);
      }
      /* حالة فراغ لقسم الأخبار */
      var sec = document.getElementById('newsSection');
      if (sec) {
        var list = sec.querySelector('#newsList, .news-list, #newsGrid') || sec;
        var empty = sec.querySelector('.ds-news-empty');
        /* ٧٠٥: كروت الأخبار الحقيقية مش عليها data-news-id ولا .news-card، فالعدّ القديم كان دايمًا صفر
           وبيرسم «لا توجد أخبار» تحت الـ٨ أخبار. بنعدّ أطفال الجريد الحقيقيين. */
        var realCount = 0;
        try {
          var gridEl = document.getElementById('newsGrid');
          if (gridEl) realCount = [].slice.call(gridEl.children).filter(function (c) {
            return !c.classList.contains('ds-news-empty') && c.id !== 'newsLoading';
          }).length;
        } catch (e) { realCount = 0; }
        if (empty && realCount > 0) { empty.remove(); empty = null; }
        if (!empty && realCount === 0 && !document.getElementById('newsLoading')) {
          var d = document.createElement('div');
          d.className = 'ds-news-empty';
          d.style.cssText = 'padding:28px 16px;text-align:center;color:#94a3b8;font-weight:800;font-size:13px';
          d.innerHTML = '<i class="fa-solid fa-newspaper" style="font-size:22px;color:#D4AF37;display:block;margin-bottom:8px"></i>لا توجد أخبار';
          list.appendChild(d);
        }
      }
      return true;
    } catch (e) { return false; }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  [600, 1800, 3500, 6000].forEach(function (t) { setTimeout(go, t); });
})();
