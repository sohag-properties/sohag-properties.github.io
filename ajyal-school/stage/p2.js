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
        return `<div class="stu" data-stu="${s.id}">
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
