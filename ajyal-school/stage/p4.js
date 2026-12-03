/* ============================================================
   إضافات العرض: ولي الأمر · الأتوبيس الداخلي · الطاقم
   سجل الحضور بالأوقات · الحسابات والصلاحيات
   ============================================================ */

/* ------------------------- بيانات إضافية ------------------------- */
const ROLE_DEFS = [
  { id: 'admin', name: 'مدير المدرسة', perms: 'all' },
  { id: 'deputy', name: 'وكيل المدرسة', perms: ['stages', 'timetable', 'teachers', 'staff', 'students', 'log', 'grades', 'notices', 'bus'] },
  { id: 'teacher', name: 'مدرس', perms: ['timetable', 'students', 'log', 'grades', 'notices', 'bus'] },
  { id: 'supervisor', name: 'مشرف أتوبيس', perms: ['bus', 'log', 'notices'] },
  { id: 'driver', name: 'سائق', perms: ['bus'] },
  { id: 'parent', name: 'ولي أمر', perms: ['parent'] }
];
const SECTION_NAMES = {
  parent: 'إشعارات ولي الأمر', stages: 'المراحل والفصول', timetable: 'جدول الحصص', teachers: 'المدرسون',
  staff: 'الطاقم والسواقين', students: 'الطلاب', log: 'سجل الحضور', grades: 'الدرجات',
  finance: 'المصروفات', bus: 'الأتوبيس', notices: 'الإشعارات', accounts: 'الحسابات والصلاحيات'
};

function ensureExtras() {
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
  state.accounts = [
    { id: 'U1', user: 'mohamed.admin', role: 'admin', name: 'أ. محمد علي', active: true, last: 'الآن' },
    { id: 'U2', user: 'mona.deputy', role: 'deputy', name: 'أ. منى عبد الرحمن', active: true, last: 'من ٢ ساعة' },
    { id: 'U3', user: 'm.shareef', role: 'teacher', name: 'أ. محمد الشريف', active: true, last: 'من ٤٠ دقيقة' },
    { id: 'U4', user: 'hala.super', role: 'supervisor', name: 'أ. هالة سعيد', active: true, last: 'من ١٠ دقائق' },
    { id: 'U5', user: 'sayed.driver', role: 'driver', name: 'أ. سيد عبد الحميد', active: true, last: 'من ٥ دقائق' },
    { id: 'U6', user: 'parent.1001', role: 'parent', name: 'والد يوسف محمد', active: true, last: 'أمس' }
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
  return new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', hour12: false });
}

/* ------------------------- كارت الإشعار ------------------------- */
const NOTICE_STYLE = {
  arrive: { ic: '✓', cls: 'ok', label: 'حضور' },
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
      <img src="logo.jpg" alt="">
      <div class="push-who"><b>مدارس أجيال المستقبل</b><small>${esc(s.name || '')} · ${esc(cls)}</small></div>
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
  const kids = state.students.filter(s => s.classId.startsWith('kg')).slice(0, 3);
  const kidId = route.p.kid || (kids[0] && kids[0].id);
  const kid = state.students.find(s => s.id === kidId) || kids[0];
  const cls = (state.classes.find(c => c.id === (kid || {}).classId) || {}).name || '';
  const list = state.parentNotices.filter(n => !kid || n.child === kid.id).sort((a, b) => b.ts - a.ts);
  const unread = list.filter(n => !n.read).length;
  const today = new Date().toISOString().slice(0, 10);
  const log = (state.attendanceLog[today] || {})[kid ? kid.id : ''] || {};

  return `<div class="page">
    <div class="card">
      <h2>تطبيق ولي الأمر</h2>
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
      ${list.map(n => {
        const st = NOTICE_STYLE[n.kind] || NOTICE_STYLE.notice;
        return `<button class="inbox-item ${n.read ? '' : 'unread'}" data-popen="${n.id}">
          <span class="push-ic ${st.cls}">${st.ic}</span>
          <span class="grow"><b>${esc(n.title)}</b><small>${esc(n.body)}</small></span>
          <span class="inbox-side"><span>${when(n.ts)}</span>${n.read ? '' : '<i class="dot"></i>'}</span>
        </button>`;
      }).join('') || '<div class="empty"><span class="big">🔔</span>مفيش إشعارات لسه</div>'}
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
  const fire = (kind) => {
    const kids = state.students.filter(s => s.classId.startsWith('kg')).slice(0, 3);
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
  const rid = route.p.rid || state.routes[0].id;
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

    <div class="tabs">
      ${state.routes.map(x => `<button class="tab ${x.id === rid ? 'on' : ''}" data-route="${x.id}">${esc(x.name)}</button>`).join('')}
    </div>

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
function pageAccounts() {
  const role = state.demoRole || 'admin';
  const def = ROLE_DEFS.find(r => r.id === role) || ROLE_DEFS[0];
  const can = (sec) => def.perms === 'all' || def.perms.includes(sec);

  return `<div class="page">
    <div class="card">
      <h2>الحسابات والصلاحيات</h2>
      <p>كل مستخدم ليه اسم دخول وكلمة سر ودور، وكل دور مقفول على الشاشات المسموحة له. اختار دور وشوف التطبيق بيتغير إزاي.</p>
      <label class="f">جرّب الدور
        <select class="f" id="roleSel">${ROLE_DEFS.map(r => `<option value="${r.id}" ${r.id === role ? 'selected' : ''}>${r.name}</option>`).join('')}</select>
      </label>
      <div class="done-note">تجربة الدور دي على الواجهة بس: الشاشات المسموحة بتظهر والمقفولة بتتقفل. في النسخة الحقيقية القفل بيبقى على السيرفر وقاعدة البيانات كمان، مش على الشاشة لوحدها.</div>
    </div>

    <div class="card">
      <h3>المستخدمون</h3>
      ${state.accounts.map(u => `<div class="row">
        <span class="avatar">${esc(u.name.replace('أ. ', '').charAt(0))}</span>
        <span class="grow"><b>${esc(u.name)}</b><small>${esc(u.user)} · ${esc((ROLE_DEFS.find(r => r.id === u.role) || {}).name || '')} · آخر دخول ${esc(u.last)}</small></span>
        <span class="chip ${u.active ? 'ok' : 'bad'}">${u.active ? 'مفعل' : 'موقوف'}</span>
      </div>`).join('')}
    </div>

    <div class="card">
      <h3>صلاحيات الدور: ${def.name}</h3>
      <div class="perm-grid">
        ${Object.keys(SECTION_NAMES).map(sec => `<div class="perm ${can(sec) ? 'yes' : 'no'}">
          <span>${SECTION_NAMES[sec]}</span><b>${can(sec) ? '✓' : '✗'}</b></div>`).join('')}
      </div>
    </div>

    <div class="card">
      <h3>مصفوفة الأدوار</h3>
      <div class="tt-wrap">
        <table class="tt" style="min-width:520px">
          <thead><tr><th>الشاشة</th>${ROLE_DEFS.map(r => `<th>${r.name.split(' ')[0]}</th>`).join('')}</tr></thead>
          <tbody>
            ${Object.keys(SECTION_NAMES).map(sec => `<tr><td style="text-align:start">${SECTION_NAMES[sec]}</td>
              ${ROLE_DEFS.map(r => `<td>${r.perms === 'all' || r.perms.includes(sec) ? '<span style="color:var(--ok)">✓</span>' : '<span style="color:#5c6a8a">—</span>'}</td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  </div>`;
}
PAGE_BIND.accounts = (app) => {
  const sel = $('#roleSel', app);
  if (sel) sel.onchange = () => { state.demoRole = sel.value; save(); audio.sfx.tap(); render(); toast('الدور اتغير لـ ' + (ROLE_DEFS.find(r => r.id === sel.value) || {}).name); };
};
