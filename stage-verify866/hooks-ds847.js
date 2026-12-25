/* 847 — ضامن الهوكس: أي عنصر أساسي لازم يكون عليه data-test، مهما كان السكربت اللي بناه.
   idempotent وبيتنادى مع كل تغيير في الصفحة، فمستحيل يضيع مع بناء جديد. */
(function () {
  'use strict';
  var MAP = [
    ['#dsLoginBtn', 'login'],
    ['#dsLogoutBtn', 'logout'],
    ['#dsAuthModal', 'auth-modal'],
    ['#dsAuthMobile', 'mobile'],
    ['#dsAuthPass', 'password'],
    ['#dsAuthGo', 'submit'],
    ['#dsSignupBtn', 'signup'],
    ['#dsSubLoginLink', 'sub-login']
  ];
  var MANY = [['.hb-grid', 'sec-results'], ['.section-managed-el', null]];
  function apply() {
    /* حاويات نتائج الأقسام بتترسم بالكود — بنهوكها كلها (idempotent) */
    try {
      /* 873: الهوك على الحاوية الظاهرة بس — الحاويات المخفية (٠×٠) ما تتوسمش،
         عشان القياس يبقى على اللي المستخدم شايفه مش على غلاف فاضي. */
      [].slice.call(document.querySelectorAll('.hb-grid')).forEach(function (g) {
        var vis = g.getBoundingClientRect().width > 0 && g.getBoundingClientRect().height > 0;
        if (vis) {
          if (g.getAttribute('data-test') !== 'sec-results') g.setAttribute('data-test', 'sec-results');
        } else if (g.getAttribute('data-test') === 'sec-results') {
          g.removeAttribute('data-test');
        }
      });
    } catch (e) { }
    for (var i = 0; i < MAP.length; i++) {
      var el = document.querySelector(MAP[i][0]);
      if (el && el.getAttribute('data-test') !== MAP[i][1]) {
        try { el.setAttribute('data-test', MAP[i][1]); } catch (e) { }
      }
    }
  }
  apply();
  try {
    var pend = false;
    new MutationObserver(function () {
      if (pend) return;
      pend = true;
      setTimeout(function () { pend = false; apply(); }, 200);
    }).observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) { }
  var n = 0;
  var iv = setInterval(function () { apply(); if (++n >= 40) clearInterval(iv); }, 750);
  window.__hooksOk = function () {
    var ok = 0;
    for (var i = 0; i < MAP.length; i++) { if (document.querySelector(MAP[i][0])) ok++; }
    return ok;
  };
})();
