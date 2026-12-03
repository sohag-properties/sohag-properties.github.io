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
  home: '<path d="M4 11l8-6 8 6"/><path d="M6 10v9h12v-9"/>'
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
const studentsOf = (classId) => state.students.filter(s => s.classId === classId);
const teacherById = (id) => state.teachers.find(t => t.id === id);
const teachersOf = (stageId) => state.teachers.filter(t => t.stage === stageId);
const unreadFor = (tid) => state.notices.filter(n => (n.to === tid || n.to === 'all') && !(n.readBy || []).includes(tid) && n.from !== tid).length;

/* ------------------------- الهيدر ------------------------- */
function renderHeader() {
  const sub = $('#hdrSub');
  const names = { home: 'لوحة الإدارة', stages: 'المراحل والفصول', timetable: 'جدول الحصص', teachers: 'المدرسون', notices: 'الإشعارات', students: 'الطلاب', attendance: 'الحضور والغياب', grades: 'الدرجات', finance: 'المصروفات', more: 'خدمات قادمة', settings: 'الإعدادات', teacher: 'حساب المدرس' };
  sub.textContent = 'البواريك · ' + (names[route.page] || 'لوحة الإدارة');
  $('#btnBack').style.display = route.page === 'home' ? 'none' : 'grid';
  $('#btnSound').innerHTML = state.settings.sound === false
    ? '<svg viewBox="0 0 24 24"><path d="M4 10v4h3l4 3V7L7 10H4z"/><path d="M17 9l4 6M21 9l-4 6"/></svg>'
    : '<svg viewBox="0 0 24 24"><path d="M4 10v4h3l4 3V7L7 10H4z"/><path d="M16.5 8.5a5 5 0 010 7"/></svg>';
}

/* ------------------------- الصفحة الرئيسية ------------------------- */
function pageHome() {
  const unread = state.notices.filter(n => !(n.readBy || []).includes('admin') && n.replies && n.replies.length && n.from !== 'admin').length;
  const pending = state.notices.filter(n => n.from === 'admin' && !(n.readBy || []).includes('all')).length;
  const totalFees = state.students.reduce((a, s) => a + s.fee.total, 0);
  const paidFees = state.students.reduce((a, s) => a + s.fee.paid, 0);
  const today = new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const tiles = [
    { id: 'stages', t: 'المراحل والفصول', s: `${state.stages.length} مراحل · ${state.classes.length} فصل`, ic: 'layers' },
    { id: 'timetable', t: 'جدول الحصص', s: '٧ حصص يوميًا · الأحد–الخميس', ic: 'calendar' },
    { id: 'teachers', t: 'المدرسون', s: `${state.teachers.length} مدرس · قاعاتهم وفصولهم`, ic: 'users' },
    { id: 'notices', t: 'الإشعارات', s: 'الإدارة ↔ المدرس · إرسال ورد', ic: 'bell', badge: unread + pending },
    { id: 'students', t: 'الطلاب', s: `${state.students.length} طالب وطالبة · أكواد أولياء الأمور`, ic: 'cap' },
    { id: 'attendance', t: 'الحضور والغياب', s: 'تسجيل يومي لكل فصل', ic: 'check' },
    { id: 'grades', t: 'الدرجات', s: 'شهري + امتحان + المتوسط', ic: 'chart' },
    { id: 'finance', t: 'المصروفات', s: `${Math.round(paidFees / 1000)} ألف من ${Math.round(totalFees / 1000)} ألف محصّل`, ic: 'wallet' },
    { id: 'bus', t: 'الأتوبيس', s: 'التتبع المباشر — النسخة المعتمدة', ic: 'bus', href: 'https://sohag-properties.github.io/ajyal-bus-demo/' },
    { id: 'more', t: 'خدمات قادمة', s: 'مكتبة · تعليم إلكتروني · كافيتيريا · تصاريح', ic: 'sparkle' }
  ];

  return `<div class="page">
    <section class="hero">
      <div class="hero-top">
        <div class="hero-logo"><img src="logo.jpg" alt=""></div>
        <div>
          <h1>مدارس أجيال المستقبل الخاصة</h1>
          <p>البواريك · العام الدراسي ${state.school.year} · ${today}</p>
        </div>
      </div>
      <div class="hero-stats">
        <div class="hstat"><b>${state.students.length}</b><span>طالب</span></div>
        <div class="hstat"><b>${state.teachers.length}</b><span>مدرس</span></div>
        <div class="hstat"><b>${state.classes.length}</b><span>فصل</span></div>
        <div class="hstat"><b>${state.stages.length}</b><span>مراحل</span></div>
      </div>
    </section>

    <div class="grid">
      ${tiles.map((t, i) => `
        <button class="tile" data-tile="${t.id}" data-href="${t.href || ''}" style="--i:${i}">
          <span class="tile-ic">${icon(t.ic)}</span>
          <span class="tile-t">${t.t}</span>
          <span class="tile-s">${t.s}</span>
          ${t.badge ? `<span class="badge">${t.badge}</span>` : ''}
        </button>`).join('')}
    </div>

    <div class="card" style="margin-top:14px">
      <h2>من إيه اللي في النسخة دي؟</h2>
      <p>نسخة تجريبية كاملة للعرض على إدارة المدرسة: دخلة المدرسة بالصوت والموسيقى، المراحل والفصول بعدّاد الطلاب، جدول حصص لكل مرحلة، قايمة المدرسين والقاعات، والإشعارات بين الإدارة والمدرسين بالردود. كل التعديلات بتتحفظ على الجهاز نفسه.</p>
      <div class="pill-row">
        <span class="chip gold">نسخة تجريبية</span>
        <span class="chip">بيانات تجريبية</span>
        <span class="chip info">تشتغل على الموبايل</span>
      </div>
    </div>

    <div class="card">
      <div class="row"><span class="grow"><b>حساب المدرس</b><small>جرّب الإشعارات من ناحية المدرس</small></span>
        <button class="btn sm ghost" data-go="teacher">افتح</button></div>
      <div class="row"><span class="grow"><b>إعدادات النسخة التجريبية</b><small>الصوت · إعادة البيانات</small></span>
        <button class="btn sm ghost" data-go="settings">افتح</button></div>
    </div>
  </div>`;
}

/* ------------------------- التشغيل ------------------------- */
function render() {
  renderHeader();
  const pages = {
    home: pageHome, stages: pageStages, timetable: pageTimetable, teachers: pageTeachers,
    notices: pageNotices, students: pageStudents, attendance: pageAttendance, grades: pageGrades,
    finance: pageFinance, more: pageMore, settings: pageSettings, teacher: pageTeacherHome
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
    if (okay) { audio.entrance(); $('#splashHint').textContent = 'أهلاً بيك في تطبيق المدرسة'; }
    else $('#splashHint').textContent = 'الموسيقى هتبدأ مع أول لمسة';
  });
  setTimeout(() => enter(false), 4200);

  $('#btnBack').onclick = back;
  $('#btnHome').onclick = () => { historyStack.length = 0; go('home'); };
  $('#btnSound').onclick = () => {
    state.settings.sound = state.settings.sound === false;
    save(); renderHeader();
    if (state.settings.sound === false) audio.stopMusic();
    else { audio.unlock().then(() => audio.sfx.ok()); }
    toast(state.settings.sound === false ? 'الصوت اتقفل' : 'الصوت اتفتح');
  };
}
