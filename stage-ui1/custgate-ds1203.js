/* ١٢٠٣: بوابة السعر — العميل العادي المسجل (رقم تليفون + PIN) يشوف السعر، والذهبي برضه.
   الزائر بيشوف نص البوابة بدل الرقم. التسجيل برقم التليفون (مش يوزر نيم ولا إيميل). */
(function () {
  'use strict';
  var KEY = 'sohag_cust';
  window.PRICE_GATE_TEXT = 'السعر للعملاء المسجلين — سجّل برقم تليفونك';

  function norm(p) {
    var d = String(p || '').replace(/\D/g, '');
    if (d.indexOf('00') === 0) d = d.slice(2);
    if (d.charAt(0) === '0' && d.length === 11) d = '20' + d.slice(1);
    if (d.length === 10 && d.charAt(0) === '1') d = '20' + d;
    return d;
  }
  function cust() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function gold() { try { return sessionStorage.getItem('prem_tok') || localStorage.getItem('prem_tok') || ''; } catch (e) { return ''; } }

  window.custGet = cust;
  window.custPhone = function () { var c = cust(); return c && c.phone ? c.phone : ''; };
  window.priceVisible = function () { return !!(cust() || gold()); };
  window.priceText = function (v) {
    if (!window.priceVisible()) return window.PRICE_GATE_TEXT;
    var n = Number(v) || 0;
    if (!n) return 'حسب الإعلان';
    try { return n.toLocaleString('ar-EG') + ' ج.م'; } catch (e) { return n + ' ج.م'; }
  };
  window.custRegister = function (phone, name, pin) {
    var p = norm(phone), n = String(name || '').trim(), k = String(pin || '').trim();
    if (p.length < 11) return { ok: false, msg: 'رقم التليفون مش صحيح' };
    if (n.length < 3) return { ok: false, msg: 'اكتب اسمك' };
    if (!/^[0-9]{4}$/.test(k)) return { ok: false, msg: 'الرقم السري ٤ أرقام' };
    var rec = { phone: p, name: n, pin: k, at: Date.now(), tok: 'c-' + p + '-' + Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(rec)); } catch (e) { return { ok: false, msg: 'مش قادر أحفظ على الجهاز' }; }
    return { ok: true, rec: rec };
  };
  window.custLogin = function (phone, pin) {
    var p = norm(phone), k = String(pin || '').trim(), c = cust();
    if (!c) return { ok: false, msg: 'مفيش حساب على الجهاز ده — سجّل الأول' };
    if (c.phone !== p) return { ok: false, msg: 'الرقم مختلف عن المسجل على الجهاز' };
    if (String(c.pin) !== k) return { ok: false, msg: 'الرقم السري غلط' };
    return { ok: true, rec: c };
  };
  /* ١٢٠٤: تنقية الوصف من المبالغ المالية للزائر غير المسجل (عرض فقط — الداتا ما تتلمسش) */
  window.scrubText = function (t) {
    if (t == null) return t;
    if (window.priceVisible && window.priceVisible()) return String(t);
    var s = String(t);
    var N = '(?:[\u0660-\u06690-9]{1,3}(?:[\u066c,][\u0660-\u06690-9]{3})+(?:[.,][\u0660-\u06690-9]+)?|[\u0660-\u06690-9]+(?:[.,][\u0660-\u06690-9]+)?)';
    var C = '\\s*(?:\u062c\\s*\\.?\\s*\u0645|\u062c\u0646\u064a\u0647|\u0645\u0644\u064a\u0648\u0646|\u0623\u0644\u0641|\u0627\u0644\u0641)';
    try {
      s = s.replace(new RegExp(N + '(?:' + C + '){1,2}', 'g'), '\u2022\u2022\u2022');
      s = s.replace(new RegExp('[\u0660-\u06690-9]{1,3}(?:[\u066c,][\u0660-\u06690-9]{3})+(?:[.,][\u0660-\u06690-9]+)?', 'g'), '\u2022\u2022\u2022');
      s = s.replace(new RegExp('(\u0633\u0639\u0631|\u0625\u062c\u0645\u0627\u0644\u064a|\u0627\u062c\u0645\u0627\u0644\u064a|\u0645\u0637\u0644\u0648\u0628|\u0643\u0627\u0634|\u0645\u0642\u062f\u0645|\u0642\u0633\u0637|\u0627\u0644\u0645\u062f\u0641\u0648\u0639|\u0627\u0644\u0645\u062a\u0628\u0642\u064a|\u0627\u0644\u0625\u062c\u0645\u0627\u0644\u064a)(\\s*[:\\s]*)' + N, 'g'), '$1$2\u2022\u2022\u2022');
    } catch (e) {}
    return s;
  };
  window.custLogout = function () { try { localStorage.removeItem(KEY); } catch (e) {} };

  /* كاش قديم فيه أسعار: لو مفيش عميل مسجل، بنشيل مفاتيح السعر من نسخة العرض اللي في الذاكرة
     (من غير أي كتابة على الKV — عشان منضيعش الأسعار من السيرفر) */
  if (!window.priceVisible()) {
    try {
      var strip = function (o) {
        if (!o || typeof o !== 'object') return o;
        if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) strip(o[i]); return o; }
        ['totalPrice', 'price', 'pricePerMeter', 'unitTotal', 'cashAmount'].forEach(function (k) { if (k in o) delete o[k]; });
        for (var k2 in o) if (o[k2] && typeof o[k2] === 'object') strip(o[k2]);
        return o;
      };
      if (Array.isArray(window.properties)) strip(window.properties);
    } catch (e) {}
  }

  /* الزائر مش بيشوف ترتيب بالسعر (الترتيب بيكشف الفروق) */
  function hidePriceSort() {
    try {
      if (window.priceVisible && window.priceVisible()) return;
      var ss = document.getElementById('sortSelect');
      if (!ss) return;
      [].forEach.call(ss.querySelectorAll('option'), function (o) {
        if (o.value === 'priceAsc' || o.value === 'priceDesc') o.parentNode.removeChild(o);
      });
      if (ss.value === 'priceAsc' || ss.value === 'priceDesc') ss.value = 'newest';
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hidePriceSort);
  else hidePriceSort();
})();
