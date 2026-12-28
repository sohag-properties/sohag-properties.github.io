/* soc36-text.js — تنظيف نص كروت مجاورة ٣٦ (٢٨ ديسمبر ٢٠٢٦، ستيدج فقط)
   ---------------------------------------------------------------------
   الكروت كانت بتطبع كلام داخلي للعميل: «المساحة مش مسجّلة في رسم الأوتوكاد»،
   «مفيش مضلع في الكاد لمجاورة ٣٦ (مضلعاتها مضلعات ٢٨)»،
   «أوديت ١٥ ديسمبر: ١٢ عمارة، ولا واحدة ليها مضلع في الكاد».
   ده كلام شغل مش كلام عميل. الملف ده بيسيب على الكارت رقمين المالك بس:
   ٩١ عمارة · الوحدة ٩٠ م²  /  ١٢ عمارة · الوحدة ٧٥ م²
   ومش بيلمس أي كارت تاني. */
(function () {
  'use strict';
  var WANT = [
    { re: /(إسكان اجتماعي|عماير) مجاورة 36/, txt: '٩١ عمارة · الوحدة ٩٠ م²' },
    { re: /عمارات البندق مجاورة 36/, txt: '١٢ عمارة · الوحدة ٧٥ م²' }
  ];
  var BAN = /مفيش مضلع في الكاد لمجاورة|أوديت ١٥ ديسمبر: ١٢ عمارة|مضلعات مجاورة ٣٦ في الكاد هي مضلعات|المساحة مش مسجّلة في رسم الأوتوكاد/;
  function fix() {
    var cards = document.querySelectorAll('.pmZCard,.pmCat');
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i], t = c.textContent || '', w = null, j;
      for (j = 0; j < WANT.length; j++) { if (WANT[j].re.test(t)) { w = WANT[j]; break; } }
      if (!w) continue;
      var line = c.querySelector('[data-socb-line]');
      if (!line) {
        line = document.createElement('div');
        line.setAttribute('data-socb-line', '1');
        line.style.cssText = 'font-size:10.5px;color:#93a7c2;margin-top:3px;line-height:1.5';
        (c.querySelector('.pmZBody') || c).appendChild(line);
      }
      if (line.textContent !== w.txt) line.textContent = w.txt;
      try {
        var walk = document.createTreeWalker(c, NodeFilter.SHOW_TEXT, null), n;
        while ((n = walk.nextNode())) {
          if (n.parentElement === line) continue;
          if (n.nodeValue && BAN.test(n.nodeValue)) n.nodeValue = '';
        }
      } catch (e) { }
    }
  }
  function start() {
    fix();
    try { new MutationObserver(function () { fix(); }).observe(document.body, { childList: true, subtree: true }); } catch (e) { }
    var n = 0, iv = setInterval(function () { fix(); if (++n > 40) clearInterval(iv); }, 500);
    document.addEventListener('click', function () { setTimeout(fix, 400); }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
