/* 578: رسالة عربية تحت كل حقل مطلوب — بدل فقاعة المتصفح. العميل اللي ينسى المساحة لازم يتقاله بالعربي */
(function () {
  'use strict';
  var CFG = [
    { form: 'clientSubmitForm', fields: [
      { id: 'clientCategory', msg: 'اختار القسم الأول (أراضي، وحدات، مولات...)', type: 'select' },
      { id: 'clientSubcategory', msg: 'اختار التصنيف الفرعي', type: 'select' },
      { id: 'clientLocation', msg: 'اختار المجاورة أو الموقع', type: 'select' },
      { id: 'clientArea', msg: 'اكتب المساحة بالمتر', type: 'num' },
      { id: 'clientTotalPrice', msg: 'اكتب إجمالي السعر بالجنيه', type: 'num' },
      { id: 'clientNotes', msg: 'اكتب مواصفات العقار: الواجهة، الشارع، التميز، حالة السداد', type: 'text' }
    ] },
    { form: 'propertyForm', fields: [
      { id: 'propCategory', msg: 'اختار القسم الأول', type: 'select' },
      { id: 'propSubcategory', msg: 'اختار التصنيف الفرعي', type: 'select' },
      { id: 'propLocation', msg: 'اختار المجاورة أو الموقع', type: 'select' },
      { id: 'propTitle', msg: 'اكتب عنوان الإعلان', type: 'text' },
      { id: 'propArea', msg: 'اكتب المساحة بالمتر', type: 'num' },
      { id: 'propTotalPrice', msg: 'اكتب إجمالي السعر بالجنيه', type: 'num' }
    ] }
  ];

  function errEl(id) {
    var e = document.getElementById(id + 'Err');
    if (e) return e;
    var f = document.getElementById(id);
    if (!f || !f.parentNode) return null;
    e = document.createElement('div');
    e.id = id + 'Err';
    e.className = 'hidden text-[11px] font-black text-red-700 mt-1';
    e.setAttribute('role', 'alert');
    f.parentNode.insertBefore(e, f.nextSibling);
    return e;
  }
  function setErr(id, msg) {
    var f = document.getElementById(id), e = errEl(id);
    if (!f) return;
    if (msg) {
      if (e) { e.textContent = msg; e.classList.remove('hidden'); }
      f.classList.add('border-red-500', 'border-2');
      f.setAttribute('aria-invalid', 'true');
    } else {
      if (e) { e.classList.add('hidden'); e.textContent = ''; }
      f.classList.remove('border-red-500', 'border-2');
      f.removeAttribute('aria-invalid');
    }
  }
  function val(id) { var e = document.getElementById(id); return e ? String(e.value == null ? '' : e.value).trim() : ''; }
  function bad(f) {
    var v = val(f.id);
    if (!v) return f.msg;
    if (f.type === 'num') { var n = parseFloat(v.replace(/[^\d.]/g, '')); if (!isFinite(n) || n <= 0) return f.msg + ' (رقم أكبر من صفر)'; }
    if (f.type === 'text' && v.replace(/\s+/g, '').length < 2) return f.msg;
    return '';
  }
  function validate(form) {
    var cfg = null;
    for (var i = 0; i < CFG.length; i++) if (CFG[i].form === form.id) cfg = CFG[i];
    if (!cfg) return true;
    var cat = val('clientCategory') || val('propCategory');
    var skipMoney = (form.id === 'clientSubmitForm' && cat === 'wholesale');
    var ok = true, firstBad = null;
    cfg.fields.forEach(function (f) {
      if (skipMoney && (f.id === 'clientArea' || f.id === 'clientTotalPrice')) { setErr(f.id, ''); return; }
      var m = bad(f);
      setErr(f.id, m);
      if (m) { ok = false; firstBad = firstBad || f.id; }
    });
    if (firstBad) {
      var el = document.getElementById(firstBad);
      if (el) { try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (_) { } try { el.focus({ preventScroll: true }); } catch (_) { } }
      try { showToast('كمّل الحقول الناقصة — الرسالة الحمرا تحت كل حقل'); } catch (_) { }
    }
    return ok;
  }

  function wire() {
    CFG.forEach(function (cfg) {
      var form = document.getElementById(cfg.form);
      if (!form) return;
      form.setAttribute('novalidate', 'novalidate');
      cfg.fields.forEach(function (f) {
        var el = document.getElementById(f.id);
        if (!el) return;
        try { el.removeAttribute('required'); } catch (_) { }
        errEl(f.id);
        var clear = function () { if (val(f.id)) setErr(f.id, ''); };
        el.addEventListener('input', clear);
        el.addEventListener('change', clear);
        el.addEventListener('blur', function () { if (val(f.id)) setErr(f.id, ''); });
      });
    });
  }
  window.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || !form.id) return;
    var cfg = null;
    for (var i = 0; i < CFG.length; i++) if (CFG[i].form === form.id) cfg = CFG[i];
    if (!cfg) return;
    if (!validate(form)) { e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); }
  }, true);
  window.__reqErrValidate = validate;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
  [800, 2500, 6000].forEach(function (t) { setTimeout(wire, t); });
})();
