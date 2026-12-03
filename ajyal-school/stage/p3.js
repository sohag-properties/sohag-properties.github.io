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
          return `<div class="row" data-thread="${n.id}">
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
        return `<div class="row" data-thread="${n.id}" data-as="${tid}">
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
      ${inbox.slice(0, 4).map(n => `<div class="row" data-thread="${n.id}" data-as="${tid}">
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
