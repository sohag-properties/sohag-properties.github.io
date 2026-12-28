/* soc36-lock.js — حارس بانل الخريطة لكروت العمارات (٢٨ ديسمبر ٢٠٢٦، ستيدج فقط)
   ---------------------------------------------------------------------------
   ١) القفل: البحث مقفول على الكارت اللي دخلت منه (قاعدة المالك)، وأرقام عمارات
      مجاورة ٣٦ (٩١ إسكان + ١٢ بندق) متوفرة للبحث من الكادفيكس المصحّح.
   ٢) الستارة: أول ما كارت يتفتح، بانل الخريطة بيتخبّي فورًا وبيتعرض مكانه
      «بنجيب بيانات المنطقة…»، وميتعرضش تاني إلا لما اللي وصل يخص المنطقة
      المفتوحة. كده مفيش بيانات منطقة قديمة (زي «منطقة ١٣٨ عمارة») تبان.
   ٣) الإشارة: window.__soc36Ready / window.__socReady = true لما البيانات
      المطابقة تبقى معروضة، وfalse قبل كده.
   ٤) مفيش أي نداء لمنطقة افتراضية: البحث بيتنفذ على المنطقة المفتوحة بس،
      ولو الزرار أو البيانات لسه مش جاهزين بيقول «استنى ثانية».
   --------------------------------------------------------------------------- */
(function () {
  'use strict';
  var Z = {
    'إسكان اجتماعي مجاورة 36': ['إسكان اجتماعي مجاورة 36', 'عماير مجاورة 36'],
    'عماير مجاورة 36': ['عماير مجاورة 36', 'إسكان اجتماعي مجاورة 36'],
    'عمارات البندق مجاورة 36': ['عمارات البندق مجاورة 36'],
    'مجاورة 36': ['إسكان اجتماعي مجاورة 36', 'عماير مجاورة 36']
  };
  function is36(n) { return !!Z[String(n == null ? '' : n).trim()]; }
  function norm(s) {
    return String(s == null ? '' : s)
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
      .replace(/[\u0623\u0625\u0622]/g, '\u0627').replace(/\u0649/g, '\u064a')
      .replace(/\s+/g, ' ').trim();
  }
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
        if (cur && cur.length >= 12) return;
        var p = ptsFor(n); if (p && p.length) P[n] = p;
      });
    } catch (e) { }
  }

  var openZone = null, ready = false;

  function setReady(v) {
    ready = !!v;
    window.__socReady = ready;
    window.__soc36Ready = !!(ready && openZone && is36(openZone));
  }

  /* ---- الستارة (CSS): بتتطبق على أي عنصر جديد فورًا، فبتسبق رسم الهيدر ---- */
  /* بنخبّي كل عنصر نصي جوه #mapWrap، وبنسيب الكانفس/الـSVG وأي حاوية جواهم ظاهرة.
     قاعدتين منفصلتين: لو المتصفح ميعرفش :has() القاعدة التانية بس هي اللي تتجاهل،
     والقاعدة الأولى (البانلات) تفضل شغالة. */
  var CSS_IDS = 'html.s36wait #mInfo,html.s36wait #mDesc,html.s36wait #mCard{visibility:hidden !important}';
  var CSS_HAS = 'html.s36wait #mapWrap *:not(canvas):not(svg):not(:has(canvas)):not(:has(svg)){visibility:hidden !important}';
  var CSS_OLD = 'html.s36wait #mapWrap>div{visibility:hidden !important}';
  var WAIT_SINCE = 0;
  function ensureCss() {
    if (document.getElementById('s36css')) return;
    try {
      var hasOk = true;
      try { hasOk = !!(window.CSS && CSS.supports && CSS.supports('selector(:has(*))')); } catch (e0) { hasOk = false; }
      var st = document.createElement('style');
      st.id = 's36css';
      st.textContent = CSS_IDS + '\n' + (hasOk ? CSS_HAS : CSS_OLD);
      (document.head || document.documentElement).appendChild(st);
    } catch (e) { }
  }
  function showWait(on) {
    ensureCss();
    var h = document.documentElement;
    if (on) {
      if (!WAIT_SINCE) WAIT_SINCE = Date.now();
      h.classList.add('s36wait');
      if (!document.getElementById('s36wait')) {
        var n = document.createElement('div');
        n.id = 's36wait';
        n.style.cssText = 'margin:8px 0;background:#13233b;border:1px solid #c9a24a55;color:#e6c36a;border-radius:12px;padding:10px 12px;font:800 13px Cairo,sans-serif;text-align:center';
        n.textContent = 'بنجيب بيانات المنطقة…';
        var w = document.getElementById('mapWrap');
        if (w && w.parentNode) w.parentNode.insertBefore(n, w); else document.body.appendChild(n);
      }
    } else {
      WAIT_SINCE = 0;
      h.classList.remove('s36wait');
      var e = document.getElementById('s36wait');
      if (e) { try { e.remove(); } catch (x) { } }
    }
  }
  function panelText() {
    var t = '';
    ['mInfo', 'mDesc', 'mCard'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) t += ' ' + (el.textContent || '');
    });
    /* باقي أولاد #mapWrap — من غير صف البحث (السيليكت جواه أسماء كل المناطق) */
    var w = document.getElementById('mapWrap');
    if (w) {
      for (var i = 0; i < w.children.length; i++) {
        var ch = w.children[i];
        if (!ch || ch.id === 's36wait') continue;
        try { if (ch.querySelector && ch.querySelector('#mA')) continue; } catch (e) { }
        t += ' ' + (ch.textContent || '');
      }
    }
    return norm(t);
  }
  function prevZoneName() {
    try {
      var sel = document.getElementById('mA');
      return sel ? String((sel.options[sel.selectedIndex] || {}).text || '').replace(/^؟ /, '').trim() : '';
    } catch (e) { return ''; }
  }
  /* هل اللي معروض في البانل يخص المنطقة المفتوحة؟ */
  function panelMatches() {
    var txt = panelText();
    if (!txt) return false;
    var pv = norm(prevZoneName());
    if (pv && pv !== norm(openZone) && txt.indexOf(pv) > -1) return false;
    if (openZone && txt.indexOf(norm(openZone)) > -1) return true;
    if (!document.getElementById('pmFullBn') && !/بنجيب/.test(txt)) return true;
    return false;
  }
  function evaluate() {
    if (!openZone) { setReady(true); showWait(false); return; }
    var ok = panelMatches();
    if (!ok && WAIT_SINCE && Date.now() - WAIT_SINCE > 20000) ok = true;  /* مايعلّقش للأبد */
    setReady(ok);
    showWait(!ok);
  }

  /* ---- القفل ---- */
  function lock() {
    if (!openZone) return;
    var fx = document.getElementById('mAFixed'), sel = document.getElementById('mA');
    if (!fx) return;
    if (String(fx.textContent || '').trim() !== openZone) fx.textContent = openZone;
    if (fx.style.display === 'none') fx.style.display = '';
    if (sel && sel.style.display !== 'none') sel.style.display = 'none';
    hidePrev(fx, sel);
  }
  function hidePrev(fx, sel) {
    var pv = prevZoneName();
    if (!pv || pv === openZone) return;
    var scope = document.getElementById('mapWrap') || document.body;
    var els = scope.querySelectorAll('button,a,span,div,label,b,strong'), i;
    for (i = 0; i < els.length; i++) {
      var el = els[i];
      if (el === fx || el.id === 's36curtain' || el.contains(fx) || fx.contains(el)) continue;
      if (String(el.textContent || '').replace(/\s+/g, ' ').trim() !== pv) continue;
      if (el.querySelector('input,select,button,a')) continue;
      el.style.display = 'none';
      el.setAttribute('data-s36-hid', '1');
    }
  }

  function watch() {
    try {
      var wrap = document.getElementById('mapWrap');
      if (!wrap || wrap.__s36obs) return;
      wrap.__s36obs = 1;
      new MutationObserver(function () { lock(); evaluate(); }).observe(wrap, { childList: true, subtree: true, characterData: true });
    } catch (e) { }
  }

  function openCard(nm) {
    if (nm == null || !String(nm).trim()) return;
    openZone = String(nm).trim();
    setReady(false);
    showWait(true);
    lock();
    watch();
    inject();
  }
  function wrapFn(name) {
    var f = window[name];
    if (typeof f !== 'function' || f.__s36) return;
    var w = function (nm) { try { openCard(nm); } catch (e) { } return f.apply(this, arguments); };
    w.__s36 = 1; window[name] = w;
  }

  function install() {
    wrapFn('pmSocOpen');
    wrapFn('pmSocArea');
    var find = window.premMapFind;
    if (typeof find === 'function' && !find.__s36) {
      var wf = function () {
        var n = document.getElementById('mN');
        var num = n ? String(n.value || '').trim() : '';
        if (!ready) {
          var m0 = document.getElementById('mMsg');
          if (m0) m0.textContent = 'استنى ثانية، بنجيب بيانات المنطقة…';
          return;   /* ممنوع أي منطقة افتراضية */
        }
        if (openZone && num) {
          var p = ptsFor(openZone);
          if (p && !p.some(function (q) { return String(q[0]) === num; })) {
            var m1 = document.getElementById('mMsg');
            if (m1) m1.textContent = 'مفيش عمارة رقم ' + num + ' في ' + openZone;
            return;
          }
          if (typeof window.premFindInZone === 'function') {
            var r = window.premFindInZone(openZone, num);
            setTimeout(function () { fixWord(num); }, 30);
            setTimeout(function () { fixWord(num); }, 400);
            return r;
          }
        }
        if (!openZone) return find.apply(this, arguments);
        return;   /* فيه كارت مفتوح: ممنوع الفولباك على القايمة */
      };
      wf.__s36 = 1; window.premMapFind = wf;
    }
  }
  function fixWord(num) {
    try {
      var mi = document.getElementById('mInfo');
      if (!mi || !openZone || !num) return;
      if ((mi.textContent || '').indexOf(' - قطعة ' + num) < 0) return;
      var walk = document.createTreeWalker(mi, NodeFilter.SHOW_TEXT, null), n;
      while ((n = walk.nextNode())) {
        if (n.nodeValue && n.nodeValue.indexOf(' - قطعة ' + num) > -1) n.nodeValue = n.nodeValue.replace(' - قطعة ' + num, ' - عمارة ' + num);
      }
    } catch (e) { }
  }

  install();
  var tries = 0;
  var iv = setInterval(function () {
    tries++; install(); inject(); watch(); lock(); evaluate();
    if (tries > 60) clearInterval(iv);
  }, 200);
  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t && t.id === 'mA') {
      var txt = '';
      try { txt = String((t.options[t.selectedIndex] || {}).text || '').replace(/^؟ /, '').trim(); } catch (e) { }
      if (!(openZone && txt === openZone)) { openZone = null; setReady(true); showWait(false); }
    }
  }, true);
  document.addEventListener('click', function () { if (openZone) setTimeout(function () { lock(); evaluate(); }, 150); }, true);
  window.__soc36Reset = function () { openZone = null; setReady(true); showWait(false); };
})();
