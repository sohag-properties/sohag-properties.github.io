/* soc-clean.js — تنضيف كروت العمارات من أي كلام مراجعة داخلي (٢٨ ديسمبر ٢٠٢٦، ستيدج فقط)
   ------------------------------------------------------------------------------------
   قاعدة المدير: أي نص فيه «أوديت» أو «الكاد» أو «مضلع» أو «ناقص هندسة» أو «قيد الإضافة»
   أو «مش مسجّلة» ميتعرضش للعميل في أي كارت. اللي يفضل: عدد العمارات + مساحة الوحدة بس.
   بيشتغل على كل كروت قسم العمارات (.pmZCard/.pmCat) من غير ما يلمس أي كارت أراضي. */
(function () {
  'use strict';
  var BAN = /أوديت|الكاد|مضلع|ناقص هندسة|قيد الإضافة|مش مسجّلة|مش مسجل|مش مسجّل|محتاج تأكيد|فرق عن المساحة|حدود غير متاحة|غير متاحة من الرسم|مضلعات/;
  var KEEP = /(عمارة|عمارات|الوحدة)/;
  /* السطرين اللي المالك حددهم لمجاورة ٣٦ بالحرف */
  var EXACT = [
    { re: /(إسكان اجتماعي|عماير) مجاورة 36/, txt: '٩١ عمارة · الوحدة ٩٠ م²' },
    { re: /عمارات البندق مجاورة 36/, txt: '١٢ عمارة · الوحدة ٧٥ م²' }
  ];
  function cleanLine(el, cardText) {
    var i;
    for (i = 0; i < EXACT.length; i++) {
      if (EXACT[i].re.test(cardText)) { if (el.textContent !== EXACT[i].txt) el.textContent = EXACT[i].txt; return true; }
    }
    var parts = String(el.textContent || '').split('·');
    var keep = parts.filter(function (p) {
      var s = String(p).trim();
      return s && !BAN.test(s) && KEEP.test(s);
    }).map(function (p) { return String(p).trim(); });
    var out = keep.join(' · ');
    if (out !== el.textContent) el.textContent = out;
    if (!out) { try { el.remove(); } catch (e) { } }
    return !!out;
  }
  function fix() {
    var cards = document.querySelectorAll('.pmZCard,.pmCat'), i;
    for (i = 0; i < cards.length; i++) {
      var c = cards[i], t = c.textContent || '';
      var lines = c.querySelectorAll('[data-socb-line]');
      for (var j = 0; j < lines.length; j++) cleanLine(lines[j], t);
      /* أي نص مراجعة تاني جوه الكارت (بادجات fixUndefined مثلاً) */
      try {
        var walk = document.createTreeWalker(c, NodeFilter.SHOW_TEXT, null), n, kill = [];
        while ((n = walk.nextNode())) {
          if (n.parentElement && n.parentElement.hasAttribute && n.parentElement.hasAttribute('data-socb-line')) continue;
          if (n.nodeValue && BAN.test(n.nodeValue)) kill.push(n);
        }
        kill.forEach(function (x) { x.nodeValue = ''; });
      } catch (e) { }
    }
    /* «قيد الإضافة: …» ملاحظة داخلية */
    var pend = document.querySelectorAll('[data-socb-pending]');
    for (i = 0; i < pend.length; i++) { try { pend[i].remove(); } catch (e) { } }
  }
  function start() {
    fix();
    try { new MutationObserver(function () { fix(); }).observe(document.body, { childList: true, subtree: true }); } catch (e) { }
    var n = 0, iv = setInterval(function () { fix(); if (++n > 60) clearInterval(iv); }, 400);
    document.addEventListener('click', function () { setTimeout(fix, 400); }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
