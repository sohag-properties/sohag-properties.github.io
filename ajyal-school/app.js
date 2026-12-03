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
  $('#btnHome').onclick = () => { historyStack.length = 0; go('home'); };
  $('#btnSound').onclick = () => {
    state.settings.sound = state.settings.sound === false;
    save(); renderHeader();
    if (state.settings.sound === false) audio.stopMusic();
    else { audio.unlock().then(() => audio.sfx.ok()); }
    toast(state.settings.sound === false ? 'الصوت اتقفل' : 'الصوت اتفتح');
  };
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
  `, (b) => {
    b.querySelector('#sv').onclick = () => {
      const n = b.querySelector('#cn').value.trim();
      if (!n) { audio.sfx.err(); return toast('اكتب اسم الفصل'); }
      cls.name = n; cls.room = b.querySelector('#cr').value.trim() || cls.room;
      save(); closeSheet(); audio.sfx.ok(); render(); toast('اتحفظ');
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
  let k = 0;
  AJYAL.DAYS.forEach((d, di) => {
    AJYAL.PERIODS.forEach((p) => {
      // الحصة السابعة يوم الخميس أنشطة، وأول حصة في KG أنشطة صباحية
      let subject;
      if (cls.stage === 'kg' && p.n === 1) subject = 'أنشطة صباحية';
      else if (d === 'الخميس' && p.n === 7) subject = 'أنشطة';
      else subject = subs[(k + di) % subs.length];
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
  let list = state.students.filter(s => s.classId.startsWith(st.id));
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
        return `<div class="stu" role="button" tabindex="0" data-stu="${s.id}">
          <span class="avatar ${s.gender === 'بنت' ? 'b' : ''}">${esc(s.name.charAt(0))}</span>
          <span class="grow"><b>${esc(s.name)}</b><small>${esc(clsName)} · ${esc(s.code)}</small></span>
          <span class="chip ${paid ? 'ok' : 'warn'}">${paid ? 'مسدد' : 'متبقي'}</span>
        </div>`;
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
          return `<div class="row" role="button" tabindex="0" data-thread="${n.id}">
            <span class="grow"><b>${esc(n.title)}</b><small>${esc(toName)} · ${when(n.ts)} · ${n.replies.length} رد</small></span>
            <span class="chip ${n.replies.length ? 'ok' : ''}">${n.replies.length ? 'اترد' : 'مستني'}</span>
          </div>`;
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
        return `<div class="row" role="button" tabindex="0" data-thread="${n.id}" data-as="${tid}">
          <span class="grow"><b>${unread ? '● ' : ''}${esc(n.title)}</b><small>${n.to === 'all' ? 'لكل المدرسين' : 'ليك'} · ${when(n.ts)}</small></span>
          <span class="chip ${n.replies.some(r => r.by === tid) ? 'ok' : ''}">${n.replies.some(r => r.by === tid) ? 'رديت' : 'من غير رد'}</span>
        </div>`;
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
    s.attendance = s.attendance || {};
    s.attendance[date] = s.attendance[date] === val ? null : val;
    save(); audio.sfx.tap(); render();
  });
  $('#allPresent', app).onclick = () => {
    const { cid, date } = cur();
    studentsOf(cid).forEach(s => { s.attendance = s.attendance || {}; s.attendance[date] = 'present'; });
    save(); audio.sfx.ok(); render(); toast('اتسجل الكل حاضر');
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
    $$('[data-g]', app).forEach(inp => {
      const [sid, kind] = inp.dataset.g.split(':');
      const stu = state.students.find(x => x.id === sid); if (!stu) return;
      stu.gradeParts = stu.gradeParts || {};
      stu.gradeParts[subject] = stu.gradeParts[subject] || {};
      const num = inp.value === '' ? null : Math.max(0, Math.min(kind === 'm' ? 30 : 70, Number(inp.value) || 0));
      stu.gradeParts[subject][kind] = num;
      const p = stu.gradeParts[subject];
      stu.grades = stu.grades || {};
      stu.grades[subject] = (p.m != null || p.e != null) ? Math.round(((p.m || 0) + (p.e || 0))) : null;
    });
    save(); audio.sfx.ok(); render(); toast('الدرجات اتحفظت');
  };
};

/* ------------------------- المصروفات ------------------------- */
function pageFinance() {
  const st = stageById(route.p.stage || 'kg');
  const list = state.students.filter(s => s.classId.startsWith(st.id));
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
    s.fee.noticeAt = Date.now(); save(); audio.sfx.send();
    toast('تنبيه الدفع اتسجل لولي أمر ' + s.name.split(' ')[0]);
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
  const tid = route.p.tid || (state.teachers[0] && state.teachers[0].id);
  const t = teacherById(tid) || {};
  const inbox = state.notices.filter(n => n.to === tid || n.to === 'all').sort((a, b) => b.ts - a.ts);
  const unread = inbox.filter(n => !(n.readBy || []).includes(tid)).length;
  const myClasses = (t.classes || []);
  const today = AJYAL.DAYS[Math.min(4, Math.max(0, new Date().getDay() - 1))];

  return `<div class="page">
    <div class="card">
      <h2>حساب المدرس</h2>
      <label class="f">المدرس
        <select class="f" id="tid">${state.teachers.map(x => `<option value="${x.id}" ${x.id === tid ? 'selected' : ''}>${esc(x.name)} — ${esc(x.subject)}</option>`).join('')}</select>
      </label>
    </div>
    <div class="card">
      <div class="row" style="border:0">
        <span class="avatar">${esc((t.name || '').replace('أ. ', '').charAt(0))}</span>
        <span class="grow"><b>${esc(t.name || '')}</b><small>${esc(t.subject || '')} · ${esc(t.room || '')}</small></span>
      </div>
      <div class="kpi">
        <div class="k"><b>${myClasses.length}</b><span>فصل</span></div>
        <div class="k"><b>${unread}</b><span>إشعار جديد</span></div>
        <div class="k"><b>${today}</b><span>اليوم</span></div>
      </div>
      <div class="pill-row" style="margin-top:12px">
        <button class="btn sm" data-go="notices" data-p='{"mode":"teacher","tid":"${tid}"}'>صندوق الإشعارات</button>
        <button class="btn sm ghost" data-go="attendance" data-p='{"stage":"${t.stage || 'kg'}"}'>تسجيل الحضور</button>
        <button class="btn sm ghost" data-go="grades" data-p='{"stage":"${t.stage || 'kg'}"}'>إدخال درجات</button>
      </div>
    </div>
    <div class="card">
      <h3>فصولي</h3>
      ${myClasses.length ? myClasses.map(c => `<div class="row"><span class="grow"><b>${esc(c)}</b><small>${studentsOf((state.classes.find(x => x.name === c) || {}).id).length} طالب</small></span></div>`).join('') : '<p class="tiny">لسه مفيش فصول مسجلة على اسمه.</p>'}
    </div>
    <div class="card">
      <h3>آخر الإشعارات</h3>
      ${inbox.slice(0, 4).map(n => `<div class="row" role="button" tabindex="0" data-thread="${n.id}" data-as="${tid}">
        <span class="grow"><b>${esc(n.title)}</b><small>${when(n.ts)}</small></span>
        <span class="chip ${n.replies.some(r => r.by === tid) ? 'ok' : ''}">${n.replies.some(r => r.by === tid) ? 'رديت' : 'من غير رد'}</span></div>`).join('') || '<p class="tiny">مفيش.</p>'}
    </div>
  </div>`;
}
PAGE_BIND.teacher = (app) => {
  const sel = $('#tid', app); if (sel) sel.onchange = () => go('teacher', { tid: sel.value });
  $$('[data-thread]', app).forEach(b => b.onclick = () => openThread(b.dataset.thread, b.dataset.as));
};

/* ------------------------- الإعدادات ------------------------- */
function pageSettings() {
  return `<div class="page">
    <div class="card">
      <h2>الإعدادات</h2>
      <div class="row"><span class="grow"><b>الصوت والموسيقى</b><small>دخلة المدرسة وأصوات الأزرار</small></span>
        <button class="btn sm ${state.settings.sound === false ? 'ghost' : ''}" id="snd">${state.settings.sound === false ? 'مقفول' : 'مفتوح'}</button></div>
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
  const rst = $('#rst', app);
  if (rst) rst.onclick = () => {
    state = AJYAL.reset(); render(); audio.sfx.ok(); toast('البيانات التجريبية اتعادت');
  };
};

/* ------------------------- التشغيل ------------------------- */
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
})();
