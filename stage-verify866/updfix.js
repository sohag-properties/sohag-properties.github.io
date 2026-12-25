/* updfix v1 — بوابة تحديث واحدة صادقة لبوابة سوهاج
   بتحل محل: شريط sh2670Upd (index.html) + فحص v487 (build.txt) + تكرار cacheguard/updategate.
   قواعد:
   ١) الشريط يظهر بس لو build.json.build ≠ SOHAG_BUILD.
   ٢) الظهور مرة واحدة لكل نسخة جديدة (sessionStorage)، مش كل focus/visibility.
   ٣) الضغط: امسح كل الكاش، افصل الـservice worker، وبعدين reload بـ?_r=.
   ٤) بعد الريلود: «تم التحديث — نسخة X» لو الرقم اتغير فعلاً، أو «التحديث ما اكتملش» + إعادة محاولة.
*/
(function () {
  'use strict';
  if (window.__updfix) return; window.__updfix = 1;

  var CUR = String(window.SOHAG_BUILD || '');
  var FROM = 'shUpdFrom';      /* الرقم اللي كنا عليه قبل الريلود */
  var SEEN = 'shUpdSeen';      /* آخر نسخة سيرفر اتقال عنها للمستخدم */
  var BAR = 'updfixBar';
  var TOAST = 'updfixToast';

  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function rm(k) { try { sessionStorage.removeItem(k); } catch (e) {} }

  function bar(text, btnText, onClick) {
    if (document.getElementById(BAR)) return;
    var d = document.createElement('div');
    d.id = BAR;
    d.style.cssText = 'position:fixed;left:8px;right:8px;bottom:86px;z-index:99999;display:flex;align-items:center;gap:10px;' +
      'justify-content:center;direction:rtl;background:linear-gradient(90deg,#c9a24a,#e6c36a);color:#0b1626;' +
      'font:900 13px Cairo,sans-serif;padding:10px 12px;border-radius:12px;box-shadow:0 6px 18px rgba(0,0,0,.3)';
    var s = document.createElement('span'); s.textContent = text;
    d.appendChild(s);
    if (btnText) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = btnText;
      b.style.cssText = 'background:#0b1626;color:#f6d976;border:0;border-radius:10px;padding:6px 14px;font:900 12.5px Cairo,sans-serif;cursor:pointer';
      b.onclick = function () { try { onClick(); } catch (e) {} };
      d.appendChild(b);
    }
    var x = document.createElement('button');
    x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', 'إغلاق');
    x.style.cssText = 'background:rgba(11,22,38,.12);color:#0b1626;border:0;border-radius:10px;width:26px;height:26px;font:900 15px Cairo,sans-serif;cursor:pointer';
    x.onclick = function () { if (d.parentNode) d.parentNode.removeChild(d); };
    d.appendChild(x);
    document.body.appendChild(d);
  }

  function toast(text, withRetry, retryFn) {
    var old = document.getElementById(TOAST); if (old && old.parentNode) old.parentNode.removeChild(old);
    var d = document.createElement('div');
    d.id = TOAST;
    d.style.cssText = 'position:fixed;left:8px;right:8px;bottom:86px;z-index:99999;display:flex;align-items:center;gap:10px;' +
      'justify-content:center;direction:rtl;background:#0b1626;color:#f6d976;border:1px solid #c9a24a66;' +
      'font:900 13px Cairo,sans-serif;padding:10px 12px;border-radius:12px;box-shadow:0 6px 18px rgba(0,0,0,.35)';
    var s = document.createElement('span'); s.textContent = text; d.appendChild(s);
    if (withRetry) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = 'إعادة محاولة';
      b.style.cssText = 'background:#c9a24a;color:#0b1626;border:0;border-radius:10px;padding:6px 14px;font:900 12.5px Cairo,sans-serif;cursor:pointer';
      b.onclick = function () { if (retryFn) retryFn(); };
      d.appendChild(b);
    }
    var x = document.createElement('button');
    x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', 'إغلاق');
    x.style.cssText = 'background:rgba(255,255,255,.12);color:#f6d976;border:0;border-radius:10px;width:26px;height:26px;font:900 15px Cairo,sans-serif;cursor:pointer';
    x.onclick = function () { if (d.parentNode) d.parentNode.removeChild(d); };
    d.appendChild(x);
    document.body.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 12000);
  }

  function clearAll() {
    var jobs = [];
    try {
      if (window.caches && caches.keys) {
        jobs.push(caches.keys().then(function (ks) {
          return Promise.all((ks || []).map(function (k) { return caches.delete(k); }));
        }).catch(function () {}));
      }
    } catch (e) {}
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
        jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) {
          return Promise.all((rs || []).map(function (r) { return r.unregister(); }));
        }).catch(function () {}));
      }
    } catch (e) {}
    return Promise.all(jobs);
  }

  function reloadNow() {
    var target = location.href.replace(/([?&])_r=\d+/, '$1').replace(/[?&]$/, '');
    target += (target.indexOf('?') > -1 ? '&' : '?') + '_r=' + Date.now();
    try { location.replace(target); } catch (e) { location.href = target; }
  }

  function apply(serverBuild) {
    ss(FROM, CUR);                       /* الرقم اللي كنا عليه */
    ss(SEEN, String(serverBuild || '')); /* عشان ميتقالش مرتين */
    clearAll().then(reloadNow, reloadNow);
  }

  /* بعد الريلود: نقرا الرقم الفعلي ونقول الحقيقة */
  function reportAfter() {
    var from = ss(FROM);
    if (!from) return;
    rm(FROM);
    var now = String(window.SOHAG_BUILD || '');
    if (now && now !== from) {
      toast('تم التحديث — نسخة ' + now);
    } else {
      toast('التحديث ما اكتملش — لسه على نسخة ' + (now || from), true, function () {
        apply(String(ss(SEEN) || now || from));
      });
    }
  }

  function check() {
    /* نسخة السيرفر بتتقرأ من فولدر الصفحة نفسها (مش من جذر الموقع) عشان الستيدج
       ما يقارنش نفسه بنسخة اللايف — الصفحة فيها <base href="/"> فالمسار لازم يتحسب من location.pathname */
    var dir = location.pathname.replace(/[^\/]*$/, '');
    fetch(dir + 'build.json?_=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) {
        var srv = String((j && j.build) || '');
        if (!srv || !CUR || srv === CUR) return;
        if (ss(SEEN) === srv) return;                 /* اتقال مرة قبل كده */
        bar('فيه نسخة جديدة من التطبيق — نسخة ' + srv, 'تحديث', function () { apply(srv); });
      })
      .catch(function () {});
  }

  function boot() {
    reportAfter();
    setTimeout(check, 1500);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(check, 800); });
    window.addEventListener('online', function () { setTimeout(check, 800); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
