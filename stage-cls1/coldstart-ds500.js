/* 501: فتح بارد = الرئيسية دايماً · الرجوع من الخلفية = نفس الصفحة · البروفايل بس لما المستخدم يطلبه */
(function () {
  'use strict';
  var KEY = 'sohag_boot_home';
  function norm(t) { return String(t || '').replace(/[أإآ]/g, 'ا').replace(/[\u064B-\u0652]/g, '').trim(); }
  function home() {
    try { if (typeof switchTab === 'function') switchTab('latest'); } catch (e) {}
    try { window.scrollTo(0, 0); } catch (e) {}
    /* أي مودال حساب/بروفايل اتفتح لوحده على الفتح البارد يتقفل */
    ['cloudLoginModal', 'adminLoginModal'].forEach(function (id) {
      var e = document.getElementById(id);
      if (e && !e.classList.contains('hidden')) e.classList.add('hidden');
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
    if (cold._bound) return;
    cold._bound = true;
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t) return;
      var txt = norm(t.textContent);
      if (t.id === 'oldApkLater' || txt === norm('لاحقًا') || txt === norm('لاحقاً')) setTimeout(home, 250);
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', cold); else cold();
  window.addEventListener('load', cold);
})();
