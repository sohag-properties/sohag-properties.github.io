/* 784: التطبيق يفتكر المدينة المختارة — الريفريش يفتح على نفس المدينة */
(function () {
  if (window.__city784) return; window.__city784 = 1;
  var KEY = 'sohag_city';

  function wrap(name, val) {
    var f = window[name];
    if (typeof f !== 'function' || f.__cityWrapped) return false;
    var w = function () {
      try { localStorage.setItem(KEY, val); } catch (e) {}
      return f.apply(this, arguments);
    };
    w.__cityWrapped = 1;
    window[name] = w;
    return true;
  }

  function saved() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  var entered = false;
  function autoEnter() {
    if (entered) return;
    var v = saved();
    if (v === 'new' && typeof window.sgEnterNew === 'function') {
      entered = true;
      try { window.sgEnterNew(); } catch (e) {}
    } else if (v === 'sohag' && typeof window.sohagOpen === 'function') {
      entered = true;
      try { window.sohagOpen(); } catch (e) {}
    }
  }

  function tick() {
    wrap('sgEnterNew', 'new');
    wrap('sohagOpen', 'sohag');
    autoEnter();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick); else tick();
  [300, 900, 1800, 3000, 5000].forEach(function (t) { setTimeout(tick, t); });
  setInterval(tick, 1500);
})();
