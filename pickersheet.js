/* pickersheet.js — v7 (ستيدج)
   كومبوننت اختيار واحد للتطبيق كله: كارت بيطلع من تحت، الاختيارات جواه،
   علامة صح على المختار، وزر إغلاق. بيستبدل شكل <select> الأصلي من غير ما
   يغيّر أي منطق: نفس الـ select ونفس حدث change، بس الشكل من عندنا. */
(function () {
  if (window.__pmPicker) return;
  window.__pmPicker = 1;

  var CSS = '' +
    '.pksNative{position:absolute !important;left:-9999px !important;top:auto !important;width:1px !important;height:1px !important;opacity:0 !important;pointer-events:none !important;margin:0 !important;padding:0 !important;border:0 !important}' +
    '.pksBtn{width:100%;display:flex;align-items:center;justify-content:space-between;gap:6px;' +
    'padding:10px 10px;border-radius:12px;border:1px solid #2b3d59;background:#0e1a2b;color:#e6edf7;' +
    'font-size:12px;font-weight:800;text-align:right;cursor:pointer;font-family:inherit;line-height:1.5;' +
    'letter-spacing:-.2px;min-width:0}' +
    '.pksBtn .pksCar{color:#8fa3bd;font-size:10px;flex:0 0 auto}' +
    '.pksBtn .pksVal{flex:1 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.pksWrap{position:fixed;inset:0;z-index:2147483000;display:none;direction:rtl}' +
    '.pksWrap.on{display:block}' +
    '.pksBack{position:absolute;inset:0;background:rgba(3,8,16,.62);opacity:0;transition:opacity .18s ease}' +
    '.pksWrap.on .pksBack{opacity:1}' +
    '.pksCard{position:absolute;left:0;right:0;bottom:0;max-height:78vh;display:flex;flex-direction:column;' +
    'background:#0d1a2c;border-top-left-radius:20px;border-top-right-radius:20px;border-top:1px solid #2b3d59;' +
    'box-shadow:0 -18px 40px rgba(0,0,0,.5);transform:translateY(102%);transition:transform .24s cubic-bezier(.2,.8,.2,1)}' +
    '.pksWrap.on .pksCard{transform:translateY(0)}' +
    '.pksHead{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px 10px;' +
    'border-bottom:1px solid #1e2f47}' +
    '.pksTitle{font-size:14px;font-weight:900;color:#f2e3ac}' +
    '.pksX{width:30px;height:30px;border-radius:9px;border:1px solid #2b3d59;background:#132440;color:#e6edf7;' +
    'font-size:15px;font-weight:900;line-height:1;cursor:pointer;font-family:inherit}' +
    '.pksList{overflow:auto;padding:8px 10px 16px;-webkit-overflow-scrolling:touch}' +
    '.pksOpt{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;' +
    'padding:12px 12px;margin:4px 0;border-radius:12px;border:1px solid transparent;background:#12213a;' +
    'color:#dbe6f5;font-size:13.5px;font-weight:700;text-align:right;cursor:pointer;font-family:inherit}' +
    '.pksOpt.sel{border-color:#c9a24a;background:#1b2c48;color:#fff}' +
    '.pksOpt .pksTic{color:#4ade80;font-weight:900;font-size:15px;flex:0 0 auto;opacity:0}' +
    '.pksOpt.sel .pksTic{opacity:1}' +
    '@media (prefers-reduced-motion: reduce){.pksCard,.pksBack{transition:none}}';

  function injectCss() {
    if (document.getElementById('pksCss')) return;
    var st = document.createElement('style');
    st.id = 'pksCss';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  var wrap, card, list, titleEl, curSel = null, lastFocus = null;

  function build() {
    if (wrap) return;
    injectCss();
    wrap = document.createElement('div');
    wrap.className = 'pksWrap';
    wrap.innerHTML = '<div class="pksBack"></div>' +
      '<div class="pksCard" role="dialog" aria-modal="true">' +
      '<div class="pksHead"><div class="pksTitle"></div>' +
      '<button type="button" class="pksX" aria-label="إغلاق">✕</button></div>' +
      '<div class="pksList"></div></div>';
    document.body.appendChild(wrap);
    card = wrap.querySelector('.pksCard');
    list = wrap.querySelector('.pksList');
    titleEl = wrap.querySelector('.pksTitle');
    wrap.querySelector('.pksBack').addEventListener('click', close);
    wrap.querySelector('.pksX').addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  function close() {
    if (!wrap) return;
    wrap.classList.remove('on');
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) { } }
    curSel = null;
  }

  function labelOf(sel) {
    var o = sel.options[sel.selectedIndex];
    if (!o) return '';
    var t = (o.textContent || '').trim();
    if (!t || t === sel.value) return t;
    return t;
  }

  function open(sel, btn) {
    build();
    curSel = sel;
    lastFocus = btn;
    var cur = sel.value;
    titleEl.textContent = (btn.getAttribute('data-pks-title') || sel.getAttribute('data-pks-title') || 'اختار');
    var html = '';
    var groups = sel.querySelectorAll('optgroup');
    var items = [];
    if (groups.length) {
      groups.forEach(function (g) {
        items.push({ label: (g.label || '').trim(), head: 1 });
        [].forEach.call(g.querySelectorAll('option'), function (o) { items.push({ o: o }); });
      });
    } else {
      [].forEach.call(sel.options, function (o) { items.push({ o: o }); });
    }
    items.forEach(function (it) {
      if (it.head) { html += '<div style="padding:12px 8px 4px;font-size:11.5px;font-weight:900;color:#8fa3bd">' + esc(it.label) + '</div>'; return; }
      var o = it.o;
      if (o.disabled) return;
      var t = (o.textContent || '').trim();
      var on = (o.value === cur);
      html += '<button type="button" class="pksOpt' + (on ? ' sel' : '') + '" data-v="' + esc(o.value) + '">' +
        '<span>' + esc(t) + '</span><span class="pksTic">✓</span></button>';
    });
    if (!html) html = '<div style="padding:22px 10px;text-align:center;font-size:12.5px;color:#8fa3bd;line-height:1.9">مفيش اختيارات لسه<br>اختار التصنيف الأول</div>';
    list.innerHTML = html;
    list.scrollTop = 0;
    wrap.classList.add('on');
    var selEl = list.querySelector('.pksOpt.sel');
    if (selEl) setTimeout(function () { try { selEl.scrollIntoView({ block: 'center' }); } catch (e) { } }, 40);
    [].forEach.call(list.querySelectorAll('.pksOpt'), function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-v');
        if (sel.value !== v) {
          sel.value = v;
          try { sel.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) { }
          try { sel.dispatchEvent(new Event('change', { bubbles: true })); } catch (e2) { }
        }
        sync(sel);
        close();
      });
    });
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function sync(sel) {
    var btn = sel.__pksBtn;
    if (!btn) return;
    var v = btn.querySelector('.pksVal');
    var t = labelOf(sel);
    v.style.fontSize = '';
    v.textContent = t || 'اختار';
    v.style.color = t ? '#e6edf7' : '#8fa3bd';
    /* v7: لو النص أطول من الزرار (زي صفوف البانل على ٣٩٠) نصغّر الخط بدل ما نقصه بـ… */
    if (v.scrollWidth > v.clientWidth + 1) {
      var fs = 12;
      while (fs > 9.5 && v.scrollWidth > v.clientWidth + 1) { fs -= 0.5; v.style.fontSize = fs + 'px'; }
    }
  }

  function enhance(sel) {
    if (!sel || sel.__pksDone) return;
    if (sel.hasAttribute('data-pks-off')) return;
    if (sel.multiple || sel.size > 1) return;
    sel.__pksDone = 1;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pksBtn';
    btn.setAttribute('data-pks-title', sel.getAttribute('data-pks-title') || 'اختار');
    btn.innerHTML = '<span class="pksVal"></span><span class="pksCar">▾</span>';
    /* v4: لو الاختيار الأصلي له مقاس/فليكس مكتوب في ستايله (زي صفوف البانل)،
       الزرار الجديد بياخد نفس الدور في الصف بدل ما ياخد عرض الصفحة كله. */
    try {
      var si = sel.style || {};
      if (si.flex) { btn.style.flex = si.flex; btn.style.width = 'auto'; btn.style.minWidth = si.minWidth || '0'; }
      if (si.width && !si.flex) btn.style.width = si.width;
      if (si.minWidth) btn.style.minWidth = si.minWidth;
      if (si.maxWidth) btn.style.maxWidth = si.maxWidth;
      if (si.height) btn.style.height = si.height;
    } catch (e) { }
    sel.classList.add('pksNative');
    sel.parentNode.insertBefore(btn, sel.nextSibling);
    sel.__pksBtn = btn;
    sync(sel);
    btn.addEventListener('click', function () { open(sel, btn); });
    /* لو الكود غيّر القيمة برمجياً */
    sel.addEventListener('change', function () { sync(sel); });
  }

  function scan(root) {
    (root || document).querySelectorAll('select').forEach(enhance);
  }

  function boot() {
    injectCss();
    scan(document);
    var mo = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === 'childList') {
          [].forEach.call(m.addedNodes, function (n) {
            if (n.nodeType !== 1) return;
            if (n.tagName === 'SELECT') enhance(n);
            else if (n.querySelectorAll) scan(n);
          });
        } else if (m.type === 'attributes' && m.target && m.target.tagName === 'SELECT') {
          if (m.target.__pksDone) sync(m.target);
        }
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  window.pmPickerScan = scan;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* v3 (بلاغ المالك ١٤ ديسمبر): الاختيار المخفي من التطبيق (زي اختيار المنطقة بعد ما تتقفل)
     لازم يختفي زراره هو كمان، والقيمة المعروضة تتزامن مع الاختيار الحقيقي. */
  function syncBtn(sel) {
    var btn = sel.__pksBtn; if (!btn) return;
    var cs = window.getComputedStyle(sel);
    var hidden = cs.display === 'none' || cs.visibility === 'hidden' || sel.offsetParent === null;
    btn.style.display = hidden ? 'none' : '';
    if (hidden) return;
    var o = sel.options[sel.selectedIndex];
    var t = o ? (o.textContent || '').trim() : '';
    var v = btn.querySelector('.pksVal');
    if (v && v.textContent !== t) v.textContent = t;
  }
  try { setInterval(function () { var all = document.querySelectorAll('select'); for (var i = 0; i < all.length; i++) if (all[i].__pksBtn) syncBtn(all[i]); }, 400); } catch (e) { }
})();
