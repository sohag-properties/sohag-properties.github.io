/* soc36-lock.js — قفل البحث على كارت مجاورة ٣٦ (٢٨ ديسمبر ٢٠٢٦، ستيدج فقط)
   ---------------------------------------------------------------------------
   قاعدة المالك (٣ ديسمبر، مكرّرة): البحث مقفول على الكارت اللي دخلت منه،
   وممنوع يودّي على منطقة تانية. المشكلة: الخريطة بتتبني بعد ما الكارت يفتح،
   فالقفل (mAFixed) كان بيتمسح ويرجع الدروب داون، فأي رقم كان بيتحل في أول
   منطقة في القايمة (منطقة ١٣٨ عمارة).
   الحل: بنمسك جلسة الكارت، وبنعيد القفل كل ما الخريطة تتبني، وبنضمن إن أرقام
   عمارات ٣٦ (٩١ + ١٢) موجودة في حمولة نقاط المباني اللي البحث بيقرا منها.
   مفيش أي تعديل على داتا ولا على أي كارت تاني. */
(function () {
  'use strict';
  var Z = {
    'إسكان اجتماعي مجاورة 36': ['إسكان اجتماعي مجاورة 36', 'عماير مجاورة 36'],
    'عماير مجاورة 36': ['عماير مجاورة 36', 'إسكان اجتماعي مجاورة 36'],
    'عمارات البندق مجاورة 36': ['عمارات البندق مجاورة 36'],
    'مجاورة 36': ['إسكان اجتماعي مجاورة 36', 'عماير مجاورة 36']
  };
  function is36(n) { return !!Z[String(n == null ? '' : n).trim()]; }
  function ptsFor(name) {
    var C = window.CADFIX || {}, keys = Z[name] || [name];
    for (var i = 0; i < keys.length; i++) {
      var o = C[keys[i]];
      if (!o) continue;
      var out = [];
      Object.keys(o).forEach(function (k) {
        var v = o[k];
        if (v && isFinite(v[0]) && isFinite(v[1])) out.push([k, +v[0], +v[1], 0]);
      });
      if (out.length) return out;
    }
    return null;
  }
  function inject() {
    try {
      var P = window.pmBldgPts = window.pmBldgPts || {};
      Object.keys(Z).forEach(function (n) {
        var cur = P[n];
        if (cur && cur.length >= 12) return;   /* الداتا عندها نقاط بالفعل: مانلمسهاش */
        var p = ptsFor(n); if (p && p.length) P[n] = p;
      });
    } catch (e) { }
  }
  var session = null, mine = null;
  function prevText(sel) {
    try { return String((sel.options[sel.selectedIndex] || {}).text || '').replace(/^؟ /, '').trim(); } catch (e) { return ''; }
  }
  /* أي عنصر على الشاشة بيعرض اسم منطقة تانية (زرار القايمة اللي كان بيفضل مكتوب عليه «منطقة ١٣٨ عمارة») */
  function hidePrev(fx, sel) {
    var prev = prevText(sel);
    if (!prev || prev === session) return;
    var scope = document.getElementById('mapWrap') || document.body;
    var els = scope.querySelectorAll('button,a,span,div,label,b,strong'), i;
    for (i = 0; i < els.length; i++) {
      var el = els[i];
      if (el === fx || el.contains(fx) || fx.contains(el)) continue;
      if (String(el.textContent || '').replace(/\s+/g, ' ').trim() !== prev) continue;
      if (el.querySelector('input,select,button,a')) continue;
      el.style.display = 'none';
      el.setAttribute('data-s36-hid', '1');
    }
  }
  function lock() {
    if (!session) return;
    var fx = document.getElementById('mAFixed'), sel = document.getElementById('mA');
    if (!fx) return;
    if (String(fx.textContent || '').trim() !== session) { fx.textContent = session; mine = session; }
    if (fx.style.display === 'none') fx.style.display = '';
    if (sel && sel.style.display !== 'none') sel.style.display = 'none';
    hidePrev(fx, sel);
    /* وميض كارت منطقة تانية (كارت ١٣٨ اللي كان بيظهر لحظة أول بحث) */
    try {
      var mi = document.getElementById('mInfo'), pv = prevText(sel);
      if (mi && pv && pv !== session && (mi.textContent || '').indexOf(pv) > -1) mi.textContent = '';
    } catch (e) { }
  }
  function watch() {
    try {
      var wrap = document.getElementById('mapWrap');
      if (!wrap || wrap.__s36obs) return;
      wrap.__s36obs = 1;
      new MutationObserver(function () { lock(); }).observe(wrap, { childList: true, subtree: true });
    } catch (e) { }
  }
  function wrapFn(name, after) {
    var f = window[name];
    if (typeof f !== 'function' || f.__s36) return false;
    var w = function (nm) {
      var r = f.apply(this, arguments);
      try { after(nm); } catch (e) { }
      return r;
    };
    w.__s36 = 1; window[name] = w; return true;
  }
  function setSession(nm) {
    if (is36(nm)) { session = String(nm).trim(); inject(); watch(); lock(); setTimeout(lock, 150); setTimeout(lock, 600); setTimeout(lock, 1400); }
    else if (nm != null && String(nm).trim()) { session = null; }
  }
  function fixWord(num) {
    try {
      var mi = document.getElementById('mInfo');
      if (!mi || !session || !num) return;
      var t = mi.textContent || '';
      if (t.indexOf(' - قطعة ' + num) < 0) return;
      var walk = document.createTreeWalker(mi, NodeFilter.SHOW_TEXT, null), n;
      while ((n = walk.nextNode())) {
        if (n.nodeValue && n.nodeValue.indexOf(' - قطعة ' + num) > -1) n.nodeValue = n.nodeValue.replace(' - قطعة ' + num, ' - عمارة ' + num);
      }
    } catch (e) { }
  }
  /* ---- سباق التحميل (عيب عام، مش ٣٦ بس) ----
     لو العميل كتب رقم وضغط بحث وبيانات المنطقة لسه بتتحمّل، البحث كان بيحلّ في
     أول منطقة في القايمة (منطقة ١٣٨ عمارة). بنقفل خانة الرقم وزرار البحث طول
     ما التحميل شغال، وبنمنع أي بحث قبل كده من الأساس. */
  var LOAD_SINCE = 0;
  function loadingNow() {
    try {
      if (document.getElementById('pmFullBn')) return true;
      var mi = document.getElementById('mInfo');
      if (mi && /بنجيب/.test(mi.textContent || '')) return true;
      var md = document.getElementById('mDesc');
      if (md && /بنجيب/.test(md.textContent || '')) return true;
      if (window.__pmFizBusy) return true;
      return false;
    } catch (e) { return false; }
  }
  function findBtn() {
    try {
      return document.querySelector('#mapWrap button[onclick="premMapFind()"]') ||
        Array.prototype.filter.call(document.querySelectorAll('#mapWrap button'), function (b) {
          return String(b.textContent || '').trim() === 'بحث';
        })[0] || null;
    } catch (e) { return null; }
  }
  function gate() {
    var n = document.getElementById('mN'), b = findBtn();
    if (!n && !b) { LOAD_SINCE = 0; return; }
    var ld = loadingNow();
    if (ld && !LOAD_SINCE) LOAD_SINCE = Date.now();
    if (!ld) LOAD_SINCE = 0;
    var stuck = LOAD_SINCE && (Date.now() - LOAD_SINCE > 20000);   /* مايقفلش للأبد */
    var dis = ld && !stuck;
    if (n && n.disabled !== dis) n.disabled = dis;
    if (b && b.disabled !== dis) {
      b.disabled = dis;
      b.style.opacity = dis ? '0.45' : '';
      b.style.pointerEvents = dis ? 'none' : '';
    }
    var hint = document.getElementById('s36wait');
    if (dis) {
      if (!hint && n && n.parentNode) {
        hint = document.createElement('div');
        hint.id = 's36wait';
        hint.style.cssText = 'flex:1 1 100%;font-size:11.5px;color:#e6c36a;font-weight:800;margin-top:2px';
        hint.textContent = 'بنجيب بيانات المنطقة… استنى ثانية والبحث هيتفعّل لوحده';
        n.parentNode.appendChild(hint);
      }
    } else if (hint) { try { hint.remove(); } catch (e) { } }
  }
  function install() {
    wrapFn('pmSocOpen', setSession);
    wrapFn('pmSocArea', setSession);
    var find = window.premMapFind;
    if (typeof find === 'function' && !find.__s36) {
      var wf = function () {
        /* ممنوع أي بحث والبيانات لسه بتتحمّل — ولا منطقة افتراضية */
        if (loadingNow()) {
          var m0 = document.getElementById('mMsg');
          if (m0) m0.textContent = 'استنى ثانية، بنجيب بيانات المنطقة…';
          return;
        }
        if (session) {
          lock();
          var n = document.getElementById('mN');
          var num = n ? String(n.value || '').trim() : '';
          if (num) {
            var p = ptsFor(session) || [];
            var has = p.some(function (q) { return String(q[0]) === num; });
            if (!has) {
              var m = document.getElementById('mMsg');
              if (m) m.textContent = 'مفيش عمارة رقم ' + num + ' في ' + session;
              return;
            }
            if (typeof window.premFindInZone === 'function') {
              var r = window.premFindInZone(session, num);
              /* كارت العمارة لازم يقول «عمارة» مش «قطعة»: pmBldg مش عارف مناطق ٣٦ */
              setTimeout(function () { fixWord(num); }, 30);
              setTimeout(function () { fixWord(num); }, 400);
              return r;
            }
          }
        }
        return find.apply(this, arguments);
      };
      wf.__s36 = 1; window.premMapFind = wf;
    }
  }
  /* الدوال بتتعرّف مع تحميل الباندلات، فبنركّب الوصفة كذا مرة */
  install();
  var tries = 0;
  var iv = setInterval(function () {
    tries++; install(); inject(); gate();
    if (session) lock();
    if (tries > 40) clearInterval(iv);
  }, 500);
  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t && t.id === 'mA') {
      var txt = '';
      try { txt = String((t.options[t.selectedIndex] || {}).text || '').replace(/^؟ /, '').trim(); } catch (e) { }
      if (!(session && txt === session)) session = null;
    }
  }, true);
  document.addEventListener('click', function () { if (session) setTimeout(lock, 200); }, true);
})();
