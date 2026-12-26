/* 876: (١) الرجوع التاني يفتح ديالوج الخروج في كل السيناريوهات — حتى لو الضغطتين ورا بعض
   (٢) شريط «الأقسام — ...» يطابق القائمة المعروضة دايمًا (كان بيتغيّر بالكليك بس) */
(function () {
  'use strict';
  if (window.__nav876) return;
  window.__nav876 = 1;

  var MODS = ['imageGalleryModal', 'videoPlayerModal', 'clientSubmitModal', 'propertyModal', 'demandAlertModal', 'deleteConfirmModal', 'premSubModal'];

  function vis(el) {
    if (!el) return false;
    if (el.classList && el.classList.contains('hidden')) return false;
    var s;
    try { s = getComputedStyle(el); } catch (e) { return false; }
    return s.display !== 'none' && s.visibility !== 'hidden';
  }
  function anyModal() {
    for (var i = 0; i < MODS.length; i++) { if (vis(document.getElementById(MODS[i]))) return true; }
    return false;
  }
  function dialogShown() {
    return vis(document.getElementById('sohagExitModal')) || vis(document.getElementById('exitConfirmModal'));
  }

  /* ===== (١) مزامنة الشريط مع القائمة ===== */
  function keyList() {
    var out = ['latest'];
    try {
      var k = (typeof window.__activeSectionKeys === 'function') ? window.__activeSectionKeys() : [];
      for (var i = 0; i < k.length; i++) { if (k[i] !== 'wholesale') out.push(k[i]); }
    } catch (e) {}
    out.push('wholesale');
    return out;
  }
  function syncLabel() {
    try {
      var lbl = document.getElementById('v3secLbl');
      if (!lbl) return;
      var items = [].slice.call(document.querySelectorAll('#v3secMenu .sec-dd-item'));
      if (!items.length) return;
      var cur = (typeof currentTab !== 'undefined') ? currentTab : 'latest';
      var ks = keyList(), idx = ks.indexOf(cur);
      if (idx < 0 || idx >= items.length) idx = 0;
      var txt = (items[idx].textContent || '').replace(/\s+/g, ' ').trim();
      if (!txt) return;
      var want = 'الأقسام — ' + txt;
      if ((lbl.textContent || '').replace(/\s+/g, ' ').trim() !== want) lbl.textContent = want;
      for (var i = 0; i < items.length; i++) { items[i].classList.toggle('active', i === idx); }
    } catch (e) {}
  }
  window.__syncSec876 = syncLabel;

  function wrapSwitch() {
    var f = window.switchTab;
    if (typeof f !== 'function' || f.__sync876) return false;
    var w = function () {
      var r = f.apply(this, arguments);
      try { syncLabel(); } catch (e) {}
      return r;
    };
    w.__sync876 = 1;
    window.switchTab = w;
    return true;
  }

  /* ===== (٢) ديالوج الخروج على الرجوع التاني ===== */
  /* 876ب: نعلّم أي رجوع بيجي من كود التطبيق (إقفال مودال) عشان يتفرّق عن رجوع المستخدم */
  if (!window.__nav876ProgWrapped) {
    window.__nav876ProgWrapped = 1;
    try {
      var _b = history.back.bind(history), _g = history.go.bind(history);
      history.back = function () { window.__nav876Prog = Date.now(); return _b(); };
      history.go = function () { window.__nav876Prog = Date.now(); return _g.apply(null, arguments); };
    } catch (e) {}
  }

  var lastPop = 0, modalAtBack = false, armed = false;

  window.__nav876pops = 0;
  window.addEventListener('popstate', function () {
    window.__nav876pops++;
    modalAtBack = anyModal();
    var now = Date.now();
    var fast = (now - lastPop) < 900;
    lastPop = now;
    setTimeout(function () {
      try {
        syncLabel();
        if (modalAtBack) return;      /* الضغطة قفلت مودال — مش خروج */
        if (anyModal()) return;       /* لسه مودال مفتوح */
        if (dialogShown()) return;    /* الديالوج ظاهر خلاص */
        var st = history.state || {};
        if (!(fast || st.__trap || st.__navGuard || st.navRoot)) return;
        if (typeof window.showExitConfirmModal === 'function') window.showExitConfirmModal();
      } catch (e) {}
    }, fast ? 320 : 430);
  }, true);

  /* أول ما المستخدم يخرج من الديالوج بـ«لا» نرجّع تأمين المدخل */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.id === 'exitConfirmNo') { setTimeout(function () { syncLabel(); }, 60); }
  }, true);

  function boot() {
    wrapSwitch();
    syncLabel();
    setTimeout(function () { wrapSwitch(); syncLabel(); }, 700);
    setTimeout(function () { wrapSwitch(); syncLabel(); }, 2000);
    setTimeout(function () { wrapSwitch(); syncLabel(); }, 4000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () { setTimeout(boot, 250); });
})();
