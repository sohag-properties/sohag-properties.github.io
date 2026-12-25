/* 528: كارت الألوان — شيت مثبّت تحت أيقونة الألوان، جوّه الشاشة على أي عرض، وبيشتغل فعلاً */
(function () {
  'use strict';
  function init() {
    try {
      var btn = document.querySelector('header button[onclick="toggleThemePaletteDropdown()"]');
      var panel = document.getElementById('themePaletteDropdown');
      if (!btn || !panel) return false;
      if (panel.dataset.ds528) return true;
      panel.dataset.ds528 = '1';

      /* X للإغلاق */
      if (!panel.querySelector('.ds528-x')) {
        var x = document.createElement('button');
        x.type = 'button';
        x.className = 'ds528-x';
        x.setAttribute('aria-label', 'إغلاق');
        x.innerHTML = '&times;';
        x.onclick = function (e) { e.stopPropagation(); close(); };
        panel.insertBefore(x, panel.firstChild);
      }

      function place() {
        panel.style.setProperty('position', 'fixed', 'important');
        panel.style.setProperty('inset', 'auto', 'important');
        panel.style.setProperty('margin', '0', 'important');
        panel.style.setProperty('width', Math.min(300, window.innerWidth - 24) + 'px', 'important');
        panel.style.setProperty('max-height', 'none', 'important');
        panel.style.setProperty('overflow-y', 'auto', 'important');
        panel.style.setProperty('z-index', '99999', 'important');
        var b = btn.getBoundingClientRect();
        var w = Math.min(300, window.innerWidth - 24);
        var left = b.left + b.width / 2 - w / 2;
        left = Math.max(12, Math.min(left, window.innerWidth - w - 12));
        var top = b.bottom + 8;
        panel.style.setProperty('left', left + 'px', 'important');
        panel.style.setProperty('right', 'auto', 'important');
        panel.style.setProperty('top', top + 'px', 'important');
        panel.style.setProperty('bottom', 'auto', 'important');
      }

      function open() {
        place();
        panel.classList.remove('hidden');
        panel.style.setProperty('display', 'block', 'important');
        document.documentElement.classList.add('ds528-open');
      }
      function close() {
        panel.classList.add('hidden');
        panel.style.setProperty('display', 'none', 'important');
        document.documentElement.classList.remove('ds528-open');
      }
      window.ds528Close = close;

      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (panel.classList.contains('hidden') || panel.style.display === 'none') { open(); } else { close(); }
      }, true);

      document.addEventListener('click', function (e) {
        if (!document.documentElement.classList.contains('ds528-open')) return;
        if (panel.contains(e.target) || btn.contains(e.target)) return;
        close();
      }, true);
      window.addEventListener('resize', function () {
        if (document.documentElement.classList.contains('ds528-open')) place();
      });
      window.addEventListener('scroll', function () {
        if (document.documentElement.classList.contains('ds528-open')) place();
      }, true);
      return true;
    } catch (e) { return false; }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  setTimeout(init, 1200); setTimeout(init, 3000);
})();
