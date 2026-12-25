/* 720: الهيدر النهائي من أول فريم — مفيش حقن على تايمرات.
   بيتنفّذ مرة واحدة جوّه البادي بعد </header> مباشرة: بيبني البلاطات التلاتة وصف الأيقونات
   قبل أول رسم، فالزائر ميشوفش نص هيدر ولا شريط شرايط طالع برّه الشاشة. */
(function () {
  'use strict';
  function build() {
    try {
      var h = document.querySelector('header .flex.flex-wrap.items-center.gap-1\\.5');
      if (!h) return;
      var trio = document.getElementById('hdrTrio');
      if (!trio) {
        trio = document.createElement('div');
        trio.id = 'hdrTrio';
        trio.style.cssText = 'display:flex;align-items:stretch;gap:8px;width:100%;box-sizing:border-box';
        h.insertBefore(trio, h.firstChild);
      }
      var co = document.getElementById('coBtn');
      if (!co) {
        co = document.createElement('button');
        co.id = 'coBtn'; co.type = 'button';
        co.onclick = function () { if (typeof window.coOpen === 'function') window.coOpen(); };
        co.style.cssText = 'background:#1d3354;color:#e6c36a;border:1px solid #c9a24a99;font-weight:900;font-size:12px;border-radius:12px;padding:8px 12px;cursor:pointer';
        co.textContent = 'الشركات';
      }
      if (co.parentElement !== trio) trio.appendChild(co);
      var opp = document.getElementById('tab-opportunity');
      if (opp) {
        opp.className = 'opp-blink';
        opp.style.cssText = 'background:#dc2626;color:#fff;border:0;cursor:pointer';
        if (opp.parentElement !== trio) trio.appendChild(opp);
      }
      var inst = document.getElementById('instTopBtn');
      if (!inst) {
        inst = document.createElement('button');
        inst.id = 'instTopBtn'; inst.type = 'button';
        inst.onclick = function () { if (typeof window.instOpen === 'function') window.instOpen(); };
        inst.style.cssText = 'background:#1d3354;color:#e6c36a;border:1px solid #c9a24a99;font-weight:900;cursor:pointer';
        inst.textContent = 'وحدات سكنية بالتقسيط';
      }
      if (inst.parentElement !== trio) trio.appendChild(inst);
      var iconRow = document.getElementById('dsIconRow');
      var bell = document.querySelector('header button[onclick="openDemandAlertModal()"]');
      var pal = document.querySelector('header div.relative');
      var back = document.getElementById('dsBack');
      var fab = document.getElementById('nightDayFab');
      if (iconRow) {
        if (back) {
          if (back.parentElement !== iconRow) iconRow.insertBefore(back, iconRow.firstChild);
          back.style.setProperty('display', (window.__inSection ? 'inline-flex' : 'none'), 'important');
          back.style.setProperty('width', '44px', 'important');
          back.style.setProperty('height', '44px', 'important');
          back.style.setProperty('position', 'static', 'important');
        }
        if (bell && bell.parentElement !== iconRow) iconRow.appendChild(bell);
        if (pal && pal.parentElement !== iconRow) iconRow.appendChild(pal);
        if (fab && fab.parentElement !== iconRow) iconRow.appendChild(fab);
      }
      window.__hdr720 = 1;
    } catch (e) {}
  }
  build();
  document.addEventListener('DOMContentLoaded', build);
  window.addEventListener('load', build);
})();
