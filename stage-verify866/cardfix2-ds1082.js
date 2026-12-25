/* 1082 — ننقل كارت طلب الإشعارات جوه المساحة المحجوزة عشان ميزقّش الصفحة */
(function () {
  var n = 0;
  var t = setInterval(function () {
    var b = document.getElementById('shPushAsk');
    var slot = document.getElementById('shPushAskSlot');
    if (b && slot && b.parentNode !== slot) slot.appendChild(b);
    if (++n > 60) clearInterval(t);
  }, 200);
})()
