/* 512: موديول الرسائل — نجاح/خطأ/تعليمات بشكل مختلف + عربي واضح + aria-live */
(function () {
  'use strict';
  var HOST;
  function host() {
    if (HOST && document.body.contains(HOST)) return HOST;
    HOST = document.getElementById('dsMsgHost');
    if (!HOST) {
      HOST = document.createElement('div');
      HOST.id = 'dsMsgHost';
      HOST.setAttribute('role', 'status');
      HOST.setAttribute('aria-live', 'polite');
      HOST.setAttribute('aria-atomic', 'true');
      document.body.appendChild(HOST);
    }
    return HOST;
  }
  var ERR_WORDS = ['خطأ', 'فشل', 'مقدرتش', 'تعذر', 'مش قادر', 'غير صحيح', 'مرفوض', 'ممنوع', 'مش متاح', 'حصلت مشكلة'];
  function looksError(t) {
    for (var i = 0; i < ERR_WORDS.length; i++) if (t.indexOf(ERR_WORDS[i]) >= 0) return true;
    return false;
  }
  function clean(t) {
    var s = String(t == null ? '' : t);
    var i = s.indexOf(':');
    if (i > 0) {
      var tail = s.slice(i + 1);
      if (/[A-Za-z]{4,}|Error|undefined|null|object/.test(tail)) s = s.slice(0, i).trim() + ' — حاول تاني، ولو المشكلة كملت كلّم الدعم.';
    }
    s = s.replace(/\b(Error|TypeError|undefined|null|NaN)\b/g, '').replace(/\s{2,}/g, ' ').trim();
    return s || 'حصلت مشكلة غير متوقعة — حاول تاني.';
  }
  function show(kind, text) {
    var h = host();
    var t = clean(text);
    if (kind === 'auto') kind = looksError(t) ? 'error' : 'success';
    var el = document.createElement('div');
    el.className = 'ds-msg ds-msg-' + kind;
    el.innerHTML = '<i class="fa-solid ' + (kind === 'error' ? 'fa-circle-exclamation' : kind === 'info' ? 'fa-circle-info' : 'fa-circle-check') + '"></i><span></span>';
    el.querySelector('span').textContent = t;
    h.appendChild(el);
    setTimeout(function () { el.classList.add('out'); }, kind === 'error' ? 6000 : 3200);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, kind === 'error' ? 6500 : 3700);
    return el;
  }
  window.dsMsg = { show: show, success: function (t) { return show('success', t); }, error: function (t) { return show('error', t); }, info: function (t) { return show('info', t); } };
  /* showToast الأصلي كان لون واحد للنجاح والخطأ — بقى بيفرّق */
  var oldToast = window.showToast;
  window.showToast = function (msg) {
    try { return show('auto', msg); } catch (e) { if (oldToast) return oldToast.apply(this, arguments); }
  };
  /* alert() كان بيطلع بره نظام الرسائل */
  window.alert = function (msg) { try { show('auto', msg); } catch (e) {} };
  /* #toastBox كان من غير aria-live */
  function aria() {
    var b = document.getElementById('toastBox');
    if (b && !b.getAttribute('role')) { b.setAttribute('role', 'status'); b.setAttribute('aria-live', 'polite'); }
  }
  aria(); setTimeout(aria, 1500); setTimeout(aria, 4000);
  /* كارت «قريباً»: زراره يقول إنه لسه مش متاح بدل «دخول» */
  function soonBtn() {
    try {
      var b = document.querySelector('#stageGate .sgCard.w .sgGo, #stageGate .sgGo.off');
      if (b && b.textContent.trim() === 'دخول') {
        b.textContent = 'لسه مش متاح';
        b.style.opacity = '.55';
        b.title = 'القسم هيفتح لما بياناته تجهز';
      }
    } catch (e) {}
  }
  /* 819: اتشال — كان بيحوّل «دخول» لكارت «المدن الجديدة» لـ«لسه مش متاح» لمجرد إن الكارت عريض (.w),
     والمالك طالب البوابة تفضل «دخول». النص الأصلي في index.html هو «دخول» وخلاص. */

})();
