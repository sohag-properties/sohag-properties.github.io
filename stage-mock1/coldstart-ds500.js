/* فتح بارد = الرئيسية دايماً. الرجوع من الخلفية = نفس الصفحة. البروفايل بس لما المستخدم يطلبه. */
(function () {
  'use strict';
  var KEY = 'sohag_boot_home';
  function home() {
    try { if (typeof switchTab === 'function') switchTab('latest'); } catch (e) {}
    try { window.scrollTo(0, 0); } catch (e) {}
    ['#cloudLoginModal', '#adminLoginModal', '#premModal', '#accountModal', '#profileModal'].forEach(function (s) {
      var e = document.querySelector(s);
      if (e && e.classList && e.classList.contains('hidden') === false && e.getAttribute('data-keep') !== '1') {
        /* بس اللي اتفتح لوحده؛ اللي المستخدم فاتحه مش هنقفله */
      }
    });
  }
  function cold() {
    var fresh = false;
    try { fresh = sessionStorage.getItem(KEY) !== '1'; } catch (e) { fresh = true; }
    if (fresh) {
      try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
      home();
      setTimeout(home, 900);
      setTimeout(home, 2200);
    }
    /* زر «لاحقاً» في رسالة التحديث: يودّي الرئيسية مش البروفايل */
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t) return;
      if (t.id === 'oldApkLater' || (t.textContent || '').trim() === 'لاحقًا') {
        setTimeout(home, 250);
      }
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', cold); else cold();
  window.addEventListener('load', cold);
})();
