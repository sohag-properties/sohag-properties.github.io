/* picksheet.js — مكوّن الاختيار المشترك لتطبيق سوهاج (٦٠١)
   الشكل المعتمد من المالك (لقطة ١٧ ديسمبر): bottom sheet بعنوان «اختار» وزرار × ،
   صفوف مستديرة، المختار خلفية كريمي + حدود ذهبية + راديو مليان، والباقي أبيض + راديو فاضي.
   الاستخدام:  showPickSheet({title, options:[{value,label}], value, onPick})
   وبيتحوّل تلقائيًا أي <select> في القايمة تحت لزرار بيفتح الشيت وبيقعد هو حامل القيمة. */
(function () {
  'use strict';
  var Z = 2147483000;
  var CSS = ''
    + '.ps-overlay{position:fixed;inset:0;z-index:' + Z + ';background:rgba(15,23,42,.45);display:flex;align-items:flex-end;justify-content:center}'
    + '.ps-sheet{background:#fff;width:100%;max-width:640px;border-radius:20px 20px 0 0;max-height:78vh;display:flex;flex-direction:column;font-family:Cairo,sans-serif;box-shadow:0 -8px 30px rgba(0,0,0,.18)}'
    + '.ps-head{display:flex;align-items:center;justify-content:space-between;padding:14px 16px 12px;border-bottom:1px solid #e8ebf0}'
    + '.ps-title{font-weight:900;font-size:17px;color:#0f172a}'
    + '.ps-x{width:40px;height:40px;border-radius:12px;background:#eef1f5;border:0;display:flex;align-items:center;justify-content:center;font-size:17px;font-weight:900;color:#0f172a;cursor:pointer}'
    + '.ps-body{overflow:auto;padding:12px 14px 18px;display:flex;flex-direction:column;gap:8px}'
    + '.ps-row{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#fff;border:1px solid #e8ebf0;border-radius:14px;padding:13px 15px;cursor:pointer;text-align:right}'
    + '.ps-row span{font-weight:800;font-size:14.5px;color:#0f172a}'
    + '.ps-dot{width:22px;height:22px;border-radius:50%;border:2px solid #cbd5e1;flex:none;display:flex;align-items:center;justify-content:center}'
    + '.ps-row.on{background:#fdf6e3;border:1.5px solid #c9a24a}'
    + '.ps-row.on .ps-dot{border-color:#c9a24a}'
    + '.ps-row.on .ps-dot i{width:11px;height:11px;border-radius:50%;background:#c9a24a;display:block}'
    + '.ps-btn{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;background:#fff;border:1px solid #d8dee8;border-radius:12px;padding:11px 13px;font:800 13.5px Cairo,sans-serif;color:#0f172a;cursor:pointer;text-align:right}'
    + '.ps-btn i{color:#94a3b8;font-size:12px}';
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  window.showPickSheet = function (opt) {
    opt = opt || {};
    var options = (opt.options || []).filter(function (o) { return o && String(o.value) !== '' || (o && o.value === ''); });
    var cur = opt.value == null ? '' : String(opt.value);
    var ov = el('div', 'ps-overlay');
    var sh = el('div', 'ps-sheet');
    var head = el('div', 'ps-head');
    head.appendChild(el('div', 'ps-title', opt.title || 'اختار'));
    var x = el('button', 'ps-x', '&times;');
    x.onclick = function () { ov.remove(); };
    head.appendChild(x);
    var body = el('div', 'ps-body');
    options.forEach(function (o) {
      var on = String(o.value) === cur;
      var row = el('div', 'ps-row' + (on ? ' on' : ''), '<span></span><div class="ps-dot">' + (on ? '<i></i>' : '') + '</div>');
      row.querySelector('span').textContent = o.label;
      row.onclick = function () { ov.remove(); if (opt.onPick) opt.onPick(String(o.value), o.label); };
      body.appendChild(row);
    });
    sh.appendChild(head); sh.appendChild(body); ov.appendChild(sh);
    ov.addEventListener('click', function (e) { if (e.target === ov) ov.remove(); });
    document.body.appendChild(ov);
    try { var on = body.querySelector('.ps-row.on'); if (on) on.scrollIntoView({ block: 'center' }); } catch (e) {}
    return ov;
  };

  /* تحويل أي <select> لزرار بيفتح الشيت — القيمة تفضل في الـselect نفسه */
  function wire(sel) {
    if (!sel || sel.__psWired) return;
    sel.__psWired = true;
    var btn = el('button', 'ps-btn', '<span></span><i class="fa-solid fa-chevron-down"></i>');
    var lab = btn.querySelector('span');
    function sync() {
      var o = sel.options[sel.selectedIndex];
      lab.textContent = (o && o.textContent.trim()) || 'اختار';
    }
    sync();
    sel.style.display = 'none';
    sel.parentNode.insertBefore(btn, sel);
    sel.addEventListener('change', sync);
    btn.onclick = function (e) {
      e.preventDefault(); e.stopPropagation();
      var opts = Array.prototype.map.call(sel.options, function (o) { return { value: o.value, label: o.textContent.trim() }; });
      showPickSheet({
        title: btn.getAttribute('data-title') || 'اختار',
        options: opts,
        value: sel.value,
        onPick: function (v) {
          sel.value = v;
          sel.dispatchEvent(new Event('change', { bubbles: true }));
          sync();
        }
      });
    };
    var mo = new MutationObserver(sync);
    mo.observe(sel, { childList: true, subtree: true, attributes: true });
  }

  var IDS = ['propCategory', 'propSubcategory', 'propLocation', 'filterSubcat', 'filterStatus', 'sortSelect'];
  function init() { IDS.forEach(function (id) { wire(document.getElementById(id)); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 800); });
  else setTimeout(init, 800);
  setTimeout(init, 2500);
  window.__pickSheetWire = wire;
})();
