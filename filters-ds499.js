/* فلاتر البحث كصفوف منسدلة بأيقونة (accordion) — ستيدج 499.
   الأصل (select) بيفضل في الصفحة ومخفي، وبنغيّر قيمته ونطلق change عشان نفس الدالة تشتغل. */
(function () {
  'use strict';
  var MAP = [
    { id: 'filterSubcat', icon: 'fa-tags' },
    { id: 'filterStatus', icon: 'fa-circle-check' },
    { id: 'sortSelect', icon: 'fa-arrow-down-wide-short' }
  ];
  function build() {
    MAP.forEach(function (cfg) {
      var sel = document.getElementById(cfg.id);
      if (!sel || sel.getAttribute('data-dsacc') === '1') return;
      sel.setAttribute('data-dsacc', '1');
      var wrap = document.createElement('div');
      wrap.className = 'ds-acc';
      var head = document.createElement('button');
      head.type = 'button';
      head.className = 'ds-acc-head';
      var ico = document.createElement('i');
      ico.className = 'fa-solid ' + cfg.icon;
      var label = document.createElement('span');
      label.className = 'ds-acc-label';
      var chev = document.createElement('i');
      chev.className = 'fa-solid fa-chevron-down ds-acc-chev';
      head.appendChild(ico); head.appendChild(label); head.appendChild(chev);
      var panel = document.createElement('div');
      panel.className = 'ds-acc-panel';
      wrap.appendChild(head); wrap.appendChild(panel);
      sel.parentNode.insertBefore(wrap, sel);
      sel.style.display = 'none';
      function syncLabel() {
        var o = sel.options[sel.selectedIndex];
        label.textContent = o ? o.textContent : '';
      }
      function closeAll() {
        var open = document.querySelectorAll('.ds-acc.open');
        for (var i = 0; i < open.length; i++) open[i].classList.remove('open');
      }
      function render() {
        panel.innerHTML = '';
        for (var i = 0; i < sel.options.length; i++) {
          (function (o) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'ds-acc-opt' + (o.selected ? ' on' : '');
            b.textContent = o.textContent;
            b.onclick = function () {
              sel.value = o.value;
              try { sel.dispatchEvent(new Event('change', { bubbles: true })); }
              catch (e) { if (typeof sel.onchange === 'function') sel.onchange(); }
              syncLabel(); closeAll();
            };
            panel.appendChild(b);
          })(sel.options[i]);
        }
      }
      head.onclick = function () {
        var wasOpen = wrap.classList.contains('open');
        closeAll();
        if (!wasOpen) { render(); wrap.classList.add('open'); }
      };
      sel.addEventListener('change', syncLabel);
      syncLabel();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  window.addEventListener('load', build);
  setTimeout(build, 1200);
  setTimeout(build, 3000);
})();
