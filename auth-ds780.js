/* 780: تسجيل الدخول / إنشاء حساب العميل — Supabase (sohag_users + sohag_sessions)
   الشريط تحت اللوجو والاسم، والفورم في مودال، والجلسة بتفضل بعد الريفريش. */
(function () {
  if (window.__auth780) return; window.__auth780 = 1;

  var SB_URL = 'https://ddjdejmzuucdbsprigbz.supabase.co';
  var SB_KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var TOK_KEY = 'sohag_user_token';
  var state = { user: null, token: null };

  function rpc(fn, body) {
    return fetch(SB_URL + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    }).then(function (r) {
      return r.text().then(function (t) {
        var d = null;
        try { d = t ? JSON.parse(t) : null; } catch (e) {}
        if (!r.ok) throw new Error((d && (d.message || d.hint || d.details)) || ('HTTP ' + r.status));
        return d;
      });
    });
  }

  function el(tag, css, text) {
    var e = document.createElement(tag);
    if (css) e.style.cssText = css;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---------- الشريط تحت اللوجو والاسم ---------- */
  var strip = null;
  function buildStrip() {
    if (strip && strip.isConnected) return strip;
    var hdr = document.querySelector('header');
    if (!hdr) {
      /* 850: الهيدر بيتأخر في الرندر — بنعيد المحاولة بسرعة بدل ما نستنى الـinterval ١٢٠٠ms */
      var tries = (buildStrip.__t = (buildStrip.__t || 0) + 1);
      if (tries <= 80) setTimeout(function () { try { buildStrip(); } catch (e) { } }, 150);
      return null;
    }
    buildStrip.__t = 0;
    var h1 = hdr.querySelector('h1');
    var host = document.getElementById('hdrAuthSlot') || (h1 && h1.parentElement) || hdr.querySelector('.max-w-7xl') || hdr;
    strip = el('div', 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;' +
      'margin-top:5px;padding:0;box-sizing:border-box;max-width:100%');
    strip.id = 'dsAuthStrip';
    host.appendChild(strip);
    renderStrip();
    return strip;
  }

  var lastState = null;
  function btn(id, text, bg, fg, fn) {
    var b = el('button', 'flex:0 0 auto;background:' + bg + ';color:' + fg + ';border:1px solid #D4AF37;' +
      'border-radius:9px;padding:6px 9px;font-size:12px;font-weight:900;cursor:pointer;line-height:1;white-space:nowrap', text);
    b.type = 'button'; b.id = id; b.onclick = fn;
    /* 839: سيلكتور ثابت للحارس/البوابة */
    try {
      var dt = { dsLoginBtn: 'login', dsSignupBtn: 'signup', dsLogoutBtn: 'logout' }[id];
      if (dt) b.setAttribute('data-test', dt);
    } catch (e) { }
    return b;
  }
  function renderStrip() {
    if (!strip || !strip.isConnected) { strip = null; buildStrip(); }
    if (!strip) return;
    var now = state.user ? 'in' : 'out';
    if (lastState !== now) { strip.innerHTML = ''; lastState = now; }
    if (state.user) {
      if (!strip.querySelector('#dsLogoutBtn')) {
        if (!strip.querySelector('#dsAuthHello')) {
          var hi = el('span', 'font-size:12px;font-weight:900;color:#F5D67A;line-height:1;white-space:nowrap',
            'أهلاً، ' + state.user.name);
          hi.id = 'dsAuthHello';
          strip.appendChild(hi);
        }
        strip.appendChild(btn('dsLogoutBtn', 'خروج', 'transparent', '#cbd5e1', logout));
      }
      return;
    }
    if (!strip.querySelector('#dsLoginBtn')) strip.appendChild(btn('dsLoginBtn', 'تسجيل الدخول', '#0b1626', '#F5D67A', function () { openModal('login'); }));
    if (!strip.querySelector('#dsSignupBtn')) strip.appendChild(btn('dsSignupBtn', 'سجل الآن', '#D4AF37', '#0b1626', function () { openModal('signup'); }));
  }

  /* ---------- المودال ---------- */
  var overlay = null, mode = 'login';
  function buildModal() {
    if (overlay && overlay.isConnected) return overlay;
    overlay = el('div', 'position:fixed;inset:0;background:rgba(3,10,20,.72);z-index:2147483000;display:none;' +
      'align-items:center;justify-content:center;padding:16px;box-sizing:border-box');
    overlay.id = 'dsAuthModal';
    try { overlay.setAttribute('data-test', 'auth-modal'); } catch (e) { }
    var card = el('div', 'width:100%;max-width:360px;background:#0b1626;border:1px solid #D4AF37;border-radius:18px;' +
      'padding:16px;box-shadow:0 20px 60px rgba(0,0,0,.6);box-sizing:border-box;font-family:inherit;direction:rtl');
    card.id = 'dsAuthCard';

    var head = el('div', 'display:flex;align-items:center;justify-content:space-between;margin-bottom:10px');
    var title = el('div', 'font-size:15px;font-weight:900;color:#F5D67A', 'تسجيل الدخول');
    title.id = 'dsAuthTitle';
    var x = el('button', 'background:transparent;border:0;color:#94a3b8;font-size:22px;line-height:1;cursor:pointer;padding:0 4px', '×');
    x.type = 'button';
    x.onclick = closeModal;
    head.appendChild(title); head.appendChild(x);
    card.appendChild(head);

    var tabs = el('div', 'display:flex;gap:6px;margin-bottom:12px');
    ['login', 'signup'].forEach(function (k) {
      var b = el('button', 'flex:1;padding:8px;border-radius:10px;font-size:12px;font-weight:900;cursor:pointer;' +
        'border:1px solid rgba(255,255,255,.18);background:transparent;color:#cbd5e1', k === 'login' ? 'دخول' : 'حساب جديد');
      b.type = 'button'; b.setAttribute('data-tab', k);
      b.onclick = function () { setMode(k); };
      tabs.appendChild(b);
    });
    card.appendChild(tabs);

    var fName = field('الاسم بالكامل', 'text', 'dsAuthName');
    var fMob = field('الموبايل أو اسم المستخدم', 'text', 'dsAuthMobile');
    var fPass = field('كلمة السر', 'password', 'dsAuthPass');
    try {
      var eM = fMob || document.getElementById('dsAuthMobile'); if (eM) eM.setAttribute('data-test', 'mobile');
      var eP = fPass || document.getElementById('dsAuthPass'); if (eP) eP.setAttribute('data-test', 'password');
    } catch (e) { }
    card.appendChild(fName.wrap); card.appendChild(fMob.wrap); card.appendChild(fPass.wrap);
    fName.wrap.id = 'dsAuthNameWrap';

    var err = el('div', 'color:#fca5a5;font-size:12px;font-weight:800;min-height:16px;margin:6px 0 8px;line-height:1.4');
    err.id = 'dsAuthErr';
    card.appendChild(err);

    var go = el('button', 'width:100%;background:#D4AF37;color:#0b1626;border:0;border-radius:12px;padding:12px;' +
      'font-size:14px;font-weight:900;cursor:pointer', 'دخول');
    go.type = 'button'; go.id = 'dsAuthGo';
    try { go.setAttribute('data-test', 'submit'); } catch (e) { }
    go.onclick = submit;
    card.appendChild(go);

    var sub = el('button', 'width:100%;margin-top:10px;background:transparent;border:0;color:#c9a24a;' +
      'font-size:12px;font-weight:800;cursor:pointer;text-decoration:underline', 'عندك حساب مشترك؟ دخول المشتركين');
    sub.type = 'button'; sub.id = 'dsSubLoginLink';
    sub.onclick = function () {
      closeModal();
      try { (window.__dsPremOpenRaw || window.premOpen)(); } catch (e) {}
      setTimeout(function () { try { window.premLogin && window.premLogin(); } catch (e) {} }, 400);
    };
    card.appendChild(sub);
    overlay.appendChild(card);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) closeModal(); });
    document.body.appendChild(overlay);
    /* 843: السيلكتورات على عناصر الخانات الفعلية بعد بناء المودال */
    try {
      var _m = card.querySelector('#dsAuthMobile'); if (_m) _m.setAttribute('data-test', 'mobile');
      var _p = card.querySelector('#dsAuthPass'); if (_p) _p.setAttribute('data-test', 'password');
      var _g = card.querySelector('#dsAuthGo'); if (_g) _g.setAttribute('data-test', 'submit');
    } catch (e) { }
    return overlay;
  }

  function field(labelText, type, id) {
    var wrap = el('div', 'margin-bottom:8px');
    var lab = el('label', 'display:block;font-size:11px;font-weight:800;color:#cbd5e1;margin-bottom:4px', labelText);
    var inp = document.createElement('input');
    inp.type = type; inp.id = id;
    inp.style.cssText = 'width:100%;box-sizing:border-box;background:#07121f;color:#f1f5f9;border:1px solid #334155;' +
      'border-radius:10px;padding:11px 12px;font-size:14px;font-family:inherit';
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
    wrap.appendChild(lab); wrap.appendChild(inp);
    return { wrap: wrap, input: inp };
  }

  function setMode(m) {
    mode = m;
    buildModal();
    if (!document.getElementById('dsAuthTitle') || !document.getElementById('dsAuthGo')) return;
    document.getElementById('dsAuthTitle').textContent = m === 'login' ? 'تسجيل الدخول' : 'إنشاء حساب جديد';
    document.getElementById('dsAuthGo').textContent = m === 'login' ? 'دخول' : 'إنشاء الحساب';
    document.getElementById('dsAuthNameWrap').style.display = m === 'login' ? 'none' : 'block';
    document.getElementById('dsAuthErr').textContent = '';
    [].slice.call(document.querySelectorAll('#dsAuthModal [data-tab]')).forEach(function (b) {
      var on = b.getAttribute('data-tab') === m;
      b.style.background = on ? '#D4AF37' : 'transparent';
      b.style.color = on ? '#0b1626' : '#cbd5e1';
      b.style.borderColor = on ? '#D4AF37' : 'rgba(255,255,255,.18)';
    });
  }

  function openModal(m) {
    buildModal();
    setMode(m || 'login');
    overlay.style.display = 'flex';
    var first = document.getElementById(m === 'signup' ? 'dsAuthName' : 'dsAuthMobile');
    setTimeout(function () { try { first.focus(); } catch (e) {} }, 60);
  }
  function closeModal() { if (overlay) overlay.style.display = 'none'; }

  var MSG = {
    mobile_exists: 'الرقم ده متسجل قبل كده — جرّب تسجيل الدخول.',
    bad_credentials: 'الرقم أو كلمة السر غلط.',
    mobile_invalid: 'اكتب رقم موبايل صحيح.',
    pass_short: 'كلمة السر ٦ حروف على الأقل.',
    name_short: 'اكتب الاسم بالكامل (٣ حروف على الأقل).'
  };

  function submit() {
    var name = (document.getElementById('dsAuthName') || {}).value || '';
    var mobile = (document.getElementById('dsAuthMobile') || {}).value || '';
    var pass = (document.getElementById('dsAuthPass') || {}).value || '';
    var err = document.getElementById('dsAuthErr');
    var go = document.getElementById('dsAuthGo');
    err.textContent = '';
    if (!mobile.trim()) { err.textContent = mode === 'login' ? 'اكتب الموبايل أو اسم المستخدم.' : 'اكتب رقم الموبايل.'; return; }
    if (mode === 'signup' && !/[0-9]{8,}/.test(mobile.replace(/[^0-9]/g, ''))) { err.textContent = 'اكتب رقم موبايل صحيح.'; return; }
    if (!pass) { err.textContent = 'اكتب كلمة السر.'; return; }
    go.disabled = true; go.textContent = 'لحظة…';
    var call = mode === 'login'
      ? rpc('sohag_login', { p_mobile: mobile, p_pass: pass })
      : rpc('sohag_register', { p_name: name, p_mobile: mobile, p_pass: pass });
    call.then(function (d) {
      if (!d || !d.ok) {
        err.textContent = MSG[(d && d.error) || ''] || 'حصلت مشكلة، جرّب تاني.';
        go.disabled = false; setMode(mode);
        err.textContent = MSG[(d && d.error) || ''] || 'حصلت مشكلة، جرّب تاني.';
        return;
      }
      state.user = { name: d.name, mobile: d.mobile, id: d.id };
      state.token = d.token;
      try { localStorage.setItem(TOK_KEY, d.token); } catch (e) {}
      go.disabled = false;
      closeModal();
      renderStrip();
      try { document.dispatchEvent(new CustomEvent('sohag:auth', { detail: state.user })); } catch (e) {}
    }).catch(function (e) {
      go.disabled = false; setMode(mode);
      document.getElementById('dsAuthErr').textContent = 'مشكلة في الاتصال — جرّب تاني.';
      try { console.warn('auth error', e); } catch (_) {}
    });
  }

  function logout() {
    state.user = null; state.token = null;
    try { localStorage.removeItem(TOK_KEY); } catch (e) {}
    renderStrip();
    try { document.dispatchEvent(new CustomEvent('sohag:auth', { detail: null })); } catch (e) {}
  }

  function restore() {
    var tok = null;
    try { tok = localStorage.getItem(TOK_KEY); } catch (e) {}
    if (!tok) { renderStrip(); return; }
    rpc('sohag_me', { p_token: tok }).then(function (d) {
      if (d && d.ok) {
        state.user = { name: d.name, mobile: d.mobile, id: d.id };
        state.token = tok;
      } else {
        try { localStorage.removeItem(TOK_KEY); } catch (e) {}
      }
      renderStrip();
      try { document.dispatchEvent(new CustomEvent('sohag:auth', { detail: state.user })); } catch (e) {}
    }).catch(function () { renderStrip(); });
  }

  /* ---------- 782: القسم الذهبي مربوط بتسجيل العميل ---------- */
  var pendingPrem = false;
  function gatePrem() {
    if (typeof window.premOpen !== 'function' || window.premOpen.__dsGated) return;
    var orig = window.premOpen;
    window.__dsPremOpenRaw = orig;
    var g = function () {
      if (!state.user) {
        pendingPrem = true;
        openModal('signup');
        return;
      }
      return orig.apply(this, arguments);
    };
    g.__dsGated = 1;
    window.premOpen = g;
  }
  document.addEventListener('sohag:auth', function (e) {
    if (e.detail && pendingPrem) {
      pendingPrem = false;
      setTimeout(function () { try { if (window.premOpen) window.premOpen(); } catch (err) {} }, 120);
    }
  });

  window.sohagAuth = {
    open: openModal,
    logout: logout,
    user: function () { return state.user; },
    token: function () { return state.token; }
  };

  /* 789: premLogin بتاعت المشتركين لازم تقفل مودال العميل الأول (كانت بتفتح تحته) */
  function gatePremLogin() {
    if (typeof window.premLogin !== 'function' || window.premLogin.__dsPremWrapped) return;
    var op = window.premLogin;
    var w = function () { closeModal(); return op.apply(this, arguments); };
    w.__dsPremWrapped = 1;
    window.premLogin = w;
  }

  function boot() {
    gatePremLogin();
    buildModal();
    buildStrip();
    gatePrem();
    restore();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  [300, 800, 1500, 2600, 4000].forEach(function (t) {
    setTimeout(function () { try { renderStrip(); } catch (e) {} }, t);
  });
  setInterval(function () { try { renderStrip(); gatePrem(); gatePremLogin(); } catch (e) {} }, 1200);
})();
