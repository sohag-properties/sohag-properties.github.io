/* ٧١٣: (١) زر «رجوع» فوق المحتوى عشان الضغط يوصل له. (٢) الوضع النهاري نهاري فعلاً ويتحفظ. */
(function () {
  'use strict';
  if (window.__ds713) return; window.__ds713 = 1;
  function css() {
    if (document.getElementById('ds713css')) return;
    var st = document.createElement('style'); st.id = 'ds713css';
    st.textContent = [
      'header{position:relative!important;z-index:9000!important}',
      '#ds710back{position:relative!important;z-index:9002!important}',
      '#dsContactWrap{position:relative!important;z-index:9002!important}',
      'header .max-w-7xl{position:relative!important;z-index:9001!important}'
    ].join('');
    document.head.appendChild(st);
  }
  function setTheme(t) {
    try {
      document.body.classList.remove('theme-light', 'theme-emerald', 'theme-sapphire', 'theme-burgundy', 'theme-royal', 'theme-black', 'theme-charcoal');
      if (t === 'light') { document.body.classList.add('theme-light'); document.documentElement.setAttribute('data-theme', 'light'); }
      else { document.documentElement.setAttribute('data-theme', t); }
      localStorage.setItem('abuelhamd_app_theme', t);
    } catch (e) {}
  }
  function wrapToggle() {
    if (typeof window.toggleDarkMode !== 'function' || window.toggleDarkMode.__ds713) return;
    var orig = window.toggleDarkMode;
    var w = function () {
      var r = orig.apply(this, arguments);
      try {
        var dark = document.body.classList.contains('dark-mode');
        setTheme(dark ? 'dark' : 'light');
      } catch (e) {}
      return r;
    };
    w.__ds713 = 1; window.toggleDarkMode = w;
  }
  function go() { css(); wrapToggle(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  [400, 1200, 2500, 5000, 9000].forEach(function (t) { setTimeout(go, t); });
})();
