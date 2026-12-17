/* ٦٦٧: زرار «لوكيشن القطعة» على كل إعلان — بيفتح أداة «موقع القطعة» الموجودة في القسم الذهبي، من غير أي تعديل في كوده */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function isSub() {
    try { return !!(sessionStorage.getItem('prem_tok') || localStorage.getItem('prem_tok')); } catch (e) { return false; }
  }
  function plotOf(p) {
    if (!p) return null;
    var cands = [p.plotNo, p.plot, p.secretNumber, p.unitNo,
      p.apartmentUnitDetails && p.apartmentUnitDetails.buildingOrPlot,
      p.smallInvestorDetails && p.smallInvestorDetails.buildingOrPlot];
    for (var i = 0; i < cands.length; i++) { var v = String(cands[i] == null ? '' : cands[i]).trim(); if (v) return v; }
    return null;
  }
  function zoneOf(p) {
    if (!p) return '';
    var z = String(p.zone || p.area || p.location || '').trim();
    var m = z.match(/مجاور[ةه]\s*\d+/);
    return m ? m[0].replace('مجاوره', 'مجاورة') : z;
  }
  function modal(title, body, btnText, btnFn) {
    var old = document.getElementById('plotLocModal'); if (old) old.remove();
    var d = document.createElement('div');
    d.id = 'plotLocModal';
    d.dir = 'rtl';
    d.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:rgba(3,8,16,.86);display:flex;align-items:center;justify-content:center;padding:18px;font-family:Cairo,sans-serif';
    d.innerHTML = '<div style="width:100%;max-width:360px;background:#0b1626;border:1px solid #c9a24a66;border-radius:18px;padding:16px;color:#e2e8f0;text-align:center">'
      + '<div style="font-size:15px;font-weight:900;color:#E6C36A;margin-bottom:8px">' + esc(title) + '</div>'
      + '<div style="font-size:12.5px;line-height:1.9;color:#cbd5e1">' + esc(body) + '</div>'
      + '<div style="display:flex;gap:8px;margin-top:14px">'
      + '<button type="button" id="plOk" style="flex:1;min-height:44px;border:0;border-radius:12px;background:#e8c658;color:#0b1626;font:900 12.5px Cairo,sans-serif;cursor:pointer">' + esc(btnText || 'تمام') + '</button>'
      + '<button type="button" id="plClose" style="flex:1;min-height:44px;border:1px solid #334155;border-radius:12px;background:#16273f;color:#cbd5e1;font:900 12.5px Cairo,sans-serif;cursor:pointer">إغلاق</button>'
      + '</div></div>';
    document.body.appendChild(d);
    d.querySelector('#plClose').onclick = function () { d.remove(); };
    d.querySelector('#plOk').onclick = function () { if (btnFn) { d.remove(); btnFn(); } else d.remove(); };
    d.onclick = function (e) { if (e.target === d) d.remove(); };
  }
  window.showPlotLocation = function (id) {
    var p = null;
    try { p = (properties || []).filter(function (x) { return String(x.id) === String(id); })[0] || null; } catch (e) {}
    var num = plotOf(p), zn = zoneOf(p);
    if (!isSub()) {
      modal('لوكيشن القطعة', 'لوكيشن القطعة لمشتركي القسم الذهبي فقط. اشترك في الخدمات الذهبية وشوف مكان القطعة على خريطة المدينة.', 'اشترك في القسم الذهبي', function () {
        try { if (window.premOpen) window.premOpen(); } catch (e) {}
      });
      return;
    }
    if (!num) {
      modal('لوكيشن القطعة', 'لوكيشن القطعة لسه مش متحدد — هيتم إضافته قريبًا.', 'تمام');
      return;
    }
    try {
      if (window.premOpen) window.premOpen();
      setTimeout(function () {
        try { if (window.premMap) window.premMap(); } catch (e) {}
        setTimeout(function () {
          try { if (window.premFindInZone) window.premFindInZone(zn, num); } catch (e) {}
        }, 600);
      }, 500);
    } catch (e) {}
  };
  /* نحقن الزرار في كل كارت إعلان */
  function inject() {
    try {
      if (typeof window.createPropertyCardHTML !== 'function' || window.__plotBtnHooked) return;
      var orig = window.createPropertyCardHTML;
      window.createPropertyCardHTML = function (item) {
        var h = orig.apply(this, arguments);
        try {
          var pid = item && item.id;
          if (pid && h.indexOf('data-plotbtn') === -1) {
            var btn = '<button type="button" data-plotbtn="1" onclick="event.stopPropagation();showPlotLocation(\'' + String(pid).replace(/'/g, '') + '\')" style="margin-top:6px;width:100%;display:flex;align-items:center;justify-content:center;gap:6px;min-height:36px;border-radius:10px;border:1px solid #c9a24a66;background:#0b1626;color:#E6C36A;font:900 11.5px Cairo,sans-serif;cursor:pointer"><i class="fa-solid fa-location-dot"></i> لوكيشن القطعة</button>';
            var i = h.lastIndexOf('</article>');
            if (i > -1) h = h.slice(0, i) + btn + h.slice(i); else h += btn;
          }
        } catch (e) {}
        return h;
      };
      window.__plotBtnHooked = true;
    } catch (e) {}
  }
  /* نحقن الزرار في الكروت المرسومة فعلاً (الرسم بيحصل قبل السكربت ده) */
  function injectDom() {
    try {
      var arts = document.querySelectorAll('#propertiesGrid article[data-pid]');
      for (var i = 0; i < arts.length; i++) {
        var a = arts[i];
        if (a.querySelector('button[data-plotbtn]')) continue;
        var pid = a.getAttribute('data-pid');
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-plotbtn', '1');
        btn.style.cssText = 'margin-top:6px;width:100%;display:flex;align-items:center;justify-content:center;gap:6px;min-height:36px;border-radius:10px;border:1px solid #c9a24a66;background:#0b1626;color:#E6C36A;font:900 11.5px Cairo,sans-serif;cursor:pointer';
        btn.innerHTML = '<i class="fa-solid fa-location-dot"></i> لوكيشن القطعة';
        btn.onclick = function (e) { e.stopPropagation(); window.showPlotLocation(this.getAttribute('data-pid')); };
        btn.setAttribute('data-pid', pid);
        a.appendChild(btn);
      }
    } catch (e) {}
  }
  function all() { inject(); injectDom(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
  [400, 900, 1800, 3000, 5000, 8000].forEach(function (t) { setTimeout(all, t); });
  try {
    var grid = document.getElementById('propertiesGrid');
    if (grid && window.MutationObserver) new MutationObserver(function () { injectDom(); }).observe(grid, { childList: true, subtree: true });
  } catch (e) {}
})();
