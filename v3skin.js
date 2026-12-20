/* v3skin.js — سكربت واحد لتصميم المالك (v3.html) جوه التطبيق.
   مفيش setInterval بيعدّل مقاسات ولا كتابة inline متكررة. سلايدر واحد بمؤقت واحد للتبديل بس. */
(function () {
  'use strict';
  var THEMES = ['royal-navy', 'obsidian-gold', 'emerald-luxe', 'charcoal-bronze'];
  var LABELS = { 'royal-navy': 'كحلي ذهبي ملكي', 'obsidian-gold': 'أسود أوبسيديان', 'emerald-luxe': 'زمردي فاخر', 'charcoal-bronze': 'فحمي برونزي' };
  var DOTS = { 'royal-navy': 'linear-gradient(135deg,#0B1626,#E6C36A)', 'obsidian-gold': 'linear-gradient(135deg,#09090B,#F0C45C)', 'emerald-luxe': 'linear-gradient(135deg,#05201A,#E2C275)', 'charcoal-bronze': 'linear-gradient(135deg,#16181D,#D99B66)' };
  var SEC = [
    { id: 'all', label: 'الكل', cat: 'latest', svg: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>', word: '' },
    { id: 'apts', label: 'الوحدات السكنية', cat: 'apartments', svg: '<path d="M4 21V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v16"/><path d="M9 8h2M13 8h2M9 12h2M13 12h2M10 21v-4h4v4"/>', word: 'شقق' },
    { id: 'land', label: 'الأراضي', cat: 'lands', svg: '<path d="M3 17l6-6 4 4 8-8"/><path d="M3 21h18"/>', word: 'أرض' },
    { id: 'shops', label: 'الوحدات التجارية والإدارية', cat: 'commercial', svg: '<path d="M3 9l1.5-5h15L21 9"/><path d="M4 9h16v11H4z"/>', word: 'محل' },
    { id: 'villas', label: 'المنازل والفيلات', cat: 'houses', svg: '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>', word: 'فيلا' },
    { id: 'wholesale', label: 'سوق الجملة', cat: 'wholesale', svg: '<path d="M3 21h18M5 18h14M12 3l7 5H5l7-5zM7 8v10M17 8v10"/>' },
    { id: 'landmarks', label: 'المعالم', svg: '<path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>', tab: 'landmarks' },
    { id: 'map', label: 'الخريطة', svg: '<path d="M3 7l6-3 6 3 6-3v13l-6 3-6-3-6 3z"/>', tab: 'citymap' }
  ];

  function arNum(v){return String(v==null?'':v).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d]})}
  var TYPE_AR = { compounds: 'كمبوندات', houses: 'منازل وبيوت', lands: 'أراضي', flats: 'وحدات سكنية', villas: 'فيلات', shops: 'وحدات تجارية', apartments: 'شقق', factories: 'مصانع', malls: 'مولات تجارية' };
  function typeTxt(it) {
    var v = it.type || it.category || '';
    var k = String(v).trim().toLowerCase();
    if (TYPE_AR[k]) return TYPE_AR[k];
    if (/[\u0600-\u06FF]/.test(String(v))) return String(v);
    return 'عرض';
  }
  function priceTxt(it) {
    if (window.priceVisible && !window.priceVisible()) return 'السعر للعملاء المسجلين';
    var v = it.totalPrice || it.price || it.unitTotal || 0;
    var n = Number(v);
    if (!n) return 'حسب الإعلان';
    try { return n.toLocaleString('ar-EG') + ' ج.م'; } catch (e) { return n + ' ج.م'; }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }
  function runSec(s) {
    try {
      if (s.tab) { switchTab(s.tab); return; }
      if (s.cat) { switchTab(s.cat); return; }
      switchTab('latest');
      var f = document.getElementById('searchInput');
      if (f) {
        f.value = s.word || '';
        try { f.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
      }
    } catch (e) {}
  }

  /* ===== الثيمات والوضع ===== */
  function setTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('v3theme', t); } catch (e) {}
    var p = document.getElementById('v3pop'); if (p) p.classList.remove('open');
  }
  function toggleMode() {
    var h = document.documentElement;
    var nx = h.getAttribute('data-mode') === 'light' ? 'dark' : 'light';
    h.setAttribute('data-mode', nx);
    try { localStorage.setItem('v3mode', nx); } catch (e) {}
    var b = document.getElementById('v3modeBtn');
    if (b) b.innerHTML = nx === 'light'
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    if (b) b.title = nx === 'light' ? 'الوضع الليلي' : 'الوضع النهاري';
  }

  /* ===== حالة الدخول في الهيدر + تحديث الصفحة بعد التسجيل من غير reload ===== */
  function syncAuth() {
    var l = document.getElementById('v3Login'), r = document.getElementById('v3Reg');
    if (!l || !r) return;
    var c = (window.custGet ? window.custGet() : null);
    if (c) {
      l.textContent = 'خروج';
      l.onclick = function () {
        try { window.custLogout(); } catch (e) {}
        syncAuth(); refreshAfterAuth();
        setTimeout(function () { syncAuth(); refreshAfterAuth(); }, 250);
      };
      r.style.display = 'none';
      l.title = c.name ? ('مسجّل: ' + c.name) : 'خروج';
    } else {
      l.textContent = 'تسجيل الدخول';
      l.onclick = function () { accountsSheet('login'); };
      r.style.display = '';
      r.onclick = function () { accountsSheet('reg'); };
      l.title = '';
    }
  }

  /* بعد الخروج: مفيش أي رقم سعر ولا ج.م في الـDOM ولا في أي attribute */
  function scrubPriceDom() {
    try {
      if (window.priceVisible && window.priceVisible()) return;
      var pat = /[0-9\u0660-\u0669][0-9\u0660-\u0669.,\u066B\u066C\s]*(ج\.م|جنيه)/;
      var attrs = ['title', 'aria-label', 'data-price', 'data-totalprice', 'data-price-txt'];
      [].slice.call(document.querySelectorAll('[title],[aria-label],[data-price],[data-totalprice],[data-price-txt]')).forEach(function (e) {
        attrs.forEach(function (a) { var v = e.getAttribute(a); if (v && pat.test(v)) e.removeAttribute(a); });
      });
      [].slice.call(document.querySelectorAll('.hb-pr,.hs-price,.v3-price,[data-price-txt],.pv-badge,.priceTxt')).forEach(function (e) {
        var tx = e.textContent || '';
        if (pat.test(tx) && !/العملاء المسجلين/.test(tx)) e.textContent = 'السعر للعملاء المسجلين';
      });
    } catch (e) {}
  }
  window.scrubPriceDom = scrubPriceDom;
  function refreshAfterAuth() {
    try { var h = document.getElementById('v3hero'); if (h && h.parentNode) h.parentNode.removeChild(h); } catch (e) {}
    try { buildHero(); } catch (e) {}
    try { if (window.handleSearchFilter) window.handleSearchFilter(); } catch (e) {}
    try { if (window.__home) { if (window.__home.invalidate) window.__home.invalidate(); if (window.__home.render) window.__home.render(); } } catch (e) {}
    try { if (window.renderHome) window.renderHome(); } catch (e) {}
    try { syncAuth(); } catch (e) {}
    try { scrubPriceDom(); } catch (e) {}
  }
  window.v3RefreshAuth = refreshAfterAuth;

  /* ===== الهيدر ===== */
  function buildHeader() {
    var hdr = document.querySelector('header.bg-navy-900');
    if (!hdr || document.getElementById('v3hdr')) return;
    var d = document.createElement('div');
    d.id = 'v3hdr';
    d.innerHTML =
      '<div class="brand-row"><div class="logo-big"><img src="icon-header-gold.png?v=2" alt="بوابة سوهاج العقارية" width="60" height="60" decoding="async"></div><div class="brand-text">' +
        '<div class="brand-title">بوابة سوهاج العقارية</div>' +
        '<div class="brand-sub">إدارة أ / محمد على ابوالحمد</div></div></div>' +
      '<div class="auth-row">' +
        '<button type="button" class="auth-btn auth-login" id="v3Login">تسجيل الدخول</button>' +
        '<button type="button" class="auth-btn auth-reg" id="v3Reg">التسجيل</button></div>' +
      '<div class="auth-row trio-row">' +
        '<button type="button" class="auth-btn" id="v3Co">الشركات</button>' +
        '<button type="button" class="auth-btn" id="v3Opp">فرصة</button>' +
        '<button type="button" class="auth-btn auth-trio-long" id="v3Inst">وحدات سكنية بالتقسيط</button></div>' +
      '<button type="button" class="gold-bar" id="v3Gold">' +
        '<svg class="gold-crown" viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h18l-1.5-10-4.8 4L12 5l-2.7 7-4.8-4L3 18zm1 2a1 1 0 0 0 1 1h14a1 1 0 1 0 0-2H5a1 1 0 0 0-1 1z"/></svg>' +
        '<span>القسم الذهبي</span></button>';
    hdr.insertBefore(d, hdr.firstChild);
    document.getElementById('v3Gold').onclick = function () { if (window.premOpen) window.premOpen(); };
    document.getElementById('v3Login').onclick = function(){ accountsSheet('login'); };
    document.getElementById('v3Reg').onclick = function(){ accountsSheet('reg'); };
    try{ var __tr=document.querySelector('#v3hdr .trio-row'); if(__tr){ __tr.style.setProperty('grid-template-columns','1fr 1fr 1fr','important'); __tr.style.setProperty('display','grid','important'); } }catch(e){}
    var __co=document.getElementById('v3Co'); if(__co) __co.onclick=function(){ try{ if(typeof window.coOpen==='function') window.coOpen(); }catch(e){} };
    var __op=document.getElementById('v3Opp'); if(__op) __op.onclick=function(){ try{ if(typeof window.switchTab==='function') window.switchTab('opportunity'); }catch(e){} };
    var __in=document.getElementById('v3Inst'); if(__in) __in.onclick=function(){ try{ if(typeof window.instOpen==='function') window.instOpen(); }catch(e){} };
    syncAuth();
  }

  /* ===== شيت حساب العميل: رقم تليفون + اسم + PIN (تسجيل/دخول) ===== */
  function accShell(mode) {
    var c = window.custGet ? window.custGet() : null;
    if (c && window.priceVisible && window.priceVisible()) {
      return '<div class="v3SoonCard">' +
        '<div class="v3SoonIc"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/><path d="M4 21a8 8 0 0 1 16 0"/></svg></div>' +
        '<div class="v3SoonT">أهلاً ' + (c.name || '') + '</div>' +
        '<div class="v3SoonS">مسجّل برقم ' + (c.phone || '') + '<br>السعر ظاهر لك في كل الإعلانات.</div>' +
        '<button type="button" class="v3SoonB" id="v3CustOut">تسجيل خروج</button>' +
        '<button type="button" class="v3SoonB" id="v3SoonX" style="margin-top:8px;background:transparent;border:1px solid var(--accent-border);color:var(--text-main)">رجوع</button></div>';
    }
    var reg = mode === 'reg';
    return '<div class="v3SoonCard">' +
      '<div class="v3SoonIc"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/><path d="M4 21a8 8 0 0 1 16 0"/></svg></div>' +
      '<div class="v3SoonT">' + (reg ? 'تسجيل عميل جديد' : 'تسجيل الدخول') + '</div>' +
      '<div class="v3SoonS">برقم تليفونك. السعر بيظهر للعملاء المسجلين.</div>' +
      (reg ? '<input id="v3CustName" class="v3Inp" placeholder="الاسم" autocomplete="name">' : '') +
      '<input id="v3CustPhone" class="v3Inp" inputmode="numeric" placeholder="رقم التليفون (01xxxxxxxxx)" autocomplete="tel">' +
      '<input id="v3CustPin" class="v3Inp" inputmode="numeric" maxlength="4" placeholder="PIN ٤ أرقام" autocomplete="off">' +
      '<div id="v3CustMsg" class="v3CustMsg"></div>' +
      '<button type="button" class="v3SoonB" id="v3CustGo">' + (reg ? 'تسجيل' : 'دخول') + '</button>' +
      '<button type="button" class="v3SoonB" id="v3CustSwap" style="margin-top:8px;background:transparent;border:1px solid var(--accent-border);color:var(--text-main)">' + (reg ? 'عندي حساب — دخول' : 'معنديش حساب — تسجيل') + '</button>' +
      '<button type="button" class="v3SoonB" id="v3SoonX" style="margin-top:8px;background:transparent;border:0;color:var(--text-muted);font-weight:700">رجوع</button></div>';
  }

  function accountsSheet(mode) {
    var d = document.getElementById('v3Soon');
    if (!d) {
      d = document.createElement('div');
      d.id = 'v3Soon';
      document.body.appendChild(d);
    }
    d.className = 'open';
    d.innerHTML = accShell(mode);
    var msg = function (t, ok) { var m = document.getElementById('v3CustMsg'); if (m) { m.textContent = t || ''; m.style.color = ok ? '#86efac' : '#fca5a5'; } };
    var close = function () { d.classList.remove('open'); };
    d.onclick = function (e) { if (e.target === d) close(); };
    var x = document.getElementById('v3SoonX'); if (x) x.onclick = close;
    var out = document.getElementById('v3CustOut');
    if (out) out.onclick = function () { try { window.custLogout(); } catch (e) {} close(); try { switchTab('latest'); } catch (e) {} };
    var swap = document.getElementById('v3CustSwap');
    if (swap) swap.onclick = function () { accountsSheet(mode === 'reg' ? 'login' : 'reg'); };
    var go = document.getElementById('v3CustGo');
    if (go) go.onclick = function () {
      var ph = (document.getElementById('v3CustPhone') || {}).value || '';
      var pin = (document.getElementById('v3CustPin') || {}).value || '';
      var nm = (document.getElementById('v3CustName') || {}).value || '';
      var r = (mode === 'reg') ? window.custRegister(ph, nm, pin) : window.custLogin(ph, pin);
      if (!r.ok) { msg(r.msg); return; }
      msg('تم ✓', true);
      setTimeout(function () { close(); refreshAfterAuth(); }, 400);
    };
  }
  window.v3AccountsSheet = accountsSheet;

  /* ===== قايمة الأقسام ===== */
  function buildSections() {
    var hdr = document.querySelector('header.bg-navy-900');
    if (!hdr || document.getElementById('v3sec')) return;
    var w = document.createElement('div');
    w.id = 'v3sec';
    w.innerHTML =
      '<button type="button" class="sec-dd-trigger" id="v3secBtn"><span class="sec-dd-left">' +
        '<span class="glass-ic" id="v3secIc"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">' + SEC[0].svg + '</svg></span>' +
        '<span id="v3secLbl">الأقسام — الكل</span></span>' +
        '<svg class="sec-dd-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 9l6 6 6-6"/></svg></button>' +
      '<div class="sec-dd-menu" id="v3secMenu"></div>';

    hdr.parentNode.insertBefore(w, hdr.nextSibling);
    document.getElementById('v3secMenu').innerHTML =
      '<div class="v3-search-row"><input type="text" id="v3Search" autocomplete="off" spellcheck="false" placeholder="ابحث بالمجاورة، الكمبوند، المول، المساحة أو الكود..."></div>' +
      SEC.map(function (s, i) {
      return '<button type="button" class="sec-dd-item' + (i === 0 ? ' active' : '') + '" data-i="' + i + '">' +
        '<span class="glass-ic" style="width:30px;height:30px;border-radius:9px">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">' + s.svg + '</svg></span>' +
        '<span>' + s.label + '</span></button>';
    }).join('');
    /* بحث حقيقي جوه قائمة الأقسام — بيكتب في نفس #searchInput اللي التطبيق بيسمع منه */
    var v3s = document.getElementById('v3Search');
    if (v3s) {
      v3s.addEventListener('input', function () {
        try {
          if (typeof currentTab !== 'undefined' && currentTab !== 'latest' && typeof switchTab === 'function') switchTab('latest');
          var f = document.getElementById('searchInput');
          if (f) { f.value = v3s.value; f.dispatchEvent(new Event('input', { bubbles: true })); }
        } catch (e) {}
      });
    }
    document.getElementById('v3secBtn').onclick = function () { w.classList.toggle('open'); };
    document.getElementById('v3secMenu').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.sec-dd-item') : null;
      if (!b) return;
      var s = SEC[+b.dataset.i];
      document.getElementById('v3secLbl').textContent = 'الأقسام — ' + s.label;
      document.getElementById('v3secIc').innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">' + s.svg + '</svg>';
      [].slice.call(document.querySelectorAll('#v3secMenu .sec-dd-item')).forEach(function (el) {
        el.classList.toggle('active', el === b);
      });
      w.classList.remove('open');
      runSec(s);
    });
  }

  /* ===== سلايدر أحدث 5 ===== */
  function allProps() {
    var list = null;
    try { if (typeof properties !== 'undefined' && properties) list = properties; } catch (e) {}
    if (!list) list = window.properties;
    if (!list || !list.length) { try { list = JSON.parse(localStorage.getItem('abuelhamd_properties') || '[]'); } catch (e) { list = []; } }
    return list || [];
  }
  function stamp(it) {
    var v = it.createdAt || it.created_at || it.ts || it.date || 0;
    var n = typeof v === 'number' ? v : Date.parse(v);
    return isNaN(n) ? 0 : n;
  }
  var _heroWait = 0;
  function heroSkeleton() {
    var sec = document.getElementById('v3sec');
    if (!sec || document.querySelector('#v3hero')) return;
    var w = document.createElement('div');
    w.id = 'v3hero'; w.setAttribute('data-skel', '1');
    w.innerHTML = '<div class="section-head"><h3>أحدث الإعلانات المميزة</h3></div>' +
      '<div class="hero-slider v3-hero-skel" aria-hidden="true"></div>';
    sec.parentNode.insertBefore(w, sec.nextSibling);
  }
  function waitForHeroData() {
    if (_heroWait) return; _heroWait = 1;
    var n = 0;
    var t = setInterval(function () {
      n++;
      if (window.__propsReady || n > 60) { clearInterval(t); _heroWait = 0; try { buildHero(); } catch (e) {} }
    }, 250);
  }
  function buildHero() {
    var sec = document.getElementById('v3sec');
    if (!sec) return;
    var items = allProps().slice().sort(function (a, b) { return stamp(b) - stamp(a); }).slice(0, 5);
    var cur = document.getElementById('v3hero');
    /* الهيرو ما يترسمش غير بعد ما البيانات توصل — قبل كده skeleton من غير بادج ولا أسهم ولا أرقام */
    if (!items.length || !window.__propsReady) {
      if (!cur) heroSkeleton();
      if (!window.__propsReady) waitForHeroData();
      return;
    }
    /* نشيل كل نسخ الهيرو القديمة — ممكن يكون فيه أكتر من واحد بنفس الـid فيتراكبوا */
    try { [].slice.call(document.querySelectorAll('#v3hero')).forEach(function (e) { if (e.parentNode) e.parentNode.removeChild(e); }); } catch (e) {}
    cur = null;
    var w = document.createElement('div');
    w.id = 'v3hero';
    var _hc = items.length ? 'أحدث الإعلانات المميزة' : 'مفيش إعلانات مميزة حالياً';
    w.innerHTML = '<div class="section-head"><h3>' + _hc + '</h3></div>' +
      '<div class="hero-slider" id="v3slider"></div><div class="hero-dots" id="v3dots"></div>';
    sec.parentNode.insertBefore(w, sec.nextSibling);
    var sl = document.getElementById('v3slider'), dt = document.getElementById('v3dots');
    var __heroHTML = items.map(function (it, i) {
      var meta = [];
      if (it.area) meta.push(arNum(it.area) + ' م²');
      if (it.location || it.district || it.zone) meta.push(it.location || it.district || it.zone);
      if (it.type || it.category) meta.push(typeTxt(it));
      var _pimg = '';
      try { var _arr = (typeof validImgs === 'function') ? validImgs(it) : (it.images || []); _pimg = _arr.length ? _arr[0] : ''; } catch (e) {}
      var _bg = _pimg
        ? "background-image:linear-gradient(rgba(6,15,30,.58),rgba(6,15,30,.8)),url('" + esc(_pimg) + "');background-size:cover;background-position:center"
        : 'background:linear-gradient(135deg,var(--hdr-bg-1),var(--hdr-bg-2))';
      return '<div class="hero-slide' + (i === 0 ? ' active' : '') + '" style="' + _bg + '">' +
        '<span class="hs-badge">' + esc(typeTxt(it)) + '</span>' +
        '<span class="hs-num" dir="ltr">' + arNum(Math.max(1, Math.min(i + 1, items.length))) + ' / ' + arNum(items.length) + '</span>' +
        '<div class="hs-title">' + esc(it.title || it.name || 'إعلان') + '</div>' +
        '<div class="hs-meta">' + esc(meta.join(' • ')) + '</div>' +
        '<div class="hs-foot"><span class="hs-price">' + priceTxt(it) + '</span>' +
        '<button type="button" class="hs-cta" data-i="' + i + '" data-id="' + esc(it.id || '') + '">التفاصيل</button></div></div>';
    }).join('');
    sl.innerHTML = (window.__gateMoneyHTML ? window.__gateMoneyHTML(__heroHTML) : __heroHTML);
    dt.innerHTML = items.map(function (_, i) {
      return '<button type="button" class="h-dot' + (i === 0 ? ' active' : '') + '" data-i="' + i + '"></button>';
    }).join('');
    var cur = 0;
    function go(i) {
      cur = i;
      [].slice.call(sl.children).forEach(function (s, k) { s.classList.toggle('active', k === i); });
      [].slice.call(dt.children).forEach(function (d, k) { d.classList.toggle('active', k === i); });
    }
    dt.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.h-dot') : null;
      if (b) go(+b.dataset.i);
    });
    sl.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.hs-cta') : null;
      if (!b) return;
      /* زي الدوس على الكارت بالظبط: معرض الصور. مفيش شاشة تفاصيل في التطبيق ومش بنخترع واحدة. */
      var pid = b.getAttribute('data-id');
      try { if (pid && typeof window.openImageGallery === 'function') { window.openImageGallery(pid, 0); return; } } catch (err) {}
      try { var ps = document.getElementById('propertiesSection'); if (ps) window.scrollTo({ top: ps.offsetTop, behavior: 'smooth' }); } catch (err) {}
    });
    setInterval(function () { go((cur + 1) % items.length); }, 3800);
  }

  /* ===== أزرار الثيم + الوضع + قايمة الثيمات ===== */
  function buildFabs() {
    if (document.getElementById('v3fabs')) return;
    var f = document.createElement('div');
    f.id = 'v3fabs';
    f.innerHTML =
      '<button type="button" class="fab-btn" id="v3modeBtn" title="الوضع الليلي / النهاري">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg></button>' +
      '<button type="button" class="fab-btn" id="v3themeBtn" title="تغيير الثيم">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4a3.6 3.6 0 0 0 3.6-3.6C21 6.5 17 3 12 3z"/></svg></button>';
    document.body.appendChild(f);
    var p = document.createElement('div');
    p.id = 'v3pop';
    p.innerHTML = THEMES.map(function (t) {
      return '<button type="button" class="tp-item" data-t="' + t + '"><span class="tp-dot" style="background:' + DOTS[t] + '"></span>' + LABELS[t] + '</button>';
    }).join('');
    document.body.appendChild(p);
    document.getElementById('v3modeBtn').onclick = toggleMode;
    document.getElementById('v3themeBtn').onclick = function () { p.classList.toggle('open'); };
    p.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.tp-item') : null;
      if (b) setTheme(b.dataset.t);
    });
  }

  /* ===== شريط آخر الأخبار: ماركي دائري حقيقي (نص مكرر مرتين، حركة -٥٠٪ = لفة سلسة بدون قطع) ===== */
  function buildTicker() {
    try {
      var tk = document.getElementById('liveNewsTickerText');
      if (!tk) return;
      var wrap = tk.parentElement;
      if (!wrap) return;
      var host = document.getElementById('v3tkWrap');
      if (!host) {
        host = document.createElement('div');
        host.id = 'v3tkWrap';
        host.className = 'v3tk-wrap';
        host.innerHTML = '<div class="v3tk-track"><span></span></div>';
        host.addEventListener('click', function () { try { if (typeof switchTab === 'function') switchTab('news'); } catch (e) {} });
        wrap.appendChild(host);
      }
      var sp = host.querySelectorAll('.v3tk-track span');
      var txt = (tk.textContent || '').replace(/\s+/g, ' ').trim();
      if (txt && sp[0].textContent !== txt) { sp[0].textContent = txt; }
    } catch (e) {}
  }

  /* ===== أيقونات الشريط السفلي SVG زي تصميم جيمناي بالظبط (18px) ===== */
  var NAVIC = {
    'الرئيسية': '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    'الخريطة': '<path d="M3 7l6-3 6 3 6-3v13l-6 3-6-3-6 3z"/>',
    'أضف إعلان': '<path d="M12 5v14M5 12h14"/>',
    'الأخبار': '<path d="M4 4h16v16H4z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    'فيديوهات': '<polygon points="6 4 20 12 6 20 6 4"/>'
  };
  function buildNavIcons() {
    try {
      var nav = document.getElementById('dsBottomNav');
      if (!nav) return;
      var btns = nav.querySelectorAll('button,a');
      for (var i = 0; i < btns.length; i++) {
        var b = btns[i];
        if (b.__v3ic) continue;
        var lbl = (b.textContent || '').replace(/\s+/g, ' ').trim();
        var key = null;
        for (var k in NAVIC) { if (lbl.indexOf(k) === 0 || lbl === k) { key = k; break; } }
        if (!key) continue;
        var old = b.querySelector('i,svg');
        var svg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (key === 'أضف إعلان' ? '2.5' : '1.9') + '" width="18" height="18" style="width:18px;height:18px;flex:0 0 auto">' + NAVIC[key] + '</svg>';
        if (old) { old.outerHTML = svg; } else { b.insertAdjacentHTML('afterbegin', svg); }
        b.__v3ic = 1;
      }
    } catch (e) {}
  }

  /* ===== منع السحب الأصلي للمتصفح على الصور (بيقطع التمرير على سفاري/WebView) ===== */
  function killNativeDrag() {
    try {
      var imgs = document.querySelectorAll('#propertiesGrid img, #v3hero img, #homeBlocks img, #newsSection img, #videosSection img, img');
      for (var i = 0; i < imgs.length; i++) {
        if (imgs[i].getAttribute('draggable') !== 'false') imgs[i].setAttribute('draggable', 'false');
      }
      var as = document.querySelectorAll('a[href]');
      for (var j = 0; j < as.length; j++) {
        if (as[j].getAttribute('draggable') !== 'false') as[j].setAttribute('draggable', 'false');
      }
    } catch (e) {}
  }

  /* السلايدر في الرئيسية بس — بيتظبط مع كل تبديل قسم */
  function syncHero() {
    try {
      var t = (typeof currentTab !== 'undefined') ? currentTab : 'latest';
      var h = document.getElementById('v3hero');
      if (h) h.style.display = (t === 'latest') ? '' : 'none';
    } catch (e) {}
  }

  function boot() {
    document.documentElement.setAttribute('data-v3', '1');
    try {
      var t = localStorage.getItem('v3theme'); if (t) document.documentElement.setAttribute('data-theme', t);
      var m = localStorage.getItem('v3mode'); if (m) document.documentElement.setAttribute('data-mode', m);
    } catch (e) {}
    /* شريط الأخبار: لونه متثبت inline في الـHTML بـ!important — بيتغيّر مرة واحدة هنا */
    try {
      var tk = document.querySelector('.ticker-sticky');
      if (tk) {
        tk.style.removeProperty('background-color');
        tk.style.removeProperty('background-image');
        tk.style.removeProperty('border');
        tk.removeAttribute('style');
        tk.className = tk.className.replace(/\s*bg-[a-z0-9-]+/g, '');
      }
    } catch (e) {}
    /* #protectMark عنده عرض inline بـ!important أكبر من الشاشة — بيزح الصفحة أفقياً على 360 */
    try {
      var pm = document.getElementById('protectMark');
      if (pm) {
        pm.style.setProperty('width', '100vw', 'important');
        pm.style.setProperty('max-width', '100vw', 'important');
        pm.style.setProperty('left', '0', 'important');
        pm.style.setProperty('right', '0', 'important');
      }
    } catch (e) {}
    /* الشريط السفلي الثابت بعرض 398 كان بيوسّع الصفحة ويحرّكها أفقياً على 360 */
    ['bottomBar', 'dsBottomNav'].forEach(function (id) {
      var b = document.getElementById(id);
      if (!b) return;
      b.style.setProperty('width', '100vw', 'important');
      b.style.setProperty('max-width', '100vw', 'important');
      b.style.setProperty('left', '0', 'important');
      b.style.setProperty('right', '0', 'important');
    });
    buildHeader();
    buildSections();
    buildTicker(); setTimeout(buildTicker,2500); setTimeout(buildTicker,6000); setTimeout(buildTicker,12000);
    buildNavIcons(); setTimeout(buildNavIcons,2000); setTimeout(buildNavIcons,5000); setTimeout(buildNavIcons,10000);
    killNativeDrag(); setTimeout(killNativeDrag,1500); setTimeout(killNativeDrag,4000); setTimeout(killNativeDrag,9000); setTimeout(killNativeDrag,15000);
    /* بنلف switchTab نفسه بدل ما نستنى دوسة — عشان أي تبديل برمجي كمان يظبط السلايدر */
    try {
      if (typeof window.switchTab === 'function' && !window.switchTab.__v3h) {
        var _st = window.switchTab;
        var _sw = function () { var r = _st.apply(this, arguments); try { syncHero(); } catch (e) {} return r; };
        _sw.__v3h = 1; window.switchTab = _sw;
        var _bs = document.querySelectorAll('button');
        for (var _i = 0; _i < _bs.length; _i++) { if (_bs[_i].onclick === _st) _bs[_i].onclick = _sw; }
      }
    } catch (e) {}
    setTimeout(syncHero, 300);
    buildFabs();
    buildHero();
    /* السلايدر محتاج بيانات الإعلانات اللي بتوصل بعد المزامنة — بنحاول كذا مرة من غير أي كتابة مقاسات */
    var tries = 0;
    var t2 = setInterval(function () {
      tries++;
      var _hv = document.getElementById('v3hero');
      if ((_hv && !_hv.hasAttribute('data-skel')) || tries > 20) { clearInterval(t2); return; }
      buildHero();
    }, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* ٣) توحيد الأرقام العربية-الهندية جوه كروت العروض (من غير أي observer أو إعادة ترتيب) */
(function () {
  var MAP = {'0':'٠','1':'١','2':'٢','3':'٣','4':'٤','5':'٥','6':'٦','7':'٧','8':'٨','9':'٩'};
  function v3Ar() {
    var roots = document.querySelectorAll('.hb-grid .hb-card, .hb-card, #v3hero .hero-card, #v3hero .hero-slide, #v3hero, #propertiesGrid .hb-card');
    if (!roots.length) return;
    for (var i = 0; i < roots.length; i++) {
      var w = document.createTreeWalker(roots[i], NodeFilter.SHOW_TEXT, null, false), n, buf = [];
      while ((n = w.nextNode())) { if (/[0-9]/.test(n.nodeValue)) buf.push(n); }
      for (var j = 0; j < buf.length; j++) buf[j].nodeValue = buf[j].nodeValue.replace(/[0-9]/g, function (d) { return MAP[d]; });
    }
  }
  window.v3Ar = v3Ar;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(v3Ar, 800); });
  else setTimeout(v3Ar, 800);
  document.addEventListener('click', function(){ setTimeout(v3Ar, 350); }, true);
  setTimeout(v3Ar, 2500); setTimeout(v3Ar, 5000);
})();
