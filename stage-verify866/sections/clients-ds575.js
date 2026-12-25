/* sections/clients.js — قسم «العملاء» (م٣)
   كارت لكل عميل + بروفايل بنشاطه، على نفس أسلوب «كروت العملاء».
   نفس الـRPCs اللي بيستخدمها /clients/ (owner_clients_list / owner_client_save / owner_appt_* / owner_msgs_*)
   والتوكن من prem_tok زي باقي التطبيق. مفيش أي كتابة على بيانات حقيقية في وضع التجربة (?clientsdemo=1).
   القسم للإدارة بس — الزرار بياخد كلاس admin-only-btn. */
(function () {
  'use strict';
  var SB = 'https://ddjdejmzuucdbsprigbz.supabase.co';
  var KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var DEMO = /[?&]clientsdemo=1(&|$)/.test(location.search);
  var DK = 'clients_demo_v1', AK = 'clients_demo_appts_v1', MK = 'clients_demo_msgs_v1';

  function tok() { try { return sessionStorage.getItem('prem_tok') || localStorage.getItem('prem_tok') || ''; } catch (e) { return ''; } }
  var ST = { new: ['جديد', 'bg-sky-100 text-sky-800 border-sky-200'], talk: ['اتكلمنا', 'bg-emerald-100 text-emerald-800 border-emerald-200'], see: ['معاينة', 'bg-violet-100 text-violet-800 border-violet-200'], neg: ['تفاوض', 'bg-amber-100 text-amber-900 border-amber-200'], won: ['تم البيع', 'bg-emerald-600 text-white border-emerald-700'], lost: ['مرفوض', 'bg-rose-100 text-rose-800 border-rose-200'] };
  var ORD = ['new', 'talk', 'see', 'neg', 'won', 'lost'];
  var D = [], A = [], CUR = null, V = 'list', Q = '', CH = 'all', LOADED = false, BUSY = false, LOAD_ERR = null, LOAD_ERR_MSG = '';
  var IS_OWNER = null, ALLC = null;
  var MSGS = {}, REMINDER_ON = {};

  function el(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ini(n) { return (String(n || '').trim().charAt(0)) || '؟'; }
  function digits(p) { return String(p || '').replace(/\D/g, ''); }
  var WA_CC = ['20', '965', '966', '971', '974', '973', '968', '962', '961', '212', '213', '216', '249', '218'];
  function waNum(p) {
    /* v475: أكواد الدول — قبل كده أي رقم غير مصري كان بيتحول لـ20+الرقم (لينك ميت).
       مصري محلي (0...) → 20+بدون الصفر · دولي جاهز (20/965/966/…) → زي ما هو · غير معروف → زي ما هو بدون اختراع كود. */
    var d = digits(p);
    if (!d) return '';
    d = d.replace(/^00/, '');
    if (d.charAt(0) === '0') return '20' + d.replace(/^0+/, '');
    for (var i = 0; i < WA_CC.length; i++) {
      if (d.indexOf(WA_CC[i]) === 0 && d.length > WA_CC[i].length + 4) return d;
    }
    return d;
  }
  function ar2en(t) { return String(t || '').replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); }); }
  function num(v) { var n = Number(String(ar2en(v)).replace(/[^0-9.]/g, '')); return isFinite(n) ? n : 0; }
  function nf(n) { return Number(n || 0).toLocaleString('ar-EG'); }
  function nowIso() { return new Date().toISOString(); }
  function dateTxt(ts) {
    if (!ts) return '';
    var d = new Date(ts); if (isNaN(d.getTime())) return '';
    var mo = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    return d.getDate() + ' ' + mo[d.getMonth()] + ' · ' + ((d.getHours() % 12) || 12) + ':' + ('0' + d.getMinutes()).slice(-2) + (d.getHours() < 12 ? ' ص' : ' م');
  }
  function sameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  function toast(m) { try { if (typeof showToast === 'function') showToast(m); } catch (e) {} }

  /* ---------- بيانات ---------- */
  function demoLoad() {
    var d; try { d = JSON.parse(localStorage.getItem(DK) || 'null'); } catch (e) { d = null; }
    if (!d || !d.length) {
      d = [
        { id: 'demo-1', name: 'أحمد السيد', phone: '01001234567', job: 'محاسب', want: 'شقة 120 م² في مجاورة 12', budget: '1,500,000', stage: 'talk', source: 'شيت', last_contact_at: new Date(Date.now() - 86400000).toISOString(), last_contact_by: 'الإدارة', notes: [{ text: 'اتصلت بيه، مهتم بالتقسيط', by: 'الإدارة', at: new Date(Date.now() - 86400000).toISOString() }] },
        { id: 'demo-2', name: 'منى عبد الله', phone: '01112223334', job: 'مدرسة', want: 'منزل 150 م²', budget: '900,000', stage: 'new', source: 'جهات الاتصال', notes: [] }
      ];
      try { localStorage.setItem(DK, JSON.stringify(d)); } catch (e) {}
    }
    var a; try { a = JSON.parse(localStorage.getItem(AK) || '[]'); } catch (e) { a = []; }
    return { d: d, a: a };
  }
  function demoSave() { try { localStorage.setItem(DK, JSON.stringify(D)); localStorage.setItem(AK, JSON.stringify(A)); } catch (e) {} }
  function demoMsgs(id) { try { return JSON.parse(localStorage.getItem(MK + '_' + id) || '[]'); } catch (e) { return []; } }
  function demoSaveMsgs(id, m) { try { localStorage.setItem(MK + '_' + id, JSON.stringify(m)); } catch (e) {} }

  function rpc(fn, body) {
    return fetch(SB + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.text().then(function (t) { if (!r.ok) throw new Error(t || ('HTTP ' + r.status)); return t ? JSON.parse(t) : null; }); });
  }
  function loadAll() {
    if (DEMO) { var x = demoLoad(); D = x.d; A = x.a; LOADED = true; render(); return Promise.resolve(); }
    var t = tok();
    /* v486: مفيش توكن ≠ مفيش عملاء */
    if (!t) { LOAD_ERR = 'session'; LOAD_ERR_MSG = ''; LOADED = true; render(); return Promise.resolve(); }
    BUSY = true; LOAD_ERR = null; LOAD_ERR_MSG = ''; render();
    return rpc('prem_clients_list', { p_token: t }).then(function (l) {
      D = Array.isArray(l) ? l : [];
      return rpc('owner_appts_list', { p_token: t }).then(function (a) { A = Array.isArray(a) ? a : []; IS_OWNER = true; })
        .catch(function (e) { A = []; if (String(e && e.message || e).indexOf('OWNER_ONLY') > -1) IS_OWNER = false; });
    }).catch(function (e) {
      /* v486: محاولة تانية لوحدها قبل ما نعرض خطأ — عشان timeout عابر ما يبقاش «مش قادر أجيب» */
      var m = String(e && e.message || e);
      if (/SUB_EXPIRED|انتهت الجلسة/.test(m)) { LOAD_ERR = 'session'; LOAD_ERR_MSG = m.slice(0, 90); return; }
      return new Promise(function (res) { setTimeout(res, 900); }).then(function () {
        return rpc('prem_clients_list', { p_token: t });
      }).then(function (l) {
        D = Array.isArray(l) ? l : [];
        return rpc('owner_appts_list', { p_token: t }).then(function (a) { A = Array.isArray(a) ? a : []; IS_OWNER = true; })
          .catch(function () { A = []; });
      }).catch(function (e2) {
        var m2 = String(e2 && e2.message || e2);
        LOAD_ERR = /SUB_EXPIRED|انتهت الجلسة/.test(m2) ? 'session' : 'error';
        LOAD_ERR_MSG = m2.slice(0, 90);
      });
    }).then(function () { BUSY = false; LOADED = true; render(); });
  }
  function saveClient(p) {
    if (DEMO) {
      if (p.id) { D = D.map(function (x) { return x.id === p.id ? Object.assign({}, x, p) : x; }); }
      else { p.id = 'demo-' + Date.now(); p.created_at = nowIso(); D.unshift(p); }
      demoSave(); return Promise.resolve(p);
    }
    var t = tok();
    return rpc('prem_client_save', { p_token: t, p_id: p.id || null, p: p });
  }
  function delClient(id) {
    if (DEMO) { D = D.filter(function (x) { return x.id !== id; }); A = A.filter(function (a) { return a.client_id !== id; }); demoSave(); return Promise.resolve(); }
    return rpc('prem_client_del', { p_token: tok(), p_id: id });
  }
  function addNote(id, text) {
    if (DEMO) { D = D.map(function (x) { if (x.id === id) { x.notes = [{ text: text, by: 'الإدارة', at: nowIso() }].concat(x.notes || []); } return x; }); demoSave(); return Promise.resolve(); }
    return rpc('prem_client_note', { p_token: tok(), p_id: id, p_text: text, p_by: 'الإدارة' });
  }
  function saveAppt(p) {
    if (DEMO) { if (p.id) { A = A.map(function (x) { return x.id === p.id ? Object.assign({}, x, p) : x; }); } else { p.id = 'ap-' + Date.now(); A.push(p); } demoSave(); return Promise.resolve(p); }
    return rpc('owner_appt_save', { p_token: tok(), p_id: p.id || null, p: p });
  }
  function delAppt(id) {
    if (DEMO) { A = A.filter(function (x) { return x.id !== id; }); demoSave(); return Promise.resolve(); }
    return rpc('owner_appt_del', { p_token: tok(), p_id: id });
  }
  function msgsList(id) {
    if (DEMO) { return Promise.resolve(demoMsgs(id)); }
    return rpc('owner_msgs_list', { p_token: tok(), p_client: id }).then(function (m) { return Array.isArray(m) ? m : []; }).catch(function () { return []; });
  }
  function msgSend(id, body) {
    if (DEMO) { var m = demoMsgs(id); m.push({ dir: 'out', body: body, at: nowIso() }); demoSaveMsgs(id, m); return Promise.resolve(m); }
    return rpc('owner_msg_send', { p_token: tok(), p_client: id, p_body: body, p_dir: 'out' });
  }

  /* ---------- أدوات ---------- */
  function cur() { for (var i = 0; i < D.length; i++) if (D[i].id === CUR) return D[i]; return null; }
  function stageOf(k) { return ST[k && k.stage] ? k.stage : 'new'; }
  function matches(k) {
    if (CH !== 'all' && stageOf(k) !== CH) return false;
    var q = String(Q || '').trim();
    if (!q) return true;
    return [k.name, k.phone, k.phone2, k.job, k.want, k.budget, k.project, k.owner_name].join(' ').indexOf(q) > -1;
  }
  function apptBucket(iso) {
    var d = new Date(iso), n = new Date();
    if (isNaN(d.getTime())) return 'later';
    if (sameDay(d, n)) return 'today';
    if (sameDay(d, new Date(n.getTime() + 86400000))) return 'tomorrow';
    return d.getTime() < n.getTime() ? 'late' : 'later';
  }
  function apptsOf(id) { return A.filter(function (x) { return x.client_id === id && !x.done; }).sort(function (a, b) { return new Date(a.at) - new Date(b.at); }); }
  function callState(k) {
    if (!k.last_contact_at) return { txt: 'مكلّمناهوش', cls: 'bg-slate-100 text-slate-600 border-slate-200' };
    return { txt: 'اتكلمنا ' + dateTxt(k.last_contact_at), cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
  }
  function msgState(k) {
    var n = (k.notes || []).filter(function (x) { return x && x.kind === 'msg'; })[0];
    if (!n) return { txt: 'الرسالة: مش متسجل', cls: 'bg-slate-100 text-slate-600 border-slate-200' };
    var map = { delivered: ['وصلت', 'bg-emerald-50 text-emerald-800 border-emerald-200'], not: ['ما وصلتش', 'bg-rose-50 text-rose-800 border-rose-200'], unknown: ['مش متأكد', 'bg-amber-50 text-amber-900 border-amber-200'] };
    var m = map[n.v] || map.unknown;
    return { txt: 'الرسالة: ' + m[0] + ' · ' + dateTxt(n.at), cls: m[1] };
  }
  function wantType(k) {
    var t = String(k.want || '');
    if (/شقة|شقه|سكني|وحدة سكنية/.test(t)) return 'apartments';
    if (/منزل|فيلا|بيت/.test(t)) return 'houses';
    if (/أرض|ارض|قطعة/.test(t)) return 'lands';
    if (/محل|تجاري|إداري|مكتب/.test(t)) return 'commercial';
    if (/مصنع|مخزن/.test(t)) return 'factories';
    if (/مول/.test(t)) return 'malls';
    return '';
  }
  function suggestFor(k) {
    var typ = wantType(k);
    var list = (window.__props || window.properties || []) || [];
    if (!typ) return { why: 'notype', items: [] };
    var area = num(k.want), bud = num(k.budget);
    var out = list.filter(function (p) { return p && !p.hidden && !p.sold && String(p.category) === typ; }).map(function (p) {
      var pa = num(p.area), pr = num(p.totalPrice);
      var da = (area && pa) ? Math.abs(pa - area) / area : 9, db = (bud && pr) ? Math.abs(pr - bud) / bud : 9;
      var why = [];
      if (pa && area && da <= 0.2) why.push(nf(pa) + ' م² قريبة من طلبه');
      if (pr && bud && pr <= bud * 1.05) why.push('داخل ميزانيته');
      if (!why.length) why.push('نفس النوع');
      return { p: p, da: da, db: db, why: why.join(' · ') };
    }).sort(function (a, b) { return (a.da - b.da) || (a.db - b.db); }).slice(0, 3);
    return { why: out.length ? 'ok' : 'empty', items: out, typ: typ };
  }
  function helloText(k) {
    var s = 'السلام عليكم ' + (k.name || '') + '، معك محمد علي — سوهاج الجديدة.';
    if (k.want) s += '\nبخصوص: ' + k.want;
    return s;
  }

  /* ---------- رسم ---------- */
  function shell(inner) {
    return '<div class="max-w-5xl mx-auto">'
      + '<div class="flex items-center justify-between gap-2 mb-3">'
      + '<div><div class="text-lg font-black text-navy-900 flex items-center gap-2"><i class="fa-solid fa-address-book text-gold-600"></i> العملاء</div>'
      + '<div class="text-[11px] font-bold text-slate-500">' + D.length + ' عميل · ' + A.filter(function (x) { return !x.done && apptBucket(x.at) === 'today'; }).length + ' موعد النهاردة</div></div>'
      + '<button type="button" onclick="ocGo(\'add\')" class="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black px-3 py-2 rounded-xl"><i class="fa-solid fa-user-plus"></i> عميل جديد</button>'
      + '</div>' + inner + '</div>';
  }
  function pills() {
    var counts = { all: D.length };
    ORD.forEach(function (s) { counts[s] = D.filter(function (k) { return stageOf(k) === s; }).length; });
    var arr = [['all', 'الكل']].concat(ORD.map(function (s) { return [s, ST[s][0]]; }));
    return '<div class="flex gap-1.5 overflow-x-auto no-scrollbar pb-1 mb-2">' + arr.map(function (p) {
      var on = CH === p[0];
      return '<button type="button" onclick="ocFilter(\'' + p[0] + '\')" class="whitespace-nowrap text-[11px] font-black px-3 py-1.5 rounded-full border ' + (on ? 'bg-navy-900 text-white border-navy-900' : 'bg-white text-slate-700 border-slate-200') + '">' + p[1] + ' (' + (counts[p[0]] || 0) + ')</button>';
    }).join('') + '</div>';
  }
  function cardHTML(k) {
    var st = ST[stageOf(k)], cs = callState(k), ms = msgState(k);
    var wa = waNum(k.wa || k.phone);
    return '<div class="bg-white rounded-3xl border border-slate-200 p-3 shadow-sm">'
      + '<div class="flex items-start gap-2.5 cursor-pointer" onclick="ocOpen(\'' + k.id + '\')">'
      + '<span class="w-10 h-10 rounded-full bg-gradient-to-b from-gold-400 to-gold-600 text-navy-950 font-black flex items-center justify-center flex-none">' + esc(ini(k.name)) + '</span>'
      + '<div class="flex-1 min-w-0"><div class="text-sm font-black text-navy-900 truncate">' + esc(k.name || 'بدون اسم') + '</div>'
      + '<div class="text-[11px] font-bold text-slate-500 truncate">' + (k.job ? esc(k.job) + ' · ' : '') + esc(k.want || 'مفيش طلب مسجل') + '</div></div>'
      + '<span class="text-[10px] font-black px-2 py-1 rounded-full border ' + st[1] + ' whitespace-nowrap">' + st[0] + '</span></div>'
      + '<div class="flex flex-wrap items-center gap-1.5 mt-2">'
      + '<span class="text-[10px] font-black px-2 py-1 rounded-full border ' + cs.cls + '">' + cs.txt + '</span>'
      + '<span class="text-[10px] font-black px-2 py-1 rounded-full border ' + ms.cls + '">' + ms.txt + '</span>'
      + '</div>'
      + '<div class="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-slate-100">'
      + '<span class="text-xs font-black text-navy-900" dir="ltr">' + esc(k.phone || '—') + '</span>'
      + '<span class="flex items-center gap-1.5">'
      + (wa ? '<a href="https://wa.me/' + wa + '?text=' + encodeURIComponent(helloText(k)) + '" target="_blank" rel="noopener" class="bg-emerald-600 text-white text-[11px] font-black px-2.5 py-1.5 rounded-xl">واتساب</a>' : '')
      + '<button type="button" onclick="ocMarkCall(\'' + k.id + '\')" class="bg-sky-600 text-white text-[11px] font-black px-2.5 py-1.5 rounded-xl">كلمته</button>'
      + '<button type="button" onclick="ocOpen(\'' + k.id + '\')" class="bg-navy-900 text-white text-[11px] font-black px-2.5 py-1.5 rounded-xl">الملف</button>'
      + '</span></div></div>';
  }
  function viewList() {
    var list = D.filter(matches);
    return shell('<div class="flex gap-1.5 mb-2">'
      + '<input id="ocQ" value="' + esc(Q) + '" oninput="ocSearch(this.value)" placeholder="دوّر بالاسم أو الرقم أو الطلب…" class="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold">'
      + '<button type="button" onclick="ocGo(\'import\')" class="bg-white border border-slate-200 text-navy-900 text-[11px] font-black px-3 py-2 rounded-xl"><i class="fa-solid fa-file-import"></i> شيت</button>'
      + (IS_OWNER === false ? '' : '<button type="button" onclick="ocGo(\'appts\')" class="bg-white border border-slate-200 text-navy-900 text-[11px] font-black px-3 py-2 rounded-xl"><i class="fa-solid fa-calendar-days"></i> المواعيد</button>')
      + (IS_OWNER === false ? '' : '<button type="button" onclick="ocAllClients()" class="bg-white border border-slate-200 text-navy-900 text-[11px] font-black px-3 py-2 rounded-xl"><i class="fa-solid fa-users"></i> كل المشتركين</button>')
      + '</div>' + pills()
      + (BUSY ? '<div class="bg-white rounded-2xl border border-slate-200 p-6 text-center text-xs font-black text-slate-500">بجيب العملاء…</div>'
        : (LOAD_ERR === 'session'
          ? '<div class="bg-white rounded-2xl border border-amber-300 p-6 text-center"><i class="fa-solid fa-lock text-2xl text-amber-500"></i><div class="text-xs font-black text-navy-900 mt-2">الجلسة انتهت — سجّل دخول تاني عشان تشوف عملاءك</div><div class="text-[11px] font-bold text-slate-500 mt-1">عملاءك محفوظين ومش متأثرين.</div><button type="button" onclick="try{window.premOpen()}catch(e){}" class="mt-3 bg-gold-500 text-navy-950 text-[11px] font-black px-4 py-2 rounded-xl">تسجيل الدخول</button></div>'
          : (LOAD_ERR === 'error'
            ? '<div class="bg-white rounded-2xl border border-red-300 p-6 text-center"><i class="fa-solid fa-triangle-exclamation text-2xl text-red-500"></i><div class="text-xs font-black text-navy-900 mt-2">مش قادر أجيب العملاء دلوقتي</div><div class="text-[11px] font-bold text-slate-500 mt-1">' + esc(LOAD_ERR_MSG) + '</div><button type="button" onclick="try{ocRetry()}catch(e){}" class="mt-3 bg-navy-900 text-white text-[11px] font-black px-4 py-2 rounded-xl">حاول تاني</button></div>'
            : (list.length ? '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">' + list.map(cardHTML).join('') + '</div>'
              : '<div class="bg-white rounded-2xl border border-slate-200 p-8 text-center"><i class="fa-solid fa-user-slash text-2xl text-slate-300"></i><div class="text-xs font-black text-slate-600 mt-2">' + (D.length ? 'مفيش عميل مطابق للفلتر' : 'مفيش عملاء لسه — ابدأ بعميل جديد أو ارفع شيت') + '</div></div>')))));
  }
  function viewProfile() {
    var k = cur(); if (!k) return viewList();
    var st = ST[stageOf(k)], cs = callState(k), ms = msgState(k), sg = suggestFor(k);
    var appts = apptsOf(k.id);
    var notes = (k.notes || []).filter(function (n) { return n && (n.t || n.text) && n.kind !== 'msg'; }).slice(0, 10);
    return shell('<button type="button" onclick="ocGo(\'list\')" class="text-[11px] font-black text-slate-600 mb-2"><i class="fa-solid fa-arrow-right"></i> رجوع للعملاء</button>'
      + '<div class="bg-white rounded-3xl border border-slate-200 p-4">'
      + '<div class="flex items-center gap-3"><span class="w-12 h-12 rounded-full bg-gradient-to-b from-gold-400 to-gold-600 text-navy-950 font-black text-lg flex items-center justify-center">' + esc(ini(k.name)) + '</span>'
      + '<div class="flex-1"><div class="text-base font-black text-navy-900">' + esc(k.name || 'بدون اسم') + '</div><div class="text-[11px] font-bold text-slate-500">' + esc(k.job || '') + (k.source ? ' · من ' + esc(k.source) : '') + '</div></div>'
      + '<span class="text-[10px] font-black px-2 py-1 rounded-full border ' + st[1] + '">' + st[0] + '</span></div>'
      + '<div class="grid grid-cols-2 gap-2 mt-3">'
      + '<a href="tel:' + esc(k.phone || '') + '" class="bg-slate-100 rounded-xl px-3 py-2 text-[11px] font-black text-navy-900" dir="ltr">' + esc(k.phone || '—') + '</a>'
      + (k.phone2 ? '<a href="tel:' + esc(k.phone2) + '" class="bg-slate-100 rounded-xl px-3 py-2 text-[11px] font-black text-navy-900" dir="ltr">' + esc(k.phone2) + ' (إضافي)</a>' : '<div class="bg-slate-50 rounded-xl px-3 py-2 text-[11px] font-bold text-slate-400">مفيش رقم إضافي</div>')
      + '</div>'
      + '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">'
      + '<div class="rounded-xl border p-2.5 ' + cs.cls + '"><div class="text-[11px] font-black">' + cs.txt + '</div>'
      + '<button type="button" onclick="ocMarkCall(\'' + k.id + '\')" class="mt-1.5 bg-white/70 border border-current text-[10px] font-black px-2 py-1 rounded-lg">سجّل إنك كلمته دلوقتي</button></div>'
      + '<div class="rounded-xl border p-2.5 ' + ms.cls + '"><div class="text-[11px] font-black">' + ms.txt + '</div>'
      + '<div class="flex gap-1 mt-1.5"><button type="button" onclick="ocMarkMsg(\'' + k.id + '\',\'delivered\')" class="bg-white/70 border border-current text-[10px] font-black px-2 py-1 rounded-lg">وصلت</button>'
      + '<button type="button" onclick="ocMarkMsg(\'' + k.id + '\',\'not\')" class="bg-white/70 border border-current text-[10px] font-black px-2 py-1 rounded-lg">ما وصلتش</button>'
      + '<button type="button" onclick="ocMarkMsg(\'' + k.id + '\',\'unknown\')" class="bg-white/70 border border-current text-[10px] font-black px-2 py-1 rounded-lg">مش متأكد</button></div></div>'
      + '</div>'
      + '<div class="mt-2 rounded-xl border border-slate-200 p-2.5 flex items-center justify-between gap-2">'
      + '<div class="text-[11px] font-black text-navy-900"><i class="fa-regular fa-bell text-gold-600"></i> تذكير بالموعد</div>'
      + '<button type="button" onclick="ocToggleRemind(\'' + k.id + '\')" class="text-[10px] font-black px-2.5 py-1.5 rounded-lg border ' + (k.remind ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-slate-100 text-slate-600 border-slate-200') + '">' + (k.remind ? 'مقفول شغّال' : 'مقفول (افتراضي)') + '</button></div>'
      + '<div class="mt-2 space-y-1.5">'
      + field('مطلوب', k.want) + field('الميزانية', k.budget) + field('المشروع', k.project) + field('صاحب القرار', k.owner_name) + field('ملاحظات', (k.notes || []).filter(function (n) { return n && n.kind !== 'msg'; }).map(function (n) { return n.text; }).slice(0, 2).join(' | '))
      + '</div></div>'

      + '<div class="bg-white rounded-3xl border border-slate-200 p-4 mt-2.5"><div class="text-sm font-black text-navy-900 mb-2"><i class="fa-solid fa-wand-magic-sparkles text-gold-600"></i> عقارات مقترحة على طلبه</div>'
      + (sg.why === 'notype' ? '<div class="text-[11px] font-bold text-slate-500">حدّد نوع الطلب في «مطلوب» (شقة/منزل/أرض/محل) عشان أقترح.</div>'
        : (!sg.items.length ? '<div class="text-[11px] font-bold text-slate-500">مفيش إعلان من نفس النوع دلوقتي.</div>'
          : sg.items.map(function (x) {
            var p = x.p, txt = 'عرض لـ ' + (k.name || 'العميل') + ':\n' + (p.title || '') + (p.area ? ' · ' + p.area + ' م²' : '') + (p.totalPrice ? ' · ' + nf(p.totalPrice) + ' ج.م' : '');
            return '<div class="rounded-xl border border-slate-200 p-2 mb-1.5"><div class="text-[11px] font-black text-navy-900">' + esc(String(p.title || '').slice(0, 70)) + '</div>'
              + '<div class="text-[10px] font-bold text-slate-500">' + (p.area ? nf(p.area) + ' م² · ' : '') + (p.totalPrice ? nf(p.totalPrice) + ' ج.م' : '') + ' · ' + esc(x.why) + '</div>'
              + '<a href="https://wa.me/' + waNum(k.wa || k.phone) + '?text=' + encodeURIComponent(txt) + '" target="_blank" rel="noopener" class="inline-block mt-1 bg-emerald-600 text-white text-[10px] font-black px-2 py-1 rounded-lg">ابعته على واتساب</a></div>';
          }).join(''))) + '</div>'

      + (IS_OWNER === false ? '' : '<div class="bg-white rounded-3xl border border-slate-200 p-4 mt-2.5"><div class="flex items-center justify-between mb-2"><div class="text-sm font-black text-navy-900"><i class="fa-regular fa-calendar text-gold-600"></i> المواعيد</div>'
      + '<button type="button" onclick="ocAddAppt(\'' + k.id + '\')" class="bg-navy-900 text-white text-[10px] font-black px-2 py-1 rounded-lg">+ موعد</button></div>'
      + (appts.length ? appts.map(function (a) {
        var b = apptBucket(a.at), lb = { today: 'النهاردة', tomorrow: 'بكرة', late: 'متأخر', later: 'قادم' }[b];
        var cl = { today: 'bg-emerald-50 text-emerald-800 border-emerald-200', tomorrow: 'bg-sky-50 text-sky-800 border-sky-200', late: 'bg-rose-50 text-rose-800 border-rose-200', later: 'bg-slate-50 text-slate-700 border-slate-200' }[b];
        return '<div class="rounded-xl border p-2 mb-1.5 flex items-center justify-between gap-2 ' + cl + '"><div class="text-[11px] font-black">' + lb + ' · ' + dateTxt(a.at) + (a.note ? '<div class="font-bold opacity-80">' + esc(a.note) + '</div>' : '') + '</div>'
          + '<span class="flex gap-1"><button type="button" onclick="ocDoneAppt(\'' + a.id + '\')" class="bg-white/70 border border-current text-[10px] font-black px-2 py-1 rounded-lg">تم</button>'
          + '<button type="button" onclick="ocDelAppt(\'' + a.id + '\')" class="bg-white/70 border border-current text-[10px] font-black px-2 py-1 rounded-lg">حذف</button></span></div>';
      }).join('') : '<div class="text-[11px] font-bold text-slate-500">مفيش مواعيد.</div>') + '</div>')

      + (IS_OWNER === false ? '' : '<div class="bg-white rounded-3xl border border-slate-200 p-4 mt-2.5"><div class="text-sm font-black text-navy-900 mb-2"><i class="fa-regular fa-comments text-gold-600"></i> الشات</div>'
      + '<div id="ocMsgs" class="space-y-1.5 max-h-64 overflow-y-auto text-[11px]">' + msgBubbles(k.id) + '</div>'
      + '<div class="flex gap-1.5 mt-2"><input id="ocMsgIn" placeholder="اكتب رسالة…" class="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold">'
      + '<button type="button" onclick="ocSendMsg(\'' + k.id + '\')" class="bg-emerald-600 text-white text-[11px] font-black px-3 py-2 rounded-xl">إرسال</button></div>'
      + '<div class="text-[10px] font-bold text-slate-400 mt-1">السجل ده جوّه التطبيق — مش بيعرف لو الرسالة وصلت على واتساب. حالة الوصول بتسجل من فوق.</div></div>')

      + '<div class="bg-white rounded-3xl border border-slate-200 p-4 mt-2.5"><div class="text-sm font-black text-navy-900 mb-2"><i class="fa-solid fa-clock-rotate-left text-gold-600"></i> النشاط</div>'
      + (notes.length ? notes.map(function (n) { return '<div class="rounded-xl bg-slate-50 border border-slate-200 p-2 mb-1.5"><div class="text-[11px] font-bold text-navy-900">' + esc(n.t || n.text) + '</div><div class="text-[10px] font-bold text-slate-500">' + esc(n.by || '') + ' · ' + dateTxt(n.at) + '</div></div>'; }).join('') : '<div class="text-[11px] font-bold text-slate-500">مفيش نشاط مسجل.</div>')
      + '<div class="flex gap-1.5 mt-2"><input id="ocNoteIn" placeholder="أضف ملاحظة…" class="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold">'
      + '<button type="button" onclick="ocAddNote(\'' + k.id + '\')" class="bg-navy-900 text-white text-[11px] font-black px-3 py-2 rounded-xl">حفظ</button></div></div>'

      + '<button type="button" onclick="ocDelete(\'' + k.id + '\')" class="w-full mt-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-black py-2 rounded-xl">حذف العميل</button>');
  }
  function field(k, v) {
    return '<div class="flex items-start justify-between gap-2 border-b border-slate-100 pb-1"><span class="text-[11px] font-bold text-slate-500">' + k + '</span><span class="text-[11px] font-black text-navy-900 text-left">' + esc(v || 'غير محدد') + '</span></div>';
  }
  function msgBubbles(id) {
    var m = MSGS[id];
    if (!m) { msgsList(id).then(function (list) { MSGS[id] = list; var box = el('ocMsgs'); if (box && CUR === id) box.innerHTML = msgBubbles(id); }); return '<div class="text-slate-400 font-bold">بجيب الرسائل…</div>'; }
    if (!m.length) return '<div class="text-slate-400 font-bold">مفيش رسائل.</div>';
    return m.map(function (x) {
      var out = (x.dir || 'out') === 'out';
      return '<div class="flex ' + (out ? 'justify-start' : 'justify-end') + '"><div class="max-w-[85%] rounded-xl px-2.5 py-1.5 ' + (out ? 'bg-emerald-50 border border-emerald-200 text-emerald-950' : 'bg-slate-100 border border-slate-200 text-navy-900') + '"><div class="font-bold">' + esc(x.body || '') + '</div><div class="text-[9px] font-bold opacity-60">' + dateTxt(x.at) + '</div></div></div>';
    }).join('');
  }
  function viewAdd() {
    var k = CUR ? cur() : null;
    function inp(id, label, val, ph, extra) {
      return '<label class="block"><span class="text-[11px] font-black text-slate-600">' + label + '</span>'
        + '<input id="' + id + '" value="' + esc(val || '') + '" placeholder="' + esc(ph || '') + '" ' + (extra || '') + ' class="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold"></label>';
    }
    return shell('<button type="button" onclick="ocGo(\'list\')" class="text-[11px] font-black text-slate-600 mb-2"><i class="fa-solid fa-arrow-right"></i> رجوع</button>'
      + '<div class="bg-white rounded-3xl border border-slate-200 p-4 space-y-2">'
      + '<div class="text-sm font-black text-navy-900">' + (k ? 'تعديل بيانات العميل' : 'عميل جديد') + '</div>'
      + inp('ocName', 'الاسم *', k && k.name, 'اسم العميل')
      + '<div class="grid grid-cols-2 gap-2">' + inp('ocPhone', 'رقم الواتساب *', k && k.phone, '01xxxxxxxxx', 'dir="ltr"') + inp('ocPhone2', 'رقم إضافي (اختياري)', k && k.phone2, '', 'dir="ltr"') + '</div>'
      + '<div class="grid grid-cols-2 gap-2">' + inp('ocJob', 'الشغل', k && k.job, '') + inp('ocBudget', 'الميزانية', k && k.budget, '') + '</div>'
      + inp('ocWant', 'مطلوب', k && k.want, 'شقة 120 م² في مجاورة 12')
      + '<div class="grid grid-cols-2 gap-2"><label class="block"><span class="text-[11px] font-black text-slate-600">المرحلة</span>'
      + '<select id="ocStage" class="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold">'
      + ORD.map(function (s) { return '<option value="' + s + '"' + ((k && stageOf(k) === s) || (!k && s === 'new') ? ' selected' : '') + '>' + ST[s][0] + '</option>'; }).join('') + '</select></label>'
      + inp('ocSource', 'المصدر', k && k.source, 'شيت / جهات الاتصال / يدوي') + '</div>'
      + '<div class="flex flex-wrap gap-1.5 pt-1">'
      + '<button type="button" onclick="ocSaveNew()" class="bg-emerald-600 text-white text-xs font-black px-3 py-2 rounded-xl">حفظ</button>'
      + '<button type="button" onclick="ocFromContacts()" class="bg-white border border-slate-200 text-navy-900 text-xs font-black px-3 py-2 rounded-xl"><i class="fa-solid fa-address-card"></i> من جهات الاتصال</button>'
      + '<button type="button" onclick="ocGo(\'import\')" class="bg-white border border-slate-200 text-navy-900 text-xs font-black px-3 py-2 rounded-xl"><i class="fa-solid fa-file-import"></i> من شيت</button>'
      + '</div></div>');
  }
  function viewImport() {
    return shell('<button type="button" onclick="ocGo(\'list\')" class="text-[11px] font-black text-slate-600 mb-2"><i class="fa-solid fa-arrow-right"></i> رجوع</button>'
      + '<div class="bg-white rounded-3xl border border-slate-200 p-4">'
      + '<div class="text-sm font-black text-navy-900">استيراد عملاء من شيت</div>'
      + '<div class="text-[11px] font-bold text-slate-500 mt-1">انسخ من إكسل (الاسم / الرقم / مطلوب / ميزانية / ملاحظات) والصق هنا. أول سطر لو عناوين هيتجاهل.</div>'
      + '<textarea id="ocCsv" rows="8" class="w-full mt-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[11px] font-bold" placeholder="الاسم&#9;الرقم&#9;مطلوب&#9;ميزانية&#10;أحمد السيد&#9;01001234567&#9;شقة 120 م²&#9;1500000"></textarea>'
      + '<div class="flex gap-1.5 mt-2"><button type="button" onclick="ocParseCsv()" class="bg-emerald-600 text-white text-xs font-black px-3 py-2 rounded-xl">اقرأ الشيت</button>'
      + '<button type="button" onclick="ocGo(\'add\')" class="bg-white border border-slate-200 text-navy-900 text-xs font-black px-3 py-2 rounded-xl">إضافة يدوي</button></div>'
      + '<div id="ocCsvOut" class="mt-2"></div></div>');
  }
  function viewAppts() {
    var buckets = { late: 'متأخر', today: 'النهاردة', tomorrow: 'بكرة', later: 'قادم' };
    function blk(key) {
      var arr = A.filter(function (x) { return !x.done && apptBucket(x.at) === key; }).sort(function (a, b) { return new Date(a.at) - new Date(b.at); });
      if (!arr.length) return '';
      return '<div class="mb-2"><div class="text-[11px] font-black text-slate-500 mb-1">' + buckets[key] + ' (' + arr.length + ')</div>'
        + arr.map(function (a) {
          var k = null; for (var i = 0; i < D.length; i++) if (D[i].id === a.client_id) k = D[i];
          return '<div class="bg-white rounded-2xl border border-slate-200 p-2.5 mb-1.5 flex items-center justify-between gap-2">'
            + '<div class="cursor-pointer" onclick="ocOpen(\'' + a.client_id + '\')"><div class="text-[12px] font-black text-navy-900">' + esc(k ? k.name : '—') + '</div>'
            + '<div class="text-[10px] font-bold text-slate-500">' + dateTxt(a.at) + (a.note ? ' · ' + esc(a.note) : '') + '</div></div>'
            + '<span class="flex gap-1"><button type="button" onclick="ocDoneAppt(\'' + a.id + '\')" class="bg-emerald-600 text-white text-[10px] font-black px-2 py-1 rounded-lg">تم</button>'
            + '<button type="button" onclick="ocDelAppt(\'' + a.id + '\')" class="bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-black px-2 py-1 rounded-lg">حذف</button></span></div>';
        }).join('') + '</div>';
    }
    return shell('<button type="button" onclick="ocGo(\'list\')" class="text-[11px] font-black text-slate-600 mb-2"><i class="fa-solid fa-arrow-right"></i> رجوع</button>'
      + (blk('late') + blk('today') + blk('tomorrow') + blk('later') || '<div class="bg-white rounded-2xl border border-slate-200 p-6 text-center text-xs font-black text-slate-500">مفيش مواعيد.</div>'));
  }
  function viewAll() {
    if (ALLC === null) return shell('<div class="bg-white rounded-2xl border border-slate-200 p-6 text-center text-xs font-black text-slate-500">بجيب عملاء المشتركين…</div>');
    if (!ALLC.length) return shell('<div class="bg-white rounded-2xl border border-slate-200 p-6 text-center text-xs font-black text-slate-500">مفيش عملاء عند المشتركين لسه.</div>');
    return shell('<button type="button" onclick="ocGo(\'list\')" class="text-[11px] font-black text-slate-600 mb-2"><i class="fa-solid fa-arrow-right"></i> رجوع</button>'
      + '<div class="text-[11px] font-black text-slate-500 mb-1">' + ALLC.length + ' عميل من كل المشتركين</div>'
      + ALLC.map(function (c) {
        var st = ST[c.stage] || ST.new;
        return '<div class="bg-white rounded-2xl border border-slate-200 p-2.5 mb-1.5 flex items-center justify-between gap-2">'
          + '<div><div class="text-[12px] font-black text-navy-900">' + esc(c.name || '—') + '</div>'
          + '<div class="text-[10px] font-bold text-slate-500">' + esc(c.sub_name || '—') + ' · ' + esc(c.want || 'مفيش طلب') + (c.phone ? ' · ' + esc(c.phone) : '') + '</div></div>'
          + '<span class="text-[10px] font-black px-2 py-1 rounded-full border ' + st[1] + '">' + st[0] + '</span></div>';
      }).join(''));
  }
  window.ocAllClients = function () {
    V = 'all';
    if (ALLC !== null) { render(); return; }
    render();
    rpc('owner_all_clients', { p_token: tok() }).then(function (l) { ALLC = Array.isArray(l) ? l : []; render(); })
      .catch(function (e) {
        var m = String(e && e.message || e);
        ALLC = null; IS_OWNER = m.indexOf('OWNER_ONLY') > -1 ? false : IS_OWNER;
        V = 'list'; render();
        toast(m.indexOf('OWNER_ONLY') > -1 ? 'كل المشتركين للإدارة بس' : 'تعذّر التحميل — ' + m.slice(0, 50));
      });
  };
  function noToken() {
    /* v467: من غير توكن مفيش أي زرار إجراء — شاشة القفل بس (كان «عميل جديد» بيبان ويضغط من غير فايدة) */
    return '<div class="max-w-md mx-auto bg-white rounded-3xl border border-slate-200 p-6 text-center mt-4">'
      + '<i class="fa-solid fa-lock text-2xl text-slate-300"></i>'
      + '<div class="text-sm font-black text-navy-900 mt-2">قسم العملاء للإدارة بس</div>'
      + '<div class="text-[11px] font-bold text-slate-500 mt-1">سجّل دخولك من التطبيق الأول، وبعدها افتح القسم تاني.</div></div>';
  }

  function render() {
    var root = el('ocRoot'); if (!root) return;
    if (!DEMO && !tok()) { root.innerHTML = noToken(); return; }
    if (V === 'all') root.innerHTML = viewAll();
    else if (V === 'profile') root.innerHTML = viewProfile();
    else if (V === 'add') root.innerHTML = viewAdd();
    else if (V === 'import') root.innerHTML = viewImport();
    else if (V === 'appts') root.innerHTML = viewAppts();
    else root.innerHTML = viewList();
  }

  /* ---------- أفعال ---------- */
  window.ocRetry = function () { try { loadAll(); } catch (e) { } };
  window.ocGo = function (v) { V = v; if (v === 'list') CUR = null; render(); window.scrollTo(0, 0); };
  window.ocOpen = function (id) { CUR = id; V = 'profile'; render(); window.scrollTo(0, 0); };
  window.ocFilter = function (s) { CH = s; render(); };
  window.ocSearch = function (q) { Q = q; render(); var i = el('ocQ'); if (i) { i.focus(); i.setSelectionRange(q.length, q.length); } };
  window.ocMarkCall = function (id) {
    var k = null; for (var i = 0; i < D.length; i++) if (D[i].id === id) k = D[i];
    if (!k) return;
    var upd = { id: id, last_contact_at: nowIso(), last_contact_by: 'الإدارة', stage: stageOf(k) === 'new' ? 'talk' : stageOf(k) };
    saveClient(upd).then(function () {
      D = D.map(function (x) { return x.id === id ? Object.assign({}, x, upd) : x; });
      addNote(id, 'اتكلمت معاه (' + dateTxt(upd.last_contact_at) + ')').catch(function () {});
      if (k.notes) k.notes.unshift({ text: 'اتكلمت معاه', by: 'الإدارة', at: upd.last_contact_at });
      toast('اتسجل إنك كلمته ✓'); render();
    }).catch(function (e) { toast('مش اتحفظ — ' + String(e.message || e).slice(0, 50)); });
  };
  window.ocMarkMsg = function (id, val) {
    var k = null; for (var i = 0; i < D.length; i++) if (D[i].id === id) k = D[i];
    if (!k) return;
    var notes = (k.notes || []).filter(function (n) { return n && n.kind !== 'msg'; });
    notes.unshift({ kind: 'msg', v: val, at: nowIso(), text: 'حالة الرسالة: ' + ({ delivered: 'وصلت', not: 'ما وصلتش', unknown: 'مش متأكد' }[val] || val) });
    saveClient({ id: id, notes: notes }).then(function () { k.notes = notes; toast('اتسجلت حالة الرسالة ✓'); render(); })
      .catch(function (e) { toast('مش اتحفظ — ' + String(e.message || e).slice(0, 50)); });
  };
  window.ocToggleRemind = function (id) {
    var k = null; for (var i = 0; i < D.length; i++) if (D[i].id === id) k = D[i];
    if (!k) return;
    var on = !k.remind;
    saveClient({ id: id, remind: on, remind_at: on ? nowIso() : null }).then(function () { k.remind = on; toast(on ? 'التذكير اتفتح' : 'التذكير اتقفل'); render(); })
      .catch(function (e) { toast('مش اتحفظ — ' + String(e.message || e).slice(0, 50)); });
  };
  window.ocAddNote = function (id) {
    var i = el('ocNoteIn'); if (!i || !i.value.trim()) return;
    var txt = i.value.trim(); i.value = '';
    addNote(id, txt).then(function () {
      var k = null; for (var j = 0; j < D.length; j++) if (D[j].id === id) k = D[j];
      if (k) { k.notes = [{ text: txt, by: 'الإدارة', at: nowIso() }].concat(k.notes || []); }
      toast('الملاحظة اتسجلت ✓'); render();
    }).catch(function (e) { toast('مش اتحفظ — ' + String(e.message || e).slice(0, 50)); });
  };
  window.ocSaveNew = function () {
    var g = function (id) { var e = el(id); return e ? String(e.value || '').trim() : ''; };
    var name = g('ocName'), phone = g('ocPhone');
    if (!name) { toast('اكتب اسم العميل'); return; }
    if (!phone) { toast('اكتب رقم الواتساب'); return; }
    var p = { name: name, phone: phone, phone2: g('ocPhone2'), job: g('ocJob'), want: g('ocWant'), budget: g('ocBudget'), stage: g('ocStage') || 'new', source: g('ocSource') || 'يدوي', notes: [] };
    if (CUR) p.id = CUR;
    saveClient(p).then(function (saved) {
      var id = (saved && saved.id) || p.id;
      if (p.id) { D = D.map(function (x) { return x.id === p.id ? Object.assign({}, x, p) : x; }); }
      else { p.id = id; D.unshift(p); }
      toast('العميل اتحفظ ✓'); CUR = id; V = 'profile'; render();
    }).catch(function (e) { toast('مش اتحفظ — ' + String(e.message || e).slice(0, 60)); });
  };
  window.ocFromContacts = function () {
    if (!navigator.contacts || !navigator.contacts.select) { toast('جهات الاتصال مش متاحة على المتصفح ده — استخدم الشيت أو الإدخال اليدوي'); return; }
    navigator.contacts.select(['name', 'tel'], { multiple: false }).then(function (sel) {
      if (!sel || !sel.length) return;
      var c = sel[0];
      var n = (c.name && c.name[0]) || '', t = (c.tel && c.tel[0]) || '';
      if (el('ocName')) el('ocName').value = n;
      if (el('ocPhone')) el('ocPhone').value = t;
      if (el('ocSource')) el('ocSource').value = 'جهات الاتصال';
      toast('اتملأ من جهات الاتصال — راجع واضغط حفظ');
    }).catch(function () { toast('مقدرتش أقرا جهات الاتصال'); });
  };
  window.ocParseCsv = function () {
    var t = el('ocCsv'); if (!t || !t.value.trim()) { toast('الصق الشيت الأول'); return; }
    var rows = t.value.trim().split(/\r?\n/).map(function (l) { return l.split(/\t|,|;/).map(function (x) { return String(x).trim(); }); }).filter(function (r) { return r.length && r.join('').length; });
    if (rows.length && /اسم|name/i.test(rows[0].join(' '))) rows = rows.slice(1);
    var out = rows.filter(function (r) { return r[0] && digits(r[1] || '').length >= 8; }).map(function (r) {
      return { name: r[0], phone: r[1], want: r[2] || '', budget: r[3] || '', notes: r[4] ? [{ text: r[4], by: 'استيراد', at: nowIso() }] : [], stage: 'new', source: 'شيت' };
    });
    var box = el('ocCsvOut');
    if (!out.length) { box.innerHTML = '<div class="text-[11px] font-black text-rose-700">مفيش صفوف صالحة — لازم اسم ورقم على الأقل.</div>'; return; }
    box.innerHTML = '<div class="text-[11px] font-black text-navy-900 mb-1">' + out.length + ' عميل جاهز للإضافة</div>'
      + out.slice(0, 8).map(function (p) { return '<div class="text-[11px] font-bold text-slate-600">' + esc(p.name) + ' · ' + esc(p.phone) + '</div>'; }).join('')
      + '<button type="button" onclick="ocImportGo()" class="mt-2 bg-emerald-600 text-white text-xs font-black px-3 py-2 rounded-xl">أضف ' + out.length + ' عميل</button>';
    window.__ocCsvRows = out;
  };
  window.ocImportGo = function () {
    var rows = window.__ocCsvRows || []; if (!rows.length) return;
    var i = 0, ok = 0;
    (function next() {
      if (i >= rows.length) { toast('اتضاف ' + ok + ' عميل'); V = 'list'; loadAll(); return; }
      saveClient(rows[i]).then(function (s) { if (s && s.id) { s.stage = s.stage || 'new'; D.unshift(s); } ok++; })
        .catch(function () {}).then(function () { i++; next(); });
    })();
  };
  window.ocAddAppt = function (id) {
    var when = prompt('ميعاد الموعد (YYYY-MM-DD HH:MM) — فاضي = بكرة ١٠ ص');
    var at;
    if (!when) { var d = new Date(Date.now() + 86400000); d.setHours(10, 0, 0, 0); at = d.toISOString(); }
    else { var p = when.trim().replace(' ', 'T'); var dd = new Date(p); if (isNaN(dd.getTime())) { toast('صيغة التاريخ مش مفهومة'); return; } at = dd.toISOString(); }
    var note = prompt('ملاحظة على الموعد (اختياري)') || '';
    saveAppt({ client_id: id, at: at, note: note, done: false }).then(function (s) { if (s && s.id) A.push(s); else A.push({ id: 'tmp' + Date.now(), client_id: id, at: at, note: note, done: false }); toast('الموعد اتضاف ✓'); render(); })
      .catch(function (e) { toast('مش اتحفظ — ' + String(e.message || e).slice(0, 50)); });
  };
  window.ocDoneAppt = function (id) {
    var a = null; for (var i = 0; i < A.length; i++) if (A[i].id === id) a = A[i];
    if (!a) return;
    saveAppt({ id: id, client_id: a.client_id, at: a.at, note: a.note, done: true }).then(function () { A = A.filter(function (x) { return x.id !== id; }); toast('الموعد اتقفل ✓'); render(); })
      .catch(function (e) { toast('مش اتحفظ — ' + String(e.message || e).slice(0, 50)); });
  };
  window.ocDelAppt = function (id) {
    delAppt(id).then(function () { A = A.filter(function (x) { return x.id !== id; }); toast('الموعد اتحذف'); render(); })
      .catch(function (e) { toast('مش اتحفظ — ' + String(e.message || e).slice(0, 50)); });
  };
  window.ocSendMsg = function (id) {
    var i = el('ocMsgIn'); if (!i || !i.value.trim()) return;
    var body = i.value.trim(); i.value = '';
    msgSend(id, body).then(function () {
      if (!MSGS[id]) MSGS[id] = [];
      MSGS[id].push({ dir: 'out', body: body, at: nowIso() });
      render();
    }).catch(function (e) { toast('الرسالة ما اتبعتتش — ' + String(e.message || e).slice(0, 50)); });
  };
  window.ocDelete = function (id) {
    if (!confirm('حذف العميل؟')) return;
    delClient(id).then(function () { D = D.filter(function (x) { return x.id !== id; }); CUR = null; V = 'list'; toast('اتحذف'); render(); })
      .catch(function (e) { toast('مش اتحذف — ' + String(e.message || e).slice(0, 50)); });
  };

  /* ---------- التركيب في التطبيق ---------- */
  function mount() {
    if (el('clientsSection')) return;
    var host = document.getElementById('propertiesSection');
    if (!host || !host.parentNode) return;
    var sec = document.createElement('section');
    sec.id = 'clientsSection';
    sec.className = 'hidden max-w-6xl mx-auto px-3 py-4';
    sec.innerHTML = '<div id="ocRoot"></div>';
    host.parentNode.insertBefore(sec, host.nextSibling);

    /* 577: زرار العملاء في الجزء الظاهر من الدرج — شبكة الأقسام اللي جواه مخفية بطلب المالك،
       فالزرار القديم كان جوه حاجة display:none ومكانش بيتشاف أبدًا. بنحطه في صف ظاهر فوق الشبكة،
       ومن غير ما نلمس الشبكة نفسها ولا اللي جواها. */
    var drawer = document.getElementById('flexibleMenuDrawer');
    var inner = drawer ? drawer.querySelector('.max-w-7xl') : null;
    if (inner && !document.getElementById('clientsEntryRow')) {
      var row = document.createElement('div');
      row.id = 'clientsEntryRow';
      row.className = 'flex items-center gap-2 flex-wrap';
      var b = document.createElement('button');
      b.type = 'button';
      b.id = 'clientsDrawerBtn';
      b.className = 'admin-only-btn bg-emerald-600/20 hover:bg-emerald-600 hover:text-white text-emerald-200 border border-emerald-500/50 px-3 py-2.5 rounded-xl flex items-center gap-2 transition cursor-pointer';
      b.innerHTML = '<i class="fa-solid fa-address-book"></i> العملاء';
      b.onclick = function () { window.switchTab('clients'); try { if (typeof toggleFlexibleMenuDrawer === 'function') toggleFlexibleMenuDrawer(false); } catch (e) {} };
      row.appendChild(b);
      inner.insertBefore(row, inner.firstChild);
    }

    var _st = window.switchTab;
    window.switchTab = function (tab) {
      var sec2 = el('clientsSection');
      if (tab === 'clients') {
        ['propertiesSection', 'filterSection', 'newsSection', 'citymapSection', 'landmarksSection', 'pendingSection', 'chatsSection', 'calculatorSection'].forEach(function (id) {
          var e = el(id); if (e) e.classList.add('hidden');
        });
        if (sec2) sec2.classList.remove('hidden');
        document.querySelectorAll('.tab-btn').forEach(function (btn) { btn.classList.remove('bg-gold-500', 'text-navy-950'); btn.classList.add('text-slate-300'); });
        if (!LOADED) loadAll(); else render();
        window.scrollTo(0, 0);
        return;
      }
      if (sec2) sec2.classList.add('hidden');
      window.__ocNavPushed = false;
      return _st.apply(this, arguments);
    };
    window.ocDemo = function () { DEMO = true; var x = demoLoad(); D = x.d; A = x.a; LOADED = true; V = 'list'; render(); };
  }

  /* v467: فتح #clients مباشرة كان بيطلّع «هل تريد الخروج من التطبيق؟» — لأن الراوتر بيعتبر أي حالة
     مش معروفة خروج، ومفيش أي hash routing لللأقسام. بنعمل الاتنين: نفتح القسم، ونحط حالة تنقّل معروفة. */
  function openFromHash() {
    try {
      if (String(location.hash || '').replace('#', '') !== 'clients') return;
      if (!document.getElementById('clientsSection')) return;
      window.switchTab('clients');
      /* لازم نسجّل الحالة في navStack بتاع التطبيق كمان، مش في history بس —
         وإلا زرار الرجوع بيلاقي ستاك فاضي ويطلّع «هل تريد الخروج من التطبيق؟» */
      try {
        if (Array.isArray(window.navStack) && !window.__ocNavPushed) {
          window.navStack.push({ type: 'tab', from: 'latest' });
          window.__ocNavPushed = true;
        }
        history.replaceState({ navRoot: true }, '');
        history.pushState({ nav: 'tab:clients' }, '');
      } catch (_) {}
    } catch (_) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { mount(); openFromHash(); });
  else { mount(); openFromHash(); }
  setTimeout(function () { mount(); openFromHash(); }, 1200);
  window.addEventListener('hashchange', openFromHash);

  /* v469: زرار الرجوع والقسم مفتوح — التطبيق بيطلّع «هل تريد الخروج؟» قبل ما نقدر نتدخّل
     (الـlistener بتاعه متسجل قبلنا)، فبنقفل الرسالة ونرجع للتاب السابق فوراً. */
  window.addEventListener('popstate', function () {
    try {
      var sec = document.getElementById('clientsSection');
      if (!sec || sec.classList.contains('hidden')) return;
      var ex = document.getElementById('exitConfirmModal');
      if (ex && !ex.classList.contains('hidden')) {
        ex.classList.add('hidden');
        window.switchTab('latest');
      }
    } catch (_) {}
  });
})();
