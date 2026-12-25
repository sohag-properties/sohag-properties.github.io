/* 926 — قسم فاضي: رسالة واضحة بدل صفحة فاضية */
(function () {
  'use strict';
  if (window.__empty926) return; window.__empty926 = 1;
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('button,a') : null;
    if (!b) return;
    var tx = (b.textContent || '').trim();
    if (/الجملة|المعالم|المولات|المصانع|الشركات|فرصة|التجارية|الوحدات|الأراضي|الفلل|المنازل/.test(tx)) {
      window.__dsEmptyFromClick = 1;
      window.__dsEmptyLabel = tx.slice(0, 24);
    }
    setTimeout(check, 900);
    setTimeout(check, 2200);
  }, true);
  function check() {
    try {
      var sec = new URLSearchParams(location.search).get('sec');
      var fromClick = !!window.__dsEmptyFromClick;
      /* 942: الحكم على عدد الكروت في الشبكة نفسها، مش على المرئي —
         كان بيدي «مفيش إعلانات» على قسم فيه ٣٢ كارت وقت إعادة الرسم */
      var vis = document.querySelectorAll('#propertiesGrid > *').length;
      if (!vis) {
        vis = [].slice.call(document.querySelectorAll('[data-pid]')).filter(function (c) {
          var r = c.getBoundingClientRect(); return r.width > 0 && r.height > 0;
        }).length;
      }
      var box = document.getElementById('propertiesSection') || document.querySelector('[data-test="sec-results"]');
      if (!box) return;
      var old = document.getElementById('dsEmpty926');
      if (vis > 0) { if (old) old.remove(); return; }
      if (old) return;
      var d = document.createElement('div');
      d.id = 'dsEmpty926';
      d.style.cssText = 'margin:18px auto;max-width:420px;padding:18px 14px;border-radius:16px;text-align:center;' +
        'background:rgba(234,179,8,.07);border:1px dashed rgba(234,179,8,.45);color:#e6c36a;font:900 14px Cairo,sans-serif';
      d.textContent = (window.__dsEmptyLabel ? ('لا توجد إعلانات في ' + window.__dsEmptyLabel + ' حالياً') : 'لا توجد إعلانات في القسم ده حالياً');
      /* 927: نحطه جوه حاوية القسم نفسه — الأب مش مضمون */
      try { box.insertBefore(d, box.firstChild); }
      catch (e1) { try { (box.parentElement || document.body).insertBefore(d, box); } catch (e2) { document.body.appendChild(d); } }
    } catch (e) { }
  }
  [800, 1600, 2600, 4500, 7000, 10000, 14000].forEach(function (t) { setTimeout(check, t); });
})();
