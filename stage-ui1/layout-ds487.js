/* ترتيب الشريط العلوي (staging): أضف عقارك كبير، بريميوم/نبّهني/الألوان متساويين، الشركات في شريط التبويبات، حاسبة الميزانية مخفية. */
(function () {
  'use strict';
  function txt(el) { return (el.textContent || '').replace(/\s+/g, ' ').trim(); }
  function find(kids, re) { return kids.filter(function (c) { return re.test(txt(c)); })[0]; }
  var BTN = 'display:flex;align-items:center;justify-content:center;gap:6px;width:100%;box-sizing:border-box;height:44px;border-radius:12px;font-size:13px;font-weight:900;cursor:pointer;white-space:nowrap;padding:0 6px;margin:0';
  function run() {
    var hdr = document.querySelector('header .flex.flex-wrap.items-center.gap-1\\.5'); if (!hdr || hdr.getAttribute('data-lay')) return !!(hdr && hdr.getAttribute('data-lay'));
    var kids = Array.prototype.slice.call(hdr.children);
    var ent = find(kids, /أضف عقارك/), prem = find(kids, /بريميوم/), comp = find(kids, /الشركات/), alertB = find(kids, /نبّهني/), pal = kids.filter(function (c) { return c.querySelector && c.querySelector('#themePaletteDropdown'); })[0];
    if (!ent || !prem || !comp || !alertB || !pal) return false;
    hdr.setAttribute('data-lay', '1'); hdr.style.cssText += ';width:100%;flex-direction:column;align-items:stretch;gap:8px';
    var wrap = document.createElement('div'); wrap.style.cssText = 'width:100%;display:flex;flex-direction:column;gap:8px'; wrap.id = 'hdrMain';
    ent.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:8px;width:100%;box-sizing:border-box;height:54px;border-radius:14px;font-size:17px;font-weight:900;cursor:pointer;margin:0;background:linear-gradient(90deg,#c9a24a,#f0d27a);color:#0b1626;box-shadow:0 4px 14px #0006';
    var row = document.createElement('div'); row.style.cssText = 'display:grid;grid-template-columns:1fr 1fr 46px 46px;gap:8px;width:100%';
    var STY = BTN + ';background:#1d3354;color:#e6c36a;border:1px solid #c9a24a99';
    prem.style.cssText = BTN + ';background:linear-gradient(90deg,#c9a24a,#e6c36a);color:#0b1626;border:0'; prem.className = '';
    alertB.style.cssText = STY + ';padding:0'; alertB.className = ''; alertB.title = 'نبّهني'; Array.prototype.forEach.call(alertB.querySelectorAll('span'), function (x) { x.style.display = 'none'; });
    var pb = pal.querySelector('button'); pb.style.cssText = STY; pb.className = ''; pb.style.padding = '0'; pb.title = 'الألوان'; Array.prototype.forEach.call(pb.querySelectorAll('span'), function (x) { x.style.display = 'none'; });
    pal.style.cssText = 'position:relative;width:100%';
    var opp = document.getElementById('tab-opportunity');
    row.appendChild(prem); if (opp) { opp.className = 'opp-blink'; opp.style.cssText = BTN + ';background:#dc2626;color:#fff;border:0'; row.appendChild(opp); } row.appendChild(alertB); row.appendChild(pal);
    wrap.appendChild(ent); wrap.appendChild(row); hdr.insertBefore(wrap, hdr.firstChild);
    // الشركات تروح شريط التبويبات مكان فرصة
    var tabs = document.getElementById('tab-latest'); tabs = tabs && tabs.parentNode;
    if (tabs) {
      comp.style.cssText = 'background:linear-gradient(90deg,#c9a24a,#e6c36a);color:#0b1626;font-weight:900;border:0;border-radius:12px;padding:6px 12px;font-size:13px;cursor:pointer;white-space:nowrap;flex:none;margin:0';
      comp.className = ''; comp.innerHTML = '<i class="fa-solid fa-building" style="margin-inline-end:6px"></i>الشركات · قريباً';
      tabs.insertBefore(comp, tabs.firstChild);
    }
    var calc = document.getElementById('tab-calculator'); if (calc) calc.style.display = 'none';
    return true;
  }
  var n = 0, t = setInterval(function () { if (run() || ++n > 60) clearInterval(t); }, 250);
})();

/* v3: بديل موحّد لأي صورة مكسورة في أي مكان في التطبيق — بلوك «الصور قريباً» بدون تكرار المحاولة */
(function () {
  'use strict';
  window.coImgFall = window.coImgFall || function (el) {
    /* ١٢٠٥ (١٠:٤٨م): صورة من غير src مش «باينة» — دي لسه مجاتش. ممنوع نستبدلها بـ«الصور قريباً»
       وإلا الكارت بيفضل من غير صورة للأبد حتى بعد ما الصور توصل. */
    if (!el) return;
    var _s = el.getAttribute ? (el.getAttribute('src') || '') : '';
    if (!String(_s).trim()) { try { el.style.visibility = 'hidden'; } catch (e) {} return; }
    if (el.__fb) return; el.__fb = 1; try { el.onerror = null; } catch (e) {}
    var d = document.createElement('div');
    d.style.cssText = 'margin:8px;padding:26px 10px;text-align:center;background:#0f1f35;border:1px dashed #c9a24a66;border-radius:12px;color:#cbd5e1;font-weight:800;font-size:13px';
    d.textContent = ' الصور قريباً';
    if (el.parentNode) el.parentNode.replaceChild(d, el);
  };
  document.addEventListener('error', function (e) { var t = e.target; if (t && t.tagName === 'IMG') window.coImgFall(t); }, true);
})();
