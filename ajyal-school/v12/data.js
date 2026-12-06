/* ============================================================
   مدارس أجيال المستقبل الخاصة — طبقة البيانات (نسخة تجريبية)
   كل البيانات محلية في المتصفح (localStorage). النسخة النهائية
   بتبدّل نفس الواجهة بقاعدة بيانات على السيرفر.
   ============================================================ */
const AJYAL = (() => {
  const KEY = 'ajyal_school_v3';

  const SCHOOL = {
    name: 'مدارس أجيال المستقبل الخاصة',
    short: 'أجيال المستقبل',
    area: 'البواريك',
    year: '٢٠٢٦ / ٢٠٢٧',
    phone: '01112303616'
  };

  const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
  const PERIODS = [
    { n: 1, from: '٨:٠٠', to: '٨:٤٥' },
    { n: 2, from: '٨:٤٥', to: '٩:٣٠' },
    { n: 3, from: '٩:٣٠', to: '١٠:١٥' },
    { n: 4, from: '١٠:١٥', to: '١١:٠٠' },
    { n: 5, from: '١١:٣٠', to: '١٢:١٥' },
    { n: 6, from: '١٢:١٥', to: '١:٠٠' },
    { n: 7, from: '١:٠٠', to: '١:٤٥' }
  ];

  const SUBJECTS = {
    kg:   ['أنشطة حركية', 'لغة عربية', 'حساب', 'إنجليزي', 'قرآن', 'رسم', 'موسيقى', 'حكاية ومسرح'],
    pri:  ['لغة عربية', 'رياضيات', 'إنجليزي', 'علوم', 'دراسات اجتماعية', 'تربية دينية', 'حاسب آلي', 'رسم', 'تربية رياضية'],
    prep: ['لغة عربية', 'رياضيات', 'إنجليزي', 'علوم', 'دراسات اجتماعية', 'تربية دينية', 'حاسب آلي', 'مهارات'],
    sec:  ['لغة عربية', 'رياضيات', 'إنجليزي', 'علوم', 'تاريخ', 'جغرافيا', 'فلسفة', 'تربية دينية', 'حاسب آلي']
  };

  const STAGES = [
    { id: 'kg',   name: 'رياض الأطفال', icon: '🧸', color: '#f3d77a', grades: ['KG ١', 'KG ٢'], sections: ['أ', 'ب', 'ج'] },
    { id: 'pri',  name: 'المرحلة الابتدائية', icon: '✏️', color: '#7fd1ff', grades: ['الصف الأول', 'الصف الثاني', 'الصف الثالث', 'الصف الرابع', 'الصف الخامس', 'الصف السادس'], sections: ['أ', 'ب'] },
    { id: 'prep', name: 'المرحلة الإعدادية', icon: '📘', color: '#a6f0c6', grades: ['الصف الأول', 'الصف الثاني', 'الصف الثالث'], sections: ['أ', 'ب'] },
    { id: 'sec',  name: 'المرحلة الثانوية', icon: '🎓', color: '#ffb3c7', grades: ['الصف الأول', 'الصف الثاني', 'الصف الثالث'], sections: ['أ', 'ب'] }
  ];

  const BOYS = ['أحمد', 'محمد', 'محمود', 'يوسف', 'عمر', 'علي', 'حسن', 'كريم', 'زياد', 'مروان', 'طه', 'أنس', 'سيف', 'حسام', 'طلال', 'إياد', 'بشار', 'مهند'];
  const GIRLS = ['سارة', 'مريم', 'ملك', 'جنى', 'حبيبة', 'نور', 'ريتاج', 'لمار', 'تاليا', 'دعاء', 'هبة', 'إسراء', 'شهد', 'رنا', 'فريدة', 'سلمى', 'ياسمين', 'أميرة'];
  const FAMILY = ['عبد الرحمن', 'الشريف', 'النمر', 'عبد الله', 'السيد', 'حسن', 'مبارك', 'الطيب', 'شلبي', 'عوض', 'الزيني', 'عبد اللطيف', 'فؤاد', 'سالم', 'الصغير', 'قنديل', 'عبد الغني', 'حجازي', 'الدسوقي', 'رشوان'];

  const TEACHER_NAMES = ['أ. محمد الشريف', 'أ. سارة النمر', 'أ. أحمد عبد الله', 'أ. مريم السيد', 'أ. حسن مبارك', 'أ. دعاء الطيب', 'أ. كريم شلبي', 'أ. نور عوض', 'أ. طارق الزيني', 'أ. هبة عبد اللطيف', 'أ. يوسف فؤاد', 'أ. رنا سالم', 'أ. عمر الصغير', 'أ. شهد قنديل', 'أ. علي عبد الغني', 'أ. إسراء حجازي', 'أ. مروان الدسوقي', 'أ. ياسمين رشوان', 'أ. سيف النصر', 'أ. أميرة فهمي', 'أ. زياد منصور', 'أ. جنى عادل', 'أ. أنس رشدي', 'أ. ملك صبري', 'أ. طه عبد الستار', 'أ. حبيبة لطفي', 'أ. حسام رمضان', 'أ. لمار سامي'];

  const ROOMS = ['قاعة ١', 'قاعة ٢', 'قاعة ٣', 'قاعة ٤', 'قاعة ٥', 'قاعة ٦', 'معمل علوم', 'معمل حاسب', 'قاعة لغات', 'استوديو رسم', 'ملعب', 'مسرح'];

  // مولد أرقام ثابت عشان البيانات التجريبية متتغيرش مع كل تحميل
  function lcg(seed) {
    let s = seed % 2147483647; if (s <= 0) s += 2147483646;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }

  function buildClasses() {
    const out = [];
    STAGES.forEach(st => {
      st.grades.forEach((g, gi) => {
        st.sections.forEach(sec => {
          out.push({
            id: st.id + '-' + gi + '-' + sec,
            stage: st.id,
            grade: g,
            section: sec,
            name: g + ' / ' + sec,
            room: 'قاعة ' + (gi + 1) + sec
          });
        });
      });
    });
    return out;
  }

  function seed() {
    const rnd = lcg(20261203);
    const classes = buildClasses();
    const students = [];
    let seq = 0;
    classes.forEach((c, ci) => {
      const base = c.stage === 'kg' ? 22 : c.stage === 'sec' ? 20 : 25;
      const count = base + Math.floor(rnd() * 5);
      for (let i = 0; i < count; i++) {
        seq++;
        const girl = rnd() > 0.5;
        const first = girl ? GIRLS[Math.floor(rnd() * GIRLS.length)] : BOYS[Math.floor(rnd() * BOYS.length)];
        const fam = FAMILY[Math.floor(rnd() * FAMILY.length)];
        const total = c.stage === 'sec' ? 15000 : c.stage === 'prep' ? 13000 : c.stage === 'pri' ? 11000 : 9000;
        const paid = [0, 0.5, 1, 0.75, 0.25][Math.floor(rnd() * 5)];
        students.push({
          id: 'S' + String(seq).padStart(4, '0'),
          name: first + ' ' + fam,
          gender: girl ? 'بنت' : 'ولد',
          classId: c.id,
          code: 'AJY-' + String(1000 + seq),
          guardian: (rnd() > 0.5 ? 'والد ' : 'والدة ') + first,
          phone: '010' + String(10000000 + Math.floor(rnd() * 89999999)),
          fee: { total: total, paid: Math.round(total * paid), due: '٢٠٢٦-١٢-١٥' },
          grades: {},
          attendance: {}
        });
      }
    });

    // المدرسون: لكل مرحلة مجموعة مدرسين موزعين على المواد والقاعات
    const teachers = [];
    let ti = 0;
    STAGES.forEach(st => {
      const subs = SUBJECTS[st.id];
      const n = st.id === 'kg' ? 6 : st.id === 'pri' ? 8 : 7;
      for (let i = 0; i < n; i++) {
        const subject = subs[i % subs.length];
        teachers.push({
          id: 'T' + String(++ti).padStart(3, '0'),
          name: TEACHER_NAMES[(ti - 1) % TEACHER_NAMES.length],
          subject: subject,
          stage: st.id,
          room: ROOMS[(ti + i) % ROOMS.length],
          phone: '011' + String(20000000 + Math.floor(rnd() * 79999999)),
          classes: [],
          days: 'الأحد – الخميس'
        });
      }
    });

    // توزيع المدرسين على الفصول (كل فصل له مدرس أول مسؤول)
    classes.forEach((c, i) => {
      const stageTeachers = teachers.filter(t => t.stage === c.stage);
      const main = stageTeachers[i % stageTeachers.length];
      if (main && !main.classes.includes(c.name)) main.classes.push(c.name);
      c.homeroom = main ? main.name : '';
    });

    return {
      school: SCHOOL,
      stages: STAGES,
      classes: classes,
      students: students,
      teachers: teachers,
      timetable: {},
      notices: seedNotices(teachers),
      settings: { sound: true },
      createdAt: Date.now()
    };
  }

  function seedNotices(teachers) {
    const t = (id) => teachers.find(x => x.id === id);
    const now = Date.now();
    return [
      {
        id: 'N1', from: 'admin', to: 'all', title: 'اجتماع المدرسين الأسبوعي',
        body: 'الاجتماع يوم الثلاثاء الساعة ٢ بعد الظهر في قاعة الاجتماعات. الحضور إلزامي لكل المراحل.',
        ts: now - 1000 * 60 * 60 * 26, read: false,
        replies: [{ by: 'T001', name: t('T001').name, text: 'تمام يا فندم، هكون موجود.', ts: now - 1000 * 60 * 60 * 25 }]
      },
      {
        id: 'N2', from: 'admin', to: 'T002', title: 'تعديل جدول حصص KG ١ / أ',
        body: 'من بكرة حصة الرسم يوم الاثنين بدل الأربعاء. راجعي الجدول الجديد على التطبيق.',
        ts: now - 1000 * 60 * 60 * 8, read: true,
        replies: [{ by: 'T002', name: t('T002').name, text: 'وصلني، وعدّلت خطة الحصة.', ts: now - 1000 * 60 * 60 * 7 }]
      },
      {
        id: 'N3', from: 'admin', to: 'T009', title: 'تسليم درجات الشهر',
        body: 'آخر ميعاد لرفع درجات شهر نوفمبر يوم الخميس الساعة ١٢.',
        ts: now - 1000 * 60 * 60 * 3, read: false, replies: []
      }
    ];
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore */ }
    const s = seed();
    save(s);
    return s;
  }
  function save(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* ignore */ }
  }
  function reset() {
    const s = seed(); save(s); return s;
  }

  return { SCHOOL, STAGES, SUBJECTS, DAYS, PERIODS, ROOMS, load, save, reset, seed, buildClasses };
})();
