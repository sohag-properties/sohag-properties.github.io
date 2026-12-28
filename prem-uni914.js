/* 914: دخول موحّد — التحقق الذهبي الأول (prem_login_v2) وبعده حساب العميل العادي.
   كلاينت بحت: بيستخدم prem_login_v2 الموجودة زي ما هي. مفيش أي تعديل على السيرفر ولا على الدالة نفسها.
   أي فشل في التحقق الذهبي بيتسجل في الكونسول بس ومش بيوقف دخول العميل العادي. */
(function () {
  'use strict';
  var URL_ = 'https://ddjdejmzuucdbsprigbz.supabase.co';
  var KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var REMEMBER_DAYS = 30;
  var TOK = 'prem_tok', REM = 'prem_remember_until';

  function dev() {
    var d = null;
    try { d = localStorage.getItem('prem_dev'); } catch (e) {}
    if (!d || d.length < 16) {
      try {
        d = 'd' + Array.from(crypto.getRandomValues(new Uint8Array(20))).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
        localStorage.setItem('prem_dev', d);
      } catch (e) { d = 'd' + Date.now() + Math.random().toString(16).slice(2); }
    }
    return d;
  }

  /* «حفظ تسجيل الدخول» مفعّل = التوكن في localStorage وبيعيش بعد القفل.
     مش مفعّل = sessionStorage بس. */
  function storeTok(t, remember) {
    try {
      if (remember) {
        localStorage.setItem(TOK, t);
        localStorage.setItem(REM, String(Date.now() + REMEMBER_DAYS * 864e5));
        sessionStorage.setItem(TOK, t);
      } else {
        sessionStorage.setItem(TOK, t);
        localStorage.removeItem(TOK);
        localStorage.removeItem(REM);
      }
    } catch (e) {}
  }

  function callLogin(u, p) {
    var ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var tm = ctl ? setTimeout(function () { try { ctl.abort(); } catch (e) {} }, 7000) : null;
    return fetch(URL_ + '/rest/v1/rpc/prem_login_v2', {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_username: u, p_password: p, p_device: dev() }),
      signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      if (tm) { clearTimeout(tm); tm = null; }
      if (!r.ok) { var e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
      return r.json();
    }).catch(function (e) { if (tm) { clearTimeout(tm); tm = null; } throw e; });
  }

  window.premUnifiedLogin = function (user, pass, remember) {
    var u = String(user || '').trim(), p = String(pass || '');
    if (!u || !p) return Promise.resolve({ ok: false, code: 'EMPTY' });
    return callLogin(u, p).then(function (d) {
      if (!d || !d.token) return { ok: false, code: 'NO_TOKEN' };
      storeTok(d.token, remember !== false);
      window.__premUniMe = (d && d.me) || null;
      return { ok: true, me: (d && d.me) || null };
    }).catch(function (e) {
      try { console.warn('[914] gold check skipped:', (e && (e.status || e.message)) || e); } catch (_) {}
      return { ok: false, code: (e && e.name === 'AbortError') ? 'TIMEOUT' : 'NET' };
    });
  };

  window.premHasSession = function () {
    try { return !!(sessionStorage.getItem(TOK) || localStorage.getItem(TOK)); } catch (e) { return false; }
  };
})();
