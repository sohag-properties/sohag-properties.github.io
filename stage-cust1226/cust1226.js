/* cust1226.js — ٢٦ ديسمبر ٢٠٢٦
   حسابات العملاء على السيرفر + بروفايل العميل + «كارت العملاء» في اللوحة.
   + إزالة حقل اللوكيشن من فورم «أضف عقارك» (العميل بيدخل رقم القطعة بس، والإدارة تحدد المجاورة).
   ملف واحد: كل الستايل جواه. مفيش أي تغيير في منطق التطبيق الأساسي. */
(function () {
  'use strict';
  if (window.__cust1226) return; window.__cust1226 = 1;

  var SB = 'https://ddjdejmzuucdbsprigbz.supabase.co';
  var KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var TOK_KEY = 'sohag_cust_tok';
  var PROF_KEY = 'sohag_cust_prof';
  var LOC_PENDING = '«تُحدد من الإدارة»';
  var BUCKET = 'photos';

  var S = { token: '', prof: null, gold: null, ready: false };

  /* ================= أدوات ================= */
  function rpc(fn, body, withAdmin) {
    var tk = withAdmin ? null : null;
    return fetch(SB + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    }).then(function (r) {
      return r.text().then(function (t) {
        var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) { }
        if (!r.ok) { var e = new Error((d && (d.message || d.hint)) || ('HTTP ' + r.status)); e.code = d && d.code; throw e; }
        return d;
      });
    });
  }
  function admRpc(fn, body) {
    if (typeof window.__sohagAdminRpc !== 'function') return Promise.reject(new Error('NO_ADMIN'));
    return window.__sohagAdminRpc(fn, body || {});
  }
  function esc(v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function arNum(n) { try { return Number(n || 0).toLocaleString('ar-EG'); } catch (e) { return String(n || 0); } }
  function dshort(v) {
    if (!v) return '—';
    try { var d = new Date(v); return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return String(v).slice(0, 10); }
  }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function getTok() { try { return localStorage.getItem(TOK_KEY) || ''; } catch (e) { return ''; } }
  function setTok(t) { try { t ? localStorage.setItem(TOK_KEY, t) : localStorage.removeItem(TOK_KEY); } catch (e) { } }
  function getProfCache() { try { return JSON.parse(localStorage.getItem(PROF_KEY) || 'null'); } catch (e) { return null; } }
  function setProfCache(p) { try { p ? localStorage.setItem(PROF_KEY, JSON.stringify(p)) : localStorage.removeItem(PROF_KEY); } catch (e) { } }
  function normPhone(p) {
    var d = String(p || '').replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); }).replace(/\D/g, '');
    if (d.indexOf('0020') === 0) d = d.slice(4);
    if (d.indexOf('20') === 0 && d.length === 12) d = '0' + d.slice(2);
    return d;
  }
  function toast(t, bad) {
    var id = 'c126Toast', b = document.getElementById(id);
    if (!b) { b = el('div'); b.id = id; document.body.appendChild(b); }
    b.className = 'c126-toast' + (bad ? ' bad' : '');
    b.textContent = t; b.style.display = 'block';
    clearTimeout(b.__t); b.__t = setTimeout(function () { b.style.display = 'none'; }, 4200);
  }

  /* ================= ستايل ================= */
  var CSS = ''
    + '.c126-ov{position:fixed;inset:0;z-index:2147482000;background:rgba(3,10,20,.82);display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box;direction:rtl;font-family:Cairo,system-ui,sans-serif;overflow:auto}'
    + '.c126-card{width:100%;max-width:420px;background:linear-gradient(165deg,#0e1b2e,#0b1626);border:1px solid rgba(201,162,74,.45);border-radius:20px;padding:16px;box-shadow:0 24px 60px rgba(0,0,0,.6);box-sizing:border-box;color:#e8eef7;max-height:94vh;overflow:auto}'
    + '.c126-full{max-width:520px}'
    + '.c126-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px}'
    + '.c126-h b{font-size:16px;font-weight:900;color:#e6c36a}'
    + '.c126-x{background:transparent;border:0;color:#94a3b8;font-size:24px;line-height:1;cursor:pointer;padding:0 4px}'
    + '.c126-tabs{display:flex;gap:6px;margin-bottom:12px}'
    + '.c126-tab{flex:1;padding:9px;border-radius:11px;font:900 12px Cairo,sans-serif;border:1px solid rgba(255,255,255,.18);background:transparent;color:#cbd5e1;cursor:pointer}'
    + '.c126-tab.on{background:linear-gradient(90deg,#c9a24a,#e6c36a);color:#0b1626;border-color:transparent}'
    + '.c126-lab{display:block;font:900 11px Cairo,sans-serif;color:#cbd5e1;margin:8px 0 4px}'
    + '.c126-in{width:100%;padding:11px 12px;border-radius:11px;border:1px solid rgba(201,162,74,.38);background:#16243a;color:#fff;font:800 13px Cairo,sans-serif;box-sizing:border-box;-webkit-text-fill-color:#fff}'
    + '.c126-in::placeholder{color:#8296ad;-webkit-text-fill-color:#8296ad}'
    + '.c126-btn{width:100%;padding:12px;border:0;border-radius:12px;background:linear-gradient(90deg,#c9a24a,#e6c36a);color:#0b1626;font:900 14px Cairo,sans-serif;cursor:pointer;margin-top:12px}'
    + '.c126-btn.ghost{background:transparent;border:1px solid rgba(201,162,74,.6);color:#e6c36a}'
    + '.c126-btn.dngr{background:#7f1d1d;color:#fff}'
    + '.c126-err{display:none;margin-top:9px;background:#7f1d1d;color:#fff;border-radius:10px;padding:8px 10px;font:800 12px Cairo,sans-serif;line-height:1.6}'
    + '.c126-note{font:800 11px Cairo,sans-serif;color:#93a7c2;line-height:1.7;margin-top:8px}'
    + '.c126-av{width:76px;height:76px;border-radius:50%;background:linear-gradient(150deg,#1d3354,#0e1b2e);border:2px solid rgba(201,162,74,.6);display:flex;align-items:center;justify-content:center;overflow:hidden;font:900 26px Cairo,sans-serif;color:#e6c36a;flex:0 0 auto}'
    + '.c126-av img{width:100%;height:100%;object-fit:cover}'
    + '.c126-crown{display:inline-flex;align-items:center;gap:4px;background:linear-gradient(90deg,#c9a24a,#f0d488);color:#0b1626;border-radius:999px;padding:3px 9px;font:900 10px Cairo,sans-serif}'
    + '.c126-row{display:flex;align-items:center;gap:10px;padding:10px;border-radius:14px;background:#101f33;border:1px solid #1c2f47;margin-bottom:8px}'
    + '.c126-big{display:flex;align-items:center;gap:12px;padding:14px;border-radius:16px;background:linear-gradient(150deg,#122540,#0d1a2b);border:1px solid rgba(201,162,74,.35);cursor:pointer;margin-bottom:10px}'
    + '.c126-big .ic{width:44px;height:44px;border-radius:13px;background:rgba(201,162,74,.16);display:flex;align-items:center;justify-content:center;color:#e6c36a;font-size:18px}'
    + '.c126-big .t{font:900 14px Cairo,sans-serif;color:#f2e3ac}'
    + '.c126-big .s{font:800 11px Cairo,sans-serif;color:#93a7c2;margin-top:3px}'
    + '.c126-pill{background:rgba(201,162,74,.18);color:#e6c36a;border-radius:999px;padding:2px 9px;font:900 11px Cairo,sans-serif}'
    + '.c126-pill.red{background:rgba(248,113,113,.18);color:#fca5a5}'
    + '.c126-pill.grn{background:rgba(52,211,153,.16);color:#6ee7b7}'
    + '.c126-toast{position:fixed;left:12px;right:12px;bottom:96px;z-index:2147483001;display:none;background:#065f46;color:#fff;border-radius:12px;padding:10px 12px;font:800 12px Cairo,sans-serif;text-align:center;box-shadow:0 10px 26px rgba(0,0,0,.4)}'
    + '.c126-toast.bad{background:#7f1d1d}'
    + '.c126-sec{font:900 12px Cairo,sans-serif;color:#e6c36a;margin:14px 2px 6px}'
    + '.c126-item{display:flex;align-items:center;gap:9px;padding:9px;border-radius:12px;background:#0f1e31;border:1px solid #1c2f47;margin-bottom:7px}'
    + '.c126-item .nm{font:900 12.5px Cairo,sans-serif;color:#e8eef7}'
    + '.c126-item .ph{font:800 11px Cairo,sans-serif;color:#93a7c2;direction:ltr;text-align:right}'
    + '.c126-mini{border:1px solid rgba(201,162,74,.5);background:transparent;color:#e6c36a;border-radius:9px;padding:6px 8px;font:900 10.5px Cairo,sans-serif;cursor:pointer;white-space:nowrap}'
    + '.c126-mini.red{border-color:rgba(248,113,113,.6);color:#fca5a5}'
    + '.c126-mini.grn{border-color:rgba(52,211,153,.6);color:#6ee7b7}'
    + '.c126-hdrbtn{display:inline-flex;align-items:center;gap:5px;border-radius:11px;padding:6px 9px;font:900 11px Cairo,sans-serif;cursor:pointer;border:1px solid rgba(201,162,74,.55);background:transparent;color:#e6c36a;white-space:nowrap}'
    + '.c126-hdrbtn.solid{background:linear-gradient(90deg,#c9a24a,#e6c36a);color:#0b1626;border-color:transparent}'
    + '.c126-hdrbtn .mini-av{width:20px;height:20px;border-radius:50%;overflow:hidden;background:#16243a;display:inline-flex;align-items:center;justify-content:center;font:900 10px Cairo,sans-serif;color:#e6c36a}'
    + '.c126-hdrbtn .mini-av img{width:100%;height:100%;object-fit:cover}'
    + '@media(max-width:420px){.c126-card{padding:13px;border-radius:16px}.c126-big{padding:11px}.c126-av{width:64px;height:64px}}';

  function injectCss() {
    if (document.getElementById('c126css')) return;
    var st = document.createElement('style'); st.id = 'c126css'; st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ================= الجلسة ================= */
  function restore() {
    var t = getTok();
    if (!t) { S.prof = null; S.ready = true; paintHeader(); return Promise.resolve(null); }
    S.token = t;
    S.prof = getProfCache();
    paintHeader();
    return rpc('cust_me', { p_token: t }).then(function (d) {
      if (d && d.ok) { S.prof = d; setProfCache(d); } else { S.prof = null; setProfCache(null); setTok(''); }
      S.ready = true; paintHeader();
      return S.prof;
    }).catch(function () { S.ready = true; paintHeader(); return S.prof; });
  }
  function isIn() { return !!(S.prof && S.token); }
  function isGold() { return !!(S.prof && S.prof.golden && S.prof.golden.active); }

  /* ================= هيدر التطبيق ================= */
  function hdrHost() {
    var b = document.querySelector('header button[onclick="openClientSubmitModal()"]');
    if (b && b.parentElement) return b.parentElement;
    return null;
  }
  function paintHeader() {
    var host = hdrHost(); if (!host) return;
    var box = document.getElementById('c126Hdr');
    if (!box) { box = el('div'); box.id = 'c126Hdr'; box.style.cssText = 'display:inline-flex;align-items:center;gap:6px'; host.insertBefore(box, host.firstChild); }
    var sig = isIn() ? ('in|' + (S.prof.name || '') + '|' + (S.prof.avatar_url || '') + '|' + (isGold() ? 1 : 0)) : 'out';
    if (box.getAttribute('data-sig') === sig) return;
    box.setAttribute('data-sig', sig);
    if (isIn()) {
      var av = S.prof.avatar_url ? '<img src="' + esc(S.prof.avatar_url) + '" alt="">' : esc(String(S.prof.name || '؟').trim().charAt(0) || '؟');
      box.innerHTML = '<button type="button" class="c126-hdrbtn solid" id="c126MyBtn"><span class="mini-av">' + av + '</span><span>' + esc(String(S.prof.name || 'حسابي').split(' ')[0]) + '</span>' + (isGold() ? '<span title="مشترك القسم الذهبي">👑</span>' : '') + '</button>';
      document.getElementById('c126MyBtn').onclick = openProfile;
    } else {
      box.innerHTML = '<button type="button" class="c126-hdrbtn" id="c126LoginBtn">تسجيل الدخول</button>'
        + '<button type="button" class="c126-hdrbtn solid" id="c126SignupBtn">سجل الآن</button>';
      document.getElementById('c126LoginBtn').onclick = function () { openAuth('login'); };
      document.getElementById('c126SignupBtn').onclick = function () { openAuth('signup'); };
    }
  }

  /* ================= مودال التسجيل/الدخول ================= */
  var authOv = null, authMode = 'login', afterAuth = null;
  function openAuth(mode, cb) {
    authMode = mode || 'login'; afterAuth = cb || null;
    if (authOv) authOv.remove();
    authOv = el('div', 'c126-ov'); authOv.id = 'c126Auth';
    authOv.innerHTML = ''
      + '<div class="c126-card">'
      + '  <div class="c126-h"><b>حساب العميل</b><button type="button" class="c126-x" id="c126AuthX">×</button></div>'
      + '  <div class="c126-tabs"><button type="button" class="c126-tab" data-m="login">دخول</button><button type="button" class="c126-tab" data-m="signup">حساب جديد</button></div>'
      + '  <div id="c126NameWrap"><label class="c126-lab">الاسم بالكامل</label><input id="c126Name" class="c126-in" type="text" placeholder="الاسم زي ما تحب يظهر" autocomplete="name"></div>'
      + '  <label class="c126-lab">رقم الموبايل</label><input id="c126Phone" class="c126-in" type="tel" inputmode="numeric" placeholder="01xxxxxxxxx" autocomplete="tel">'
      + '  <label class="c126-lab">رقم سري (٤ أرقام)</label><input id="c126Pin" class="c126-in" type="tel" inputmode="numeric" maxlength="4" placeholder="••••" autocomplete="off">'
      + '  <div class="c126-err" id="c126AuthErr"></div>'
      + '  <button type="button" class="c126-btn" id="c126Go">دخول</button>'
      + '  <div class="c126-note">التسجيل برقم الموبايل. السعر بيظهر بعد التسجيل، ولوكيشن القطعة لمشتركي القسم الذهبي بس.</div>'
      + '</div>';
    document.body.appendChild(authOv);
    authOv.querySelector('#c126AuthX').onclick = closeAuth;
    authOv.addEventListener('click', function (e) { if (e.target === authOv) closeAuth(); });
    Array.prototype.forEach.call(authOv.querySelectorAll('.c126-tab'), function (b) {
      b.onclick = function () { setAuthMode(b.getAttribute('data-m')); };
    });
    authOv.querySelector('#c126Go').onclick = doAuth;
    authOv.querySelector('#c126Pin').addEventListener('keydown', function (e) { if (e.key === 'Enter') doAuth(); });
    setAuthMode(authMode);
  }
  function setAuthMode(m) {
    authMode = m;
    if (!authOv) return;
    Array.prototype.forEach.call(authOv.querySelectorAll('.c126-tab'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-m') === m);
    });
    authOv.querySelector('#c126NameWrap').style.display = m === 'signup' ? 'block' : 'none';
    authOv.querySelector('#c126Go').textContent = m === 'signup' ? 'إنشاء الحساب' : 'دخول';
    authErr('');
  }
  function authErr(t) { var e = authOv && authOv.querySelector('#c126AuthErr'); if (!e) return; e.textContent = t || ''; e.style.display = t ? 'block' : 'none'; }
  function closeAuth() { if (authOv) { authOv.remove(); authOv = null; } }

  var MSG = {
    NO_ACCOUNT: 'الرقم ده مش مسجل عندنا — اضغط «حساب جديد» واعمله في ثانية.',
    PIN_WRONG: 'الرقم السري غلط.',
    BLOCKED: 'الحساب موقوف — كلم الإدارة.',
    PHONE_INVALID: 'رقم الموبايل مش صحيح (١١ رقم يبدأ ٠١).',
    PIN_INVALID: 'الرقم السري لازم ٤ أرقام.',
    DUPLICATE: 'الرقم ده متسجل قبل كده — جرّب تدخل.'
  };
  function doAuth() {
    if (!authOv) return;
    var name = (authOv.querySelector('#c126Name').value || '').trim();
    var phone = normPhone(authOv.querySelector('#c126Phone').value);
    var pin = String(authOv.querySelector('#c126Pin').value || '').replace(/\D/g, '');
    var go = authOv.querySelector('#c126Go');
    if (!/^01[0125]\d{8}$/.test(phone)) return authErr(MSG.PHONE_INVALID);
    if (!/^\d{4}$/.test(pin)) return authErr(MSG.PIN_INVALID);
    if (authMode === 'signup' && name.replace(/\s+/g, '').length < 3) return authErr('اكتب اسمك (٣ حروف على الأقل).');
    go.disabled = true; go.textContent = 'لحظة…'; authErr('');
    var chain;
    if (authMode === 'signup') {
      chain = rpc('cust_register', { p_phone: phone, p_name: name, p_pin: pin, p_migrated: false })
        .then(function (d) {
          if (d && d.created === false) { var e = new Error('DUPLICATE'); e.code = 'DUPLICATE'; throw e; }
          return rpc('cust_login2', { p_phone: phone, p_pin: pin });
        });
    } else {
      chain = rpc('cust_login2', { p_phone: phone, p_pin: pin });
    }
    chain.then(function (d) {
      if (!d || !d.ok || !d.token) { var e = new Error('LOGIN'); e.code = (d && d.error) || 'LOGIN'; throw e; }
      S.token = d.token; setTok(d.token);
      S.prof = d; setProfCache(d);
      go.disabled = false;
      closeAuth(); paintHeader();
      toast('أهلاً ' + (d.name || '') + ' — حسابك شغال ✓');
      if (typeof afterAuth === 'function') { var f = afterAuth; afterAuth = null; f(); }
      syncFromLocal();
    }).catch(function (e) {
      go.disabled = false; setAuthMode(authMode);
      authErr(MSG[e.code] || ('حصلت مشكلة: ' + (e.message || '').slice(0, 60)));
    });
  }

  /* لو فيه حساب قديم محفوظ على الجهاز (custgate) نرفعه للسيرفر */
  function syncFromLocal() {
    if (!isIn()) return;
    try {
      var c = JSON.parse(localStorage.getItem('sohag_cust') || 'null');
      if (!c || !c.phone) return;
      var k = 'c126_mig_' + c.phone;
      if (localStorage.getItem(k)) return;
      var p = normPhone(c.phone);
      if (p !== normPhone(S.prof.phone)) return;
      localStorage.setItem(k, '1');
    } catch (e) { }
  }

  /* ================= البروفايل ================= */
  var profOv = null;
  function openProfile() {
    if (!isIn()) { openAuth('login', openProfile); return; }
    if (profOv) profOv.remove();
    profOv = el('div', 'c126-ov'); profOv.id = 'c126Prof';
    var p = S.prof || {};
    var gold = p.golden && p.golden.active ? p.golden : null;
    profOv.innerHTML = ''
      + '<div class="c126-card c126-full">'
      + '  <div class="c126-h"><b>حسابي</b><button type="button" class="c126-x" id="c126ProfX">×</button></div>'
      + '  <div style="display:flex;align-items:center;gap:12px">'
      + '    <div class="c126-av" id="c126Av">' + (p.avatar_url ? '<img src="' + esc(p.avatar_url) + '" alt="">' : esc(String(p.name || '؟').charAt(0))) + '</div>'
      + '    <div style="flex:1;min-width:0">'
      + '      <div style="font:900 15px Cairo,sans-serif;color:#f2e3ac" id="c126ProfName">' + esc(p.name || '') + '</div>'
      + '      <div style="font:800 11.5px Cairo,sans-serif;color:#93a7c2;direction:ltr;text-align:right">' + esc(p.phone || '') + '</div>'
      + (gold ? '<div style="margin-top:6px"><span class="c126-crown">👑 مشترك القسم الذهبي</span></div>'
        : '<div style="margin-top:6px"><span class="c126-pill">عميل عادي</span></div>')
      + '    </div>'
      + '  </div>'
      + '  <input type="file" id="c126AvFile" accept="image/*" style="display:none">'
      + '  <button type="button" class="c126-btn ghost" id="c126AvBtn">تغيير الصورة الشخصية</button>'
      + (gold ? '<div class="c126-sec">اشتراكك</div><div class="c126-item" style="flex-direction:column;align-items:stretch"><div style="display:flex;justify-content:space-between"><span class="nm">' + esc(gold.plan || 'باقة') + '</span><span class="c126-pill grn">نشط</span></div><div style="font:800 11px Cairo,sans-serif;color:#93a7c2;margin-top:4px">من ' + esc(dshort(gold.start_at)) + ' إلى ' + esc(dshort(gold.end_at)) + '</div></div>' : '')
      + '  <div class="c126-sec">الاسم على البروفايل</div>'
      + '  <input id="c126ProfNameIn" class="c126-in" type="text" value="' + esc(p.name || '') + '" maxlength="40">'
      + '  <button type="button" class="c126-btn" id="c126SaveName">حفظ الاسم</button>'
      + '  <div class="c126-sec">إعلاناتي</div>'
      + '  <div id="c126MyAds"><div class="c126-note">بنحمل إعلاناتك…</div></div>'
      + '  <button type="button" class="c126-btn ghost" id="c126Logout" style="margin-top:14px">تسجيل خروج</button>'
      + '  <div class="c126-note">تاريخ التسجيل: ' + esc(dshort(p.created_at)) + '</div>'
      + '</div>';
    document.body.appendChild(profOv);
    profOv.querySelector('#c126ProfX').onclick = function () { profOv.remove(); profOv = null; };
    profOv.addEventListener('click', function (e) { if (e.target === profOv) { profOv.remove(); profOv = null; } });
    profOv.querySelector('#c126SaveName').onclick = saveName;
    profOv.querySelector('#c126Logout').onclick = logout;
    profOv.querySelector('#c126AvBtn').onclick = function () { profOv.querySelector('#c126AvFile').click(); };
    profOv.querySelector('#c126AvFile').onchange = onAvatarPick;
    paintMyAds();
  }
  function saveName() {
    if (!profOv || !isIn()) return;
    var v = (profOv.querySelector('#c126ProfNameIn').value || '').trim();
    if (v.replace(/\s+/g, '').length < 3) return toast('اكتب اسم ٣ حروف على الأقل', true);
    rpc('cust_profile_save', { p_token: S.token, p_name: v, p_avatar: null }).then(function (d) {
      if (d && d.ok) {
        S.prof.name = v; setProfCache(S.prof); paintHeader();
        var n = profOv.querySelector('#c126ProfName'); if (n) n.textContent = v;
        toast('الاسم اتحدث ✓');
      } else toast('مش قادر أحفظ الاسم', true);
    }).catch(function (e) { toast('مش قادر أحفظ: ' + (e.message || '').slice(0, 50), true); });
  }
  /* ⚠️ سبب إن الصورة بتتخزن جوه البروفايل (data URL) مش على bucket `photos`:
     الـbucket بيرفض الرفع بـRLS — `POST /storage/v1/object/photos/...` بيرجع
     400 {"statusCode":"403","message":"new row violates row-level security policy"}.
     رفع الصور على الـbucket شغال بس بجلسة الأدمن (زي رفع صور الإعلانات)، وده مش
     متاح للعميل. القرار (٢٦ ديسمبر): منفتحش رفع عام على bucket عام؛ بنصغّر
     الصورة لـ160px JPEG ونخزنها في عمود البروفايل (~٢-٤ كيلو). متغيّرهاش من
     غير موافقة المالك — راجع ملاحظة RLS دي. */
  function onAvatarPick(e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    toast('بنرفع الصورة…');
    downscale(f, 320).then(function (blob) {
      var name = 'av-' + normPhone(S.prof.phone) + '-' + Date.now() + '.jpg';
      return fetch(SB + '/storage/v1/object/' + BUCKET + '/' + name, {
        method: 'POST',
        headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'image/jpeg', 'x-upsert': 'true' },
        body: blob
      }).then(function (r) {
        if (!r.ok) throw new Error('upload ' + r.status);
        return SB + '/storage/v1/object/public/' + BUCKET + '/' + name;
      });
    }).then(function (url) { return saveAvatar(url); })
      .catch(function () { return downscale(f, 160).then(function (b2) { return blobToDataUrl(b2); }).then(saveAvatar); });
  }
  function saveAvatar(url) {
    return rpc('cust_profile_save', { p_token: S.token, p_name: null, p_avatar: url }).then(function (d) {
      if (!d || !d.ok) throw new Error('save');
      S.prof.avatar_url = url; setProfCache(S.prof); paintHeader();
      var av = profOv && profOv.querySelector('#c126Av');
      if (av) av.innerHTML = '<img src="' + esc(url) + '" alt="">';
      toast('الصورة اتحدثت ✓');
    });
  }
  function downscale(file, max) {
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var sc = Math.min(1, max / Math.max(img.width, img.height));
        var w = Math.max(1, Math.round(img.width * sc)), h = Math.max(1, Math.round(img.height * sc));
        var c = document.createElement('canvas'); c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(u);
        c.toBlob(function (b) { b ? ok(b) : no(new Error('canvas')); }, 'image/jpeg', 0.86);
      };
      img.onerror = function () { URL.revokeObjectURL(u); no(new Error('img')); };
      img.src = u;
    });
  }
  function blobToDataUrl(b) { return new Promise(function (ok) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.readAsDataURL(b); }); }
  function paintMyAds() {
    var box = document.getElementById('c126MyAds'); if (!box) return;
    var list = [];
    try { list = (typeof window.__sohagPropsList === 'function' ? window.__sohagPropsList() : []) || []; } catch (e) { list = []; }
    var ph = normPhone(S.prof && S.prof.phone);
    var mine = list.filter(function (p) { return normPhone(p.ownerPhone || '') === ph || (p.ownerPhone && normPhone(String(p.ownerPhone).split(' - ').pop()) === ph); });
    if (!mine.length) { box.innerHTML = '<div class="c126-note">مفيش إعلانات منشورة باسمك لسه. أي إعلان تنشره بيظهر هنا.</div>'; return; }
    box.innerHTML = mine.map(function (p) {
      return '<div class="c126-item"><div style="flex:1;min-width:0"><div class="nm">' + esc(p.title || '') + '</div><div class="ph">' + esc(p.location || '') + '</div></div></div>';
    }).join('');
  }
  function logout() {
    var t = S.token;
    S.token = ''; S.prof = null; setTok(''); setProfCache(null); paintHeader();
    if (profOv) { profOv.remove(); profOv = null; }
    toast('خرجت من الحساب');
    if (t) rpc('cust_logout', { p_token: t }).catch(function () { });
  }

  /* ================= بوابة «أضف عقارك» + إزالة اللوكيشن ================= */
  function hideLocation() {
    var sel = document.getElementById('clientLocation');
    if (!sel) return;
    var wrap = sel.closest('div');
    if (wrap) wrap.style.display = 'none';
    var hint = document.getElementById('clientLocationHint'); if (hint) hint.style.display = 'none';
    var mall = document.getElementById('clientMallNewName'); if (mall) { mall.style.display = 'none'; mall.value = ''; }
    if (!sel.querySelector('option[value="' + LOC_PENDING + '"]')) {
      var o = document.createElement('option'); o.value = LOC_PENDING; o.textContent = LOC_PENDING; sel.appendChild(o);
    }
    sel.value = LOC_PENDING;
    sel.required = false;
  }
  function hookSubmit() {
    if (typeof window.openClientSubmitModal !== 'function' || window.openClientSubmitModal.__c126) return false;
    var orig = window.openClientSubmitModal;
    var wrapped = function () {
      if (!isIn()) {
        openAuth('login', function () { wrapped.__allow = 1; setTimeout(function () { wrapped(); }, 60); });
        toast('أضف عقارك محتاج حساب — سجّل في ثانية');
        return;
      }
      var r = orig.apply(this, arguments);
      setTimeout(function () {
        hideLocation();
        prefillOwner();
        addPlotHint();
      }, 40);
      return r;
    };
    wrapped.__c126 = 1;
    window.openClientSubmitModal = wrapped;
    return true;
  }
  function prefillOwner() {
    if (!isIn()) return;
    var n = document.getElementById('clientOwnerName'), p = document.getElementById('clientOwnerPhone');
    if (n && !n.value.trim()) { n.value = S.prof.name || ''; n.dispatchEvent(new Event('input', { bubbles: true })); }
    if (p && !p.value.trim()) { p.value = normPhone(S.prof.phone); p.dispatchEvent(new Event('input', { bubbles: true })); }
  }
  function addPlotHint() {
    var host = document.getElementById('clientSecretNumber');
    if (!host) return;
    var wrap = host.closest('div');
    if (!wrap || wrap.querySelector('.c126-plotnote')) return;
    var d = el('div', 'c126-note c126-plotnote', 'اكتب رقم القطعة زي ما هو في الورق — إحنا اللي بنحدد المجاورة واللوكيشن من بياناتنا.');
    d.style.color = '#fcd34d';
    wrap.appendChild(d);
    host.required = true;
  }
  /* حماية: أي إعلان عميل بيتبعت لازم يكون له حساب + مفيش لوكيشن من العميل */
  function guardSubmitData() {
    var form = document.getElementById('clientSubmitForm');
    if (!form || form.__c126g) return;
    form.__c126g = 1;
    form.addEventListener('submit', function () {
      var sel = document.getElementById('clientLocation');
      if (sel) { sel.required = false; if (!sel.value) sel.value = LOC_PENDING; }
      if (isIn()) {
        try { window.__c126Owner = { id: S.prof.id, phone: normPhone(S.prof.phone), name: S.prof.name }; } catch (e) { }
      }
    }, true);
  }

  /* ================= كارت العملاء (اللوحة) ================= */
  var admOv = null;
  function bindClientsCard() {
    var cards = document.querySelectorAll('[data-adm="clients"]');
    Array.prototype.forEach.call(cards, function (c) {
      if (c.__c126) return; c.__c126 = 1;
      var sub = c.querySelector('.list-title span');
      if (sub) { sub.textContent = 'عميل عادي + القسم الذهبي'; sub.style.color = '#6ee7b7'; }
      c.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
        openCustomers();
      }, true);
    });
  }
  function openCustomers() {
    if (admOv) admOv.remove();
    admOv = el('div', 'c126-ov'); admOv.id = 'c126Adm';
    admOv.innerHTML = ''
      + '<div class="c126-card c126-full">'
      + '  <div class="c126-h"><b>كارت العملاء</b><button type="button" class="c126-x" id="c126AdmX">×</button></div>'
      + '  <div class="c126-big" id="c126CardReg"><div class="ic">👥</div><div style="flex:1"><div class="t">العملاء العاديون</div><div class="s" id="c126RegSub">بياناتهم وإعلاناتهم</div></div><span class="c126-pill" id="c126RegCount">…</span></div>'
      + '  <div class="c126-big" id="c126CardGold" style="border-color:rgba(230,195,106,.7)"><div class="ic">👑</div><div style="flex:1"><div class="t">عملاء القسم الذهبي</div><div class="s" id="c126GoldSub">الاشتراكات والمدفوعات</div></div><span class="c126-pill" id="c126GoldCount">…</span></div>'
      + '  <div id="c126AdmBody"></div>'
      + '</div>';
    document.body.appendChild(admOv);
    admOv.querySelector('#c126AdmX').onclick = function () { admOv.remove(); admOv = null; };
    admOv.addEventListener('click', function (e) { if (e.target === admOv) { admOv.remove(); admOv = null; } });
    admOv.querySelector('#c126CardReg').onclick = function () { viewRegular(); };
    admOv.querySelector('#c126CardGold').onclick = function () { viewGold(); };
    viewRegular();
  }
  function admBody(html) { var b = document.getElementById('c126AdmBody'); if (b) b.innerHTML = html; }
  function backToCards() {
    admBody('<div class="c126-note">اختار الكارت اللي فوق.</div>');
  }

  /* ---- العملاء العاديون ---- */
  function viewRegular() {
    admBody('<div class="c126-note">بنحمل بيانات العملاء…</div>');
    admRpc('cust_admin_list2', {}).then(function (rows) {
      var list = Array.isArray(rows) ? rows : ((rows && rows.data) || []);
      var c = document.getElementById('c126RegCount'); if (c) c.textContent = arNum(list.length);
      if (!list.length) { admBody('<div class="c126-note">مفيش عملاء مسجلين لسه.</div>'); return; }
      var props = [];
      try { props = (typeof window.__sohagPropsList === 'function' ? window.__sohagPropsList() : []) || []; } catch (e) { }
      var html = '<div class="c126-sec">العملاء (' + arNum(list.length) + ')</div>';
      list.forEach(function (r) {
        var ph = normPhone(r.phone);
        var ads = props.filter(function (p) { return normPhone(String(p.ownerPhone || '').split(' - ').pop()) === ph; });
        var blocked = r.status && r.status !== 'active';
        html += '<div class="c126-item" style="flex-wrap:wrap">'
          + '<div class="c126-av" style="width:38px;height:38px;font-size:14px">' + (r.avatar_url ? '<img src="' + esc(r.avatar_url) + '" alt="">' : esc(String(r.name || '؟').charAt(0))) + '</div>'
          + '<div style="flex:1;min-width:110px"><div class="nm">' + esc(r.name || 'بدون اسم') + (blocked ? ' <span class="c126-pill red">موقوف</span>' : '') + '</div>'
          + '<div class="ph">' + esc(r.phone || '') + '</div>'
          + '<div class="ph" style="color:#7f93ab">تسجيل ' + esc(dshort(r.created_at)) + ' • إعلانات ' + arNum(ads.length) + '</div></div>'
          + '<button type="button" class="c126-mini ' + (blocked ? 'grn' : 'red') + '" data-st="' + (blocked ? 'active' : 'blocked') + '" data-id="' + esc(r.id) + '">' + (blocked ? 'تشغيل' : 'إيقاف') + '</button>'
          + '</div>';
      });
      admBody(html);
      Array.prototype.forEach.call(document.querySelectorAll('#c126AdmBody .c126-mini[data-id]'), function (b) {
        b.onclick = function () {
          var st = b.getAttribute('data-st'), id = b.getAttribute('data-id');
          b.disabled = true;
          admRpc('cust_admin_set', { p_id: id, p_status: st }).then(function () { toast('اتحدث ✓'); viewRegular(); })
            .catch(function (e) { b.disabled = false; toast('مش قادر: ' + (e.message || '').slice(0, 50), true); });
        };
      });
    }).catch(function (e) {
      admBody('<div class="c126-note" style="color:#fca5a5">مش قادر أقرا قايمة العملاء (' + esc((e.message || '').slice(0, 70)) + ').<br>غالبًا دالة cust_admin_list2 لسه ما اتنفذتش على قاعدة البيانات.</div>');
    });
  }

  /* ---- عملاء القسم الذهبي ---- */
  function viewGold() {
    admBody('<div class="c126-note">بنحمل اشتراكات القسم الذهبي…</div>');
    admRpc('admin_prem_statement', {}).then(function (rows) {
      var list = Array.isArray(rows) ? rows : ((rows && rows.data) || []);
      var c = document.getElementById('c126GoldCount'); if (c) c.textContent = arNum(list.length);
      if (!list.length) { admBody('<div class="c126-note">مفيش مشتركين في القسم الذهبي.</div>'); return; }
      var paid = list.reduce(function (a, x) { return a + (+x.paid_egp || 0); }, 0);
      var act = list.filter(function (x) { return !x.expired && x.status !== 'suspended'; }).length;
      var html = '<div class="c126-sec">إجمالي ' + arNum(list.length) + ' مشترك • نشط ' + arNum(act) + ' • مدفوع ' + arNum(paid) + ' ج.م</div>';
      list.forEach(function (s) {
        var st = s.expired ? '<span class="c126-pill red">منتهي</span>' : (s.status === 'suspended' ? '<span class="c126-pill red">موقوف</span>' : '<span class="c126-pill grn">نشط</span>');
        html += '<div class="c126-item" style="flex-wrap:wrap;gap:6px">'
          + '<div style="flex:1;min-width:130px"><div class="nm">' + esc(s.display_name || s.username || '') + ' ' + st + '</div>'
          + '<div class="ph">' + esc(s.username || '') + '</div>'
          + '<div class="ph" style="color:#7f93ab">الباقة: ' + esc(s.plan || '—') + ' • مدفوع: ' + (s.paid_egp == null ? '—' : arNum(s.paid_egp)) + ' ج.م</div>'
          + '<div class="ph" style="color:#7f93ab">من ' + esc(dshort(s.start_at)) + ' إلى ' + esc(dshort(s.end_at)) + '</div></div>'
          + '<div style="display:flex;gap:5px;flex-wrap:wrap">'
          + '<button type="button" class="c126-mini ' + (s.status === 'suspended' ? 'grn' : 'red') + '" data-act="susp" data-id="' + esc(s.id) + '" data-st="' + (s.status === 'suspended' ? 'active' : 'suspended') + '">' + (s.status === 'suspended' ? 'تشغيل' : 'إيقاف') + '</button>'
          + '<button type="button" class="c126-mini" data-act="ext" data-id="' + esc(s.id) + '">تجديد</button>'
          + '<button type="button" class="c126-mini" data-act="edit" data-id="' + esc(s.id) + '" data-nm="' + esc(s.display_name || '') + '">تعديل</button>'
          + '</div></div>';
      });
      admBody(html);
      Array.prototype.forEach.call(document.querySelectorAll('#c126AdmBody .c126-mini[data-act]'), function (b) {
        b.onclick = function () {
          var act = b.getAttribute('data-act'), id = b.getAttribute('data-id');
          if (act === 'susp') {
            b.disabled = true;
            admRpc('admin_prem_sub_set', { p_id: id, p_end_at: null, p_status: b.getAttribute('data-st') })
              .then(function () { toast('اتحدث ✓'); viewGold(); })
              .catch(function (e) { b.disabled = false; toast('مش قادر: ' + (e.message || '').slice(0, 50), true); });
          } else if (act === 'ext') {
            var n = parseInt(prompt('تجديد بكام يوم؟ (مثال: 30)', '30') || '', 10);
            if (!n) return;
            b.disabled = true;
            admRpc('admin_prem_sub_extend', { p_id: id, p_days: n })
              .then(function () { toast('اتجدد ' + arNum(n) + ' يوم ✓'); viewGold(); })
              .catch(function (e) { b.disabled = false; toast('مش قادر: ' + (e.message || '').slice(0, 50), true); });
          } else if (act === 'edit') {
            var nn = prompt('الاسم الظاهر', b.getAttribute('data-nm') || '');
            if (nn == null) return;
            admRpc('admin_prem_sub_edit', { p_id: id, p_display: String(nn).trim() })
              .then(function () { toast('اتعدل ✓'); viewGold(); })
              .catch(function (e) { toast('مش قادر: ' + (e.message || '').slice(0, 60), true); });
          }
        };
      });
    }).catch(function (e) {
      admBody('<div class="c126-note" style="color:#fca5a5">مش قادر أقرا الاشتراكات (' + esc((e.message || '').slice(0, 70)) + ').<br>اتأكد إنك داخل اللوحة بجلسة الإدارة.</div>');
    });
  }

  /* ================= حماية الاعتماد: إعلان بلا مجاورة ما يتنشرش ================= */
  function hookApprove() {
    if (typeof window.approvePending !== 'function' || window.approvePending.__c126) return false;
    var orig = window.approvePending;
    var w = function (id) {
      var sub = null;
      try {
        var raw = JSON.parse(localStorage.getItem('abuelhamd_pending') || '[]');
        sub = (raw || []).filter(function (x) { return x && x.id === id; })[0] || null;
      } catch (e) { }
      if (sub && String(sub.location || '').trim() === LOC_PENDING) {
        toast('لازم تحدد المجاورة من بياناتنا الأول — اضغط «تعديل» واختار المجاورة', true);
        alert('الإعلان ده جاي من العميل برقم القطعة بس. حدد المجاورة/اللوكيشن من بياناتنا قبل النشر (زر «تعديل»).');
        return;
      }
      return orig.apply(this, arguments);
    };
    w.__c126 = 1;
    window.approvePending = w;
    return true;
  }

  /* ================= تشغيل ================= */
  function boot() {
    injectCss();
    restore();
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      try { paintHeader(); } catch (e) { }
      try { bindClientsCard(); } catch (e) { }
      try { hookApprove(); } catch (e) { }
      try { hookSubmit(); } catch (e) { }
      if (tries > 150) clearInterval(t);
    }, 1200);
    setTimeout(function () { try { hideLocation(); guardSubmitData(); } catch (e) { } }, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  window.__c126 = { openAuth: openAuth, openProfile: openProfile, openCustomers: openCustomers, me: function () { return S.prof; } };
})();
