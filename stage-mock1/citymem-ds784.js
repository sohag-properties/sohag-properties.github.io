/* 784: التطبيق يفتكر المدينة المختارة — الريفريش يفتح على نفس المدينة */
(function () {
  if (window.__city784) return; window.__city784 = 1;
  var KEY = 'sohag_city';

  var entered = false;
  try { localStorage.removeItem(KEY); } catch (e) {}  /* __clear1012 */
  function wrap(name, val) {
    var f = window[name];
    if (typeof f !== 'function' || f.__cityWrapped) return false;
    var w = function () {
      entered = true;
      /* 1012: مفيش حفظ للمدينة — كل زيارة تبدأ من بوابة المدن */
      var r = f.apply(this, arguments);
      /* 950: بعد أي دخول للمدينة (ضغطة المستخدم أو تلقائي) البوابة تتقفل —
         كانت بتفضل فوق الصفحة بـz-index 99998 وتمنع كل الضغطات */
      setTimeout(hideGate, 250);
      setTimeout(hideGate, 1200);
      return r;
    };
    w.__cityWrapped = 1;
    window[name] = w;
    return true;
  }

  function saved() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }


  function autoEnter() {
    if (entered) return;
    var v = saved();
    if (!v) {
      /* دخول قديم خلال آخر ساعتين بدون اختيار مخزّن → التطبيق ده أصله «سوهاج الجديدة» */
      var ts = 0;
      try { ts = Number(localStorage.getItem('sohag_gate_ts') || 0); } catch (e) {}
      if (ts && Date.now() - ts < 7200000) { try { localStorage.setItem(KEY, 'new'); } catch (e) {} v = 'new'; }
    }
    if ((!v || v === 'new') && typeof window.sgEnterNew === 'function') {
      entered = true;
      try { window.sgEnterNew(); } catch (e) {}
      /* 949: بوابة المدن كانت بتفضل display:block فوق الصفحة (z-index 99998)
         وتمنع كل ضغطة — الأزرار كانت بتظهر ومش بتنفّذ */
      hideGate();
    } else if (v === 'sohag' && typeof window.sohagOpen === 'function') {
      entered = true;
      try { window.sohagOpen(); } catch (e) {}
      hideGate();
    }
  }

  function hideGate() {
    var g = document.getElementById('stageGate');
    if (!g) return;
    g.classList.add('out');
    g.style.display = 'none';
    var sp = document.getElementById('splashScreen');
    if (sp) sp.style.display = 'none';
    try { window.__stageSplashStop && window.__stageSplashStop(); } catch (e) {}
  }

  function tick() {
    wrap('sgEnterNew', 'new');
    wrap('sohagOpen', 'sohag');
    if (!entered) autoEnter();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick); else tick();
  [300, 900, 1800, 3000, 5000].forEach(function (t) { setTimeout(tick, t); });
  setInterval(tick, 1500);
})();
