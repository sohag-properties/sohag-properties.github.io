/* ============================================================
   مدارس أجيال المستقبل — تطبيق تجريبي
   الدخلة (لوجو بنبضة + صوت وموسيقى) · المراحل والفصول · الجدول
   المدرسون · الإشعارات · الطلاب · الحضور · الدرجات · المصروفات
   ============================================================ */
(() => {
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let state = AJYAL.load();
const save = () => AJYAL.save(state);

/* ------------------------- هوية المدرسة (الاسم والشعار) ------------------------- */
function brand() {
  if (!state.brand || typeof state.brand !== 'object') state.brand = {};
  const b = state.brand;
  if (!b.name) b.name = (state.school && state.school.name) || 'مدارس أجيال المستقبل الخاصة';
  if (!b.short) b.short = 'أجيال المستقبل';
  if (!b.area) b.area = (state.school && state.school.area) || 'البواريك';
  if (!b.year) b.year = (state.school && state.school.year) || '٢٠٢٦ / ٢٠٢٧';
  if (b.chairman == null) b.chairman = 'رئيس مجلس الإدارة السيد | رشاد عبدالغني';
  if (!b.manager) b.manager = (state.admins && state.admins[0] && state.admins[0].name) || 'أ. محمد علي أبو الحمد';
  if (b.logo == null) b.logo = '';
  return b;
}
const logoUrl = () => brand().logo || 'logo.jpg';
function applyBrand() {
  const b = brand();
  try { document.title = b.name; } catch (e) {}
  $$('img[data-brand-logo]').forEach(i => { i.src = logoUrl(); });
  const sn = document.getElementById('splashName'); if (sn) sn.textContent = b.name;
  const ss = document.getElementById('splashSub'); if (ss) ss.textContent = b.area + ' · العام الدراسي ' + b.year;
  const hn = document.getElementById('hdrName'); if (hn) hn.textContent = b.short;
}


/* ------------------------- الجلسة والأدوار ------------------------- */
let session = null;
const ROLE_LABEL = { admin: 'مدير', teacher: 'مدرس', driver: 'سائق', parent: 'ولي أمر', accountant: 'محاسب' };
const roleOf = () => (session ? session.role : null);
const ROLE_PAGES = {
  admin: null,
  teacher: ['home', 'notices', 'attendance', 'grades', 'timetable', 'students', 'bus', 'settings', 'about'],
  driver: ['home', 'bus', 'settings', 'about'],
  parent: ['home', 'parent', 'bus', 'settings', 'about'],
  accountant: ['home', 'finance', 'students', 'settings', 'about']
};
function parentKids() {
  const mine = roleOf() === 'parent' ? (session.children || []) : [];
  if (mine.length) return mine.map(id => state.students.find(s => s.id === id)).filter(Boolean);
  return state.students.filter(s => s.classId.startsWith('kg')).slice(0, 3);
}

/* ------------------------- الصوت ------------------------- */
const audio = (() => {
  let ctx = null, master = null, musicGain = null, musicTimer = null, musicOn = false;
  const ok = () => state.settings.sound !== false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.85;
      master.connect(ctx.destination);
    }
    return ctx;
  }
  function unlock() {
    const c = ensure();
    if (!c) return Promise.resolve(false);
    if (c.state === 'suspended') return c.resume().then(() => true).catch(() => false);
    return Promise.resolve(true);
  }
  function tone(freq, dur, type, vol, delay, slideTo) {
    if (!ok()) return;
    const c = ensure(); if (!c) return;
    const t0 = c.currentTime + (delay || 0);
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + Math.min(0.04, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noise(dur, vol, from, to) {
    if (!ok()) return;
    const c = ensure(); if (!c) return;
    const n = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, n, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = c.createBufferSource(); src.buffer = buf;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2;
    const t0 = c.currentTime;
    bp.frequency.setValueAtTime(from || 500, t0);
    bp.frequency.exponentialRampToValueAtTime(to || 2600, t0 + dur);
    const g = c.createGain(); g.gain.value = vol || 0.05;
    src.connect(bp); bp.connect(g); g.connect(master); src.start(t0);
  }

  const sfx = {
    tap() { tone(660, 0.07, 'triangle', 0.09); tone(990, 0.05, 'sine', 0.045, 0.03); },
    open() { noise(0.28, 0.045, 380, 2600); tone(523, 0.16, 'sine', 0.07, 0.02, 784); },
    back() { noise(0.22, 0.035, 2400, 420); tone(392, 0.12, 'sine', 0.05); },
    ok() { tone(784, 0.12, 'sine', 0.1); tone(1046, 0.16, 'sine', 0.09, 0.09); },
    send() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, 'sine', 0.08, i * 0.07)); },
    err() { tone(220, 0.16, 'square', 0.07, 0, 160); }
  };

  // موسيقى الدخلة: باد + نغمات بلوك، بدون أي صوت بشري
  const PROG = [[261.63, 329.63, 392.00], [220.00, 261.63, 329.63], [174.61, 220.00, 261.63], [196.00, 246.94, 293.66]];
  const SCALE = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.5];
  let bar = 0;
  function scheduleBar() {
    const c = ensure(); if (!c || !musicGain) return;
    const t0 = c.currentTime + 0.05;
    const chord = PROG[bar % PROG.length];
    chord.forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = i === 0 ? 'triangle' : 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.055, t0 + 0.9);
      g.gain.linearRampToValueAtTime(0.0001, t0 + 3.5);
      o.connect(g); g.connect(musicGain); o.start(t0); o.stop(t0 + 3.6);
    });
    for (let i = 0; i < 5; i++) {
      const when = t0 + 0.5 + i * 0.62;
      const f = SCALE[(bar * 3 + i * 2) % SCALE.length];
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(0.05, when + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.42);
      o.connect(g); g.connect(musicGain); o.start(when); o.stop(when + 0.45);
    }
    bar++;
  }
  function startMusic() {
    if (!ok() || musicOn) return;
    const c = ensure(); if (!c) return;
    musicOn = true;
    musicGain = c.createGain();
    musicGain.gain.setValueAtTime(0.0001, c.currentTime);
    musicGain.gain.linearRampToValueAtTime(0.5, c.currentTime + 1.4);
    musicGain.connect(master);
    scheduleBar();
    musicTimer = setInterval(scheduleBar, 3600);
    setTimeout(() => fadeMusic(4.5), 13000);
  }
  function fadeMusic(secs) {
    if (!musicOn || !ctx) return;
    musicGain.gain.cancelScheduledValues(ctx.currentTime);
    musicGain.gain.setValueAtTime(musicGain.gain.value, ctx.currentTime);
    musicGain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + (secs || 2));
    setTimeout(stopMusic, (secs || 2) * 1000 + 200);
  }
  function stopMusic() {
    clearInterval(musicTimer); musicTimer = null;
    if (musicGain) { try { musicGain.disconnect(); } catch (e) {} }
    musicGain = null; musicOn = false;
  }
  function entrance() {
    // نغمة الدخول: أربع نغمات صاعدة + رنة الشعار
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.6, 'sine', 0.13, i * 0.13));
    tone(1567.98, 0.9, 'sine', 0.05, 0.55);
    noise(0.5, 0.03, 300, 3000);
    startMusic();
  }
  return { unlock, sfx, entrance, startMusic, stopMusic, fadeMusic };
})();

/* ------------------------- أدوات واجهة ------------------------- */
let toastTimer = null;
function toast(msg) {
  const el = $('#toast'), tx = $('#toastTxt');
  tx.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}
function sheet(title, html, mount) {
  const host = $('#sheet'), body = $('#sheetBody');
  body.innerHTML = `<div class="sheet-grip"></div>
    <div class="sheet-head"><b>${title}</b>
      <button class="icon-btn" data-close><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    </div>${html}`;
  host.classList.add('open');
  body.querySelectorAll('[data-close]').forEach(b => b.onclick = closeSheet);
  host.querySelector('.sheet-bg').onclick = closeSheet;
  if (mount) mount(body);
}
function closeSheet() { $('#sheet').classList.remove('open'); $('#sheetBody').innerHTML = ''; }

const ICONS = {
  layers: '<path d="M12 3l8 4.5-8 4.5-8-4.5L12 3z"/><path d="M4 12l8 4.5 8-4.5"/><path d="M4 16.5L12 21l8-4.5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.4 6-5.4s6 2.1 6 5.4"/><path d="M16 5.2a3 3 0 010 5.6M18 20c0-2.2-.6-3.9-1.7-5"/>',
  bell: '<path d="M18 16H6l1.4-2.2V10a4.6 4.6 0 019.2 0v3.8L18 16z"/><path d="M10 19a2 2 0 004 0"/>',
  cap: '<path d="M3 9l9-4 9 4-9 4-9-4z"/><path d="M7 11v4c0 1.7 2.2 3 5 3s5-1.3 5-3v-4"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.6 2.6L16 9.8"/>',
  chart: '<path d="M4 20V6M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
  wallet: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/><circle cx="17" cy="14.5" r="1.2"/>',
  bus: '<rect x="4" y="4" width="16" height="12" rx="3"/><path d="M4 10h16"/><circle cx="7.5" cy="18" r="1.6"/><circle cx="16.5" cy="18" r="1.6"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/><path d="M18.5 16.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1z"/>',
  home: '<path d="M4 11l8-6 8 6"/><path d="M6 10v9h12v-9"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  send: '<path d="M20 4L3.5 10.5l6 2.2L11.8 20 20 4z"/><path d="M9.5 12.7L20 4"/>',
  id: '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="11" r="2.2"/><path d="M6 16.5c.6-1.6 1.7-2.4 3-2.4s2.4.8 3 2.4"/><path d="M15 10h4M15 13.5h3"/>',
  lock: '<rect x="4.5" y="10" width="15" height="10" rx="3"/><path d="M8 10V7.5a4 4 0 018 0V10"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.2v2.4M12 18.4v2.4M4.6 7.6l2.1 1.2M17.3 15.2l2.1 1.2M4.6 16.4l2.1-1.2M17.3 8.8l2.1-1.2"/>'
};
const icon = (n) => `<svg viewBox="0 0 24 24">${ICONS[n] || ICONS.sparkle}</svg>`;

/* ------------------------- التنقل ------------------------- */
let route = { page: 'home', p: {} };
const historyStack = [];
const PAGE_BIND = {};
function go(page, p) {
  if (page !== route.page) historyStack.push(route);
  route = { page, p: p || {} };
  audio.sfx.open();
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function back() {
  const prev = historyStack.pop();
  route = prev || { page: 'home', p: {} };
  audio.sfx.back();
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
const stageById = (id) => state.stages.find(s => s.id === id) || state.stages[0];
const classesOf = (stageId) => state.classes.filter(c => c.stage === stageId);
const studentsOf = (classId) => state.students.filter(s => s.classId === classId && !s.hidden);
const teacherById = (id) => state.teachers.find(t => t.id === id);
const teachersOf = (stageId) => state.teachers.filter(t => t.stage === stageId);
const unreadFor = (tid) => state.notices.filter(n => (n.to === tid || n.to === 'all') && !(n.readBy || []).includes(tid) && n.from !== tid).length;

/* ------------------------- الهيدر ------------------------- */
function renderHeader() {
  const sub = $('#hdrSub');
  const names = { home: 'الرئيسية', control: 'لوحة التحكم', accounts: 'الحسابات', stages: 'المراحل والفصول', timetable: 'جدول الحصص', teachers: 'المدرسون', notices: 'الإشعارات', students: 'الطلاب', attendance: 'الحضور والغياب', grades: 'الدرجات', finance: 'المصروفات', more: 'خدمات قادمة', settings: 'الإعدادات', teacher: 'حساب المدرس', stage: 'المرحلة', activities: 'الأنشطة', parent: 'إشعارات ولي الأمر', bus: 'الأتوبيس', staff: 'الطاقم', log: 'سجل الحضور', about: 'نبذة عن المدرسة' };
  const lbl = session ? (ROLE_LABEL[session.role] || '') : '';
  const who = session ? session.name.split(' ').slice(0, 2).join(' ') : '';
  sub.textContent = brand().area + ' · ' + (route.page === 'home' ? (lbl + ' · ' + who) : (names[route.page] || 'الرئيسية'));
  $('#btnBack').style.display = route.page === 'home' ? 'none' : 'grid';
  $('#btnSound').innerHTML = state.settings.sound === false
    ? '<svg viewBox="0 0 24 24"><path d="M4 10v4h3l4 3V7L7 10H4z"/><path d="M17 9l4 6M21 9l-4 6"/></svg>'
    : '<svg viewBox="0 0 24 24"><path d="M4 10v4h3l4 3V7L7 10H4z"/><path d="M16.5 8.5a5 5 0 010 7"/></svg>';
}

/* ------------------------- الصفحة الرئيسية ------------------------- */
/* ------------------------- البوابة (الرئيسية) ------------------------- */
let loginErr = '';
const userById = (id) => (state.accounts || []).find(a => a.id === id);

/* ------------------------- حفظ الدخول على الجهاز ------------------------- */
const LOGIN_KEY = 'ajyal_login_v1';
const LASTUSER_KEY = 'ajyal_lastuser_v1';
const LOGIN_DAYS = 30;
let triedRestore = false;

function readLogin() {
  try { return JSON.parse(localStorage.getItem(LOGIN_KEY) || 'null'); } catch (e) { return null; }
}
function writeLogin(acc) {
  try {
    localStorage.setItem(LOGIN_KEY, JSON.stringify({
      id: acc.id, user: acc.user,
      token: Math.random().toString(36).slice(2) + Date.now().toString(36),
      exp: Date.now() + LOGIN_DAYS * 864e5, at: Date.now()
    }));
    localStorage.setItem(LASTUSER_KEY, acc.user);
  } catch (e) { /* ignore */ }
}
function clearLogin() { try { localStorage.removeItem(LOGIN_KEY); } catch (e) {} }
function lastUser() { try { return localStorage.getItem(LASTUSER_KEY) || ''; } catch (e) { return ''; } }
function loginSavedFor() {
  const sv = readLogin();
  if (!sv || !sv.exp || sv.exp < Date.now()) return '';
  const acc = (state.accounts || []).find(a => a.id === sv.id);
  return acc ? acc.name : '';
}
function restoreLogin() {
  const sv = readLogin();
  if (!sv || !sv.id) return false;
  if (!sv.exp || sv.exp < Date.now()) { clearLogin(); return false; }
  const acc = (state.accounts || []).find(a => a.id === sv.id);
  if (!acc) { clearLogin(); return false; }
  if (acc.frozen || acc.active === false) { clearLogin(); return false; }
  session = Object.assign({}, acc);
  route = { page: 'home', p: {} };
  historyStack.length = 0;
  return true;
}

function pageLogin() {
  return `<div class="login">
    <div class="login-top">
      <div class="login-logo"><img src="${logoUrl()}" alt=""></div>
      <h1>${esc(brand().name)}</h1>
      <p>${esc(brand().area)} · العام الدراسي ${esc(brand().year)}</p>
    </div>
    <h2 class="login-h">تسجيل الدخول</h2>
    <p class="login-sub">ادخل الكود وكلمة المرور اللي الإدارة ادتهملك</p>
    <div class="login-form">
      <label class="f">اسم المستخدم<input class="f" id="lgUser" dir="ltr" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="username" value="${esc(lastUser())}"></label>
      <label class="f">كلمة المرور<input class="f" id="lgPass" type="password" dir="ltr" autocomplete="current-password" placeholder="••••"></label>
      <label class="login-remember"><input type="checkbox" id="lgRemember"><span>حفظ الدخول على الجهاز ده</span></label>
      <p class="login-err" id="lgErr" style="display:none"></p>
      <button class="btn block" id="lgGo">دخول</button>
      <p class="login-note">${loginSavedFor() ? 'الدخول محفوظ على الجهاز ده — هيبقى تلقائي.' : 'مش معاك كود؟ كلم إدارة المدرسة.'}</p>
    </div>
  </div>`;
}
PAGE_BIND.login = (app) => {
  const errEl = $('#lgErr', app);
  const showErr = (m) => { if (errEl) { errEl.textContent = m; errEl.style.display = 'block'; } };
  const submit = () => {
    const uEl = $('#lgUser', app), pEl = $('#lgPass', app);
    const un = (uEl ? uEl.value : '').trim().toLowerCase();
    const pw = (pEl ? pEl.value : '').trim();
    if (!un || !pw) { showErr('اكتب اسم المستخدم وكلمة المرور'); audio.sfx.err(); return; }
    const acc = (state.accounts || []).find(a => String(a.user).toLowerCase() === un);
    if (!acc || String(acc.pass) !== pw) {
      showErr('اسم المستخدم أو كلمة المرور غلط'); audio.sfx.err();
      if (pEl) { pEl.value = ''; pEl.focus(); }
      return;
    }
    if (acc.frozen || acc.active === false) { showErr('الحساب مجمّد — كلم إدارة المدرسة'); audio.sfx.err(); return; }
    if (errEl) errEl.style.display = 'none';
    const remEl = $('#lgRemember', app);
    if (remEl && remEl.checked) writeLogin(acc);
    else { clearLogin(); try { localStorage.removeItem(LASTUSER_KEY); } catch (e) {} }
    session = Object.assign({}, acc);
    acc.last = 'الآن'; save();
    historyStack.length = 0; route = { page: 'home', p: {} };
    audio.sfx.ok(); render();
    toast('أهلاً ' + acc.name + (remEl && remEl.checked ? ' — هتفضل داخل على الجهاز ده' : ''));
  };
  const btn = $('#lgGo', app); if (btn) btn.onclick = submit;
  const pEl = $('#lgPass', app); if (pEl) pEl.onkeydown = (e) => { if (e.key === 'Enter') submit(); };
  const uEl = $('#lgUser', app); if (uEl) { uEl.onkeydown = (e) => { if (e.key === 'Enter' && pEl) pEl.focus(); }; setTimeout(() => uEl.focus(), 60); }
};

function roleNow() {
  const rid = (session && session.role) || state.demoRole || 'admin';
  return ROLE_DEFS.find(r => r.id === rid) || { perms: 'all', name: 'مدير' };
}
function whoChip(role) {
  if (!session) return '';
  return `<span class="chip gold" style="margin-top:8px;display:inline-block">${ROLE_LABEL[role || session.role] || ''} · ${esc(session.name)}</span>`;
}
function canSee(id) { const r = roleNow(); return r.perms === 'all' || r.perms.includes(id); }

function pageHome() {
  switch (roleOf()) {
    case 'teacher': return pageTeacherHome();
    case 'parent': return pageParent();
    case 'driver': return pageDriver();
    case 'accountant': return pageAccountant();
    default: return pageAdminHome();
  }
}

function pageAdminHome() {
  const roleDef = roleNow();
  const managers = state.stageManagers || {};
  const routes = state.routes || [];
  const running = routes.filter(r => r.status === 'running').length;
  const onBus = routes.reduce((a, r) => a + r.students.length, 0);
  const unreadN = state.notices.filter(n => !(n.readBy || []).includes('admin') && n.replies && n.replies.length && n.from !== 'admin').length;
  const pendingN = state.notices.filter(n => n.from === 'admin' && !(n.readBy || []).includes('all')).length;
  const badgeN = unreadN + pendingN;

  const tools = [
    { id: 'control', t: 'لوحة التحكم', s: 'إضافة · تعديل · حذف', ic: 'lock' },
    { id: 'about', t: 'نبذة عن المدرسة', s: 'تعريف · تواصل · أخبار', ic: 'cap' },
    { id: 'parent', t: 'إشعارات ولي الأمر', s: 'كارت · صندوق', ic: 'bell' },
    { id: 'notices', t: 'الإشعارات', s: 'الإدارة ↔ المدرس', ic: 'send', badge: badgeN },
    { id: 'staff', t: 'الطاقم والسواقين', s: 'قوايم وبيانات', ic: 'id' },
    { id: 'settings', t: 'الإعدادات', s: 'الصوت · خدمات قادمة', ic: 'gear' }
  ].filter(t => t.id === 'settings' || canSee(t.id));

  return `<div class="page">
    <section class="hero hero-gate">
      <div class="hero-top">
        <div class="hero-logo"><img src="${logoUrl()}" alt=""></div>
        <div>
          <h1>${esc(brand().name)}</h1>
          <p>${esc(brand().area)} · العام الدراسي ${esc(brand().year)} · ${state.students.length} طالب · ${state.classes.length} فصل</p>
          ${whoChip('admin')}
        </div>
      </div>
      <div class="chair-line">
        <span class="chair-t">${esc(brand().chairman)}</span>
        <span class="chair-m">مدير المدرسة: <b>${esc(brand().manager)}</b></span>
      </div>
    </section>

    ${roleDef.perms === 'all' ? '' : `<div class="role-banner">بتشوف التطبيق بدور: <b>${roleDef.name}</b> — الشاشات المقفولة عليه مخفية. <button class="link" data-go="accounts">غيّر الدور</button></div>`}

    <div class="gate-head">
      <h2>اختار المرحلة</h2>
      <p>كل مرحلة لوحدها: فصولها، جدولها، مدرسيها، أنشطتها وبياناتها.</p>
    </div>

    <div class="stage-list">
      ${state.stages.filter(s => !s.hidden).map((s, i) => {
        const cs = classesOf(s.id);
        const n = cs.reduce((a, c) => a + studentsOf(c.id).length, 0);
        return `<button class="stage-card" data-go="stage" data-p='{"stage":"${s.id}"}' style="--i:${i};--c:${s.color}">
          <span class="sc-ic">${s.icon}</span>
          <span class="sc-body">
            <b>${s.name}</b>
            <small>${cs.length} فصل · ${n} طالب · ${teachersOf(s.id).length} مدرس</small>
            <span class="sc-mgr">مدير المرحلة: ${esc(managers[s.id] || '—')}</span>
            <span class="sc-go">ادخل ‹</span>
          </span>
        </button>`;
      }).join('')}
    </div>

    <div class="bus-card" data-go="bus">
      <span class="bus-top">
        <span class="bus-ic">${icon('bus')}</span>
        <span class="bus-live"><i></i>${running} خط شغال الآن</span>
      </span>
      <b>حركة الأتوبيسات وتتبع الطالب</b>
      <small>${routes.length} خطوط · ${onBus} طالب على الخطوط · ${(state.supervisors || []).length} مشرف — مكان الأتوبيس على الخريطة، ومين ركب ومين نزل.</small>
      <span class="bus-actions">
        <span class="btn sm">حركة الباصات</span>
        <button class="btn sm ghost" data-track>تتبع طالب</button>
      </span>
    </div>

    ${tools.length ? `<div class="gate-head sm">
      <h2>أدوات المدرسة</h2>
      <p>شغّالة على كل المراحل.</p>
    </div>
    <div class="tools-row">
      ${tools.map(t => `<button class="tool" data-go="${t.id}">
        <span class="tool-ic">${icon(t.ic)}</span>
        <span class="tool-t">${t.t}</span>
        <span class="tool-s">${t.s}</span>
        ${t.badge ? `<span class="badge">${t.badge}</span>` : ''}
      </button>`).join('')}
    </div>` : ''}

    ${state.settings.showSoon !== false ? `<div class="section-title">خدمات لسه مش مبنية — منفصلة عشان تتشال قبل العرض</div>
    <div class="card"><div class="row" style="border:0"><span class="grow"><b>خدمات قادمة</b><small>مكتبة · تعليم إلكتروني · كافيتيريا · تصاريح خروج · كارت QR · تعدد مدارس</small></span><button class="btn sm ghost" data-go="more">افتح</button></div></div>` : ''}
  </div>`;
}
PAGE_BIND.home = (app) => {
  $$('[data-track]', app).forEach(b => b.onclick = (e) => { e.stopPropagation(); audio.sfx.tap(); go('parent'); });
};

function render() {
  applyBrand();
  if (!session && !triedRestore) {
    triedRestore = true;
    if (restoreLogin()) {
      audio.unlock().then(() => audio.sfx.ok());
      setTimeout(() => toast('داخل تلقائي — الدخول محفوظ على الجهاز ده'), 400);
    }
  }
  const app0 = $('#app');
  if (!session) {
    const h0 = $('.hdr'); if (h0) h0.style.display = 'none';
    app0.innerHTML = pageLogin();
    app0.classList.remove('page');
    bindPage(app0);
    if (PAGE_BIND.login) PAGE_BIND.login(app0);
    window.scrollTo({ top: 0 });
    return;
  }
  const h1 = $('.hdr'); if (h1) h1.style.display = '';
  const allowed = ROLE_PAGES[roleOf()];
  if (allowed && allowed.indexOf(route.page) < 0) route = { page: 'home', p: {} };
  renderHeader();
  const pages = {
    home: pageHome, stages: pageStages, timetable: pageTimetable, teachers: pageTeachers,
    notices: pageNotices, students: pageStudents, attendance: pageAttendance, grades: pageGrades,
    finance: pageFinance, more: pageMore, settings: pageSettings, teacher: pageTeacherHome,
    parent: pageParent, bus: pageBus, log: pageLog, staff: pageStaff, accounts: pageAccounts,
    stage: pageStage, activities: pageActivities, control: pageControl, about: pageAbout
  };
  const fn = pages[route.page] || pageHome;
  const app = $('#app');
  app.innerHTML = fn();
  app.classList.remove('page');
  void app.offsetWidth;
  bindPage(app);
}

function bindPage(app) {
  $$('[data-tile]', app).forEach(b => b.onclick = () => {
    audio.sfx.tap();
    if (b.dataset.href) { window.open(b.dataset.href, '_blank'); return; }
    go(b.dataset.tile);
  });
  $$('[data-go]', app).forEach(b => b.onclick = () => { audio.sfx.tap(); go(b.dataset.go, b.dataset.p ? JSON.parse(b.dataset.p) : {}); });
  if (PAGE_BIND[route.page]) PAGE_BIND[route.page](app);
}

window.addEventListener('DOMContentLoaded', () => { /* الصفحة جاهزة */ });

/* ---------- الدخلة ---------- */
function boot() {
  ensureExtras();
  const splash = $('#splash');
  let done = false;
  const enter = (fromTap) => {
    if (done) return;
    done = true;
    if (fromTap) audio.sfx.ok();
    splash.classList.add('leaving');
    setTimeout(() => { splash.remove(); }, 850);
    audio.unlock().then(okay => { if (okay) audio.entrance(); });
    render();
  };
  $('#enterBtn').addEventListener('click', (e) => { e.stopPropagation(); enter(true); });
  splash.addEventListener('pointerdown', () => enter(true));
  // محاولة تشغيل الصوت تلقائيًا (لو المتصفح سامح)
  audio.unlock().then(okay => {
    const hint = $('#splashHint');
    if (!hint) return;
    if (okay) { audio.entrance(); hint.textContent = 'أهلاً بيك في تطبيق المدرسة'; }
    else hint.textContent = 'الموسيقى هتبدأ مع أول لمسة';
  });
  document.addEventListener('pointerdown', function once() {
    document.removeEventListener('pointerdown', once);
    audio.unlock();
  }, { passive: true });
  setTimeout(() => enter(false), 4200);

  $('#btnBack').onclick = back;
  const outBtn = $('#btnOut');
  if (outBtn) outBtn.onclick = () => {
    session = null; historyStack.length = 0; route = { page: 'home', p: {} }; loginErr = '';
    clearLogin(); try { localStorage.removeItem(LASTUSER_KEY); } catch (e) {} triedRestore = true;
    render(); toast('خرجت من الحساب — حفظ الدخول اتشال من الجهاز');
  };
  $('#btnHome').onclick = () => { historyStack.length = 0; go('home'); };
  $('#btnSound').onclick = () => {
    state.settings.sound = state.settings.sound === false;
    save(); renderHeader();
    if (state.settings.sound === false) audio.stopMusic();
    else { audio.unlock().then(() => audio.sfx.ok()); }
    toast(state.settings.sound === false ? 'الصوت اتقفل' : 'الصوت اتفتح');
  };
}
/* ------------------------- داخل المرحلة ------------------------- */
function pageStage() {
  const st = stageById(route.p.stage || 'kg');
  const cls = classesOf(st.id);
  const n = cls.reduce((a, c) => a + studentsOf(c.id).length, 0);
  const acts = (state.activities || []).filter(a => a.stage === st.id);
  const mgr = (state.stageManagers || {})[st.id] || '—';
  const secs = [
    { id: 'stages', t: 'الفصول والطلاب', s: `${cls.length} فصل · ${n} طالب`, ic: 'layers' },
    { id: 'timetable', t: 'جدول الحصص', s: '٧ حصص · الأحد–الخميس', ic: 'calendar' },
    { id: 'teachers', t: 'المدرسون', s: `${teachersOf(st.id).length} مدرس · قاعاتهم`, ic: 'users' },
    { id: 'students', t: 'الطلاب', s: 'بحث · كارت طالب', ic: 'cap' },
    { id: 'attendance', t: 'الحضور والغياب', s: 'تسجيل اليوم', ic: 'check' },
    { id: 'log', t: 'سجل الحضور', s: 'دخول وخروج بأوقات', ic: 'clock' },
    { id: 'grades', t: 'الدرجات', s: 'شهري + امتحان', ic: 'chart' },
    { id: 'activities', t: 'الأنشطة', s: `${acts.length} نشاط`, ic: 'sparkle' },
    { id: 'finance', t: 'المصروفات', s: 'تحصيل ومتبقي', ic: 'wallet' }
  ].filter(x => canSee(x.id));

  return `<div class="page">
    <div class="tabs">
      ${state.stages.map(s => `<button class="tab ${s.id === st.id ? 'on' : ''}" data-stage="${s.id}">${s.icon} ${s.name}</button>`).join('')}
    </div>

    <div class="stage-hero" style="--c:${st.color}">
      <span class="sh-ic">${st.icon}</span>
      <div>
        <h2>${st.name}</h2>
        <p>مدير المرحلة: ${esc(mgr)}</p>
      </div>
    </div>

    <div class="kpi" style="margin-top:12px">
      <div class="k"><b>${cls.length}</b><span>فصل</span></div>
      <div class="k"><b>${n}</b><span>طالب</span></div>
      <div class="k"><b>${teachersOf(st.id).length}</b><span>مدرس</span></div>
    </div>

    <div class="gate-head sm">
      <h2>أقسام ${st.name}</h2>
      <p>كل قسم بيفتح على بيانات المرحلة دي بس.</p>
    </div>
    <div class="grid">
      ${secs.map((x, i) => `<button class="tile" data-go="${x.id}" data-p='{"stage":"${st.id}"}' style="--i:${i}">
        <span class="tile-ic">${icon(x.ic)}</span>
        <span class="tile-t">${x.t}</span>
        <span class="tile-s">${x.s}</span>
      </button>`).join('')}
    </div>

    <div class="card" style="margin-top:14px">
      <h3>أنشطة ${st.name}</h3>
      ${acts.slice(0, 3).map(a => `<div class="row"><span class="grow"><b>${esc(a.title)}</b><small>${esc(a.day)} · ${esc(a.place)} · ${esc(a.by)}</small></span></div>`).join('') || '<p class="tiny">مفيش أنشطة مسجلة للمرحلة دي.</p>'}
      <button class="btn block ghost" style="margin-top:10px" data-go="activities" data-p='{"stage":"${st.id}"}'>إدارة الأنشطة</button>
    </div>
  </div>`;
}
PAGE_BIND.stage = (app) => {
  $$('[data-stage]', app).forEach(b => b.onclick = () => { audio.sfx.tap(); go('stage', { stage: b.dataset.stage }); });
};

/* ------------------------- الأنشطة ------------------------- */
function pageActivities() {
  const st = stageById(route.p.stage || 'kg');
  const list = (state.activities || []).filter(a => a.stage === st.id);
  return `<div class="page">
    <div class="tabs">${state.stages.map(s => `<button class="tab ${s.id === st.id ? 'on' : ''}" data-stage="${s.id}">${s.icon} ${s.name}</button>`).join('')}</div>
    <div class="card">
      <h2>أنشطة ${st.name}</h2>
      <p>نماذج قابلة للإضافة والتعديل والحذف — جرّب تعدّل أو تحذف أي نشاط.</p>
      ${list.map(a => `<div class="row">
        <span class="grow"><b>${esc(a.title)}</b><small>${esc(a.day)} · ${esc(a.place)} · المشرف: ${esc(a.by)}</small></span>
        <button class="icon-btn" data-aedit="${a.id}" title="تعديل">✎</button>
        <button class="icon-btn" data-adel="${a.id}" title="حذف">✕</button>
      </div>`).join('') || '<div class="empty"><span class="big">🎈</span>مفيش أنشطة للمرحلة دي — ضيف أول نشاط</div>'}
      <button class="btn block" id="addAct" style="margin-top:12px">+ إضافة نشاط</button>
    </div>
  </div>`;
}
PAGE_BIND.activities = (app) => {
  $$('[data-stage]', app).forEach(b => b.onclick = () => { audio.sfx.tap(); go('activities', { stage: b.dataset.stage }); });
  $$('[data-aedit]', app).forEach(b => b.onclick = () => activityForm(b.dataset.aedit));
  $$('[data-adel]', app).forEach(b => b.onclick = () => {
    state.activities = (state.activities || []).filter(a => a.id !== b.dataset.adel);
    save(); audio.sfx.tap(); render(); toast('النشاط اتحذف');
  });
  $('#addAct', app).onclick = () => activityForm();
};

function activityForm(id) {
  const st = stageById(route.p.stage || 'kg');
  const a = (state.activities || []).find(x => x.id === id) || { title: '', day: AJYAL.DAYS[0], place: '', by: '', stage: st.id };
  sheet(id ? 'تعديل نشاط' : 'إضافة نشاط', `
    <label class="f">اسم النشاط<input class="f" id="at" value="${esc(a.title)}" placeholder="مثال: رحلة إلى المتحف"></label>
    <label class="f">اليوم<select class="f" id="ad">${AJYAL.DAYS.map(d => `<option ${d === a.day ? 'selected' : ''}>${d}</option>`).join('')}</select></label>
    <label class="f">المكان<input class="f" id="ap" value="${esc(a.place)}" placeholder="مثال: مسرح المدرسة"></label>
    <label class="f">المشرف<input class="f" id="ab" value="${esc(a.by)}" placeholder="اسم المشرف"></label>
    <button class="btn block" id="sv" style="margin-top:14px">حفظ</button>
    ${id ? '<button class="btn block danger" id="del" style="margin-top:8px">حذف النشاط</button>' : ''}
  `, (b) => {
    b.querySelector('#sv').onclick = () => {
      const t = b.querySelector('#at').value.trim();
      if (!t) { audio.sfx.err(); return toast('اكتب اسم النشاط'); }
      const data = { title: t, day: b.querySelector('#ad').value, place: b.querySelector('#ap').value.trim() || '—', by: b.querySelector('#ab').value.trim() || '—' };
      if (id) { const it = state.activities.find(x => x.id === id); Object.assign(it, data); }
      else state.activities.push(Object.assign({ id: 'A' + Date.now().toString(36), stage: st.id }, data));
      save(); closeSheet(); audio.sfx.ok(); render(); toast(id ? 'اتعدّل' : 'النشاط اتضاف');
    };
    const del = b.querySelector('#del');
    if (del) del.onclick = () => {
      state.activities = state.activities.filter(x => x.id !== id);
      save(); closeSheet(); audio.sfx.tap(); render(); toast('النشاط اتحذف');
    };
  });
}

/* ------------------------- المراحل والفصول ------------------------- */
function pageStages() {
  const st = stageById(route.p.stage || 'kg');
  const cls = classesOf(st.id);
  const total = cls.reduce((a, c) => a + studentsOf(c.id).length, 0);
  const boys = state.students.filter(s => s.classId.startsWith(st.id) && s.gender === 'ولد').length;

  return `<div class="page">
    <div class="tabs">
      ${state.stages.map(s => `<button class="tab ${s.id === st.id ? 'on' : ''}" data-stage="${s.id}">${s.icon} ${s.name}</button>`).join('')}
    </div>

    <div class="card">
      <h2>${st.icon} ${st.name}</h2>
      <p>${cls.length} فصل · ${total} طالب · ${teachersOf(st.id).length} مدرس</p>
      <div class="kpi">
        <div class="k"><b>${cls.length}</b><span>فصل</span></div>
        <div class="k"><b>${total}</b><span>طالب</span></div>
        <div class="k"><b>${boys} / ${total - boys}</b><span>ولد / بنت</span></div>
      </div>
    </div>

    <div class="card">
      <h3>الفصول</h3>
      <p class="tiny">اضغط على اسم الفصل لتعديله، أو على + و − لتغيير عدد الطلاب.</p>
      ${cls.map(c => {
        const n = studentsOf(c.id).length;
        return `<div class="row">
          <span class="grow">
            <b><button class="link" data-rename="${c.id}">${esc(c.name)}</button></b>
            <small>${esc(c.room)} · المدرس المسؤول: ${esc(c.homeroom || '—')}</small>
          </span>
          <span class="chip gold">${n} طالب</span>
          <button class="icon-btn" data-minus="${c.id}" title="طالب أقل">−</button>
          <button class="icon-btn" data-plus="${c.id}" title="طالب أكثر">+</button>
        </div>`;
      }).join('')}
      <button class="btn block ghost" id="addClass" style="margin-top:12px">+ إضافة فصل جديد</button>
    </div>

    <div class="card">
      <h3>نظرة على المراحل</h3>
      ${state.stages.map(s => {
        const n = classesOf(s.id).reduce((a, c) => a + studentsOf(c.id).length, 0);
        return `<div class="row"><span class="grow"><b>${s.icon} ${s.name}</b><small>${classesOf(s.id).length} فصل</small></span><span class="chip">${n} طالب</span></div>`;
      }).join('')}
    </div>
  </div>`;
}
PAGE_BIND.stages = (app) => {
  $$('[data-stage]', app).forEach(b => b.onclick = () => { audio.sfx.tap(); go('stages', { stage: b.dataset.stage }); });
  $$('[data-plus]', app).forEach(b => b.onclick = () => { addStudentToClass(b.dataset.plus, 1); });
  $$('[data-minus]', app).forEach(b => b.onclick = () => { addStudentToClass(b.dataset.minus, -1); });
  $$('[data-rename]', app).forEach(b => b.onclick = () => renameClass(b.dataset.rename));
  $('#addClass', app).onclick = addClass;
};

function addStudentToClass(classId, delta) {
  const cls = state.classes.find(c => c.id === classId);
  const list = studentsOf(classId);
  if (delta > 0) {
    const n = state.students.length + 1;
    const first = ['يوسف', 'مريم', 'أحمد', 'ملك', 'عمر', 'جنى'][n % 6];
    const fam = ['الشريف', 'النمر', 'السيد', 'عوض', 'رشوان', 'حجازي'][n % 6];
    state.students.push({
      id: 'S' + String(9000 + n), name: first + ' ' + fam, gender: n % 2 ? 'ولد' : 'بنت',
      classId, code: 'AJY-' + (1000 + n), guardian: 'ولي أمر ' + first, phone: '010' + String(10000000 + n * 137),
      fee: { total: 11000, paid: 0, due: '٢٠٢٦-١٢-١٥' }, grades: {}, attendance: {}
    });
    audio.sfx.ok();
  } else if (list.length > 1) {
    const last = list[list.length - 1];
    state.students = state.students.filter(s => s.id !== last.id);
    audio.sfx.tap();
  } else { audio.sfx.err(); toast('الفصل لازم يبقى فيه طالب واحد على الأقل'); return; }
  save(); render();
  toast(`عدد طلاب ${cls.name}: ${studentsOf(classId).length}`);
}

function renameClass(classId) {
  const cls = state.classes.find(c => c.id === classId);
  sheet('تعديل اسم الفصل', `
    <label class="f">اسم الفصل<input class="f" id="cn" value="${esc(cls.name)}"></label>
    <label class="f">القاعة<input class="f" id="cr" value="${esc(cls.room)}"></label>
    <button class="btn block" id="sv" style="margin-top:14px">حفظ</button>
    <button class="btn block danger" id="delc" style="margin-top:8px">حذف الفصل</button>
  `, (b) => {
    b.querySelector('#sv').onclick = () => {
      const n = b.querySelector('#cn').value.trim();
      if (!n) { audio.sfx.err(); return toast('اكتب اسم الفصل'); }
      cls.name = n; cls.room = b.querySelector('#cr').value.trim() || cls.room;
      save(); closeSheet(); audio.sfx.ok(); render(); toast('اتحفظ');
    };
    const del = b.querySelector('#delc');
    if (del) del.onclick = () => {
      const n = studentsOf(cls.id).length;
      if (!confirm('حذف الفصل «' + cls.name + '» و' + n + ' طالب معاه؟')) return;
      state.students = state.students.filter(s => s.classId !== cls.id);
      state.classes = state.classes.filter(c => c.id !== cls.id);
      save(); closeSheet(); audio.sfx.tap(); render(); toast('الفصل اتحذف');
    };
  });
}

function addClass() {
  const st = stageById(route.p.stage || 'kg');
  sheet('إضافة فصل', `
    <label class="f">المرحلة<select class="f" id="st">${state.stages.map(s => `<option value="${s.id}" ${s.id === st.id ? 'selected' : ''}>${s.name}</option>`).join('')}</select></label>
    <label class="f">اسم الفصل<input class="f" id="nm" placeholder="مثال: الصف الأول / ج"></label>
    <label class="f">القاعة<input class="f" id="rm" placeholder="قاعة ٧"></label>
    <button class="btn block" id="sv" style="margin-top:14px">إضافة</button>
  `, (b) => {
    b.querySelector('#sv').onclick = () => {
      const name = b.querySelector('#nm').value.trim();
      if (!name) { audio.sfx.err(); return toast('اكتب اسم الفصل'); }
      const stage = b.querySelector('#st').value;
      const id = stage + '-x-' + Date.now().toString(36);
      state.classes.push({ id, stage, grade: name, section: '', name, room: b.querySelector('#rm').value.trim() || 'قاعة جديدة', homeroom: '' });
      save(); closeSheet(); audio.sfx.ok(); go('stages', { stage }); toast('الفصل اتضاف');
    };
  });
}

/* ------------------------- جدول الحصص ------------------------- */
function ensureTimetable(classId) {
  if (state.timetable[classId]) return state.timetable[classId];
  const cls = state.classes.find(c => c.id === classId);
  const subs = AJYAL.SUBJECTS[cls.stage] || AJYAL.SUBJECTS.pri;
  const ts = teachersOf(cls.stage);
  const grid = {};
  const ci = state.classes.filter(c => c.stage === cls.stage).findIndex(c => c.id === classId);
  let k = 0, si = ((ci > 0 ? ci : 0) * 3) % subs.length;
  AJYAL.DAYS.forEach((d, di) => {
    AJYAL.PERIODS.forEach((p) => {
      // الحصة السابعة يوم الخميس أنشطة، وأول حصة في KG أنشطة صباحية
      let subject;
      if (cls.stage === 'kg' && p.n === 1) subject = 'أنشطة صباحية';
      else if (d === 'الخميس' && p.n === 7) subject = 'أنشطة';
      else { subject = subs[si % subs.length]; si++; }
      k++;
      const t = ts.find(x => x.subject === subject) || ts[(k + di) % ts.length];
      grid[d + '-' + p.n] = { subject, teacher: t ? t.name : '' };
    });
  });
  state.timetable[classId] = grid;
  save();
  return grid;
}

function pageTimetable() {
  const st = stageById(route.p.stage || 'kg');
  const cls = classesOf(st.id);
  const cid = route.p.cls && cls.some(c => c.id === route.p.cls) ? route.p.cls : (cls[0] && cls[0].id);
  const grid = cid ? ensureTimetable(cid) : {};
  const current = state.classes.find(c => c.id === cid);
  const subs = AJYAL.SUBJECTS[st.id] || [];
  const load = subs.reduce((a, s) => a + Object.values(grid).filter(c => c.subject === s).length, 0);

  return `<div class="page">
    <div class="tabs">
      ${state.stages.map(s => `<button class="tab ${s.id === st.id ? 'on' : ''}" data-stage="${s.id}">${s.icon} ${s.name}</button>`).join('')}
    </div>
    <div class="card">
      <h2>جدول الحصص</h2>
      <label class="f">الفصل
        <select class="f" id="clsSel">${cls.map(c => `<option value="${c.id}" ${c.id === cid ? 'selected' : ''}>${esc(c.name)} — ${esc(c.room)}</option>`).join('')}</select>
      </label>
      <p class="tiny" style="margin-top:8px">${AJYAL.DAYS.length} أيام · ${AJYAL.PERIODS.length} حصص في اليوم · إجمالي ${load} حصة أسبوعيًا. اضغط على أي خانة لتغيير المادة أو المدرس.</p>
      <p class="tiny" style="margin-top:6px">اسحب الجدول يمين وشمال عشان تشوف باقي الأيام.</p>
      <div class="tt-wrap">
        <table class="tt">
          <thead><tr><th>الحصة</th>${AJYAL.DAYS.map(d => `<th>${d}</th>`).join('')}</tr></thead>
          <tbody>
            ${AJYAL.PERIODS.map(p => {
              const cells = AJYAL.DAYS.map(d => {
                const c = grid[d + '-' + p.n] || { subject: '', teacher: '' };
                return `<td><button class="tt-cell ${c.subject ? '' : 'empty'}" data-cell="${d}-${p.n}">
                  <b>${esc(c.subject || '—')}</b><small>${esc((c.teacher || '').replace('أ. ', ''))}</small></button></td>`;
              }).join('');
              const brk = p.n === 4 ? `<tr class="break-row"><td colspan="${AJYAL.DAYS.length + 1}">فسحة — ١١:٠٠ لـ ١١:٣٠</td></tr>` : '';
              return `<tr><td class="per"><b>${p.n}</b>${p.from}</td>${cells}</tr>${brk}`;
            }).join('')}
          </tbody>
        </table>
      </div>
      <div class="pill-row" style="margin-top:10px">
        <button class="btn sm ghost" id="applyGrade">طبّق على فصول نفس الصف</button>
        <button class="btn sm ghost" id="resetTt">إعادة الجدول التجريبي</button>
      </div>
    </div>

    <div class="card">
      <h3>توزيع المواد على المرحلة</h3>
      ${subs.map(s => {
        const count = Object.values(grid).filter(c => c.subject === s).length;
        return `<div class="row"><span class="grow"><b>${s}</b><small>${count} حصة في الأسبوع</small></span>
          <div class="bar" style="width:90px"><i style="width:${Math.min(100, count * 12)}%"></i></div></div>`;
      }).join('')}
    </div>
  </div>`;
}
PAGE_BIND.timetable = (app) => {
  $$('[data-stage]', app).forEach(b => b.onclick = () => { audio.sfx.tap(); go('timetable', { stage: b.dataset.stage }); });
  const sel = $('#clsSel', app);
  if (sel) sel.onchange = () => { audio.sfx.tap(); go('timetable', { stage: sel.value.split('-')[0], cls: sel.value }); };
  $$('[data-cell]', app).forEach(b => b.onclick = () => editCell(b.dataset.cell));
  const apply = $('#applyGrade', app);
  if (apply) apply.onclick = applyToGrade;
  const reset = $('#resetTt', app);
  if (reset) reset.onclick = () => {
    const st = stageById(route.p.stage || 'kg');
    classesOf(st.id).forEach(c => delete state.timetable[c.id]);
    save(); audio.sfx.ok(); render(); toast('الجدول التجريبي اتعاد');
  };
};

function editCell(key) {
  const st = stageById(route.p.stage || 'kg');
  const cls = classesOf(st.id);
  const cid = route.p.cls && cls.some(c => c.id === route.p.cls) ? route.p.cls : (cls[0] && cls[0].id);
  const grid = ensureTimetable(cid);
  const cell = grid[key];
  const [d, p] = key.split('-');
  const subs = AJYAL.SUBJECTS[st.id] || [];
  sheet(`تعديل حصة — ${d} · الحصة ${p}`, `
    <label class="f">المادة<select class="f" id="sub">${subs.map(s => `<option ${s === cell.subject ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
    <label class="f">المدرس<select class="f" id="tea">${teachersOf(st.id).map(t => `<option value="${esc(t.name)}" ${t.name === cell.teacher ? 'selected' : ''}>${esc(t.name)} — ${esc(t.subject)}</option>`).join('')}</select></label>
    <button class="btn block" id="sv" style="margin-top:14px">حفظ</button>
  `, (b) => {
    b.querySelector('#sv').onclick = () => {
      grid[key] = { subject: b.querySelector('#sub').value, teacher: b.querySelector('#tea').value };
      save(); closeSheet(); audio.sfx.ok(); render(); toast('الحصة اتعدلت');
    };
  });
}

function applyToGrade() {
  const st = stageById(route.p.stage || 'kg');
  const cls = classesOf(st.id);
  const cid = route.p.cls && cls.some(c => c.id === route.p.cls) ? route.p.cls : (cls[0] && cls[0].id);
  const src = state.classes.find(c => c.id === cid);
  if (!src) return;
  const same = cls.filter(c => c.grade === src.grade && c.id !== cid);
  if (!same.length) return toast('مفيش فصول تانية في نفس الصف');
  same.forEach(c => state.timetable[c.id] = JSON.parse(JSON.stringify(state.timetable[cid])));
  save(); audio.sfx.ok(); toast(`الجدول اتطبق على ${same.length} فصل`);
}

/* ------------------------- المدرسون ------------------------- */
function pageTeachers() {
  const st = stageById(route.p.stage || 'kg');
  const list = teachersOf(st.id);
  return `<div class="page">
    <div class="tabs">
      ${state.stages.map(s => `<button class="tab ${s.id === st.id ? 'on' : ''}" data-stage="${s.id}">${s.icon} ${s.name}</button>`).join('')}
    </div>
    <div class="card">
      <h2>مدرسو ${st.name}</h2>
      <p>${list.length} مدرس · قايمة داخلية للإدارة فقط (مش ظاهرة لأولياء الأمور).</p>
      <div class="kpi">
        <div class="k"><b>${list.length}</b><span>مدرس</span></div>
        <div class="k"><b>${new Set(list.map(t => t.subject)).size}</b><span>مادة</span></div>
        <div class="k"><b>${new Set(list.map(t => t.room)).size}</b><span>قاعة</span></div>
      </div>
    </div>
    <div class="card">
      <h3>القايمة</h3>
      ${list.map(t => `
        <div class="row">
          <span class="avatar">${esc(t.name.replace('أ. ', '').charAt(0))}</span>
          <span class="grow"><b>${esc(t.name)}</b>
            <small>${esc(t.subject)} · ${esc(t.room)}${t.classes && t.classes.length ? ' · ' + esc(t.classes.join('، ')) : ''}</small>
          </span>
          <button class="icon-btn" data-tedit="${t.id}" title="تعديل">
            <svg viewBox="0 0 24 24"><path d="M4 20h4l10-10-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg>
          </button>
        </div>`).join('') || '<div class="empty"><span class="big">👤</span>مفيش مدرسين في المرحلة دي</div>'}
      <button class="btn block ghost" id="addTeacher" style="margin-top:12px">+ إضافة مدرس</button>
    </div>
    <div class="card">
      <h3>التوزيع على القاعات</h3>
      ${AJYAL.ROOMS.map(r => {
        const inRoom = list.filter(t => t.room === r);
        if (!inRoom.length) return '';
        return `<div class="row"><span class="grow"><b>${r}</b><small>${inRoom.map(t => t.name.replace('أ. ', '')).join('، ')}</small></span><span class="chip">${inRoom.length}</span></div>`;
      }).join('') || '<p class="tiny">لسه مفيش توزيع.</p>'}
    </div>
  </div>`;
}
PAGE_BIND.teachers = (app) => {
  $$('[data-stage]', app).forEach(b => b.onclick = () => { audio.sfx.tap(); go('teachers', { stage: b.dataset.stage }); });
  $$('[data-tedit]', app).forEach(b => b.onclick = () => teacherForm(b.dataset.tedit));
  $('#addTeacher', app).onclick = () => teacherForm(null);
};

function teacherForm(id) {
  const st = stageById(route.p.stage || 'kg');
  const t = id ? teacherById(id) : { name: '', subject: (AJYAL.SUBJECTS[st.id] || [])[0], room: AJYAL.ROOMS[0], phone: '', classes: [], days: 'الأحد – الخميس', stage: st.id };
  sheet(id ? 'تعديل مدرس' : 'إضافة مدرس', `
    <label class="f">الاسم<input class="f" id="tn" value="${esc(t.name)}" placeholder="أ. اسم المدرس"></label>
    <label class="f">المادة<select class="f" id="ts">${(AJYAL.SUBJECTS[st.id] || []).map(s => `<option ${s === t.subject ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
    <label class="f">القاعة / الفصل
      <select class="f" id="tr">${AJYAL.ROOMS.concat(classesOf(st.id).map(c => c.name)).map(r => `<option ${r === t.room ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select>
    </label>
    <label class="f">الموبايل<input class="f" id="tp" value="${esc(t.phone || '')}" inputmode="tel" placeholder="01xxxxxxxxx"></label>
    <label class="f">الفصول المسؤول عنها (اختياري)
      <select class="f" id="tc" multiple size="5">${classesOf(st.id).map(c => `<option ${(t.classes || []).includes(c.name) ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
    </label>
    <button class="btn block" id="sv" style="margin-top:14px">${id ? 'حفظ التعديل' : 'إضافة'}</button>
    ${id ? '<button class="btn block danger" id="del" style="margin-top:8px">حذف المدرس</button>' : ''}
  `, (b) => {
    b.querySelector('#sv').onclick = () => {
      const name = b.querySelector('#tn').value.trim();
      if (!name) { audio.sfx.err(); return toast('اكتب اسم المدرس'); }
      const data = {
        name, subject: b.querySelector('#ts').value, room: b.querySelector('#tr').value,
        phone: b.querySelector('#tp').value.trim(), stage: st.id,
        classes: Array.from(b.querySelector('#tc').selectedOptions).map(o => o.textContent)
      };
      if (id) Object.assign(t, data);
      else state.teachers.push(Object.assign({ id: 'T' + Date.now().toString(36), days: 'الأحد – الخميس' }, data));
      save(); closeSheet(); audio.sfx.ok(); render(); toast(id ? 'اتعدل' : 'المدرس اتضاف');
    };
    const del = b.querySelector('#del');
    if (del) del.onclick = () => {
      state.teachers = state.teachers.filter(x => x.id !== id);
      save(); closeSheet(); audio.sfx.ok(); render(); toast('المدرس اتحذف');
    };
  });
}

/* ------------------------- الطلاب ------------------------- */
function pageStudents() {
  const st = stageById(route.p.stage || 'kg');
  const cls = classesOf(st.id);
  const cid = route.p.cls || 'all';
  const q = (route.p.q || '').trim();
  let list = state.students.filter(s => s.classId.startsWith(st.id) && !s.hidden);
  if (cid !== 'all') list = list.filter(s => s.classId === cid);
  if (q) list = list.filter(s => s.name.includes(q) || s.code.includes(q) || s.guardian.includes(q));
  const shown = list.slice(0, 60);

  return `<div class="page">
    <div class="tabs">
      ${state.stages.map(s => `<button class="tab ${s.id === st.id ? 'on' : ''}" data-stage="${s.id}">${s.icon} ${s.name}</button>`).join('')}
    </div>
    <div class="card">
      <h2>الطلاب</h2>
      <div class="kpi">
        <div class="k"><b>${list.length}</b><span>طالب</span></div>
        <div class="k"><b>${list.filter(s => s.fee.paid >= s.fee.total).length}</b><span>سدد كامل</span></div>
        <div class="k"><b>${list.filter(s => s.fee.paid < s.fee.total).length}</b><span>عليه متبقي</span></div>
      </div>
      <label class="f">الفصل
        <select class="f" id="fCls">
          <option value="all" ${cid === 'all' ? 'selected' : ''}>كل فصول ${st.name}</option>
          ${cls.map(c => `<option value="${c.id}" ${cid === c.id ? 'selected' : ''}>${esc(c.name)} — ${studentsOf(c.id).length} طالب</option>`).join('')}
        </select>
      </label>
      <label class="f">بحث<input class="f" id="fQ" value="${esc(q)}" placeholder="اسم الطالب أو الكود أو ولي الأمر"></label>
      <button class="btn block ghost" id="addStu" style="margin-top:12px">+ إضافة طالب</button>
    </div>
    <div class="card">
      ${shown.map(s => {
        const clsName = (state.classes.find(c => c.id === s.classId) || {}).name || '';
        const paid = s.fee.paid >= s.fee.total;
        return `<button class="stu" data-stu="${s.id}">
          <span class="avatar ${s.gender === 'بنت' ? 'b' : ''}">${esc(s.name.charAt(0))}</span>
          <span class="grow"><b>${esc(s.name)}</b><small>${esc(clsName)} · ${esc(s.code)}</small></span>
          <span class="chip ${paid ? 'ok' : 'warn'}">${paid ? 'مسدد' : 'متبقي'}</span>
        </button>`;
      }).join('') || '<div class="empty"><span class="big">🔍</span>مفيش نتائج</div>'}
      ${list.length > 60 ? `<p class="tiny" style="text-align:center;margin-top:10px">بيظهر أول ٦٠ طالب — استخدم البحث للوصول لباقي ${list.length} طالب.</p>` : ''}
    </div>
  </div>`;
}
PAGE_BIND.students = (app) => {
  $$('[data-stage]', app).forEach(b => b.onclick = () => { audio.sfx.tap(); go('students', { stage: b.dataset.stage }); });
  const fc = $('#fCls', app); if (fc) fc.onchange = () => go('students', { stage: route.p.stage, cls: fc.value, q: route.p.q });
  const fq = $('#fQ', app);
  if (fq) {
    let tmr = null;
    fq.oninput = () => { clearTimeout(tmr); tmr = setTimeout(() => { route.p.q = fq.value; render(); }, 380); };
  }
  $$('[data-stu]', app).forEach(b => b.onclick = () => studentCard(b.dataset.stu));
  $('#addStu', app).onclick = addStudentForm;
};

function studentCard(id) {
  const s = state.students.find(x => x.id === id); if (!s) return;
  const cls = state.classes.find(c => c.id === s.classId) || {};
  const pct = Math.round(s.fee.paid / s.fee.total * 100);
  const att = Object.values(s.attendance || {});
  const present = att.filter(a => a === 'present').length;
  const grades = Object.values(s.grades || {});
  const avg = grades.length ? Math.round(grades.reduce((a, g) => a + g, 0) / grades.length) : null;

  sheet('ملف الطالب', `
    <div class="row" style="border:0">
      <span class="avatar ${s.gender === 'بنت' ? 'b' : ''}" style="width:52px;height:52px;font-size:18px">${esc(s.name.charAt(0))}</span>
      <span class="grow"><b style="font-size:15px">${esc(s.name)}</b><small>${esc(cls.name || '')} · ${esc(s.gender)}</small></span>
    </div>
    <div class="kpi" style="margin-top:8px">
      <div class="k"><b>${att.length}</b><span>يوم حضور</span></div>
      <div class="k"><b>${avg == null ? '—' : avg + '%'}</b><span>متوسط الدرجات</span></div>
      <div class="k"><b>${pct}%</b><span>من المصروفات</span></div>
    </div>
    <div class="card" style="margin-top:12px;background:rgba(255,255,255,.03)">
      <div class="row" style="border:0;padding:4px 0"><span class="grow"><b>كود ولي الأمر</b><small>بيدخل بيه على التطبيق في النسخة النهائية</small></span><span class="chip gold">${esc(s.code)}</span></div>
      <div class="row" style="border:0;padding:4px 0"><span class="grow"><b>ولي الأمر</b><small>${esc(s.guardian)}</small></span><span class="chip">${esc(s.phone)}</span></div>
      <div class="row" style="border:0;padding:4px 0"><span class="grow"><b>المصروفات</b><small>${s.fee.paid} من ${s.fee.total} ج · المتبقي ${s.fee.total - s.fee.paid} ج</small></span></div>
      <div class="bar"><i style="width:${pct}%"></i></div>
    </div>
    <div class="pill-row" style="margin-top:12px">
      <button class="btn sm ghost" id="goAtt">حضور الفصل</button>
      <button class="btn sm ghost" id="goFin">المصروفات</button>
    </div>
  `, (b) => {
    b.querySelector('#goAtt').onclick = () => { closeSheet(); go('attendance', { stage: cls.stage, cls: cls.id }); };
    b.querySelector('#goFin').onclick = () => { closeSheet(); go('finance', { stage: cls.stage }); };
  });
}

function addStudentForm() {
  const st = stageById(route.p.stage || 'kg');
  const cls = classesOf(st.id);
  sheet('إضافة طالب', `
    <label class="f">الاسم<input class="f" id="sn" placeholder="اسم الطالب"></label>
    <label class="f">الفصل<select class="f" id="sc">${cls.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label>
    <label class="f">ولي الأمر<input class="f" id="sg" placeholder="اسم ولي الأمر"></label>
    <label class="f">الموبايل<input class="f" id="sp" inputmode="tel" placeholder="01xxxxxxxxx"></label>
    <button class="btn block" id="sv" style="margin-top:14px">إضافة</button>
  `, (b) => {
    b.querySelector('#sv').onclick = () => {
      const name = b.querySelector('#sn').value.trim();
      if (!name) { audio.sfx.err(); return toast('اكتب اسم الطالب'); }
      const n = state.students.length + 1;
      state.students.push({
        id: 'S' + Date.now().toString(36), name, gender: 'ولد', classId: b.querySelector('#sc').value,
        code: 'AJY-' + (2000 + n), guardian: b.querySelector('#sg').value.trim() || 'ولي أمر ' + name.split(' ')[0],
        phone: b.querySelector('#sp').value.trim(), fee: { total: 11000, paid: 0, due: '٢٠٢٦-١٢-١٥' }, grades: {}, attendance: {}
      });
      save(); closeSheet(); audio.sfx.ok(); render(); toast('الطالب اتضاف');
    };
  });
}
/* ------------------------- الإشعارات ------------------------- */
function pageNotices() {
  const mode = route.p.mode || 'admin';
  const tid = route.p.tid || (state.teachers[0] && state.teachers[0].id);
  const teacher = teacherById(tid);
  const inbox = state.notices.filter(n => n.to === tid || n.to === 'all').sort((a, b) => b.ts - a.ts);
  const sent = state.notices.filter(n => n.from === 'admin').sort((a, b) => b.ts - a.ts);

  const head = `<div class="tabs">
      <button class="tab ${mode === 'admin' ? 'on' : ''}" data-mode="admin">الإدارة</button>
      <button class="tab ${mode === 'teacher' ? 'on' : ''}" data-mode="teacher">المدرس</button>
    </div>`;

  if (mode === 'admin') {
    return `<div class="page">${head}
      <div class="card">
        <h2>إشعارات الإدارة</h2>
        <p>الإدارة تبعت للمدرس أو لكل المدرسين، والمدرس يستقبل ويرد من حسابه.</p>
        <div class="kpi">
          <div class="k"><b>${sent.length}</b><span>إشعار مرسل</span></div>
          <div class="k"><b>${sent.reduce((a, n) => a + n.replies.length, 0)}</b><span>رد</span></div>
          <div class="k"><b>${sent.filter(n => n.replies.length).length}</b><span>اترد عليه</span></div>
        </div>
        <button class="btn block" id="newNotice" style="margin-top:12px">+ إشعار جديد</button>
      </div>
      <div class="card">
        <h3>المرسل</h3>
        ${sent.map(n => {
          const toName = n.to === 'all' ? 'كل المدرسين' : (teacherById(n.to) || {}).name || n.to;
          return `<button class="row" data-thread="${n.id}">
            <span class="grow"><b>${esc(n.title)}</b><small>${esc(toName)} · ${when(n.ts)} · ${n.replies.length} رد</small></span>
            <span class="chip ${n.replies.length ? 'ok' : ''}">${n.replies.length ? 'اترد' : 'مستني'}</span>
          </button>`;
        }).join('') || '<div class="empty"><span class="big">🔔</span>مفيش إشعارات مرسلة</div>'}
      </div>
    </div>`;
  }

  return `<div class="page">${head}
    <div class="card">
      <h2>حساب المدرس</h2>
      <label class="f">اختار المدرس
        <select class="f" id="tid">${state.teachers.map(t => `<option value="${t.id}" ${t.id === tid ? 'selected' : ''}>${esc(t.name)} — ${esc(t.subject)}</option>`).join('')}</select>
      </label>
      ${teacher ? `<p class="tiny" style="margin-top:8px">${esc(teacher.room)} · ${esc(teacher.subject)} · ${esc(teacher.days || '')}</p>` : ''}
    </div>
    <div class="card">
      <h3>صندوق الوارد ${inbox.filter(n => !(n.readBy || []).includes(tid)).length ? `<span class="chip bad">${inbox.filter(n => !(n.readBy || []).includes(tid)).length} جديد</span>` : ''}</h3>
      ${inbox.map(n => {
        const unread = !(n.readBy || []).includes(tid) && n.from !== tid;
        return `<button class="row" data-thread="${n.id}" data-as="${tid}">
          <span class="grow"><b>${unread ? '● ' : ''}${esc(n.title)}</b><small>${n.to === 'all' ? 'لكل المدرسين' : 'ليك'} · ${when(n.ts)}</small></span>
          <span class="chip ${n.replies.some(r => r.by === tid) ? 'ok' : ''}">${n.replies.some(r => r.by === tid) ? 'رديت' : 'من غير رد'}</span>
        </button>`;
      }).join('') || '<div class="empty"><span class="big">📭</span>مفيش إشعارات</div>'}
    </div>
  </div>`;
}
PAGE_BIND.notices = (app) => {
  $$('[data-mode]', app).forEach(b => b.onclick = () => { audio.sfx.tap(); go('notices', { mode: b.dataset.mode, tid: route.p.tid }); });
  const sel = $('#tid', app);
  if (sel) sel.onchange = () => go('notices', { mode: 'teacher', tid: sel.value });
  const nn = $('#newNotice', app);
  if (nn) nn.onclick = composeNotice;
  $$('[data-thread]', app).forEach(b => b.onclick = () => openThread(b.dataset.thread, b.dataset.as));
};

function when(ts) {
  const d = new Date(ts), now = Date.now(), diff = (now - ts) / 60000;
  if (diff < 60) return 'من ' + Math.max(1, Math.round(diff)) + ' دقيقة';
  if (diff < 1440) return 'من ' + Math.round(diff / 60) + ' ساعة';
  return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
}

function composeNotice() {
  sheet('إشعار جديد', `
    <label class="f">إلى
      <select class="f" id="to">
        <option value="all">كل المدرسين</option>
        ${state.teachers.map(t => `<option value="${t.id}">${esc(t.name)} — ${esc(t.subject)}</option>`).join('')}
      </select>
    </label>
    <label class="f">الموضوع<input class="f" id="ti" placeholder="مثال: اجتماع المدرسين"></label>
    <label class="f">النص<textarea class="f" id="bd" placeholder="اكتب الإشعار..."></textarea></label>
    <button class="btn block" id="sv" style="margin-top:14px">إرسال</button>
  `, (b) => {
    b.querySelector('#sv').onclick = () => {
      const title = b.querySelector('#ti').value.trim(), body = b.querySelector('#bd').value.trim();
      if (!title || !body) { audio.sfx.err(); return toast('اكتب الموضوع والنص'); }
      state.notices.unshift({ id: 'N' + Date.now().toString(36), from: 'admin', to: b.querySelector('#to').value, title, body, ts: Date.now(), readBy: [], replies: [] });
      save(); closeSheet(); audio.sfx.send(); render(); toast('الإشعار اتبعت');
    };
  });
}

function openThread(id, asTeacher) {
  const n = state.notices.find(x => x.id === id); if (!n) return;
  const role = asTeacher ? asTeacher : 'admin';
  if (asTeacher) { n.readBy = n.readBy || []; if (!n.readBy.includes(asTeacher)) n.readBy.push(asTeacher); save(); }
  const me = role === 'admin' ? { id: 'admin', name: 'الإدارة' } : { id: role, name: (teacherById(role) || {}).name || 'مدرس' };

  const paint = () => {
    const list = [
      { name: n.from === 'admin' ? 'الإدارة' : (teacherById(n.from) || {}).name || 'مدرس', text: n.body, ts: n.ts, main: true },
      ...n.replies.map(r => ({ name: r.name || (teacherById(r.by) || {}).name || 'مدرس', text: r.text, ts: r.ts }))
    ];
    sheet(esc(n.title), `
      <div class="tiny">${n.to === 'all' ? 'لكل المدرسين' : 'إلى ' + esc((teacherById(n.to) || {}).name || '')} · ${when(n.ts)}</div>
      <div style="margin-top:10px;display:grid;gap:8px">
        ${list.map(m => `<div class="card" style="margin:0;background:rgba(255,255,255,.04)">
          <div class="row" style="border:0;padding:0"><span class="grow"><b>${esc(m.name)}</b><small>${when(m.ts)}</small></span>${m.main ? '<span class="chip gold">الإشعار</span>' : ''}</div>
          <p style="color:var(--ink);margin-top:6px">${esc(m.text)}</p>
        </div>`).join('')}
      </div>
      <label class="f">ردك<textarea class="f" id="rp" placeholder="اكتب الرد..."></textarea></label>
      <button class="btn block" id="send" style="margin-top:12px">إرسال الرد</button>
    `, (b) => {
      b.querySelector('#send').onclick = () => {
        const text = b.querySelector('#rp').value.trim();
        if (!text) { audio.sfx.err(); return toast('اكتب الرد الأول'); }
        n.replies.push({ by: me.id, name: me.name, text, ts: Date.now() });
        n.readBy = n.readBy || []; if (!n.readBy.includes(me.id)) n.readBy.push(me.id);
        save(); audio.sfx.send(); paint(); toast('الرد اتبعت');
      };
    });
  };
  paint();
}

/* ------------------------- الحضور والغياب ------------------------- */
function pageAttendance() {
  const st = stageById(route.p.stage || 'kg');
  const cls = classesOf(st.id);
  const cid = route.p.cls && cls.some(c => c.id === route.p.cls) ? route.p.cls : (cls[0] && cls[0].id);
  const date = route.p.date || new Date().toISOString().slice(0, 10);
  const list = studentsOf(cid);
  const marks = list.map(s => (s.attendance || {})[date]);
  const present = marks.filter(m => m === 'present').length;
  const absent = marks.filter(m => m === 'absent').length;
  const late = marks.filter(m => m === 'late').length;

  return `<div class="page">
    <div class="tabs">
      ${state.stages.map(s => `<button class="tab ${s.id === st.id ? 'on' : ''}" data-stage="${s.id}">${s.icon} ${s.name}</button>`).join('')}
    </div>
    <div class="card">
      <h2>الحضور والغياب</h2>
      <label class="f">الفصل
        <select class="f" id="aCls">${cls.map(c => `<option value="${c.id}" ${c.id === cid ? 'selected' : ''}>${esc(c.name)} — ${esc(c.room)}</option>`).join('')}</select>
      </label>
      <label class="f">التاريخ<input class="f" type="date" id="aDate" value="${date}"></label>
      <div class="kpi">
        <div class="k"><b style="color:var(--ok)">${present}</b><span>حاضر</span></div>
        <div class="k"><b style="color:var(--bad)">${absent}</b><span>غايب</span></div>
        <div class="k"><b style="color:var(--warn)">${late}</b><span>متأخر</span></div>
      </div>
      <div class="pill-row" style="margin-top:10px">
        <button class="btn sm ghost" id="allPresent">الكل حاضر</button>
        <button class="btn sm ghost" id="clearAll">مسح التسجيل</button>
      </div>
    </div>
    <div class="card">
      <h3>${esc((state.classes.find(c => c.id === cid) || {}).name || '')} · ${list.length} طالب</h3>
      ${list.map(s => {
        const m = (s.attendance || {})[date];
        return `<div class="row">
          <span class="avatar ${s.gender === 'بنت' ? 'b' : ''}">${esc(s.name.charAt(0))}</span>
          <span class="grow"><b>${esc(s.name)}</b><small>${esc(s.code)}</small></span>
          <button class="chip ${m === 'present' ? 'ok' : ''}" data-mark="${s.id}:present">حاضر</button>
          <button class="chip ${m === 'late' ? 'warn' : ''}" data-mark="${s.id}:late">متأخر</button>
          <button class="chip ${m === 'absent' ? 'bad' : ''}" data-mark="${s.id}:absent">غايب</button>
        </div>`;
      }).join('')}
    </div>
  </div>`;
}
PAGE_BIND.attendance = (app) => {
  $$('[data-stage]', app).forEach(b => b.onclick = () => { audio.sfx.tap(); go('attendance', { stage: b.dataset.stage }); });
  const c = $('#aCls', app); if (c) c.onchange = () => go('attendance', { stage: c.value.split('-')[0], cls: c.value, date: route.p.date });
  const d = $('#aDate', app); if (d) d.onchange = () => go('attendance', { stage: route.p.stage, cls: route.p.cls, date: d.value });
  const cur = () => {
    const st = stageById(route.p.stage || 'kg');
    const cls = classesOf(st.id);
    const cid = route.p.cls && cls.some(x => x.id === route.p.cls) ? route.p.cls : (cls[0] && cls[0].id);
    return { cid, date: route.p.date || new Date().toISOString().slice(0, 10) };
  };
  $$('[data-mark]', app).forEach(b => b.onclick = () => {
    const [sid, val] = b.dataset.mark.split(':');
    const s = state.students.find(x => x.id === sid); const { date } = cur();
    if (!s) return;
    s.attendance = s.attendance || {};
    const next = s.attendance[date] === val ? null : val;
    s.attendance[date] = next;
    save(); audio.sfx.tap();
    if (next) {
      const t = nowTime(), cn = clsName(s.classId);
      if (next === 'present') notifyParent(sid, 'arrive', 'حضور', s.name + ' اتسجل حاضر في ' + cn + ' الساعة ' + t, 'عرض السجل');
      else if (next === 'late') notifyParent(sid, 'late', 'تأخير', s.name + ' وصل متأخر الساعة ' + t, 'عرض السجل');
      else notifyParent(sid, 'absent', 'غياب', s.name + ' غايب النهاردة عن ' + cn, 'عرض السجل');
    }
    render();
  });
  $('#allPresent', app).onclick = () => {
    const { cid, date } = cur();
    const items = [];
    const t0 = nowTime();
    studentsOf(cid).forEach(s => {
      s.attendance = s.attendance || {};
      const was = s.attendance[date];
      s.attendance[date] = 'present';
      if (was !== 'present') items.push({ child: s.id, kind: 'arrive', title: 'حضور', body: s.name + ' اتسجل حاضر في ' + clsName(s.classId) + ' الساعة ' + t0, action: 'عرض السجل' });
    });
    addNotices(items, true);
    save(); audio.sfx.ok(); render(); toast('اتسجل الكل حاضر — اتبعت ' + items.length + ' إشعار لولي الأمر');
  };
  $('#clearAll', app).onclick = () => {
    const { cid, date } = cur();
    studentsOf(cid).forEach(s => { if (s.attendance) delete s.attendance[date]; });
    save(); audio.sfx.tap(); render();
  };
};

/* ------------------------- الدرجات ------------------------- */
function pageGrades() {
  const st = stageById(route.p.stage || 'kg');
  const cls = classesOf(st.id);
  const cid = route.p.cls && cls.some(c => c.id === route.p.cls) ? route.p.cls : (cls[0] && cls[0].id);
  const subject = route.p.subject || (AJYAL.SUBJECTS[st.id] || [])[0];
  const list = studentsOf(cid);
  const vals = list.map(s => ((s.gradeParts || {})[subject] || {}));
  const done = vals.filter(v => v.m != null || v.e != null).length;
  const avg = done ? Math.round(vals.reduce((a, v) => a + (((v.m || 0) + (v.e || 0)) / 2), 0) / done) : 0;

  return `<div class="page">
    <div class="tabs">
      ${state.stages.map(s => `<button class="tab ${s.id === st.id ? 'on' : ''}" data-stage="${s.id}">${s.icon} ${s.name}</button>`).join('')}
    </div>
    <div class="card">
      <h2>الدرجات</h2>
      <label class="f">الفصل
        <select class="f" id="gCls">${cls.map(c => `<option value="${c.id}" ${c.id === cid ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
      </label>
      <label class="f">المادة
        <select class="f" id="gSub">${(AJYAL.SUBJECTS[st.id] || []).map(s => `<option ${s === subject ? 'selected' : ''}>${s}</option>`).join('')}</select>
      </label>
      <div class="kpi">
        <div class="k"><b>${done}/${list.length}</b><span>اتصحح</span></div>
        <div class="k"><b>${avg}%</b><span>المتوسط</span></div>
        <div class="k"><b>${list.filter((s, i) => (((vals[i].m || 0) + (vals[i].e || 0)) / 2) >= 50).length}</b><span>ناجح</span></div>
      </div>
    </div>
    <div class="card">
      <h3>${subject} · ${esc((state.classes.find(c => c.id === cid) || {}).name || '')}</h3>
      <p class="tiny">درجة الشهر من ٣٠، والامتحان من ٧٠.</p>
      ${list.map((s, i) => {
        const v = vals[i] || {};
        const total = (v.m != null || v.e != null) ? Math.round(((v.m || 0) + (v.e || 0))) : '';
        return `<div class="row">
          <span class="grow"><b>${esc(s.name)}</b><small>${esc(s.code)}</small></span>
          <input class="f" style="width:58px;margin:0;padding:7px;text-align:center" inputmode="numeric" data-g="${s.id}:m" value="${v.m != null ? v.m : ''}" placeholder="٠">
          <input class="f" style="width:58px;margin:0;padding:7px;text-align:center" inputmode="numeric" data-g="${s.id}:e" value="${v.e != null ? v.e : ''}" placeholder="٠">
          <span class="chip ${total === '' ? '' : total >= 50 ? 'ok' : 'bad'}">${total === '' ? '—' : total}</span>
        </div>`;
      }).join('')}
      <button class="btn block" id="saveG" style="margin-top:12px">حفظ الدرجات</button>
    </div>
  </div>`;
}
PAGE_BIND.grades = (app) => {
  $$('[data-stage]', app).forEach(b => b.onclick = () => { audio.sfx.tap(); go('grades', { stage: b.dataset.stage }); });
  const c = $('#gCls', app); if (c) c.onchange = () => go('grades', { stage: route.p.stage, cls: c.value, subject: route.p.subject });
  const s = $('#gSub', app); if (s) s.onchange = () => go('grades', { stage: route.p.stage, cls: route.p.cls, subject: s.value });
  $('#saveG', app).onclick = () => {
    const st = stageById(route.p.stage || 'kg');
    const cls = classesOf(st.id);
    const cid = route.p.cls && cls.some(x => x.id === route.p.cls) ? route.p.cls : (cls[0] && cls[0].id);
    const subject = route.p.subject || (AJYAL.SUBJECTS[st.id] || [])[0];
    const changed = [];
    $$('[data-g]', app).forEach(inp => {
      const [sid, kind] = inp.dataset.g.split(':');
      const stu = state.students.find(x => x.id === sid); if (!stu) return;
      const before = stu.grades ? stu.grades[subject] : null;
      stu.gradeParts = stu.gradeParts || {};
      stu.gradeParts[subject] = stu.gradeParts[subject] || {};
      const num = inp.value === '' ? null : Math.max(0, Math.min(kind === 'm' ? 30 : 70, Number(inp.value) || 0));
      stu.gradeParts[subject][kind] = num;
      const p = stu.gradeParts[subject];
      stu.grades = stu.grades || {};
      stu.grades[subject] = (p.m != null || p.e != null) ? Math.round(((p.m || 0) + (p.e || 0))) : null;
      const after = stu.grades[subject];
      if (after != null && after !== before && changed.indexOf(sid) < 0) changed.push(sid);
    });
    changed.forEach((sid, i) => {
      const stu = state.students.find(x => x.id === sid); if (!stu) return;
      notifyParent(sid, 'grade', 'درجة جديدة', stu.name + ' — ' + subject + ': ' + stu.grades[subject] + ' من ١٠٠', 'عرض الدرجات', i < changed.length - 1);
    });
    save(); audio.sfx.ok(); render();
    toast(changed.length ? 'الدرجات اتحفظت — اتبعت ' + changed.length + ' إشعار لولي الأمر' : 'الدرجات اتحفظت');
  };
};

/* ------------------------- المصروفات ------------------------- */
function pageFinance() {
  const st = stageById(route.p.stage || 'kg');
  const list = state.students.filter(s => s.classId.startsWith(st.id) && !s.hidden);
  const filter = route.p.filter || 'all';
  const shown = filter === 'all' ? list : filter === 'due' ? list.filter(s => s.fee.paid < s.fee.total) : list.filter(s => s.fee.paid >= s.fee.total);
  const total = list.reduce((a, s) => a + s.fee.total, 0);
  const paid = list.reduce((a, s) => a + s.fee.paid, 0);
  const pct = total ? Math.round(paid / total * 100) : 0;

  return `<div class="page">
    <div class="tabs">
      ${state.stages.map(s => `<button class="tab ${s.id === st.id ? 'on' : ''}" data-stage="${s.id}">${s.icon} ${s.name}</button>`).join('')}
    </div>
    <div class="card">
      <h2>المصروفات — ${st.name}</h2>
      <p>المطلوب ${total.toLocaleString('en')} ج · المحصّل ${paid.toLocaleString('en')} ج · المتبقي ${(total - paid).toLocaleString('en')} ج</p>
      <div class="bar"><i style="width:${pct}%"></i></div>
      <div class="tabs" style="margin-top:12px">
        <button class="tab ${filter === 'all' ? 'on' : ''}" data-filter="all">الكل (${list.length})</button>
        <button class="tab ${filter === 'due' ? 'on' : ''}" data-filter="due">عليهم متبقي (${list.filter(s => s.fee.paid < s.fee.total).length})</button>
        <button class="tab ${filter === 'paid' ? 'on' : ''}" data-filter="paid">مسددين (${list.filter(s => s.fee.paid >= s.fee.total).length})</button>
      </div>
    </div>
    <div class="card">
      ${shown.slice(0, 40).map(s => {
        const p = Math.round(s.fee.paid / s.fee.total * 100);
        const cls = (state.classes.find(c => c.id === s.classId) || {}).name || '';
        return `<div class="row">
          <span class="grow"><b>${esc(s.name)}</b><small>${esc(cls)} · ${s.fee.paid} / ${s.fee.total} ج</small>
            <div class="bar" style="max-width:150px"><i style="width:${p}%"></i></div></span>
          <button class="chip ${p >= 100 ? 'ok' : 'warn'}" data-remind="${s.id}">${p >= 100 ? 'مسدد' : 'تنبيه'}</button>
        </div>`;
      }).join('') || '<div class="empty"><span class="big">💰</span>مفيش طلاب في الفلتر ده</div>'}
      ${shown.length > 40 ? `<p class="tiny" style="text-align:center;margin-top:10px">بيظهر أول ٤٠ طالب من ${shown.length}.</p>` : ''}
    </div>
    <div class="card">
      <h3>الدفع داخل التطبيق</h3>
      <p>في النسخة النهائية: ولي الأمر يدفع من التطبيق (فوري / فيزا / محفظة) ويوصله إيصال، والإدارة تشوف التحصيل لحظة بلحظة. هنا التسجيل تجريبي.</p>
      <div class="pill-row"><span class="chip gold">قيد التنفيذ</span><span class="chip">إيصالات</span><span class="chip">تقسيط</span></div>
    </div>
  </div>`;
}
PAGE_BIND.finance = (app) => {
  $$('[data-stage]', app).forEach(b => b.onclick = () => { audio.sfx.tap(); go('finance', { stage: b.dataset.stage, filter: route.p.filter }); });
  $$('[data-filter]', app).forEach(b => b.onclick = () => go('finance', { stage: route.p.stage, filter: b.dataset.filter }));
  $$('[data-remind]', app).forEach(b => b.onclick = () => {
    const s = state.students.find(x => x.id === b.dataset.remind);
    if (s.fee.paid >= s.fee.total) return toast('الطالب مسدد بالكامل');
    s.fee.noticeAt = Date.now();
    notifyParent(s.id, 'fee', 'تنبيه مصروفات', s.name + ': متبقي ' + (s.fee.total - s.fee.paid).toLocaleString('en') + ' ج من إجمالي ' + s.fee.total.toLocaleString('en') + ' ج', 'عرض المصروفات');
    save(); audio.sfx.send(); render();
    toast('التنبيه اتبعت لولي أمر ' + s.name.split(' ')[0]);
  });
};

/* ------------------------- خدمات قادمة ------------------------- */
const SOON = [
  { t: 'حساب ولي الأمر', d: 'ولي الأمر يدخل بكود ابنه ويشوف الحضور والدرجات والجدول والواجبات والتقرير الشهري.', ic: '👨‍👩‍👦' },
  { t: 'الواجبات والتقرير الشهري', d: 'واجب لكل حصة، وتقرير شهري يتبعت لولي الأمر تلقائيًا.', ic: '📝' },
  { t: 'كارت الطالب QR', d: 'كارت بكود لكل طالب للمسح عند الأتوبيس والباب والكافيتيريا.', ic: '🎫' },
  { t: 'تصاريح الخروج', d: 'طلب خروج مبكر بموافقة الإدارة وإشعار لولي الأمر.', ic: '🚪' },
  { t: 'الكافيتيريا', d: 'رصيد لكل طالب وخصم بالماسح، وتنبيه لولي الأمر عند نقص الرصيد.', ic: '🍽️' },
  { t: 'المكتبة والمنصة التعليمية', d: 'مكتبة رقمية وملفات ومحتوى لكل مادة وجلسات أونلاين.', ic: '📚' },
  { t: 'سجل السلوك والزوار', d: 'ملاحظة سلوك لكل طالب، وتسجيل زوار المدرسة وأوقات الدخول.', ic: '🛡️' },
  { t: 'صلاحيات الأدوار', d: 'مدير / وكيل / مدرس / سكرتارية / ولي أمر — كل واحد يشوف اللي يخصه بس.', ic: '🔑' },
  { t: 'تعدد المدارس', d: 'التطبيق يخدم أكتر من مدرسة، لكل واحدة شعارها وألوانها وصوتها وحسابها المستقل.', ic: '🏫' }
];

function pageMore() {
  return `<div class="page">
    <div class="card">
      <h2>خدمات جاهزة نضيفها</h2>
      <p>دي الخدمات اللي ممكن نضيفها على نفس الهيكل من غير ما نعيد بناء التطبيق. قول لي اللي تحبه وأنا أنفذه.</p>
    </div>
    <div class="grid">
      ${SOON.map((s, i) => `<button class="tile" data-soon="${i}" style="--i:${i}">
        <span class="tile-ic" style="font-size:19px">${s.ic}</span>
        <span class="tile-t">${s.t}</span>
        <span class="tile-s">${s.d.slice(0, 46)}…</span>
      </button>`).join('')}
    </div>
  </div>`;
}
PAGE_BIND.more = (app) => {
  $$('[data-soon]', app).forEach(b => b.onclick = () => {
    const s = SOON[Number(b.dataset.soon)];
    audio.sfx.tap();
    sheet(s.ic + ' ' + s.t, `<p style="color:var(--ink)">${s.d}</p>
      <div class="done-note">الخدمة دي لسه مش مبنية في النسخة التجريبية. لو موافق عليها بنبنيها في المرحلة الجاية.</div>`);
  });
};

/* ------------------------- حساب المدرس ------------------------- */
function pageTeacherHome() {
  const mineT = roleOf() === 'teacher' ? (session.teacherId || '') : '';
  const tid = mineT || route.p.tid || (state.teachers[0] && state.teachers[0].id);
  const t = teacherById(tid) || {};
  const inbox = state.notices.filter(n => n.to === tid || n.to === 'all').sort((a, b) => b.ts - a.ts);
  const unread = inbox.filter(n => !(n.readBy || []).includes(tid)).length;
  const stg = stageById(t.stage || 'kg');
  const myClasses = classesOf(stg.id);
  const myKids = myClasses.reduce((a, c) => a + studentsOf(c.id).length, 0);
  const dow = new Date().getDay();
  const day = AJYAL.DAYS[Math.min(4, dow)];
  const lessons = [];
  myClasses.forEach(c => {
    const g = ensureTimetable(c.id);
    AJYAL.PERIODS.forEach(p => {
      const cell = g[day + '-' + p.n];
      if (cell && cell.teacher === t.name) lessons.push({ c: c, p: p, cell: cell });
    });
  });

  return `<div class="page">
    ${mineT ? '' : `<div class="card">
      <h2>حساب المدرس</h2>
      <label class="f">المدرس
        <select class="f" id="tid">${state.teachers.map(x => `<option value="${x.id}" ${x.id === tid ? 'selected' : ''}>${esc(x.name)} — ${esc(x.subject)}</option>`).join('')}</select>
      </label>
    </div>`}
    <section class="hero hero-gate">
      <div class="hero-top">
        <div class="hero-logo"><img src="${logoUrl()}" alt=""></div>
        <div>
          <h1>${esc(t.name || '')}</h1>
          <p>${esc(t.subject || '')} · ${esc(stg.name)} · ${esc(t.room || '')}</p>
          ${whoChip('teacher')}
        </div>
      </div>
      <div class="kpi">
        <div class="k"><b>${myClasses.length}</b><span>فصل</span></div>
        <div class="k"><b>${myKids}</b><span>طالب</span></div>
        <div class="k"><b>${lessons.length}</b><span>حصة النهاردة</span></div>
      </div>
    </section>

    <div class="card">
      <h3>حصصي النهاردة — ${day}</h3>
      ${lessons.length ? lessons.map(l => `<div class="row">
        <span class="chip gold" style="min-width:86px;justify-content:center">${l.p.from} – ${l.p.to}</span>
        <span class="grow"><b>${esc(l.c.name)}</b><small>${esc(l.cell.subject)} · ${esc(l.c.room || '')}</small></span>
        <button class="chip" data-ttcls="${l.c.id}">الجدول</button>
      </div>`).join('') : '<div class="empty"><span class="big">☕</span>مفيش حصص ليك النهاردة</div>'}
      <div class="pill-row" style="margin-top:12px">
        <button class="btn sm" data-go="notices" data-p='{"mode":"teacher","tid":"${tid}"}'>صندوق الإشعارات${unread ? ' · ' + unread + ' جديد' : ''}</button>
        <button class="btn sm ghost" data-go="attendance" data-p='{"stage":"${stg.id}"}'>تسجيل الحضور</button>
        <button class="btn sm ghost" data-go="grades" data-p='{"stage":"${stg.id}"}'>إدخال درجات</button>
      </div>
    </div>

    <div class="card">
      <h3>فصولي (${myClasses.length})</h3>
      ${myClasses.map(c => `<button class="row" data-go="students" data-p='{"cls":"${c.id}"}'>
        <span class="grow"><b>${esc(c.name)}</b><small>${esc(c.room || '')} · ${studentsOf(c.id).length} طالب${c.homeroom === t.name ? ' · فصل مسؤوليتي' : ''}</small></span>
        <span class="chip">${studentsOf(c.id).length}</span>
      </button>`).join('') || '<p class="tiny">لسه مفيش فصول على مرحلته.</p>'}
    </div>

    <div class="card">
      <h3>آخر الإشعارات</h3>
      ${inbox.slice(0, 4).map(n => `<button class="row" data-thread="${n.id}" data-as="${tid}">
        <span class="grow"><b>${esc(n.title)}</b><small>${when(n.ts)}</small></span>
        <span class="chip ${n.replies.some(r => r.by === tid) ? 'ok' : ''}">${n.replies.some(r => r.by === tid) ? 'رديت' : 'من غير رد'}</span></button>`).join('') || '<p class="tiny">مفيش.</p>'}
    </div>
  </div>`;
}
PAGE_BIND.teacher = (app) => {
  const sel = $('#tid', app); if (sel) sel.onchange = () => go('teacher', { tid: sel.value });
  $$('[data-thread]', app).forEach(b => b.onclick = () => openThread(b.dataset.thread, b.dataset.as));
  $$('[data-ttcls]', app).forEach(b => b.onclick = () => {
    const c = state.classes.find(x => x.id === b.dataset.ttcls);
    if (c) go('timetable', { stage: c.stage, cls: c.id });
  });
};

/* ------------------------- الإعدادات ------------------------- */
function pageSettings() {
  return `<div class="page">
    <div class="card">
      <h2>الإعدادات</h2>
      <div class="row"><span class="grow"><b>الصوت والموسيقى</b><small>دخلة المدرسة وأصوات الأزرار</small></span>
        <button class="btn sm ${state.settings.sound === false ? 'ghost' : ''}" id="snd">${state.settings.sound === false ? 'مقفول' : 'مفتوح'}</button></div>
      <div class="row"><span class="grow"><b>إظهار «خدمات قادمة»</b><small>اقفلها قبل العرض عشان الشاشة تبقى نظيفة</small></span>
        <button class="btn sm ${state.settings.showSoon === false ? 'ghost' : ''}" id="soon">${state.settings.showSoon === false ? 'مخفية' : 'ظاهرة'}</button></div>
      <div class="row"><span class="grow"><b>إعادة البيانات التجريبية</b><small>يرجّع الطلاب والمدرسين والفصول لأصلها</small></span>
        <button class="btn sm danger" id="rst">إعادة</button></div>
      <div class="row"><span class="grow"><b>نسخة الأتوبيس</b><small>التتبع المباشر اللي اعتمدته قبل كده</small></span>
        <a class="btn sm ghost" href="https://sohag-properties.github.io/ajyal-bus-demo/" target="_blank" rel="noopener">افتح</a></div>
    </div>
    <div class="card">
      <h3>عن النسخة</h3>
      <p>نسخة تجريبية (Demo) لتطبيق مدارس أجيال المستقبل الخاصة — البواريك. البيانات كلها تجريبية ومحفوظة على الجهاز نفسه، ومفيش أي بيانات حقيقية على السيرفر.</p>
      <p class="tiny">التطبيق مبني بهيكل جاهز لتعدد المدارس: كل مدرسة ليها شعارها وألوانها وصوتها وبياناتها المستقلة.</p>
    </div>
  </div>`;
}
PAGE_BIND.settings = (app) => {
  const snd = $('#snd', app);
  if (snd) snd.onclick = () => { state.settings.sound = state.settings.sound === false; save(); audio.sfx.ok(); render(); toast(state.settings.sound === false ? 'الصوت اتقفل' : 'الصوت اتفتح'); };
  const soon = $('#soon', app);
  if (soon) soon.onclick = () => { state.settings.showSoon = state.settings.showSoon === false; save(); audio.sfx.tap(); render(); };
  const rst = $('#rst', app);
  if (rst) rst.onclick = () => {
    state = AJYAL.reset(); render(); audio.sfx.ok(); toast('البيانات التجريبية اتعادت');
  };
};

/* ------------------------- التشغيل ------------------------- */
/* ============================================================
   إضافات العرض: ولي الأمر · الأتوبيس الداخلي · الطاقم
   سجل الحضور بالأوقات · الحسابات والصلاحيات
   ============================================================ */

/* ------------------------- بيانات إضافية ------------------------- */
const ROLE_DEFS = [
  { id: 'admin', name: 'مدير', perms: 'all' },
  { id: 'teacher', name: 'مدرس', perms: ['timetable', 'students', 'log', 'grades', 'notices'] },
  { id: 'driver', name: 'سائق', perms: ['bus'] },
  { id: 'parent', name: 'ولي أمر', perms: ['parent'] },
  { id: 'accountant', name: 'محاسب', perms: ['finance', 'students', 'log'] }
];
const SECTION_NAMES = {
  control: 'لوحة التحكم', parent: 'إشعارات ولي الأمر', stages: 'المراحل والفصول', timetable: 'جدول الحصص', teachers: 'المدرسون',
  staff: 'الطاقم والسواقين', students: 'الطلاب', log: 'سجل الحضور', grades: 'الدرجات',
  finance: 'المصروفات', bus: 'الأتوبيس', notices: 'الإشعارات', accounts: 'الحسابات والصلاحيات'
};

function ensureExtras() {
  if (state.ttV !== 3) { state.timetable = {}; state.ttV = 3; }
  /* حسابات الدخول — الإدارة بتعملها من لوحة الحسابات */
  if (!state.accounts || !state.accounts.length || state.accounts[0].pass === undefined) {
    const kidOf = (stage, n) => state.students.filter(s => s.classId.startsWith(stage)).slice(0, n);
    const kg2 = kidOf('kg', 2), pr1 = kidOf('pri', 1), prep1 = kidOf('prep', 1);
    const T = (i) => state.teachers[i] || {};
    state.accounts = [
      { id: 'A1', user: 'manager', pass: '1234', role: 'admin', name: 'أ. محمد علي أبو الحمد', active: true, last: '—' },
      { id: 'A2', user: 'teacher', pass: '1234', role: 'teacher', name: T(0).name || 'أ. محمد الشريف', active: true, teacherId: T(0).id || 'T001', last: '—' },
      { id: 'A3', user: 'teacher2', pass: '1234', role: 'teacher', name: T(1).name || 'أ. سارة النمر', active: true, teacherId: T(1).id || 'T002', last: '—' },
      { id: 'A4', user: 'driver', pass: '1234', role: 'driver', name: 'أ. سيد عبد الحميد', active: true, routeId: 'R1', last: '—' },
      { id: 'A5', user: 'parent', pass: '1234', role: 'parent', name: (kg2[0] ? kg2[0].guardian : 'ولي أمر'), active: true, children: [kg2[0], prep1[0]].filter(Boolean).map(k => k.id), last: '—' },
      { id: 'A6', user: 'parent2', pass: '1234', role: 'parent', name: (kg2[1] ? kg2[1].guardian : 'ولي أمر'), active: true, children: [kg2[1], pr1[0]].filter(Boolean).map(k => k.id), last: '—' },
      { id: 'A7', user: 'accountant', pass: '1234', role: 'accountant', name: 'أ. محمود عبد العال', active: true, last: '—' }
    ];
  }
  state.parentNotices = state.parentNotices || [];
  (state.accounts || []).filter(a => a.role === 'parent').forEach(a => (a.children || []).forEach(cid => {
    if (!state.parentNotices.some(n => n.child === cid)) {
      seedParentNotices(state.students.find(s => s.id === cid)).forEach((n, i) => {
        state.parentNotices.push(Object.assign({}, n, { id: 'P' + cid + i }));
      });
    }
  }));
  state.stageManagers = state.stageManagers || {
    kg: 'أ. منى عبد الرحمن', pri: 'أ. أحمد صابر', prep: 'أ. محمد علي أبو الحمد', sec: 'أ. هدى مصطفى'
  };
  state.activities = state.activities || [
    { id: 'AC1', stage: 'kg', title: 'يوم الألوان', day: 'الأحد', place: 'ساحة الروضة', by: 'أ. منى عبد الرحمن' },
    { id: 'AC2', stage: 'kg', title: 'حكاية ومسرح', day: 'الثلاثاء', place: 'مسرح المدرسة', by: 'أ. سارة النمر' },
    { id: 'AC3', stage: 'pri', title: 'رحلة إلى متحف سوهاج', day: 'الخميس', place: 'متحف سوهاج', by: 'أ. أحمد صابر' },
    { id: 'AC4', stage: 'pri', title: 'مسابقة القراءة', day: 'الاثنين', place: 'المكتبة', by: 'أ. مريم السيد' },
    { id: 'AC5', stage: 'prep', title: 'معرض العلوم', day: 'الأربعاء', place: 'معمل العلوم', by: 'أ. حسن مبارك' },
    { id: 'AC6', stage: 'sec', title: 'يوم المهنة', day: 'الثلاثاء', place: 'قاعة الاجتماعات', by: 'أ. هدى مصطفى' }
  ];
  if (state.drivers && state.routes) return;
  const st0 = state.classes.filter(c => c.stage === 'kg').slice(0, 2).map(c => c.id);
  const kids = state.students.filter(s => st0.includes(s.classId)).slice(0, 12);

  state.drivers = [
    { id: 'D1', name: 'أ. سيد عبد الحميد', phone: '01001234567', bus: 'أتوبيس ١', route: 'خط البواريك الشرقي', license: '١٤٢٥٩٨', shift: 'صباح ومساء', years: 7 },
    { id: 'D2', name: 'أ. رمضان محمود', phone: '01102345678', bus: 'أتوبيس ٢', route: 'خط البواريك الغربي', license: '١٨٧٤٤١', shift: 'صباح ومساء', years: 4 },
    { id: 'D3', name: 'أ. علاء الدين فتحي', phone: '01203456789', bus: 'أتوبيس ٣', route: 'خط الكوثر والمطار', license: '١٩٣٢٧٠', shift: 'صباح فقط', years: 2 }
  ];
  state.supervisors = [
    { id: 'M1', name: 'أ. هالة سعيد', phone: '01009876543', bus: 'أتوبيس ١', role: 'مشرفة أتوبيس' },
    { id: 'M2', name: 'أ. شيماء عبد الله', phone: '01108765432', bus: 'أتوبيس ٢', role: 'مشرفة أتوبيس' },
    { id: 'M3', name: 'أ. محمود رجب', phone: '01207654321', bus: 'أتوبيس ٣', role: 'مشرف أتوبيس' }
  ];
  state.admins = [
    { id: 'A1', name: 'أ. محمد علي أبو الحمد', job: 'مدير المدرسة', phone: '01112303616' },
    { id: 'A2', name: 'أ. منى عبد الرحمن', job: 'وكيلة المرحلة الابتدائية', phone: '01005556677' },
    { id: 'A3', name: 'أ. أحمد صابر', job: 'سكرتارية وشؤون الطلاب', phone: '01104445566' }
  ];
  state.routes = [
    { id: 'R1', name: 'خط البواريك الشرقي', bus: 'أتوبيس ١', driver: 'أ. سيد عبد الحميد', supervisor: 'أ. هالة سعيد', stops: ['شارع الجمهورية', 'ميدان البنوك', 'شارع النخيل', 'بوابة المدرسة'], students: kids.slice(0, 5).map(k => k.id), status: 'running', pos: 2 },
    { id: 'R2', name: 'خط البواريك الغربي', bus: 'أتوبيس ٢', driver: 'أ. رمضان محمود', supervisor: 'أ. شيماء عبد الله', stops: ['الكوثر', 'مساكن الأمل', 'شارع المستشفى', 'بوابة المدرسة'], students: kids.slice(5, 9).map(k => k.id), status: 'idle', pos: 0 },
    { id: 'R3', name: 'خط الكوثر والمطار', bus: 'أتوبيس ٣', driver: 'أ. علاء الدين فتحي', supervisor: 'أ. محمود رجب', stops: ['شريط المطار', 'مجاورة ٢٦', 'مول الجامعة', 'بوابة المدرسة'], students: kids.slice(9, 12).map(k => k.id), status: 'idle', pos: 0 }
  ];
  state.attendanceLog = state.attendanceLog || {};
  const today = new Date().toISOString().slice(0, 10);
  kids.slice(0, 6).forEach((k, i) => {
    state.attendanceLog[today] = state.attendanceLog[today] || {};
    state.attendanceLog[today][k.id] = { in: ['07:48', '07:52', '08:03', '07:44', '08:12', '07:57'][i], out: i < 3 ? '14:05' : null };
  });
  state.parentNotices = state.parentNotices || seedParentNotices(kids[0]);
  state.settings.showSoon = state.settings.showSoon !== false;
  state.demoRole = state.demoRole || 'admin';
  save();
}

function seedParentNotices(kid) {
  if (!kid) return [];
  const now = Date.now();
  const c = (state.classes.find(x => x.id === kid.classId) || {}).name || '';
  return [
    { id: 'P1', child: kid.id, kind: 'bus_board', title: 'ركب الأتوبيس', body: `${kid.name} ركب أتوبيس المدرسة — ${c}`, ts: now - 1000 * 60 * 62, read: false, action: 'تتبع الأتوبيس' },
    { id: 'P2', child: kid.id, kind: 'arrive', title: 'وصل المدرسة', body: `${kid.name} وصل المدرسة الساعة ٧:٥٢ صباحًا`, ts: now - 1000 * 60 * 55, read: false, action: 'عرض السجل' },
    { id: 'P3', child: kid.id, kind: 'grade', title: 'درجة جديدة', body: `درجة ${kid.name} في الرياضيات: ٢٨ من ٣٠`, ts: now - 1000 * 60 * 60 * 20, read: true, action: 'عرض الدرجات' },
    { id: 'P4', child: kid.id, kind: 'notice', title: 'إشعار من الإدارة', body: 'رحلة علمية يوم الخميس ١٠ ديسمبر — برجاء تسليم موافقة ولي الأمر.', ts: now - 1000 * 60 * 60 * 26, read: true, action: 'تفاصيل' }
  ];
}

function nowTime() {
  const d = new Date();
  const ar = (n) => String(n).replace(/\d/g, x => '٠١٢٣٤٥٦٧٨٩'[x]);
  return ar(d.getHours()) + ':' + ar(String(d.getMinutes()).padStart(2, '0'));
}

/* ------------------------- كارت الإشعار ------------------------- */
const NOTICE_STYLE = {
  arrive: { ic: '✓', cls: 'ok', label: 'حضور' },
  late: { ic: '⏰', cls: 'warn', label: 'تأخير' },
  absent: { ic: '✕', cls: 'bad', label: 'غياب' },
  leave: { ic: '↩', cls: 'info', label: 'انصراف' },
  bus_board: { ic: '🚌', cls: 'gold', label: 'الأتوبيس' },
  bus_drop: { ic: '🏠', cls: 'gold', label: 'الأتوبيس' },
  grade: { ic: '★', cls: 'info', label: 'درجات' },
  fee: { ic: '₤', cls: 'warn', label: 'مصروفات' },
  notice: { ic: '✉', cls: 'gold', label: 'إدارة' }
};

function pushCard(n, opts) {
  const s = state.students.find(x => x.id === n.child) || {};
  const cls = (state.classes.find(c => c.id === s.classId) || {}).name || '';
  const st = NOTICE_STYLE[n.kind] || NOTICE_STYLE.notice;
  const o = opts || {};
  return `<div class="push ${o.cls || ''}">
    <div class="push-head">
      <img src="${logoUrl()}" alt="">
      <div class="push-who"><b>${esc(brand().short)}</b><small>${esc(s.name || '')} · ${esc(cls)}</small></div>
      <span class="push-when">${o.now ? 'الآن' : when(n.ts)}</span>
    </div>
    <div class="push-body">
      <span class="push-ic ${st.cls}">${st.ic}</span>
      <div class="push-txt"><b>${esc(n.title)}</b><p>${esc(n.body)}</p></div>
    </div>
    <div class="push-foot">
      <button class="btn sm" data-pact="${n.id}">${esc(n.action || 'عرض التفاصيل')}</button>
      <button class="btn sm ghost" data-pcall="${n.id}">اتصل بالمشرف</button>
    </div>
  </div>`;
}

/* ------------------------- ولي الأمر ------------------------- */
function pageParent() {
  const kids = parentKids();
  const kidId = route.p.kid || (kids[0] && kids[0].id);
  const kid = state.students.find(s => s.id === kidId) || kids[0];
  const cls = (state.classes.find(c => c.id === (kid || {}).classId) || {}).name || '';
  const list = state.parentNotices.filter(n => !kid || n.child === kid.id || n.child === '*').sort((a, b) => b.ts - a.ts);
  const unread = list.filter(n => !n.read).length;
  const today = new Date().toISOString().slice(0, 10);
  const log = (state.attendanceLog[today] || {})[kid ? kid.id : ''] || {};

  return `<div class="page">
    ${roleOf() === 'admin' ? `<div class="card">
      <h3>إشعار لأولياء الأمور</h3>
      <p>ابعت إشعار لكل أولياء الأمور أو لمرحلة أو لفصل — بيظهر في صندوقهم على طول، وكارت زي إشعار الموبايل.</p>
      <button class="btn block" id="pSend">+ إشعار جديد لأولياء الأمور</button>
    </div>` : ''}
    <div class="card"><div class="row" style="border:0"><span class="grow"><b>نبذة عن المدرسة</b><small>تعريف المدرسة · حسابات التواصل · آخر الأخبار</small></span><button class="btn sm ghost" data-go="about">افتح</button></div></div>
    <div class="card">
      <h2>تطبيق ولي الأمر <span class="chip ${unread ? 'bad' : 'ok'}" style="font-size:10px;vertical-align:middle"><i style="display:inline-block;width:6px;height:6px;border-radius:99px;background:${unread ? 'var(--bad)' : 'var(--ok)'};margin-inline-end:4px"></i>${unread ? unread + ' إشعار جديد' : 'مفيش جديد'}</span></h2>
      ${whoChip('parent')}
      <p>ده اللي بيوصل لولي الأمر على موبايله — إشعار في وقته، بكارت واضح فيه اسم ابنه وفصله والحدث، وزرار يوصله للتفاصيل.</p>
      <label class="f">الطالب
        <select class="f" id="pKid">${kids.map(k => `<option value="${k.id}" ${k.id === kidId ? 'selected' : ''}>${esc(k.name)} — ${esc((state.classes.find(c => c.id === k.classId) || {}).name || '')}</option>`).join('')}</select>
      </label>
    </div>

    <div class="card">
      <h3>إشعار بيوصل دلوقتي</h3>
      <div class="phone">
        <div class="phone-top"><span>٩:٤١</span><span>أجيال المستقبل</span><span>▮▮</span></div>
        ${pushCard(list[0] || { id: 'x', child: kidId, kind: 'notice', title: 'مرحبًا بيك', body: 'مفيش إشعارات لسه', action: 'عرض' }, { now: true })}
        <div class="phone-hint">شكل الإشعار على شاشة الموبايل</div>
      </div>
      <div class="pill-row" style="margin-top:12px">
        <button class="btn sm" id="fireArrive">جرّب إشعار حضور</button>
        <button class="btn sm ghost" id="fireBus">جرّب إشعار أتوبيس</button>
        <button class="btn sm ghost" id="fireGrade">جرّب إشعار درجة</button>
      </div>
    </div>

    <div class="card">
      <h3>صندوق ولي الأمر ${unread ? `<span class="chip bad">${unread} جديد</span>` : ''}</h3>
      <div class="row" style="border:0;padding:4px 0">
        <span class="avatar">${esc((kid ? kid.name : 'ط').charAt(0))}</span>
        <span class="grow"><b>${esc(kid ? kid.name : '')}</b><small>${esc(cls)} · كود ${esc(kid ? kid.code : '')}</small></span>
        <span class="chip ${log.out ? 'info' : log.in ? 'ok' : ''}">${log.out ? 'خرج ' + log.out : log.in ? 'في المدرسة' : 'لسه مجاش'}</span>
      </div>
      ${list.slice(0, 30).map(n => {
        const st = NOTICE_STYLE[n.kind] || NOTICE_STYLE.notice;
        return `<button class="inbox-item ${n.read ? '' : 'unread'}" data-popen="${n.id}">
          <span class="push-ic ${st.cls}">${st.ic}</span>
          <span class="grow"><b>${esc(n.title)}</b><small>${esc(n.body)}</small></span>
          <span class="inbox-side"><span>${when(n.ts)}</span>${n.read ? '' : '<i class="dot"></i>'}</span>
        </button>`;
      }).join('') || '<div class="empty"><span class="big">🔔</span>مفيش إشعارات لسه</div>'}
      ${list.length > 30 ? `<p class="tiny" style="margin-top:8px">بيظهر آخر ٣٠ إشعار من ${list.length}.</p>` : ''}
    </div>

    <div class="card">
      <h3>ملخص يوم ${esc(kid ? kid.name.split(' ')[0] : '')}</h3>
      <div class="kpi">
        <div class="k"><b>${log.in || '—'}</b><span>وقت الحضور</span></div>
        <div class="k"><b>${log.out || '—'}</b><span>وقت الانصراف</span></div>
        <div class="k"><b>${list.length}</b><span>إشعار اليوم</span></div>
      </div>
      <p class="tiny" style="margin-top:10px">الإشعارات بتوصل تلقائي: أول ما الطالب يركب الأتوبيس، يوصل المدرسة، تتحط درجة، أو تطلع ملاحظة من الإدارة.</p>
    </div>
  </div>`;
}
PAGE_BIND.parent = (app) => {
  const sel = $('#pKid', app); if (sel) sel.onchange = () => go('parent', { kid: sel.value });
  const ps = $('#pSend', app); if (ps) ps.onclick = () => { audio.sfx.tap(); openParentComposer(); };
  const fire = (kind) => {
    const kids = parentKids();
    const kid = state.students.find(s => s.id === (route.p.kid || (kids[0] && kids[0].id)));
    if (!kid) return;
    const t = nowTime();
    const map = {
      arrive: { kind: 'arrive', title: 'وصل المدرسة', body: `${kid.name} وصل المدرسة الساعة ${t}`, action: 'عرض السجل' },
      bus: { kind: 'bus_board', title: 'ركب الأتوبيس', body: `${kid.name} ركب أتوبيس المدرسة الساعة ${t}`, action: 'تتبع الأتوبيس' },
      grade: { kind: 'grade', title: 'درجة جديدة', body: `درجة ${kid.name} في العلوم: ٢٩ من ٣٠`, action: 'عرض الدرجات' }
    };
    const n = Object.assign({ id: 'P' + Date.now(), child: kid.id, ts: Date.now(), read: false }, map[kind]);
    state.parentNotices.unshift(n); save();
    audio.sfx.send();
    showPush(n);
    render();
  };
  $('#fireArrive', app).onclick = () => fire('arrive');
  $('#fireBus', app).onclick = () => fire('bus');
  $('#fireGrade', app).onclick = () => fire('grade');
  $$('[data-popen]', app).forEach(b => b.onclick = () => {
    const n = state.parentNotices.find(x => x.id === b.dataset.popen);
    if (n) { n.read = true; save(); }
    showPush(n, true);
  });
  $$('[data-pcall]', app).forEach(b => b.onclick = () => toast('هيتصل بمشرفة الأتوبيس أ. هالة سعيد'));
  $$('[data-pact]', app).forEach(b => b.onclick = () => toast('هيفتح شاشة التفاصيل'));
};

let pushTimer = null;
function showPush(n, big) {
  if (!n) return;
  const el = document.createElement('div');
  el.className = 'push-overlay';
  el.innerHTML = pushCard(n, { now: true, cls: 'floating' });
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('in'));
  setTimeout(() => { el.classList.remove('in'); setTimeout(() => el.remove(), 400); }, big ? 5200 : 4600);
}

/* ------------------------- الأتوبيس ------------------------- */
function pageBus() {
  const mineR = roleOf() === 'driver' ? (session.routeId || '') : '';
  const rid = mineR || route.p.rid || state.routes[0].id;
  const r = state.routes.find(x => x.id === rid) || state.routes[0];
  const kids = r.students.map(id => state.students.find(s => s.id === id)).filter(Boolean);
  const today = new Date().toISOString().slice(0, 10);
  const rides = state.rides || (state.rides = {});
  const key = (sid) => today + ':' + sid;

  return `<div class="page">
    <div class="card">
      <h2>الأتوبيس — جوه التطبيق</h2>
      <p>مش تطبيق تاني: الخطوط والأتوبيسات والمشرفين وحالة كل طالب في نفس التطبيق.</p>
      <div class="kpi">
        <div class="k"><b>${state.routes.length}</b><span>خط</span></div>
        <div class="k"><b>${state.routes.reduce((a, x) => a + x.students.length, 0)}</b><span>طالب</span></div>
        <div class="k"><b>${state.routes.filter(x => x.status === 'running').length}</b><span>شغال الآن</span></div>
      </div>
    </div>

    ${mineR ? '' : `<div class="tabs">
      ${state.routes.map(x => `<button class="tab ${x.id === rid ? 'on' : ''}" data-route="${x.id}">${esc(x.name)}</button>`).join('')}
    </div>`}

    <div class="card">
      <div class="row" style="border:0;padding:0 0 6px">
        <span class="grow"><b>${esc(r.bus)} · ${esc(r.name)}</b><small>السواق: ${esc(r.driver)} · المشرفة: ${esc(r.supervisor)}</small></span>
        <span class="chip ${r.status === 'running' ? 'ok' : ''}">${r.status === 'running' ? 'في الطريق' : 'واقف'}</span>
      </div>
      <div class="busmap">
        <svg viewBox="0 0 320 170" preserveAspectRatio="none">
          <defs><linearGradient id="bgmap" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#12213f"/><stop offset="1" stop-color="#0a1428"/></linearGradient></defs>
          <rect width="320" height="170" fill="url(#bgmap)"/>
          <path d="M18 140 L70 118 L120 126 L170 84 L222 72 L286 30" fill="none" stroke="#2c4370" stroke-width="10" stroke-linecap="round"/>
          <path d="M18 140 L70 118 L120 126 L170 84 L222 72 L286 30" fill="none" stroke="#d9b44a" stroke-width="2.5" stroke-dasharray="6 7" opacity=".8"/>
          <circle cx="286" cy="30" r="9" fill="#4cd6a0" opacity=".18"/><circle cx="286" cy="30" r="4.5" fill="#4cd6a0"/>
          <text x="276" y="20" fill="#9fe9cd" font-size="9" text-anchor="end">المدرسة</text>
          ${[[18, 140], [70, 118], [120, 126], [170, 84], [222, 72]].map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.4" fill="#7f8db0"/>`).join('')}
          <g>
            <circle r="8" fill="#f0a94c" opacity=".25"><animateMotion dur="16s" repeatCount="indefinite" path="M18 140 L70 118 L120 126 L170 84 L222 72 L286 30"/></circle>
            <circle r="4.6" fill="#f0a94c"><animateMotion dur="16s" repeatCount="indefinite" path="M18 140 L70 118 L120 126 L170 84 L222 72 L286 30"/></circle>
          </g>
        </svg>
        <span class="busmap-live"><i></i> مباشر</span>
      </div>
      <div class="pill-row" style="margin-top:10px">
        ${r.stops.map((s, i) => `<span class="chip ${i === 0 ? 'gold' : ''}">${i + 1}. ${esc(s)}</span>`).join('')}
      </div>
    </div>

    <div class="card">
      <h3>الطلاب على الخط (${kids.length})</h3>
      ${kids.map(k => {
        const st = rides[key(k.id)] || {};
        return `<div class="row">
          <span class="avatar ${k.gender === 'بنت' ? 'b' : ''}">${esc(k.name.charAt(0))}</span>
          <span class="grow"><b>${esc(k.name)}</b><small>${esc((state.classes.find(c => c.id === k.classId) || {}).name || '')}${st.board ? ' · ركب ' + st.board : ''}${st.drop ? ' · نزل ' + st.drop : ''}</small></span>
          <button class="chip ${st.board ? 'ok' : ''}" data-ride="${k.id}:board">ركب</button>
          <button class="chip ${st.drop ? 'info' : ''}" data-ride="${k.id}:drop">نزل</button>
        </div>`;
      }).join('')}
      <p class="tiny" style="margin-top:10px">كل ضغطة بتسجّل الوقت وتبعت إشعار فوري لولي الأمر.</p>
    </div>

    <div class="card">
      <h3>الطاقم على الخط</h3>
      <div class="row"><span class="avatar">س</span><span class="grow"><b>${esc(r.driver)}</b><small>سائق · ${esc(r.bus)}</small></span><span class="chip">${esc((state.drivers.find(d => d.name === r.driver) || {}).phone || '')}</span></div>
      <div class="row"><span class="avatar b">م</span><span class="grow"><b>${esc(r.supervisor)}</b><small>مشرفة الأتوبيس · مسؤولة الركوب والنزول</small></span><span class="chip">${esc((state.supervisors.find(m => m.name === r.supervisor) || {}).phone || '')}</span></div>
    </div>
  </div>`;
}
PAGE_BIND.bus = (app) => {
  $$('[data-route]', app).forEach(b => b.onclick = () => { audio.sfx.tap(); go('bus', { rid: b.dataset.route }); });
  $$('[data-ride]', app).forEach(b => b.onclick = () => {
    const [sid, kind] = b.dataset.ride.split(':');
    const kid = state.students.find(s => s.id === sid); if (!kid) return;
    const today = new Date().toISOString().slice(0, 10);
    state.rides = state.rides || {};
    const k = today + ':' + sid;
    state.rides[k] = state.rides[k] || {};
    const t = nowTime();
    if (kind === 'board') state.rides[k].board = t; else state.rides[k].drop = t;
    state.parentNotices.unshift({
      id: 'P' + Date.now(), child: sid, ts: Date.now(), read: false,
      kind: kind === 'board' ? 'bus_board' : 'bus_drop',
      title: kind === 'board' ? 'ركب الأتوبيس' : 'نزل من الأتوبيس',
      body: `${kid.name} ${kind === 'board' ? 'ركب' : 'نزل من'} أتوبيس المدرسة الساعة ${t}`,
      action: 'تتبع الأتوبيس'
    });
    save(); audio.sfx.ok(); showPush(state.parentNotices[0]); render();
  });
};

/* ------------------------- السائق ------------------------- */
function busMapSvg() {
  return `<div class="busmap">
    <svg viewBox="0 0 320 170" preserveAspectRatio="none">
      <defs><linearGradient id="bgmap2" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#12213f"/><stop offset="1" stop-color="#0a1428"/></linearGradient></defs>
      <rect width="320" height="170" fill="url(#bgmap2)"/>
      <path d="M18 140 L70 118 L120 126 L170 84 L222 72 L286 30" fill="none" stroke="#2c4370" stroke-width="10" stroke-linecap="round"/>
      <path d="M18 140 L70 118 L120 126 L170 84 L222 72 L286 30" fill="none" stroke="#d9b44a" stroke-width="2.5" stroke-dasharray="6 7" opacity=".8"/>
      <circle cx="286" cy="30" r="9" fill="#4cd6a0" opacity=".18"/><circle cx="286" cy="30" r="4.5" fill="#4cd6a0"/>
      <text x="276" y="20" fill="#9fe9cd" font-size="9" text-anchor="end">المدرسة</text>
      ${[[18, 140], [70, 118], [120, 126], [170, 84], [222, 72]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.4" fill="#7f8db0"/>`).join('')}
      <g>
        <circle r="8" fill="#f0a94c" opacity=".25"><animateMotion dur="16s" repeatCount="indefinite" path="M18 140 L70 118 L120 126 L170 84 L222 72 L286 30"/></circle>
        <circle r="4.6" fill="#f0a94c"><animateMotion dur="16s" repeatCount="indefinite" path="M18 140 L70 118 L120 126 L170 84 L222 72 L286 30"/></circle>
      </g>
    </svg>
    <span class="busmap-live"><i></i> مباشر</span>
  </div>`;
}

function pageDriver() {
  const r = state.routes.find(x => x.id === (session.routeId || '')) || state.routes[0];
  const kids = r.students.map(id => state.students.find(s => s.id === id)).filter(Boolean);
  const today = new Date().toISOString().slice(0, 10);
  const rides = state.rides || (state.rides = {});
  const boarded = kids.filter(k => (rides[today + ':' + k.id] || {}).board).length;
  const dropped = kids.filter(k => (rides[today + ':' + k.id] || {}).drop).length;
  const me = state.drivers.find(d => d.name === r.driver) || {};
  const sup = state.supervisors.find(m => m.name === r.supervisor) || {};
  return `<div class="page">
    <section class="hero hero-gate">
      <div class="hero-top">
        <div class="hero-logo"><img src="${logoUrl()}" alt=""></div>
        <div>
          <h1>${esc(me.name || 'السائق')} — ${esc(r.bus)}</h1>
          <p>${esc(r.name)} · ${r.stops.length} محطات · ${kids.length} طالب</p>
          ${whoChip('driver')}
        </div>
      </div>
      <div class="kpi">
        <div class="k"><b>${kids.length}</b><span>طالب على الخط</span></div>
        <div class="k"><b>${boarded}</b><span>ركبوا</span></div>
        <div class="k"><b>${kids.length - dropped}</b><span>لسه معايا</span></div>
      </div>
    </section>
    <div class="card">
      <div class="row" style="border:0;padding:0 0 6px">
        <span class="grow"><b>${esc(r.name)}</b><small>${esc(r.stops.join(' ← '))}</small></span>
        <span class="chip ${r.status === 'running' ? 'ok' : ''}">${r.status === 'running' ? 'في الطريق' : 'واقف'}</span>
      </div>
      ${busMapSvg()}
    </div>
    <div class="card">
      <h3>طلاب خطي (${kids.length})</h3>
      ${kids.map(k => {
        const st = rides[today + ':' + k.id] || {};
        return `<div class="row">
          <span class="avatar ${k.gender === 'بنت' ? 'b' : ''}">${esc(k.name.charAt(0))}</span>
          <span class="grow"><b>${esc(k.name)}</b><small>${esc((state.classes.find(c => c.id === k.classId) || {}).name || '')}${st.board ? ' · ركب ' + st.board : ''}${st.drop ? ' · نزل ' + st.drop : ''}</small></span>
          <button class="chip ${st.board ? 'ok' : ''}" data-ride="${k.id}:board">ركب</button>
          <button class="chip ${st.drop ? 'info' : ''}" data-ride="${k.id}:drop">نزل</button>
        </div>`;
      }).join('') || '<div class="empty"><span class="big">🚌</span>مفيش طلاب على الخط</div>'}
      <p class="tiny" style="margin-top:10px">كل ضغطة بتسجّل الوقت وتبعت إشعار فوري لولي الأمر.</p>
    </div>
    <div class="card">
      <h3>المشرفة على الخط</h3>
      <div class="row"><span class="avatar b">م</span><span class="grow"><b>${esc(sup.name || '—')}</b><small>${esc(sup.role || 'مشرفة أتوبيس')}</small></span><span class="chip">${esc(sup.phone || '')}</span></div>
    </div>
  </div>`;
}
PAGE_BIND.driver = (app) => { if (PAGE_BIND.bus) PAGE_BIND.bus(app); };

/* ------------------------- المحاسب ------------------------- */
function pageAccountant() {
  const all = state.students;
  const total = all.reduce((a, s) => a + s.fee.total, 0);
  const paid = all.reduce((a, s) => a + s.fee.paid, 0);
  const pct = total ? Math.round(paid / total * 100) : 0;
  const dues = all.filter(s => s.fee.paid < s.fee.total)
    .sort((a, b) => (a.fee.paid / a.fee.total) - (b.fee.paid / b.fee.total)).slice(0, 15);
  return `<div class="page">
    <section class="hero hero-gate">
      <div class="hero-top">
        <div class="hero-logo"><img src="${logoUrl()}" alt=""></div>
        <div>
          <h1>${esc(session.name)}</h1>
          <p>محاسب · مصروفات ${all.length} طالب على ${state.stages.length} مراحل</p>
          ${whoChip('accountant')}
        </div>
      </div>
      <div class="kpi">
        <div class="k"><b>${total.toLocaleString('en')}</b><span>إجمالي مطلوب</span></div>
        <div class="k"><b>${paid.toLocaleString('en')}</b><span>محصّل</span></div>
        <div class="k"><b>${(total - paid).toLocaleString('en')}</b><span>متبقي</span></div>
      </div>
      <div class="bar" style="margin-top:12px"><i style="width:${pct}%"></i></div>
    </section>
    <div class="card">
      <h3>التحصيل على المراحل</h3>
      ${state.stages.map(s => {
        const list = all.filter(x => x.classId.startsWith(s.id));
        const t = list.reduce((a, x) => a + x.fee.total, 0);
        const p = list.reduce((a, x) => a + x.fee.paid, 0);
        const pc = t ? Math.round(p / t * 100) : 0;
        return `<button class="row" data-accstage="${s.id}">
          <span class="grow"><b>${s.icon} ${esc(s.name)}</b><small>محصّل ${p.toLocaleString('en')} من ${t.toLocaleString('en')} ج · ${list.length} طالب</small>
            <div class="bar" style="max-width:190px"><i style="width:${pc}%"></i></div></span>
          <span class="chip ${pc >= 75 ? 'ok' : pc >= 40 ? 'warn' : 'bad'}">${pc}%</span>
        </button>`;
      }).join('')}
    </div>
    <div class="card">
      <h3>أول ناس عليهم متبقي</h3>
      ${dues.map(s => {
        const cls = (state.classes.find(c => c.id === s.classId) || {}).name || '';
        return `<div class="row">
          <span class="grow"><b>${esc(s.name)}</b><small>${esc(cls)} · دفع ${s.fee.paid.toLocaleString('en')} من ${s.fee.total.toLocaleString('en')} ج · الاستحقاق ${esc(s.fee.due)}</small></span>
          <button class="chip warn" data-remind="${s.id}">تنبيه</button>
        </div>`;
      }).join('') || '<div class="empty"><span class="big">✅</span>مفيش متأخرات</div>'}
    </div>
    <div class="card">
      <h3>الحسابات التفصيلية</h3>
      <p>الخزينة والقيود والتقارير المالية هنحدد شكلها مع حضرتك بعدين — الشاشة هنا للمصروفات بس زي ما اتفقنا.</p>
    </div>
  </div>`;
}
PAGE_BIND.accountant = (app) => {
  $$('[data-remind]', app).forEach(b => b.onclick = () => {
    const s = state.students.find(x => x.id === b.dataset.remind);
    if (!s || s.fee.paid >= s.fee.total) return toast('الطالب مسدد بالكامل');
    s.fee.noticeAt = Date.now();
    notifyParent(s.id, 'fee', 'تنبيه مصروفات', s.name + ': متبقي ' + (s.fee.total - s.fee.paid).toLocaleString('en') + ' ج من إجمالي ' + s.fee.total.toLocaleString('en') + ' ج', 'عرض المصروفات');
    save(); audio.sfx.send(); render();
    toast('التنبيه اتبعت لولي أمر ' + s.name.split(' ')[0]);
  });
  $$('[data-accstage]', app).forEach(b => b.onclick = () => { audio.sfx.tap(); go('finance', { stage: b.dataset.accstage }); });
};

/* ------------------------- الطاقم ------------------------- */
function pageStaff() {
  const tab = route.p.tab || 'drivers';
  return `<div class="page">
    <div class="tabs">
      <button class="tab ${tab === 'drivers' ? 'on' : ''}" data-stab="drivers">السواقين (${state.drivers.length})</button>
      <button class="tab ${tab === 'supervisors' ? 'on' : ''}" data-stab="supervisors">المشرفين (${state.supervisors.length})</button>
      <button class="tab ${tab === 'admins' ? 'on' : ''}" data-stab="admins">الإداريين (${state.admins.length})</button>
      <button class="tab ${tab === 'teachers' ? 'on' : ''}" data-stab="teachers">المدرسين (${state.teachers.length})</button>
    </div>
    ${tab === 'drivers' ? `<div class="card"><h2>السواقين</h2><p>قايمة داخلية: بيانات السواق والأتوبيس والخط والرخصة.</p>
      ${state.drivers.map(d => `<div class="row">
        <span class="avatar">${esc(d.name.replace('أ. ', '').charAt(0))}</span>
        <span class="grow"><b>${esc(d.name)}</b><small>${esc(d.bus)} · ${esc(d.route)} · رخصة ${esc(d.license)} · ${d.years} سنة خبرة</small></span>
        <span class="chip">${esc(d.phone)}</span>
      </div>`).join('')}
      <button class="btn block ghost" id="addDriver" style="margin-top:12px">+ إضافة سائق</button></div>` : ''}
    ${tab === 'supervisors' ? `<div class="card"><h2>مشرفو الأتوبيس</h2><p>كل أتوبيس معاه مشرف مسؤول عن الركوب والنزول والتواصل مع ولي الأمر.</p>
      ${state.supervisors.map(m => `<div class="row"><span class="avatar b">${esc(m.name.replace('أ. ', '').charAt(0))}</span>
        <span class="grow"><b>${esc(m.name)}</b><small>${esc(m.bus)} · ${esc(m.role)}</small></span><span class="chip">${esc(m.phone)}</span></div>`).join('')}
      </div>` : ''}
    ${tab === 'admins' ? `<div class="card"><h2>الإداريون</h2>
      ${state.admins.map(a => `<div class="row"><span class="avatar">${esc(a.name.replace('أ. ', '').charAt(0))}</span>
        <span class="grow"><b>${esc(a.name)}</b><small>${esc(a.job)}</small></span><span class="chip">${esc(a.phone)}</span></div>`).join('')}
      </div>` : ''}
    ${tab === 'teachers' ? `<div class="card"><h2>المدرسون</h2><p>${state.teachers.length} مدرس على ٤ مراحل — القايمة الكاملة في قسم المدرسين.</p>
      <button class="btn block ghost" data-go="teachers">افتح قايمة المدرسين</button></div>` : ''}
  </div>`;
}
PAGE_BIND.staff = (app) => {
  $$('[data-stab]', app).forEach(b => b.onclick = () => { audio.sfx.tap(); go('staff', { tab: b.dataset.stab }); });
  const add = $('#addDriver', app);
  if (add) add.onclick = () => {
    sheet('إضافة سائق', `
      <label class="f">الاسم<input class="f" id="dn" placeholder="أ. اسم السائق"></label>
      <label class="f">الموبايل<input class="f" id="dp" inputmode="tel"></label>
      <label class="f">الأتوبيس<input class="f" id="db" value="أتوبيس ٤"></label>
      <label class="f">الخط<input class="f" id="dr" placeholder="اسم الخط"></label>
      <button class="btn block" id="sv" style="margin-top:14px">إضافة</button>`, (b) => {
      b.querySelector('#sv').onclick = () => {
        const name = b.querySelector('#dn').value.trim();
        if (!name) { audio.sfx.err(); return toast('اكتب اسم السائق'); }
        state.drivers.push({ id: 'D' + Date.now(), name, phone: b.querySelector('#dp').value.trim(), bus: b.querySelector('#db').value.trim(), route: b.querySelector('#dr').value.trim(), license: '—', shift: 'صباح ومساء', years: 0 });
        save(); closeSheet(); audio.sfx.ok(); render(); toast('السائق اتضاف');
      };
    });
  };
};

/* ------------------------- سجل الحضور بالأوقات ------------------------- */
function pageLog() {
  const st = stageById(route.p.stage || 'kg');
  const cls = classesOf(st.id);
  const cid = route.p.cls && cls.some(c => c.id === route.p.cls) ? route.p.cls : (cls[0] && cls[0].id);
  const date = route.p.date || new Date().toISOString().slice(0, 10);
  const list = studentsOf(cid);
  const dayLog = state.attendanceLog[date] || {};
  const inside = list.filter(s => dayLog[s.id] && dayLog[s.id].in && !dayLog[s.id].out).length;
  const out = list.filter(s => dayLog[s.id] && dayLog[s.id].out).length;

  return `<div class="page">
    <div class="tabs">
      ${state.stages.map(s => `<button class="tab ${s.id === st.id ? 'on' : ''}" data-stage="${s.id}">${s.icon} ${s.name}</button>`).join('')}
    </div>
    <div class="card">
      <h2>سجل الحضور والانصراف</h2>
      <p>وقت الدخول ووقت الخروج لكل طالب — سجل دائم للإدارة وولي الأمر.</p>
      <label class="f">الفصل
        <select class="f" id="lCls">${cls.map(c => `<option value="${c.id}" ${c.id === cid ? 'selected' : ''}>${esc(c.name)} — ${esc(c.room)}</option>`).join('')}</select>
      </label>
      <label class="f">التاريخ<input class="f" type="date" id="lDate" value="${date}"></label>
      <div class="kpi">
        <div class="k"><b style="color:var(--ok)">${inside}</b><span>داخل المدرسة</span></div>
        <div class="k"><b style="color:var(--info)">${out}</b><span>انصرف</span></div>
        <div class="k"><b>${list.length - inside - out}</b><span>لسه مجاش</span></div>
      </div>
    </div>
    <div class="card">
      <h3>تسجيل اليوم</h3>
      ${list.map(s => {
        const d = dayLog[s.id] || {};
        return `<div class="row">
          <span class="avatar ${s.gender === 'بنت' ? 'b' : ''}">${esc(s.name.charAt(0))}</span>
          <span class="grow"><b>${esc(s.name)}</b><small>${d.in ? 'دخل ' + d.in : 'لسه مجاش'}${d.out ? ' · خرج ' + d.out : ''}</small></span>
          <button class="chip ${d.in ? 'ok' : ''}" data-in="${s.id}">دخول</button>
          <button class="chip ${d.out ? 'info' : ''}" data-out="${s.id}">خروج</button>
        </div>`;
      }).join('')}
    </div>
    <div class="card">
      <h3>السجل الدائم — ${date}</h3>
      <div class="tt-wrap">
        <table class="tt" style="min-width:420px">
          <thead><tr><th>الطالب</th><th>دخول</th><th>خروج</th><th>الحالة</th></tr></thead>
          <tbody>
            ${list.filter(s => dayLog[s.id]).map(s => {
              const d = dayLog[s.id];
              return `<tr><td style="text-align:start">${esc(s.name)}</td><td>${d.in || '—'}</td><td>${d.out || '—'}</td>
                <td>${d.out ? '<span class="chip info">انصرف</span>' : '<span class="chip ok">في المدرسة</span>'}</td></tr>`;
            }).join('') || '<tr><td colspan="4" class="tiny">مفيش تسجيل في اليوم ده</td></tr>'}
          </tbody>
        </table>
      </div>
      <p class="tiny" style="margin-top:8px">السجل بيتحفظ لكل يوم، ومش بيتغير بعد كده — وولي الأمر بيشوفه من حسابه.</p>
    </div>
  </div>`;
}
PAGE_BIND.log = (app) => {
  $$('[data-stage]', app).forEach(b => b.onclick = () => { audio.sfx.tap(); go('log', { stage: b.dataset.stage }); });
  const c = $('#lCls', app); if (c) c.onchange = () => go('log', { stage: c.value.split('-')[0], cls: c.value, date: route.p.date });
  const d = $('#lDate', app); if (d) d.onchange = () => go('log', { stage: route.p.stage, cls: route.p.cls, date: d.value });
  const cur = () => {
    const st = stageById(route.p.stage || 'kg');
    const cls = classesOf(st.id);
    return { cid: route.p.cls && cls.some(x => x.id === route.p.cls) ? route.p.cls : (cls[0] && cls[0].id), date: route.p.date || new Date().toISOString().slice(0, 10) };
  };
  const mark = (sid, kind) => {
    const { date } = cur();
    const kid = state.students.find(s => s.id === sid);
    state.attendanceLog[date] = state.attendanceLog[date] || {};
    state.attendanceLog[date][sid] = state.attendanceLog[date][sid] || {};
    const t = nowTime();
    state.attendanceLog[date][sid][kind] = t;
    state.parentNotices.unshift({
      id: 'P' + Date.now(), child: sid, ts: Date.now(), read: false,
      kind: kind === 'in' ? 'arrive' : 'leave',
      title: kind === 'in' ? 'وصل المدرسة' : 'انصرف من المدرسة',
      body: `${kid.name} ${kind === 'in' ? 'وصل المدرسة' : 'خرج من المدرسة'} الساعة ${t}`,
      action: 'عرض السجل'
    });
    save(); audio.sfx.ok(); showPush(state.parentNotices[0]); render();
  };
  $$('[data-in]', app).forEach(b => b.onclick = () => mark(b.dataset.in, 'in'));
  $$('[data-out]', app).forEach(b => b.onclick = () => mark(b.dataset.out, 'out'));
};

/* ------------------------- الحسابات والصلاحيات ------------------------- */
function accExtra(a) {
  if (a.role === 'teacher') { const t = teacherById(a.teacherId) || {}; return (t.subject || '') + (t.stage ? ' · ' + (stageById(t.stage) || {}).name : ''); }
  if (a.role === 'driver') { const r = state.routes.find(x => x.id === a.routeId) || {}; return r.name || ''; }
  if (a.role === 'parent') return (a.children || []).map(id => (state.students.find(s => s.id === id) || {}).name).filter(Boolean).join(' · ');
  return '';
}

function pageAccounts() {
  const accs = state.accounts || [];
  const on = accs.filter(a => a.active !== false).length;
  return `<div class="page">
    <div class="card">
      <h2>حسابات الدخول والصلاحيات</h2>
      <p>إنت اللي بتعمل الكود والباسورد لكل واحد، وتحدد صلاحيته. اللي بيدخل بيفتح على اللي يخصه بس — من غير ما يشوف حاجة عن غيره.</p>
      <div class="kpi">
        <div class="k"><b>${accs.length}</b><span>حساب</span></div>
        <div class="k"><b>${on}</b><span>شغال</span></div>
        <div class="k"><b>${accs.length - on}</b><span>موقوف</span></div>
      </div>
      <button class="btn block" id="accAdd" style="margin-top:12px">+ حساب جديد</button>
    </div>

    <div class="card">
      <h3>الحسابات</h3>
      ${accs.map(a => {
        const ex = accExtra(a);
        return `<div class="acc-item">
          <div class="row" style="border:0;padding:8px 0 4px">
            <span class="avatar">${esc((a.name || '').replace('أ. ', '').charAt(0))}</span>
            <span class="grow"><b>${esc(a.name || '')}</b><small dir="auto">@${esc(a.user)} · ${ROLE_LABEL[a.role] || ''}${ex ? ' · ' + esc(ex) : ''}</small></span>
            <span class="chip ${a.active === false ? 'bad' : 'ok'}">${a.active === false ? 'موقوف' : 'شغال'}</span>
          </div>
          <div class="pill-row" style="margin:0 0 4px">
            <button class="btn sm ghost" data-acc-toggle="${a.id}">${a.active === false ? 'تشغيل' : 'إيقاف'}</button>
            <button class="btn sm ghost" data-acc-pass="${a.id}">تغيير الباسورد</button>
            <button class="btn sm ghost" data-acc-del="${a.id}">حذف</button>
          </div>
        </div>`;
      }).join('')}
    </div>

    <div class="card">
      <h3>كل دور بيشوف إيه</h3>
      ${ROLE_DEFS.map(r => `<div class="row">
        <span class="avatar">${r.name.charAt(0)}</span>
        <span class="grow"><b>${r.name}</b><small>${r.perms === 'all' ? 'كل الشاشات' : r.perms.map(x => SECTION_NAMES[x] || x).join(' · ')}</small></span>
      </div>`).join('')}
      <p class="tiny" style="margin-top:10px">اللي بيدخل بيفتح على الشاشات دي بس، ومش بيشوف ولا يعرف حاجة عن أي دور تاني.</p>
    </div>
      </div>
    </div>
  </div>`;
}

function addAccountSheet() {
  sheet('حساب جديد', `
    <label class="f">الاسم بالكامل<input class="f" id="anm" placeholder="مثال: أ. محمد الشريف"></label>
    <label class="f">اسم المستخدم (الكود)<input class="f" id="aus" dir="ltr" autocapitalize="none" spellcheck="false" placeholder="m.shareef"></label>
    <label class="f">كلمة المرور<input class="f" id="aps" dir="ltr" placeholder="1234"></label>
    <label class="f">الصلاحية<select class="f" id="arl">${ROLE_DEFS.map(r => `<option value="${r.id}">${r.name}</option>`).join('')}</select></label>
    <div id="aextra"></div>
    <button class="btn block" id="asv" style="margin-top:14px">إضافة الحساب</button>
  `, (b) => {
    const rl = b.querySelector('#arl'), ex = b.querySelector('#aextra');
    const paint = () => {
      const r = rl.value;
      if (r === 'teacher') ex.innerHTML = `<label class="f">المدرس<select class="f" id="at">${state.teachers.map(t => `<option value="${t.id}">${esc(t.name)} — ${esc(t.subject)}</option>`).join('')}</select></label>`;
      else if (r === 'driver') ex.innerHTML = `<label class="f">الخط<select class="f" id="ad">${state.routes.map(x => `<option value="${x.id}">${esc(x.name)} — ${esc(x.bus)}</option>`).join('')}</select></label>`;
      else if (r === 'parent') ex.innerHTML = `<label class="f">الطالب<select class="f" id="ak">${state.students.slice(0, 150).map(s => `<option value="${s.id}">${esc(s.name)} — ${esc((state.classes.find(c => c.id === s.classId) || {}).name || '')}</option>`).join('')}</select></label><p class="tiny">لو ليه أكتر من ابن، اعمل حساب تاني بنفس الطريقة.</p>`;
      else ex.innerHTML = '';
    };
    rl.onchange = paint; paint();
    b.querySelector('#asv').onclick = () => {
      const nm = b.querySelector('#anm').value.trim();
      const us = b.querySelector('#aus').value.trim();
      const ps = b.querySelector('#aps').value.trim();
      if (!nm || !us || !ps) { audio.sfx.err(); return toast('اكمل الاسم والكود والباسورد'); }
      if ((state.accounts || []).some(a => String(a.user).toLowerCase() === us.toLowerCase())) { audio.sfx.err(); return toast('الكود ده مستخدم قبل كده'); }
      const acc = { id: 'A' + Date.now().toString(36), user: us, pass: ps, role: rl.value, name: nm, active: true, last: '—' };
      if (rl.value === 'teacher') acc.teacherId = b.querySelector('#at').value;
      if (rl.value === 'driver') acc.routeId = b.querySelector('#ad').value;
      if (rl.value === 'parent') acc.children = [b.querySelector('#ak').value];
      state.accounts.push(acc); save(); closeSheet(); audio.sfx.ok(); render();
      toast('الحساب اتضاف — ' + us);
    };
  });
}

/* ============================================================
   لوحة التحكم — الحسابات · الاسم والشعار · الطلاب · المدرسون
   الطاقم · المراحل: إضافة / تعديل / تجميد / إخفاء / حذف
   ============================================================ */

const findAcc = (id) => (state.accounts || []).find(a => a.id === id);
const isFrozen = (a) => !!(a && (a.frozen || a.active === false));
const clsName = (cid) => (state.classes.find(c => c.id === cid) || {}).name || '';

/* ---------- فورم جاهز لأي إضافة أو تعديل ---------- */
function formSheet(title, fields, onSave, note) {
  const html = fields.map(f => {
    if (f.type === 'select') {
      return `<label class="f">${f.label}<select class="f" id="${f.id}">${f.opts.map(o => `<option value="${esc(o.v)}"${String(o.v) === String(f.value) ? ' selected' : ''}>${esc(o.t)}</option>`).join('')}</select></label>`;
    }
    if (f.type === 'check') {
      return `<label class="f" style="display:flex;align-items:center;gap:9px;flex-direction:row"><input type="checkbox" id="${f.id}"${f.value ? ' checked' : ''} style="width:18px;height:18px;accent-color:#d9b44a"> ${f.label}</label>`;
    }
    return `<label class="f">${f.label}<input class="f" id="${f.id}"${f.dir ? ` dir="${f.dir}"` : ''} value="${esc(f.value == null ? '' : f.value)}"${f.ph ? ` placeholder="${esc(f.ph)}"` : ''}${f.type ? ` type="${f.type}"` : ''}${f.inputmode ? ` inputmode="${f.inputmode}"` : ''}></label>`;
  }).join('') + (note ? `<p class="tiny">${note}</p>` : '') + `<button class="btn block" id="fsv" style="margin-top:14px">حفظ</button>`;
  sheet(title, html, (b) => {
    b.querySelector('#fsv').onclick = () => {
      const vals = {};
      fields.forEach(f => { const el = b.querySelector('#' + f.id); if (!el) return; vals[f.id] = f.type === 'check' ? el.checked : el.value.trim(); });
      onSave(vals, b);
    };
  });
}

/* ============================ الحسابات ============================ */
function accountsInner() {
  const all = state.accounts || [];
  const showHidden = !!route.p.all;
  const accs = all.filter(a => showHidden || !a.hidden);
  const on = all.filter(a => !isFrozen(a)).length;
  const fr = all.filter(a => isFrozen(a)).length;
  const hid = all.filter(a => a.hidden).length;
  return `<div class="card">
      <h3>حسابات الدخول</h3>
      <p>إنت اللي بتعمل الكود والباسورد لكل واحد، وتحدد صلاحيته. اللي بيدخل بيفتح على اللي يخصه بس.</p>
      <div class="kpi">
        <div class="k"><b>${all.length}</b><span>حساب</span></div>
        <div class="k"><b>${on}</b><span>شغال</span></div>
        <div class="k"><b>${fr}</b><span>مجمّد</span></div>
      </div>
      <div class="pill-row" style="margin-top:10px">
        <button class="btn sm" id="accAdd">+ حساب جديد</button>
        ${hid ? `<button class="btn sm ghost" id="accShowHidden">${showHidden ? 'اخفي المخفي' : 'إظهار المخفي (' + hid + ')'}</button>` : ''}
      </div>
    </div>
    <div class="card">
      <h3>الحسابات</h3>
      ${accs.map(a => {
        const ex = accExtra(a);
        const frozen = isFrozen(a);
        return `<div class="acc-item">
          <div class="row" style="border:0;padding:8px 0 4px">
            <span class="avatar">${esc((a.name || '').replace('أ. ', '').charAt(0))}</span>
            <span class="grow"><b>${esc(a.name || '')}</b><small dir="auto">@${esc(a.user)} · ${ROLE_LABEL[a.role] || ''}${ex ? ' · ' + esc(ex) : ''}</small></span>
            <span class="chip ${frozen ? 'bad' : a.hidden ? '' : 'ok'}">${frozen ? 'مجمّد' : a.hidden ? 'مخفي' : 'شغال'}</span>
          </div>
          <div class="pill-row" style="margin:0 0 6px">
            <button class="btn sm ghost" data-acc-edit="${a.id}">تعديل</button>
            <button class="btn sm ghost" data-acc-freeze="${a.id}">${frozen ? 'فك التجميد' : 'تجميد'}</button>
            <button class="btn sm ghost" data-acc-hide="${a.id}">${a.hidden ? 'إظهار' : 'إخفاء'}</button>
            <button class="btn sm ghost" data-acc-pass="${a.id}">الباسورد</button>
            <button class="btn sm ghost" data-acc-del="${a.id}">حذف</button>
          </div>
        </div>`;
      }).join('') || '<div class="empty"><span class="big">🔑</span>مفيش حسابات ظاهرة</div>'}
    </div>
    <div class="card">
      <h3>كل دور بيشوف إيه</h3>
      ${ROLE_DEFS.map(r => `<div class="row">
        <span class="avatar">${r.name.charAt(0)}</span>
        <span class="grow"><b>${r.name}</b><small>${r.perms === 'all' ? 'كل الشاشات' : r.perms.map(x => SECTION_NAMES[x] || x).join(' · ')}</small></span>
      </div>`).join('')}
      <p class="tiny" style="margin-top:10px">اللي بيدخل بيفتح على الشاشات دي بس، ومش بيشوف ولا يعرف حاجة عن أي دور تاني.</p>
    </div>`;
}

function pageAccounts() {
  return `<div class="page">${accountsInner()}</div>`;
}

function bindAccounts(app) {
  const add = $('#accAdd', app);
  if (add) add.onclick = () => { audio.sfx.tap(); addAccountSheet(); };
  const sh = $('#accShowHidden', app);
  if (sh) sh.onclick = () => { audio.sfx.tap(); go(route.page, Object.assign({}, route.p, { all: !route.p.all })); };
  $$('[data-acc-edit]', app).forEach(b => b.onclick = () => editAccountSheet(findAcc(b.dataset.accEdit)));
  $$('[data-acc-freeze]', app).forEach(b => b.onclick = () => {
    const a = findAcc(b.dataset.accFreeze); if (!a) return;
    if (session && a.id === session.id) return toast('مش تقدر تجمّد حسابك إنت');
    const was = isFrozen(a);
    a.frozen = !was; a.active = was;
    save(); audio.sfx.tap(); render();
    toast(a.frozen ? 'الحساب اتجمّد — مش هيقدر يدخل' : 'الحساب اتفك تجميده');
  });
  $$('[data-acc-hide]', app).forEach(b => b.onclick = () => {
    const a = findAcc(b.dataset.accHide); if (!a) return;
    a.hidden = !a.hidden; save(); audio.sfx.tap(); render();
    toast(a.hidden ? 'الحساب اتخفى من القايمة (لسه شغال)' : 'الحساب ظهر تاني');
  });
  $$('[data-acc-pass]', app).forEach(b => b.onclick = () => {
    const a = findAcc(b.dataset.accPass); if (!a) return;
    sheet('تغيير الباسورد — ' + esc(a.name), `
      <label class="f">الباسورد الجديد<input class="f" id="np" dir="ltr"></label>
      <button class="btn block" id="nsv" style="margin-top:14px">حفظ</button>
    `, (bb) => {
      bb.querySelector('#nsv').onclick = () => {
        const v = bb.querySelector('#np').value.trim();
        if (!v) { audio.sfx.err(); return toast('اكتب الباسورد'); }
        a.pass = v; save(); closeSheet(); audio.sfx.ok(); render(); toast('الباسورد اتغير');
      };
    });
  });
  $$('[data-acc-del]', app).forEach(b => b.onclick = () => {
    const a = findAcc(b.dataset.accDel); if (!a) return;
    if (session && a.id === session.id) return toast('مش تقدر تحذف حسابك إنت');
    if (!confirm('حذف حساب ' + a.name + '؟')) return;
    state.accounts = state.accounts.filter(x => x.id !== a.id);
    save(); render(); toast('الحساب اتحذف');
  });
}

function accLinkFields(role, cur) {
  const c = cur || {};
  if (role === 'teacher') return { id: 'at', label: 'المدرس', type: 'select', value: c.teacherId || (state.teachers[0] || {}).id, opts: state.teachers.map(t => ({ v: t.id, t: t.name + ' — ' + t.subject })) };
  if (role === 'driver') return { id: 'ad', label: 'الخط', type: 'select', value: c.routeId || (state.routes[0] || {}).id, opts: state.routes.map(x => ({ v: x.id, t: x.name + ' — ' + x.bus })) };
  if (role === 'parent') return { id: 'ak', label: 'الطالب', type: 'select', value: (c.children || [])[0] || (state.students[0] || {}).id, opts: state.students.slice(0, 300).map(s => ({ v: s.id, t: s.name + ' — ' + clsName(s.classId) })) };
  return null;
}

function editAccountSheet(a) {
  if (!a) return;
  const roles = ROLE_DEFS.map(r => ({ v: r.id, t: r.name }));
  formSheet('تعديل الحساب — ' + esc(a.name), [
    { id: 'enm', label: 'الاسم بالكامل', value: a.name },
    { id: 'eus', label: 'اسم المستخدم (الكود)', value: a.user, dir: 'ltr' },
    { id: 'eps', label: 'كلمة المرور', value: a.pass, dir: 'ltr' },
    { id: 'erl', label: 'الصلاحية', type: 'select', value: a.role, opts: roles },
    accLinkFields(a.role, a) || { id: 'none', label: 'ملاحظة', value: '', type: 'hidden' }
  ].filter(f => f && f.id !== 'none'), (v) => {
    const nm = v.enm, us = v.eus;
    if (!nm || !us) { audio.sfx.err(); return toast('اكمل الاسم والكود'); }
    if ((state.accounts || []).some(x => x.id !== a.id && String(x.user).toLowerCase() === us.toLowerCase())) { audio.sfx.err(); return toast('الكود ده مستخدم قبل كده'); }
    a.name = nm; a.user = us; a.pass = v.eps || a.pass; a.role = v.erl;
    if (a.role === 'teacher') { a.teacherId = v.at; delete a.routeId; delete a.children; }
    else if (a.role === 'driver') { a.routeId = v.ad; delete a.teacherId; delete a.children; }
    else if (a.role === 'parent') { a.children = [v.ak].filter(Boolean); delete a.teacherId; delete a.routeId; }
    else { delete a.teacherId; delete a.routeId; delete a.children; }
    if (session && session.id === a.id) session = Object.assign({}, a);
    save(); closeSheet(); audio.sfx.ok(); render(); toast('الحساب اتعدّل');
  }, 'لو غيّرت الصلاحية، اختار المدرس أو الخط أو الطالب المناسب في الخانة اللي تحت.');
}

/* ============================ الاسم والشعار ============================ */
function brandInner() {
  const b = brand();
  return `<div class="card">
    <h3>اسم المدرسة والشعار</h3>
    <p>أي تغيير هنا بيظهر على طول في كل شاشات التطبيق: شاشة الدخول، الرئيسية، الإشعارات، وصندوق ولي الأمر.</p>
    <div class="brand-prev">
      <img src="${logoUrl()}" alt="">
      <div class="grow"><b>${esc(b.name)}</b><small>${esc(b.area)} · ${esc(b.year)}</small></div>
    </div>
    <label class="f">اسم المدرسة بالكامل<input class="f" id="bName" value="${esc(b.name)}"></label>
    <label class="f">الاسم المختصر (الهيدر والإشعارات)<input class="f" id="bShort" value="${esc(b.short)}"></label>
    <label class="f">المنطقة<input class="f" id="bArea" value="${esc(b.area)}"></label>
    <label class="f">العام الدراسي<input class="f" id="bYear" value="${esc(b.year)}"></label>
    <label class="f">السطر اللي فوق اسم المدير<input class="f" id="bChair" value="${esc(b.chairman)}"></label>
    <label class="f">اسم المدير<input class="f" id="bMgr" value="${esc(b.manager)}"></label>
    <label class="f">الشعار (لوجو)<input class="f" id="bLogo" type="file" accept="image/*"></label>
    <div class="pill-row" style="margin-top:8px">
      <button class="btn sm" id="bSave">حفظ التغييرات</button>
      <button class="btn sm ghost" id="bLogoDel">رجّع الشعار الأصلي</button>
    </div>
    <p class="tiny">الشعار بيتحفظ على الجهاز نفسه في النسخة التجريبية. في النسخة النهائية بيتحفظ على السيرفر لكل مدرسة لوحدها.</p>
  </div>`;
}

function bindBrand(app) {
  const b = brand();
  const grab = (id) => { const el = $('#' + id, app); return el ? el.value.trim() : ''; };
  const saveBrand = () => {
    const nm = grab('bName'), mgr = grab('bMgr');
    if (!nm) { audio.sfx.err(); return toast('اكتب اسم المدرسة'); }
    b.name = nm;
    b.short = grab('bShort') || nm;
    b.area = grab('bArea');
    b.year = grab('bYear');
    b.chairman = grab('bChair');
    b.manager = mgr;
    if (mgr) {
      if (state.admins && state.admins[0]) state.admins[0].name = mgr;
      const macc = (state.accounts || []).find(a => a.role === 'admin');
      if (macc) macc.name = mgr;
      if (session && session.role === 'admin' && macc && session.id === macc.id) session.name = mgr;
    }
    save(); applyBrand(); render(); audio.sfx.ok(); toast('الاسم والشعار اتحفظوا');
  };
  const sv = $('#bSave', app); if (sv) sv.onclick = saveBrand;
  const del = $('#bLogoDel', app);
  if (del) del.onclick = () => { b.logo = ''; save(); applyBrand(); render(); toast('رجّعنا الشعار الأصلي'); };
  const logo = $('#bLogo', app);
  if (logo) logo.onchange = () => {
    const f = logo.files && logo.files[0];
    if (!f) return;
    if (!/^image\//.test(f.type)) { audio.sfx.err(); return toast('اختار صورة'); }
    const fr = new FileReader();
    fr.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 320;
        const sc = Math.min(1, max / Math.max(img.width || 1, img.height || 1));
        const cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round((img.width || max) * sc));
        cv.height = Math.max(1, Math.round((img.height || max) * sc));
        const cx = cv.getContext('2d');
        cx.drawImage(img, 0, 0, cv.width, cv.height);
        b.logo = cv.toDataURL('image/png');
        try { save(); } catch (e) { audio.sfx.err(); return toast('الصورة كبيرة — جرّب صورة أصغر'); }
        applyBrand(); render(); audio.sfx.ok(); toast('الشعار اتغير');
      };
      img.onerror = () => toast('مش عارف أقرا الصورة دي');
      img.src = fr.result;
    };
    fr.readAsDataURL(f);
  };
}

/* ============================ الطلاب ============================ */
function studentsAdminInner() {
  const q = (route.p.q || '').trim();
  const all = state.students.filter(s => route.p.all || !s.hidden);
  const found = q ? all.filter(s => (s.name + ' ' + s.code + ' ' + (s.guardian || '') + ' ' + clsName(s.classId)).indexOf(q) >= 0) : all;
  const list = found.slice(0, 40);
  const hid = state.students.filter(s => s.hidden).length;
  return `<div class="card">
    <h3>الطلاب <span class="chip">${all.length}</span></h3>
    <div class="pill-row" style="margin-bottom:10px">
      <input class="f" id="stQ" value="${esc(q)}" placeholder="دور بالاسم أو الكود" style="flex:1;margin:0">
      <button class="btn sm" id="stSearch">بحث</button>
      <button class="btn sm ghost" id="stAdd">+ طالب</button>
      ${hid ? `<button class="btn sm ghost" id="stHidden">${route.p.all ? 'اخفي المخفي' : 'المخفي (' + hid + ')'}</button>` : ''}
    </div>
    ${list.map(s => `<div class="acc-item">
      <div class="row" style="border:0;padding:8px 0 2px">
        <span class="avatar ${s.gender === 'بنت' ? 'b' : ''}">${esc(s.name.charAt(0))}</span>
        <span class="grow"><b>${esc(s.name)}</b><small>${esc(clsName(s.classId))} · ${esc(s.code)} · ولي الأمر: ${esc(s.guardian || '—')}</small></span>
        ${s.hidden ? '<span class="chip">مخفي</span>' : ''}
      </div>
      <div class="pill-row" style="margin:0 0 6px">
        <button class="btn sm ghost" data-sedit="${s.id}">تعديل</button>
        <button class="btn sm ghost" data-shide="${s.id}">${s.hidden ? 'إظهار' : 'إخفاء'}</button>
        <button class="btn sm ghost" data-sdel="${s.id}">حذف</button>
      </div>
    </div>`).join('') || '<div class="empty"><span class="big">🔍</span>مفيش نتائج</div>'}
    ${found.length > 40 ? `<p class="tiny">بيظهر أول ٤٠ من ${found.length} — ضيّق البحث.</p>` : ''}
  </div>`;
}

function studentFields(s) {
  return [
    { id: 'sn', label: 'اسم الطالب', value: s ? s.name : '' },
    { id: 'sg', label: 'ولي الأمر', value: s ? s.guardian : '' },
    { id: 'sp', label: 'موبايل ولي الأمر', value: s ? s.phone : '', dir: 'ltr', inputmode: 'tel' },
    { id: 'sc', label: 'الفصل', type: 'select', value: s ? s.classId : (state.classes[0] || {}).id, opts: state.classes.map(c => ({ v: c.id, t: c.name })) },
    { id: 'sx', label: 'النوع', type: 'select', value: s ? s.gender : 'ولد', opts: [{ v: 'ولد', t: 'ولد' }, { v: 'بنت', t: 'بنت' }] }
  ];
}

function bindStudentsAdmin(app) {
  const q = $('#stQ', app);
  const search = () => go('control', Object.assign({}, route.p, { q: q ? q.value.trim() : '' }));
  const sb = $('#stSearch', app); if (sb) sb.onclick = search;
  if (q) q.onkeydown = (e) => { if (e.key === 'Enter') search(); };
  const sh = $('#stHidden', app); if (sh) sh.onclick = () => go('control', Object.assign({}, route.p, { all: !route.p.all }));
  const add = $('#stAdd', app);
  if (add) add.onclick = () => formSheet('طالب جديد', studentFields(null), (v) => {
    if (!v.sn) { audio.sfx.err(); return toast('اكتب اسم الطالب'); }
    const id = 'S' + Date.now().toString(36);
    state.students.push({
      id, name: v.sn, gender: v.sx, classId: v.sc, code: 'AJY-' + String(9000 + state.students.length),
      guardian: v.sg, phone: v.sp, fee: { total: 11000, paid: 0, due: '٢٠٢٦-١٢-١٥' }, grades: {}, attendance: {}
    });
    save(); closeSheet(); audio.sfx.ok(); render(); toast('الطالب اتضاف');
  });
  $$('[data-sedit]', app).forEach(b => b.onclick = () => {
    const s = state.students.find(x => x.id === b.dataset.sedit); if (!s) return;
    formSheet('تعديل — ' + esc(s.name), studentFields(s), (v) => {
      if (!v.sn) { audio.sfx.err(); return toast('اكتب اسم الطالب'); }
      s.name = v.sn; s.guardian = v.sg; s.phone = v.sp; s.classId = v.sc; s.gender = v.sx;
      save(); closeSheet(); audio.sfx.ok(); render(); toast('بيانات الطالب اتعدلت');
    });
  });
  $$('[data-shide]', app).forEach(b => b.onclick = () => {
    const s = state.students.find(x => x.id === b.dataset.shide); if (!s) return;
    s.hidden = !s.hidden; save(); audio.sfx.tap(); render();
    toast(s.hidden ? 'الطالب اتخفى من القوايم' : 'الطالب ظهر تاني');
  });
  $$('[data-sdel]', app).forEach(b => b.onclick = () => {
    const s = state.students.find(x => x.id === b.dataset.sdel); if (!s) return;
    if (!confirm('حذف ' + s.name + ' نهائي؟')) return;
    state.students = state.students.filter(x => x.id !== s.id);
    save(); audio.sfx.err(); render(); toast('الطالب اتحذف');
  });
}

/* ============================ المدرسون ============================ */
function teachersAdminInner() {
  const q = (route.p.q || '').trim();
  const all = state.teachers.filter(t => route.p.all || !t.hidden);
  const found = q ? all.filter(t => (t.name + ' ' + t.subject + ' ' + (t.phone || '')).indexOf(q) >= 0) : all;
  return `<div class="card">
    <h3>المدرسون <span class="chip">${all.length}</span></h3>
    <div class="pill-row" style="margin-bottom:10px">
      <input class="f" id="tq" value="${esc(q)}" placeholder="دور بالاسم أو المادة" style="flex:1;margin:0">
      <button class="btn sm" id="tSearch">بحث</button>
      <button class="btn sm ghost" id="tAdd">+ مدرس</button>
    </div>
    ${found.slice(0, 40).map(t => `<div class="acc-item">
      <div class="row" style="border:0;padding:8px 0 2px">
        <span class="avatar">${esc(t.name.replace('أ. ', '').charAt(0))}</span>
        <span class="grow"><b>${esc(t.name)}</b><small>${esc(t.subject)} · ${esc((stageById(t.stage) || {}).name || '')} · ${esc(t.phone || '')}</small></span>
        ${t.hidden ? '<span class="chip">مخفي</span>' : ''}
      </div>
      <div class="pill-row" style="margin:0 0 6px">
        <button class="btn sm ghost" data-tedit="${t.id}">تعديل</button>
        <button class="btn sm ghost" data-thide="${t.id}">${t.hidden ? 'إظهار' : 'إخفاء'}</button>
        <button class="btn sm ghost" data-tdel="${t.id}">حذف</button>
      </div>
    </div>`).join('') || '<div class="empty"><span class="big">🔍</span>مفيش نتائج</div>'}
  </div>`;
}

function teacherFields(t) {
  return [
    { id: 'tn', label: 'اسم المدرس', value: t ? t.name : '' },
    { id: 'ts', label: 'المادة', value: t ? t.subject : '' },
    { id: 'tg', label: 'المرحلة', type: 'select', value: t ? t.stage : state.stages[0].id, opts: state.stages.map(s => ({ v: s.id, t: s.name })) },
    { id: 'tr', label: 'القاعة', value: t ? t.room : '' },
    { id: 'tp', label: 'الموبايل', value: t ? t.phone : '', dir: 'ltr', inputmode: 'tel' }
  ];
}

function bindTeachersAdmin(app) {
  const q = $('#tq', app);
  const search = () => go('control', Object.assign({}, route.p, { q: q ? q.value.trim() : '' }));
  const sb = $('#tSearch', app); if (sb) sb.onclick = search;
  if (q) q.onkeydown = (e) => { if (e.key === 'Enter') search(); };
  const add = $('#tAdd', app);
  if (add) add.onclick = () => formSheet('مدرس جديد', teacherFields(null), (v) => {
    if (!v.tn) { audio.sfx.err(); return toast('اكتب اسم المدرس'); }
    state.teachers.push({ id: 'T' + Date.now().toString(36), name: v.tn, subject: v.ts, stage: v.tg, room: v.tr, phone: v.tp, classes: [], days: 'الأحد – الخميس' });
    save(); closeSheet(); audio.sfx.ok(); render(); toast('المدرس اتضاف');
  });
  $$('[data-tedit]', app).forEach(b => b.onclick = () => {
    const t = teacherById(b.dataset.tedit); if (!t) return;
    formSheet('تعديل — ' + esc(t.name), teacherFields(t), (v) => {
      t.name = v.tn; t.subject = v.ts; t.stage = v.tg; t.room = v.tr; t.phone = v.tp;
      save(); closeSheet(); audio.sfx.ok(); render(); toast('بيانات المدرس اتعدلت');
    });
  });
  $$('[data-thide]', app).forEach(b => b.onclick = () => {
    const t = teacherById(b.dataset.thide); if (!t) return;
    t.hidden = !t.hidden; save(); audio.sfx.tap(); render();
    toast(t.hidden ? 'المدرس اتخفى' : 'المدرس ظهر تاني');
  });
  $$('[data-tdel]', app).forEach(b => b.onclick = () => {
    const t = teacherById(b.dataset.tdel); if (!t) return;
    if (!confirm('حذف ' + t.name + '؟')) return;
    state.teachers = state.teachers.filter(x => x.id !== t.id);
    save(); audio.sfx.err(); render(); toast('المدرس اتحذف');
  });
}

/* ============================ الطاقم ============================ */
function staffAdminInner() {
  const tab = route.p.st || 'drivers';
  const lists = {
    drivers: { arr: state.drivers, title: 'السواقين', main: (d) => d.name, sub: (d) => d.bus + ' · ' + d.route + ' · رخصة ' + d.license + ' · ' + (d.phone || '') },
    supervisors: { arr: state.supervisors, title: 'مشرفو الأتوبيس', main: (m) => m.name, sub: (m) => m.bus + ' · ' + m.role + ' · ' + (m.phone || '') },
    admins: { arr: state.admins, title: 'الإداريون', main: (a) => a.name, sub: (a) => a.job + ' · ' + (a.phone || '') }
  };
  const cur = lists[tab] || lists.drivers;
  return `<div class="tabs">
      ${[['drivers', 'السواقين'], ['supervisors', 'المشرفين'], ['admins', 'الإداريين']].map(([id, l]) => `<button class="tab ${tab === id ? 'on' : ''}" data-st="${id}">${l} (${lists[id].arr.length})</button>`).join('')}
    </div>
    <div class="card">
      <h3>${cur.title}</h3>
      <button class="btn sm ghost" id="stfAdd" style="margin-bottom:8px">+ إضافة</button>
      ${cur.arr.map(p => `<div class="acc-item">
        <div class="row" style="border:0;padding:8px 0 2px">
          <span class="avatar">${esc(String(cur.main(p) || '').replace('أ. ', '').charAt(0))}</span>
          <span class="grow"><b>${esc(cur.main(p))}</b><small>${esc(cur.sub(p))}</small></span>
          ${p.hidden ? '<span class="chip">مخفي</span>' : ''}
        </div>
        <div class="pill-row" style="margin:0 0 6px">
          <button class="btn sm ghost" data-pedit="${p.id}">تعديل</button>
          <button class="btn sm ghost" data-phide="${p.id}">${p.hidden ? 'إظهار' : 'إخفاء'}</button>
          <button class="btn sm ghost" data-pdel="${p.id}">حذف</button>
        </div>
      </div>`).join('') || '<div class="empty"><span class="big">👤</span>مفيش بيانات</div>'}
    </div>`;
}

function bindStaffAdmin(app) {
  const tab = route.p.st || 'drivers';
  const arrOf = () => tab === 'supervisors' ? state.supervisors : tab === 'admins' ? state.admins : state.drivers;
  $$('[data-st]', app).forEach(b => b.onclick = () => { audio.sfx.tap(); go('control', { tab: 'staff', st: b.dataset.st }); });
  const fieldsFor = (p) => tab === 'drivers'
    ? [{ id: 'pn', label: 'الاسم', value: p ? p.name : '' }, { id: 'pp', label: 'الموبايل', value: p ? p.phone : '', dir: 'ltr', inputmode: 'tel' }, { id: 'pb', label: 'الأتوبيس', value: p ? p.bus : 'أتوبيس ٤' }, { id: 'pr', label: 'الخط', value: p ? p.route : '' }, { id: 'pl', label: 'الرخصة', value: p ? p.license : '' }]
    : tab === 'supervisors'
      ? [{ id: 'pn', label: 'الاسم', value: p ? p.name : '' }, { id: 'pp', label: 'الموبايل', value: p ? p.phone : '', dir: 'ltr', inputmode: 'tel' }, { id: 'pb', label: 'الأتوبيس', value: p ? p.bus : 'أتوبيس ١' }, { id: 'pr', label: 'الدور', value: p ? p.role : 'مشرفة أتوبيس' }]
      : [{ id: 'pn', label: 'الاسم', value: p ? p.name : '' }, { id: 'pp', label: 'الموبايل', value: p ? p.phone : '', dir: 'ltr', inputmode: 'tel' }, { id: 'pr', label: 'الوظيفة', value: p ? p.job : '' }];
  const apply = (p, v) => {
    p.name = v.pn; p.phone = v.pp;
    if (tab === 'drivers') { p.bus = v.pb; p.route = v.pr; p.license = v.pl; p.shift = p.shift || 'صباح ومساء'; p.years = p.years || 0; }
    else if (tab === 'supervisors') { p.bus = v.pb; p.role = v.pr || 'مشرفة أتوبيس'; }
    else { p.job = v.pr; }
  };
  const add = $('#stfAdd', app);
  if (add) add.onclick = () => formSheet('إضافة', fieldsFor(null), (v) => {
    if (!v.pn) { audio.sfx.err(); return toast('اكتب الاسم'); }
    const p = { id: 'P' + Date.now().toString(36) }; apply(p, v);
    arrOf().push(p); save(); closeSheet(); audio.sfx.ok(); render(); toast('اتضاف');
  });
  $$('[data-pedit]', app).forEach(b => b.onclick = () => {
    const p = arrOf().find(x => x.id === b.dataset.pedit); if (!p) return;
    formSheet('تعديل — ' + esc(p.name), fieldsFor(p), (v) => {
      if (!v.pn) { audio.sfx.err(); return toast('اكتب الاسم'); }
      apply(p, v); save(); closeSheet(); audio.sfx.ok(); render(); toast('اتعدّل');
    });
  });
  $$('[data-phide]', app).forEach(b => b.onclick = () => {
    const p = arrOf().find(x => x.id === b.dataset.phide); if (!p) return;
    p.hidden = !p.hidden; save(); audio.sfx.tap(); render();
    toast(p.hidden ? 'اتخفى' : 'ظهر تاني');
  });
  $$('[data-pdel]', app).forEach(b => b.onclick = () => {
    const p = arrOf().find(x => x.id === b.dataset.pdel); if (!p) return;
    if (!confirm('حذف ' + p.name + '؟')) return;
    const arr = arrOf(); const i = arr.indexOf(p); if (i >= 0) arr.splice(i, 1);
    save(); audio.sfx.err(); render(); toast('اتحذف');
  });
}

/* ============================ المراحل ============================ */
function stagesAdminInner() {
  return `<div class="card">
    <h3>المراحل والفصول</h3>
    <p>تقدر تخفي مرحلة كاملة من الشاشة الرئيسية من غير ما تمسح بياناتها، وتغيّر اسمها أو أيقونتها.</p>
    ${state.stages.map(s => {
      const cs = classesOf(s.id);
      const n = cs.reduce((a, c) => a + studentsOf(c.id).length, 0);
      return `<div class="acc-item">
        <div class="row" style="border:0;padding:8px 0 2px">
          <span class="avatar">${s.icon}</span>
          <span class="grow"><b>${esc(s.name)}</b><small>${cs.length} فصل · ${n} طالب</small></span>
          ${s.hidden ? '<span class="chip">مخفية</span>' : ''}
        </div>
        <div class="pill-row" style="margin:0 0 6px">
          <button class="btn sm ghost" data-gedit="${s.id}">تعديل</button>
          <button class="btn sm ghost" data-ghide="${s.id}">${s.hidden ? 'إظهار' : 'إخفاء'}</button>
        </div>
      </div>`;
    }).join('')}
  </div>`;
}

function bindStagesAdmin(app) {
  $$('[data-gedit]', app).forEach(b => b.onclick = () => {
    const s = stageById(b.dataset.gedit);
    formSheet('تعديل المرحلة', [
      { id: 'gn', label: 'اسم المرحلة', value: s.name },
      { id: 'gi', label: 'الأيقونة (إيموجي)', value: s.icon }
    ], (v) => {
      if (!v.gn) { audio.sfx.err(); return toast('اكتب اسم المرحلة'); }
      s.name = v.gn; s.icon = v.gi || s.icon;
      save(); closeSheet(); audio.sfx.ok(); render(); toast('المرحلة اتعدلت');
    });
  });
  $$('[data-ghide]', app).forEach(b => b.onclick = () => {
    const s = stageById(b.dataset.ghide); if (!s) return;
    s.hidden = !s.hidden; save(); audio.sfx.tap(); render();
    toast(s.hidden ? 'المرحلة اتخفت من الرئيسية' : 'المرحلة ظهرت تاني');
  });
}

/* ============================ لوحة التحكم ============================ */
function pageControl() {
  const tab = route.p.tab || 'accounts';
  const T = [['accounts', 'الحسابات'], ['brand', 'الاسم والشعار'], ['about', 'نبذة وتواصل'], ['students', 'الطلاب'], ['teachers', 'المدرسون'], ['staff', 'الطاقم'], ['stages', 'المراحل']];
  let body = '';
  if (tab === 'brand') body = brandInner();
  else if (tab === 'students') body = studentsAdminInner();
  else if (tab === 'teachers') body = teachersAdminInner();
  else if (tab === 'staff') body = staffAdminInner();
  else if (tab === 'stages') body = stagesAdminInner();
  else if (tab === 'about') body = aboutInner();
  else body = accountsInner();
  return `<div class="page">
    <div class="card">
      <h2>لوحة التحكم</h2>
      <p>كل حاجة في التطبيق من مكان واحد: تضيف، تعدّل، تجمّد، تخفي، أو تحذف — من غير ما تلمس الكود.</p>
    </div>
    <div class="tabs">
      ${T.map(([id, l]) => `<button class="tab ${tab === id ? 'on' : ''}" data-ctab="${id}">${l}</button>`).join('')}
    </div>
    ${body}
  </div>`;
}

PAGE_BIND.control = (app) => {
  $$('[data-ctab]', app).forEach(b => b.onclick = () => { audio.sfx.tap(); go('control', { tab: b.dataset.ctab }); });
  const tab = route.p.tab || 'accounts';
  if (tab === 'brand') bindBrand(app);
  else if (tab === 'students') bindStudentsAdmin(app);
  else if (tab === 'teachers') bindTeachersAdmin(app);
  else if (tab === 'staff') bindStaffAdmin(app);
  else if (tab === 'stages') bindStagesAdmin(app);
  else if (tab === 'about') bindAbout(app);
  else bindAccounts(app);
};

/* ============================ إشعارات ولي الأمر ============================ */
function addNotices(items, quiet) {
  if (!items || !items.length) return 0;
  state.parentNotices = state.parentNotices || [];
  const now = Date.now();
  items.forEach((n, i) => {
    state.parentNotices.unshift(Object.assign({
      id: 'P' + (now + i).toString(36) + Math.random().toString(36).slice(2, 4),
      ts: now, read: false, action: 'عرض التفاصيل'
    }, n));
  });
  if (state.parentNotices.length > 2000) state.parentNotices.length = 2000;
  save();
  if (!quiet) showPush(state.parentNotices[0]);
  return items.length;
}

function notifyParent(childId, kind, title, body, action, quiet) {
  if (!childId) return null;
  addNotices([{ child: childId, kind: kind, title: title, body: body, action: action }], quiet);
  return state.parentNotices[0];
}

function openParentComposer() {
  const stages = state.stages.map(s => `<option value="stage:${s.id}">${esc(s.name)} — كل الفصول</option>`).join('');
  const classes = state.classes.map(c => `<option value="class:${c.id}">${esc(c.name)}</option>`).join('');
  sheet('إشعار لأولياء الأمور', `
    <label class="f">يوصل لمين
      <select class="f" id="pt">
        <option value="all">كل أولياء الأمور (${state.students.length} طالب)</option>
        <optgroup label="مرحلة">${stages}</optgroup>
        <optgroup label="فصل">${classes}</optgroup>
      </select>
    </label>
    <label class="f">العنوان<input class="f" id="ptt" placeholder="مثال: رحلة يوم الخميس"></label>
    <label class="f">النص<textarea class="f" id="pbd" placeholder="اكتب الإشعار اللي هيوصل لولي الأمر..."></textarea></label>
    <button class="btn block" id="psv" style="margin-top:14px">إرسال الإشعار</button>
    <p class="tiny">الإشعار بيظهر في صندوق ولي الأمر على طول، وكارت زي إشعار الموبايل.</p>
  `, (b) => {
    b.querySelector('#psv').onclick = () => {
      const to = b.querySelector('#pt').value;
      const title = b.querySelector('#ptt').value.trim();
      const body = b.querySelector('#pbd').value.trim();
      if (!title || !body) { audio.sfx.err(); return toast('اكتب العنوان والنص'); }
      let kids = state.students.filter(s => !s.hidden);
      if (to.indexOf('stage:') === 0) kids = kids.filter(s => s.classId.indexOf(to.slice(6)) === 0);
      else if (to.indexOf('class:') === 0) kids = kids.filter(s => s.classId === to.slice(6));
      if (!kids.length) { audio.sfx.err(); return toast('مفيش طلاب في الاختيار ده'); }
      addNotices(kids.map(s => ({ child: s.id, kind: 'notice', title: title, body: body, action: 'تفاصيل' })), true);
      closeSheet(); audio.sfx.send(); render();
      toast('الإشعار اتبعت لـ ' + kids.length + ' ولي أمر');
    };
  });
}

/* ============================ نبذة عن المدرسة والتواصل ============================ */
const SOCIAL_DEFS = [
  { k: 'facebook', label: 'فيسبوك', ic: 'f' },
  { k: 'instagram', label: 'انستجرام', ic: '◎' },
  { k: 'tiktok', label: 'تيك توك', ic: '♪' },
  { k: 'youtube', label: 'يوتيوب', ic: '▶' },
  { k: 'whatsapp', label: 'واتساب', ic: '✆' },
  { k: 'phone', label: 'اتصال', ic: '☎' },
  { k: 'email', label: 'إيميل', ic: '@' }
];

function aboutData() {
  if (!state.about || typeof state.about !== 'object') state.about = {};
  const a = state.about;
  if (!a.story) a.story = 'مدارس أجيال المستقبل الخاصة — البواريك. رياض أطفال وابتدائي وإعدادي وثانوي على نفس الهوية والمتابعة. النص ده مبدئي، وتقدر تكتب نبذة المدرسة الحقيقية من لوحة التحكم.';
  if (!a.vision) a.vision = 'تعليم قوي وأخلاق أوضح، وكل ولي أمر عارف ابنه فين لحظة بلحظة.';
  if (!a.mission) a.mission = 'فصول صغيرة، مدرس مسؤول عن فصله، ومتابعة يومية توصل لولي الأمر على موبايله.';
  return a;
}

function socialData() {
  if (!state.social || typeof state.social !== 'object') state.social = {};
  const s = state.social;
  ['facebook', 'instagram', 'tiktok', 'youtube', 'whatsapp', 'phone', 'email', 'address', 'map'].forEach(k => { if (s[k] == null) s[k] = ''; });
  if (!s.phone) s.phone = '01112303616';
  return s;
}

function newsList() { state.news = state.news || []; return state.news; }

function socialHref(k, v) {
  if (!v) return '#';
  if (k === 'whatsapp') return /^https?:/i.test(v) ? v : 'https://wa.me/' + String(v).replace(/\D/g, '').replace(/^0/, '20');
  if (k === 'phone') return 'tel:' + String(v).replace(/\s/g, '');
  if (k === 'email') return 'mailto:' + v;
  if (k === 'map') return /^https?:/i.test(v) ? v : 'https://' + v;
  return /^https?:/i.test(v) ? v : 'https://' + v;
}

function pageAbout() {
  const a = aboutData(), s = socialData(), news = newsList();
  const stages = state.stages.filter(x => !x.hidden);
  const socials = SOCIAL_DEFS.filter(d => s[d.k]);
  return `<div class="page">
    <section class="hero hero-gate">
      <div class="hero-top">
        <div class="hero-logo"><img src="${logoUrl()}" alt=""></div>
        <div>
          <h1>${esc(brand().name)}</h1>
          <p>${esc(brand().area)} · العام الدراسي ${esc(brand().year)}</p>
        </div>
      </div>
      <div class="chair-line">
        <span class="chair-t">${esc(brand().chairman)}</span>
        <span class="chair-m">مدير المدرسة: <b>${esc(brand().manager)}</b></span>
      </div>
    </section>

    <div class="card">
      <h3>نبذة عن المدرسة</h3>
      <p>${esc(a.story)}</p>
    </div>

    <div class="card">
      <div class="kpi">
        <div class="k"><b>${state.students.filter(x => !x.hidden).length}</b><span>طالب</span></div>
        <div class="k"><b>${state.classes.length}</b><span>فصل</span></div>
        <div class="k"><b>${state.teachers.filter(t => !t.hidden).length}</b><span>مدرس</span></div>
      </div>
      <div class="pill-row" style="margin-top:10px">${stages.map(x => `<span class="chip gold">${x.icon} ${esc(x.name)}</span>`).join('')}</div>
    </div>

    <div class="card"><h3>رؤيتنا</h3><p>${esc(a.vision)}</p></div>
    <div class="card"><h3>رسالتنا</h3><p>${esc(a.mission)}</p></div>

    ${socials.length ? `<div class="card">
      <h3>تواصل معانا</h3>
      <div class="social-row">
        ${socials.map(d => `<a class="social" href="${esc(socialHref(d.k, s[d.k]))}" target="_blank" rel="noopener"><span class="social-ic">${d.ic}</span><span>${d.label}</span></a>`).join('')}
      </div>
      ${s.address ? `<p class="tiny" style="margin-top:8px">${esc(s.address)}</p>` : ''}
    </div>` : ''}

    <div class="card">
      <h3>آخر الأخبار</h3>
      ${news.length ? news.slice(0, 10).map(n => `<div class="news-item">
        <b>${esc(n.title)}</b>
        <p>${esc(n.body)}</p>
        <small>${esc(n.date || '')}${n.link ? ` · <a href="${esc(n.link)}" target="_blank" rel="noopener">افتح الخبر</a>` : ''}</small>
      </div>`).join('') : '<div class="empty"><span class="big">🔔</span>مفيش أخبار منشورة لسه</div>'}
      ${s.facebook ? `<div class="fb-wrap">
        <iframe src="https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(s.facebook)}&tabs=timeline&width=500&height=520&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false" width="100%" height="520" style="border:0;overflow:hidden;border-radius:14px" scrolling="no" frameborder="0" allowfullscreen="true" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"></iframe>
      </div>
      <a class="btn sm ghost" href="${esc(socialHref('facebook', s.facebook))}" target="_blank" rel="noopener" style="margin-top:8px">افتح صفحة الفيسبوك</a>
      <p class="tiny">بوكس الفيسبوك محتاج نت ومتصفح بيسمح بعرض الصفحة. الأخبار اللي فوق بتتكتب من لوحة التحكم؛ سحبها أوتوماتيك من الصفحة نفسها محتاج صلاحية على الصفحة وسيرفر.</p>`
      : `<p class="tiny">لينك صفحة الفيسبوك بيتضاف من لوحة التحكم، وبعدها بتظهر هنا آخر الأخبار.</p>`}
    </div>
  </div>`;
}

PAGE_BIND.about = () => {};

/* ---------- تحرير النبذة والتواصل من لوحة التحكم ---------- */
function aboutInner() {
  const a = aboutData(), s = socialData(), news = newsList();
  return `<div class="card">
    <h3>نبذة عن المدرسة</h3>
    <label class="f">النص التعريفي<textarea class="f" id="aStory" rows="4">${esc(a.story)}</textarea></label>
    <label class="f">الرؤية<textarea class="f" id="aVision" rows="3">${esc(a.vision)}</textarea></label>
    <label class="f">الرسالة<textarea class="f" id="aMission" rows="3">${esc(a.mission)}</textarea></label>
    <button class="btn block" id="aSave" style="margin-top:12px">حفظ النبذة</button>
  </div>
  <div class="card">
    <h3>حسابات التواصل</h3>
    <p>اللي تكتبه هنا بيظهر في صفحة «نبذة عن المدرسة» جوه التطبيق.</p>
    ${[['facebook', 'لينك صفحة الفيسبوك'], ['instagram', 'لينك انستجرام'], ['tiktok', 'لينك تيك توك'], ['youtube', 'لينك يوتيوب'], ['whatsapp', 'رقم واتساب (أو لينك)'], ['phone', 'تليفون المدرسة'], ['email', 'إيميل'], ['address', 'العنوان']].map(([k, l]) => `<label class="f">${l}<input class="f" id="so-${k}" value="${esc(s[k])}"${k === 'address' ? '' : ' dir="ltr"'}></label>`).join('')}
    <button class="btn block" id="soSave" style="margin-top:12px">حفظ حسابات التواصل</button>
    <p class="tiny">سيب أي خانة فاضية لو الحساب مش موجود — مش هيظهر في الصفحة.</p>
  </div>
  <div class="card">
    <h3>آخر الأخبار</h3>
    <button class="btn sm ghost" id="newsAdd" style="margin-bottom:8px">+ خبر جديد</button>
    ${news.map(n => `<div class="acc-item">
      <div class="row" style="border:0;padding:8px 0 2px"><span class="grow"><b>${esc(n.title)}</b><small>${esc(n.body)}</small></span></div>
      <div class="pill-row" style="margin:0 0 6px">
        <button class="btn sm ghost" data-nedit="${n.id}">تعديل</button>
        <button class="btn sm ghost" data-ndel="${n.id}">حذف</button>
      </div>
    </div>`).join('') || '<div class="empty"><span class="big">🔔</span>مفيش أخبار</div>'}
    <p class="tiny">الأخبار دي بتظهر في صفحة النبذة. سحب أخبار صفحة الفيسبوك أوتوماتيك محتاج صلاحية على الصفحة.</p>
  </div>`;
}

function bindAbout(app) {
  const a = aboutData(), s = socialData();
  const sv = $('#aSave', app);
  if (sv) sv.onclick = () => {
    a.story = $('#aStory', app).value.trim();
    a.vision = $('#aVision', app).value.trim();
    a.mission = $('#aMission', app).value.trim();
    save(); audio.sfx.ok(); render(); toast('النبذة اتحفظت');
  };
  const so = $('#soSave', app);
  if (so) so.onclick = () => {
    ['facebook', 'instagram', 'tiktok', 'youtube', 'whatsapp', 'phone', 'email', 'address'].forEach(k => {
      const el = $('#so-' + k, app);
      if (el) s[k] = el.value.trim();
    });
    save(); audio.sfx.ok(); render(); toast('حسابات التواصل اتحفظت');
  };
  const fields = (n) => [
    { id: 'nt', label: 'عنوان الخبر', value: n ? n.title : '' },
    { id: 'nb', label: 'نص الخبر', value: n ? n.body : '' },
    { id: 'nd', label: 'التاريخ', value: n ? n.date : new Date().toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }) },
    { id: 'nl', label: 'لينك الخبر (اختياري)', value: n ? n.link : '', dir: 'ltr' }
  ];
  const add = $('#newsAdd', app);
  if (add) add.onclick = () => formSheet('خبر جديد', fields(null), (v) => {
    if (!v.nt) { audio.sfx.err(); return toast('اكتب عنوان الخبر'); }
    newsList().unshift({ id: 'NW' + Date.now().toString(36), title: v.nt, body: v.nb, date: v.nd, link: v.nl });
    save(); closeSheet(); audio.sfx.ok(); render(); toast('الخبر اتضاف');
  });
  $$('[data-nedit]', app).forEach(b => b.onclick = () => {
    const n = newsList().find(x => x.id === b.dataset.nedit); if (!n) return;
    formSheet('تعديل الخبر', fields(n), (v) => {
      n.title = v.nt; n.body = v.nb; n.date = v.nd; n.link = v.nl;
      save(); closeSheet(); audio.sfx.ok(); render(); toast('الخبر اتعدل');
    });
  });
  $$('[data-ndel]', app).forEach(b => b.onclick = () => {
    const n = newsList().find(x => x.id === b.dataset.ndel); if (!n) return;
    if (!confirm('حذف الخبر؟')) return;
    state.news = newsList().filter(x => x.id !== n.id);
    save(); audio.sfx.err(); render(); toast('الخبر اتحذف');
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
})();
