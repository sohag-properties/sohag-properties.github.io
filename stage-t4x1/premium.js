/* Premium section: members-only. All access checks are server-side (RPCs). */
(function () {
  'use strict';
  var URL_ = 'https://ddjdejmzuucdbsprigbz.supabase.co', KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var ERR = { BAD_LOGIN: 'اسم المستخدم أو كلمة السر غلط', SUB_EXPIRED: 'انتهى اشتراكك أو الحساب موقوف. تواصل مع الإدارة للتجديد', TOO_MANY_ATTEMPTS: 'محاولات كتير غلط. حاول بعد 10 دقايق', DEVICE_LOCKED: 'الحساب ده مربوط بجهاز تاني. تواصل مع الإدارة لفك الربط', DEVICE_REQUIRED: 'المتصفح مش مدعوم', DUPLICATE_TXN: 'رقم العملية ده مستخدم قبل كده', BAD_INPUT: 'راجع البيانات (الاسم، الموبايل، رقم العملية)', IMAGE_TOO_BIG: 'الصورة كبيرة', BUSY: 'الخدمة مشغولة. حاول بعد شوية', BAD_MESSAGE: 'اكتب تفاصيل الطلب (5 حروف على الأقل)', TOO_MANY_REQUESTS: 'وصلت للحد اليومي للطلبات' };
  var SHOW_PLANS = false; /* visitors: login + «قريبا» only; set true to show plans & subscribe request again */
  var tok = null, me = null, offset = 0, timer = null;
  function dev() { var d = localStorage.getItem('prem_dev'); if (!d || d.length < 16) { d = 'd' + Array.from(crypto.getRandomValues(new Uint8Array(20))).map(function (b) { return b.toString(16).padStart(2, '0'); }).join(''); localStorage.setItem('prem_dev', d); } return d; }
  function rpc(fn, args) { if (/^prem_(templates_list|template_get|request_create|requests_mine|pay_request)$/.test(fn)) return Promise.reject(new Error('غير متاح في نسخة التجربة'));
    return fetch(URL_ + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args || {}) })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) { var m = (d && d.message) || ''; var k = Object.keys(ERR).filter(function (x) { return m.indexOf(x) >= 0; })[0]; var e = new Error(k ? ERR[k] : 'حصل خطأ. حاول تاني'); e.code = k; throw e; } return d; }); });
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function root() { var m = document.getElementById('premModal'); if (!m) { m = document.createElement('div'); m.id = 'premModal'; m.className = 'hidden'; m.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#0b1626;overflow:auto;direction:rtl;color:#fff;font-family:inherit'; document.body.appendChild(m); } return m; }
  var C = 'background:#13233b;border:1px solid #c9a24a55;border-radius:16px;padding:14px;margin:10px 0';
  var I = 'width:100%;padding:10px;border-radius:10px;border:1px solid #c9a24a66;background:#0b1626;color:#fff;margin:4px 0;font-size:14px';
  var B = 'background:linear-gradient(90deg,#c9a24a,#e6c36a);color:#0b1626;font-weight:900;border:0;border-radius:12px;padding:10px 16px;cursor:pointer;font-size:14px';
  var B2 = 'background:#1d3354;color:#e6c36a;font-weight:800;border:1px solid #c9a24a66;border-radius:12px;padding:9px 14px;cursor:pointer;font-size:13px';
  function shell(inner, title) { var m = root(); m.classList.remove('hidden'); document.body.style.overflow = 'hidden'; m.innerHTML = '<div style="max-width:560px;margin:0 auto;padding:14px"><div style="display:flex;align-items:center;justify-content:space-between"><div style="font-weight:900;font-size:20px;color:#e6c36a">👑 ' + esc(title || 'سوهاج بريميوم') + '</div><button onclick="premClose()" style="' + B2 + '">إغلاق ✕</button></div><div id="premBody">' + inner + '</div></div>'; }
  function msg(t, ok) { var e = document.getElementById('premMsg'); if (e) { e.style.color = ok ? '#6ee7b7' : '#fca5a5'; e.textContent = t; } }
  window.premClose = function () { var m = root(); m.classList.add('hidden'); document.body.style.overflow = ''; };
  function fmt(s) { s = Math.max(0, s); var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), mi = Math.floor(s % 3600 / 60), se = s % 60; return d + ' يوم ' + h + ' ساعة ' + mi + ' دقيقة ' + se + ' ثانية'; }
  window.premOpen = function () { if (tok && me) return dash(); landing(); };
  function landing() {
    shell('<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px">دخول المشتركين</div><input id="pu" placeholder="اسم المستخدم" autocomplete="username" style="' + I + '"><div style="position:relative"><input id="pp" type="password" placeholder="كلمة السر" autocomplete="current-password" style="' + I + ';padding-left:44px"><button type="button" id="ppEye" onclick="premEye()" aria-label="إظهار كلمة السر" style="position:absolute;left:8px;top:50%;transform:translateY(-50%);background:none;border:0;color:#c9a24a;cursor:pointer;padding:4px;line-height:0"><svg id="ppEyeIc" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg></button></div><button onclick="premLogin()" style="' + B + ';width:100%;margin-top:6px">دخول</button><div id="premMsg" style="margin-top:8px;font-size:13px"></div></div>' +
      (SHOW_PLANS ? '<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px">اشترك في بريميوم</div><div id="plans" style="font-size:13px;color:#cbd5e1">...</div><button onclick="premSub()" style="' + B2 + ';width:100%;margin-top:8px">اطلب اشتراك</button></div>' : '<div style="text-align:center;margin:26px 0 10px"><div style="display:inline-block;padding:10px 34px;border-radius:999px;border:1px solid #c9a24a88;background:linear-gradient(90deg,#c9a24a22,#e6c36a22);color:#e6c36a;font-weight:900;font-size:20px;letter-spacing:.5px">قريبا</div></div><div style="margin:6px 0 4px;text-align:center;font-size:12px;color:#94a3b8">الخدمات الجاية</div><div style="display:flex;align-items:center;gap:10px;padding:11px 12px;margin:7px 0;border-radius:12px;background:linear-gradient(90deg,#13233b,#1a3050);border:1px solid #c9a24a44;font-weight:800;font-size:15px;color:#fff"><span style="font-size:20px">🗺️</span><span>الخريطة المتطورة</span></div><div style="display:flex;align-items:center;gap:10px;padding:11px 12px;margin:7px 0;border-radius:12px;background:linear-gradient(90deg,#13233b,#1a3050);border:1px solid #c9a24a44;font-weight:800;font-size:15px;color:#fff"><span style="font-size:20px">📍</span><span>تحديد موقع أي قطعة بالرقم والمنطقة</span></div><div style="display:flex;align-items:center;gap:10px;padding:11px 12px;margin:7px 0;border-radius:12px;background:linear-gradient(90deg,#13233b,#1a3050);border:1px solid #c9a24a44;font-weight:800;font-size:15px;color:#fff"><span style="font-size:20px">📐</span><span>معرفة مواصفات القطعة</span></div><div style="display:flex;align-items:center;gap:10px;padding:11px 12px;margin:7px 0;border-radius:12px;background:linear-gradient(90deg,#13233b,#1a3050);border:1px solid #c9a24a44;font-weight:800;font-size:15px;color:#fff"><span style="font-size:20px">🧭</span><span>مواقع جوجل ماب للمعالم والقطع</span></div><div style="display:flex;align-items:center;gap:10px;padding:11px 12px;margin:7px 0;border-radius:12px;background:linear-gradient(90deg,#13233b,#1a3050);border:1px solid #c9a24a44;font-weight:800;font-size:15px;color:#fff"><span style="font-size:20px">📄</span><span>نماذج عقود جاهزة للطباعة</span></div><div style="display:flex;align-items:center;gap:10px;padding:11px 12px;margin:7px 0;border-radius:12px;background:linear-gradient(90deg,#13233b,#1a3050);border:1px solid #c9a24a44;font-weight:800;font-size:15px;color:#fff"><span style="font-size:20px">💬</span><span>طلب استشارة أو معاينة</span></div>'));
    if (SHOW_PLANS) rpc('prem_plans_public').then(function (p) { var e = document.getElementById('plans'); if (!e) return; e.innerHTML = p.length ? p.map(function (x) { return '<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed #ffffff22"><span>' + esc(x.name) + ' (' + x.days + ' يوم)</span><b style="color:#e6c36a">' + (x.price_egp == null ? '' : esc(x.price_egp) + ' جنيه') + '</b></div>'; }).join('') : 'الأسعار قريبًا'; window._premPlans = p; }).catch(function () { });
  }
  window.premLogin = function () {
    var u = document.getElementById('pu').value, p = document.getElementById('pp').value; msg('...', true);
    rpc('prem_login', { p_username: u, p_password: p, p_device: dev() }).then(function (r) { if (r.error) { var e = new Error(ERR[r.error] || 'حصل خطأ'); e.code = r.error; throw e; } tok = r.token; offset = new Date(r.server_now).getTime() - Date.now(); try { sessionStorage.setItem('prem_tok', tok); } catch (e) { } return rpc('prem_me', { p_token: tok }); }).then(function (m) { me = m; dash(); }).catch(function (e) { msg(e.message); });
  };
  function out(why) { clearInterval(timer); if (tok) rpc('prem_logout', { p_token: tok }).catch(function () { }); tok = null; me = null; try { sessionStorage.removeItem('prem_tok'); } catch (e) { } landing(); if (why) msg(why); }
  window.premLogout = function () { out(); };
  function dash() {
    var end = new Date(me.end_at).getTime();
    shell('<div style="' + C + '"><div style="font-weight:900">أهلاً ' + esc(me.display_name) + '</div><div style="font-size:12px;color:#cbd5e1">' + esc(me.plan || '') + '</div><div style="margin-top:8px;color:#e6c36a;font-weight:900" id="left"></div><div style="font-size:12px;color:#94a3b8">ينتهي: ' + new Date(end).toLocaleString('ar-EG') + '</div><button onclick="premLogout()" style="' + B2 + ';margin-top:8px">تسجيل خروج</button></div>' +
      '<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px">🗺️ الخريطة المتقدمة</div><div style="font-size:12px;color:#cbd5e1;margin-bottom:6px">أسماء المناطق على الخريطة، وموقع أي قطعة على جوجل</div><button onclick="premMap()" style="' + B + ';width:100%">فتح الخريطة</button></div>' +
      '<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px">📄 نماذج العقود (للطباعة)</div><div id="tpls" style="font-size:13px">...</div></div>' +
      '<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px">طلب استشارة أو معاينة</div><select id="rk" style="' + I + '"><option value="consultation">استشارة</option><option value="inspection">معاينة</option></select><textarea id="rm" rows="4" placeholder="اكتب تفاصيل طلبك" style="' + I + '"></textarea><input id="rph" placeholder="رقم موبايل للتواصل (اختياري)" style="' + I + '"><button onclick="premReq()" style="' + B + ';width:100%">إرسال للإدارة</button><div id="premMsg" style="margin-top:8px;font-size:13px"></div></div>' +
      '<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px">طلباتي وردود الإدارة</div><div id="mine" style="font-size:13px">...</div></div>');
    clearInterval(timer);
    function tick() { var s = Math.floor((end - (Date.now() + offset)) / 1000); var e = document.getElementById('left'); if (e) e.textContent = '⏳ المتبقي: ' + fmt(s); if (s <= 0) out('انتهى اشتراكك'); }
    tick(); timer = setInterval(tick, 1000);
    rpc('prem_templates_list', { p_token: tok }).then(function (l) { var e = document.getElementById('tpls'); if (e) e.innerHTML = l.length ? l.map(function (t) { return '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0"><span>' + esc(t.title) + '</span><button onclick="premTpl(' + t.id + ')" style="' + B2 + '">تحميل / طباعة</button></div>'; }).join('') : 'لا توجد نماذج بعد'; }).catch(function (e) { if (e.code === 'SUB_EXPIRED') out(e.message); });
    mine();
  }
  function mine() { rpc('prem_requests_mine', { p_token: tok }).then(function (l) { var e = document.getElementById('mine'); if (!e) return; e.innerHTML = l.length ? l.map(function (r) { return '<div style="padding:8px 0;border-bottom:1px dashed #ffffff22"><b>' + (r.kind === 'inspection' ? 'معاينة' : 'استشارة') + '</b> <span style="color:#94a3b8">(' + ({ new: 'جديد', seen: 'تمت المشاهدة', replied: 'تم الرد', closed: 'مغلق' }[r.status] || r.status) + ')</span><div>' + esc(r.message) + '</div>' + (r.owner_reply ? '<div style="margin-top:4px;color:#6ee7b7">رد الإدارة: ' + esc(r.owner_reply) + '</div>' : '') + '</div>'; }).join('') : 'لا توجد طلبات'; }).catch(function () { }); }
  window.premReq = function () { rpc('prem_request_create', { p_token: tok, p_kind: document.getElementById('rk').value, p_message: document.getElementById('rm').value, p_phone: document.getElementById('rph').value }).then(function () { document.getElementById('rm').value = ''; msg('تم الإرسال للإدارة ✅', true); mine(); }).catch(function (e) { if (e.code === 'SUB_EXPIRED') out(e.message); else msg(e.message); }); };
  window.premTpl = function (id) {
    rpc('prem_template_get', { p_token: tok, p_id: id }).then(function (t) { var bin = atob(t.data_b64), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); var u = URL.createObjectURL(new Blob([a], { type: t.mime || 'application/pdf' })); var l = document.createElement('a'); l.href = u; l.download = t.filename; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { window.open(u, '_blank'); }, 300); }).catch(function (e) { msg(e.message); });
  };
  window.premSub = function () {
    if (!SHOW_PLANS) return;
    var p = window._premPlans || [];
    shell('<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px">طلب اشتراك</div><div style="font-size:12px;color:#cbd5e1;margin-bottom:6px">حوّل المبلغ للمحفظة على رقم الإدارة 01112303616 ثم املأ البيانات. بعد التأكد من التحويل تصلك بيانات الدخول.</div><input id="sn" placeholder="الاسم" style="' + I + '"><input id="sp" placeholder="رقم موبايلك" inputmode="tel" style="' + I + '"><select id="spl" style="' + I + '">' + p.map(function (x) { return '<option value="' + x.id + '">' + esc(x.name) + ' - ' + x.days + ' يوم' + (x.price_egp == null ? '' : ' - ' + esc(x.price_egp) + ' جنيه') + '</option>'; }).join('') + '</select><input id="st" placeholder="رقم عملية التحويل" style="' + I + '"><input id="ss" placeholder="رقم المحفظة اللي حولت منها" inputmode="tel" style="' + I + '"><input id="sa" placeholder="المبلغ المحوّل" inputmode="decimal" style="' + I + '"><label style="font-size:12px;color:#cbd5e1">صورة التحويل (اختياري)</label><input id="sf" type="file" accept="image/*" style="' + I + '"><button onclick="premSend()" style="' + B + ';width:100%;margin-top:6px">إرسال الطلب</button><div id="premMsg" style="margin-top:8px;font-size:13px"></div><button onclick="premOpen()" style="' + B2 + ';margin-top:8px">رجوع</button></div>');
  };
  function shrink(file) { return new Promise(function (res) { if (!file) return res(null); var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () { var s = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * s; c.height = im.height * s; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.7).split(',')[1]); }; im.onerror = function () { res(null); }; im.src = r.result; }; r.readAsDataURL(file); }); }
  window.premSend = function () {
    var g = function (i) { return document.getElementById(i).value; }; msg('...', true);
    shrink(document.getElementById('sf').files[0]).then(function (shot) { return rpc('prem_pay_request', { p_name: g('sn'), p_phone: g('sp'), p_plan: +g('spl') || null, p_txn: g('st'), p_sender: g('ss'), p_amount: parseFloat(g('sa')) || null, p_shot: shot }); }).then(function (r) {
      shell('<div style="' + C + ';text-align:center"><div style="font-size:40px">✅</div><div style="font-weight:900">تم استلام طلبك</div><div style="margin:8px 0">كود الطلب: <b style="color:#e6c36a;font-size:22px">' + esc(r.code) + '</b></div><div style="font-size:12px;color:#cbd5e1">احتفظ بالكود. هنراجع التحويل ونبعتلك بيانات الدخول.</div><button onclick="premClose()" style="' + B2 + ';margin-top:10px">تمام</button></div>');
    }).catch(function (e) { msg(e.message); });
  };

  /* ===== Premium map: plot pins with zone labels + locator ===== */
  var PAL = ['#f59e0b', '#38bdf8', '#34d399', '#f472b6', '#a78bfa', '#fb7185', '#facc15', '#22d3ee'];
  var MP = null;
  window.premMap = function () {
    shell('<div id="mapWrap" style="margin-top:8px"><div style="' + C + '">...</div></div>', 'الخريطة المتقدمة');
    rpc('prem_map_get_stage', { p_token: tok }).then(function (D) { mapInit(D); }).catch(function (e) { if (e.code === 'SUB_EXPIRED') out(e.message); else msg(e.message); });
  };
  function mapInit(D) {
    var areas = [], pts = [], si = 0;
    (D.t || []).forEach(function (sec, i) { (sec.s || []).forEach(function (sub) { (sub.l || []).forEach(function (l) {
      if (l.p && l.p.length) areas.push({ name: l.n, sec: sec.n, sub: sub.n, c: PAL[i % PAL.length], p: l.p });
      else if (l.pt) pts.push({ name: l.n, sec: sec.n, c: PAL[i % PAL.length], lat: l.pt[0], lon: l.pt[1] });
    }); }); });
    var all = []; areas.forEach(function (a) { a.p.forEach(function (q) { all.push(q); }); }); pts.forEach(function (q) { all.push([0, q.lat, q.lon]); });
    if (!all.length) { document.getElementById('mapWrap').innerHTML = '<div style="' + C + '">لا توجد بيانات خريطة بعد</div>'; return; }
    var lat0 = all.reduce(function (a, q) { return a + q[1]; }, 0) / all.length, lon0 = all.reduce(function (a, q) { return a + q[2]; }, 0) / all.length, kx = Math.cos(lat0 * Math.PI / 180) * 111320, ky = 110574;
    function px(lat, lon) { return [(lon - lon0) * kx, -(lat - lat0) * ky]; }
    areas.forEach(function (a) { a.m = a.p.map(function (q) { return px(q[1], q[2]); }); var cx = 0, cy = 0; a.m.forEach(function (m) { cx += m[0]; cy += m[1]; }); a.cx = cx / a.m.length; a.cy = cy / a.m.length; });
    pts.forEach(function (q) { q.m = px(q.lat, q.lon); });
    var sorted = areas.slice().sort(function (a, b) { return b.p.length - a.p.length; });
    var opts = areas.map(function (a, i) { return '<option value="' + i + '">' + esc(a.name) + '</option>'; }).join('');
    document.getElementById('mapWrap').innerHTML = '<div style="' + C + ';padding:8px"><div style="display:flex;gap:6px"><select id="mA" style="' + I + ';flex:2">' + opts + '</select><input id="mN" placeholder="رقم القطعة" inputmode="numeric" style="' + I + ';flex:1"><button onclick="premMapFind()" style="' + B + '">بحث</button></div><div id="mMsg" style="font-size:12px;color:#fca5a5"></div></div>' +
      '<div style="position:relative;height:58vh;border-radius:16px;overflow:hidden;border:1px solid #c9a24a55;background:#0e1b2e"><canvas id="mC" style="width:100%;height:100%;touch-action:none;display:block"></canvas><div style="position:absolute;left:8px;top:8px;display:flex;flex-direction:column;gap:6px"><button onclick="premMapZ(1.5)" style="' + B2 + '">+</button><button onclick="premMapZ(1/1.5)" style="' + B2 + '">-</button><button onclick="premMapFit()" style="' + B2 + '">⤢</button></div></div>' +
      '<div id="mInfo" style="' + C + ';font-size:13px;color:#cbd5e1">اضغط على أي قطعة لتفاصيلها، أو اختر المنطقة واكتب رقم القطعة.</div>' +
      '<button onclick="premClose();try{switchTab(\'citymap\')}catch(e){}" style="' + B2 + ';width:100%">فتح مخطط المدينة (الخريطة العامة)</button><button onclick="premOpen()" style="' + B2 + ';width:100%;margin-top:8px">رجوع</button>';
    var cv = document.getElementById('mC'), ctx = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2);
    var v = { x: 0, y: 0, s: 1 }, sel = null, ptr = {}, pinch = null, drag = null, moved = false;
    var b = { x0: 1e12, y0: 1e12, x1: -1e12, y1: -1e12 };
    areas.forEach(function (a) { a.m.forEach(function (m) { b.x0 = Math.min(b.x0, m[0]); b.x1 = Math.max(b.x1, m[0]); b.y0 = Math.min(b.y0, m[1]); b.y1 = Math.max(b.y1, m[1]); }); }); pts.forEach(function (q) { b.x0 = Math.min(b.x0, q.m[0]); b.x1 = Math.max(b.x1, q.m[0]); b.y0 = Math.min(b.y0, q.m[1]); b.y1 = Math.max(b.y1, q.m[1]); });
    function size() { var w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== w * dpr) { cv.width = w * dpr; cv.height = h * dpr; } return [w, h]; }
    function fit() { var z = size(); v.x = (b.x0 + b.x1) / 2; v.y = (b.y0 + b.y1) / 2; v.s = Math.min(z[0] / (b.x1 - b.x0 + 200), z[1] / (b.y1 - b.y0 + 200)); draw(); }
    function toS(m) { var z = size(); return [(m[0] - v.x) * v.s + z[0] / 2, (m[1] - v.y) * v.s + z[1] / 2]; }
    function draw() {
      var z = size(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, z[0], z[1]);
      var r = Math.max(1.5, Math.min(5, v.s * 6));
      areas.forEach(function (a) { ctx.fillStyle = a.c; ctx.globalAlpha = 0.9; a.m.forEach(function (m) { var p = toS(m); if (p[0] < -5 || p[1] < -5 || p[0] > z[0] + 5 || p[1] > z[1] + 5) return; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fill(); }); });
      ctx.globalAlpha = 1;
      pts.forEach(function (q) { var p = toS(q.m); ctx.fillStyle = '#fff'; ctx.strokeStyle = q.c; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p[0], p[1], 6, 0, 7); ctx.fill(); ctx.stroke(); });
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; var boxes = [];
      function label(txt, p, fs, col) { ctx.font = '800 ' + fs + 'px sans-serif'; var w = ctx.measureText(txt).width + 6, bx = [p[0] - w / 2, p[1] - fs / 2, p[0] + w / 2, p[1] + fs / 2]; if (bx[2] < 0 || bx[0] > z[0] || bx[3] < 0 || bx[1] > z[1]) return; for (var i = 0; i < boxes.length; i++) { var o = boxes[i]; if (bx[0] < o[2] && bx[2] > o[0] && bx[1] < o[3] && bx[3] > o[1]) return; } boxes.push(bx); ctx.lineWidth = 4; ctx.strokeStyle = '#0b1626'; ctx.strokeText(txt, p[0], p[1]); ctx.fillStyle = col; ctx.fillText(txt, p[0], p[1]); }
      pts.forEach(function (q) { var p = toS(q.m); label(q.name, [p[0], p[1] - 14], 12, '#fff'); });
      sorted.forEach(function (a) { label(a.name, toS([a.cx, a.cy]), 13, a.c); });
      if (v.s > 0.9) { areas.forEach(function (a) { a.m.forEach(function (m, i) { var p = toS(m); if (p[0] < 0 || p[1] < 0 || p[0] > z[0] || p[1] > z[1]) return; ctx.font = '700 9px sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText(a.p[i][0], p[0], p[1] - 9); }); }); }
      if (sel) { var p = toS(sel.m); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p[0], p[1], 11, 0, 7); ctx.stroke(); ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0], p[1], 11, 0, 7); ctx.stroke(); }
    }
    function info(it) {
      sel = it; var la = it.lat, lo = it.lon;
      document.getElementById('mInfo').innerHTML = '<div style="font-weight:900;color:#e6c36a">' + esc(it.area) + (it.num ? ' - قطعة ' + esc(it.num) : '') + '</div>' + '<div style="font-size:13px;font-weight:900;color:#fff;margin:2px 0">' + (it.ar ? 'المساحة: ' + Number(it.ar).toLocaleString('ar-EG', { maximumFractionDigits: 2 }) + ' م²' : 'المساحة: غير متاحة لهذه القطعة') + '</div>' + (it.area !== 'منطقة النخيل' && it.x ? '<canvas id="mPlot" width="780" height="585" onclick="plotBig()" style="width:100%;border-radius:10px;margin:6px 0;display:block;background:#f1ede4"></canvas>' : '') + (it.area === 'منطقة النخيل' && it.num ? '<img src="plots/nakheel/' + encodeURIComponent(it.num) + '.jpg" alt="موقع القطعة" loading="lazy" onclick="window.open(this.src)" style="width:100%;border-radius:10px;margin:6px 0;display:block">' : '') + '<div style="font-size:12px;color:#94a3b8">' + esc(it.sec || '') + '</div><div style="font-size:12px;margin:4px 0">الإحداثيات: ' + la.toFixed(5) + ', ' + lo.toFixed(5) + '</div><a target="_blank" rel="noopener" href="https://www.google.com/maps?q=' + la + ',' + lo + '" style="' + B + ';display:block;text-align:center;text-decoration:none;margin-top:6px">فتح في خرائط جوجل</a><a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=' + la + ',' + lo + '" style="' + B2 + ';display:block;text-align:center;text-decoration:none;margin-top:6px">ابدأ الملاحة</a><div style="font-size:11px;color:#94a3b8;margin-top:6px">الموقع تقريبي (حوالي متر إلى مترين). راجع القطعة على الطبيعة.</div>'; if (it.area !== 'منطقة النخيل' && it.x) plotDraw(it, document.getElementById('mPlot')); draw();
    }
    function nearest(sx, sy) { var best = null, bd = 22; areas.forEach(function (a) { a.m.forEach(function (m, i) { var p = toS(m), d = Math.hypot(p[0] - sx, p[1] - sy); if (d < bd) { bd = d; best = { area: a.name, sec: a.sub, num: a.p[i][0], lat: a.p[i][1], lon: a.p[i][2], ar: a.p[i][3], x: a.p[i][4], y: a.p[i][5], m: m }; } }); }); pts.forEach(function (q) { var p = toS(q.m), d = Math.hypot(p[0] - sx, p[1] - sy); if (d < bd) { bd = d; best = { area: q.name, sec: q.sec, lat: q.lat, lon: q.lon, m: q.m }; } }); return best; }
    function zoomAt(f, sx, sy) { var z = size(), wx = (sx - z[0] / 2) / v.s + v.x, wy = (sy - z[1] / 2) / v.s + v.y; v.s = Math.max(0.02, Math.min(40, v.s * f)); v.x = wx - (sx - z[0] / 2) / v.s; v.y = wy - (sy - z[1] / 2) / v.s; draw(); }
    cv.onpointerdown = function (e) { cv.setPointerCapture(e.pointerId); ptr[e.pointerId] = [e.offsetX, e.offsetY]; moved = false; var k = Object.keys(ptr); if (k.length === 2) { pinch = Math.hypot(ptr[k[0]][0] - ptr[k[1]][0], ptr[k[0]][1] - ptr[k[1]][1]); } drag = [e.offsetX, e.offsetY]; };
    cv.onpointermove = function (e) { if (!ptr[e.pointerId]) return; ptr[e.pointerId] = [e.offsetX, e.offsetY]; var k = Object.keys(ptr); if (k.length === 2 && pinch) { var d = Math.hypot(ptr[k[0]][0] - ptr[k[1]][0], ptr[k[0]][1] - ptr[k[1]][1]); zoomAt(d / pinch, (ptr[k[0]][0] + ptr[k[1]][0]) / 2, (ptr[k[0]][1] + ptr[k[1]][1]) / 2); pinch = d; moved = true; } else if (k.length === 1 && drag) { var dx = e.offsetX - drag[0], dy = e.offsetY - drag[1]; if (Math.abs(dx) + Math.abs(dy) > 3) moved = true; v.x -= dx / v.s; v.y -= dy / v.s; drag = [e.offsetX, e.offsetY]; draw(); } };
    cv.onpointerup = cv.onpointercancel = function (e) { var wasTap = !moved && Object.keys(ptr).length === 1; delete ptr[e.pointerId]; pinch = null; drag = null; if (wasTap) { var n = nearest(e.offsetX, e.offsetY); if (n) info(n); } };
    cv.onwheel = function (e) { e.preventDefault(); zoomAt(e.deltaY < 0 ? 1.25 : 0.8, e.offsetX, e.offsetY); };
    window.premMapZ = function (f) { var z = size(); zoomAt(f, z[0] / 2, z[1] / 2); };
    window.premMapFit = fit;
    window.premMapFind = function () { var a = areas[+document.getElementById('mA').value], n = document.getElementById('mN').value.trim(), e = document.getElementById('mMsg'); e.textContent = ''; var i = a.p.findIndex(function (q) { return String(q[0]) === n; }); if (i < 0) { e.textContent = 'الرقم ده مش مسجل في ' + a.name + ' (الأرقام من ' + a.p[0][0] + ' إلى ' + a.p[a.p.length - 1][0] + ' والتسجيل لسه مستمر)'; return; } v.x = a.m[i][0]; v.y = a.m[i][1]; v.s = Math.max(v.s, 2.5); info({ area: a.name, sec: a.sub, num: a.p[i][0], lat: a.p[i][1], lon: a.p[i][2], ar: a.p[i][3], x: a.p[i][4], y: a.p[i][5], m: a.m[i] }); };
    fit(); setTimeout(fit, 150);
  }
  (function btn() { function add() { if (document.getElementById('premBtn')) return; var h = document.querySelector('header .flex.flex-wrap.items-center.gap-1\\.5'); if (!h) return; var b = document.createElement('button'); b.id = 'premBtn'; b.type = 'button'; b.onclick = window.premOpen; b.style.cssText = 'background:linear-gradient(90deg,#c9a24a,#f3d77a);color:#0b1626;font-weight:900;font-size:12px;border-radius:12px;padding:8px 12px;cursor:pointer;border:0;box-shadow:0 0 10px #e6c36a88'; b.innerHTML = '👑 بريميوم'; h.insertBefore(b, h.firstChild); var hd=document.querySelector('header'); if(hd&&!document.getElementById('premBanner')){var bn=document.createElement('button');bn.id='premBanner';bn.type='button';bn.onclick=window.premOpen;bn.style.cssText='display:flex;align-items:center;justify-content:center;gap:8px;width:100%;border:0;cursor:pointer;background:linear-gradient(90deg,#b8862b,#f3d77a,#b8862b);color:#0b1626;font-weight:900;font-size:14px;padding:9px 12px;direction:rtl';bn.innerHTML='<span style="font-size:20px">👑</span><span>قسم بريميوم للمشتركين: استشارات، معاينات ونماذج عقود</span><span style="background:#0b1626;color:#f3d77a;border-radius:10px;padding:3px 10px;font-size:12px">اعرف أكتر ◀</span>';hd.parentNode.insertBefore(bn,hd.nextSibling);} } if (document.readyState !== 'loading') add(); else document.addEventListener('DOMContentLoaded', add); })();

  /* plot picture from the city drawing (same vector chunks as the city map); area printed from the stored value */
  var CMB = null, CMM = null, CMC = {};
  function cmJSON(u) { return fetch(u).then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function () { return fetch('../' + u).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }); }
  function cmChunk(k) { return CMC[k] || (CMC[k] = cmJSON('citymap/c/' + k + '.json').catch(function () { return { f: [], t: [] }; })); }
  function plotDraw(it, cv) {
    if (!cv) return; var R = 62, cx = it.x, cy = it.y;
    var mp = CMM ? Promise.resolve(CMM) : cmJSON('citymap/meta.json').then(function (m) { CMM = m; return m; });
    mp.then(function (meta) {
      var keys = [], C = meta.cell;
      for (var i = Math.floor((cx - R) / C); i <= Math.floor((cx + R) / C); i++) for (var j = Math.floor((cy - R * 0.75) / C); j <= Math.floor((cy + R * 0.75) / C); j++) { var k = i + '_' + j; if (meta.cells.indexOf(k) !== -1) keys.push(k); }
      return Promise.all(keys.map(cmChunk)).then(function (cs) {
        var W = cv.width, H = cv.height, sc = W / (2 * R), ctx = cv.getContext('2d'), HR = H / sc / 2;
        function X(x) { return (x - cx) * sc + W / 2; } function Y(y) { return H / 2 - (y - cy) * sc; }
        ctx.fillStyle = '#f1ede4'; ctx.fillRect(0, 0, W, H);
        var feats = [], texts = [];
        cs.forEach(function (d) {
          (d.f || []).forEach(function (r) { var x = 0, y = 0, p = [], i; for (i = 1; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; p.push([x / 10, y / 10]); } var b = [1e12, 1e12, -1e12, -1e12]; p.forEach(function (q) { b[0] = Math.min(b[0], q[0]); b[1] = Math.min(b[1], q[1]); b[2] = Math.max(b[2], q[0]); b[3] = Math.max(b[3], q[1]); }); if (b[2] < cx - R || b[0] > cx + R || b[3] < cy - HR || b[1] > cy + HR) return; feats.push({ p: p, b: b }); });
          (d.t || []).forEach(function (r) { var x = r[1] / 10, y = r[2] / 10; if (Math.abs(x - cx) < R && Math.abs(y - cy) < HR) texts.push({ s: r[0], x: x, y: y, h: r[3] / 10 }); });
        });
        function ar(p) { var a = 0; for (var i = 0; i < p.length; i++) { var q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return Math.abs(a) / 2; }
        function inside(x, y, p) { var c = false; for (var i = 0, j = p.length - 1; i < p.length; j = i++) { if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; } return c; }
        var sel = null, selA = 1e12;
        feats.forEach(function (f) { var p = f.p, n = p.length; f.cl = n >= 4 && Math.hypot(p[0][0] - p[n - 1][0], p[0][1] - p[n - 1][1]) < 1.5; f.a = f.cl ? ar(p) : 0; if (f.cl && f.a > 40 && f.a < 20000 && f.a < selA && inside(cx, cy, p)) { sel = f; selA = f.a; } });
        feats.forEach(function (f) { if (!f.cl || f.a < 40 || f.a > 20000) return; ctx.beginPath(); f.p.forEach(function (q, i) { if (i) ctx.lineTo(X(q[0]), Y(q[1])); else ctx.moveTo(X(q[0]), Y(q[1])); }); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); });
        ctx.lineJoin = 'round'; ctx.strokeStyle = '#8a8f98'; ctx.lineWidth = 2; ctx.beginPath();
        feats.forEach(function (f) { f.p.forEach(function (q, i) { if (i) ctx.lineTo(X(q[0]), Y(q[1])); else ctx.moveTo(X(q[0]), Y(q[1])); }); });
        ctx.stroke();
        if (sel) { ctx.beginPath(); sel.p.forEach(function (q, i) { if (i) ctx.lineTo(X(q[0]), Y(q[1])); else ctx.moveTo(X(q[0]), Y(q[1])); }); ctx.closePath(); ctx.fillStyle = '#0f9d8a'; ctx.fill(); ctx.strokeStyle = '#065f53'; ctx.lineWidth = 4; ctx.stroke(); }
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        texts.forEach(function (t) { if (!/^[0-9]+$/.test(t.s.trim())) return; var fs = Math.max(11, Math.min(20, t.h * sc * 0.9)); ctx.font = '600 ' + fs + 'px sans-serif'; ctx.fillStyle = '#6b7280'; ctx.fillText(t.s.trim(), X(t.x), Y(t.y)); });
        if (sel) { ctx.font = '900 40px sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText(String(it.num), X(cx), Y(cy)); }
        else { ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(X(cx), Y(cy), 16, 0, 7); ctx.stroke(); }
        if (it.ar) { var tx = Number(it.ar).toLocaleString('ar-EG', { maximumFractionDigits: 2 }) + ' م²'; ctx.font = '900 30px sans-serif'; var w = ctx.measureText(tx).width + 36; ctx.fillStyle = '#064e45'; ctx.fillRect(W / 2 - w / 2, H - 62, w, 46); ctx.fillStyle = '#fff'; ctx.fillText(tx, W / 2, H - 39); }
      });
    }).catch(function () { });
  }
  window.plotBig = function () { var c = document.getElementById('mPlot'); if (c) window.open(c.toDataURL('image/png')); };
})();

;window.premEye=function(){var i=document.getElementById('pp'),b=document.getElementById('ppEye');if(!i)return;var show=i.type==='password';i.type=show?'text':'password';b.style.color=show?'#fff':'#c9a24a';b.setAttribute('aria-label',show?'إخفاء كلمة السر':'إظهار كلمة السر');};
