/* 514: cloudSaveVerified كانت بتتنادى ومالهاش تعريف → ReferenceError بعد كل عملية أقسام.
   بنعرّفها: تسجّل التفاصيل في الكونسول وتقول للمستخدم بالعربي إن الحفظ السحابي مش متأكد منه. */
(function () {
  'use strict';
  if (typeof window.cloudSaveVerified === 'function') return;
  window.cloudSaveVerified = function () {
    try { console.warn('[cloud] cloudSaveVerified كانت غير معرّفة — التغيير اتحفظ على الجهاز بس.'); } catch (e) {}
    try {
      if (window.dsMsg && window.dsMsg.error) {
        window.dsMsg.error('التغيير اتحفظ على جهازك، لكن تأكيد الحفظ في السحابة مش متاح دلوقتي. جرّب تحديث الصفحة، ولو التغيير مش ظاهر كلّم الدعم.');
      } else if (window.showToast) {
        window.showToast('التغيير اتحفظ على جهازك، وتأكيد الحفظ في السحابة مش متاح دلوقتي.');
      }
    } catch (e) {}
    return false;
  };
})();
