
    const DEFAULT_MALLS = [
      "الداون تاون (Downtown)",
      "مول الجامعة",
      "سنتر مول",
      "زاد مول",
      "مول العوامي",
      "ريتاج 3 (شانص مول)",
      "الهنا مول",
      "فيستيفال مول",
      "أزاليا مول",
      "ريتاج 2 مول",
      "مجاورة 2 - منطقة خدمات"
    ];

    /* مراجعة 4 ديسمبر: تصحيح «شانص»→«تشانس» ودمج «العوامي مول/مول العوامي» في واحد (عرض فقط) */
    function mallClean(arr) {
      /* 866m: القيمة ممكن توصل من السحابة كنص JSON (زي abuelhamd_malls) — بنفكّها الأول،
         ولو مش مصفوفة بنرجّع فاضية بدل ما نرمي TypeError ونفقد التطبيق كله. */
      if (typeof arr === 'string') { try { arr = JSON.parse(arr); } catch (_) { arr = []; } }
      if (!Array.isArray(arr)) arr = [];
      const seen = new Set(); const out = [];
      (arr || []).forEach(function (m) {
        m = String(m).replace(/شانص/g, 'تشانس');
        const k = m.replace(/[\s]/g, '').replace(/مول/g, '');
        if (/العوامي/.test(m)) { if (seen.has('العوامي')) return; seen.add('العوامي'); out.push('مول العوامي'); return; }
        if (seen.has(k)) return; seen.add(k); out.push(m);
      });
      return out;
    }
    /* ٦٩٣: ممنوع أسماء مولات مزروعة في الكود تظهر في الفلترة قبل ما داتا المولات الحقيقية توصل. */
    let mallsList = mallClean(JSON.parse(localStorage.getItem('abuelhamd_malls') || 'null') || []);

    const LOCATION_META = {
      "مجاورة 3": { area: 500, hint: "متميز مرفق وخالص الأقساط — المساحة: 500م — مهلة بناء لا تزيد عن عام واحد", nonServiced4Inst: false },
      "مجاورة 6": { area: 630, hint: "متميز مرفق وخالص الأقساط — المساحة: 630م — مهلة بناء لا تزيد عن عام واحد", nonServiced4Inst: false },
      "مجاورة 7": { area: 500, hint: "متميز مرفق وخالص الأقساط — المساحة: 500م — مهلة بناء لا تزيد عن عام واحد", nonServiced4Inst: false },
      "مجاورة 8": { area: 460, hint: "متميز مرفق وخالص الأقساط — المساحة: 460م — مهلة بناء لا تزيد عن عام واحد", nonServiced4Inst: false },
      "مجاورة 9": { area: 460, hint: "متميز مرفق وخالص الأقساط — المساحة: 460م — مهلة بناء لا تزيد عن عام واحد", nonServiced4Inst: false },
      "مجاورة 10": { area: 460, hint: "متميز مرفق وخالص الأقساط — المساحة: 460م — مهلة بناء لا تزيد عن عام واحد", nonServiced4Inst: false },
      "شريط المطار - الطرح القديم": { area: 600, hint: "مساحات تبدأ من 600م فأكثر — مهلة بناء سنة واحدة فقط — خالص الأقساط", nonServiced4Inst: false },
      "شريط المطار - طرح بيت الوطن 2024": { area: 600, hint: "مساحات تبدأ من 600م فأكثر — مهلة بناء 4 سنوات", nonServiced4Inst: false },
      "214 فدان - الشمالية": { area: 875, hint: "متميزة ومرفقة وخالصة الأقساط — متوسط المساحة 875 متر", nonServiced4Inst: false },
      "214 فدان - الوسطى": { area: 600, hint: "متميزة ومرفقة وخالصة الأقساط — متوسط المساحة 600 متر", nonServiced4Inst: false },
      "214 فدان - الجنوبية": { area: 735, hint: "متميزة ومرفقة وخالصة الأقساط — متوسط المساحة 735 إلى 875م (وقطع أكبر من 1000م)", nonServiced4Inst: false },
      "مجاورة 11": { area: 500, hint: "متميز تحت الترفيق — مساحة 500م و 600م — مقسمة إلى 4 أقساط سنوية", nonServiced4Inst: true },
      "مجاورة 12": { area: 500, hint: "متميز تحت الترفيق — مساحة 500م — مقسمة إلى 4 أقساط سنوية", nonServiced4Inst: true },
      "مجاورة 13": { area: 500, hint: "متميز تحت الترفيق — مساحة 500م — مقسمة إلى 4 أقساط سنوية", nonServiced4Inst: true },
      "مجاورة 14": { area: 600, hint: "متميز تحت الترفيق — مساحة 600م — مقسمة إلى 4 أقساط سنوية", nonServiced4Inst: true },
      "مجاورة 15": { area: 600, hint: "متميز تحت الترفيق — مساحة 600م — مقسمة إلى 4 أقساط سنوية", nonServiced4Inst: true },
      "مجاورة 16": { area: 600, hint: "متميز تحت الترفيق — مساحة 600م — مقسمة إلى 4 أقساط سنوية", nonServiced4Inst: true },
      "مجاورة 17": { area: 600, hint: "متميز تحت الترفيق — مساحة 600م — مقسمة إلى 4 أقساط سنوية", nonServiced4Inst: true },
      "مجاورة 18": { area: 500, hint: "بيت الوطن أكثر تميزاً — مساحة 500م | غير مرفق | مدفوع 50% من ثمنها", nonServiced4Inst: true },
      "مجاورة 19": { area: 500, hint: "بيت الوطن أكثر تميزاً — مساحة 500م | غير مرفق | مدفوع 50% من ثمنها", nonServiced4Inst: true },
      "مجاورة 20": { area: 500, hint: "بيت الوطن أكثر تميزاً — مساحة 500م | غير مرفق | مدفوع 50% من ثمنها", nonServiced4Inst: true },
      "مجاورة 21": { area: 500, hint: "بيت الوطن أكثر تميزاً — مساحة 500م | غير مرفق | مدفوع 50% من ثمنها", nonServiced4Inst: true },
      "الحي الثامن - منطقة A": { area: 500, hint: "طرح بيت الوطن الحي الثامن — بنظام التقسيط", nonServiced4Inst: false },
      "الحي الثامن - منطقة B": { area: 500, hint: "طرح بيت الوطن الحي الثامن — بنظام التقسيط", nonServiced4Inst: false },
      "الحي الثامن - منطقة C": { area: 500, hint: "طرح بيت الوطن الحي الثامن — بنظام التقسيط", nonServiced4Inst: false },
      "الحي الثامن - منطقة D": { area: 500, hint: "طرح بيت الوطن الحي الثامن — بنظام التقسيط", nonServiced4Inst: false },
      "منطقة النخيل": { area: 775, hint: "أكثر تميزاً — مساحات تبدأ من 775م إلى +1500م | مرفقة بالكامل | خالصة الأقساط", nonServiced4Inst: false },
      "مجاورة 22": { area: 210, hint: "إسكان متوسط تحت الترفيق — مساحة 210م — مقسمة إلى 4 أقساط سنوية", nonServiced4Inst: true },
      "مجاورة 23": { area: 210, hint: "إسكان متوسط تحت الترفيق — مساحة 210م — مقسمة إلى 4 أقساط سنوية", nonServiced4Inst: true },
      "مجاورة 24": { area: 276, hint: "إسكان متوسط تحت الترفيق — مساحة 276م — مقسمة إلى 4 أقساط سنوية", nonServiced4Inst: true },
      "مجاورة 25": { area: 276, hint: "إسكان متوسط تحت الترفيق — مساحة 276م — مقسمة إلى 4 أقساط سنوية", nonServiced4Inst: true },
      "مجاورة 45": { area: 276, hint: "إسكان متوسط تحت الترفيق — مساحة 276م — مقسمة إلى 4 أقساط سنوية", nonServiced4Inst: true },
      "مجاورة 46": { area: 276, hint: "إسكان متوسط تحت الترفيق — مساحة 276م — مقسمة إلى 4 أقساط سنوية", nonServiced4Inst: true },
      "مجاورة 47": { area: 276, hint: "إسكان متوسط تحت الترفيق — مساحة 276م — مقسمة إلى 4 أقساط سنوية", nonServiced4Inst: true },
      "مجاورة 48": { area: 276, hint: "إسكان متوسط تحت الترفيق — مساحة 276م — مقسمة إلى 4 أقساط سنوية", nonServiced4Inst: true },
      "مجاورة 49": { area: 276, hint: "إسكان متوسط تحت الترفيق — مساحة 276م — مقسمة إلى 4 أقساط سنوية", nonServiced4Inst: true },
      "إسكان قومي": { area: 65, hint: "إسكان اجتماعي — مساحة 65م / 75م (يقبل التنازل بعد مرور 7 سنوات)", nonServiced4Inst: false },
      "إسكان اجتماعي الحي الأول - عماير القاهرة": { area: 90, hint: "إسكان اجتماعي — مساحة 90م", nonServiced4Inst: false },
      "عماير عثمان - الحي الأول": { area: 90, hint: "إسكان اجتماعي — مساحة 90م", nonServiced4Inst: false },
      "عمارات الشرطة والنيابة": { area: 90, hint: "إسكان اجتماعي — مساحة 90م", nonServiced4Inst: false },
      "عماير الشريف": { area: 90, hint: "إسكان اجتماعي — مساحة 90م", nonServiced4Inst: false },
      "عماير البندق": { area: 65, hint: "إسكان اجتماعي — مساحة 65م", nonServiced4Inst: false },
      "منطقة 138 عمارة": { area: 90, hint: "إسكان اجتماعي — مساحة 90م", nonServiced4Inst: false },
      "منطقة الـ 50 عمارة": { area: 90, hint: "إسكان اجتماعي — مساحة 90م", nonServiced4Inst: false },
      "منطقة 41 عمارة": { area: 90, hint: "إسكان اجتماعي — مساحة 90م", nonServiced4Inst: false },
      "عماير مجاورة 36": { area: 90, hint: "إسكان اجتماعي — مساحة 90م", nonServiced4Inst: false }
    };

    for (let m = 26; m <= 35; m++) {
      LOCATION_META[`مجاورة ${m}`] = { area: 276, hint: "إسكان اجتماعي ومتوسط — مساحة 276م | مرفقة | خالصة الأقساط", nonServiced4Inst: false };
    }
    for (let m = 37; m <= 44; m++) {
      LOCATION_META[`مجاورة ${m}`] = { area: 500, hint: "أراضي متميز تحت الترفيق — مقسمة إلى 4 أقساط سنوية", nonServiced4Inst: true };
    }

    // مساحة ثابتة 90م² للوحدات السكنية (إسكان اجتماعي) — مواقع محددة فقط
    const FIXED90_APT = new Set(["إسكان اجتماعي الحي الأول - عماير القاهرة","عماير عثمان - الحي الأول","عمارات الشرطة والنيابة","عماير الشريف","منطقة 138 عمارة","منطقة الـ 50 عمارة","منطقة 41 عمارة","عماير مجاورة 36"]);
    function applyFixedAptArea(p) {
      try {
        const cat = document.getElementById(p === 'admin' ? 'propCategory' : 'clientCategory').value;
        const loc = document.getElementById(p === 'admin' ? 'propLocation' : 'clientLocation').value;
        const inp = document.getElementById(p + 'AptAreaInput'); if (!inp) return;
        let note = document.getElementById(p + 'AptAreaNote');
        if (!note) { note = document.createElement('div'); note.id = p + 'AptAreaNote'; note.className = 'text-[10px] font-black text-emerald-700 mt-1'; inp.parentNode.appendChild(note); }
        if (cat === 'apartments' && FIXED90_APT.has(loc)) {
          inp.value = 90; inp.readOnly = true; inp.dataset.fx = '1'; inp.style.background = '#e2e8f0';
          note.textContent = ' مساحة ثابتة ٩٠ م² لهذا الموقع (لا تحتاج إدخال)'; note.style.display = '';
          try { (p === 'admin' ? syncAdminAptAreaAndPpm : syncClientAptAreaAndPpm)('area'); } catch (_) {}
        } else if (inp.dataset.fx === '1') {
          inp.readOnly = false; inp.dataset.fx = ''; inp.style.background = ''; inp.value = ''; note.style.display = 'none';
          try { (p === 'admin' ? syncAdminAptAreaAndPpm : syncClientAptAreaAndPpm)('area'); } catch (_) {}
        }
      } catch (_) {}
    }
    (function () {
      const a = onAdminLocationChange; onAdminLocationChange = function () { const r = a.apply(this, arguments); applyFixedAptArea('admin'); return r; };
      const c = onClientLocationChange; onClientLocationChange = function () { const r = c.apply(this, arguments); applyFixedAptArea('client'); return r; };
    })();

    // ===== إسكان اجتماعي: بيانات الأقساط (منفصلة عن المطلوب) =====
    const SOC_NOTE = 'المتبقي ده لا يشمل الدعم (نسبة/مبلغ الدعم) اللي البنك دفعه للمواطن. ولو اتعمل تنازل عن الوحدة، البنك بيطلب رد الدعم.';
    function socFmt(n) { return Number(n || 0).toLocaleString('ar-EG'); }
    function socCalc(total, paid, monthly, pct) {
      const rem = Math.max(0, total - paid), p = Number(pct) > 0 ? Number(pct) / 100 : 0;
      const yearly = []; let left = rem, k = 0;
      while (left > 0 && k < 60) { const part = Math.min(1, left); yearly.push(Math.round(monthly * 12 * part * Math.pow(1 + p, k))); left -= part; k++; }
      const sum = yearly.reduce(function (a, b) { return a + b; }, 0);
      return { remainingYears: rem, remaining: sum, yearly: yearly, transferable: paid >= 7 };
    }
    function socFixedLoc(p) { const e = document.getElementById(p === 'admin' ? 'propLocation' : 'clientLocation'); return !!e && FIXED90_APT.has(e.value); }
    function socHTML(si, price) {
      if (!si) return '';
      if (si.mode === 'cash' && si.paidYears !== undefined && si.paidYears !== null) return '<div class="border-2 rounded-xl p-2.5 text-[12px] font-black ' + (si.transferable ? 'bg-emerald-50 border-emerald-400 text-emerald-900' : 'bg-red-50 border-red-300 text-red-800') + '"> كاش • اتدفع: ' + socFmt(si.paidYears) + ' سنة • ' + (si.transferable ? ' قابل للتنازل' : ' غير قابل للتنازل (الحد الأدنى ٧ سنين)') + '</div>';
      if (si.mode === 'cash') return '<div class="bg-emerald-50 border-2 border-emerald-400 text-emerald-900 p-2.5 rounded-xl text-[12px] font-black"> كاش، خالصة وقابلة للتنازل</div>';
      const less = Number(price) > 0 && si.remaining < Number(price);
      return '<div class="bg-amber-50 border-2 border-amber-300 text-amber-950 p-2.5 rounded-xl text-[11px] font-bold space-y-1">' +
        '<div class="font-black text-amber-900">بيانات الأقساط</div>' +
        '<div>إجمالي سنين الأقساط: <span class="font-black">' + socFmt(si.totalYears) + '</span> • اتدفع: <span class="font-black">' + socFmt(si.paidYears) + '</span> • متبقي: <span class="font-black">' + socFmt(si.remainingYears) + ' سنة</span></div>' +
        '<div>القسط الشهري الحالي (آخر قسط): <span class="font-black">' + socFmt(si.monthly) + ' ج.م</span></div>' +
        (Number(si.increasePct) > 0 && si.yearly && si.yearly.length
          ? '<div class="text-slate-600">زيادة سنوية ' + socFmt(si.increasePct) + '٪ بدءاً من القسط الحالي ' + socFmt(si.monthly) + ' ج.م (يشمل الزيادات السابقة): ' + si.yearly.map(function (v, i) { return 'سنة ' + socFmt(i + 1) + ': ' + socFmt(v); }).join(' + ') + ' = ' + socFmt(si.remaining) + ' ج.م</div>'
          : '<div class="text-slate-600">' + socFmt(si.remainingYears) + ' سنين × ١٢ شهر × ' + socFmt(si.monthly) + ' = ' + socFmt(si.remaining) + ' ج.م</div>') +
        '<div class="text-navy-900 font-black">المتبقي من الأقساط: ' + socFmt(si.remaining) + ' ج.م</div>' +
        '<div class="text-emerald-800 font-black">الإجمالي الفعلي للشقة: ' + socFmt(si.remaining) + ' ج.م' + (less ? ' <span class="text-slate-500 font-bold">(أقل من المطلوب)</span>' : '') + '</div>' +
        '<div class="text-[10px] text-red-700 font-black"> ' + SOC_NOTE + '</div>' +
        '<div class="font-black ' + (si.transferable ? 'text-emerald-700' : 'text-red-700') + '">' + (si.transferable ? ' قابل للتنازل' : ' غير قابل للتنازل (الحد الأدنى ٧ سنين)') + '</div></div>';
    }
    function socRead(p) {
      const g = function (id) { const e = document.getElementById(p + id); return e ? (parseFloat(e.value) || 0) : 0; };
      const ie = document.getElementById(p + 'SocIncr'), yes = !!ie && ie.value === 'yes';
      const me = document.getElementById(p + 'SocMode');
      return { mode: me ? me.value : '', total: g('SocTotalYears'), paid: g('SocPaidYears'), monthly: g('SocMonthly'), pct: yes ? g('SocPct') : 0, yes: yes };
    }
    function socRecalc(p) {
      const r = socRead(p), c = socCalc(r.total, r.paid, r.monthly, r.pct);
      const pw = document.getElementById(p + 'SocPctWrap'); if (pw) pw.classList.toggle('hidden', !r.yes);
      const fl = document.getElementById(p + 'SocFields'); if (fl) fl.classList.toggle('hidden', r.mode !== 'inst');
      const out0 = document.getElementById(p + 'SocOut');
      const cw = document.getElementById(p + 'SocCashWrap'), cf = (r.mode === 'cash' && socFixedLoc(p));
      if (cw) cw.classList.toggle('hidden', !cf);
      if (r.mode !== 'inst') { if (out0) out0.innerHTML = r.mode === 'cash' ? (cf ? (document.getElementById(p + 'SocCashPaid').value !== '' ? socHTML(socData(p)) : '') : socHTML({ mode: 'cash' })) : ''; return; }
      const ry = document.getElementById(p + 'SocRemYears'); if (ry) ry.textContent = (r.total || r.paid) ? socFmt(c.remainingYears) + ' سنة' : '—';
      const out = document.getElementById(p + 'SocOut'); if (!out) return;
      if (!(r.total > 0 || r.paid > 0 || r.monthly > 0)) { out.innerHTML = ''; return; }
      const priceEl = document.getElementById(p + 'AptTotalPriceMirror');
      out.innerHTML = socHTML({ totalYears: r.total, paidYears: r.paid, remainingYears: c.remainingYears, monthly: r.monthly, increasePct: r.pct, yearly: c.yearly, remaining: c.remaining, transferable: c.transferable }, priceEl ? priceEl.value : 0) +
        (r.paid > r.total && r.total > 0 ? '<div class="text-[11px] font-black text-red-700 mt-1">السنين المدفوعة أكبر من إجمالي السنين، راجع الأرقام.</div>' : '');
    }
    function socData(p) {
      const box = document.getElementById(p + 'SocInstBox'); if (!box || box.classList.contains('hidden')) return null;
      const r = socRead(p);
      if (r.mode === 'cash') {
        if (!socFixedLoc(p)) return { mode: 'cash', transferable: true };
        const cp = document.getElementById(p + 'SocCashPaid'), pv = cp ? parseFloat(cp.value) : NaN;
        if (isNaN(pv)) return { mode: 'cash', transferable: false };
        return { mode: 'cash', paidYears: pv, transferable: pv >= 7 };
      }
      if (r.mode !== 'inst' || !(r.total > 0 || r.paid > 0 || r.monthly > 0)) return null;
      const c = socCalc(r.total, r.paid, r.monthly, r.pct);
      return { mode: 'inst', totalYears: r.total, paidYears: r.paid, remainingYears: c.remainingYears, monthly: r.monthly, annualIncrease: r.yes, increasePct: r.pct, yearly: c.yearly, remaining: c.remaining, transferable: c.transferable };
    }
    function socNeedsMode(p) {
      const box = document.getElementById(p + 'SocInstBox'), me = document.getElementById(p + 'SocMode');
      if (!box || box.classList.contains('hidden') || !me) return false;
      if (!me.value) return true;
      if (me.value === 'cash' && socFixedLoc(p)) { const cp = document.getElementById(p + 'SocCashPaid'); return !cp || cp.value === ''; }
      return false;
    }
    function socPayStatus(p, cur) {
      const d = socData(p); if (!d) return cur;
      return d.mode === 'cash' ? (d.transferable ? 'كاش، خالصة وقابلة للتنازل' : 'كاش (غير قابل للتنازل قبل ٧ سنين)') : 'بالتقسيط (إسكان اجتماعي — أقساط متبقية)';
    }
    function socToggle(p) {
      try {
        const cat = document.getElementById(p === 'admin' ? 'propCategory' : 'clientCategory').value;
        const sub = document.getElementById(p === 'admin' ? 'propSubcategory' : 'clientSubcategory').value;
        const on = (cat === 'apartments' && sub === 'الإسكان الاجتماعي');
        const box = document.getElementById(p + 'SocInstBox'); if (box) box.classList.toggle('hidden', !on);
        const pe = document.getElementById(p + 'AptTotalPriceMirror'), lb = pe && pe.previousElementSibling;
        if (lb) { if (!lb.dataset.orig) lb.dataset.orig = lb.textContent; lb.textContent = on ? '7. المطلوب (اللي هيستلمه البائع في إيده) (ج.م) *' : lb.dataset.orig; }
        const pm = document.getElementById(p + 'AptPayMode');
        if (pm && pm.parentNode) { pm.parentNode.style.display = on ? 'none' : ''; if (on && pm.value !== 'cash') { pm.value = 'cash'; try { window['on' + (p === 'admin' ? 'Admin' : 'Client') + 'AptPayModeChange'](); } catch (_) {} } }
        if (on) socRecalc(p);
      } catch (_) {}
    }
    function socLoad(p, item) {
      try {
        const si = item && item.socialInst;
        const set = function (id, v) { const e = document.getElementById(p + id); if (e) e.value = v; };
        set('SocMode', si ? (si.mode || 'inst') : '');
        set('SocCashPaid', si && si.mode === 'cash' && si.paidYears !== undefined ? si.paidYears : '');
        set('SocTotalYears', si ? si.totalYears : ''); set('SocPaidYears', si ? si.paidYears : ''); set('SocMonthly', si ? si.monthly : ''); set('SocIncr', si && si.annualIncrease ? 'yes' : 'no'); set('SocPct', si && si.increasePct ? si.increasePct : '');
        socToggle(p); socRecalc(p);
      } catch (_) {}
    }
    (function () {
      [['admin', 'Admin'], ['client', 'Client']].forEach(function (pp) {
        ['CategoryChange', 'SubcategoryChange', 'LocationChange'].forEach(function (k) {
          const nm = 'on' + pp[1] + k, fn = window[nm]; if (typeof fn !== 'function') return;
          window[nm] = function () { const r = fn.apply(this, arguments); socToggle(pp[0]); return r; };
        });
      });
    })();

    // القائمة المنسدلة المرنة للأقسام والبحث
    function toggleFlexibleMenuDrawer(forceState) {
      const drawer = document.getElementById('flexibleMenuDrawer');
      const chevron = document.getElementById('flexMenuChevron');
      if (!drawer) return;
      const shouldOpen = typeof forceState === 'boolean' ? forceState : drawer.classList.contains('hidden');
      drawer.classList.toggle('hidden', !shouldOpen);
      if (chevron) chevron.style.transform = shouldOpen ? 'rotate(180deg)' : 'rotate(0deg)';
    }

    function selectSectionFromDrawer(tab) {
      switchTab(tab);
      toggleFlexibleMenuDrawer(false);
    }

    // أيقونة تغيير الألوان الكلية للتطبيق
    function toggleThemePaletteDropdown() {
      const menu = document.getElementById('themePaletteDropdown');
      if (menu) menu.classList.toggle('hidden');
    }

    function applyAppTheme(themeName) {
      document.body.classList.remove('dark-mode', 'theme-light', 'theme-emerald', 'theme-sapphire', 'theme-burgundy', 'theme-royal', 'theme-ember');
      if (themeName === 'dark') {
        document.body.classList.add('dark-mode');
      } else if (themeName && themeName !== 'light') {
        document.body.classList.add(`theme-${themeName}`);
      } else {
        document.body.classList.add('theme-light');
      }
      localStorage.setItem('abuelhamd_app_theme', themeName);
      const menu = document.getElementById('themePaletteDropdown');
      if (menu) menu.classList.add('hidden');
    }

    document.addEventListener('click', (e) => {
      const menu = document.getElementById('themePaletteDropdown');
      if (menu && !menu.classList.contains('hidden') && !e.target.closest('#themePaletteDropdown') && !e.target.closest('[onclick*="toggleThemePaletteDropdown"]')) {
        menu.classList.add('hidden');
      }
    });

    // قائمة الإحصائيات المنسدلة والمرنة
    function toggleStatsDropdown() {
      const strip = document.getElementById('statsStrip');
      const chevron = document.getElementById('statsDropdownChevron');
      const label = document.getElementById('statsDropdownLabel');
      if (!strip) return;
      const isHidden = strip.classList.toggle('hidden');
      if (chevron) chevron.style.transform = isHidden ? 'rotate(0deg)' : 'rotate(180deg)';
      if (label) label.textContent = isHidden ? 'عرض الإحصائيات' : 'إخفاء الإحصائيات';
    }

    // تهيئة الألوان المحفوظة
    function initDarkMode() {
      const savedTheme = localStorage.getItem('abuelhamd_app_theme') || (localStorage.getItem('abuelhamd_dark_mode') === 'true' ? 'dark' : 'light');
      applyAppTheme(savedTheme);
    }
    for (let m = 37; m <= 44; m++) {
      LOCATION_META[`مجاورة ${m}`] = { area: 500, hint: "أراضي متميز تحت الترفيق — مقسمة إلى 4 أقساط سنوية", nonServiced4Inst: true };
    }

    var DEFAULT_CATALOG = {
        lands: {
          "أراضي متميز — مرفقة وخالصة الأقساط": [
            "مجاورة 3", "مجاورة 6", "مجاورة 7", "مجاورة 8", "مجاورة 9", "مجاورة 10",
            "شريط المطار - الطرح القديم", "شريط المطار - طرح بيت الوطن 2024",
            "214 فدان - الشمالية", "214 فدان - الوسطى", "214 فدان - الجنوبية"
          ],
          "أراضي متميز — غير مرفقة / تحت الترفيق": [
            "مجاورة 11", "مجاورة 12", "مجاورة 13", "مجاورة 14", "مجاورة 15", "مجاورة 16", "مجاورة 17",
            "مجاورة 37", "مجاورة 38", "مجاورة 39", "مجاورة 40", "مجاورة 41", "مجاورة 42", "مجاورة 43", "مجاورة 44"
          ],
          "أراضي بيت الوطن — أكثر تميزاً": [
            "مجاورة 18", "مجاورة 19", "مجاورة 20", "مجاورة 21"
          ],
          "أراضي بيت الوطن — الحي الثامن": [
            "الحي الثامن - منطقة A", "الحي الثامن - منطقة B", "الحي الثامن - منطقة C", "الحي الثامن - منطقة D"
          ],
          "أراضي بيت الوطن": [
            "منطقة الـ 127 فدان"
          ],
          "أراضي أكثر تميزاً — منطقة النخيل": [
            "منطقة النخيل"
          ],
          "أراضي الإسكان المتوسط — غير مرفقة": [
            "مجاورة 22", "مجاورة 23",
            "مجاورة 24", "مجاورة 25", "مجاورة 45", "مجاورة 46", "مجاورة 47", "مجاورة 48", "مجاورة 49"
          ],
          "أراضي الإسكان الاجتماعي والمتوسط — مرفقة": [
            "مجاورة 26", "مجاورة 27", "مجاورة 28", "مجاورة 29", "مجاورة 30",
            "مجاورة 31", "مجاورة 32", "مجاورة 33", "مجاورة 34", "مجاورة 35"
          ]
        },
        apartments: {
          "الإسكان الاجتماعي": [
            "إسكان قومي",
            "إسكان اجتماعي الحي الأول - عماير القاهرة",
            "عماير عثمان - الحي الأول",
            "عمارات الشرطة والنيابة",
            "عماير الشريف",
            "عماير البندق",
            "منطقة 138 عمارة",
            "منطقة الـ 50 عمارة",
            "منطقة 41 عمارة",
            "عماير مجاورة 36"
          ],
          "المستثمر الصغير": [
            "المستثمر الصغير القديم",
            "المستثمر الصغير الجديد"
          ],
          "إسكان متميز فيلات": [
            "فيلات المجاورات",
            "فيلات شريط المطار",
            "فيلات منطقة 214 فدان",
            "فيلات 127 فدان",
            "فيلات النخيل",
            "فيلات الحي الأول",
            "فيلات الحي الثالث",
            "فيلات 55 فدان"
          ],
          "وحدات الإسكان المتوسط بالمجاورات": [
            "مجاورة 26", "مجاورة 27", "مجاورة 28", "مجاورة 29", "مجاورة 30",
            "مجاورة 31", "مجاورة 32", "مجاورة 33", "مجاورة 34", "مجاورة 35"
          ]
        },
        compounds: {
          "شركة ABC العقارية": [
            "مجاورة 1 - كمبوند جاردن سيتي 4",
            "كمبوند جاردن سيتي 1",
            "كمبوند جاردن سيتي 2",
            "كمبوند جاردن سيتي 3",
            "كمبوند بي جاردن"
          ],
          "شركة ابني": [
            "مجاورة 5 - كمبوند كنان (شركة ابني)",
            "كمبوند جرين أفينيو (شركة ابني)"
          ],
          "شركة حراء": [
            "كمبوند ريتاج 2",
            "كمبوند ريتاج 3"
          ],
          "شركة سيدرا": [
            "كمبوند جوانا (شركة سيدرا)",
            "كمبوند جوانا إسكوير (شركة سيدرا)"
          ],
          "كمبوندات أخرى": [
            "مجاورة 4 - كمبوند روتس",
            "كمبوند سوكابيتال",
            "كمبوند توكاسا",
            "كمبوند لافيلا",
            "كمبوند سيليا",
            "كمبوند فينيسيا",
            "كمبوند ساوث هيلز"
          ]
        },
        houses: {
          "منازل الإسكان الاجتماعي والمتوسط": [
            "ابني بيتك - مرحلة أولى",
            "ابني بيتك - مرحلة ثانية",
            "ابني بيتك - مرحلة ثالثة",
            "المنازل العائلية - عائلي أول",
            "المنازل العائلية - عائلي ثاني",
            "إسكان اجتماعي أول",
            "إسكان اجتماعي 2",
            "إسكان اجتماعي 3",
            "إسكان عمارات"
          ],
          "منازل الإسكان المتميز والفيلات": [
            "الاقتصادي المتميز",
            "فيلات الحي الأول",
            "فيلات الحي الثالث",
            "فيلات منطقة 55 فدان",
            "فيلات منطقة 127 فدان",
            "فيلات المجاورات",
            "فيلات شريط المطار",
            "فيلات منطقة 214 فدان"
          ],
          "المنازل الأكثر تميزاً": [
            "فيلات منطقة النخيل"
          ]
        },
        malls: {
          "محلات تجارية": mallsList,
          "مكاتب إدارية": mallsList,
          "عيادات طبية": mallsList
        },
        factories: {
          "مصانع المنطقة الصناعية": [
            "منطقة المصانع",
            "المنطقة الصناعية - أراضي صناعية"
          ],
          "المخازن": [
            "منطقة المخازن",
            "مخازن المنطقة الصناعية / الحديثة"
          ]
        }
      };

    /* ===== v487 — مصدر واحد للاختيارات: الأقسام (سيرفر) + التصنيفات الفرعية + المناطق + المولات =====
       مفيش أي قايمة اختيارات مكتوبة في الكود بعد كده: كل القوايم تتولد من getCatalog() وقت العرض. */
    var TAXO_DATA = null;   /* public_kv.abuelhamd_taxonomy  {sectionKey:{sub:{...}}} */
    var TAXO_MALLS = null;  /* أسماء المولات من abuelhamd_malls */
    function taxoSectionKeys() {
      try {
        var c = hiddenSections && hiddenSections.__custom;
        if (c && Array.isArray(c.order) && c.order.length) {
          var d = c.deleted || {};
          var ord = c.order.filter(function (k) { return !d[k]; });
          if (ord.length) return ord;
        }
      } catch (e) {}
      try { if (window.__SERVER_SECTIONS && window.__SERVER_SECTIONS.length) return window.__SERVER_SECTIONS.map(function (s) { return s.k; }).filter(Boolean); } catch (e) {}
      return MANAGED_SECTIONS_META.map(function (s) { return s.key; });
    }
    function taxoSectionLabel(k) {
      try { if (TAXO_DATA && TAXO_DATA._labels && TAXO_DATA._labels[k]) return TAXO_DATA._labels[k]; } catch (e) {}
      try { var c = hiddenSections && hiddenSections.__custom;
        if (c && c.sections && c.sections[k] && c.sections[k].label) return c.sections[k].label; } catch (e) {}
      try { if (window.__SERVER_SECTIONS) { var f = window.__SERVER_SECTIONS.filter(function (s) { return s && s.k === k; })[0]; if (f && f.label) return f.label; } } catch (e) {}
      var m = MANAGED_SECTIONS_META.filter(function (s) { return s.key === k; })[0];
      return m ? m.label : k;
    }
    function getCatalog() {
      var out = {};
      var keys = taxoSectionKeys();
      keys.forEach(function (k) {
        var subs = (TAXO_DATA && TAXO_DATA[k]) ? TAXO_DATA[k] : (DEFAULT_CATALOG[k] || {});
        if (!TAXO_DATA && !DEFAULT_CATALOG[k]) return;            /* قسم معلومات (خريطة/معالم/أخبار) مش تصنيف عقار */
        out[k] = {};
        Object.keys(subs || {}).forEach(function (s) { out[k][s] = (subs[s] || []).slice(); });
      });
      /* أي قسم في المصدر مش في قايمة الأقسام يفضل موجود */
      Object.keys(DEFAULT_CATALOG).forEach(function (k) { if (!out[k]) out[k] = JSON.parse(JSON.stringify(DEFAULT_CATALOG[k])); });
      if (TAXO_DATA) Object.keys(TAXO_DATA).forEach(function (k) { if (k.charAt(0) !== '_' && !out[k]) out[k] = JSON.parse(JSON.stringify(TAXO_DATA[k])); });
      /* المولات: أي اسم مول في القايمة يظهر لوحده كمنطقة تحت تصنيفات المولات */
      var malls = (TAXO_MALLS && TAXO_MALLS.length) ? TAXO_MALLS : ((typeof mallsList !== 'undefined' && mallsList) ? mallsList : []);
      if (malls.length && out.malls) {
        Object.keys(out.malls).forEach(function (s) {
          out.malls[s] = out.malls[s] || [];
          malls.forEach(function (m) { if (m && out.malls[s].indexOf(m) === -1) out.malls[s].push(m); });
        });
      }
      return out;
    }


    function compInstFields(p) {
      const n = id => parseFloat(document.getElementById(p + id)?.value) || 0;
      const freq = document.getElementById(p + 'CompFreq').value;
      if (freq === 'كاش') return { remInstallments: 0, duration: '' };
      const priceEl = document.getElementById(p === 'admin' ? 'propTotalPrice' : 'clientTotalPrice');
      const total = parseFloat(priceEl?.value) || 0;
      const saleType = document.getElementById(p + 'CompSaleType')?.value || 'new';
      const downPayment = n('CompDownPayment'), years = n('CompYears');
      const paidCount = saleType === 'resale' ? n('CompPaidCount') : 0;
      const rs = computeResaleSchedule(total, downPayment, years, freq, paidCount);
      return {
        saleType,
        downPayment,
        years,
        instValue: rs.singleVal,
        lastInstValue: rs.lastVal,
        instCount: rs.count,
        paidCount: rs.paidN,
        paidAmount: rs.paidAmount,
        remainingAmount: rs.remainingAmount,
        remainingCount: rs.remainingCount,
        remainingYears: rs.remainingYears
      };
    }
    function compSyncInst(p) {
      const catEl = document.getElementById(p === 'admin' ? 'propCategory' : 'clientCategory');
      const priceEl = document.getElementById(p === 'admin' ? 'propTotalPrice' : 'clientTotalPrice');
      const g = document.getElementById(p + 'CompInstGroup');
      const note = document.getElementById(p + 'CompTotalNote');
      if (!catEl || !priceEl || !g) return;
      const freq = document.getElementById(p + 'CompFreq').value;
      const inst = catEl.value === 'compounds' && freq !== 'كاش';
      g.classList.toggle('hidden', !inst);
      priceEl.readOnly = false; priceEl.classList.remove('bg-slate-200');
      if (!inst) { if (note) note.textContent = ''; return; }
      const saleType = document.getElementById(p + 'CompSaleType')?.value || 'new';
      document.querySelectorAll('[data-comp-resale="' + p + '"]').forEach(el => el.classList.toggle('hidden', saleType !== 'resale'));
      const n = id => parseFloat(document.getElementById(p + id)?.value) || 0;
      const total = parseFloat(priceEl.value) || 0;
      const downPayment = n('CompDownPayment'), years = n('CompYears');
      const paidCount = saleType === 'resale' ? n('CompPaidCount') : 0;
      const rs = computeResaleSchedule(total, downPayment, years, freq, paidCount);
      const fmt = v => Math.round(v).toLocaleString('ar-EG');
      if (note) {
        if (total > 0 && years > 0) {
          note.textContent = 'القسط: ' + fmt(rs.singleVal) + ' ج.م × ' + rs.count + ' قسط (' + freq + ')' +
            (rs.lastVal !== rs.singleVal ? ' (القسط الأخير: ' + fmt(rs.lastVal) + ' ج.م)' : '') +
            (saleType === 'resale'
              ? ' • المدفوع حتى الآن: ' + fmt(rs.paidAmount) + ' ج.م • المتبقي: ' + fmt(rs.remainingAmount) + ' ج.م (' + rs.remainingCount + ' قسط / حوالي ' + rs.remainingYears + ' سنة)'
              : ' • المتبقي بعد المقدم: ' + fmt(rs.remainingAmount) + ' ج.م');
        } else {
          note.textContent = 'أدخل السعر الإجمالي والمقدم والمدة ليُحسب القسط تلقائيًا';
        }
      }
    }

    /* ٦٩٣: DEFAULT_PROPERTIES (بيانات إعلانات وهمية) اتشالت — كانت كود ميت مش مستخدم. */

    const DEFAULT_NEWS = [
      {
        id: 'news-1',
        tag: 'أخبار جهاز المدينة',
        title: 'متابعة مستمرة لأعمال الترفيق والطرق بالمجاورات الجديدة بمدينة سوهاج الجديدة',
        body: 'يواصل جهاز تنمية مدينة سوهاج الجديدة تنفيذ شبكات المياه والصرف والطرق بالمجاورات المتميزة والمتوسطة تمهيداً للتسليم.',
        date: new Date().toLocaleDateString('ar-EG'),
        urgent: false
      }
    ];

    const ADMIN_PIN_KDF = { salt: 'c4a82004c7718bd0d32edd637f10d2a8', hash: 'db5f5db03f319618f4f8498abab111e37b358063f2f27d0c53629eb2858a48de', iter: 200000 };
    function adminHexToU8(h) { return Uint8Array.from(h.match(/../g).map(x => parseInt(x, 16))); }
    async function adminPinDerive(pin, saltHex, iter) {
      const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
      const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: adminHexToU8(saltHex), iterations: iter }, key, 256);
      return Array.from(new Uint8Array(bits)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    function adminPinStored() { try { return JSON.parse(localStorage.getItem('abuelhamd_pin_kdf') || 'null') || ADMIN_PIN_KDF; } catch (_) { return ADMIN_PIN_KDF; } }
    async function adminOwnerPinOk(pin) { const k = adminPinStored(); return (await adminPinDerive(pin, k.salt, k.iter)) === k.hash; }
    const DEFAULT_ADMINS = [
      { id: 'admin-owner', name: 'أ / محمد علي أبوالحمد', role: 'مدير المكتب (المالك)', isOwner: true }
    ];

    /* v434: ترتيب الرئيسية بتاريخ النشر (createdAt) مش بتاريخ آخر تعديل (_ts) */
    function __pubT(x) { const a = Number(x && x.createdAt); if (isFinite(a) && a > 0) return a; const b = Number(x && x._ts); return isFinite(b) ? b : 0; }
    /* ===== 1046: السعر ما يوصلش للزائر في الداتا (مش في العرض بس) =====
       نفس مفاتيح السعر اللي custgate بيشيلها. البوابة البصرية كانت بتخفي الرقم،
       لكن totalPrice كان فاضل في __props وفي النسخة المحفوظة على الجهاز.
       البوابة واحدة: window.priceVisible() — نفس شرط الكروت. جهاز الإدارة مستثنى
       عشان البانل ما يفتحش على سعر فاضي. */
    var __PRICE_KEYS_1046 = ['totalPrice', 'price', 'pricePerMeter', 'unitTotal', 'cashAmount'];
    function __priceMaySee1046() {
      try { return !!(window.priceVisible && window.priceVisible()); } catch (e) { return true; }
    }
    function __priceAdminDevice1046() {
      try { return document.documentElement.classList.contains('adm-on') || localStorage.getItem('abuelhamd_admin_device') === '1'; } catch (e) { return true; }
    }
    function __priceGuardOn1046() { return !__priceMaySee1046() && !__priceAdminDevice1046(); }
    function __stripPrices1046(o) {
      if (!o || typeof o !== 'object') return false;
      var hit = false, i, k;
      if (Array.isArray(o)) { for (i = 0; i < o.length; i++) { if (__stripPrices1046(o[i])) hit = true; } return hit; }
      for (k = 0; k < __PRICE_KEYS_1046.length; k++) { var f = __PRICE_KEYS_1046[k]; if (f in o) { try { delete o[f]; } catch (e) { o[f] = undefined; } hit = true; } }
      for (k in o) { if (o[k] && typeof o[k] === 'object') { if (__stripPrices1046(o[k])) hit = true; } }
      return hit;
    }
    /* 1072: القارئ ده كان بينزع السعر من الذاكرة كل مرة حد يناديه. بقى بيقرا بس. */
    window.__priceGuard1046 = function () { try { var n = 0, i; for (i = 0; i < properties.length; i++) { var p = properties[i]; if (p && (('totalPrice' in p) || ('price' in p))) n++; } return { on: __priceGuardOn1046(), withPrice: n, of: properties.length }; } catch (e) { return { on: false }; } };
    /* 1046b: النسخة المحفوظة على الجهاز بعد نزع السعر مش مصدر لصاحب حق —
       لو الحساب بقى شغّال (عميل مسجل/ذهبي) نمسحها قبل القراية عشان الجلب يرجع بالأسعار.
       من غير كده اللي بيسجّل من بوابة السعر بيشوف «حسب الإعلان» بدل الرقم. */
    try {
      /* 1072: أي جهاز عليه علامة «الكاش متنزوع السعر» بيتصلح مهما كانت حالته — الكاش المتضرر أسوأ من الفاضي */
      if (localStorage.getItem('abuelhamd_props_pv1046') === '0') {
        localStorage.removeItem('abuelhamd_properties');
        localStorage.removeItem('abuelhamd_props_sent');
        localStorage.removeItem('abuelhamd_props_pv1046');
      }
    } catch (e) { }
    let properties = JSON.parse(localStorage.getItem('abuelhamd_properties') || 'null') || [];
    /* 1072: كاش قديم من غير أي سعر (نسخة سابقة كانت بتنزع السعر وتكتبه) — بنسقطه عشان الجلب يرجّعه بالأسعار.
       من غير كده العميل بيسجّل دخول على كاش أعمى ويفضل يشوف «حسب الإعلان». */
    try {
      if (properties.length) {
        var _wp = 0, _pi;
        for (_pi = 0; _pi < properties.length; _pi++) { var _pp = properties[_pi]; if (_pp && (('totalPrice' in _pp) || ('price' in _pp))) { _wp++; } }
        if (!_wp) {
          localStorage.removeItem('abuelhamd_properties');
          localStorage.removeItem('abuelhamd_props_sent');
          localStorage.removeItem('abuelhamd_props_pv1046');
          properties = [];
        }
      }
    } catch (eH) { }
    /* 1046: نسخة الجهاز القديمة كانت فيها أسعار — الزائر بنشيلها ونكتب النسخة النضيفة */
    /* 1072: ممنوع نزع السعر من الذاكرة أو من الكاش. الإخفاء عن الزائر بيحصل في الكارت نفسه
       (priceVisible) — نزع السعر من الداتا كان بيدمّر أسعار العميل المسجل عند أي تحميل قبل التحقق. */
    try { window.__props = properties; } catch (e) { }
    try { propsSnapSet(properties); } catch (e) { }
    /* v600 (١٦ ديسمبر): البانل بيضيف عرض أسهم كإعلان «فرصة» — نفس مسار حفظ الإعلانات الموجود */
    window.__sohagAddOffer = function (rec) {
      try {
        properties.unshift(rec);
        var ok = safeSaveStorage('abuelhamd_properties', properties);
        try { updateStats(); } catch (e) {}
        try { handleSearchFilter(); } catch (e) {}
        return !!ok;
      } catch (e) { return false; }
    };
    window.__sohagUploadPhoto = function (blob) { try { return uploadPhotoToCloud(blob); } catch (e) { return Promise.resolve(null); } };
    window.__sohagPropsList = function () {
      try { return properties.map(function (p) { return { id: p.id, title: p.title, category: p.category, subcategory: p.subcategory, location: p.location, createdAt: p.createdAt, opportunity: p.opportunity, offer: p.offer || null, hidden: !!p.hidden, sold: !!p.sold }; }); } catch (e) { return []; }
    };
    window.__sohagAdminRpc = function (fn, body) { try { return adminRpc(fn, body); } catch (e) { return Promise.reject(e); } };
    window.__props = properties;
    window.__propsLoading = !localStorage.getItem('abuelhamd_properties');
    /* v459: شبكة أمان — الأقسام الفاضية ما تفضلش «جاري تحميل العروض» للأبد لو التحميل اتأخر أو فشل */
    setTimeout(function () { if (window.__propsLoading && window.__propsState !== 'loading') { window.__propsLoading = false; try { handleSearchFilter(); } catch (_) {} } }, 4000);

    /* 1204: حالة تحميل صريحة — loading / ready / empty / error.
       العلَم بيتحدد في كل نهاية جلب (نجح / رجع فاضي / فشل)، مش من عدد العروض.
       مفيش سبينر صامت، ومفيش «مفيش عروض» كذّابة. */
    (function () {
      if (window.__propsState1204) return;
      window.__propsState1204 = 1;
      if (!window.__propsState) window.__propsState = 'loading';

      function gridEl() { return document.getElementById('propertiesGrid'); }
      function hasCard() { try { return document.querySelectorAll('article[data-pid]').length > 0; } catch (e) { return false; } }
      function spinnerHTML() { return '<div data-loadmsg1204="loading" class="col-span-full bg-white p-10 rounded-3xl border border-slate-200 text-center text-sm font-black text-slate-500">جاري تحميل العروض...</div>'; }
      function boxHTML(title, sub, reason) {
        return '<div class="col-span-full bg-white p-8 rounded-3xl border border-slate-200 text-center space-y-3">'
          + '<div class="text-sm font-black" style="color:#0b1626">' + title + '</div>'
          + (sub ? '<div class="text-xs font-bold" style="color:#334155">' + sub + '</div>' : '')
          + (reason ? '<div class="text-[11px] font-bold break-words" style="color:#b91c1c" dir="auto">' + (window.__arErr976 ? window.__arErr976(reason) : 'مش قادر أوصل للسيرفر — جرّب تاني') + '</div>' : '')
          + '<button type="button" onclick="window.__retryProps1204()" class="inline-flex items-center gap-2 bg-navy-900 hover:bg-navy-800 text-gold-400 text-xs font-black px-4 py-2 rounded-xl cursor-pointer"><i class="fa-solid fa-rotate-right"></i> جرّب تاني</button>'
          + '</div>';
      }
      window.__propsBox1204 = function (kind, reason) {
        try {
          if (hasCard()) return;
          var g = gridEl(); if (!g) return;
          if (g.getAttribute('data-loadmsg1204') === kind) return;
          g.setAttribute('data-loadmsg1204', kind);
          if (kind === 'error') g.innerHTML = boxHTML('تعذّر تحميل العروض', 'البيانات موصلتش من السيرفر.', String(reason || '').slice(0, 140));
          else g.innerHTML = boxHTML('التحميل بياخد وقت أطول من المعتاد', 'لسه مفيش عروض ظاهرة — غالباً الشبكة بطيئة.');
          try { var __sm = document.getElementById('sohagModal'); if (__sm && getComputedStyle(__sm).display !== 'none') { if (typeof window.sohagClose === 'function') window.sohagClose(); else __sm.style.display = 'none'; } } catch (e0) {}
        } catch (e) {}
      };
      function settle(err) {
        try {
          var kv = window.__kvLast1204 || null;
          var failed = err || (kv && kv.ok === 0 ? kv.err : null);
          var has = (typeof properties !== 'undefined' && properties && properties.length > 0);
          window.__propsLoading = false;              /* مهم: السبينر ما يفضلش شغال لو الجلب فشل */
          window.__propsState = has ? 'ready' : (failed ? 'error' : 'empty');
          /* 976: __propsReady للنجاح بس — كان بيتحط دايمًا فالفشل كان بيطلع «لا توجد عروض» */
          window.__propsReady = (window.__propsState === 'ready') ? 1 : 0;
          if (failed) window.__propsError1204 = String(failed);
          try { handleSearchFilter(); } catch (e) {}
          if (window.__propsState === 'error') window.__propsBox1204('error', failed);
        } catch (e) {}
      }
      /* 1204ب: initCloudSync بياكل الخطأ جوه — فبنسجّل نتيجة طلب الخصائص بنفسنا عشان نعرف فشل فعلاً ولا لأ */
      try {
        var __of = window.fetch;
        if (__of && !window.__fetchWrap1204) {
          window.__fetchWrap1204 = 1;
          window.fetch = function (input, init) {
            var u = typeof input === 'string' ? input : ((input && input.url) || '');
            var __init2 = init, __ac = null;
            try {
              if (typeof AbortController !== 'undefined' && !(init && init.signal)) {
                __ac = new AbortController();
                __init2 = (init && typeof init === 'object') ? Object.assign({}, init, { signal: __ac.signal }) : { signal: __ac.signal };
                setTimeout(function () { try { __ac.abort(); } catch (e0) {} }, 30000);
              }
            } catch (e0) {}
            var pr = (__init2 === init) ? __of.apply(this, arguments) : __of.call(this, input, __init2);
            if (u.indexOf('public_kv') !== -1 || u.indexOf('abuelhamd_properties') !== -1) {
              try {
                pr.then(function (r) {
                  if (r && r.ok) window.__kvLast1204 = { ok: 1 };
                  else window.__kvLast1204 = { ok: 0, err: 'HTTP ' + (r && r.status) };
                }, function (e) { window.__kvLast1204 = { ok: 0, err: (e && e.name === 'AbortError') ? 'انتهت مهلة التحميل (٣٠ ثانية)' : ((e && e.message) || 'network') }; });
              } catch (e2) {}
            }
            return pr;
          };
        }
      } catch (e) {}
      window.__propsSettle1204 = settle;
      window.__retryProps1204 = function () {
        try {
          var g = gridEl();
          if (g) { g.removeAttribute('data-loadmsg1204'); g.innerHTML = spinnerHTML(); }
          window.__propsState = 'loading';
          window.__propsLoading = true;
          var c = document.getElementById('resultsCounter'); if (c) c.textContent = 'بيحمّل…';
          [12000,20000].forEach(function(ms){ setTimeout(function(){ if (window.__propsState==='loading' && !document.querySelector('#propertiesGrid article[data-pid]')) window.__propsBox1204('slow'); }, ms); });
        } catch (e) {}
        var fn = window.__initCloudSync1204;
        if (!fn) { try { location.reload(); } catch (e) {} return; }
        var pr;
        try { pr = fn(); } catch (e) { settle((e && e.message) || e); return; }
        if (pr && pr.then) pr.then(function () { settle(null); }, function (e) { settle((e && e.message) || e); });
        else settle(null);
      };
      try {
        var __orig = window.initCloudSync;
        if (typeof __orig === 'function' && !window.__initCloudSync1204) {
          window.__initCloudSync1204 = __orig;
          window.initCloudSync = function () {
            window.__propsState = 'loading';
            window.__kvLast1204 = null;
            var r;
            try { r = __orig.apply(this, arguments); }
            catch (e) { settle((e && e.message) || e); throw e; }
            if (r && r.then) {
              return r.then(function (v) { settle(null); return v; }, function (e) { settle((e && e.message) || e); throw e; });
            }
            settle(null); return r;
          };
        }
      } catch (e) {}
      setTimeout(function () { if (window.__propsState === 'loading' && !hasCard()) window.__propsBox1204('slow'); }, 12000);
      setTimeout(function () { if (window.__propsState === 'loading' && !hasCard()) window.__propsBox1204('slow'); }, 20000);
    })();

    /* 1204د: الكروت اللي على وشك تظهر تتحمّل قبل ما المستخدم يوصلها.
       الـlazy بيسيب اللي بيعدّي بسرعة من غير تحميل، والكارت بيبان فاضي لحد ما يرجع له.
       هنا بنحمّل نطاق شاشة ونص حوالين الـviewport بعد ما التمرير يهدى (debounce 150ms — مش لكل فريم)،
       وبنحط ساعة أمان ٣ ثواني لأي صورة ظاهرة في الشاشة ولسه ما نزلتش. مش بنحمّل الـ٣٤ كلهم مرة واحدة. */
    (function () {
      if (window.__imgNear1204) return;
      window.__imgNear1204 = 1;
      var t = null;

      function force(im) {
        try {
          if (!im) return;
          if (!im.getAttribute('src') && im.getAttribute('data-src')) im.setAttribute('src', im.getAttribute('data-src'));
          if (im.getAttribute('loading') === 'lazy') im.setAttribute('loading', 'eager');
        } catch (e) {}
      }
      function arm(im) {
        try {
          if (!im || im.__w1204) return;
          im.__w1204 = 1;
          setTimeout(function () {
            try { if (!im.complete || im.naturalWidth === 0) force(im); } catch (e) {}
          }, 3000);
        } catch (e) {}
      }
      function sweep() {
        try {
          var vh = window.innerHeight || 800;
          var hosts = document.querySelectorAll('[data-slide-prop]');
          for (var i = 0; i < hosts.length; i++) {
            var h = hosts[i], r = h.getBoundingClientRect();
            if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) continue;
            var pid = h.getAttribute('data-slide-prop');
            var im = h.querySelector('[data-card-slide="' + pid + '-0"]') || h.querySelector('img');
            force(im);
            if (r.bottom > 0 && r.top < vh) arm(im);
          }
        } catch (e) {}
      }
      function onScroll() { clearTimeout(t); t = setTimeout(sweep, 150); }
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('scrollend', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
      setTimeout(sweep, 1500);
      window.__imgSweep1204 = sweep;
    })();
    let pendingSubmissions = JSON.parse(localStorage.getItem('abuelhamd_pending') || 'null') || [];
    /* ٧١٨: الزائر ميشوفش DEFAULT_NEWS أبدًا — لو مفيش أخبار متزامنة القسم يعرض «جاري تحميل الأخبار»
       لحد ما المزامنة توصل، وساعتها renderNews() بيرسم الأخبار الحقيقية. */
    let newsItems = JSON.parse(localStorage.getItem('abuelhamd_news') || 'null') || [];
    let adminAccounts = JSON.parse(localStorage.getItem('abuelhamd_admins') || 'null') || DEFAULT_ADMINS;
    let adminActivityLogs = JSON.parse(localStorage.getItem('abuelhamd_logs') || 'null') || [];
    let hiddenSections = JSON.parse(localStorage.getItem('abuelhamd_hidden_sections') || 'null') || {};
    /* v452 — الإظهار/الإخفاء من السيرفر (public_kv.sections).
       fail-open: أي فشل في القراءة = كل الأقسام زي ما هي (مفيش قسم يختفي بسبب عطل).
       التجربة بـ ?secsrv=1 لحد ما المالك يوافق، وبعدها يبقى السلوك الافتراضي. */
    /* v460: ترتيب الأقسام في الـDOM — أنكور حقيقي: العنصر اللي قبل أول زر قسم في نفس الأب.
       (الكود القديم كان بيدور على زر data-section-key="latest" جوه الدرج، وده مش موجود أصلاً،
        فكان الترتيب ما بيتطبقش في الدرج خالص.) */
    window.__reorderSectionDom = function (keys) {
      try {
        if (!Array.isArray(keys) || !keys.length) return false;
        var want = keys.filter(Boolean);
        function reorder(host, btns) {
          if (!host || !btns || btns.length < 2) return;
          var map = {}, seen = {};
          btns.forEach(function (b) { var k = b.getAttribute('data-section-key'); if (k && !seen[k]) { seen[k] = 1; map[k] = b; } });
          var rest = Object.keys(seen).filter(function (k) { return want.indexOf(k) === -1; });
          var order = want.concat(rest);
          /* v461: بنحط علامة في مكان كل زر قسم الأول، وبعدين ننقل الأزرار جوه علاماتها.
             كده أي عنصر تاني في نفس الأب (سوق الجملة، وحدات بالتقسيط، طلبات العملاء…) ما بيتزحش خالص. */
          var holders = btns.map(function (s) { var h = document.createComment('secslot'); host.insertBefore(h, s); return h; });
          order.forEach(function (k, i) {
            var b = map[k];
            if (b && holders[i]) host.insertBefore(b, holders[i]);
          });
          holders.forEach(function (h) { if (h.parentNode) h.parentNode.removeChild(h); });
        }
        var tabProbe = document.getElementById('tab-lands') || document.querySelector('[id^="tab-"][data-section-key]');
        if (tabProbe && tabProbe.parentNode) reorder(tabProbe.parentNode, Array.prototype.slice.call(tabProbe.parentNode.querySelectorAll('[data-section-key]')));
        var drProbe = document.querySelector('[onclick^="selectSectionFromDrawer"]');
        if (drProbe && drProbe.parentNode) reorder(drProbe.parentNode, Array.prototype.slice.call(drProbe.parentNode.querySelectorAll('[data-section-key]')));
        return true;
      } catch (e) { return false; }
    };
    window.__applyServerSections = function (list) {
      try {
        if (!Array.isArray(list) || !list.length) return false;
        var changed = false;
        list.forEach(function (s) {
          if (!s || !s.k) return;
          if (s.hidden) { if (hiddenSections[s.k] !== true) { hiddenSections[s.k] = true; changed = true; } }
          else if (hiddenSections[s.k]) { delete hiddenSections[s.k]; changed = true; }
        });
        /* الترتيب: قائمة السيرفر هي المرجع (التابات + درج الأقسام + كروت الرئيسية) */
        var keys = list.map(function (x) { return x && x.k; }).filter(Boolean);
        if (keys.length) {
          if (!hiddenSections.__custom || typeof hiddenSections.__custom !== 'object') hiddenSections.__custom = { v: 1, order: [], sections: {}, cat: {}, deleted: {} };
          var c = hiddenSections.__custom;
          if (!Array.isArray(c.order) || c.order.join('|') !== keys.join('|')) { c.order = keys; changed = true; }
        }
        if (changed) {
          try { if (window.__sec2 && window.__sec2.apply) window.__sec2.apply(); } catch (e) {}
          try { if (typeof applySectionVisibilityUI === 'function') applySectionVisibilityUI(); } catch (e) {}
          /* الترتيب في الـDOM نفسه: شريط التابات + درج الأقسام (v460) */
          try {
            var keysInOrder = (hiddenSections.__custom && hiddenSections.__custom.order) || keys;
            window.__reorderSectionDom(keysInOrder);
          } catch (e) {}
          try { if (window.__sec2 && window.__sec2.render) window.__sec2.render(); } catch (e) {}
          try { if (window.__home && window.__home.render) window.__home.render(); } catch (e) {}
          /* v462: أي رسم متأخر (sec2/home) ممكن يرجّع عنصر مخفي ظاهر أو يلخبط الترتيب —
             بنعيد تأكيد الإخفاء ثم الترتيب كذا مرة. الإخفاء الأول دايماً قبل الترتيب. */
          [0, 400, 1500].forEach(function (ms) {
            setTimeout(function () {
              try { if (typeof applySectionVisibilityUI === 'function') applySectionVisibilityUI(); } catch (e) {}
              try { window.__reorderSectionDom((hiddenSections.__custom && hiddenSections.__custom.order) || keys); } catch (e) {}
            }, ms);
          });
        }
        return true;
      } catch (e) { return false; }
    };
    (function () {
      var on = false;
      try { on = (new URLSearchParams(location.search).get('secsrv') === '1'); } catch (e) {}
      if (!on) return;
      try {
        fetch('https://ddjdejmzuucdbsprigbz.supabase.co/rest/v1/rpc/public_sections', {
          method: 'POST',
          headers: { apikey: 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE', Authorization: 'Bearer sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE', 'Content-Type': 'application/json' },
          body: '{}'
        }).then(function (r) { if (!r.ok) throw new Error('http'); return r.json(); })
          .then(function (list) { window.__applyServerSections(list); })
          .catch(function () { /* fail-open */ });
      } catch (e) {}
    })();
    /* v487: تحميل المصدر الواحد للاختيارات (تصنيفات فرعية + مناطق) — fail-open */
    (function () {
      try {
        fetch('https://ddjdejmzuucdbsprigbz.supabase.co/rest/v1/public_kv?select=value&key=eq.abuelhamd_taxonomy', {
          headers: { apikey: 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE', Authorization: 'Bearer sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE' }
        }).then(function (r) { return r.ok ? r.json() : null; })
          .then(function (rows) {
            if (rows && rows[0] && rows[0].value) { TAXO_DATA = rows[0].value; }
            try { fillCategorySelects(); } catch (e) {}
            try { if (typeof onAdminCategoryChange === 'function' && document.getElementById('propCategory')) onAdminCategoryChange(); } catch (e) {}
            try { if (typeof onClientCategoryChange === 'function' && document.getElementById('clientCategory')) onClientCategoryChange(); } catch (e) {}
            try { if (typeof renderProperties === 'function') renderProperties(); } catch (e) {}
          }).catch(function () {});
      } catch (e) {}
    })();
    try { document.addEventListener('DOMContentLoaded', function () { try { fillCategorySelects(); } catch (e) {} }); } catch (e) {}
    function fillCategorySelects() {
      /* 1226: قايمة واحدة للأقسام — المصدر __activeSectionKeys (مش محذوفة ومش مخفية) */
      /* 874ب: «خريطة المدينة» و«أخبار الجهاز» و«المعالم» مش أقسام إعلان — بتتضاف من الإدارة بس،
         فمش بتظهر في أي قايمة إضافة أو طلب. والتمانينة بترتيب المالك. */
      var NON_AD = { citymap: 1, news: 1, landmarks: 1 };
      var AD_ORDER = ['lands', 'apartments', 'compounds', 'houses', 'commercial', 'malls', 'factories', 'wholesale'];
      var keys = (typeof window.__activeSectionKeys === 'function') ? window.__activeSectionKeys().slice() : Object.keys(getCatalog());
      keys = keys.filter(function (k) { return !NON_AD[k]; });
      keys.sort(function (a, b) {
        var ia = AD_ORDER.indexOf(a), ib = AD_ORDER.indexOf(b);
        if (ia < 0) ia = 90; if (ib < 0) ib = 90;
        return ia - ib;
      });
      [['propCategory'], ['clientCategory']].forEach(function (p) {
        var el = document.getElementById(p[0]); if (!el) return;
        var cur = el.value;
        var list = keys.slice();
        if (list.indexOf('wholesale') < 0) list.push('wholesale'); /* 1226: سوق الجملة في الفورمين */
        el.innerHTML = list.map(function (k) {
          var lbl = getCategoryLabel(k);
          return '<option value="' + k + '">' + lbl + '</option>';
        }).join('');
        if (cur && list.indexOf(cur) > -1) el.value = cur;
      });
    }
    let editingPendingId = null;
    let currentTab = 'latest';
    let isAdminMode = false;
    let currentAdminUser = null;
    let tempAdminImages = [];
    let tempClientImages = [];
    let logoTapCount = 0;
    let logoTapTimer = null;

    const MANAGED_SECTIONS_META = [
      { key: 'lands', label: 'قسم الأراضي', icon: 'fa-map-location-dot' },
      { key: 'apartments', label: 'قسم الوحدات السكنية', icon: 'fa-building' },
      { key: 'compounds', label: 'قسم وحدات الكمبوندات', icon: 'fa-city' },
      { key: 'houses', label: 'قسم المنازل والفيلات', icon: 'fa-house-chimney' },
      { key: 'commercial', label: 'قسم الوحدات التجارية والإدارية', icon: 'fa-store' },
      { key: 'malls', label: 'قسم المولات التجارية', icon: 'fa-shop' },
      { key: 'factories', label: 'قسم المصانع والمخازن', icon: 'fa-industry' },
      { key: 'citymap', label: 'قسم خريطة المدينة', icon: 'fa-map' },
      { key: 'landmarks', label: 'قسم المعالم', icon: 'fa-landmark' },
      { key: 'news', label: 'قسم أخبار الجهاز', icon: 'fa-newspaper' }
    ];

    const LANDMARK_GROUPS = [
      { title: 'الأسواق', icon: 'fa-shop', items: ['سوق الجملة'] },
      { title: 'الأندية', icon: 'fa-futbol', items: ['بي فالي', 'نادي جاردن سيتي الرياضي'] },
      { title: 'التعليم', icon: 'fa-school', items: ['مدرسة جيل المستقبل الخاصة', 'مدرسة نيو تاون الخاصة'] },
      { title: 'النقل والموانئ', icon: 'fa-truck-moving', items: ['الميناء الجاف'] }
    ];
    function renderLandmarks() {
      const box = document.getElementById('landmarksList');
      if (!box) return;
      const __lmGroups = LANDMARK_GROUPS.filter(g => g.items.length);
      if (!__lmGroups.length) {
        /* 1066: قسم فاضي مايبقاش شاشة بيضا — رسالة عربية واضحة + البند يتخفي من الدرج */
        box.innerHTML = '<div class="bg-white rounded-2xl border border-slate-200 p-6 text-center">'
          + '<div style="font-size:30px;margin-bottom:8px"><i class="fa-solid fa-landmark text-gold-600"></i></div>'
          + '<h3 class="text-sm font-black text-navy-900" style="margin-bottom:6px">مفيش معالم مضافة في القسم ده لسه</h3>'
          + '<p class="text-xs text-slate-500">بنجهّز بيانات المعالم وبتتنشر أول ما تكون جاهزة. تقدر تتصفح العروض المتاحة من «أحدث العروض».</p>'
          + '<button type="button" onclick="switchTab(\'latest\')" class="bg-navy-900 text-gold-400 text-xs font-black px-4 py-2 rounded-xl" style="margin-top:12px">أحدث العروض</button></div>';
        try { document.querySelectorAll('[data-section-key="landmarks"]').forEach(function(el){ el.classList.add('hidden'); }); } catch (e) {}
        return;
      }
      box.innerHTML = __lmGroups.map(g => `
        <div class="bg-white rounded-2xl border border-slate-200 p-4">
          <h3 class="text-sm font-black text-navy-900 flex items-center gap-2 mb-3"><i class="fa-solid ${g.icon} text-gold-600"></i> ${g.title}</h3>
          <div class="flex flex-wrap gap-2">${g.items.map(n => `<span class="bg-slate-50 border border-slate-200 text-navy-900 text-xs font-bold px-3 py-1.5 rounded-xl">${n}</span>`).join('')}</div>
        </div>`).join('');
    }

    function applySectionVisibilityUI() {
      document.querySelectorAll('.section-managed-el').forEach(el => {
        const key = el.getAttribute('data-section-key');
        const isHidden = !!hiddenSections[key];
        if (isHidden && !isAdminMode) {
          el.classList.add('hidden');
        } else {
          el.classList.remove('hidden');
          el.classList.toggle('opacity-50', isHidden && isAdminMode);
        }
      });
      if (!isAdminMode && hiddenSections[currentTab]) {
        switchTab('latest');
      }
    }

    function openSectionsManager() {
      renderSectionsVisibilityList();
      document.getElementById('sectionsManagerModal').classList.remove('hidden');
      document.getElementById('sectionsManagerModal').classList.add('flex');
    }

    function closeSectionsManager() {
      document.getElementById('sectionsManagerModal').classList.add('hidden');
      document.getElementById('sectionsManagerModal').classList.remove('flex');
    }

    function renderSectionsVisibilityList() {
      /* 24c: الشيت ليه راسم واحد بس — __sec2.render. الدالة دي بقت مجرد تحويل عليه
         عشان ما يحصلش رسم مزدوج: الكروت تترسم وبعدها الصفوف القديمة تمسحها. */
      if (window.__sec2 && typeof window.__sec2.render == 'function') {
        try { return window.__sec2.render(); } catch (e) { console.warn('sec2 render failed', e); }
      }
      const box = document.getElementById('sectionsVisibilityList');
      if (!box) return;
      box.innerHTML = '';
    }

    function toggleSectionVisibility(key) {
      hiddenSections[key] = !hiddenSections[key];
      /* 578: لو المالك أظهر قسم محمي بالكود، القرار بتاعه بيكسب */
      try { if (!hiddenSections[key] && Array.isArray(window.__dsHiddenTabs)) { var _i = window.__dsHiddenTabs.indexOf('tab-' + key); if (_i > -1) window.__dsHiddenTabs.splice(_i, 1); } } catch (_) {}
      safeSaveStorage('abuelhamd_hidden_sections', hiddenSections);
      const secMeta = MANAGED_SECTIONS_META.find(s => s.key === key);
      logAdminAction(hiddenSections[key] ? 'إخفاء قسم عن الجمهور' : 'إظهار قسم للجمهور', secMeta ? secMeta.label : key);
      applySectionVisibilityUI();
      renderSectionsVisibilityList();
      handleSearchFilter();
      showToast(hiddenSections[key] ? `تم إخفاء ${secMeta?.label || key} عن الجمهور` : `تم إظهار ${secMeta?.label || key} للجمهور`);
    }

    // الوضع الليلي وإشعارات الموبايل
    function initDarkMode() {
      const savedDark = localStorage.getItem('abuelhamd_dark_mode') === 'true';
      if (savedDark) {
        document.body.classList.add('dark-mode');
        updateDarkModeButtonUI(true);
      }
    }

    function toggleDarkMode() {
      const isDark = document.body.classList.toggle('dark-mode');
      localStorage.setItem('abuelhamd_dark_mode', isDark ? 'true' : 'false');
      updateDarkModeButtonUI(isDark);
    }

    function updateDarkModeButtonUI(isDark) {
      const icon = document.getElementById('darkModeIcon');
      const text = document.getElementById('darkModeText');
      if (icon) icon.className = isDark ? 'fa-solid fa-sun text-amber-300' : 'fa-solid fa-moon';
      if (text) text.textContent = isDark ? 'الوضع النهاري' : 'الوضع الليلي';
    }

    function updateMobileNotifyUI() {
      const btn = document.getElementById('mobileNotifyBtn');
      const lbl = document.getElementById('mobileNotifyLabel');
      if (!btn || !lbl) return;
      const base = 'font-black px-2.5 py-1 rounded-lg text-[11px] shrink-0 flex items-center gap-1 transition cursor-pointer text-white ';
      const supported = ('Notification' in window);
      const perm = supported ? Notification.permission : 'unsupported';
      let reg = false; try { reg = localStorage.getItem('abuelhamd_push_registered') === '1'; } catch (_) {}
      const ic = btn.querySelector('i');
      if (perm === 'granted' && reg) { btn.className = base + 'bg-sky-700'; lbl.textContent = 'الإشعارات مفعّلة '; if (ic) ic.className = 'fa-solid fa-bell'; }
      else if (perm === 'granted') { btn.className = base + 'bg-amber-600'; lbl.textContent = 'اضغط لإكمال التفعيل'; if (ic) ic.className = 'fa-solid fa-bell'; }
      else if (perm === 'denied') { btn.className = base + 'bg-red-600'; lbl.textContent = 'الإشعارات مقفولة، اضغط'; if (ic) ic.className = 'fa-solid fa-bell-slash'; }
      else if (!supported) { btn.className = base + 'bg-slate-600'; lbl.textContent = 'الإشعارات غير مدعومة'; }
      else { btn.className = base + 'bg-emerald-600/90 hover:bg-emerald-500'; lbl.textContent = 'فعّل الإشعارات'; if (ic) ic.className = 'fa-solid fa-bell'; }
    }
    function showNotifyHelp() {
      alert('الإشعارات مقفولة على موبايلك.\n\nلتشغيلها:\n1) اضغط مطولًا على أيقونة التطبيق ← معلومات التطبيق ← الإشعارات ← شغّلها.\n2) أو افتح كروم ← الثلاث نقط ← الإعدادات ← إعدادات المواقع ← الإشعارات ← sohag-properties.github.io ← مسموح.\n\nلو زر الإشعارات في إعدادات التطبيق رمادي ومش بيتغيّر، افتح الموقع من كروم نفسه (مش من التطبيق) أو ثبّته من كروم ← «تثبيت التطبيق»، وفعّل الإشعارات من هناك.');
    }

    const PUSH_VAPID_PUBLIC = 'BEY70mHVMBWLbmpu1bdUVtI57q5ijVSbDAer2ShhBlhcgkbhn_7VouJ7NZ-qn5zo-ZhGUU5M8U2nS1czyTazObY';
    function pushB64ToU8(b64) {
      const pad = '='.repeat((4 - b64.length % 4) % 4);
      const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
      return Uint8Array.from([...raw].map(c => c.charCodeAt(0)));
    }
    async function syncPushSubscription(forcePrompt) {
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) return 'unsupported';
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: pushB64ToU8(PUSH_VAPID_PUBLIC) });
      }
      const j = sub.toJSON();
      try { window.__pushCode = String(j.endpoint).slice(-8); localStorage.setItem('abuelhamd_push_code', window.__pushCode); } catch (_) {}
      const r = await fetch(SUPABASE_URL + '/rest/v1/push_subscriptions', {
        method: 'POST',
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, role: 'visitor', ua: String(navigator.userAgent || '').slice(0, 180) })
      });
      const okk = (r.ok || r.status === 409); if (okk) { try { localStorage.setItem('abuelhamd_push_registered', '1'); } catch (_) {} updateMobileNotifyUI(); }
      return okk ? 'ok' : 'save-failed';
    }
    function playListingChime() {
      try {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        const ctx = new AC(); const t0 = ctx.currentTime;
        [[784, 0], [988, 0.14], [1319, 0.28], [1568, 0.46]].forEach(([f, d]) => {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(ctx.destination);
          g.gain.setValueAtTime(0.0001, t0 + d); g.gain.exponentialRampToValueAtTime(0.35, t0 + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.5);
          o.start(t0 + d); o.stop(t0 + d + 0.55);
        });
      } catch (_) {}
    }
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.type === 'new-listing') { playListingChime(); try { showToast(' ' + (e.data.body || 'عرض جديد')); } catch (_) {} } });
      window.addEventListener('load', () => { if ('Notification' in window && Notification.permission === 'granted') syncPushSubscription().catch(() => {}); });
    }
    function nightDayFabSync() {
      const ic = document.getElementById('nightDayFabIcon'); if (!ic) return;
      const dark = document.body.classList.contains('dark-mode');
      ic.className = dark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
      const b = document.getElementById('nightDayFab'); if (b) b.title = dark ? 'التحويل للوضع النهاري' : 'التحويل للوضع الليلي';
    }
    function toggleNightDayFab() {
      const dark = document.body.classList.contains('dark-mode');
      if (!dark) {
        const cur = localStorage.getItem('abuelhamd_app_theme');
        localStorage.setItem('abuelhamd_night_prev', (cur && cur !== 'dark') ? cur : 'light');
        applyAppTheme('dark');
        localStorage.setItem('abuelhamd_dark_mode', 'true');
      } else {
        applyAppTheme(localStorage.getItem('abuelhamd_night_prev') || 'light');
        localStorage.setItem('abuelhamd_dark_mode', 'false');
      }
      nightDayFabSync();
    }
    function dismissPushBanner() {
      localStorage.setItem('abuelhamd_push_banner_off', '1');
      const b = document.getElementById('pushBanner'); if (b) b.classList.add('hidden');
    }
    function initPushBanner() {
      const b = document.getElementById('pushBanner'); if (!b) return;
      /* ٦٦٤: أي قيمة محفوظة = مقفول (الأجهزة القديمة خزّنت تايم ستامب مش '1') */
      const off = !!localStorage.getItem('abuelhamd_push_banner_off');
      b.classList.add('hidden');
      if (off) return;
      setTimeout(() => {
        try {
          if ('Notification' in window && Notification.permission === 'default' && !localStorage.getItem('abuelhamd_push_banner_off')) b.classList.remove('hidden');
        } catch (e) {}
      }, 6000);
    }
    window.addEventListener('load', () => {
      nightDayFabSync(); initPushBanner(); updateMobileNotifyUI(); document.addEventListener('visibilitychange', () => { if (!document.hidden) updateMobileNotifyUI(); });
      new MutationObserver(nightDayFabSync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    });
    function isInstalledApp() {
      try { return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true || /;\s*wv\)/i.test(navigator.userAgent) || document.referrer.indexOf('android-app://') === 0; } catch (_) { return false; }
    }
    (function setupAutoPush() {
      window.addEventListener('load', () => {
        try {
          if (isInstalledApp()) { const h = document.getElementById('headerDlBtn'); if (h) h.classList.add('hidden'); }
          if (!('Notification' in window)) return;
          if (!isInstalledApp()) return;
          if (Notification.permission === 'default') {
            // طلب الإذن عند أول لمسة بعد فتح التطبيق (كروم بيحجب الطلب التلقائي من غير لمسة)
            const go = () => { if (Notification.permission === 'default') requestMobileNotifications(); };
            const once = () => { document.removeEventListener('pointerdown', once, true); setTimeout(go, 300); };
            document.addEventListener('pointerdown', once, true);
          } else if (Notification.permission === 'denied') {
            const b = document.getElementById('pushBanner');
            if (b) { const sp = b.querySelector('span'); if (sp) sp.innerHTML = '<i class="fa-solid fa-bell-slash"></i> الإشعارات متقفلة على موبايلك. اضغط مطولًا على أيقونة التطبيق ← معلومات التطبيق ← الإشعارات (أو إعدادات كروم ← إعدادات الموقع ← الإشعارات) وفعّلها'; const bt = b.querySelectorAll('button'); bt.forEach(x => x.classList.add('hidden')); b.classList.remove('hidden'); }
          }
        } catch (_) {}
      });
    })();
    function requestMobileNotifications() {
      if (!('Notification' in window)) {
        showToast("متصفحك لا يدعم إشعارات النظام");
        return;
      }
      const done = () => {
        updateMobileNotifyUI(); initPushBanner();
        syncPushSubscription(true).then(r => {
          if (r === 'ok') { playListingChime(); showToast("تم تفعيل إشعارات العروض الجديدة  كود الجهاز: " + (window.__pushCode || '-')); }
          else if (r === 'unsupported') showToast("جهازك مش بيدعم الإشعارات والتطبيق مقفول، هتوصلك وهو مفتوح بس");
          else showToast("تعذر حفظ الاشتراك، جرّب تاني");
        }).catch((err) => showToast("تعذر تفعيل الإشعارات على الجهاز ده (" + ((err && (err.name || err.message)) || 'خطأ') + ")"));
      };
      if (Notification.permission === 'denied') { updateMobileNotifyUI(); showNotifyHelp(); return; }
      if (Notification.permission === 'granted') { done(); return; }
      Notification.requestPermission().then(permission => { updateMobileNotifyUI(); if (permission === 'granted') done(); else if (permission === 'denied') showNotifyHelp(); });
    }

    function sendMobilePushNotification(title, body) {
      if ('Notification' in window && Notification.permission === 'granted') {
        try { new Notification(title, { body, dir: 'rtl', lang: 'ar' }); } catch (_) {}
      }
    }

    /* ٦١٢: تاب الأخبار كان بيرندر القسم تحت من غير ما يحرّك الشاشة */
    try {
      var _swOld = window.switchTab;
      if (typeof _swOld === 'function' && !window.__swScrolled) {
        window.__swScrolled = 1;
        window.switchTab = function (t) {
          var r = _swOld.apply(this, arguments);
          try {
            if (t === 'news') {
              setTimeout(function () {
                var sec = document.getElementById('newsSection');
                if (sec) window.scrollTo({ top: sec.getBoundingClientRect().top + window.scrollY - 60, behavior: 'smooth' });
              }, 350);
            }
          } catch (e) {}
          return r;
        };
      }
    } catch (e) {}
    function refreshLiveNewsTicker() {
      const ticker = document.getElementById('liveNewsTickerText');
      if (!ticker) return;
      const parts = [];
      newsItems.slice(0, 5).forEach(n => parts.push(` ${n.title}`));
      properties.filter(p => !p.sold).slice(0, 4).forEach(p => {
        parts.push(` عرض جديد: ${p.title} (${p.location} - ${p.area}م²)`);
      });
      if (parts.length > 0) { try { if (window.__dsTickerFeed) window.__dsTickerFeed(parts); } catch (e) {} }
    }


    // ===== مزامنة سحابية (Supabase) — كل الأجهزة تشوف نفس البيانات =====
    const SUPABASE_URL = 'https://ddjdejmzuucdbsprigbz.supabase.co';
    const SUPABASE_ANON_KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
    const CLOUD_SYNC_KEYS = ['abuelhamd_properties', 'abuelhamd_pending', 'abuelhamd_news', 'abuelhamd_hidden_sections', 'abuelhamd_malls'];
    /* v460: مع ?secsrv=1 الإظهار/الترتيب مصدره السيرفر (public_kv.sections) — مانرفعش نسخة محلية فوقه */
    try { if (new URLSearchParams(location.search).get('secsrv') === '1') { var __hk = CLOUD_SYNC_KEYS.indexOf('abuelhamd_hidden_sections'); if (__hk !== -1) CLOUD_SYNC_KEYS.splice(__hk, 1); } } catch (e) {}
/* ===== PATCH 26: حماية بيانات الإدارة من الفقد (لا تُحذف حقول محفوظة) ===== */
const ADMIN_PROPS_KEY = 'abuelhamd_properties';
const ADMIN_PROTECTED_FIELDS = ['ownerPhone', 'secretNumber', 'plotClass', 'negotiable', 'images'];

function adminHasValue(v) {
  if (v === null || v === undefined) return false;
  if (typeof v === 'string') return v.trim().length > 0;
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === 'object') return Object.keys(v).length > 0;
  return true;
}

/* النسخة الإدارية المحفوظة على الجهاز (فيها الحقول السرية) */
function adminLocalProps() {
  try {
    const raw = localStorage.getItem(ADMIN_PROPS_KEY);
    const arr = raw ? JSON.parse(raw) : null;
    return Array.isArray(arr) ? arr : [];
  } catch (_) { return []; }
}

/* السجل الإداري الأصلي بالمعرّف — نسخة مستقلة عشان ما يتعدلش بالغلط */
function adminOriginalRecordOf(id) {
  if (id === null || id === undefined || id === '') return null;
  const arr = adminLocalProps();
  const hit = arr.find(function (p) { return p && String(p.id) === String(id); });
  return hit ? JSON.parse(JSON.stringify(hit)) : null;
}

/* دمج النسخة الجاية (العامة، بدون الحقول السرية) على النسخة المحلية بنفس المعرّف.
   أي حقل موجود عندنا ومش موجود في النسخة الجاية بيفضل زي ما هو. */
function adminMergeProps(incoming) {
  const incomingArr = Array.isArray(incoming) ? incoming : [];
  const localArr = adminLocalProps();
  if (!localArr.length) return incomingArr;
  const byId = {};
  localArr.forEach(function (p) { if (p && p.id !== null && p.id !== undefined) byId[String(p.id)] = p; });
  return incomingArr.map(function (inc) {
    if (!inc || inc.id === null || inc.id === undefined) return inc;
    const prev = byId[String(inc.id)];
    if (!prev) return inc;
    const out = Object.assign({}, prev, inc);
    ADMIN_PROTECTED_FIELDS.forEach(function (f) {
      if (adminHasValue(prev[f]) && !adminHasValue(out[f])) out[f] = prev[f];
    });
    return out;
  });
}

/* قراءة حقل إداري للعرض: من السجل المحلي أولاً، وإلا من العنصر المعروض */
function adminFieldOf(item, field) {
  const local = item && item.id !== null && item.id !== undefined ? adminOriginalRecordOf(item.id) : null;
  if (local && adminHasValue(local[field])) return local[field];
  return (item && item[field]) || '';
}

/* تصدير آمن على window عشان أي استخدام من بلوك سكريبت تاني يلاقيهم */
try {
  window.adminHasValue = adminHasValue;
  window.adminLocalProps = adminLocalProps;
  window.adminOriginalRecordOf = adminOriginalRecordOf;
  window.adminMergeProps = adminMergeProps;
  window.adminFieldOf = adminFieldOf;
  window.ADMIN_PROTECTED_FIELDS = ADMIN_PROTECTED_FIELDS;
} catch (_) {}

        let cloudConnected = false;

    /* 868: حارس نوع واحد لكل مفتاح جاي من السحابة.
       المتوقع بيتحدد من القيمة المحلية نفسها (مصفوفة/كائن) — مفيش قايمة مفاتيح مكتوبة هنا.
       لو جه نص: JSON.parse جوه try. لو فشل أو النوع مش مطابق: نستخدم الافتراضي ونسجّل تحذير باسم المفتاح. */
    function cloudCoerce(key, value, fallback) {
      var exp = Array.isArray(fallback) ? 'array' : (fallback && typeof fallback === 'object' ? 'object' : null);
      if (typeof value === 'string') {
        try { value = JSON.parse(value); }
        catch (e) { console.warn('cloud value parse failed', key); return fallback; }
      }
      if (exp === 'array' && !Array.isArray(value)) { console.warn('cloud value type mismatch', key, 'expected array got ' + (value === null ? 'null' : typeof value)); return fallback; }
      if (exp === 'object' && (value === null || Array.isArray(value) || typeof value !== 'object')) { console.warn('cloud value type mismatch', key, 'expected object got ' + (value === null ? 'null' : typeof value)); return fallback; }
      return value;
    }
    function cloudAssignLocal(key, value) {
      try {
        var __fb = key === 'abuelhamd_properties' ? properties : key === 'abuelhamd_pending' ? pendingSubmissions : key === 'abuelhamd_news' ? newsItems : key === 'abuelhamd_hidden_sections' ? hiddenSections : key === 'abuelhamd_malls' ? mallsList : null;
        value = cloudCoerce(key, value, __fb);
        if (key === 'abuelhamd_properties') {
          /* PATCH 26: النسخة العامة (public_kv) ناقصة الحقول السرية — ندمجها على النسخة المحلية
             عشان ما نمسحش ownerPhone / secretNumber من على جهاز الإدارة. */
          const merged = adminMergeProps(value);
          /* 1046: السعر ما يوصلش للزائر — نشيله قبل ما يتحفظ في الذاكرة وعلى الجهاز وفي لقطة الرفع */
          /* 1072: الداتا بتوصل زي ما هي — الإخفاء في العرض مش في التخزين */
          if (JSON.stringify(properties) === JSON.stringify(merged)) return;
          properties = merged;
          try { propsSnapSet(merged); } catch (e0) { }
          try { localStorage.setItem(key, JSON.stringify(merged)); } catch (_) {}
          handleSearchFilter(); updateStats(); refreshLiveNewsTicker();
          window.__props = properties;
        } else if (key === 'abuelhamd_pending') {
          if (JSON.stringify(pendingSubmissions) === JSON.stringify(value)) return;
          pendingSubmissions = value;
          try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
          renderPendingSubmissions(); updatePendingBadges();
        } else if (key === 'abuelhamd_news') {
          if (JSON.stringify(newsItems) === JSON.stringify(value)) return;
          newsItems = value;
          try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
          renderNews(); refreshLiveNewsTicker();
        } else if (key === 'abuelhamd_hidden_sections') {
          if (JSON.stringify(hiddenSections) === JSON.stringify(value)) return;
          hiddenSections = value;
          try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
          applySectionVisibilityUI(); handleSearchFilter();
        } else if (key === 'abuelhamd_malls') {
          value = mallClean(value);
          if (JSON.stringify(mallsList) === JSON.stringify(value)) return;
          mallsList = value;
          try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
          renderMallsList();
        }
      } catch (e) { console.warn('cloud apply failed', key, e); }
    }

    // --- v2: مزامنة بدون مكتبات خارجية (fetch مباشر) + طابور إعادة محاولة، عشان أي رفع يفشل ما يضيعش ---
    const CLOUD_ADMIN_EMAIL = 'admin@sohag-new.app';
    const CLOUD_STRICT = true; // الكتابة والقراءة الكاملة بتسجيل دخول الإدارة فقط
    let cloudTok = null;
    function cloudAuthGet() { try { return JSON.parse(sessionStorage.getItem('abuelhamd_cloud_auth') || 'null'); } catch (_) { return null; } }
    function cloudAuthSet(a) { try { localStorage.removeItem('abuelhamd_cloud_auth'); if (a) sessionStorage.setItem('abuelhamd_cloud_auth', JSON.stringify(a)); else sessionStorage.removeItem('abuelhamd_cloud_auth'); } catch (_) {} }
    function cloudHasSession() { const a = cloudAuthGet(); return !!(a && a.refresh_token); }
    async function cloudAuthCall(grant, body) {
      const r = await fetch(SUPABASE_URL + '/auth/v1/token?grant_type=' + grant, { method: 'POST', headers: { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (!r.ok) throw new Error('auth ' + r.status);
      const d = await r.json();
      const a = { access_token: d.access_token, refresh_token: d.refresh_token, expires_at: Date.now() + (d.expires_in || 3600) * 1000 };
      cloudAuthSet(a); cloudTok = a.access_token; return a;
    }
    async function cloudToken() {
      const a = cloudAuthGet();
      if (!a) { cloudTok = null; return null; }
      if (a.access_token && a.expires_at - 60000 > Date.now()) { cloudTok = a.access_token; return cloudTok; }
      try { return (await cloudAuthCall('refresh_token', { refresh_token: a.refresh_token })).access_token; }
      catch (e) { if (String(e).indexOf('auth 4') !== -1) { cloudAuthSet(null); cloudTok = null; } return null; }
    }
    window.cloudGetToken = cloudToken;
    /* 581: الـwrapper كان بينادي نفسه (الاسم بيحل على window) — كان بيرمي الستاك من 575 */
    try { window.__cloudFlushImpl = cloudFlushAll; window.cloudFlushAll = function () { return window.__cloudFlushImpl(); }; } catch (e) {}
    try { window.__cloudPush = cloudPush; window.__cloudDirtyGet = cloudDirtyGet; window.__cloudLastError = function () { return cloudLastError; }; window.__cloudSyncKeys = CLOUD_SYNC_KEYS; } catch (e) {}
    try { window.cloudHasSession = cloudHasSession; } catch (e) {}
    function cloudCanWrite(key) { return cloudHasSession() || (!CLOUD_STRICT && (key !== 'abuelhamd_pending' || isAdminMode)); }
    function cloudHeaders(extra, tok) {
      return Object.assign({ apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + (tok || SUPABASE_ANON_KEY), 'Content-Type': 'application/json' }, extra || {});
    }
    /* نداء RPC إداري بتوكن جلسة الأدمن (الدوال بتقرأ بريد الأدمن من الـJWT) */
    async function adminRpc(fn, body) {
      const tok = await cloudToken();
      if (!tok) throw new Error('مفيش جلسة أدمن');
      const r = await fetch(SUPABASE_URL + '/rest/v1/rpc/' + fn, {
        method: 'POST',
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' },
        body: JSON.stringify(body || {})
      });
      const txt = await r.text();
      let d = null; try { d = txt ? JSON.parse(txt) : null; } catch (e) {}
      if (!r.ok) throw new Error((d && (d.message || d.hint || d.details)) || ('HTTP ' + r.status));
      return d;
    }

    /* إعادة قراءة مفتاح من السيرفر بعد تغيير إداري */
    async function cloudReloadKey(key) {
      try {
        const tok = await cloudToken();
        const r = await fetch(SUPABASE_URL + '/rest/v1/' + cloudReadTable(tok) + '?key=eq.' + encodeURIComponent(key) + '&select=value', { headers: cloudHeaders({}, tok || undefined) });
        if (!r.ok) return null;
        const rows = await r.json();
        if (rows && rows[0]) { cloudAssignLocal(key, rows[0].value); return rows[0].value; }
      } catch (e) { console.warn('reload failed', key, e); }
      return null;
    }


    function cloudReadTable(tok) { return (tok || !CLOUD_STRICT) ? 'app_kv' : 'public_kv'; }
    function showCloudLogin() { const m = document.getElementById('cloudLoginModal'); if (!m) return; document.getElementById('cloudLoginErr').classList.add('hidden'); document.getElementById('cloudPassInput').value = ''; m.classList.remove('hidden'); m.classList.add('flex'); setTimeout(() => document.getElementById('cloudPassInput').focus(), 100); }
    function closeCloudLogin() { const m = document.getElementById('cloudLoginModal'); if (m) { if (typeof adminAfterCloud !== 'undefined' && !cloudHasSession()) adminAfterCloud = false; m.classList.add('hidden'); m.classList.remove('flex'); } }
    async function submitCloudLogin() {
      const pw = document.getElementById('cloudPassInput').value;
      const err = document.getElementById('cloudLoginErr');
      if (!pw) return;
      try {
        await cloudAuthCall('password', { email: CLOUD_ADMIN_EMAIL, password: pw });
        closeCloudLogin();
        if (adminAfterCloud) { adminAfterCloud = false; enterAdminFromCloud(); }
        showToast('تم الدخول للسحابة — الحفظ والموافقات بقت على السيرفر');
        cloudPullAll().then(function (r) { if (r && r.ok === false) cloudLoadFailToast(r.failed); });
        try { await cloudFlushAll(); } catch (_) {}
      } catch (e) { err.textContent = 'كلمة السر غير صحيحة'; err.classList.remove('hidden'); }
    }
    /* 1217: قراءة المفاتيح المعروفة على دفعات بمهلة — القراءة الكاملة للجدول كانت بتعلّق للأبد */
    async function cloudFetchT(url, opts, ms) {
      const ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
      const timer = setTimeout(function () { try { if (ctrl) ctrl.abort(); } catch (_) {} }, ms || 8000);
      try {
        return await fetch(url, Object.assign({}, opts || {}, ctrl ? { signal: ctrl.signal } : {}));
      } finally { clearTimeout(timer); }
    }
    function cloudLoadFailToast(keys) {
      try {
        var host = document.getElementById('toastBox') || document.body;
        var d = document.createElement('div');
        d.className = 'toast';
        d.style.cssText = 'display:flex;align-items:center;gap:8px;flex-wrap:wrap';
        var t = document.createElement('span');
        t.textContent = 'تعذّر تحميل البيانات (' + (keys || []).length + ' مفتاح)، جرّب تاني';
        var b = document.createElement('button');
        b.textContent = 'إعادة المحاولة';
        b.style.cssText = 'background:#e6c36a;color:#0b1626;border:0;border-radius:8px;padding:5px 10px;font:900 12px Cairo,sans-serif';
        b.onclick = function () { try { d.remove(); } catch (_) {} cloudPullAll().then(function (r) { if (r && r.ok === false) cloudLoadFailToast(r.failed); else showToast('تم تحميل البيانات'); }); };
        d.appendChild(t); d.appendChild(b); host.appendChild(d);
        setTimeout(function () { try { d.remove(); } catch (_) {} }, 15000);
      } catch (_) {}
    }
    async function cloudPullAll() {
      let failed = [];
      try {
        const tok = await cloudToken();
        const dirty = cloudDirtyGet();
        const allKeys = CLOUD_SYNC_KEYS.slice();
        for (let bi = 0; bi < allKeys.length; bi += 8) {
          const batch = allKeys.slice(bi, bi + 8);
          try {
            const q = '?select=key,value,updated_at&key=in.(' + batch.map(function (k) { return '"' + k + '"'; }).join(',') + ')';
            const res = await cloudFetchT(SUPABASE_URL + '/rest/v1/' + cloudReadTable(tok) + q, { headers: cloudHeaders(null, tok) }, 8000);
            if (!res.ok) throw new Error('HTTP ' + res.status);
            for (const r of await res.json()) {
              if (CLOUD_SYNC_KEYS.indexOf(r.key) === -1 || dirty.indexOf(r.key) !== -1) continue;
              cloudAssignLocal(r.key, r.value); syncMetaStamp(r.key, Date.parse(r.updated_at) || Date.now());
            }
          } catch (e) { failed = failed.concat(batch); }
        }
        /* 536: العروض بتتقرا من نفس مصدر اللايف (public_kv) — قراءة بس، والكتابة تفضل على جدول الستيدج.
           كان الستيدج بياخد نسخة قديمة (28 عرض) فنقص 5 عروض موجودة على اللايف. */
        try {
          if (dirty.indexOf('abuelhamd_properties') === -1) {
            const liveRes = await cloudFetchT(SUPABASE_URL + '/rest/v1/public_kv?select=value,updated_at&key=eq.abuelhamd_properties', { headers: cloudHeaders(null, null) }, 8000);
            if (liveRes.ok) {
              const liveRows = await liveRes.json();
              if (liveRows && liveRows[0] && liveRows[0].value) {
                cloudAssignLocal('abuelhamd_properties', liveRows[0].value);
                syncMetaStamp('abuelhamd_properties', Date.parse(liveRows[0].updated_at) || Date.now());
              }
            }
          }
        } catch (_) {}
      } catch (_) {}
      window.__propsLoading = false; try { handleSearchFilter(); } catch (_) {}
      return { ok: failed.length === 0, failed: failed, keys: CLOUD_SYNC_KEYS.slice() };
    }
    function submitReasonAr(m) {
      m = String(m || '');
      if (/needs a price/.test(m)) return 'السعر الإجمالي ناقص أو صفر';
      if (/needs an area/.test(m)) return 'المساحة ناقصة';
      if (/needs a photo/.test(m)) return 'لازم صورة واحدة على الأقل';
      if (/section and location/.test(m)) return 'القسم أو القسم الفرعي أو الموقع ناقص';
      if (/details and phone/.test(m)) return 'التفاصيل (١٠ حروف على الأقل) أو رقم الهاتف (١٠ أرقام) ناقص';
      if (/too large/.test(m)) return 'حجم الصور كبير — قلّل عدد الصور أو استخدم صور أصغر';
      if (/inbox full/.test(m)) return 'صندوق الطلبات ممتلئ';
      return m || 'خطأ غير معروف';
    }
    // يرجع {ok, error, network} بعد ما السيرفر يرد فعلًا؛ بيعيد المحاولة تلقائيًا على أخطاء الشبكة
    async function cloudSubmitPending(item) {
      let last = { ok: false, error: 'الاتصال بالسيرفر فشل', network: true };
      for (let i = 0; i < 3; i++) {
        try {
          const tok = await cloudToken();
          const r = await fetch(SUPABASE_URL + '/rest/v1/rpc/submit_pending', { method: 'POST', headers: cloudHeaders(null, tok), body: JSON.stringify({ item }) });
          if (!r.ok) { last = { ok: false, error: 'السيرفر رد بخطأ (' + r.status + ')', network: r.status >= 500 }; if (r.status < 500) return last; }
          else { const j = await r.json(); if (j && j.ok) return { ok: true }; return { ok: false, error: submitReasonAr(j && j.error), network: false }; }
        } catch (e) { last = { ok: false, error: 'الاتصال بالسيرفر فشل — اتأكد من الإنترنت', network: true }; }
        await new Promise(r => setTimeout(r, 1500 * (i + 1)));
      }
      return last;
    }
    function clientSubmitStatus(kind, msg) {
      const form = document.getElementById('clientSubmitForm'); if (!form) return;
      let b = document.getElementById('clientSubmitStatus');
      if (!b) { b = document.createElement('div'); b.id = 'clientSubmitStatus'; b.className = 'rounded-xl px-3 py-2 text-xs font-black'; form.insertBefore(b, form.firstChild); }
      const btn = form.querySelector('button[type=submit]');
      if (kind === 'clear') { b.className = 'hidden'; b.textContent = ''; if (btn) btn.disabled = false; return; }
      b.className = 'rounded-xl px-3 py-2 text-xs font-black ' + (kind === 'wait' ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-red-100 text-red-800 border-2 border-red-500');
      b.textContent = msg || (kind === 'wait' ? 'جاري الإرسال... متقفلش الصفحة' : '');
      if (btn) btn.disabled = (kind === 'wait');
      if (kind === 'err') { try { b.scrollIntoView({ block: 'center' }); } catch (_) {} }
    }
    function submitQueueGet() { try { return JSON.parse(localStorage.getItem('abuelhamd_submit_queue') || '[]'); } catch (_) { return []; } }
    function submitQueueSet(a) { try { localStorage.setItem('abuelhamd_submit_queue', JSON.stringify(a)); } catch (_) {} }
    let __queueBusy = false;
    async function submitQueueRetry() {
      if (__queueBusy) return; const q = submitQueueGet(); if (!q.length) return; __queueBusy = true;
      try {
        for (const it of q) {
          const r = await cloudSubmitPending(it);
          if (r.ok || !r.network) { submitQueueSet(submitQueueGet().filter(x => x.id !== it.id)); if (r.ok) { try { showToast(' طلبك اتبعت للإدارة'); } catch (_) {} } }
        }
      } finally { __queueBusy = false; }
    }
    setInterval(submitQueueRetry, 30000); window.addEventListener('load', () => setTimeout(submitQueueRetry, 4000)); window.addEventListener('online', submitQueueRetry);
    function cloudDirtyGet() { try { return JSON.parse(localStorage.getItem('abuelhamd_cloud_dirty') || '[]'); } catch (_) { return []; } }
    function cloudDirtySet(arr) { try { localStorage.setItem('abuelhamd_cloud_dirty', JSON.stringify(arr)); } catch (_) {} }
    function cloudDirtyAdd(key) { if (!cloudCanWrite(key)) return; const d = cloudDirtyGet(); if (d.indexOf(key) === -1) { d.push(key); cloudDirtySet(d); } }
    function cloudDirtyDel(key) { cloudDirtySet(cloudDirtyGet().filter(k => k !== key)); }
    const cloudOverride = {};
    let cloudFlushing = false, cloudFailToastAt = 0;
    let cloudLastError = '', cloudFailStreak = 0;

    // بانر ثابت يفضل ظاهر طول ما فيه تعديلات ما اترفعتش — الفشل مستحيل يتفوت
    window.__cloudRetry = function () { try { cloudFlushAll(); } catch (e) { } };
    /* 1074: تصدير كل التعديلات المحلية كملف JSON — شبكة أمان لو المتصفح مسح البيانات أو الجلسة ضاعت */
    window.__cloudExportLocal = function () {
      try {
        var out = { exported_at: new Date().toISOString(), dirty: cloudDirtyGet(), keys: {} };
        for (var i = 0; i < CLOUD_SYNC_KEYS.length; i++) {
          var k = CLOUD_SYNC_KEYS[i];
          var raw = (k in cloudOverride) ? cloudOverride[k] : localStorage.getItem(k);
          if (raw !== null && raw !== undefined) { try { out.keys[k] = JSON.parse(raw); } catch (e) { out.keys[k] = raw; } }
        }
        var blob = new Blob([JSON.stringify(out, null, 1)], { type: 'application/json;charset=utf-8' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'sohag-local-backup-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-') + '.json';
        document.body.appendChild(a); a.click();
        setTimeout(function () { try { URL.revokeObjectURL(a.href); a.remove(); } catch (e) {} }, 1500);
        return true;
      } catch (e) { try { showToast('التصدير فشل: ' + (e && e.message ? e.message : e)); } catch (_) {} return false; }
    };
    /* 584: البانر ده أداة إدارة — ممنوع يظهر لزائر. الزائر مش بيعرف يرفع للسحابة أصلاً،
       فالبانر كان بيفضل ظاهر للأبد ويقوله «فيه تعديلات محفوظة عندك» وده مش صحيح. */
    /* 586: علامة إدارة دائمة في localStorage — adm-on مش دليل وقت initCloudSync (وضع الإدارة مش بيرجع بعد التحميل) */
    function cloudAdminDevice() { try { return localStorage.getItem('abuelhamd_admin_device') === '1'; } catch (e) { return false; } }
    function cloudBannerAllowed() { try { return document.documentElement.classList.contains('adm-on') || cloudAdminDevice(); } catch (e) { return false; } }
    function updateCloudSyncBanner() {
      let b = document.getElementById('cloudSyncBanner');
      const dirty = cloudDirtyGet();
      if (!dirty.length || !cloudBannerAllowed()) { if (b) b.classList.add('hidden'); return; }
      if (!b) {
        b = document.createElement('div');
        b.id = 'cloudSyncBanner';
        b.className = 'fixed bottom-24 left-3 right-3 sm:left-auto sm:right-6 sm:max-w-md z-[99999] bg-red-600 text-white text-xs font-black rounded-2xl px-4 py-3 shadow-2xl border-2 border-red-800';
        document.body.appendChild(b);
      }
      b.classList.remove('hidden');
      try { b.style.bottom = '76px'; } catch (e) { }
      const reason = cloudLastError ? '<div class="mt-1.5 text-[11px] font-bold text-red-100 leading-relaxed">السبب: ' + cloudLastError + '</div>' : '';
      let n = 0;
      if (dirty.indexOf('abuelhamd_properties') !== -1) { try { const ch = propsDelta(localStorage.getItem('abuelhamd_properties')); n = ch ? ch.length : 0; } catch (e) { n = 0; } }
      const head = n > 0
        ? ' على جهازك ' + n + ' إعلان مش مرفوع للسحابة — ارفعهم'
        : ' فيه تعديلات اتحفظت على جهازك بس ولسه ما اترفعتش للسحابة — بيحاول تلقائيًا كل 15 ثانية. لو البانر فضل ظاهر، شوف النت أو سجل دخول السحابة من جديد.';
      const btn = '<button type="button" onclick="try{window.__cloudRetry()}catch(e){}" style="margin-top:7px;background:#fff;color:#b91c1c;border:0;border-radius:10px;padding:6px 12px;font:900 12px Cairo,sans-serif;cursor:pointer">ارفعهم دلوقتي</button>'
        + '<button type="button" onclick="try{window.__cloudExportLocal()}catch(e){}" style="margin-top:7px;margin-right:8px;background:#0b1626;color:#E6C36A;border:1px solid #E6C36A66;border-radius:10px;padding:6px 12px;font:900 12px Cairo,sans-serif;cursor:pointer">نزّل نسخة من التعديلات المحلية</button>';
      b.innerHTML = '<div class="flex items-start gap-2"><i class="fa-solid fa-cloud-arrow-up mt-0.5"></i><div>' + head + reason + btn + '</div></div>';
    }

    /* v430: رفع الإعلانات المتغيرة بس (merge-by-id) — ممنوع رفع المصفوفة كلها من نسخة قديمة.
       السيرفر (trigger c_props_guard) بيرفض أي _ts أقدم وبيحتفظ بالإعلانات الناقصة. */
    function propsSnapGet() { try { return JSON.parse(localStorage.getItem('abuelhamd_props_sent') || 'null'); } catch (e) { return null; } }
    function propsSnapSet(list) { try { var m = {}; (list || []).forEach(function (p) { if (p && p.id) m[p.id] = JSON.stringify(p); }); localStorage.setItem('abuelhamd_props_sent', JSON.stringify(m)); } catch (e) { } }
    function propsDelta(raw) {
      try {
        var arr = JSON.parse(raw); if (!Array.isArray(arr)) return null;
        var snap = propsSnapGet(); if (!snap) return null;
        var ch = arr.filter(function (p) { return p && p.id && snap[p.id] !== JSON.stringify(p); });
        return ch;
      } catch (e) { return null; }
    }
    /* 1226e: مقارنة قيمة محفوظة — الحقول اللي بعتها بس، الترتيب مش مهم، الأرقام/النصوص بتتطابق */
    function __sameSaved(a, b) {
      if (a === b) return true;
      if (a == null || b == null) return a == null && b == null;
      if (typeof a !== typeof b) {
        if ((typeof a === 'number' && typeof b === 'string') || (typeof a === 'string' && typeof b === 'number')) return String(a) === String(b);
        return false;
      }
      if (typeof a !== 'object') return a === b;
      var aArr = Array.isArray(a), bArr = Array.isArray(b);
      if (aArr !== bArr) return false;
      if (aArr) { if (a.length !== b.length) return false; for (var i = 0; i < a.length; i++) { if (!__sameSaved(a[i], b[i])) return false; } return true; }
      var keys = Object.keys(a);
      for (var k = 0; k < keys.length; k++) { var key = keys[k]; if (!(key in b)) return false; if (!__sameSaved(a[key], b[key])) return false; }
      return true;
    }
    async function cloudFlushKey(key) {
      const raw = (key in cloudOverride) ? cloudOverride[key] : localStorage.getItem(key);
      if (raw === null) { cloudDirtyDel(key); return true; }
      /* 1072: الجهاز اللي مش شايف الأسعار مش مصدر للحقيقة — ممنوع يرفع نسخة من غير سعر */
      if (key === 'abuelhamd_properties' && __priceGuardOn1046()) { cloudDirtyDel(key); return { uploaded: false, reason: 'الجهاز مش شايف الأسعار — مرفوعش' }; }
      const ts = new Date().toISOString();
      let bodyRaw = raw;
      if (key === 'abuelhamd_properties') {
        const ch = propsDelta(raw);
        if (ch && ch.length) { try { if (ch.length < JSON.parse(raw).length) bodyRaw = JSON.stringify(ch); } catch (e) { } }
      }
      const tok = await cloudToken();
      if (!tok && !cloudCanWrite(key)) { cloudLastError = 'مفيش تسجيل دخول للسحابة على الجهاز ده — سجل دخول من إعدادات الإدارة'; updateCloudSyncBanner(); return { uploaded: false, reason: 'مفيش تسجيل دخول للسحابة — التغيير على الجهاز بس' }; } // بدون جلسة: مرفوعش — لازم الحفظ يقول الحقيقة
      const res = await fetch(SUPABASE_URL + '/rest/v1/' + cloudReadTable(tok), {
        method: 'POST',
        headers: cloudHeaders({ Prefer: 'resolution=merge-duplicates,return=minimal' }, tok),
        body: '{"key":' + JSON.stringify(key) + ',"value":' + bodyRaw + ',"updated_at":' + JSON.stringify(ts) + '}'
      });
      if (!res.ok) {
        let msg = 'HTTP ' + res.status;
        try { const j = await res.json(); if (j && j.message) msg = j.message; } catch (_) {}
        cloudLastError = msg;
        throw new Error(msg);
      }
      /* 1226e: التحقق بإعادة القراءة بالقيمة نفسها (مش updated_at — العمود مش بيتحدث على UPDATE).
         بنقارن الحقول اللي إحنا بعتهاها بس، عشان السيرفر ممكن يزوّد حقول من عنده. */
      try {
        const vres = await fetch(SUPABASE_URL + '/rest/v1/' + cloudReadTable(tok) + '?select=key,value&key=eq.' + encodeURIComponent(key), { headers: cloudHeaders({}, tok), cache: 'no-store' });
        if (vres.ok) {
          const vrows = await vres.json();
          const vrow = vrows && vrows[0];
          let sent = null;
          try { sent = JSON.parse(bodyRaw); } catch (_) { sent = bodyRaw; }
          const got = vrow ? vrow.value : null;
          let same;
          if (Array.isArray(sent) && Array.isArray(got) && sent.length < got.length) {
            /* دلتا (properties): كل عنصر بعتناه لازم يكون موجود في المخزّن */
            same = sent.every(function (it) { return got.some(function (g) { return __sameSaved(it, g); }); });
          } else {
            same = __sameSaved(sent, got);
          }
          if (!same) { cloudLastError = 'السيرفر ما استلمش التغيير'; throw new Error(cloudLastError); }
        }
      } catch (ve) {
        if (String((ve && ve.message) || ve) === 'السيرفر ما استلمش التغيير') throw ve;
      }
      syncMetaStamp(key, Date.parse(ts));
      if (key === 'abuelhamd_properties') { try { propsSnapSet(JSON.parse(raw)); } catch (e) { } }
      if (cloudOverride[key] === raw) delete cloudOverride[key];
      cloudDirtyDel(key);
      if (cloudDirtyGet().length === 0) {
        if (cloudFailStreak > 0) { try { showToast(' اترفعت التعديلات للسحابة'); } catch (_) {} }
        cloudFailStreak = 0; cloudLastError = '';
      }
      return { uploaded: true };
    }
    let cloudFlushAgain = false;
    /* 579: الرفع بيرجّع نتيجة حقيقية — وبدون أي استدعاء ذاتي (الاستدعاء الذاتي كان بيفجّر الستاك) */
    let cloudFlushPromise = null;
    function cloudFlushAll() {
      if (cloudFlushPromise) { cloudFlushAgain = true; return cloudFlushPromise; }
      const failed = [], skipped = [];
      cloudFlushPromise = (async function () {
        try {
          let round = 0;
          do {
            cloudFlushAgain = false;
            cloudFlushing = true;
            const keys = cloudDirtyGet();
            for (let i = 0; i < keys.length; i++) {
              const key = keys[i];
              try {
                const r = await cloudFlushKey(key);
                if (r && r.uploaded === false && !skipped.some(function (x) { return x.key === key; })) skipped.push({ key: key, reason: (r.reason || '') });
              } catch (e) {
                cloudFailStreak++;
                if (!failed.some(function (x) { return x.key === key; })) failed.push({ key: key, reason: String((e && e.message) || e).slice(0, 80) });
                console.warn('cloud push failed, will retry', key, e);
                if (Date.now() - cloudFailToastAt > 60000) { cloudFailToastAt = Date.now(); try { showToast('تعذّر الرفع للسحابة حاليًا، هيعيد المحاولة تلقائيًا'); } catch (_) {} }
              }
            }
            round++;
          } while (cloudFlushAgain && round < 2);
        } catch (e) {
          failed.push({ key: '(flush)', reason: String((e && e.message) || e).slice(0, 80) });
        } finally {
          cloudFlushing = false;
          try { updateCloudSyncBanner(); } catch (_) {}
        }
        /* 1226f: أي مفتاح لسه في dirty بعد الدورة = ما اتبعتش فعلًا → فشل صريح (ممنوع ok كاذب) */
        try {
          const _left = cloudDirtyGet().filter(function (k) { return keys.indexOf(k) > -1; });
          _left.forEach(function (k) { if (!failed.some(function (f) { return f.key === k; })) failed.push({ key: k, reason: 'ما اتبعتش للسيرفر' }); });
        } catch (_eLeft) {}
        const ok = failed.length === 0 && skipped.length === 0;
        let msg = '';
        if (failed.length) msg = 'فشل رفع: ' + failed.map(function (f) { return f.key + ' (' + f.reason + ')'; }).join(' · ');
        else if (skipped.length) msg = (skipped[0].reason || 'ما اترفعش') + (skipped.length > 1 ? ' (' + skipped.length + ' مفاتيح)' : '');
        return { ok: ok, failed: failed, skipped: skipped, msg: msg };
      })();
      /* 1226f: التنضيف بعد ما الـpromise تتسجّل — كان بينضّف قبل التسجيل فيفضل معلّق للأبد
         وكل flush بعدها بيرجّع نفس الـpromise المحلولة بـok:true من غير أي كتابة. */
      var _p = cloudFlushPromise;
      _p.then(function () { if (cloudFlushPromise === _p) cloudFlushPromise = null; }, function () { if (cloudFlushPromise === _p) cloudFlushPromise = null; });
      return _p;
    }

    function cloudPush(key, data) {
      if (CLOUD_SYNC_KEYS.indexOf(key) === -1) return Promise.resolve();
      if (!cloudCanWrite(key)) {
        /* 584: زائر بلا جلسة — القيمة اتحفظت على جهازه خلاص في safeSaveStorage. ممنوع ندخّلها
           طابور «مش مرفوع»: الطابور مالوش مخرج بدون جلسة، وكان بيطلّع بانر ورسالة إدارية للعميل. */
        if (!cloudBannerAllowed()) return Promise.resolve();
        const d = cloudDirtyGet(); if (d.indexOf(key) === -1) { d.push(key); cloudDirtySet(d); }
        /* 586: البانر لازم يظهر فورًا للأدمن بلا جلسة — مش مستني دورة الـ15 ثانية ولا cloudFlushAll */
        try { cloudLastError = 'مفيش تسجيل دخول للسحابة على الجهاز ده — سجل دخول من إعدادات الإدارة'; updateCloudSyncBanner(); } catch (_e586) {}
        if (Date.now() - cloudFailToastAt > 60000) { cloudFailToastAt = Date.now(); try { showToast(' مش مسجل دخول السحابة — التعديل اتحفظ على جهازك بس وهيترفع أول ما تسجل دخول'); } catch (_) {} }
        return Promise.resolve();
      }
      cloudDirtyAdd(key);
      return cloudFlushAll();
    }

    function syncMetaGet() {
      try { return JSON.parse(localStorage.getItem('abuelhamd_sync_meta') || '{}'); } catch (_) { return {}; }
    }
    function syncMetaStamp(key, ts) {
      const m = syncMetaGet();
      m[key] = ts || Date.now();
      try { localStorage.setItem('abuelhamd_sync_meta', JSON.stringify(m)); } catch (_) {}
    }

    async function cloudPoll() {
      try {
        const tok = await cloudToken();
        const tbl = cloudReadTable(tok);
        const res = await fetch(SUPABASE_URL + '/rest/v1/' + tbl + '?select=key,updated_at', { headers: cloudHeaders(null, tok) });
        if (!res.ok) return;
        const rows = await res.json();
        const meta = syncMetaGet();
        const dirty = cloudDirtyGet();
        for (const r of rows) {
          if (CLOUD_SYNC_KEYS.indexOf(r.key) === -1 || dirty.indexOf(r.key) !== -1) continue;
          const cu = Date.parse(r.updated_at) || 0;
          if (cu > (meta[r.key] || 0)) {
            const vr = await fetch(SUPABASE_URL + '/rest/v1/' + tbl + '?select=value,updated_at&key=eq.' + encodeURIComponent(r.key), { headers: cloudHeaders(null, tok) });
            if (!vr.ok) continue;
            const arr = await vr.json();
            if (arr[0]) { cloudAssignLocal(r.key, arr[0].value); syncMetaStamp(r.key, Date.parse(arr[0].updated_at) || cu); }
          }
        }
      } catch (_) {}
    }

    async function initCloudSync() {
      try {
        const tok0 = await cloudToken();
        /* v465: بنسحب مفاتيح التطبيق بس — الجدول فيه نسخ احتياطية كبيرة (١٦٤١ ك.ب + ٤٣٢ ك.ب) الزائر مش محتاجها،
           وكان بيحمّل ٢٫٩ م.ب عشان يرسم ٣٠ كارت. */
        const SYNC_KEYS_Q = ['abuelhamd_properties', 'abuelhamd_pending', 'abuelhamd_news', 'abuelhamd_hidden_sections', 'abuelhamd_malls', 'abuelhamd_malls_sale'];
        const res = await fetch(SUPABASE_URL + '/rest/v1/' + cloudReadTable(tok0) + '?select=key,value,updated_at&key=in.(' + SYNC_KEYS_Q.join(',') + ')', { headers: cloudHeaders(null, tok0) });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        const byKey = {};
        (data || []).forEach(r => { byKey[r.key] = r; });
        /* 538: العروض بتتقرا من نفس مصدر اللايف public_kv — قراءة بس (الكتابة تفضل على جدول الستيدج).
           جدول الستيدج كان فيه نسخة قديمة بـ28 عرض فنقص 5 عروض موجودة على اللايف. */
        try {
          const liveRes = await fetch(SUPABASE_URL + '/rest/v1/public_kv?select=value,updated_at&key=eq.abuelhamd_properties', { headers: cloudHeaders(null, null) });
          if (liveRes.ok) {
            const lr = await liveRes.json();
            if (lr && lr[0] && lr[0].value) byKey['abuelhamd_properties'] = { key: 'abuelhamd_properties', value: lr[0].value, updated_at: lr[0].updated_at };
            /* 544: لو التحميل البارد رسم صفر عرض، نعيد المحاولة بعد لحظتين */
            setTimeout(async function () {
              try {
                if (Array.isArray(properties) && properties.length > 0) return;
                const r2 = await fetch(SUPABASE_URL + '/rest/v1/public_kv?select=value,updated_at&key=eq.abuelhamd_properties', { headers: cloudHeaders(null, null) });
                if (!r2.ok) return;
                const rr = await r2.json();
                if (rr && rr[0] && rr[0].value) { cloudAssignLocal('abuelhamd_properties', rr[0].value); window.__propsLoading = false; }
              } catch (_) {}
            }, 2000);
          }
        } catch (_) {}
        const meta = syncMetaGet();
        /* 584: أجهزة الزوار اللي ورثت طابور «مش مرفوع» من نسخة قديمة (قبل الوضع الصارم) — الزائر مالوش
           طريق يرفعه، والطابور كان بيمنع وصول بيانات السحابة الجديدة لجهازه. بنشيل المفتاح بس لو
           الختم المحلي مش أحدث من السحابة (يعني مفيش تعديل حقيقي محتمل يتضيع). */
        try {
          /* 586: النضيف للزوار بس — مفيش علامة إدارة على الجهاز، والقيمة المحلية مطابقة للسحابة بايت ببايت */
          if (!cloudBannerAllowed() && !cloudHasSession()) {
            const _d = cloudDirtyGet();
            if (_d.length) {
              /* 586: ممنوع نشيل مفتاح إلا لو القيمة المحلية مطابقة بايت ببايت لقيمة السحابة.
                 أي اختلاف = ممكن يكون تعديل حقيقي → المفتاح يفضل والقيمة المحلية تكسب. */
              const _keep = _d.filter(function (k) {
                const localRaw = localStorage.getItem(k);
                if (localRaw === null) return false;                 /* مفيش قيمة محلية → مفيش حاجة تتضيع */
                if (!byKey[k]) return true;                          /* السحابة مفيهاش المفتاح → المحلي هو الوحيد */
                let cloudRaw = null;
                try { cloudRaw = JSON.stringify(byKey[k].value); } catch (_e0) { cloudRaw = null; }
                if (cloudRaw === null) return true;
                try { return JSON.stringify(JSON.parse(localRaw)) !== cloudRaw; } catch (_e1) { return localRaw !== cloudRaw; }
              });
              if (_keep.length !== _d.length) cloudDirtySet(_keep);
              if (!_keep.length) cloudLastError = '';
            }
          }
        } catch (_e584) {}
        const migrated = localStorage.getItem('abuelhamd_cloud_v2') === '1';
        const dirty = cloudDirtyGet();
        /* v465: الإعلانات الأول عشان الكروت ترسم بدري مش بعد ما نخلص باقي المفاتيح */
        const applyKeys = ['abuelhamd_properties'].concat(CLOUD_SYNC_KEYS.filter(function (k) { return k !== 'abuelhamd_properties'; }));
        if (applyKeys.indexOf('abuelhamd_malls_sale') === -1) applyKeys.push('abuelhamd_malls_sale');
        for (const key of applyKeys) {
          const localRaw = localStorage.getItem(key);
          if (key in byKey) {
            const cloudUpdated = Date.parse(byKey[key].updated_at) || 0;
            let sameAsCloud = false;
            if (localRaw !== null) { try { sameAsCloud = JSON.stringify(JSON.parse(localRaw)) === JSON.stringify(byKey[key].value); } catch (_) {} }
            if (localRaw === null) {
              cloudAssignLocal(key, byKey[key].value); syncMetaStamp(key, cloudUpdated);
            } else if (sameAsCloud) {
              syncMetaStamp(key, cloudUpdated); cloudDirtyDel(key);
            } else if (dirty.indexOf(key) !== -1 || (!migrated && (!meta[key] || meta[key] >= cloudUpdated))) {
              // تغييرات محلية لسه ما اترفعتش: ارفعها (المحلي بيكسب)
              cloudDirtyAdd(key);
            } else {
              cloudAssignLocal(key, byKey[key].value); syncMetaStamp(key, cloudUpdated);
            }
          } else if (localRaw !== null) {
            cloudDirtyAdd(key);
          }
        }
        try { localStorage.setItem('abuelhamd_cloud_v2', '1'); } catch (_) {}
        /* v459: الزائر المجهول بيمشي على المسار ده (مش cloudPullAll) — لازم نطفي علم التحميل هنا كمان */
        window.__propsLoading = false; try { handleSearchFilter(); } catch (_) {}
        /* v463: بعد وصول البيانات الدرج/التابات بيتبنوا من جديد، فبندي الإخفاء ضربة تانية بعد كل رسم */
        try { if (typeof applySectionVisibilityUI === 'function') applySectionVisibilityUI(); } catch (_) {}
        [400, 1500, 3000].forEach(function (ms) {
          setTimeout(function () { try { if (typeof applySectionVisibilityUI === 'function') applySectionVisibilityUI(); } catch (_) {} }, ms);
        });
        await cloudFlushAll();
        /* 586: الأدمن لازم يشوف البانر بعد التحميل على طول لو فيه مفتاح مستني — مش مستني أول حفظ */
        try { updateCloudSyncBanner(); } catch (_e586c) {}
        cloudConnected = true;
        setInterval(() => { cloudFlushAll().then(cloudPoll); }, 15000);
        window.addEventListener('online', () => { cloudFlushAll().then(cloudPoll); });
        document.addEventListener('visibilitychange', () => { if (!document.hidden) cloudFlushAll().then(cloudPoll); });
        console.log(' Cloud sync connected (v2)');
      } catch (e) {
        console.warn('Cloud sync unavailable, will retry', e);
        setTimeout(initCloudSync, 20000);
      }
    }

    function safeSaveStorage(key, data) {
      if (CLOUD_SYNC_KEYS.indexOf(key) !== -1) syncMetaStamp(key);
      let ok = true;
      try {
        localStorage.setItem(key, JSON.stringify(data));
      } catch (e) {
        ok = false;
        showToast("تنبيه: مساحة التخزين ممتلئة، يرجى تقليل عدد الصور");
      }
      // الرفع للسحابة بعد الحفظ المحلي (بيقرا النسخة المحفوظة ويعيد المحاولة لو فشل)
      if (!ok) { try { cloudOverride[key] = JSON.stringify(data); } catch (_) {} }
      cloudPush(key, data);
      return ok;
    }

    function compressImageFile(file) {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (ev) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const maxW = 800;
            const scale = img.width > maxW ? maxW / img.width : 1;
            canvas.width = img.width * scale;
            canvas.height = img.height * scale;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', 0.72));
          };
          img.onerror = () => resolve(ev.target.result);
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      });
    }

    function compressImageBlob(file) {
      return new Promise((resolve) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxW = 1200;
          const scale = img.width > maxW ? maxW / img.width : 1;
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(url);
          canvas.toBlob(b => resolve(b), 'image/jpeg', 0.78);
        };
        img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
        img.src = url;
      });
    }

    async function uploadPhotoToCloud(blob) {
      const tok = await cloudToken();
      if (!tok || !blob) return null;
      const name = 'p-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.jpg';
      const r = await fetch(SUPABASE_URL + '/storage/v1/object/photos/' + name, { method: 'POST', headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + tok, 'Content-Type': 'image/jpeg', 'x-upsert': 'true' }, body: blob });
      if (!r.ok) return null;
      return SUPABASE_URL + '/storage/v1/object/public/photos/' + name;
    }

    /* تحويل صور الخرائط (لقطات CAD الداكنة) لشكل أبيض/رمادي عند الرفع. الصور العادية بتفضل زي ما هي. */
    async function cadLookBlob(file) {
      try {
        const url = URL.createObjectURL(file);
        const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
        const sc = Math.min(1, 1000 / img.width);
        let w = Math.round(img.width * sc), h = Math.round(img.height * sc);
        let c = document.createElement('canvas'); c.width = 60; c.height = Math.max(1, Math.round(60 * h / w));
        let x = c.getContext('2d'); x.drawImage(img, 0, 0, c.width, c.height);
        const p = x.getImageData(0, 0, c.width, c.height).data; let sum = 0;
        for (let i = 0; i < p.length; i += 4) sum += Math.max(p[i], p[i + 1], p[i + 2]);
        const mean = sum / (p.length / 4) / 255;
        if (mean > 0.22) { URL.revokeObjectURL(url); return file; } /* مش لقطة CAD داكنة */
        let sy = 0, sh = h;
        if (h / w > 1.6) { sy = Math.round(h * 0.10); sh = Math.round(h * 0.70); } /* شيل شريط الموبايل وأدوات التطبيق */
        c = document.createElement('canvas'); c.width = w; c.height = sh;
        x = c.getContext('2d'); x.drawImage(img, 0, Math.round(sy / sc), img.width, Math.round(sh / sc), 0, 0, w, sh);
        URL.revokeObjectURL(url);
        const d = x.getImageData(0, 0, w, sh), a = d.data;
        for (let i = 0; i < a.length; i += 4) {
          const r = a[i] / 255, g = a[i + 1] / 255, b = a[i + 2] / 255;
          const mx = Math.max(r, g, b), mn = Math.min(r, g, b), dd = mx - mn, sat = mx > 0 ? dd / mx : 0;
          let hu = 0;
          if (dd > 1e-6) { if (mx === r) hu = (((g - b) / dd) % 6) * 60; else if (mx === g) hu = ((b - r) / dd + 2) * 60; else hu = ((r - g) / dd + 4) * 60; if (hu < 0) hu += 360; }
          const al = Math.min(1, Math.max(0, (mx - 0.10) / 0.55));
          let col = [120, 130, 142];
          if (sat > 0.35 && hu >= 75 && hu < 170) col = [112, 168, 96];
          else if (sat > 0.35 && hu >= 20 && hu < 75) col = [232, 160, 60];
          else if (sat <= 0.35 && mx > 0.75) col = [55, 65, 81];
          a[i] = 255 * (1 - al) + col[0] * al; a[i + 1] = 255 * (1 - al) + col[1] * al; a[i + 2] = 255 * (1 - al) + col[2] * al; a[i + 3] = 255;
        }
        x.putImageData(d, 0, 0);
        return await new Promise(ok => c.toBlob(bl => ok(bl || file), 'image/jpeg', 0.85));
      } catch (e) { return file; }
    }

    async function handleAdminImageUpload(e) {
      const MAX_PHOTOS = 4;
      const files = Array.from(e.target.files || []);
      const room = MAX_PHOTOS - tempAdminImages.length;
      if (room <= 0) { showToast('الحد الأقصى ' + MAX_PHOTOS + ' صور للعرض — احذف صورة الأول'); e.target.value = ''; return; }
      if (files.length > room) showToast('هنضيف أول ' + room + ' صور بس (الحد الأقصى ' + MAX_PHOTOS + ')');
      for (const f of files.slice(0, room)) {
        let added = false;
        try {
          const blob = await compressImageBlob(await cadLookBlob(f));
          const url = await uploadPhotoToCloud(blob);
          if (url) { tempAdminImages.push(url); added = true; }
        } catch (_) {}
        if (!added) {
          showToast('تعذر رفع الصورة للسحابة — اتحفظت على الجهاز مؤقتًا');
          tempAdminImages.push(await compressImageFile(await cadLookBlob(f)));
        }
        renderAdminImagesPreview();
      }
      e.target.value = '';
    }

    const CAD_MAP = {"__legacy_base64_removed__": "cad/871721_0.jpg", "https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/927a6a7e128116c32cb4e9195746a2d2.jpg": "cad/549849_0.jpg", "https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/ec0bd3895a52f15e39a9e8280d53122d.jpg": "cad/838751_0.jpg", "https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/e1761c2a1e8a5b6a3a7b8d6814f4519c.jpg": "cad/512927_0.jpg", "https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/fe2455b7971240375f57f88ac5a93adc.jpg": "cad/662350_0.jpg"};
    function cadSwap(u) { return (u && CAD_MAP[u]) || u; }
    function normalizeExternalImageUrl(rawUrl) {
      if (!rawUrl || typeof rawUrl !== 'string') return '';
      const url = rawUrl.trim(); /* ممنوع تبديل صورة برابط من جدول CAD_MAP */
      if (!url) return '';
      if (url.startsWith('data:image/')) return url;
      const driveFileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
      if (driveFileMatch) return `https://drive.google.com/thumbnail?id=${driveFileMatch[1]}&sz=w1600`;
      const driveOpenMatch = url.match(/drive\.google\.com\/(?:open|uc)\?.*?id=([a-zA-Z0-9_-]+)/);
      if (driveOpenMatch) return `https://drive.google.com/thumbnail?id=${driveOpenMatch[1]}&sz=w1600`;
      if (url.includes('dropbox.com') && url.includes('dl=0')) return url.replace('dl=0', 'raw=1');
      return url;
    }

    function addAdminImageUrl() {
      const input = document.getElementById('propImageUrlInput');
      if (!input) return;
      const normalized = normalizeExternalImageUrl(input.value);
      if (!normalized || !/^https?:\/\//i.test(normalized)) {
        showToast('يرجى إدخال رابط صورة صحيح');
        return;
      }
      if (tempAdminImages.length >= 4) { showToast('الحد الأقصى 4 صور للعرض'); return; }
      tempAdminImages.push(normalized);
      input.value = '';
      renderAdminImagesPreview();
      showToast('تمت إضافة رابط الصورة');
    }

    function renderAdminImagesPreview() {
      const box = document.getElementById('adminImagesPreview');
      if (!box) return;
      box.innerHTML = tempAdminImages.map((rawSrc, idx) => {
        const src = normalizeExternalImageUrl(rawSrc);
        return `
        <div class="relative w-14 h-14 rounded-xl overflow-hidden border border-slate-300 bg-slate-100">
          <img src="${src}" referrerpolicy="no-referrer" class="w-full h-full object-cover" />
          <button type="button" onclick="tempAdminImages.splice(${idx},1);renderAdminImagesPreview()" class="absolute top-0 right-0 bg-red-600 text-white w-4 h-4 text-[10px] flex items-center justify-center cursor-pointer">&times;</button>
        </div>
      `;
      }).join('');
    }

    async function handleClientImageUpload(e) {
      const files = Array.from(e.target.files || []).slice(0, 4);
      tempClientImages = [];
      for (const f of files) {
        const compressed = await compressImageFile(f);
        tempClientImages.push(compressed);
      }
    }

    function showToast(msg) {
      const box = document.getElementById('toastBox');
      if (!box) return;
      box.textContent = msg;
      box.classList.remove('hidden');
      clearTimeout(window._toastTimer);
      window._toastTimer = setTimeout(() => box.classList.add('hidden'), 3200);
    }

    function getCategoryLabel(cat) {
      try { if (typeof taxoSectionLabel === 'function') { var l = taxoSectionLabel(cat); if (l && l !== cat) return String(l).replace(/^قسم\s+/, ''); } } catch (e) {}
      const map = {
        lands: 'الأراضي',
        apartments: 'الوحدات السكنية',
        compounds: 'وحدات الكمبوندات',
        houses: 'المنازل والفيلات',
        commercial: 'الوحدات التجارية والإدارية',
        wholesale: 'سوق الجملة',
        malls: 'المولات التجارية',
        factories: 'المصانع والمخازن',
        villas: 'الفيلات',
        opportunity: 'فرص ٤٨ ساعة'
      };
      return map[cat] || cat;
    }

    function oppActive(item) { return !!(item && item.opportunity && item.oppExpiresAt && item.oppExpiresAt > Date.now()); }
    function oppRemainingText(exp) {
      const ms = exp - Date.now();
      if (ms <= 0) return 'انتهت';
      const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
      return Number(h).toLocaleString('ar-EG') + ' ساعة و ' + Number(m).toLocaleString('ar-EG') + ' دقيقة';
    }
    function updateOppCountdowns() {
      let anyExpired = false;
      document.querySelectorAll('[data-opp-exp]').forEach(el => {
        const exp = +el.getAttribute('data-opp-exp');
        if (Date.now() > exp) anyExpired = true;
        else el.textContent = oppRemainingText(exp);
      });
      if (anyExpired) handleSearchFilter();
    }
    setInterval(updateOppCountdowns, 30000);
    function toggleOpportunity(id) {
      const idx = properties.findIndex(x => x.id === id);
      if (idx === -1) return;
      if (oppActive(properties[idx])) {
        properties[idx].opportunity = false;
        properties[idx].oppExpiresAt = null;
        showToast('اتشال العرض من قسم الفرص');
        logAdminAction('إزالة من الفرص', properties[idx].title);
      } else {
        properties[idx].opportunity = true;
        properties[idx].oppStartedAt = Date.now();
        properties[idx].oppExpiresAt = Date.now() + 48 * 3600 * 1000;
        showToast('اتضاف العرض لقسم الفرص ٤٨ ساعة ');
        logAdminAction('إضافة لقسم الفرص ٤٨ ساعة', properties[idx].title);
      }
      safeSaveStorage('abuelhamd_properties', properties);
      handleSearchFilter();
    }

    function updateStats() {
      /* v511: الأرقام كانت بتعدّ العقارات المخفية (٢٨) بينما «أحدث العروض» ٢٧، وخانة «التجارية والإدارية»
         كانت مكتوبة ثابتة ١ ومش بتتحسب. الحل: نفس قواعد العرض — استبعاد المخفي والمباع والأقسام المخفية. */
      const counts = { lands: 0, apartments: 0, compounds: 0, houses: 0, malls: 0, factories: 0, commercial: 0 };
      const hs = (typeof hiddenSections === 'object' && hiddenSections) ? hiddenSections : {};
      /* v474: العدّاد لازم يعدّ بنفس مفتاح القسم (stageCat) — كان بيعدّ category الخام
         فكان بيقول «مولات ٢» والقسم فاضي، و«تجاري ٠» والقسم فيه ٢. */
      properties.forEach(p => {
        if (!p || p.sold || p.hidden) return;
        const k = (typeof stageCat === 'function') ? stageCat(p) : p.category;
        if (hs[k]) return;
        if (counts[k] !== undefined) counts[k]++;
      });
      Object.keys(counts).forEach(k => {
        const el = document.getElementById(`stat-${k}`);
        if (el) el.textContent = counts[k];
      });
      updatePendingBadges();
    }

    function updatePendingBadges() {
      const badge = document.getElementById('pendingCountBadge');
      const headerBadge = document.getElementById('headerPendingCountBadge');
      const dot = document.getElementById('headerPendingDot');
      if (badge) badge.textContent = pendingSubmissions.length;
      if (headerBadge) headerBadge.textContent = pendingSubmissions.length;
      if (dot) {
        if (isAdminMode && pendingSubmissions.length > 0) dot.classList.remove('hidden');
        else dot.classList.add('hidden');
      }
    }

    let pendingAfterAdminLogin = false;
    let chatsAfterAdminLogin = false;
    function openPendingRequestsEntry() {
      if (isAdminMode) {
        switchTab('pending');
      } else {
        pendingAfterAdminLogin = true;
        handleAdminAccess();
      }
    }
    function openChatsAdminEntry() {
      if (isAdminMode) {
        switchTab('chats');
      } else {
        chatsAfterAdminLogin = true;
        handleAdminAccess();
      }
    }

    function switchTab(tab) {
      currentTab = tab;
      document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('bg-gold-500', 'text-navy-950');
        btn.classList.add('text-slate-300');
      });
      const activeBtn = document.getElementById(`tab-${tab}`);
      if (activeBtn) {
        activeBtn.classList.add('bg-gold-500', 'text-navy-950');
        activeBtn.classList.remove('text-slate-300');
      }

      const propSec = document.getElementById('propertiesSection');
      const filterSec = document.getElementById('filterSection');
      const newsSec = document.getElementById('newsSection');
      const mapSec = document.getElementById('citymapSection');
      const lmSec = document.getElementById('landmarksSection');
      const pendSec = document.getElementById('pendingSection');
      const chatsSec = document.getElementById('chatsSection');
      const calcSec = document.getElementById('calculatorSection');

      propSec.classList.add('hidden');
      filterSec.classList.add('hidden');
      newsSec.classList.add('hidden');
      if (mapSec) mapSec.classList.add('hidden');
      if (lmSec) lmSec.classList.add('hidden');
      var vSec = document.getElementById('videosSection');
      if (vSec) vSec.classList.add('hidden');
      pendSec.classList.add('hidden');
      if (chatsSec) chatsSec.classList.add('hidden');
      if (calcSec) calcSec.classList.add('hidden');

      if (tab === 'news') {
        newsSec.classList.remove('hidden');
        renderNews();
        return;
      }
      if (tab === 'videos') {
        var vBox = document.getElementById('videosSection');
        if (vBox) { vBox.classList.remove('hidden'); if (typeof window.renderVideos === 'function') window.renderVideos(); }
        return;
      }
      if (tab === 'landmarks') {
        if (lmSec) lmSec.classList.remove('hidden');
        renderLandmarks();
        return;
      }
      if (tab === 'citymap') {
        if (mapSec) mapSec.classList.remove('hidden');
        if (window.cityMapInit) setTimeout(window.cityMapInit, 50);
        return;
      }
      if (tab === 'pending') {
        if (!isAdminMode) { openPendingRequestsEntry(); return; }
        pendSec.classList.remove('hidden');
        renderPendingSubmissions();
        return;
      }
      if (tab === 'chats') {
        if (!isAdminMode) { openChatsAdminEntry(); return; }
        if (chatsSec) chatsSec.classList.remove('hidden');
        if (typeof renderChatsAdmin === 'function') renderChatsAdmin(true);
        return;
      }
      if (tab === 'calculator') {
        if (calcSec) calcSec.classList.remove('hidden');
        renderCalculator();
        return;
      }

      propSec.classList.remove('hidden');
      if (filterSec) filterSec.classList.remove('hidden');

      const headingEl = document.getElementById('sectionHeading');
      if (headingEl) {
        headingEl.innerHTML = `<i class="fa-solid fa-layer-group text-gold-600"></i> <span>${tab === 'latest' ? 'أحدث العروض العقارية' : getCategoryLabel(tab)}</span>`;
      }

      const filterSub = document.getElementById('filterSubcat');
      const catalog = getCatalog();
      if (filterSub) {
        let subOpts = `<option value="">كل التصنيفات الفرعية</option>`;
        /* 1226: فلتر البحث من نفس مصدر الأقسام النشطة */
        const _active = (typeof window.__activeSectionKeys === 'function') ? window.__activeSectionKeys() : Object.keys(catalog);
        if (tab !== 'latest' && catalog[tab] && _active.indexOf(tab) > -1) {
          subOpts += Object.keys(catalog[tab]).map(s => `<option value="${s}">${s}</option>`).join('');
        } else {
          _active.forEach(cKey => {
            Object.keys(catalog[cKey] || {}).forEach(s => {
              subOpts += `<option value="${s}">${s}</option>`;
            });
          });
        }
        filterSub.innerHTML = subOpts;
      }

      handleSearchFilter();
    }

    /* staging v15: عمارات الإسكان تظهر تحت المنازل والفيلات بطلب المالك ٠٣-١٢ (عرض فقط — بيانات app_kv المشتركة لا تتغير) */
    /* 868: قسم الإعلان هو اللي محفوظ في الإعلان نفسه — مفيش أي إعادة تصنيف ولا قايمة مكتوبة في الكود */
    function stageCat(p){ if(!p) return p; return p.category; }
    /* ٦١٥: الفلتر المخفي — قيمة بحث محفوظة من المتصفح كانت بتفلتر كل الأقسام من غير ما تبان */
    window.clearAllFilters = function () {
      try {
        var s1 = document.getElementById('searchInput'); if (s1) s1.value = '';
        var s0 = document.getElementById('v3Search'); if (s0) s0.value = '';
        var s2 = document.getElementById('filterSubcat'); if (s2) s2.value = '';
        var s3 = document.getElementById('filterStatus'); if (s3) s3.value = '';
        window.__compFilter = null;
        if (typeof handleSearchFilter === 'function') handleSearchFilter();
      } catch (e) {}
    };
    function handleSearchFilter() {
      /* v402: توحيد الأرقام العربية/اللاتينية في البحث (٣٤ = 34) */
      const __dg = t => String(t == null ? '' : t).replace(/[٠-٩]/g, c => c.charCodeAt(0) - 1632).replace(/[۰-۹]/g, c => c.charCodeAt(0) - 1776);
      const q = __dg(document.getElementById('searchInput')?.value || '').trim().toLowerCase();
      const subFilter = document.getElementById('filterSubcat')?.value || '';
      const statusFilter = document.getElementById('filterStatus')?.value || '';
      const sortBy = document.getElementById('sortSelect')?.value || 'newest';
      try { window.__updateFilterBar && window.__updateFilterBar(q, subFilter, statusFilter); } catch (e) {}

      let list = [...properties];

      if (!isAdminMode) {
        list = list.filter(p => !p.hidden && !hiddenSections[p.category]);
      }

      if (currentTab === 'opportunity') {
        list = list.filter(p => oppActive(p));
      } else if (currentTab !== 'latest' && currentTab !== 'news' && currentTab !== 'citymap' && currentTab !== 'landmarks' && currentTab !== 'pending' && currentTab !== 'calculator') {
        list = list.filter(p => stageCat(p) === currentTab);
      }

      if (subFilter) list = list.filter(p => p.subcategory === subFilter);
      /* staging v35: فلتر كمبوند من بطاقات «وحدات الكمبوندات» (محسوب من الوحدات المنشورة) */
      if (window.__compFilter) { const __cf = window.__compFilter; list = list.filter(p => window.__matchCompound ? window.__matchCompound(p) === __cf : true); }
      if (statusFilter === 'available') list = list.filter(p => !p.sold);
      else if (statusFilter === 'sold') list = list.filter(p => p.sold);

      if (q) {
        /* 1228: بحث ذكي — «مجاورة + رقم قطعة» و«رقم قطعة» لوحده (وضع الإدارة/المالك فقط) */
        const __grp = t => (__dg(t == null ? '' : t).match(/\d+/g) || []);
        const __plotNums = p => __grp([p.secretNumber,
          p.apartmentUnitDetails && p.apartmentUnitDetails.buildingOrPlot,
          p.smallInvestorDetails && p.smallInvestorDetails.buildingOrPlot].filter(Boolean).join(' '));
        const __zoneNums = p => __grp([p.location, p.subcategory].filter(Boolean).join(' '));
        const __hayOf = p => __dg([
            ...[pubItem(p)].map(q2 => [q2.title, q2.location, q2.notes]).flat(), p.subcategory,
            String(p.area || ''),
            isAdminMode ? (p.secretNumber || '') : '',
            isAdminMode ? [p.apartmentUnitDetails && p.apartmentUnitDetails.buildingOrPlot, p.apartmentUnitDetails && p.apartmentUnitDetails.unitNo, p.smallInvestorDetails && p.smallInvestorDetails.buildingNo, p.smallInvestorDetails && p.smallInvestorDetails.unitNo].filter(Boolean).join(' ') : '',
            isAdminMode ? (p.ownerPhone || '') : ''
          ].join(' ').toLowerCase());
        const __eq = (arr, n) => arr.some(x => String(parseInt(x, 10)) === n);
        let __done = false;
        if (isAdminMode) {
          const __q2 = __dg(q).replace(/(مجاوره|مجاورة|قطعه|قطعة|رقم|وحده|وحدة|عماره|عمارة|بلوك|قطاع|شقه|شقة)/g, ' ').trim();
          const __bare = /^[\d\s\-]+$/.test(__q2);
          const __nums = (__q2.match(/\d+/g) || []).filter(n => n.length <= 4);
          if (__bare && __nums.length === 1) {
            const n = String(parseInt(__nums[0], 10));
            const hits = list.filter(p => __eq(__plotNums(p), n));
            list = hits.length ? hits : list.filter(p => __eq(__zoneNums(p), n) || String(parseInt(p.area, 10) || '') === n);
            __done = true;
          } else if (__bare && __nums.length === 2) {
            const z = String(parseInt(__nums[0], 10)), n = String(parseInt(__nums[1], 10));
            const hits = list.filter(p => __eq(__plotNums(p), n) && __eq(__zoneNums(p), z));
            if (hits.length) { list = hits; __done = true; }
          }
        }
        if (!__done) list = list.filter(p => __hayOf(p).includes(q));
      }

      if (!(window.priceVisible && window.priceVisible()) && (sortBy === 'priceAsc' || sortBy === 'priceDesc')) sortBy = 'newest';
      if (sortBy === 'priceAsc') list.sort((a, b) => (a.totalPrice || 0) - (b.totalPrice || 0));
      else if (sortBy === 'priceDesc') list.sort((a, b) => (b.totalPrice || 0) - (a.totalPrice || 0));
      else if (sortBy === 'areaDesc') list.sort((a, b) => (b.area || 0) - (a.area || 0));
      else list.sort((a, b) => __pubT(b) - __pubT(a));

      const counter = document.getElementById('resultsCounter');
      if (window.__propsLoading && list.length === 0) { if (counter) counter.textContent = 'بيحمّل…'; const g0 = document.getElementById('propertiesGrid'); if (g0) g0.innerHTML = '<div data-loadmsg1204="loading" class="col-span-full bg-white p-10 rounded-3xl border border-slate-200 text-center text-sm font-black text-slate-500">جاري تحميل العروض...</div>'; return; }
      /* 1204: العلَم والحالة بيتحددوا بعد الجلب في settle() — هنا بس تأكيد إن فيه عروض */
      if (typeof properties !== 'undefined' && properties && properties.length) { window.__propsReady = 1; if (!window.__propsState || window.__propsState === 'loading') window.__propsState = 'ready'; }
      window.__activeResultFilter = !!(q || subFilter || statusFilter || window.__compFilter);
      if (counter) counter.textContent = list.length ? `${list.length} عرض` : (window.__propsState === 'error' ? 'تعذّر التحميل' : (window.__activeResultFilter ? 'مفيش نتايج للبحث ده — جرّب رقم أو كلمة تانية' : (window.__propsState === 'empty' ? 'لا توجد عروض في القسم حاليًا' : (window.__propsState === 'error' ? 'تعذّر التحميل — جرّب تاني' : 'جاري تحميل العروض...'))));

      const grid = document.getElementById('propertiesGrid');
      if (!grid) return;

      /* 1072: الرسم مرة واحدة بس — نفس التاب/الفلتر/العدد = مفيش إعادة بناء للجريد */
      var __sig = [currentTab, list.length, q, subFilter, statusFilter, sortBy, isAdminMode ? 1 : 0, window.__compFilter || '', (properties[0] && properties[0].id) || ''].join('|');
      if (window.__pgSig === __sig) return;
      window.__pgSig = __sig;

      if (list.length === 0) {
        /* 976: ممنوع «لا توجد عروض» عند الفشل — الرسالة للحالة empty بس */
        var __st = window.__propsState;
        if (__st === 'error') {
          grid.innerHTML = `<div class="col-span-full bg-white p-8 rounded-3xl border border-red-200 text-center space-y-3">
            <i class="fa-solid fa-triangle-exclamation text-3xl text-red-500"></i>
            <div class="text-sm font-black text-red-800">تعذّر تحميل العروض — المشكلة في الاتصال مش في الموقع</div>
            <div class="text-xs font-bold text-slate-600">اتأكد من الإنترنت وجرّب تاني.</div>
            <button type="button" onclick="window.__retryProps1204&&window.__retryProps1204()" class="bg-navy-900 text-gold-400 text-xs font-black px-4 py-2 rounded-xl">جرّب تاني</button>
          </div>`;
          return;
        }
        if (__st !== 'empty') {
          grid.innerHTML = `<div class="col-span-full bg-white p-8 rounded-3xl border border-slate-200 text-center space-y-2"><i class="fa-solid fa-circle-notch fa-spin text-2xl text-gold-500"></i><div class="text-sm font-black text-slate-600">جاري تحميل العروض…</div></div>`;
          return;
        }
        grid.innerHTML = `<div class="col-span-full bg-white p-10 rounded-3xl border border-slate-200 text-center space-y-2">
          <i class="fa-solid fa-folder-open text-3xl text-slate-300"></i>
          <div data-empty="1" class="text-sm font-black text-slate-600">${(q || subFilter || statusFilter || window.__compFilter) ? 'لا توجد عروض مطابقة للفلتر الحالي — اضغط «مسح الفلتر» فوق' : 'لا توجد عروض في القسم حاليًا'}</div>
        </div>`;
        return;
      }

      /* 1068: رندر تدريجي — ٨ كروت أول، والباقي دفعات ٤ في وقت الخمول. كل كارت مرة واحدة، والعدّاد يمنع التكرار */
      var INITIAL_COUNT = 12, BATCH_COUNT = 7, CHUNK_DELAY_MS = 260;
      var __first = list.slice(0, INITIAL_COUNT), __rest = list.slice(INITIAL_COUNT);
      grid.innerHTML = __first.map(function(it){ return createPropertyCardHTML(it); }).join('');
      if (typeof updCardPos === 'function') updCardPos();
      window.__pgToken = (window.__pgToken || 0) + 1;
      var __tok = window.__pgToken, __i = 0;
      function __more(){
        if (__tok !== window.__pgToken) return;
        if (__i >= __rest.length) return;
        var chunk = __rest.slice(__i, __i + BATCH_COUNT); __i += BATCH_COUNT;
        grid.insertAdjacentHTML('beforeend', chunk.map(function(it){ return createPropertyCardHTML(it); }).join(''));
        if (typeof updCardPos === 'function') updCardPos();
        if (__i < __rest.length) setTimeout(__more, CHUNK_DELAY_MS);
      }
      if (__rest.length) setTimeout(__more, CHUNK_DELAY_MS);
    }

    /* 1206: خريطة المصغّرات — الكارت بيقرا نسخة 640px، وصفحة التفاصيل بتفضل على الأصل */
    window.__T640 = {"data/props/prop-1797635304700_images_0.jpg":"img/t640/prop-1797635304700-0.jpg?v=2","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/photos/clean-1797633091107-7h6gc2.jpg":"img/t640/prop-1797633105008-0.jpg","data/props/prop-1797375092127_images_0.jpg":"img/t640/prop-1797375092127-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/photos/ad185-design-1797367036785.png":"img/t640/prop-1797367041740-0.jpg","data/props/prop-1797110288229_images_0.jpg":"img/t640/prop-1797110288229-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/photos/clean-1796952204711-yxbts7.jpg":"img/t640/prop-1796952236766-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/photos/clean-1796952221445-hlj2ww.jpg":"img/t640/prop-1796952236766-1.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/photos/clean-1796587381661-s0eyrn.jpg":"img/t640/prop-1796587390907-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/mig-prop-1796437737995-images-0-3ee5d531c0.jpg":"img/t640/prop-1796437737995-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/mig-prop-1796437737995-images-1-7ec3d83527.jpg":"img/t640/prop-1796437737995-1.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/mig-prop-1796248668074-images-0-575bee71a3.jpg":"img/t640/prop-1796248668074-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/mig-prop-1796248601991-images-0-5e1db761c5.jpg":"img/t640/prop-1796248601991-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/mig-prop-1796245970672-images-0-c8d8c4b833.jpg":"img/t640/prop-1796245970672-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/mig-prop-1796244527638-images-0-79b20e911c.jpg":"img/t640/prop-1796244527638-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/mig-prop-1795989858787-images-0-84d49947d5.jpg":"img/t640/prop-1795989858787-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/mig-prop-1795989837809-images-0-7d1bf9036b.jpg":"img/t640/prop-1795989837809-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/mig-prop-1795964793555-images-0-1246b86206.jpg":"img/t640/prop-1795964793555-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/mig-prop-1795818871721-images-0-a0ff9d1a1a.jpg":"img/t640/prop-1795818871721-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/927a6a7e128116c32cb4e9195746a2d2.jpg":"img/t640/prop-1795777549849-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/6e77206bcee1fd1cef8e5588607b47bd.jpg":"img/t640/prop-1795701664259-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/ec0bd3895a52f15e39a9e8280d53122d.jpg":"img/t640/prop-1795698838751-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/02add4af9972e1f4e4ca5c8f33020a07.jpg":"img/t640/prop-1795691497740-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/878860e596a8017d71a787f6b429cde6.jpg":"img/t640/prop-1795691497740-1.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/881257a54698bda4e5a9feffee601f7b.jpg":"img/t640/prop-1795660076525-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/af715de054b81d3f9e66f4369cad6432.jpg":"img/t640/prop-1795654029265-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/c67e802a1ff6bd7078d6a2519549008f.jpg":"img/t640/prop-1795653463527-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/8b29357992ccd95b6d021d2b0797bdb4.jpg":"img/t640/prop-1795652618245-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/e1761c2a1e8a5b6a3a7b8d6814f4519c.jpg":"img/t640/prop-1795649512927-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/fe2455b7971240375f57f88ac5a93adc.jpg":"img/t640/prop-1795648662350-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/210f07026302f74857e495834f8cfc71.jpg":"img/t640/prop-1795797176265-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/4bde556cd422d20761b5fd8eb05e9993.jpg":"img/t640/prop-1795797176265-1.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/cabfa1a9f82b57bc69729baf28611f20.jpg":"img/t640/prop-1795797176265-2.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/78da2c57078fa677a5c943541b9b0cbd.jpg":"img/t640/prop-1795797176265-3.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/b70dddbdc880d563b48645248117265c.jpg":"img/t640/prop-1795798434465-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/0ddf465ac1ecba2082684ec637726973.jpg":"img/t640/prop-1795798434465-1.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/3016055b7e8ab9b490b51548ad6d54e4.jpg":"img/t640/prop-1795798434465-2.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/photos/clean-1796581578807-mg7scc.jpg":"img/t640/prop-1796581660504-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/photos/clean-1796581602500-9hhx9h.jpg":"img/t640/prop-1796581660504-1.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/photos/clean-1796581620411-65mdq8.jpg":"img/t640/prop-1796581660504-2.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/mig-prop-1796579993514-images-0-37a14933bb.jpg":"img/t640/prop-1796579993514-0.jpg?v=2","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/mig-prop-1796579897960-images-0-42387abf1e.jpg":"img/t640/prop-1796579897960-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/photos/ad368-design-1797364595857.png":"img/t640/prop-1797364179861-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/photos/clean-1797364153225-a1.jpg":"img/t640/prop-1797364179861-1.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/photos/clean-1797364156716-a2.jpg":"img/t640/prop-1797364179861-2.jpg","data/props/prop-1797432855822_images_0.jpg":"img/t640/prop-1797432855822-0.jpg","data/props/prop-1797432855822_images_1.jpg":"img/t640/prop-1797432855822-1.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/p-1797435481747-card-v5.jpg":"img/t640/prop-1797435481747-0.jpg","https://ddjdejmzuucdbsprigbz.supabase.co/storage/v1/object/public/listing-photos/p-1797435481747-g4ad-v5.jpg":"img/t640/prop-1797435481747-1.jpg"};
    window.__T640set = {"prop-1796244527638-0":1,"prop-1796437737995-0":1,"prop-1797364179861-1":1,"prop-1797364179861-2":1,"prop-1796437737995-1":1,"prop-1796248601991-0":1,"prop-1796581660504-2":1,"prop-1795797176265-0":1,"prop-1795989837809-0":1,"prop-1796952236766-0":1,"prop-1795818871721-0":1,"prop-1795797176265-1":1,"prop-1796587390907-0":1,"prop-1795964793555-0":1,"prop-1796248668074-0":1,"prop-1795777549849-0":1,"prop-1796581660504-1":1,"prop-1796581660504-0":1,"prop-1795691497740-0":1,"prop-1797435481747-0":1,"prop-1797432855822-1":1,"prop-1797110288229-0":1,"prop-1797367041740-0":1,"prop-1795797176265-3":1,"prop-1797633105008-0":1,"prop-1795698838751-0":1,"prop-1795653463527-0":1,"prop-1797435481747-1":1,"prop-1795798434465-1":1,"prop-1795701664259-0":1,"prop-1795654029265-0":1,"prop-1795649512927-0":1,"prop-1797364179861-0":1,"prop-1797375092127-0":1,"prop-1795648662350-0":1,"prop-1797432855822-0":1,"prop-1795797176265-2":1,"prop-1796952236766-1":1,"prop-1795798434465-2":1,"prop-1795660076525-0":1,"prop-1797635304700-0":1,"prop-1795652618245-0":1,"prop-1796579993514-0":1,"prop-1796579897960-0":1,"prop-1795989858787-0":1,"prop-1795798434465-0":1,"prop-1795691497740-1":1,"prop-1796245970672-0":1};
    function thumbOf(u) {
      try {
        if (window.__T640 && window.__T640[u]) return window.__T640[u];
        var pid = /prop-[0-9]+/.exec(String(u));
        var idx = /_images_(\d+)/.exec(String(u));
        if (pid && idx) { var k = pid[0] + '-' + idx[1]; if (window.__T640set[k]) return 'img/t640/' + k + '.jpg?v=905'; }
        return u;
      } catch (e) { return u; }
    }
    /* 1209: كروت الصفحة الرئيسية (.hb-card) كانت بتاخد الأصل — نفس قاعدة المصغّر + احتياطي بمعرّف العرض
       (أربع عروض أول صورتها data:base64 فمفيش URL يتحوّل، والملف img/t640/prop-<id>-0.jpg موجود ليها) */
    function cardThumb(u, id) {
      try {
        var t = thumbOf(u);
        if (t && t !== u) return t;
        var k = String(id || '') + '-0';
        if (window.__T640set && window.__T640set[k]) return 'img/t640/' + k + '.jpg?v=905';
        return u;
      } catch (e) { return u; }
    }

    /* 887: خط تاني للسلامة — أي installments4Info مفيهوش paid/remaining = زي null */
    function __inst4ok(x) { return !!x && typeof x === 'object' && x.paid != null && x.remaining != null; }
    window.__inst4ok = __inst4ok;
    /* 965: منع كسر «رقم + وحدة» على سطرين */
    function nb(v){ return String(v == null ? '' : v).replace(/([0-9\u0660-\u0669])\s+(م²|م2|ج\.م|فدان|ألف|الف|متر)/g, '$1\u00A0$2'); }
    window.__nb = nb;
    function createPropertyCardHTML(item) {
      item = pubItem(item);
      const priceStr = (window.priceText ? window.priceText(item.totalPrice) : Number(item.totalPrice || 0).toLocaleString('ar-EG'));
      const _reg = !!(window.priceVisible && window.priceVisible());
      const waPrice = _reg ? ('السعر: ' + (Number(item.totalPrice || 0) > 0 ? Number(item.totalPrice).toLocaleString('ar-EG') + ' ج.م' : 'حسب الإعلان') + '\n') : '';
      const waMsg = encodeURIComponent(`السلام عليكم، أستفسر عن العرض العقاري:\n*${item.title}*\nالموقع: ${item.location}\n${item.area ? 'المساحة: ' + item.area + ' م²\n' : ''}${waPrice}${_reg && item.negotiable === true ? ' (قابل للتفاوض)' : (_reg && item.negotiable === false ? ' (غير قابل للتفاوض)' : '')}`);

      let extraSpecsHTML = '';
      if (oppActive(item)) {
        extraSpecsHTML += `<div class="bg-red-50 border border-red-300 text-red-900 px-2.5 py-1.5 rounded-xl text-[11px] font-black flex items-center gap-1.5">
          <span class="opp-blink inline-block w-2 h-2 rounded-full bg-red-600 shrink-0"></span>
          <span>فرصة — متبقي: <span data-opp-exp="${item.oppExpiresAt}">${oppRemainingText(item.oppExpiresAt)}</span></span>
        </div>`;
      }
      if (window.__inst4ok && window.__inst4ok(item.installments4Info)) {
        extraSpecsHTML += `<div class="bg-sky-50 border border-sky-200 text-sky-900 px-2.5 py-1.5 rounded-xl text-[11px] font-black">
          نظام 4 أقساط سنوية: مدفوع ${item.installments4Info.paid} • متبقي ${item.installments4Info.remaining} أقساط
        </div>`;
      }
      if (item.distinguishedVillaAptDetails) {
        const d = item.distinguishedVillaAptDetails;
        const resolvedLoc = d.mujawara || item.location;
        extraSpecsHTML += `<div class="bg-sky-50 border border-sky-200 text-sky-900 px-2.5 py-1.5 rounded-xl text-[11px] font-bold">
          المجاورة / القطاع: <span class="font-black text-navy-900">${resolvedLoc}</span>${d.floor ? ` • الدور: <span class="font-black">${d.floor}</span>` : ''}
        </div>`;
      }
      if (item.apartmentUnitDetails && item.apartmentUnitDetails.floor) {
        extraSpecsHTML += `<div class="bg-sky-50 border border-sky-200 text-sky-900 px-2.5 py-1 rounded-xl text-[11px] font-bold">
          الدور: <span class="font-black">${item.apartmentUnitDetails.floor}</span>
        </div>`;
      }
      if (window.priceVisible && window.priceVisible() && item.socialInst) { extraSpecsHTML += socHTML(item.socialInst, item.totalPrice); }
      if (item.plotClass) { extraSpecsHTML += `<div class="bg-amber-50 border border-amber-300 text-amber-900 px-2.5 py-1 rounded-xl text-[11px] font-black">نوع القطعة: ${item.plotClass === 'social' ? 'اجتماعي خالص الأقساط' : 'متوسط'}</div>`; }
      if (window.priceVisible && window.priceVisible() && item.apartmentPaymentDelivery) {
        const ap = item.apartmentPaymentDelivery;
        extraSpecsHTML += `<div class="bg-emerald-50/90 border border-emerald-200 text-emerald-950 p-2.5 rounded-xl text-[11px] font-bold space-y-1">
          <div>سعر المتر: <span class="font-black">${Number(ap.pricePerMeter || 0).toLocaleString('ar-EG')} ج.م</span> • الاستلام: <span class="font-black text-emerald-800">${ap.deliveryTime || 'استلام فوري'}</span> • التشطيب: <span class="font-black">${ap.finishStatus || 'على الطوب'}</span></div>
          ${ap.payMode === 'installments' ? `
            <div>المقدم: <span class="font-black">${Number(ap.downPayment || 0).toLocaleString('ar-EG')} ج.م</span> • نظام التقسيط: <span class="font-black">${ap.freq}</span> لمدة <span class="font-black">${ap.years} سنوات</span> (${ap.installmentsCount} قسط)</div>
            <div class="text-navy-900 font-black">قيمة كل قسط: ${Number(ap.singleInstallmentVal || 0).toLocaleString('ar-EG')} ج.م${ap.lastInstallmentVal && ap.lastInstallmentVal !== ap.singleInstallmentVal ? ` • القسط الأخير: ${Number(ap.lastInstallmentVal).toLocaleString('ar-EG')} ج.م` : ''}</div>
            ${ap.saleType === 'resale' ? `
            <div>المدفوع حتى الآن: <span class="font-black">${Number(ap.paidAmount || 0).toLocaleString('ar-EG')} ج.م</span> • المتبقي: <span class="font-black">${Number(ap.remainingAmount || 0).toLocaleString('ar-EG')} ج.م</span> (${Number(ap.remainingInstallmentsCount || 0).toLocaleString('ar-EG')} قسط / حوالي ${ap.remainingYears} سنة) • <span class="font-black text-emerald-800">ريسيل</span></div>` : ''}
            <div class="text-slate-500">الأرقام تقديرية محسوبة من السعر الإجمالي والمقدم ومدة التقسيط — تُعتمد أقساط العقد عند الاتفاق</div>
          ` : `<div class="text-emerald-800 font-black">نظام السداد: كاش بالكامل</div>`}
          ${isAdminMode && item.overPrice ? `<div class="text-red-700 font-black">الأوفر (للإدارة فقط): ${Number(item.overPrice).toLocaleString('ar-EG')} ج.م</div><div class="text-red-700 font-black">كاش البائع (المدفوع حتى الآن + الأوفر): ${Number((ap.paidAmount || 0) + item.overPrice).toLocaleString('ar-EG')} ج.م • المتبقي أقساط: ${Number(ap.remainingAmount || 0).toLocaleString('ar-EG')} ج.م</div>` : ''}
        </div>`;
      }
      if (item.smallInvestorDetails && item.smallInvestorDetails.floor) {
        extraSpecsHTML += `<div class="bg-emerald-50 border border-emerald-200 text-emerald-900 px-2.5 py-1 rounded-xl text-[11px] font-bold">
          الدور: ${item.smallInvestorDetails.floor}
        </div>`;
      }
      if (window.priceVisible && window.priceVisible() && item.compoundDetails) {
        const c = item.compoundDetails;
        extraSpecsHTML += `<div style="background:#F8FAFC;border:1px solid #E2E8F0;color:#334155" class="p-2.5 rounded-xl text-[11px] font-bold space-y-1">
                    ${(c.building || c.floor || c.delivery) ? `<div>${c.building ? `عمارة: <span class="font-black">${c.building}</span>` : ''}${c.floor ? `${c.building ? ' • ' : ''}الدور: <span class="font-black">${c.floor}</span>` : ''}${c.delivery ? `${(c.building || c.floor) ? ' • ' : ''}الاستلام: <span class="font-black text-slate-800">${c.delivery}</span>` : ''}</div>` : ''}
          <div>سعر المتر (من الإجمالي): <span class="font-black">${Number(c.pricePerMeter || 0).toLocaleString('ar-EG')} ج.م</span> • النظام: <span class="font-black">${c.freq || '-'}</span></div>
          ${c.saleType ? `
            <div>قيمة القسط: <span class="font-black">${Number(c.instValue || 0).toLocaleString('ar-EG')} ج.م</span> (${c.freq || ''}) × <span class="font-black">${Number(c.instCount || 0).toLocaleString('ar-EG')}</span> قسط${c.lastInstValue && c.lastInstValue !== c.instValue ? ` • القسط الأخير: <span class="font-black">${Number(c.lastInstValue).toLocaleString('ar-EG')} ج.م</span>` : ''} • المقدم: <span class="font-black">${Number(c.downPayment || 0).toLocaleString('ar-EG')} ج.م</span></div>
            ${c.saleType === 'resale' ? `<div>المدفوع حتى الآن: <span class="font-black">${Number(c.paidAmount || 0).toLocaleString('ar-EG')} ج.م</span> • المتبقي: <span class="font-black">${Number(c.remainingAmount || 0).toLocaleString('ar-EG')} ج.م</span> (${Number(c.remainingCount || 0).toLocaleString('ar-EG')} قسط / حوالي ${c.remainingYears} سنة) • <span class="font-black text-slate-800">ريسيل</span></div>` : ''}
            <div>الإجمالي: <span class="font-black text-slate-800">${Number(item.totalPrice || 0).toLocaleString('ar-EG')} ج.م</span></div>
            <div class="text-slate-500">الأرقام تقديرية محسوبة من السعر الإجمالي والمقدم ومدة التقسيط — تُعتمد أقساط العقد عند الاتفاق</div>
            ${isAdminMode && item.overPrice ? `<div class="text-red-700 font-black">الأوفر (للإدارة فقط): ${Number(item.overPrice).toLocaleString('ar-EG')} ج.م</div><div class="text-red-700 font-black">كاش البائع (المدفوع حتى الآن + الأوفر): ${Number((c.paidAmount || 0) + item.overPrice).toLocaleString('ar-EG')} ج.م • المتبقي أقساط: ${Number(c.remainingAmount || 0).toLocaleString('ar-EG')} ج.م</div>` : ''}
          ` : (c.instValue ? `<div>المدفوع: <span class="font-black">${Number(c.paid || 0).toLocaleString('ar-EG')} ج.م</span> • القسط: <span class="font-black">${Number(c.instValue).toLocaleString('ar-EG')} ج.م ${c.freq || ''}</span></div><div>الأقساط المتبقية: <span class="font-black">${Number(c.instCount || 0).toLocaleString('ar-EG')} قسط</span> (${Number(c.remInstallments || 0).toLocaleString('ar-EG')} ج.م) • الإجمالي: <span class="font-black text-slate-800">${Number(item.totalPrice || 0).toLocaleString('ar-EG')} ج.م</span></div>` : c.remInstallments ? `<div>الأقساط المتبقية: <span class="font-black">${Number(c.remInstallments).toLocaleString('ar-EG')} ج.م</span> (${c.duration || ''})</div>` : '')}
        </div>`;
      }
      if (window.priceVisible && window.priceVisible() && item.mallDetails) {
        const m = item.mallDetails;
        const nf = v => Number(v || 0).toLocaleString('ar-EG');
        const mcur = (m.currency === 'USD' ? '$' : '\u062C.\u0645');
        m.pricePerMeter = (Number(item.area) > 0 && Number(item.totalPrice) > 0) ? Math.round(item.totalPrice / item.area) : (m.pricePerMeter || 0);
        const totLine = `<div class="text-navy-900 font-black">الإجمالي: ${nf(item.totalPrice)} ${mcur}${m.payMode === 'installments' || (!m.payMode && m.installmentVal) ? '' : ' (كاش دفعة واحدة)'}</div>`;
        if (m.payMode) {
          extraSpecsHTML += `<div class="bg-amber-50 border border-amber-200 text-amber-950 p-2.5 rounded-xl text-[11px] font-bold space-y-1">
            <div>الدور: <span class="font-black">${m.floor || '-'}</span> • سعر المتر: <span class="font-black">${nf(m.pricePerMeter)} ${mcur}</span> • الاستلام: <span class="font-black text-emerald-800">${m.deliveryTime || 'استلام فوري'}</span></div>
            ${totLine}
            ${m.payMode === 'installments' ? `
              <div>المقدم: <span class="font-black">${nf(m.downPayment)} ${mcur}</span>${Number(m.over) > 0 ? ` • الأوفر (إعادة بيع): <span class="font-black">${nf(m.over)} ${mcur}</span>` : ''}</div>
              <div>الأقساط: مدفوع <span class="font-black">${nf(m.installmentsPaid)}</span> • متبقي <span class="font-black">${nf(m.installmentsRemaining)}</span> من <span class="font-black">${nf(m.installmentsTotal)}</span> (${m.freq || ''})</div>
              <div class="text-navy-900 font-black">قيمة القسط: ${nf(m.installmentVal)} ${mcur} • المتبقي: ${nf(m.remaining)} ${mcur}</div>
              <div class="text-emerald-800 font-black">المطلوب كاش الآن: ${nf(m.cashNow)} ${mcur}</div>
            ` : `<div class="text-emerald-700 font-black">كاش بالكامل</div>`}
          </div>`;
        } else {
        extraSpecsHTML += `<div class="bg-amber-50 border border-amber-200 text-amber-950 p-2.5 rounded-xl text-[11px] font-bold space-y-1">
          <div>الدور: <span class="font-black">${m.floor || '-'}</span> • سعر المتر: <span class="font-black">${Number(m.pricePerMeter || 0).toLocaleString('ar-EG')} ${mcur}</span></div>
          ${totLine}
          <div>المدفوع: <span class="font-black">${Number(m.paid || 0).toLocaleString('ar-EG')}</span>${Number(m.over) > 0 ? ` • الأوفر (إعادة بيع): <span class="font-black">${Number(m.over).toLocaleString('ar-EG')}</span>` : ''}</div>
          <div class="text-emerald-800 font-black">المطلوب كاش الآن: ${Number(m.cashNow || 0).toLocaleString('ar-EG')} ${mcur}</div>
          <div>المتبقي: <span class="font-black">${Number(m.remaining || 0).toLocaleString('ar-EG')} ${mcur}</span> • القسط: <span class="font-black">${Number(m.installmentVal || 0).toLocaleString('ar-EG')} (${m.freq || ''})</span></div>
          ${m.remYears ? `<div>المدة المتبقية: <span class="font-black">${m.remYears}</span></div>` : ''}
        </div>`;
        }
      }
      if (item.factoryDetails) {
        const f = item.factoryDetails;
        extraSpecsHTML += `<div class="bg-slate-100 border border-slate-300 text-slate-900 p-2.5 rounded-xl text-[11px] font-bold space-y-1">
          <div>النشاط: <span class="font-black">${f.activity || 'صناعي / تخزيني'}</span> • الحالة: <span class="font-black">${f.buildStatus || '-'}</span></div>
          <div>مساحة المباني: <span class="font-black">${f.builtArea || 0} م²</span> • الارتفاع: <span class="font-black">${f.height || '-'} م</span> • <span class="text-emerald-700 font-black">كاش بالكامل</span></div>
        </div>`;
      }

      // صندوق الإدارة السري (يظهر فقط عند تفعيل صلاحيات الإدارة)
      const adminSecretHTML = isAdminMode ? `
        <div class="bg-red-50 border border-red-300 p-2.5 rounded-xl text-[11px] space-y-1">
          <div class="font-black text-red-900 flex items-center justify-between gap-1">
            <span><i class="fa-solid fa-lock text-red-600"></i> بيانات الإدارة السرية:</span>
            ${item.hidden ? '<span class="bg-purple-700 text-white text-[10px] px-2 py-0.5 rounded-full">مخفي عن الجمهور</span>' : ''}
          </div>
          <div class="font-black text-red-950">البيانات التفصيلية (مجاورة / قطعة / وحدة): ${adminFieldOf(item, 'secretNumber') || 'غير مسجل'}</div>
          <div class="font-bold text-red-900">المالك والهاتف: ${adminFieldOf(item, 'ownerPhone') || 'غير مسجل'}</div>
        </div>
        <div class="flex flex-wrap items-center gap-1.5 pt-1">
          <button type="button" onclick="toggleOpportunity('${item.id}')" class="flex-1 ${oppActive(item) ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-red-100 hover:bg-red-200 text-red-900'} text-[11px] font-black py-1.5 px-2 rounded-lg cursor-pointer"><i class="fa-solid fa-bolt"></i> ${oppActive(item) ? 'إزالة الفرصة' : 'فرصة ٤٨س'}</button>
          <button type="button" onclick="editProperty('${item.id}')" class="flex-1 bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-black py-1.5 px-2 rounded-lg cursor-pointer">تعديل</button>
          <button type="button" onclick="togglePropertyHidden('${item.id}')" class="flex-1 ${item.hidden ? 'bg-purple-700 hover:bg-purple-600' : 'bg-slate-600 hover:bg-slate-500'} text-white text-[11px] font-black py-1.5 px-2 rounded-lg cursor-pointer">${item.hidden ? 'إظهار للجمهور' : 'إخفاء عن الجمهور'}</button>
          <button type="button" onclick="toggleSoldStatus('${item.id}')" class="flex-1 ${item.sold ? 'bg-emerald-600' : 'bg-amber-600'} text-white text-[11px] font-black py-1.5 px-2 rounded-lg cursor-pointer">${item.sold ? 'إعادة كمتاح' : 'تم البيع'}</button>
          <button type="button" onclick="deleteProperty('${item.id}')" class="bg-red-600 hover:bg-red-700 text-white text-[11px] font-black px-2.5 py-1.5 rounded-lg cursor-pointer flex items-center gap-1"><i class="fa-solid fa-trash"></i> حذف</button>
        </div>
      ` : '';

      const WM_IDS = ['prop-1796248668074','prop-1796248601991','prop-1795964793555','prop-1795818871721','prop-1795777549849','prop-1795698838751','prop-1795648662350','prop-1795649512927'];
      const wmOn = WM_IDS.indexOf(String(item.id)) >= 0;
      const wmStrip = wmOn ? `<div style="position:absolute;left:0;right:0;bottom:0;z-index:16;pointer-events:none;padding:4px 8px;background:rgba(6,15,30,.78);color:#ffffff;font-size:12px;font-weight:800;line-height:1.2;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 2px rgba(0,0,0,.9)">بوابة سوهاج العقارية — 01112303616</div>` : '';
      const __html = `
        <article data-pid="${item.id}" class="bg-white rounded-3xl border ${item.hidden ? 'border-purple-400 opacity-75' : 'border-slate-200'} shadow-sm hover:shadow-md transition overflow-hidden flex flex-col justify-between relative">
          ${item.sold ? `<div class="sold-stamp">تم البيع</div>` : ''}
          <div class="pv-badge" data-pv="${item.id}" style="display:none;position:absolute;top:8px;left:8px;z-index:15;background:#0b1626cc;color:#fff;font-size:12px;font-weight:800;border-radius:10px;padding:3px 8px"></div>
          ${oppActive(item) ? `<div class="absolute top-2 left-2 z-20 bg-red-600 text-white text-[11px] font-black px-2.5 py-1 rounded-full shadow-lg opp-blink flex items-center gap-1"><i class="fa-solid fa-bolt"></i> فرصة</div>` : ''}
          <div>
            <div class="relative w-full aspect-[4/3] bg-gradient-to-br from-navy-900 via-navy-800 to-navy-950 flex items-center justify-center overflow-hidden group"
                 data-slide-prop="${item.id}" data-slide-idx="0"
                 ontouchstart="handleCardTouchStart(event, '${item.id}')"
                 ontouchend="handleCardTouchEnd(event, '${item.id}')">
              ${(validImgs(item).length > 0)
                ? `
                  ${wmStrip}
                  <div class="w-full h-full relative">
                    ${validImgs(item).map((imgSrc, sIdx) => {
                      return `
                        <img src="${thumbOf(imgSrc)}" referrerpolicy="no-referrer" loading="lazy" decoding="async" width="640" height="480"
                             data-card-slide="${item.id}-${sIdx}"
                             onclick="openImageGallery('${item.id}', ${sIdx})" onerror="cardImgFallback(this)"
                             class="absolute inset-0 w-full h-full object-cover cursor-pointer transition-opacity duration-300 ${sIdx === 0 ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none z-0'}" />
                      `;
                    }).join('')}
                  </div>
                  ${validImgs(item).length > 1 ? `
                    <button type="button" onclick="event.stopPropagation();stepCardSlide('${item.id}', -1)" class="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/65 hover:bg-navy-900 text-gold-400 flex items-center justify-center text-xs cursor-pointer shadow">
                      <i class="fa-solid fa-chevron-right"></i>
                    </button>
                    <button type="button" onclick="event.stopPropagation();stepCardSlide('${item.id}', 1)" class="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/65 hover:bg-navy-900 text-gold-400 flex items-center justify-center text-xs cursor-pointer shadow">
                      <i class="fa-solid fa-chevron-left"></i>
                    </button>
                    <div class="absolute ${wmOn ? 'bottom-9' : 'bottom-2.5'} right-2.5 z-20 flex items-center gap-1 bg-black/60 px-2 py-1 rounded-full">
                      ${validImgs(item).map((_, dIdx) => `
                        <button type="button" onclick="event.stopPropagation();goToCardSlide('${item.id}', ${dIdx})"
                                data-card-dot="${item.id}-${dIdx}"
                                class="w-1.5 h-1.5 rounded-full transition-all cursor-pointer ${dIdx === 0 ? 'bg-gold-400 w-3.5' : 'bg-white/50'}"></button>
                      `).join('')}
                    </div>
                    <button type="button" onclick="event.stopPropagation();openImageGallery('${item.id}', getCardSlideIndex('${item.id}'))" class="absolute ${wmOn ? 'bottom-9' : 'bottom-2.5'} left-2.5 z-20 bg-black/75 text-white text-[10px] font-black px-2.5 py-1 rounded-lg cursor-pointer ${validImgs(item).length > 1 ? '' : 'hidden'}">
                      <i class="fa-solid fa-images ml-1 text-gold-400"></i> <span dir="ltr" data-card-counter="${item.id}">1 / ${validImgs(item).length}</span>
                    </button>
                  ` : ''}
                `
                : `<div class="text-center p-4">
                    <i class="fa-solid fa-building-columns text-3xl text-gold-400/80 mb-1.5"></i>
                    <div class="text-xs font-black text-gold-300">${item.location}</div>
                    <div class="text-[10px] text-slate-300 mt-0.5">${getCategoryLabel(stageCat(item))}</div>
                  </div>`
              }
              <span class="absolute top-3 right-3 z-20 bg-navy-950/90 text-gold-400 border border-gold-500/40 text-[10px] font-black px-2.5 py-1 rounded-full">
                ${getCategoryLabel(stageCat(item))}
              </span>
            </div>

            <div class="p-4 space-y-2.5">
              <div class="flex flex-wrap items-center gap-1.5 text-[11px] font-black">
                <span class="bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full">${item.location}</span>
                ${item.area ? `<span class="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full">${nb(item.area)}&nbsp;م²</span>` : ''}
              </div>

              <h3 class="text-sm sm:text-base font-black text-navy-900 leading-snug">${nb(item.title)}</h3>
              ${item.createdAt ? `<div class="text-[11px] font-bold text-slate-500 flex items-center gap-1.5"><i class="fa-regular fa-clock text-slate-400"></i><span>تاريخ النشر: ${fmtPostedAt(item.createdAt)}</span></div>` : ''}

              ${(() => {
                const __pv = !!(window.__PV && window.__PV());
                const __cur = (item.mallDetails && item.mallDetails.currency === 'USD') ? '$' : 'ج.م';
                const __head = '<div style="font:700 12px/18px Cairo,sans-serif;color:#E9A73E">السعر المطلوب</div>';
                const __val = __pv
                  ? '<div data-price-txt="1" style="font:900 18px/24px Cairo,sans-serif;color:#FFFFFF;min-height:24px">' + (/ج\.م|\$/.test(String(priceStr)) ? nb(priceStr) : (priceStr + ' <span style="font:900 12px/18px Cairo,sans-serif">' + __cur + '</span>')) + '</div>'
                  : '<div data-gate="reg" class="gate-tap" style="min-height:42px"><div style="display:flex;align-items:center;gap:6px;font:900 13px/20px Cairo,sans-serif;color:#F5D77A"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#E9A73E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10.5" width="16" height="9.5" rx="2"></rect><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"></path></svg><span>متاح للأعضاء المسجلين</span></div><div style="font:700 12px/18px Cairo,sans-serif;color:#B9C4D4;margin-top:4px">سجّل برقم تليفونك لعرضه</div></div>';
                return '<div data-pricebox="1" data-pricebox-pv="' + (__pv ? '1' : '0') + '" style="background:#0F1F35;border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:6px;direction:rtl;text-align:right">' + __head + __val + '</div>';
              })()}
              ${(() => {
                const __pv2 = !!(window.__PV && window.__PV());
                if (!__pv2) return '';
                if (item.negotiable === true) return '<div style="display:inline-flex;align-items:center;gap:6px;height:28px;border-radius:8px;margin-top:8px;padding:0 10px;font:800 12px Cairo,sans-serif;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0"><i class="fa-solid fa-handshake"></i> السعر قابل للتفاوض</div>';
                if (item.negotiable === false) return '<div style="display:inline-flex;align-items:center;gap:6px;height:28px;border-radius:8px;margin-top:8px;padding:0 10px;font:800 12px Cairo,sans-serif;background:#fef2f2;color:#991b1b;border:1px solid #fecaca"><i class="fa-solid fa-ban"></i> السعر غير قابل للتفاوض</div>';
                return '';
              })()}
              ${item.videoUrl ? `<button type="button" onclick="openVideoPlayer('${item.id}')" class="w-full text-[11px] font-black text-white bg-purple-700 hover:bg-purple-600 border border-purple-500 rounded-xl px-3 py-2 flex items-center justify-center gap-1.5 cursor-pointer transition shadow-sm"><i class="fa-solid fa-circle-play text-sm"></i> يوجد فيديو معاينة للعقار — اضغط للمشاهدة</button>` : ''}

              <div class="text-[11px] font-black text-navy-900 flex items-center gap-1.5">
                <i class="fa-solid fa-circle-check text-gold-400"></i>
                <span>${item.paymentStatus || 'متاح للبيع'}</span>
              </div>

              ${extraSpecsHTML}

              ${item.notes ? `<p class="text-xs text-slate-600 leading-relaxed line-clamp-3">${(window.scrubText?window.scrubText(item.notes):item.notes)}</p>` : ''}

              ${adminSecretHTML}
            </div>
          </div>

          <div class="p-3.5 pt-0 flex flex-col gap-2">
            
            <button type="button" class="w-full min-h-[40px] text-[11.5px] font-black py-2 px-2 rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer" style="background:#D4AF37;color:#0b1626;border:0" onclick="event.stopPropagation();window.hbOpen(\'${item.id}\')"><i class="fa-solid fa-circle-info"></i> التفاصيل</button>
            <div class="grid grid-cols-3 gap-2 w-full">
            <a href="https://wa.me/201112303616?text=${waMsg}" target="_blank" rel="noopener noreferrer" class="w-full min-h-[38px] bg-gold-500 hover:bg-gold-400 text-navy-900 border border-gold-500 text-[10.5px] font-black py-2 px-1.5 rounded-xl flex items-center justify-center gap-1 transition" style="white-space:nowrap">
              <i class="fa-brands fa-whatsapp text-sm"></i> واتساب
            </a>
            <button type="button" onclick="sharePropertyToFacebook('${item.id}')" class="w-full min-h-[38px] bg-navy-900 hover:bg-navy-800 text-gold-400 border border-gold-500/40 text-[10.5px] font-black py-2 px-1.5 rounded-xl flex items-center justify-center gap-1 transition cursor-pointer" style="white-space:nowrap">
              <i class="fa-brands fa-facebook"></i> فيسبوك
            </button>
            <button type="button" onclick="sharePropertyToWhatsApp('${item.id}')" class="w-full min-h-[38px] bg-navy-900 hover:bg-navy-800 text-gold-400 border border-gold-500/40 text-[10.5px] font-black py-2 px-1.5 rounded-xl flex items-center justify-center gap-1 transition cursor-pointer" style="white-space:nowrap">
              <i class="fa-solid fa-share-nodes"></i> شارك
            </button>
            </div>
          </div>
        </article>
      `;
      return (window.__gateMoneyHTML ? window.__gateMoneyHTML(__html) : __html);
    }

    // 8. نموذج الإدارة
    function openPropertyModal(editId = null, pendingItem = null) {
      const form = document.getElementById('propertyForm');
      form.reset();
      document.getElementById('editPropId').value = editId || '';
      editingPendingId = pendingItem ? pendingItem.id : null;
      tempAdminImages = [];
      renderAdminImagesPreview();

      const modalTitle = document.getElementById('propertyModalTitle');
      const targetItem = pendingItem || (editId ? (adminOriginalRecordOf(editId) || properties.find(p => p.id === editId)) : null);
      /* PATCH 26: نحفظ نسخة من السجل الأصلي قبل أي تعديل (للتراجع وللدمج عند الحفظ) */
      try { window.__adminOriginalRecord = targetItem ? JSON.parse(JSON.stringify(targetItem)) : null; } catch (_) { window.__adminOriginalRecord = null; }
      if (targetItem) {
        const item = targetItem;
        modalTitle.innerHTML = pendingItem
          ? `<i class="fa-solid fa-pen-to-square text-amber-500"></i> تعديل واعتماد طلب العميل`
          : `<i class="fa-solid fa-pen-to-square text-amber-500"></i> تعديل العرض العقاري`;
        document.getElementById('propCategory').value = item.category;
        onAdminCategoryChange();
        document.getElementById('propSubcategory').value = item.subcategory;
        onAdminSubcategoryChange();
        if (item.distinguishedVillaAptDetails && item.distinguishedVillaAptDetails.baseLocation) {
          document.getElementById('propLocation').value = item.distinguishedVillaAptDetails.baseLocation;
        } else {
          document.getElementById('propLocation').value = item.location;
        }
        onAdminLocationChange();

        document.getElementById('propTitle').value = item.title || '';
        document.getElementById('propArea').value = item.area || '';
        document.getElementById('propTotalPrice').value = item.totalPrice || '';
        document.getElementById('propPaymentStatus').value = item.paymentStatus || 'خالص الأقساط (كاش)';
        try { const _pc = document.getElementById('adminPlotClass'); plotClassSync('admin'); if (_pc && plotClassActive('admin')) { _pc.value = item.plotClass || ''; plotClassChanged('admin'); } } catch (_) {}
        document.getElementById('propSecretNumber').value = item.secretNumber || '';
        document.getElementById('propNegotiable').value = item.negotiable === true ? 'yes' : (item.negotiable === false ? 'no' : '');
        document.getElementById('propOwnerPhone').value = item.ownerPhone || '';
        document.getElementById('propNotes').value = item.notes || '';
        document.getElementById('propVideoUrl').value = item.videoUrl || '';

        if (item.distinguishedVillaAptDetails) {
          const d = item.distinguishedVillaAptDetails;
          const rawMuj = (d.mujawara || '').replace(/^فيلات\s+/, '');
          const mSel = document.getElementById('adminVillaAptMujawaraSelect');
          const s214Sel = document.getElementById('adminVillaApt214Select');
          const airSel = document.getElementById('adminVillaAptAirportSelect');
          if (mSel && Array.from(mSel.options).some(o => o.value === rawMuj)) mSel.value = rawMuj;
          if (s214Sel && Array.from(s214Sel.options).some(o => o.value === rawMuj)) s214Sel.value = rawMuj;
          if (airSel && Array.from(airSel.options).some(o => o.value === rawMuj)) airSel.value = rawMuj;
          document.getElementById('adminAptPlotNo').value = d.plotNo || '';
          document.getElementById('adminAptUnitNo').value = d.unitNo || '';
          document.getElementById('adminAptFloorNo').value = d.floor || '';
        }
        if (item.smallInvestorDetails) {
          document.getElementById('adminAptPlotNo').value = item.smallInvestorDetails.buildingNo || '';
          document.getElementById('adminAptUnitNo').value = item.smallInvestorDetails.unitNo || '';
          document.getElementById('adminAptFloorNo').value = item.smallInvestorDetails.floor || '';
        }
        if (item.apartmentUnitDetails) {
          document.getElementById('adminAptPlotNo').value = item.apartmentUnitDetails.buildingOrPlot || '';
          document.getElementById('adminAptUnitNo').value = item.apartmentUnitDetails.unitNo || '';
          document.getElementById('adminAptFloorNo').value = item.apartmentUnitDetails.floor || '';
        }
        socLoad('admin', item);
        if (window.priceVisible && window.priceVisible() && item.apartmentPaymentDelivery) {
          const ap = item.apartmentPaymentDelivery;
          document.getElementById('adminAptDeliveryTime').value = ap.deliveryTime || 'استلام فوري';
          document.getElementById('adminAptFinishStatus').value = ap.finishStatus || 'على الطوب';
          document.getElementById('adminAptPayMode').value = ap.payMode || 'cash';
          document.getElementById('adminAptAreaInput').value = item.area || '';
          document.getElementById('adminAptPricePerMeter').value = ap.pricePerMeter || (item.area > 0 ? Math.round((item.totalPrice || 0) / item.area) : '');
          document.getElementById('adminAptTotalPriceMirror').value = item.totalPrice || '';
          onAdminAptPayModeChange();
          if (ap.payMode === 'installments') {
            document.getElementById('adminAptDownPayment').value = ap.downPayment || '';
            document.getElementById('adminAptInstallmentYears').value = ap.years || '';
            document.getElementById('adminAptInstallmentFreq').value = ap.freq || 'ربع سنوي';
            document.getElementById('adminAptSaleType').value = ap.saleType || 'new';
            document.getElementById('adminAptPaidCount').value = ap.paidInstallments ?? '';
            document.getElementById('adminAptOver').value = item.overPrice || '';
            recalcAdminAptInstallments();
          }
        }
        if (window.priceVisible && window.priceVisible() && item.compoundDetails) {
          document.getElementById('adminCompBuilding').value = item.compoundDetails.building || '';
          document.getElementById('adminCompFloor').value = item.compoundDetails.floor || '';
          document.getElementById('adminCompDelivery').value = item.compoundDetails.delivery || 'فوري';
          document.getElementById('adminCompPricePerMeter').value = item.compoundDetails.pricePerMeter || '';
          document.getElementById('adminCompFreq').value = item.compoundDetails.freq || 'ربع سنوي';
          document.getElementById('adminCompSaleType').value = item.compoundDetails.saleType || 'new';
          document.getElementById('adminCompDownPayment').value = item.compoundDetails.downPayment || '';
          document.getElementById('adminCompYears').value = item.compoundDetails.years || '';
          document.getElementById('adminCompPaidCount').value = item.compoundDetails.paidCount ?? '';
          document.getElementById('adminCompOver').value = item.overPrice || '';
          try { compSyncInst('admin'); } catch (_) {}
        }
        if (window.priceVisible && window.priceVisible() && item.mallDetails) {
          const m = item.mallDetails;
          document.getElementById('adminMallFloor').value = m.floor || '';
          document.getElementById('adminMallPricePerMeter').value = m.pricePerMeter || '';
          document.getElementById('adminMallDelivery').value = m.deliveryTime || 'استلام فوري';
          const legacyInst = !m.payMode && ((m.installmentVal || 0) > 0 || (m.remaining || 0) > 0);
          document.getElementById('adminMallPayMode').value = m.payMode || (legacyInst ? 'installments' : 'cash');
          document.getElementById('adminMallDown').value = m.downPayment || '';
          document.getElementById('adminMallOver').value = m.over || '';
          document.getElementById('adminMallFreq').value = m.freq || 'ربع سنوي';
          document.getElementById('adminMallInstTotal').value = m.installmentsTotal || '';
          document.getElementById('adminMallInstPaid').value = m.installmentsPaid || '';
          mallRecalc('admin');
        }
        if (item.factoryDetails) {
          document.getElementById('adminFactoryActivityText').value = item.factoryDetails.activity || '';
          document.getElementById('adminFactoryBuildStatus').value = item.factoryDetails.buildStatus || 'أرض فضاء';
          document.getElementById('adminFactoryBuiltArea').value = item.factoryDetails.builtArea || '';
          document.getElementById('adminFactoryHeight').value = item.factoryDetails.height || '';
        }
        if (window.__inst4ok && window.__inst4ok(item.installments4Info)) {
          document.getElementById('adminPaidInstallmentsCount').value = String(item.installments4Info.paid || 1);
          updateAdmin4InstallmentsCalc();
        }

        tempAdminImages = [...(item.images || [])];
        renderAdminImagesPreview();
        document.getElementById('propOpportunity').checked = oppActive(item);
        window.__oppWasActive = oppActive(item);
        updateOppModalStatus(item);
      } else {
        modalTitle.innerHTML = `<i class="fa-solid fa-circle-plus text-emerald-600"></i> إضافة عرض عقاري جديد`;
        onAdminCategoryChange();
        window.__oppWasActive = false;
        updateOppModalStatus(null);
      }

      document.getElementById('propertyModal').classList.remove('hidden');
      document.getElementById('propertyModal').classList.add('flex');
    }

    function closePropertyModal() {
      document.getElementById('propertyModal').classList.add('hidden');
      document.getElementById('propertyModal').classList.remove('flex');
    }

    function onAdminCategoryChange() {
      const cat = document.getElementById('propCategory').value;
      const isApt = (cat === 'apartments');
      const catalog = getCatalog();
      const subSelect = document.getElementById('propSubcategory');
      const _mallSubs = []; /* v487: التصنيفات الفرعية بقت من المصدر الواحد */
      const _keys = Object.keys(catalog[cat] || {});
      _mallSubs.forEach(s => { if (_keys.indexOf(s) === -1) _keys.push(s); });
      subSelect.innerHTML = _keys.map(s => `<option value="${s}">${s}</option>`).join('');

      document.getElementById('adminCompoundFields').classList.toggle('hidden', cat !== 'compounds');
      try { compSyncInst('admin'); } catch (_) {}
      document.getElementById('adminMallFields').classList.toggle('hidden', ['malls','commercial'].indexOf(cat) < 0);
      document.getElementById('adminFactoryFields').classList.toggle('hidden', cat !== 'factories');
      document.getElementById('adminUnifiedApartmentSection').classList.toggle('hidden', !isApt);
      { const pw = document.getElementById('adminPaymentStatusWrap'); if (pw) pw.classList.toggle('hidden', cat === 'malls'); if (cat === 'malls') mallSync('admin', 'area'); }

      // إخفاء الحقول العامة المكررة عند اختيار الوحدات السكنية
      const mainAreaWrap = document.getElementById('adminMainAreaWrap');
      const mainAreaInput = document.getElementById('propArea');
      const titleWrap = document.getElementById('adminPropTitleWrap');
      if (mainAreaWrap) mainAreaWrap.classList.toggle('hidden', isApt);
      if (mainAreaInput) mainAreaInput.required = !isApt;
      if (titleWrap) titleWrap.classList.toggle('sm:col-span-3', isApt);
      if (titleWrap) titleWrap.classList.toggle('sm:col-span-2', !isApt);

      const genSecretWrap = document.getElementById('adminGeneralSecretNumberWrap');
      const genOwnerWrap = document.getElementById('adminGeneralOwnerPhoneWrap');
      if (genSecretWrap) genSecretWrap.classList.toggle('hidden', isApt);
      if (genOwnerWrap) genOwnerWrap.classList.toggle('sm:col-span-2', isApt);

      const genPriceRow = document.getElementById('adminGeneralPriceAndPayRow');
      const genTotalInput = document.getElementById('propTotalPrice');
      if (genPriceRow) genPriceRow.classList.toggle('hidden', isApt);
      if (genTotalInput) genTotalInput.required = !isApt;

      if (isApt) {
        onAdminAptPayModeChange();
      }

      const areaLbl = document.getElementById('adminAreaLabel');
      if (areaLbl) areaLbl.textContent = cat === 'factories' ? 'إجمالي مساحة الأرض (م²) *' : 'المساحة (م²) *';

      const secretLabels = {
        lands: 'رقم القطعة (سري للإدارة فقط)',
        apartments: 'رقم الوحدة السكنية (سري للإدارة فقط)',
        compounds: 'رقم الوحدة السكنية (سري للإدارة فقط)',
        houses: 'رقم المنزل / الفيلا (سري للإدارة فقط)',
        malls: 'رقم المحل / الوحدة (سري للإدارة فقط)',
        factories: 'رقم القطعة / المخزن (سري للإدارة فقط)'
      };
      document.getElementById('adminSecretUnitLabel').innerHTML = `<i class="fa-solid fa-lock text-red-600 ml-1"></i> ${secretLabels[cat] || 'رقم القطعة (سري للإدارة فقط)'}`;

      onAdminSubcategoryChange();
    }

    function onAdminSubcategoryChange() {
      const cat = document.getElementById('propCategory').value;
      const sub = document.getElementById('propSubcategory').value;
      const catalog = getCatalog();
      const locs = (catalog[cat] && catalog[cat][sub]) ? catalog[cat][sub] : [];
      document.getElementById('propLocation').innerHTML = locs.map(l => `<option value="${l}">${l}</option>`).join('') + (cat === 'malls' ? '<option value="__newmall__">＋ إضافة مول جديد</option>' : '');
      onAdminLocationChange();
    }

    function onAdminVillaAptMujawaraChange() {
      const loc = document.getElementById('propLocation').value;
      let chosen = '';
      if (loc === 'فيلات المجاورات') chosen = document.getElementById('adminVillaAptMujawaraSelect').value;
      else if (loc === 'فيلات منطقة 214 فدان') chosen = document.getElementById('adminVillaApt214Select').value;
      else if (loc === 'فيلات شريط المطار') chosen = document.getElementById('adminVillaAptAirportSelect').value;

      const meta = LOCATION_META[chosen];
      const hintBox = document.getElementById('adminLocationHint');
      const hintText = document.getElementById('adminLocationHintText');
      if (meta && hintBox && hintText) {
        hintText.textContent = `${chosen}: ${meta.hint}`;
        hintBox.classList.remove('hidden');
      }
    }

    function onAdminLocationChange() {
      try { const _nm = document.getElementById('propMallNewName'); if (_nm) { const _l = document.getElementById('propLocation').value; _nm.classList.toggle('hidden', _l !== '__newmall__'); _nm.required = (_l === '__newmall__'); } } catch (_e) {}
      const cat = document.getElementById('propCategory').value;
      const sub = document.getElementById('propSubcategory').value;
      const loc = document.getElementById('propLocation').value;
      const meta = LOCATION_META[loc];
      const hintBox = document.getElementById('adminLocationHint');
      const hintText = document.getElementById('adminLocationHintText');

      if (cat === 'apartments' && sub === 'إسكان متميز فيلات') {
        document.getElementById('adminVillaAptMujawaraSelectWrap').classList.toggle('hidden', loc !== 'فيلات المجاورات');
        document.getElementById('adminVillaApt214SelectWrap').classList.toggle('hidden', loc !== 'فيلات منطقة 214 فدان');
        document.getElementById('adminVillaAptAirportSelectWrap').classList.toggle('hidden', loc !== 'فيلات شريط المطار');
        if (loc === 'فيلات المجاورات' || loc === 'فيلات منطقة 214 فدان' || loc === 'فيلات شريط المطار') {
          onAdminVillaAptMujawaraChange();
        } else if (meta) {
          hintText.textContent = meta.hint;
          hintBox.classList.remove('hidden');
        } else {
          hintBox.classList.add('hidden');
        }
      } else if (meta) {
        hintText.textContent = meta.hint;
        hintBox.classList.remove('hidden');
        if (meta.area && !document.getElementById('editPropId').value) {
          document.getElementById('propArea').value = meta.area;
        }
        if (cat === 'lands' && meta.nonServiced4Inst) {
          document.getElementById('propPaymentStatus').value = 'بالتقسيط (نظام 4 أقساط سنوية)';
        }
      } else {
        hintBox.classList.add('hidden');
      }

      const extraWrap = document.getElementById('adminExtraHouseLocWrap');
      const mujWrap = document.getElementById('adminVillaMujawaraWrap');
      const v214Wrap = document.getElementById('adminVilla214Wrap');
      if (cat === 'houses' && (loc === 'فيلات المجاورات' || loc === 'فيلات منطقة 214 فدان')) {
        extraWrap.classList.remove('hidden');
        mujWrap.classList.toggle('hidden', loc !== 'فيلات المجاورات');
        v214Wrap.classList.toggle('hidden', loc !== 'فيلات منطقة 214 فدان');
      } else {
        extraWrap.classList.add('hidden');
      }

      onAdminPaymentStatusChange();
      recalcAdminFinancials();
    }

    function onAdminPaymentStatusChange() {
      const cat = document.getElementById('propCategory').value;
      const status = document.getElementById('propPaymentStatus').value;
      const show4 = cat === 'lands' && status === 'بالتقسيط (نظام 4 أقساط سنوية)';
      document.getElementById('admin4InstallmentsWrap').classList.toggle('hidden', !show4);
      if (show4) updateAdmin4InstallmentsCalc();
    }

    function updateAdmin4InstallmentsCalc() {
      const paid = parseInt(document.getElementById('adminPaidInstallmentsCount').value || '1', 10);
      const rem = Math.max(0, 4 - paid);
      document.getElementById('adminRemInstallmentsBadge').textContent = `مدفوع ${paid} • المتبقي: ${rem} أقساط سنوية`;
    }

    function onAdminAptPayModeChange() {
      const mode = document.getElementById('adminAptPayMode')?.value || 'cash';
      const box = document.getElementById('adminAptInstallmentsBox');
      if (box) box.classList.toggle('hidden', mode !== 'installments');
      if (mode === 'installments') recalcAdminAptInstallments();
    }

    function mainAreaElValue(el) {
      return el && el.value ? el.value : '';
    }

    function syncAdminAptAreaAndPpm(source = '') {
      const aptAreaEl = document.getElementById('adminAptAreaInput');
      const mainAreaEl = document.getElementById('propArea');
      const ppmEl = document.getElementById('adminAptPricePerMeter');
      const totalMirrorEl = document.getElementById('adminAptTotalPriceMirror');
      const totalMainEl = document.getElementById('propTotalPrice');

      const area = parseFloat(aptAreaEl?.value) || 0;
      if (mainAreaEl) mainAreaEl.value = area > 0 ? area : '';

      let ppm = parseFloat(ppmEl?.value) || 0;
      let total = parseFloat(totalMirrorEl?.value) || 0;

      if ((source === 'area' || source === 'ppm') && area > 0 && ppm > 0) {
        total = Math.round(area * ppm);
        if (totalMirrorEl) totalMirrorEl.value = total;
        if (totalMainEl) totalMainEl.value = total;
      } else if (source === 'total' && area > 0 && total > 0) {
        ppm = Math.round(total / area);
        if (ppmEl) ppmEl.value = ppm;
      }

      if (document.getElementById('adminAptPayMode')?.value === 'installments') {
        recalcAdminAptInstallments();
      }
    }

    function syncAdminAptTotalPriceMirror() {
      const val = document.getElementById('adminAptTotalPriceMirror')?.value || '';
      const totalMainEl = document.getElementById('propTotalPrice');
      if (totalMainEl) totalMainEl.value = val;
      syncAdminAptAreaAndPpm('total');
    }

    function computeInstallmentsSchedule(totalPrice, area, ppmInputVal, downPayment, years, freq) {
      const perYear = freq === 'ربع سنوي' ? 4 : (freq === 'نصف سنوي' ? 2 : 1);
      const count = years > 0 ? Math.max(1, Math.round(years * perYear)) : 0;
      const ppm = ppmInputVal > 0 ? ppmInputVal : (area > 0 && totalPrice > 0 ? Math.round(totalPrice / area) : 0);
      const remaining = Math.max(0, totalPrice - downPayment);
      const singleVal = count > 0 ? Math.round(remaining / count) : 0;
      return { ppm, remaining, count, singleVal };
    }

    // النظام الجديد / الريسيل: احتساب القسط والمدفوع والمتبقي من الخطة الأصلية (القسط مقرّب لأقرب جنيه)
    function computeResaleSchedule(total, downPayment, years, freq, paidCount) {
      const perYear = freq === 'ربع سنوي' ? 4 : (freq === 'نصف سنوي' ? 2 : 1);
      const count = years > 0 ? Math.max(1, Math.round(years * perYear)) : 0;
      const financed = Math.max(0, (total || 0) - (downPayment || 0));
      const singleVal = count > 0 ? Math.round(financed / count) : 0;
      // القسط الأخير يستوعب فرق التقريب حتى يطابق مجموع الأقساط (المتبقي بعد المقدم) تمامًا
      const lastVal = count > 0 ? (financed - singleVal * (count - 1)) : 0;
      const paidN = Math.min(Math.max(0, Math.round(paidCount || 0)), count);
      const paidInstAmount = (count > 0 && paidN >= count) ? financed : paidN * singleVal;
      const paidAmount = (downPayment || 0) + paidInstAmount;
      const remainingCount = Math.max(0, count - paidN);
      const remainingAmount = Math.max(0, (total || 0) - paidAmount);
      const remainingYears = perYear > 0 ? Math.round((remainingCount / perYear) * 10) / 10 : 0;
      return { perYear, count, singleVal, lastVal, paidN, paidAmount, remainingCount, remainingAmount, remainingYears };
    }

    function recalcAdminAptInstallments() {
      const area = parseFloat(document.getElementById('adminAptAreaInput')?.value) || 0;
      const ppmVal = parseFloat(document.getElementById('adminAptPricePerMeter')?.value) || 0;
      const total = parseFloat(document.getElementById('adminAptTotalPriceMirror')?.value) || 0;
      const downPayment = parseFloat(document.getElementById('adminAptDownPayment')?.value) || 0;
      const years = parseFloat(document.getElementById('adminAptInstallmentYears')?.value) || 0;
      const freq = document.getElementById('adminAptInstallmentFreq')?.value || 'ربع سنوي';
      const saleType = document.getElementById('adminAptSaleType')?.value || 'new';
      document.querySelectorAll('[data-apt-resale="admin"]').forEach(el => el.classList.toggle('hidden', saleType !== 'resale'));
      const base = computeInstallmentsSchedule(total, area, ppmVal, downPayment, years, freq);
      const paidCount = saleType === 'resale' ? (parseFloat(document.getElementById('adminAptPaidCount')?.value) || 0) : 0;
      const rs = computeResaleSchedule(total, downPayment, years, freq, paidCount);
      const remEl = document.getElementById('adminAptRemainingDisplay');
      const cntEl = document.getElementById('adminAptCountDisplay');
      const valEl = document.getElementById('adminAptSingleValDisplay');
      const paidEl = document.getElementById('adminAptPaidDisplay');
      if (remEl) remEl.textContent = `${(saleType === 'resale' ? rs.remainingAmount : base.remaining).toLocaleString('ar-EG')} ج.م`;
      if (cntEl) cntEl.textContent = saleType === 'resale' ? `${rs.remainingCount} من ${rs.count} قسط (${freq})` : `${rs.count} قسط (${freq})`;
      if (valEl) valEl.textContent = `${rs.singleVal.toLocaleString('ar-EG')} ج.م`;
      if (paidEl) paidEl.textContent = `${rs.paidAmount.toLocaleString('ar-EG')} ج.م`;
      return { ppm: base.ppm, saleType, count: rs.count, singleVal: rs.singleVal, lastVal: rs.lastVal, remaining: base.remaining, paidN: rs.paidN, paidAmount: rs.paidAmount, remainingCount: rs.remainingCount, remainingAmount: rs.remainingAmount, remainingYears: rs.remainingYears };
    }

    /* إخفاء اسم المول عن الزبائن: الاسم يظهر للإدارة فقط */
    function mallHideText(t, loc) {
      let x = String(t || '');
      const names = [];
      const L = String(loc || '').trim();
      if (L) { names.push(L); names.push(L.replace(/\s*\([^)]*\)\s*/g, ' ').trim()); const m = L.match(/\(([^)]*)\)/); if (m && m[1].trim()) names.push(m[1].trim()); }
      names.filter(n => n && n.length > 1).sort((a, b) => b.length - a.length).forEach(n => {
        const esc2 = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s*');
        x = x.replace(new RegExp('(?:ب|في |داخل |فى |بـ)?(?:مول\\s+)?' + esc2, 'gi'), ' بسوهاج الجديدة ');
      });
      return x.replace(/(?:\s*بسوهاج الجديدة\s*){2,}/g, ' بسوهاج الجديدة ').replace(/\s{2,}/g, ' ').trim();
    }
    function pubItem(it) {
      try {
        if (!it || ['malls','commercial'].indexOf(it.category) < 0 || (typeof isAdminMode !== 'undefined' && isAdminMode === true)) return it;
        const c = Object.assign({}, it);
        c.title = mallHideText(it.title, it.location);
        c.notes = mallHideText(it.notes, it.location);
        c.location = 'محلات تجارية - سوهاج الجديدة';
        return c;
      } catch (_) { return it; }
    }
    function mallNorm(t) {
      const raw = String(t || '').trim().replace(/\s+/g, ' ');
      let key = raw.toLowerCase().replace(/[\u064B-\u0652\u0640\s]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
      /* قرار الأستاذ ١٦ ديسمبر: «مول» في الأول أو الآخر مش بتفرق — «مول العوامي» = «العوامي مول» */
      const trimmed = key.replace(/^مول/, '').replace(/مول$/, '');
      if (trimmed) key = trimmed;
      return { raw, key };
    }
    function mallFind(name) { const k = mallNorm(name).key; if (!k) return null; return mallsList.find(m => mallNorm(m).key === k) || null; }
    // ===== المحلات التجارية: المساحة × سعر المتر = الإجمالي، وكاش/تقسيط =====
    function mallNum(id) { return parseFloat(document.getElementById(id)?.value) || 0; }
    function mallCat(p) { return document.getElementById(p === 'admin' ? 'propCategory' : 'clientCategory')?.value; }
    function mallSync(p, src) {
      if (['malls','commercial'].indexOf(mallCat(p)) < 0) return;
      const aId = p === 'admin' ? 'propArea' : 'clientArea';
      const tId = p === 'admin' ? 'propTotalPrice' : 'clientTotalPrice';
      const area = mallNum(aId), total = mallNum(tId), ppm = mallNum(p + 'MallPricePerMeter');
      const tEl = document.getElementById(tId), pEl = document.getElementById(p + 'MallPricePerMeter');
      pEl.value = (area > 0 && total > 0) ? Math.round(total / area) : '';
      mallRecalc(p);
    }
    function mallRecalc(p) {
      const mode = document.getElementById(p + 'MallPayMode')?.value || 'cash';
      const box = document.getElementById(p + 'MallInstBox');
      if (box) box.classList.toggle('hidden', mode !== 'installments');
      const total = mallNum(p === 'admin' ? 'propTotalPrice' : 'clientTotalPrice');
      const down = mallNum(p + 'MallDown'), over = mallNum(p + 'MallOver');
      const n = Math.max(0, Math.round(mallNum(p + 'MallInstTotal')));
      const paidN = Math.min(n, Math.max(0, Math.round(mallNum(p + 'MallInstPaid'))));
      const remN = Math.max(0, n - paidN);
      const val = n > 0 ? Math.round(Math.max(0, total - down) / n) : 0;
      const paidAmt = down + val * paidN;
      const remAmt = Math.max(0, total - paidAmt);
      const cashNow = paidAmt + over;
      const fmt = v => Number(v || 0).toLocaleString('ar-EG');
      const set = (id, t) => { const e = document.getElementById(p + id); if (e) e.textContent = t; };
      set('MallRemCountDisp', fmt(remN) + ' قسط');
      set('MallInstValDisp', fmt(val) + ' ج.م');
      set('MallRemAmtDisp', fmt(remAmt) + ' ج.م');
      set('MallCashNowDisp', fmt(cashNow) + ' ج.م');
      const sm = document.getElementById(p + 'MallSummary');
      if (sm) {
        const ar = mallNum(p === 'admin' ? 'propArea' : 'clientArea');
        const pm = (ar > 0 && total > 0) ? Math.round(total / ar) : 0;
        let t = 'سعر المتر: ' + (pm ? fmt(pm) + ' ج.م' : '—') + ' • الإجمالي: ' + (total ? fmt(total) + ' ج.م' : '—');
        if (mode === 'cash') t += '<br>كاش: دفعة واحدة ' + (total ? fmt(total) + ' ج.م' : '—') + ' (مفيش أقساط كاش)';
        else t += '<br>بالتقسيط: مقدم ' + fmt(down) + ' + ' + fmt(n) + ' قسط × ' + fmt(val) + ' = ' + fmt(down + val * n) + ' ج.م' + (over > 0 ? '<br>الأوفر (إعادة بيع): ' + fmt(over) + ' ج.م' : '');
        sm.innerHTML = t;
      }
      return { mode, down, over, n, paidN, remN, val, paidAmt, remAmt, cashNow };
    }
    function mallBuildDetails(p, area, totalPrice) {
      const r = mallRecalc(p);
      const d = {
        floor: document.getElementById(p + 'MallFloor').value.trim(),
        pricePerMeter: mallNum(p + 'MallPricePerMeter') || (area > 0 ? Math.round(totalPrice / area) : 0),
        deliveryTime: document.getElementById(p + 'MallDelivery').value,
        payMode: r.mode,
        currency: ((document.getElementById(p + 'MallCurrency') || {}).value) || 'EGP',
        paidPercent: (totalPrice > 0 && r.paidAmt) ? Math.round(r.paidAmt / totalPrice * 100) : 0
      };
      if (r.mode === 'installments') {
        Object.assign(d, {
          freq: document.getElementById(p + 'MallFreq').value,
          downPayment: r.down, over: r.over, installmentsTotal: r.n, installmentsPaid: r.paidN,
          installmentsRemaining: r.remN, installmentVal: r.val, paid: r.paidAmt, remaining: r.remAmt, cashNow: r.cashNow
        });
      }
      return d;
    }
    function mallPaymentText(d) {
      const cur = d.currency === 'USD' ? 'دولار أمريكي' : 'جنيه مصري';
      const base = d.payMode === 'installments' ? `بالتقسيط (${d.freq} — ${d.deliveryTime})` : `كاش بالكامل (${d.deliveryTime})`;
      const pct = d.paidPercent > 0 ? ` — مدفوع ${d.paidPercent}٪` : '';
      return `${base}${pct} — ${cur}`;
    }

    function recalcAdminFinancials() {
      const cat = document.getElementById('propCategory').value;
      const area = parseFloat(document.getElementById('propArea').value) || 0;
      const total = parseFloat(document.getElementById('propTotalPrice').value) || 0;

      if (cat === 'apartments') {
        syncAdminAptAreaAndPpm('total');
      }
      if (cat === 'compounds' && area > 0 && total > 0) {
        document.getElementById('adminCompPricePerMeter').value = Math.round(total / area);
      }
      if (cat === 'malls') { mallRecalc('admin'); }
    }

    async function handleAdminVideoUpload(e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const msgEl = document.getElementById('adminVideoUploadMsg');
      const setMsg = (t, okk) => { msgEl.textContent = t; msgEl.className = 'text-[11px] font-bold mt-1 ' + (okk ? 'text-emerald-700' : 'text-red-700'); };
      if (file.size > 50 * 1024 * 1024) { setMsg('الملف أكبر من 50 ميجا — قلل جودة الفيديو أو قصّه الأول', false); e.target.value = ''; return; }
      const tok = await cloudToken();
      if (!tok) { setMsg('سجل دخول السحابة الأول', false); showCloudLogin(); e.target.value = ''; return; }
      const ext = (file.name.split('.').pop() || 'mp4').toLowerCase().replace(/[^a-z0-9]/g, '') || 'mp4';
      const name = 'video-' + Date.now() + '.' + ext;
      setMsg('جاري رفع الفيديو... استنى لحد ما يخلص', true);
      try {
        const r = await fetch(SUPABASE_URL + '/storage/v1/object/videos/' + name, { method: 'POST', headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + tok, 'Content-Type': file.type || 'video/mp4', 'x-upsert': 'true' }, body: file });
        if (!r.ok) throw new Error('upload failed ' + r.status);
        document.getElementById('propVideoUrl').value = SUPABASE_URL + '/storage/v1/object/public/videos/' + name;
        setMsg('تم رفع الفيديو  هيشتغل جوه التطبيق من غير أي روابط خارجية — احفظ العرض عشان يتنشر', true);
      } catch (err2) { setMsg('فشل رفع الفيديو — حاول تاني', false); }
      e.target.value = '';
    }

    function updateOppModalStatus(item) {
      const chk = document.getElementById('propOpportunity');
      const st = document.getElementById('oppStatusText');
      if (!chk || !st) return;
      if (chk.checked) {
        if (item && oppActive(item)) st.textContent = 'الفرصة شغالة — متبقي: ' + oppRemainingText(item.oppExpiresAt) + ' (الحفظ يحتفظ بنفس الموعد)';
        else st.textContent = 'هتبدأ ٤٨ ساعة جديدة من وقت الحفظ';
      } else {
        st.textContent = (item && item.opportunity) ? 'الفرصة منتهية أو ملغاة — الحفظ هيشيلها نهائيًا' : '';
      }
    }

    function saveProperty(e) {
      e.preventDefault();
      try { window.statusBusy && statusBusy('جاري حفظ العرض…'); } catch (_) {}
      try {
        const editId = document.getElementById('editPropId').value;
        const cat = document.getElementById('propCategory').value;
        const sub = document.getElementById('propSubcategory').value;
        const baseLoc = document.getElementById('propLocation').value;
        let loc = baseLoc;
        if (baseLoc === '__newmall__') {
          const _nmv = (document.getElementById('propMallNewName').value || '').trim().replace(/\s+/g, ' ');
          if (!_nmv) { showToast('اكتب اسم المول الجديد'); return; }
          if (!mallFind(_nmv)) { mallsList.push(_nmv); safeSaveStorage('abuelhamd_malls', mallsList); try { renderMallsList(); } catch (_e) {} }
          loc = _nmv;
        }

        if (cat === 'houses' && loc === 'فيلات المجاورات') {
          loc = `فيلات ${document.getElementById('adminVillaMujawara').value}`;
        } else if (cat === 'houses' && loc === 'فيلات منطقة 214 فدان') {
          loc = `فيلات 214 فدان - ${document.getElementById('adminVilla214Sector').value}`;
        } else if (cat === 'apartments' && sub === 'إسكان متميز فيلات') {
          if (baseLoc === 'فيلات المجاورات') {
            loc = `فيلات ${document.getElementById('adminVillaAptMujawaraSelect').value}`;
          } else if (baseLoc === 'فيلات منطقة 214 فدان') {
            loc = `فيلات ${document.getElementById('adminVillaApt214Select').value}`;
          } else if (baseLoc === 'فيلات شريط المطار') {
            loc = document.getElementById('adminVillaAptAirportSelect').value;
          }
        }
        if (plotClassNeeds('admin')) { alert('من فضلك اختر نوع القطعة: متوسط أو اجتماعي'); return; }
        if (cat === 'apartments' && socNeedsMode('admin')) { alert('كمّل الاختيار: كاش أو تقسيط (وفي الكاش للوحدات ٩٠ م² اكتب السنين اللي اتدفعت)'); return; }
        const area = cat === 'apartments'
          ? ((FIXED90_APT.has(loc) || FIXED90_APT.has(baseLoc)) ? 90 : (parseFloat(document.getElementById('adminAptAreaInput').value) || 0))
          : (parseFloat(document.getElementById('propArea').value) || 0);
        const totalPrice = cat === 'apartments'
          ? (parseFloat(document.getElementById('adminAptTotalPriceMirror').value) || 0)
          : (parseFloat(document.getElementById('propTotalPrice').value) || 0);
        let paymentStatus = cat === 'factories' ? 'كاش بالكامل (لا يوجد تقسيط)' : document.getElementById('propPaymentStatus').value;

        let apartmentPaymentDelivery = null;
        if (cat === 'apartments') {
          const deliveryTime = document.getElementById('adminAptDeliveryTime').value;
          const finishStatus = document.getElementById('adminAptFinishStatus').value;
          const payMode = document.getElementById('adminAptPayMode').value;
          const ppmVal = parseFloat(document.getElementById('adminAptPricePerMeter').value) || (area > 0 ? Math.round(totalPrice / area) : 0);
          if (payMode === 'installments') {
            const downPayment = parseFloat(document.getElementById('adminAptDownPayment').value) || 0;
            const years = parseFloat(document.getElementById('adminAptInstallmentYears').value) || 0;
            const freq = document.getElementById('adminAptInstallmentFreq').value;
            const sched = recalcAdminAptInstallments();
            paymentStatus = `بالتقسيط (${freq} لمدة ${years} سنوات — ${deliveryTime} — ${finishStatus})`;
            apartmentPaymentDelivery = {
              deliveryTime,
              finishStatus,
              payMode: 'installments',
              pricePerMeter: ppmVal,
              downPayment,
              years,
              freq,
              saleType: sched.saleType,
              remainingAmount: sched.saleType === 'resale' ? sched.remainingAmount : sched.remaining,
              installmentsCount: sched.count,
              singleInstallmentVal: sched.singleVal,
              lastInstallmentVal: sched.lastVal,
              ...(sched.saleType === 'resale' ? { paidInstallments: sched.paidN, paidAmount: sched.paidAmount, remainingInstallmentsCount: sched.remainingCount, remainingYears: sched.remainingYears } : {})
            };
          } else {
            paymentStatus = `كاش بالكامل (${deliveryTime} — ${finishStatus})`;
            apartmentPaymentDelivery = {
              deliveryTime,
              finishStatus,
              payMode: 'cash',
              pricePerMeter: ppmVal
            };
          }
        }

        let installments4Info = null;
        if (cat === 'lands' && paymentStatus === 'بالتقسيط (نظام 4 أقساط سنوية)') {
          const paid = parseInt(document.getElementById('adminPaidInstallmentsCount').value || '1', 10);
          installments4Info = { paid, remaining: Math.max(0, 4 - paid) };
        }

        const propObj = {
          id: editId || ('prop-' + Date.now()),
          category: cat,
          subcategory: sub,
          location: loc,
          title: document.getElementById('propTitle').value.trim(),
          area,
          totalPrice,
          paymentStatus: plotClassPay('admin', (cat === 'apartments' ? socPayStatus('admin', paymentStatus) : paymentStatus)),
          plotClass: plotClassVal('admin'),
          apartmentPaymentDelivery,
          socialInst: (cat === 'apartments' ? socData('admin') : null),
          installments4Info,
          negotiable: (function(){ const v = document.getElementById('propNegotiable').value; return v === 'yes' ? true : (v === 'no' ? false : null); })(),
          secretNumber: document.getElementById('propSecretNumber').value.trim(),
          ownerPhone: document.getElementById('propOwnerPhone').value.trim(),
          notes: document.getElementById('propNotes').value.trim(),
          videoUrl: document.getElementById('propVideoUrl').value.trim(),
          images: [...tempAdminImages],
          sold: editId ? (properties.find(p => p.id === editId)?.sold || false) : false,
          createdAt: editId ? (properties.find(p => p.id === editId)?.createdAt || Date.now()) : Date.now(),
          /* _ts: بدونها حارس السيرفر (tr_props_guard) بيعتبر التعديل نسخة أقدم ويرفضه بصمت،
             والواجهة بتقول «تم الحفظ والنشر». لازم كل حفظ من الإدارة ياخد وقت أحدث من النسخة المحفوظة. */
          _ts: Date.now()
        };

        if (cat === 'apartments') {
          const plotNo = document.getElementById('adminAptPlotNo').value.trim();
          const unitNo = document.getElementById('adminAptUnitNo').value.trim();
          const flr = document.getElementById('adminAptFloorNo').value.trim();
          if (sub === 'إسكان متميز فيلات') {
            propObj.distinguishedVillaAptDetails = {
              baseLocation: baseLoc,
              mujawara: loc,
              plotNo,
              unitNo,
              floor: flr
            };
          } else if (sub === 'المستثمر الصغير') {
            propObj.smallInvestorDetails = { unitNo, buildingNo: plotNo, floor: flr };
          } else {
            propObj.apartmentUnitDetails = { buildingOrPlot: plotNo, unitNo, floor: flr };
          }
          propObj.secretNumber = [
            sub === 'إسكان متميز فيلات' ? loc : '',
            plotNo ? `قطعة/عمارة ${plotNo}` : '',
            unitNo ? `وحدة ${unitNo}` : ''
          ].filter(Boolean).join(' | ');
        }

        if (cat === 'compounds') {
          propObj.compoundDetails = {
            building: document.getElementById('adminCompBuilding').value.trim(),
            floor: document.getElementById('adminCompFloor').value.trim(),
            delivery: document.getElementById('adminCompDelivery').value,
            pricePerMeter: parseFloat(document.getElementById('adminCompPricePerMeter').value) || (area > 0 ? Math.round(totalPrice / area) : 0),
            ...compInstFields('admin'),
            freq: document.getElementById('adminCompFreq').value
          };
        }

        if (cat === 'malls') {
          propObj.mallDetails = mallBuildDetails('admin', area, totalPrice);
          propObj.paymentStatus = mallPaymentText(propObj.mallDetails);
        }

        if (cat === 'factories') {
          propObj.factoryDetails = {
            activity: document.getElementById('adminFactoryActivityText').value.trim() || document.getElementById('adminFactoryActivitySelect').value,
            buildStatus: document.getElementById('adminFactoryBuildStatus').value,
            builtArea: parseFloat(document.getElementById('adminFactoryBuiltArea').value) || 0,
            height: parseFloat(document.getElementById('adminFactoryHeight').value) || 0
          };
        }

        if (cat === 'apartments' && apartmentPaymentDelivery && apartmentPaymentDelivery.saleType === 'resale') {
          const ovA = parseFloat(document.getElementById('adminAptOver').value) || 0;
          if (ovA > 0) propObj.overPrice = ovA;
        }
        if (cat === 'compounds' && propObj.compoundDetails && propObj.compoundDetails.saleType === 'resale') {
          const ovC = parseFloat(document.getElementById('adminCompOver').value) || 0;
          if (ovC > 0) propObj.overPrice = ovC;
        }

        const oppWanted = document.getElementById('propOpportunity').checked;
        const prevOppItem = editId ? properties.find(p => p.id === editId) : null;
        if (oppWanted) {
          if (prevOppItem && oppActive(prevOppItem)) {
            propObj.opportunity = true;
            propObj.oppStartedAt = prevOppItem.oppStartedAt;
            propObj.oppExpiresAt = prevOppItem.oppExpiresAt;
          } else {
            propObj.opportunity = true;
            propObj.oppStartedAt = Date.now();
            propObj.oppExpiresAt = Date.now() + 48 * 3600 * 1000;
          }
        } else {
          propObj.opportunity = false;
          propObj.oppExpiresAt = null;
        }

        if (blockIfBadListing(propObj, false)) return;

        if (editId) {
          const idx = properties.findIndex(p => p.id === editId);
          /* PATCH 26: الدمج على السجل الأصلي — أي حقل مش في الفورم بيفضل زي ما هو،
             والحقول المحمية (الهاتف/البيانات التفصيلية) ما تتمسحش لو الفورم طلع فاضي. */
          const baseRecord = adminOriginalRecordOf(editId)
            || (idx !== -1 ? properties[idx] : null)
            || (window.__adminOriginalRecord && String(window.__adminOriginalRecord.id) === String(editId) ? window.__adminOriginalRecord : null);
          if (baseRecord) {
            const mergedRecord = Object.assign({}, baseRecord, propObj);
            const keptBack = [];
            ADMIN_PROTECTED_FIELDS.forEach(function (f) {
              if (adminHasValue(baseRecord[f]) && !adminHasValue(mergedRecord[f])) {
                mergedRecord[f] = baseRecord[f];
                keptBack.push(f);
              }
            });
            mergedRecord.id = editId;
            mergedRecord.createdAt = baseRecord.createdAt || propObj.createdAt;
            mergedRecord.hidden = (baseRecord.hidden === true) || (idx !== -1 && properties[idx] && properties[idx].hidden === true);
            mergedRecord.sold = baseRecord.sold === true;
            Object.assign(propObj, mergedRecord);
            window.__patch26KeptBack = keptBack;
          } else {
            window.__patch26KeptBack = [];
          }
          if (idx !== -1) {
            properties[idx] = propObj;
          } else if (baseRecord) {
            properties.unshift(propObj);
          }
          logAdminAction('تعديل عرض عقاري', propObj.title);
        } else if (editingPendingId) {
          properties.unshift(propObj);
          pendingSubmissions = pendingSubmissions.filter(s => s.id !== editingPendingId);
          safeSaveStorage('abuelhamd_pending', pendingSubmissions);
          editingPendingId = null;
          logAdminAction('تعديل واعتماد طلب عميل', propObj.title);
        } else {
          properties.unshift(propObj);
          logAdminAction('إضافة عرض عقاري', propObj.title);
        }

        const savedOk = safeSaveStorage('abuelhamd_properties', properties);
        if (savedOk) {
          /* PATCH 26: ما نقولش «تم الحفظ» قبل ما نقرأ السجل من التخزين ونتأكد إن الحقول السرية موجودة */
          let verifyFail = '';
          try {
            const check = adminLocalProps().find(function (p) { return p && String(p.id) === String(propObj.id); });
            if (!check) {
              verifyFail = 'السجل مش موجود في التخزين بعد الحفظ';
            } else {
              ['ownerPhone', 'secretNumber'].forEach(function (f) {
                if (adminHasValue(propObj[f]) && !adminHasValue(check[f])) verifyFail = 'الحقل ' + f + ' اختفى بعد الحفظ';
              });
            }
          } catch (_) { verifyFail = 'تعذر التحقق بعد الحفظ'; }
          if (verifyFail) {
            showToast('تحذير: ' + verifyFail + ' — ما تقفلش الصفحة قبل ما تراجع البيانات');
            try { console.error('[patch26] verify failed:', verifyFail); } catch (_) {}
            return;
          }
          closePropertyModal();
          updateStats();
          refreshLiveNewsTicker();
          if (currentTab === 'pending') renderPendingSubmissions();
          else handleSearchFilter();
          if (!editId) sendMobilePushNotification("عرض عقاري جديد — سوهاج الجديدة", `${propObj.title} (${propObj.location})`);
          showToast("تم حفظ ونشر العرض بنجاح");
        }
      } catch (err) {
        console.error(err);
        showToast("حدث خطأ أثناء الحفظ");
      }
    }

    function editProperty(id) { openPropertyModal(id); }

    function togglePropertyHidden(id) {
      const idx = properties.findIndex(p => p.id === id);
      if (idx === -1) return;
      properties[idx].hidden = !properties[idx].hidden;
      safeSaveStorage('abuelhamd_properties', properties);
      logAdminAction(properties[idx].hidden ? 'إخفاء إعلان عن الجمهور' : 'إظهار إعلان للجمهور', properties[idx].title);
      handleSearchFilter();
      showToast(properties[idx].hidden ? 'تم إخفاء الإعلان عن الجمهور' : 'تم إظهار الإعلان للجمهور');
    }

    function toggleSoldStatus(id) {
      const idx = properties.findIndex(p => p.id === id);
      if (idx === -1) return;
      properties[idx].sold = !properties[idx].sold;
      safeSaveStorage('abuelhamd_properties', properties);
      logAdminAction(properties[idx].sold ? 'تمييز كـ تم البيع' : 'إعادة كمتاح', properties[idx].title);
      updateStats();
      handleSearchFilter();
    }

    let pendingDeletePropertyId = null;

    /* ١٢٢٤: مفيش حذف من غير نسخة — بنأرشف الإعلان كامل قبل أي مسح (آخر ١٠٠) */
    function archiveDeletedProperty(item) {
      if (!item) return;
      try {
        const a = JSON.parse(localStorage.getItem('abuelhamd_deleted_archive') || '[]');
        a.unshift({ at: Date.now(), item: item });
        localStorage.setItem('abuelhamd_deleted_archive', JSON.stringify(a.slice(0, 100)));
      } catch (_) {}
    }
    window.__deletedArchive = function () {
      try { return JSON.parse(localStorage.getItem('abuelhamd_deleted_archive') || '[]') || []; } catch (_) { return []; }
    };
    window.restoreArchivedProperty = function (id) {
      try {
        const a = window.__deletedArchive();
        const k = a.findIndex(r => r && r.item && String(r.item.id) === String(id));
        if (k < 0) { showToast('مش لاقي العرض في الأرشيف'); return false; }
        const item = a[k].item;
        if (properties.some(p => String(p.id) === String(item.id))) { showToast('العرض موجود بالفعل'); return false; }
        properties = [item].concat(properties);
        try { localStorage.setItem('abuelhamd_properties', JSON.stringify(properties)); } catch (_) {}
        a.splice(k, 1);
        try { localStorage.setItem('abuelhamd_deleted_archive', JSON.stringify(a)); } catch (_) {}
        try { render(); } catch (_) {}
        try { logAdminAction('استرجاع عرض', item.title || item.id); } catch (_) {}
        showToast('اتسترجع على الجهاز — احفظه عشان يوصل باقي الأجهزة');
        return true;
      } catch (e) { showToast('مش قادر أسترجع: ' + e.message); return false; }
    };

    function deleteProperty(id) {
      const item = properties.find(p => p.id === id);
      if (!item) return;
      pendingDeletePropertyId = id;
      const nameEl = document.getElementById('deleteConfirmName');
      if (nameEl) nameEl.textContent = item.title || '';
      const modal = document.getElementById('deleteConfirmModal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeDeleteConfirmModal() {
      pendingDeletePropertyId = null;
      const modal = document.getElementById('deleteConfirmModal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    async function confirmDeleteProperty() {
      try { window.statusBusy && statusBusy('جاري حذف العرض…'); } catch (_) {}
      const id = pendingDeletePropertyId;
      if (!id) { closeDeleteConfirmModal(); return; }
      const item = properties.find(p => p.id === id);
      archiveDeletedProperty(item);
      try {
        await adminRpc('admin_delete_listing', { p_id: id });
      } catch (e) {
        showToast('مقدرتش أحذف على السيرفر: ' + (e && e.message ? e.message : e) + ' — الإعلان لسه موجود');
        return;
      }
      properties = properties.filter(p => p.id !== id);
      try { localStorage.setItem('abuelhamd_properties', JSON.stringify(properties)); } catch (_) {}
      if (item) logAdminAction('حذف عرض', item.title);
      updateStats();
      handleSearchFilter();
      closeDeleteConfirmModal();
      showToast("تم حذف العرض نهائيًا من جميع الأجهزة");
    }

    // 9. بوابة العملاء
    function openClientSubmitModal() {
      const form = document.getElementById('clientSubmitForm');
      if (form) form.reset();
      tempClientImages = [];
      onClientCategoryChange();
      const modal = document.getElementById('clientSubmitModal');
      if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
      }
    }

    function closeClientSubmitModal() {
      const modal = document.getElementById('clientSubmitModal');
      if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      }
    }

    /* سوق الجملة — إضافة العميل: بتروح wholesale_submit وقيد المراجعة (قرار المالك ٦ ديسمبر) */
    function clientWsKindChange() {
      const k = (document.getElementById('clientWsKind') || {}).value;
      const fin = document.getElementById('clientWsFinWrap');
      if (fin) fin.classList.toggle('hidden', k === 'shop');
      const act = document.getElementById('clientWsAct');
      if (act) act.placeholder = k === 'shop' ? 'فاكهة / كافيه / هايبر ماركت' : 'نوع النشاط داخل التلاجة';
    }
    function clientWsNumVal(id) {
      const el = document.getElementById(id);
      const v = String((el && el.value) || '').replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); }).replace(/[^0-9.]/g, '');
      return v ? Number(v) : null;
    }
    async function submitClientWholesale() {
      try { window.statusBusy && statusBusy('جاري إرسال الطلب…'); } catch (_) {}
      const kind = (document.getElementById('clientWsKind') || {}).value || 'shop';
      const num = String((document.getElementById('clientWsNum') || {}).value || '').trim();
      const area = clientWsNumVal('clientWsArea');
      const price = clientWsNumVal('clientWsPrice');
      const mallName = String((document.getElementById('clientWsMall') || {}).value || '').trim();
      const act = String((document.getElementById('clientWsAct') || {}).value || '').trim();
      const desc = String((document.getElementById('clientWsDesc') || {}).value || '').trim();
      const fin = (document.getElementById('clientWsFin') || {}).value === '1';
      const er = document.getElementById('clientWsErr');
      const bad = function (m, id) { if (er) { er.textContent = m; er.classList.remove('hidden'); } const el = document.getElementById(id || 'clientWsNum'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
      if (!num) return bad('اكتب رقم الوحدة / المحل', 'clientWsNum');
      if (!area || area <= 0) return bad('اكتب المساحة', 'clientWsArea');
      if (!price || price <= 0) return bad('اكتب السعر المطلوب', 'clientWsPrice');
      if (er) er.classList.add('hidden');
      const name = String((document.getElementById('clientOwnerName') || {}).value || '').trim();
      const phone = normEgPhone((document.getElementById('clientOwnerPhone') || {}).value || '');
      const item = { kind: kind, section: mallName ? 'mall' : 'wholesale', mall_name: mallName || null, num: num, area: area, price: price, activity: act || null, description: desc || null, finished: kind === 'shop' ? null : fin, images: [], video: null, pay: 'cash', negotiable: false, name: name, phone: phone };
      try {
        const r = await fetch(SUPABASE_URL + '/rest/v1/rpc/wholesale_submit', { method: 'POST', headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_item: item }) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        showToast('تم إرسال إعلانك — هيتراجع من الإدارة قبل النشر ');
        try { closeClientSubmitModal(); } catch (_) {}
        ['clientWsNum', 'clientWsArea', 'clientWsPrice', 'clientWsAct', 'clientWsDesc', 'clientWsMall'].forEach(function (id) { const el = document.getElementById(id); if (el) el.value = ''; });
      } catch (e) {
        if (er) { er.textContent = 'تعذر إرسال الإعلان — جرب تاني'; er.classList.remove('hidden'); }
      }
    }
    function onClientCategoryChange() {
      const cat = document.getElementById('clientCategory').value;
      const isApt = (cat === 'apartments');
      const catalog = getCatalog();
      const subSelect = document.getElementById('clientSubcategory');
      const _mallSubs = []; /* v487: التصنيفات الفرعية بقت من المصدر الواحد */
      const _keys = Object.keys(catalog[cat] || {});
      _mallSubs.forEach(s => { if (_keys.indexOf(s) === -1) _keys.push(s); });
      subSelect.innerHTML = _keys.map(s => `<option value="${s}">${s}</option>`).join('');

      document.getElementById('clientCompoundFields').classList.toggle('hidden', cat !== 'compounds');
      try { compSyncInst('client'); } catch (_) {}
      document.getElementById('clientMallFields').classList.toggle('hidden', ['malls','commercial'].indexOf(cat) < 0);
      document.getElementById('clientFactoryFields').classList.toggle('hidden', cat !== 'factories');
      document.getElementById('clientUnifiedApartmentSection').classList.toggle('hidden', !isApt);
      if (cat === 'malls') mallRecalc('client');

      const isWs = (cat === 'wholesale');
      const _wsSec = document.getElementById('clientWholesaleSection');
      if (_wsSec) _wsSec.classList.toggle('hidden', !isWs);
      if (isWs) { try { clientWsKindChange(); } catch (_) {} }
      const _notes = document.getElementById('clientNotes');
      if (_notes) { _notes.required = !isWs; const _nb = _notes.closest('div'); if (_nb) _nb.classList.toggle('hidden', isWs); }
      const genRow = document.getElementById('clientGeneralFieldsRow');
      const genAreaInput = document.getElementById('clientArea');
      const genPriceInput = document.getElementById('clientTotalPrice');
      if (genRow) genRow.classList.toggle('hidden', isApt || isWs);
      if (genAreaInput) genAreaInput.required = !isApt && !isWs;
      if (genPriceInput) genPriceInput.required = !isApt && !isWs;

      if (isApt) onClientAptPayModeChange();

      const labels = {
        lands: 'رقم القطعة',
        apartments: 'رقم الوحدة السكنية',
        compounds: 'رقم الوحدة السكنية',
        houses: 'رقم المنزل / الفيلا',
        malls: 'رقم المحل / الوحدة',
        factories: 'رقم القطعة / المخزن'
      };
      document.getElementById('clientSecretUnitLabel').textContent = labels[cat] || 'رقم القطعة';
      onClientSubcategoryChange();
    }

    function onClientSubcategoryChange() {
      const cat = document.getElementById('clientCategory').value;
      const sub = document.getElementById('clientSubcategory').value;
      const catalog = getCatalog();
      const locs = (catalog[cat] && catalog[cat][sub]) ? catalog[cat][sub] : [];
      document.getElementById('clientLocation').innerHTML = locs.map(l => `<option value="${l}">${l}</option>`).join('') + (cat === 'malls' ? '<option value="__newmall__">＋ إضافة مول جديد</option>' : '');
      onClientLocationChange();
    }

    function onClientVillaAptMujawaraChange() {
      const loc = document.getElementById('clientLocation').value;
      let chosen = '';
      if (loc === 'فيلات المجاورات') chosen = document.getElementById('clientVillaAptMujawaraSelect').value;
      else if (loc === 'فيلات منطقة 214 فدان') chosen = document.getElementById('clientVillaApt214Select').value;
      else if (loc === 'فيلات شريط المطار') chosen = document.getElementById('clientVillaAptAirportSelect').value;

      const meta = LOCATION_META[chosen];
      const hintBox = document.getElementById('clientLocationHint');
      if (meta && hintBox) {
        hintBox.textContent = `${chosen}: ${meta.hint}`;
        hintBox.classList.remove('hidden');
      }
    }

    function onClientLocationChange() {
      const cat = document.getElementById('clientCategory').value;
      const sub = document.getElementById('clientSubcategory').value;
      const loc = document.getElementById('clientLocation').value;
      try { const nm = document.getElementById('clientMallNewName'); if (nm) { nm.classList.toggle('hidden', loc !== '__newmall__'); nm.required = (loc === '__newmall__'); } } catch (_) {}
      const meta = LOCATION_META[loc];
      const hintBox = document.getElementById('clientLocationHint');

      if (cat === 'apartments' && sub === 'إسكان متميز فيلات') {
        document.getElementById('clientVillaAptMujawaraSelectWrap').classList.toggle('hidden', loc !== 'فيلات المجاورات');
        document.getElementById('clientVillaApt214SelectWrap').classList.toggle('hidden', loc !== 'فيلات منطقة 214 فدان');
        document.getElementById('clientVillaAptAirportSelectWrap').classList.toggle('hidden', loc !== 'فيلات شريط المطار');
        if (loc === 'فيلات المجاورات' || loc === 'فيلات منطقة 214 فدان' || loc === 'فيلات شريط المطار') {
          onClientVillaAptMujawaraChange();
        } else if (meta && hintBox) {
          hintBox.textContent = meta.hint;
          hintBox.classList.remove('hidden');
        } else if (hintBox) {
          hintBox.classList.add('hidden');
        }
      } else if (meta && hintBox) {
        hintBox.textContent = meta.hint;
        hintBox.classList.remove('hidden');
        if (meta.area) document.getElementById('clientArea').value = meta.area;
      } else if (hintBox) {
        hintBox.classList.add('hidden');
      }

      const inst4Wrap = document.getElementById('client4InstallmentsWrap');
      if (inst4Wrap) {
        inst4Wrap.classList.toggle('hidden', !(meta && meta.nonServiced4Inst && cat === 'lands'));
      }
      recalcClientAptInstallments();
    }

    function onClientAptPayModeChange() {
      const mode = document.getElementById('clientAptPayMode')?.value || 'cash';
      const box = document.getElementById('clientAptInstallmentsBox');
      if (box) box.classList.toggle('hidden', mode !== 'installments');
      if (mode === 'installments') recalcClientAptInstallments();
    }

    function syncClientAptAreaAndPpm(source = '') {
      if (document.getElementById('clientCategory')?.value !== 'apartments') return;
      const areaEl = document.getElementById('clientAptAreaInput');
      const mainAreaEl = document.getElementById('clientArea');
      const ppmEl = document.getElementById('clientAptPricePerMeter');
      const totalMirrorEl = document.getElementById('clientAptTotalPriceMirror');
      const totalMainEl = document.getElementById('clientTotalPrice');

      const area = parseFloat(areaEl?.value) || 0;
      if (mainAreaEl) mainAreaEl.value = area > 0 ? area : '';

      let ppm = parseFloat(ppmEl?.value) || 0;
      let total = parseFloat(totalMirrorEl?.value) || 0;

      if ((source === 'area' || source === 'ppm') && area > 0 && ppm > 0) {
        total = Math.round(area * ppm);
        if (totalMirrorEl) totalMirrorEl.value = total;
        if (totalMainEl) totalMainEl.value = total;
      } else if (source === 'total' && area > 0 && total > 0) {
        ppm = Math.round(total / area);
        if (ppmEl) ppmEl.value = ppm;
      }

      if (document.getElementById('clientAptPayMode')?.value === 'installments') {
        recalcClientAptInstallments();
      }
    }

    function syncClientAptTotalPriceMirror() {
      const val = document.getElementById('clientAptTotalPriceMirror')?.value || '';
      const totalMainEl = document.getElementById('clientTotalPrice');
      if (totalMainEl) totalMainEl.value = val;
      syncClientAptAreaAndPpm('total');
    }

    function recalcClientAptInstallments() {
      if (document.getElementById('clientCategory')?.value !== 'apartments') return null;
      if (document.getElementById('clientAptPayMode')?.value !== 'installments') return null;

      const area = parseFloat(document.getElementById('clientAptAreaInput')?.value) || 0;
      const ppmVal = parseFloat(document.getElementById('clientAptPricePerMeter')?.value) || 0;
      const total = parseFloat(document.getElementById('clientAptTotalPriceMirror')?.value) || 0;
      const downPayment = parseFloat(document.getElementById('clientAptDownPayment')?.value) || 0;
      const years = parseFloat(document.getElementById('clientAptInstallmentYears')?.value) || 0;
      const freq = document.getElementById('clientAptInstallmentFreq')?.value || 'ربع سنوي';
      const saleType = document.getElementById('clientAptSaleType')?.value || 'new';
      document.querySelectorAll('[data-apt-resale="client"]').forEach(el => el.classList.toggle('hidden', saleType !== 'resale'));
      const paidCount = saleType === 'resale' ? (parseFloat(document.getElementById('clientAptPaidCount')?.value) || 0) : 0;
      const base = computeInstallmentsSchedule(total, area, ppmVal, downPayment, years, freq);
      const rs = computeResaleSchedule(total, downPayment, years, freq, paidCount);
      const cntEl = document.getElementById('clientAptCountDisplay');
      const valEl = document.getElementById('clientAptSingleValDisplay');
      const paidEl = document.getElementById('clientAptPaidDisplay');
      if (cntEl) cntEl.textContent = saleType === 'resale' ? `${rs.remainingCount} من ${rs.count} قسط (${freq})` : `${rs.count} قسط (${freq})`;
      if (valEl) valEl.textContent = `${rs.singleVal.toLocaleString('ar-EG')} ج.م`;
      if (paidEl) paidEl.textContent = `${rs.paidAmount.toLocaleString('ar-EG')} ج.م`;
      return { ppm: base.ppm, saleType, count: rs.count, singleVal: rs.singleVal, lastVal: rs.lastVal, remaining: base.remaining, paidN: rs.paidN, paidAmount: rs.paidAmount, remainingCount: rs.remainingCount, remainingAmount: rs.remainingAmount, remainingYears: rs.remainingYears };
    }

    function fmtPostedAt(ms) {
      try {
        const d = new Date(Number(ms)); if (isNaN(d)) return '';
        const date = new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
        const time = new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', hour: 'numeric', minute: '2-digit', hour12: true }).format(d);
        return date + ' - ' + time;
      } catch (_) { return ''; }
    }
    // قواعد النشر: لا عرض بدون سعر وصورة وبيانات واضحة
    function listingProblems(o, isClient) {
      const bad = [];
      if (!o.category || !o.subcategory) bad.push('اختر القسم والقسم الفرعي');
      if (!o.location || !String(o.location).trim()) bad.push('حدد المنطقة / المجاورة');
      if (!(Number(o.area) > 0)) bad.push('اكتب المساحة (أكبر من صفر)');
      if (!(Number(o.totalPrice) > 0)) bad.push('اكتب السعر (لازم يكون أكبر من صفر)');
      if (!Array.isArray(o.images) || o.images.length < 1) bad.push('أضف صورة واحدة على الأقل للعقار');
      if (isClient) {
        if (String(o.ownerName || '').trim().replace(/\s+/g, '').length < 3) bad.push('اكتب اسمك (٣ حروف على الأقل)');
        const ph = normEgPhone(String(o.ownerPhone || '').split(' - ').pop());
        if (!/^01[0125]\d{8}$/.test(ph)) bad.push('اكتب رقم موبايل مصري صحيح (١١ رقم يبدأ ٠١٠/٠١١/٠١٢/٠١٠/٠١٥)'.replace('٠١٠/٠١١/٠١٢/٠١٠','٠١٠/٠١١/٠١٢/٠١٥'));
        if (String(o.notes || '').trim().length < 10) bad.push('اكتب وصف واضح للعقار (تفاصيل الموقع والحالة والتشطيب)');
      }
      if (!isClient && String(o.ownerPhone || '').replace(/\D/g, '').length < 10) bad.push('اكتب رقم موبايل المالك (١٠ أرقام على الأقل)');
      { const _d = (o.apartmentPaymentDelivery || o.compoundDetails || {}), _dp = Number(_d.downPayment) || 0; if (Number(o.totalPrice) > 0 && _dp > Number(o.totalPrice)) bad.push('السعر أقل من المقدم المدفوع، راجع الأرقام'); }
      const apd = o.apartmentPaymentDelivery;
      if (apd && apd.payMode === 'installments' && !(Number(apd.years) > 0)) bad.push('استكمل بيانات التقسيط (المدة بالسنوات)');
      const cd = o.compoundDetails;
      if (cd && cd.freq && cd.freq !== 'كاش' && cd.saleType && !(Number(cd.years) > 0)) bad.push('استكمل بيانات التقسيط (المدة بالسنوات)');
      if (apd && apd.saleType === 'resale' && (apd.paidInstallments || 0) > (apd.installmentsCount || 0)) bad.push('عدد الأقساط المدفوعة أكبر من إجمالي عدد الأقساط');
      if (cd && cd.saleType === 'resale' && (cd.paidCount || 0) > (cd.instCount || 0)) bad.push('عدد الأقساط المدفوعة أكبر من إجمالي عدد الأقساط');
      return bad;
    }
    function blockIfBadListing(o, isClient) {
      const bad = listingProblems(o, isClient);
      if (!bad.length) return false;
      showToast(' ' + bad.join(' • '));
      alert('لا يمكن الحفظ قبل استكمال البيانات التالية:\n\n- ' + bad.join('\n- '));
      return true;
    }

    function normEgPhone(v) {
      let d = String(v || '').replace(/\D/g, '');
      if (d.startsWith('0020')) d = d.slice(4);
      else if (d.startsWith('20') && d.length >= 12) d = d.slice(2);
      if (d.length === 10 && d.startsWith('1')) d = '0' + d;
      return d;
    }
    function onClientPhoneInput() {
      const el = document.getElementById('clientOwnerPhone');
      if (!el) return;
      const raw = el.value;
      const cleaned = raw.replace(/[^\d+]/g, '');
      if (cleaned !== raw) el.value = cleaned;
      const err = document.getElementById('clientOwnerPhoneErr');
      if (err && !err.classList.contains('hidden')) { err.classList.add('hidden'); el.classList.remove('border-red-500'); }
    }
    function setFieldErr(id, errId, msg) {
      const el = document.getElementById(id), err = document.getElementById(errId);
      if (!el || !err) return;
      if (msg) { err.textContent = msg; err.classList.remove('hidden'); el.classList.add('border-red-500'); el.classList.add('border-2'); }
      else { err.classList.add('hidden'); err.textContent = ''; el.classList.remove('border-red-500'); el.classList.remove('border-2'); }
    }
    function validateClientContact() {
      let ok = true, firstBad = null;
      const nEl = document.getElementById('clientOwnerName'), pEl = document.getElementById('clientOwnerPhone');
      const name = String(nEl && nEl.value || '').trim();
      if (!name) { setFieldErr('clientOwnerName','clientOwnerNameErr','اكتب اسمك بالكامل'); ok = false; firstBad = firstBad || 'clientOwnerName'; }
      else if (name.replace(/\s+/g, '').length < 3) { setFieldErr('clientOwnerName','clientOwnerNameErr','الاسم لازم يكون ٣ حروف على الأقل'); ok = false; firstBad = firstBad || 'clientOwnerName'; }
      else setFieldErr('clientOwnerName','clientOwnerNameErr','');
      const ph = normEgPhone(pEl && pEl.value);
      if (!ph) { setFieldErr('clientOwnerPhone','clientOwnerPhoneErr','اكتب رقم الموبايل'); ok = false; firstBad = firstBad || 'clientOwnerPhone'; }
      else if (!/^01[0125]\d{8}$/.test(ph)) { setFieldErr('clientOwnerPhone','clientOwnerPhoneErr','رقم الموبايل لازم ١١ رقم ويبدأ ٠١٠ أو ٠١١ أو ٠١٢ أو ٠١٥'); ok = false; firstBad = firstBad || 'clientOwnerPhone'; }
      else { pEl.value = ph; setFieldErr('clientOwnerPhone','clientOwnerPhoneErr',''); }
      if (firstBad) { const el = document.getElementById(firstBad); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      return ok;
    }

    async function submitClientProperty(e) {
      e.preventDefault();
      try { window.statusBusy && statusBusy('جاري إرسال الطلب…'); } catch (_) {}
      if (!validateClientContact()) return;
      if ((document.getElementById('clientCategory') || {}).value === 'wholesale') { await submitClientWholesale(); return; }
      try {
        const cat = document.getElementById('clientCategory').value;
        const sub = document.getElementById('clientSubcategory').value;
        let baseLoc = document.getElementById('clientLocation').value;
        if (baseLoc === '__newmall__') {
          const nn = mallNorm(document.getElementById('clientMallNewName').value);
          if (!nn.raw) { showToast('اكتب اسم المول'); return; }
          const ex = mallFind(nn.raw);
          baseLoc = ex || nn.raw;
        }
        let loc = baseLoc;

        if (cat === 'apartments' && sub === 'إسكان متميز فيلات') {
          if (baseLoc === 'فيلات المجاورات') {
            loc = `فيلات ${document.getElementById('clientVillaAptMujawaraSelect').value}`;
          } else if (baseLoc === 'فيلات منطقة 214 فدان') {
            loc = `فيلات ${document.getElementById('clientVillaApt214Select').value}`;
          } else if (baseLoc === 'فيلات شريط المطار') {
            loc = document.getElementById('clientVillaAptAirportSelect').value;
          }
        }

        if (plotClassNeeds('client')) { alert('من فضلك اختر نوع القطعة: متوسط أو اجتماعي'); return; }
        if (cat === 'apartments' && socNeedsMode('client')) { alert('كمّل الاختيار: كاش أو تقسيط (وفي الكاش للوحدات ٩٠ م² اكتب السنين اللي اتدفعت)'); return; }
        const area = cat === 'apartments'
          ? ((FIXED90_APT.has(loc) || FIXED90_APT.has(loc)) ? 90 : (parseFloat(document.getElementById('clientAptAreaInput').value) || 0))
          : (parseFloat(document.getElementById('clientArea').value) || 0);
        const totalPrice = cat === 'apartments'
          ? (parseFloat(document.getElementById('clientAptTotalPriceMirror').value) || 0)
          : (parseFloat(document.getElementById('clientTotalPrice').value) || 0);
        const meta = LOCATION_META[loc];

        let installments4Info = null;
        let payStatus = cat === 'factories' ? 'كاش بالكامل (لا يوجد تقسيط)' : 'متاح للبيع';
        let apartmentPaymentDelivery = null;

        if (cat === 'apartments') {
          const deliveryTime = document.getElementById('clientAptDeliveryTime').value;
          const finishStatus = document.getElementById('clientAptFinishStatus').value;
          const payMode = document.getElementById('clientAptPayMode').value;
          const ppmVal = parseFloat(document.getElementById('clientAptPricePerMeter').value) || (area > 0 ? Math.round(totalPrice / area) : 0);
          if (payMode === 'installments') {
            const downPayment = parseFloat(document.getElementById('clientAptDownPayment').value) || 0;
            const years = parseFloat(document.getElementById('clientAptInstallmentYears').value) || 0;
            const freq = document.getElementById('clientAptInstallmentFreq').value;
            const sched = recalcClientAptInstallments();
            payStatus = `بالتقسيط (${freq} لمدة ${years} سنوات — ${deliveryTime} — ${finishStatus})`;
            apartmentPaymentDelivery = {
              deliveryTime,
              finishStatus,
              payMode: 'installments',
              pricePerMeter: ppmVal,
              downPayment,
              years,
              freq,
              saleType: sched ? sched.saleType : 'new',
              remainingAmount: sched ? (sched.saleType === 'resale' ? sched.remainingAmount : sched.remaining) : 0,
              installmentsCount: sched ? sched.count : 0,
              singleInstallmentVal: sched ? sched.singleVal : 0,
              lastInstallmentVal: sched ? sched.lastVal : 0,
              ...(sched && sched.saleType === 'resale' ? { paidInstallments: sched.paidN, paidAmount: sched.paidAmount, remainingInstallmentsCount: sched.remainingCount, remainingYears: sched.remainingYears } : {})
            };
          } else {
            payStatus = `كاش بالكامل (${deliveryTime} — ${finishStatus})`;
            apartmentPaymentDelivery = { deliveryTime, finishStatus, payMode: 'cash', pricePerMeter: ppmVal };
          }
        }

        if (cat === 'lands' && meta && meta.nonServiced4Inst) {
          const paid = parseInt(document.getElementById('clientPaidInstallmentsCount').value || '1', 10);
          installments4Info = { paid, remaining: Math.max(0, 4 - paid) };
          payStatus = 'بالتقسيط (نظام 4 أقساط سنوية)';
        }

        const subObj = {
          id: 'sub-' + Date.now(),
          videoUrl: (document.getElementById('clientVideoUrl')?.value || '').trim(),
          ownerName: document.getElementById('clientOwnerName').value.trim(),
          ownerPhone: document.getElementById('clientOwnerPhone').value.trim(),
          category: cat,
          subcategory: sub,
          location: loc,
          title: `${getCategoryLabel(cat)} للبيع في ${loc} (${area} م²)`,
          area,
          totalPrice,
          negotiable: (function(){ const v = document.getElementById('clientNegotiable').value; return v === 'yes' ? true : (v === 'no' ? false : null); })(),
          paymentStatus: plotClassPay('client', (cat === 'apartments' ? socPayStatus('client', payStatus) : payStatus)),
          plotClass: plotClassVal('client'),
          apartmentPaymentDelivery,
          socialInst: (cat === 'apartments' ? socData('client') : null),
          installments4Info,
          secretNumber: document.getElementById('clientSecretNumber').value.trim(),
          notes: document.getElementById('clientNotes').value.trim(),
          images: [...tempClientImages]
        };

        if (cat === 'apartments') {
          const plotNo = document.getElementById('clientAptPlotNo').value.trim();
          const unitNo = document.getElementById('clientAptUnitNo').value.trim();
          const flr = document.getElementById('clientAptFloorNo').value.trim();
          if (sub === 'إسكان متميز فيلات') {
            subObj.distinguishedVillaAptDetails = {
              baseLocation: baseLoc,
              mujawara: loc,
              plotNo,
              unitNo,
              floor: flr
            };
          } else if (sub === 'المستثمر الصغير') {
            subObj.smallInvestorDetails = { unitNo, buildingNo: plotNo, floor: flr };
          } else {
            subObj.apartmentUnitDetails = { buildingOrPlot: plotNo, unitNo, floor: flr };
          }
          subObj.secretNumber = [
            sub === 'إسكان متميز فيلات' ? loc : '',
            plotNo ? `قطعة/عمارة ${plotNo}` : '',
            unitNo ? `وحدة ${unitNo}` : ''
          ].filter(Boolean).join(' | ');
        }

        if (cat === 'compounds') {
          subObj.compoundDetails = {
            building: document.getElementById('clientCompBuilding').value.trim(),
            floor: document.getElementById('clientCompFloor').value.trim(),
            delivery: document.getElementById('clientCompDelivery').value,
            pricePerMeter: area > 0 ? Math.round(totalPrice / area) : 0,
            ...compInstFields('client'),
            freq: document.getElementById('clientCompFreq').value
          };
        }
        if (cat === 'malls') {
          subObj.mallDetails = mallBuildDetails('client', area, totalPrice);
          subObj.paymentStatus = mallPaymentText(subObj.mallDetails);
        }
        if (cat === 'factories') {
          subObj.factoryDetails = {
            activity: document.getElementById('clientFactoryActivity').value.trim(),
            buildStatus: document.getElementById('clientFactoryBuildStatus').value,
            builtArea: parseFloat(document.getElementById('clientFactoryBuiltArea').value) || 0,
            height: 0
          };
        }

        if (blockIfBadListing(subObj, true)) return;
        if (window.__submitting) return;
        window.__submitting = true;
        clientSubmitStatus('wait');
        let res;
        try { res = await cloudSubmitPending(subObj); } finally { window.__submitting = false; }
        if (!res.ok) {
          if (res.network) {
            const q = submitQueueGet(); q.push(subObj); submitQueueSet(q);
            clientSubmitStatus('err', ' ما اتبعتش لسه — ' + res.error + '. طلبك محفوظ على جهازك وهيتبعت تلقائيًا أول ما الاتصال يرجع. متبعتوش مرة تانية.');
          } else {
            clientSubmitStatus('err', ' ما اتبعتش — ' + res.error + '. البيانات لسه في النموذج، صلّح وابعت تاني.');
          }
          return;
        }
        pendingSubmissions.unshift(subObj);
        safeSaveStorage('abuelhamd_pending', pendingSubmissions);
        updatePendingBadges();
        clientSubmitStatus('clear');
        closeClientSubmitModal();
        showToast(" وصل للإدارة — تم استلام بيانات عقارك بنجاح");
      } catch (err) {
        window.__submitting = false; try { clientSubmitStatus('err', ' حصل خطأ أثناء الإرسال — جرّب تاني'); } catch (_) {}
        console.error(err);
        showToast("حدث خطأ أثناء الإرسال");
      }
    }

    function dsEsc(v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    function renderPendingSubmissions() {
      const grid = document.getElementById('pendingGrid');
      if (!grid) return;
      if (pendingSubmissions.length === 0) {
        grid.innerHTML = `<div class="col-span-full bg-white p-8 rounded-2xl text-center text-xs font-black text-slate-500 border border-slate-200">لا توجد طلبات واردة جديدة حالياً</div>`;
        return;
      }
      grid.innerHTML = pendingSubmissions.map(sub => `
        <div class="bg-white rounded-2xl border border-amber-300 p-4 shadow-sm space-y-2.5">
          <div class="flex items-center justify-between text-xs font-black">
            <span class="bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full">${dsEsc(getCategoryLabel(sub.category))} • ${dsEsc(sub.location)}</span>
            <span class="bg-red-600 text-white px-2.5 py-0.5 rounded-md">${dsEsc(sub.secretNumber || 'غير مسجل')}</span>
          </div>
          <div class="text-sm font-black text-navy-900">${dsEsc(sub.title)}</div>
          <div class="text-xs font-bold text-slate-700">المالك والهاتف: <span class="text-red-700 font-black">${dsEsc(sub.ownerPhone)}</span></div>
          <div class="text-xs font-bold text-emerald-700">السعر المطلوب: ${dsEsc(Number(sub.totalPrice).toLocaleString('ar-EG'))} ج.م • المساحة: ${dsEsc(sub.area)} م²</div>
          <p class="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-200">${dsEsc(sub.notes)}</p>
          ${window.pendDetailsAr ? pendDetailsAr(sub) : ''}
          ${sub.hold ? `<div class="text-xs font-black text-amber-800 bg-amber-50 border border-amber-300 rounded-xl p-2.5">⏸ موقوف — بانتظار بيانات من المالك${sub.holdReason ? ': ' + dsEsc(sub.holdReason) : ''}</div>` : ''}
          <div class="flex flex-wrap gap-2 pt-2">
            ${sub.hold
              ? `<button type="button" onclick="unholdPending('${dsEsc(sub.id)}')" class="flex-1 bg-amber-500 hover:bg-amber-600 text-white text-xs font-black py-2 px-3 rounded-xl cursor-pointer">استئناف المراجعة</button>`
              : `<button type="button" onclick="approvePending('${dsEsc(sub.id)}')" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black py-2 px-3 rounded-xl cursor-pointer">موافقة ونشر</button>`}
            <button type="button" onclick="editPendingSubmission('${dsEsc(sub.id)}')" class="bg-slate-800 hover:bg-slate-700 text-white text-xs font-black px-3.5 py-2 rounded-xl cursor-pointer">تعديل</button>
            <button type="button" onclick="rejectPending('${dsEsc(sub.id)}')" class="bg-red-100 hover:bg-red-200 text-red-700 text-xs font-black px-3.5 py-2 rounded-xl cursor-pointer">حذف</button>
          </div>
        </div>
      `).join('');
    }

    function editPendingSubmission(id) {
      const sub = pendingSubmissions.find(s => s.id === id);
      if (!sub) return;
      openPropertyModal(null, sub);
    }

    async function approvePending(id) {
      const idx = pendingSubmissions.findIndex(s => s.id === id);
      if (idx === -1) return;
      const title = pendingSubmissions[idx].title || '';
      if (pendingSubmissions[idx].hold) { showToast('⏸ الطلب موقوف — بانتظار بيانات من المالك، اضغط "استئناف المراجعة" بعد استكمالها'); return; }
      { const bad = listingProblems(pendingSubmissions[idx], false); if (bad.length) { showToast(' ما ينفعش الاعتماد: ' + bad.join(' • ') + ' — اضغط تعديل واستكمل البيانات'); return; } }
      { const _z = String(pendingSubmissions[idx].location || '').trim(), _n = pendingSubmissions[idx].plotNo || pendingSubmissions[idx].plot || pendingSubmissions[idx].num; if (_z && _n && window.pmDescGate) { const _g = window.pmDescGate(_z, _n); if (!_g.ok) { showToast(' مرفوض النشر: القطعة ' + _n + ' في ' + _z + ' ملهاش وصف محسوب من الرسم'); return; } } }
      try {
        await adminRpc('admin_approve_pending', { p_id: id });
      } catch (e) {
        showToast('مقدرتش أعتمد على السيرفر: ' + (e && e.message ? e.message : e) + ' — الطلب لسه في القائمة');
        return;
      }
      await cloudReloadKey('abuelhamd_properties');
      await cloudReloadKey('abuelhamd_pending');
      logAdminAction('اعتماد طلب عميل', title);
      updateStats();
      renderPendingSubmissions();
      updatePendingBadges();
      showToast("تم اعتماد ونشر العرض بنجاح");
    }

    async function unholdPending(id) {
      const sub = pendingSubmissions.find(s => s.id === id);
      if (!sub) return;
      try {
        await adminRpc('admin_unhold_pending', { p_id: id });
      } catch (e) {
        showToast('مقدرتش ألغي الإيقاف على السيرفر: ' + (e && e.message ? e.message : e));
        return;
      }
      delete sub.hold; delete sub.holdReason;
      try { localStorage.setItem('abuelhamd_pending', JSON.stringify(pendingSubmissions)); } catch (_) {}
      renderPendingSubmissions();
      showToast("تم استئناف المراجعة — يمكنك الاعتماد الآن");
    }

    async function rejectPending(id) {
      try {
        await adminRpc('admin_reject_pending', { p_id: id });
      } catch (e) {
        showToast('مقدرتش أرفض على السيرفر: ' + (e && e.message ? e.message : e) + ' — الطلب لسه في القائمة');
        return;
      }
      pendingSubmissions = pendingSubmissions.filter(s => s.id !== id);
      try { localStorage.setItem('abuelhamd_pending', JSON.stringify(pendingSubmissions)); } catch (_) {}
      updatePendingBadges();
      renderPendingSubmissions();
      showToast("تم حذف الطلب");
    }

    // أيقونة التطبيق: رجوع للرئيسية فقط — لوحة الإدارة اتنقلت لتطبيق منفصل خاص بالمالك
    function handleAppLogoAdminTrigger() {
      switchTab('latest');
    }

    function handleAdminAccess() {
      if (isAdminMode) {
        logAdminAction('تسجيل خروج', 'خروج من لوحة الإدارة');
        try { localStorage.removeItem('abuelhamd_admin_device'); } catch (_e586d) {}
        isAdminMode = false;
        currentAdminUser = null;
        applyViewModeUI();
        handleSearchFilter();
        showToast('تم تسجيل الخروج من لوحة الإدارة');
      } else {
        adminAfterCloud = true;
        showCloudLogin();
      }
    }
    let adminAfterCloud = false;

    /* 1205: مدخل الإدارة من الشعار الظاهر — ضغط مطوّل ٥ ثواني، بدون أي أثر بصري.
       الزر القديم (button[onclick="handleAppLogoAdminTrigger()"]) مخفي بقاعدة v3skin، فبنربط على الشعار اللي الزائر شايفه.
       الضغطة العادية ماتتغيرش (لسه بتروح للتاب الرئيسي)، وأي حركة ١٢ بكسل بتلغي المؤقت. */
    (function () {
      if (window.__adminLogo1205) return;
      window.__adminLogo1205 = 1;
      function openAdmin() {
        try { adminAfterCloud = true; } catch (e) {}
        try { if (typeof showCloudLogin === 'function') { showCloudLogin(); return; } } catch (e) {}
        try { if (typeof handleAdminAccess === 'function') handleAdminAccess(); } catch (e) {}
      }
      function bind() {
        var img = document.querySelector('#v3hdr .logo-big img') || document.querySelector('#v3hdr .logo-big');
        if (!img) return false;
        var host = (img.closest && img.closest('.logo-big')) || img;
        if (host.__lp1205) return true;
        host.__lp1205 = 1;
        host.style.webkitTouchCallout = 'none';
        host.style.webkitUserSelect = 'none';
        host.style.userSelect = 'none';
        host.style.touchAction = 'manipulation';
        var tm = null, sx = 0, sy = 0, fired = false;
        function stop() { if (tm) { clearTimeout(tm); tm = null; } }
        host.addEventListener('pointerdown', function (e) {
          fired = false; sx = e.clientX; sy = e.clientY; stop();
          tm = setTimeout(function () { tm = null; fired = true; openAdmin(); }, 5000);
        });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { host.addEventListener(n, stop); });
        host.addEventListener('pointermove', function (e) {
          if (Math.abs(e.clientX - sx) > 12 || Math.abs(e.clientY - sy) > 12) stop();
        });
        host.addEventListener('contextmenu', function (e) { e.preventDefault(); });
        host.addEventListener('selectstart', function (e) { e.preventDefault(); });
        host.addEventListener('dragstart', function (e) { e.preventDefault(); });
        host.addEventListener('click', function (e) { if (fired) { fired = false; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
        return true;
      }
      var k = 0, iv = setInterval(function () { if (bind() || ++k > 40) clearInterval(iv); }, 400);
      window.addEventListener('load', bind);
    })();
    function enterAdminFromCloud(u) {
      isAdminMode = true;
      currentAdminUser = u || (adminAccounts && adminAccounts[0]) || { id: 'admin-owner', name: 'أ / محمد علي أبوالحمد', role: 'مدير المكتب (المالك)', isOwner: true };
      closeAdminLoginModal();
      logAdminAction('تسجيل دخول', 'تفعيل صلاحيات الإدارة');
      applyViewModeUI();
      if (pendingAfterAdminLogin) { pendingAfterAdminLogin = false; switchTab('pending'); }
      else if (chatsAfterAdminLogin) { chatsAfterAdminLogin = false; switchTab('chats'); }
      else handleSearchFilter();
      showToast('أهلاً بك ' + currentAdminUser.name);
    }

    function closeAdminLoginModal() {
      document.getElementById('adminLoginModal').classList.add('hidden');
      document.getElementById('adminLoginModal').classList.remove('flex');
    }

    async function verifyAdminPin() {
      const entered = document.getElementById('adminPinInput').value.trim();
      let matched = null;
      try {
        if (entered && await adminOwnerPinOk(entered)) matched = (adminAccounts || []).find(a => a.isOwner) || { id: 'admin-owner', name: 'أ / محمد علي أبوالحمد', role: 'مدير المكتب (المالك)', isOwner: true };
        else if (entered) matched = (adminAccounts || []).find(a => a.pin && a.pin === entered) || null;
      } catch (_) {}
      if (!matched) { showToast('الكود السري غير صحيح!'); document.getElementById('adminPinInput').value = ''; return; }
      enterAdminFromCloud(matched);
      let linked = false;
      try { linked = cloudHasSession() && !!(await cloudToken()); } catch (_) {}
      if (!linked) showToast('اضغط «ربط السحابة» في أعلى الصفحة عشان الحفظ والموافقات تروح للسيرفر');
    }

    function applyViewModeUI() {
      const btn = document.getElementById('viewModeToggleBtn');
      const label = document.getElementById('viewModeLabel');
      document.documentElement.classList.toggle('adm-on', !!(isAdminMode && currentAdminUser));
      /* 586: العلامة بتتكتب لحظة دخول الإدارة وبتتشال لحظة الخروج */
      try { if (isAdminMode && currentAdminUser) localStorage.setItem('abuelhamd_admin_device', '1'); } catch (_e586b) {}
      if (isAdminMode && currentAdminUser) {
        if (label) label.textContent = `خروج الإدارة`;
        if (btn) btn.classList.remove('hidden');
        document.querySelectorAll('.admin-only-btn').forEach(el => el.classList.remove('hidden'));
      } else {
        if (btn) btn.classList.add('hidden');
        document.querySelectorAll('.admin-only-btn').forEach(el => el.classList.add('hidden'));
        if (currentTab === 'pending' || currentTab === 'chats') switchTab('latest');
      }
      applySectionVisibilityUI();
      updatePendingBadges();
    }

    function resolveEmbedVideo(rawUrl) {
      const url = (rawUrl || '').trim();
      if (!url) return null;
      if (/\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(url) || url.startsWith('blob:') || url.startsWith('data:video/')) {
        return { type: 'video', src: url };
      }
      const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
      if (ytMatch) return { type: 'iframe', src: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0&modestbranding=1` };
      const driveMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
      if (driveMatch) return { type: 'iframe', src: `https://drive.google.com/file/d/${driveMatch[1]}/preview` };
      const ttMatch = url.match(/tiktok\.com\/(?:@[^\/]+\/video|embed(?:\/v2)?|v)\/(\d{8,})/i);
      if (ttMatch) return { type: 'iframe', src: `https://www.tiktok.com/embed/v2/${ttMatch[1]}` };
      if (/tiktok\.com/i.test(url)) return { type: 'external', src: url };
      if (/facebook\.com|fb\.watch/i.test(url)) {
        return { type: 'iframe', src: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false&autoplay=1` };
      }
      return { type: 'iframe', src: url };
    }

    function openVideoPlayer(propId) {
      const item = properties.find(p => p.id === propId);
      if (!item || !item.videoUrl) return;
      const resolved = resolveEmbedVideo(item.videoUrl);
      if (!resolved) return;
      if (resolved.type === 'external') { showToast('الفيديو ده مش بيشتغل جوه التطبيق — الأفضل يرفعه المكتب كملف'); return; }

      document.getElementById('videoPlayerTitle').textContent = `فيديو: ${item.title}`;

      const videoEl = document.getElementById('internalVideoEl');
      const iframeEl = document.getElementById('internalVideoIframe');
      videoEl.pause();
      videoEl.removeAttribute('src');
      iframeEl.src = '';

      if (resolved.type === 'video') {
        iframeEl.classList.add('hidden');
        videoEl.classList.remove('hidden');
        videoEl.src = resolved.src;
        videoEl.play().catch(() => {});
      } else {
        videoEl.classList.add('hidden');
        iframeEl.classList.remove('hidden');
        iframeEl.src = resolved.src;
      }

      /* PATCH 37: اطار المشغل يتكيف مع اتجاه الفيديو */
      try {
        var _vpBox = document.getElementById('vpBox');
        if (_vpBox) {
          _vpBox.classList.remove('vp-vertical');
          var _m = (iframeEl.src || '').match(/embed\/([\w-]{6,})/);
          if (_m) {
            var _probe = new Image();
            _probe.onload = function () {
              if (_probe.naturalWidth && _probe.naturalHeight) {
                _vpBox.classList.toggle('vp-vertical', _probe.naturalHeight > _probe.naturalWidth);
              }
            };
            _probe.src = 'https://img.youtube.com/vi/' + _m[1] + '/oar2.jpg';
          }
        }
      } catch (_e) {}

      const modal = document.getElementById('videoPlayerModal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeVideoPlayer() {
      const videoEl = document.getElementById('internalVideoEl');
      const iframeEl = document.getElementById('internalVideoIframe');
      if (videoEl) { videoEl.pause(); videoEl.removeAttribute('src'); videoEl.load(); }
      if (iframeEl) iframeEl.src = '';
      const modal = document.getElementById('videoPlayerModal');
      if (modal) { modal.classList.add('hidden'); modal.classList.remove('flex'); }
    }

    function openAdminsManager() {
      renderAdminsList();
      renderActivityLogs();
      document.getElementById('adminsManagerModal').classList.remove('hidden');
      document.getElementById('adminsManagerModal').classList.add('flex');
    }

    function closeAdminsManager() {
      document.getElementById('adminsManagerModal').classList.add('hidden');
      document.getElementById('adminsManagerModal').classList.remove('flex');
    }

    function renderAdminsList() {
      const container = document.getElementById('adminsListContainer');
      if (!container) return;
      container.innerHTML = adminAccounts.map((adm, idx) => `
        <div class="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="text-xs sm:text-sm font-black text-navy-900 flex items-center gap-2">
              <span>${adm.name}</span>
              ${adm.isOwner ? `<span class="bg-gold-500/20 text-amber-900 text-[10px] font-black px-2 py-0.5 rounded-full">المالك الرئيسي</span>` : `<span class="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full">${adm.role}</span>`}
            </div>
            ${!adm.isOwner ? `
              <button type="button" onclick="removeAdminAccount(${idx})" class="bg-red-100 hover:bg-red-200 text-red-700 px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer">
                <i class="fa-solid fa-trash ml-1"></i> حذف
              </button>
            ` : ''}
          </div>
          <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/80">
            <input type="password" id="oldPinInput_${idx}" maxlength="7" inputmode="numeric" placeholder="كلمة السر القديمة" class="w-32 px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-black tracking-widest text-center text-navy-900" />
            <input type="password" id="newPinInput_${idx}" maxlength="7" inputmode="numeric" placeholder="كلمة السر الجديدة (7 أرقام)" class="w-40 px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-black tracking-widest text-center text-navy-900" />
            <button type="button" onclick="updateAdminPinWithOldCheck(${idx})" class="bg-navy-900 hover:bg-navy-800 text-gold-400 px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer">
              تغيير كلمة السر
            </button>
          </div>
        </div>
      `).join('');
    }

    function updateAdminPinWithOldCheck(idx) {
      const oldInput = document.getElementById(`oldPinInput_${idx}`);
      const newInput = document.getElementById(`newPinInput_${idx}`);
      if (!oldInput || !newInput) return;

      const oldPin = oldInput.value.trim();
      const newPin = newInput.value.trim();

      if (!oldPin) { showToast("يجب إدخال كلمة السر القديمة أولاً!"); return; }
      const adm = adminAccounts[idx];
      if (adm.pin) { if (oldPin !== adm.pin) { showToast("كلمة السر القديمة غير صحيحة!"); oldInput.value = ''; return; } }
      else { adminOwnerPinOk(oldPin).then(ok => { if (!ok) { showToast("كلمة السر القديمة غير صحيحة!"); oldInput.value = ''; return; } if (!/^[0-9]{7}$/.test(newPin)) { showToast("يجب أن تتكون كلمة السر الجديدة من 7 أرقام بالضبط!"); return; } const salt = Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b => b.toString(16).padStart(2, '0')).join(''); adminPinDerive(newPin, salt, 200000).then(hh => { localStorage.setItem('abuelhamd_pin_kdf', JSON.stringify({ salt, hash: hh, iter: 200000 })); oldInput.value = ''; newInput.value = ''; logAdminAction('تغيير كلمة السر', 'تحديث كلمة سر المالك'); showToast('تم تغيير كلمة السر بنجاح'); }); }); return; }
      if (!/^[0-9]{7}$/.test(newPin)) { showToast("يجب أن تتكون كلمة السر الجديدة من 7 أرقام بالضبط!"); return; }

      adminAccounts[idx].pin = newPin;
      safeSaveStorage('abuelhamd_admins', adminAccounts);
      logAdminAction('تغيير كلمة السر', `تحديث كلمة سر المشرف: ${adminAccounts[idx].name}`);
      oldInput.value = '';
      newInput.value = '';
      renderActivityLogs();
      showToast(`تم تغيير كلمة سر "${adminAccounts[idx].name}" بنجاح`);
    }

    function addNewAdminAccount() {
      const name = document.getElementById('newAdminName').value.trim();
      const role = document.getElementById('newAdminRole').value.trim() || 'مشرف مبيعات';
      const pin = document.getElementById('newAdminPin').value.trim();
      if (!name || !/^[0-9]{7}$/.test(pin)) { showToast("أدخل اسم المشرف وكوداً من 7 أرقام"); return; }
      adminAccounts.push({ id: 'adm-' + Date.now(), name, role, pin, isOwner: false });
      safeSaveStorage('abuelhamd_admins', adminAccounts);
      document.getElementById('newAdminName').value = '';
      document.getElementById('newAdminRole').value = '';
      document.getElementById('newAdminPin').value = '';
      renderAdminsList();
      showToast("تم إضافة المشرف بنجاح");
    }

    function removeAdminAccount(idx) {
      adminAccounts.splice(idx, 1);
      safeSaveStorage('abuelhamd_admins', adminAccounts);
      renderAdminsList();
    }

    function logAdminAction(action, details) {
      adminActivityLogs.unshift({
        admin: currentAdminUser ? currentAdminUser.name : 'الإدارة',
        action,
        details,
        time: new Date().toLocaleString('ar-EG')
      });
      if (adminActivityLogs.length > 100) adminActivityLogs.pop();
      safeSaveStorage('abuelhamd_logs', adminActivityLogs);
    }

    function renderActivityLogs() {
      const box = document.getElementById('activityLogsContainer');
      if (!box) return;
      if (adminActivityLogs.length === 0) {
        box.innerHTML = '<div class="text-slate-400 text-center py-3">لا توجد حركات مسجلة بعد</div>';
        return;
      }
      box.innerHTML = adminActivityLogs.map(l => `
        <div class="bg-white p-2 rounded-lg border border-slate-200 flex items-center justify-between gap-2">
          <div><span class="font-black text-navy-900">${l.admin}:</span> <span class="text-emerald-700 font-bold">${l.action}</span> — ${l.details}</div>
          <span class="text-[10px] text-slate-400 shrink-0">${l.time}</span>
        </div>
      `).join('');
    }

    function clearActivityLogs() {
      adminActivityLogs = [];
      safeSaveStorage('abuelhamd_logs', adminActivityLogs);
      renderActivityLogs();
    }

    // 11. إدارة المولات التجارية
    function openMallsManager() {
      renderMallsList();
      document.getElementById('mallsManagerModal').classList.remove('hidden');
      document.getElementById('mallsManagerModal').classList.add('flex');
    }

    function closeMallsManager() {
      document.getElementById('mallsManagerModal').classList.add('hidden');
      document.getElementById('mallsManagerModal').classList.remove('flex');
    }

    function renderMallsList() {
      document.getElementById('mallsListContainer').innerHTML = mallsList.map((m, i) => `
        <div class="flex items-center justify-between bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold">
          <span>${m}</span>
          <button type="button" onclick="deleteMall(${i})" class="text-red-600 hover:bg-red-50 px-2 py-1 rounded-lg cursor-pointer">حذف</button>
        </div>
      `).join('');
    }

    function addNewMall() {
      const val = document.getElementById('newMallNameInput').value.trim().replace(/\s+/g, ' ');
      if (!val) return;
      const dup = mallFind(val);
      if (dup) { showToast('المول ده موجود بالفعل: ' + dup); return; }
      mallsList.push(val);
      safeSaveStorage('abuelhamd_malls', mallsList);
      document.getElementById('newMallNameInput').value = '';
      renderMallsList();
      showToast("تم إضافة المول التجاري");
    }

    function deleteMall(idx) {
      mallsList.splice(idx, 1);
      safeSaveStorage('abuelhamd_malls', mallsList);
      renderMallsList();
    }

    // 12. المشاركة والأخبار
    function copyTextFallback(text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (_) {}
        document.body.removeChild(ta);
      }
    }

    function adShareText(item) {
      item = pubItem(item);
      const _rp = Number(item.totalPrice || 0);
      const _reg = !!(window.priceVisible && window.priceVisible());
      const _pline = !_reg ? '' : (_rp > 0 ? ('السعر: ' + _rp.toLocaleString('ar-EG') + ' ج.م') : 'السعر: حسب الإعلان');
      return ` *${item.title}*\n الموقع: ${item.location}\n${item.area ? ' المساحة: ' + item.area + ' م²\n' : ''} ${_pline ? _pline + '\n' : ''}${_reg && item.negotiable === true ? ' (قابل للتفاوض)' : (_reg && item.negotiable === false ? ' (غير قابل للتفاوض)' : '')}\n بوابة سوهاج العقارية — إدارة أ / محمد علي أبوالحمد: 01112303616`;
    }
    async function shareAdCore(text, imgs, via) {
      const link = location.href.split('#')[0].split('?')[0];
      const full = text + '\n\n افتح التطبيق وحمّله وتواصل معنا:\n' + link;
      const files = [];
      try {
        for (const u of (imgs || []).slice(0, 4)) {
          const r = await fetch(u); const b = await r.blob();
          if (b.type && b.type.indexOf('image/') === 0) files.push(new File([b], 'sohag-' + (files.length + 1) + '.' + b.type.split('/')[1].replace('jpeg', 'jpg'), { type: b.type }));
        }
      } catch (e) {}
      copyTextFallback(full);
      if (files.length && navigator.canShare && navigator.canShare({ files })) {
        try {
          await navigator.share({ files, text: full });
          showToast(via === 'fb' ? 'اختر فيسبوك من القائمة. النص اتنسخ، الصقه في البوست' : 'تمت المشاركة');
          return;
        } catch (e) { if (e && e.name === 'AbortError') return; }
      }
      if (via === 'wa') {
        showToast('تم نسخ الإعلان مع رابط التطبيق');
        window.open('https://wa.me/?text=' + encodeURIComponent(full), '_blank');
      } else {
        showToast('تم نسخ الإعلان مع رابط التطبيق، الصقه في البوست');
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}&quote=${encodeURIComponent(full)}`, '_blank', 'width=650,height=550');
      }
    }
    window.shareAdCore = shareAdCore;
    function sharePropertyToFacebook(propId) {
      const item = properties.find(p => p.id === propId);
      if (!item) return;
      shareAdCore(adShareText(item), (item.images || []).map(normalizeExternalImageUrl).filter(Boolean), 'fb');
    }
    function sharePropertyToWhatsApp(propId) {
      const item = properties.find(p => p.id === propId);
      if (!item) return;
      shareAdCore(adShareText(item), (item.images || []).map(normalizeExternalImageUrl).filter(Boolean), 'wa');
    }

    function shareNewsToFacebook(newsId) {
      const n = newsItems.find(item => item.id === newsId);
      if (!n) return;
      const shareText = ` *${n.title}*\n${n.body}\n\n بوابة سوهاج العقارية — إدارة أ / محمد علي أبوالحمد (01112303616)`;
      copyTextFallback(shareText);
      showToast("تم نسخ الخبر للمشاركة!");
      const shareUrl = window.location.href.startsWith('http') ? window.location.href : 'https://web.facebook.com/Newsohagc';
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`, '_blank', 'width=650,height=550');
    }

    function renderNews() {
      const urgent = newsItems.find(n => n.urgent);
      const banner = document.getElementById('urgentNewsBanner');
      if (banner) {
        if (urgent) {
          document.getElementById('urgentNewsText').textContent = urgent.title;
          banner.classList.remove('hidden');
        } else {
          banner.classList.add('hidden');
        }
      }

      const grid = document.getElementById('newsGrid');
      if (!grid) return;
      /* ٦٨٩: مفيش أخبار لسه = «جاري تحميل الأخبار» بدل أي خبر مزروع */
      if (!newsItems || !newsItems.length) {
        grid.innerHTML = '<div id="newsLoading" class="col-span-full bg-white p-10 rounded-3xl border border-slate-200 text-center text-sm font-black text-slate-500">جاري تحميل الأخبار...</div>';
        /* ٧١٨: لو المزامنة اتأخرت أو فشلت، ما نسيبهاش «جاري تحميل» للأبد — حالة فاضية صريحة بدل خبر مزروع */
        if (!window.__newsEmptyTimer) {
          window.__newsEmptyTimer = setTimeout(function () {
            window.__newsEmptyTimer = 1;
            try {
              if (newsItems && newsItems.length) return;
              var g = document.getElementById('newsGrid');
              if (g) g.innerHTML = '<div id="newsLoading" class="col-span-full bg-white p-10 rounded-3xl border border-slate-200 text-center text-sm font-black text-slate-500">لا توجد أخبار منشورة حاليًا</div>';
            } catch (_) {}
          }, 9000);
        }
        return;
      }
      try { if (window.__newsEmptyTimer && window.__newsEmptyTimer !== 1) { clearTimeout(window.__newsEmptyTimer); } window.__newsEmptyTimer = 1; } catch (_) {}
      grid.innerHTML = newsItems.map(n => {
        const shareMsg = encodeURIComponent(` *${n.title}*\n${n.body}\n\n بوابة سوهاج العقارية — إدارة أ / محمد علي أبوالحمد (01112303616)`);
        return `
          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col justify-between space-y-3">
            <div class="space-y-2">
              <div class="flex items-center justify-between text-[11px] font-bold">
                <span class="bg-blue-50 text-blue-800 px-2.5 py-0.5 rounded-full font-black">${n.tag}</span>
                <span class="text-slate-400">${n.date}</span>
              </div>
              <h4 class="text-sm sm:text-base font-black text-navy-900 leading-snug">${n.title}</h4>
              <p class="text-xs text-slate-600 leading-relaxed whitespace-pre-line">${n.body}</p>
            </div>
            <div class="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-1.5">
                <a href="https://wa.me/?text=${shareMsg}" target="_blank" rel="noopener noreferrer" class="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                  <i class="fa-brands fa-whatsapp"></i> واتساب
                </a>
                <button type="button" onclick="shareNewsToFacebook('${n.id}')" class="bg-blue-600 hover:bg-blue-700 text-white text-xs font-black px-3 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer">
                  <i class="fa-brands fa-facebook"></i> فيسبوك
                </button>
              </div>
              ${isAdminMode ? `<button type="button" onclick="deleteNewsItem('${n.id}')" class="text-red-600 hover:bg-red-50 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer">حذف</button>` : ''}
            </div>
          </div>
        `;
      }).join('');
    }

    function openNewsModal() {
      document.getElementById('newsModal').classList.remove('hidden');
      document.getElementById('newsModal').classList.add('flex');
    }

    function closeNewsModal() {
      document.getElementById('newsModal').classList.add('hidden');
      document.getElementById('newsModal').classList.remove('flex');
    }

    function saveNewsItem(e) {
      e.preventDefault();
      const newTitle = document.getElementById('newsTitle').value.trim();
      const newBody = document.getElementById('newsBody').value.trim();
      newsItems.unshift({
        id: 'news-' + Date.now(),
        tag: document.getElementById('newsTag').value,
        title: newTitle,
        body: newBody,
        date: new Date().toLocaleDateString('ar-EG'),
        urgent: document.getElementById('newsIsUrgent').checked
      });
      safeSaveStorage('abuelhamd_news', newsItems);
      closeNewsModal();
      renderNews();
      refreshLiveNewsTicker();
      showToast("تم نشر الخبر بنجاح");
    }

    function deleteNewsItem(id) {
      newsItems = newsItems.filter(n => n.id !== id);
      safeSaveStorage('abuelhamd_news', newsItems);
      renderNews();
      refreshLiveNewsTicker();
    }

    // 12.5 عارض خريطة مدينة سوهاج الجديدة (داخل التطبيق)
    function toggleAutoCadFullscreen() {
      const container = document.getElementById('autoCadViewerContainer');
      if (!container) return;
      if (!document.fullscreenElement) {
        container.requestFullscreen?.().then(() => setTimeout(() => window.cityMapResize && window.cityMapResize(), 300)).catch(() => {});
      } else {
        document.exitFullscreen?.();
      }
    }
    document.addEventListener('fullscreenchange', () => setTimeout(() => window.cityMapResize && window.cityMapResize(), 300));

    // 13. شرائح الصور ومعرض الصور
    let cardSlideIndices = {};
    let cardTouchStartX = {};
    let activeGalleryImages = [];
    let activeGalleryPropId = null;
    let activeGalleryIndex = 0;

    function getCardSlideIndex(propId) { return cardSlideIndices[propId] || 0; }

    function goToCardSlide(propId, nextIdx) {
      const item = properties.find(p => p.id === propId);
      if (!item) return;
      const _imgs = validImgs(item);
      const total = _imgs.length;
      if (!total) return;
      const idx = ((Number(nextIdx) || 0) % total + total) % total;
      cardSlideIndices[propId] = idx;
      for (let i = 0; i < total; i++) {
        const img = document.querySelector(`[data-card-slide="${propId}-${i}"]`);
        const dot = document.querySelector(`[data-card-dot="${propId}-${i}"]`);
        if (img) {
          /* 1067: صور الكارت ما بتتحملش غير لما تتعرض — الباقي data-src */
          if (i === idx && !img.getAttribute('src') && img.getAttribute('data-src')) { img.setAttribute('src', img.getAttribute('data-src')); }
          img.classList.toggle('opacity-100', i === idx);
          img.classList.toggle('z-10', i === idx);
          img.classList.toggle('opacity-0', i !== idx);
          img.classList.toggle('pointer-events-none', i !== idx);
          img.classList.toggle('z-0', i !== idx);
        }
        if (dot) {
          dot.classList.toggle('bg-gold-400', i === idx);
          dot.classList.toggle('w-3.5', i === idx);
          dot.classList.toggle('bg-white/50', i !== idx);
        }
      }
      const counter = document.querySelector(`[data-card-counter="${propId}"]`);
      if (counter) counter.textContent = `${idx + 1} / ${total}`;
    }

    function stepCardSlide(propId, delta) { goToCardSlide(propId, getCardSlideIndex(propId) + delta); }

    /* ١٢٢٢: تنقّل كارت↔كارت (مش صورة↔صورة). كل كارت فيه سابق/تالي بيوديك لكارت تاني
       بنفس بياناته وسعره، والسحب الأفقي على جسم الكارت بيعمل نفس الحاجة. */
    function cardList() { return [].slice.call(document.querySelectorAll('article[data-pid]')); }
    function updCardPos() {
      var all = cardList();
      all.forEach(function (a, i) {
        var s = a.querySelector('[data-cardpos]');
        if (s) s.textContent = (i + 1) + ' / ' + all.length;
        var p = a.querySelector('[data-cardprev]'), n = a.querySelector('[data-cardnext]');
        if (p) { p.disabled = (i === 0); p.style.opacity = (i === 0) ? '.4' : '1'; }
        if (n) { n.disabled = (i === all.length - 1); n.style.opacity = (i === all.length - 1) ? '.4' : '1'; }
      });
    }
    function navCard(pid, d) {
      var all = cardList(), i = -1;
      for (var k = 0; k < all.length; k++) { if (all[k].getAttribute('data-pid') === String(pid)) { i = k; break; } }
      if (i < 0) return;
      var j = i + d;
      if (j < 0 || j >= all.length) { if (typeof showToast === 'function') showToast(d < 0 ? 'دي أول وحدة في القسم' : 'دي آخر وحدة في القسم'); return; }
      var el = all[j];
      try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { el.scrollIntoView(); }
      el.classList.add('card-nav-hit');
      setTimeout(function () { el.classList.remove('card-nav-hit'); }, 1500);
      updCardPos();
    }
    window.navCard = navCard;
    window.updCardPos = updCardPos;
    document.addEventListener('touchstart', function (e) {
      var a = (e.target && e.target.closest) ? e.target.closest('article[data-pid]') : null;
      if (!a) return;
      if (e.target.closest('[data-slide-prop]')) return;
      var t = e.touches && e.touches[0]; if (!t) return;
      a.__sx = t.clientX; a.__sy = t.clientY;
    }, { passive: true });
    document.addEventListener('touchend', function (e) {
      var a = (e.target && e.target.closest) ? e.target.closest('article[data-pid]') : null;
      if (!a || a.__sx == null) return;
      var t = e.changedTouches && e.changedTouches[0]; if (!t) return;
      var dx = t.clientX - a.__sx, dy = t.clientY - a.__sy; a.__sx = null;
      if (Math.abs(dx) < 60 || Math.abs(dy) > 45) return;
      navCard(a.getAttribute('data-pid'), dx < 0 ? 1 : -1);
    }, { passive: true });

    /* تطبيع عدّاد الكارت: يبدأ من ١، وميتعداش عدد الشرايح المرسومة فعلاً، والكارت بصورة واحدة مالهوش عدّاد ولا أسهم */
    function fixCardCounters() {
      try {
        document.querySelectorAll('[data-card-counter]').forEach(function (c) {
          const pid = c.getAttribute('data-card-counter');
          const slides = document.querySelectorAll('[data-card-slide^="' + pid + '-"]');
          const n = slides.length;
          const host = c.closest('[data-slide-prop]') || c.closest('.hb-card') || c.parentNode;
          if (n <= 1) {
            c.textContent = '1 / 1';
            [].forEach.call(host ? host.querySelectorAll('button[onclick*="stepCardSlide"], [data-card-dot]') : [], function (e) { e.style.display = 'none'; });
            if (c.parentNode) c.parentNode.style.display = 'none';
            return;
          }
          const m = (c.textContent || '').match(/^\s*([0-9]+)\s*\/\s*([0-9]+)\s*$/);
          let cur = m ? parseInt(m[1], 10) : 1;
          if (!(cur >= 1) || cur > n) cur = 1;
          c.textContent = cur + ' / ' + n;
        });
      } catch (e) {}
    }
    window.fixCardCounters = fixCardCounters;

    function handleCardTouchStart(e, propId) {
      if (e.touches && e.touches.length === 1) cardTouchStartX[propId] = e.touches[0].clientX;
    }

    function handleCardTouchEnd(e, propId) {
      if (!e.changedTouches || e.changedTouches.length === 0) return;
      const startX = cardTouchStartX[propId];
      if (typeof startX !== 'number') return;
      const diff = e.changedTouches[0].clientX - startX;
      if (Math.abs(diff) > 35) stepCardSlide(propId, diff < 0 ? 1 : -1);
    }

    function handleGalleryImageError(imgEl) {
      if (!imgEl || !imgEl.getAttribute('src')) return;
      imgEl.classList.add('hidden');
      const errBox = document.getElementById('galleryErrorFallback');
      if (errBox) errBox.classList.remove('hidden');
    }

    function renderGallerySlide() {
      if (!activeGalleryImages.length) return;
      const mainImg = document.getElementById('galleryMainImg');
      const errBox = document.getElementById('galleryErrorFallback');
      const counter = document.getElementById('galleryCounter');
      if (errBox) errBox.classList.add('hidden');
      mainImg.classList.remove('hidden');
      mainImg.src = activeGalleryImages[activeGalleryIndex];
      if (counter) { counter.textContent = `${activeGalleryIndex + 1} / ${activeGalleryImages.length}`; counter.style.display = activeGalleryImages.length > 1 ? '' : 'none'; }
      const _multi = activeGalleryImages.length > 1;
      ['galleryPrev', 'galleryNext', 'galleryArrowPrev', 'galleryArrowNext'].forEach(function (id) { const e = document.getElementById(id); if (e) e.style.display = _multi ? '' : 'none'; });
      [].slice.call(document.querySelectorAll('#imageGalleryModal [onclick*="setGallerySlide"], #imageGalleryModal .gal-arrow, #imageGalleryModal .gal-nav')).forEach(function (e) { e.style.display = _multi ? '' : 'none'; });
      const th = document.getElementById('galleryThumbs'); if (th) th.style.display = _multi ? '' : 'none';

      document.getElementById('galleryThumbs').innerHTML = activeGalleryImages.map((src, idx) => `
        <img src="${src}" referrerpolicy="no-referrer" onclick="setGallerySlide(${idx})"
             class="w-16 h-16 object-cover rounded-xl border-2 cursor-pointer shrink-0 transition ${idx === activeGalleryIndex ? 'border-gold-400 scale-105' : 'border-slate-600 opacity-70 hover:opacity-100'}" />
      `).join('');
    }

    function setGallerySlide(idx) {
      if (!activeGalleryImages.length) return;
      const total = activeGalleryImages.length;
      activeGalleryIndex = ((idx % total) + total) % total;
      renderGallerySlide();
    }

    function stepGallerySlide(delta) { setGallerySlide(activeGalleryIndex + delta); }

    function galImages(p) {
      /* اتحاد images + imgOk بعد إزالة التكرار بالـURL — عدد الشرايح = عدد الصور الفريدة */
      const out = [], seen = {};
      [(p && p.images) || [], (p && p.imgOk) || []].forEach(function (list) {
        list.forEach(function (u) {
          const n = normalizeExternalImageUrl(u);
          if (!n) return;
          if (seen[n]) return;
          seen[n] = 1; out.push(n);
        });
      });
      return out;
    }
    window.galImages = galImages;
    function openImageGallery(propId, startIdx = 0) {
      /* ١٠٣٨ (أمر المالك ٣٠ ديسمبر): كروت الصفحة الرئيسية بتترسم من window.__props، والدالة دي
         كانت بتدوّر في مصفوفة properties الداخلية بس — فلو الإعلان مش فيها بترجع ساكتة والمودال
         بيفضل مخفي (سبب «بدوس على الكارت مفيش حاجة بتفتح»). بنجرّب المصدرين قبل ما نستسلم. */
      let item = pubItem(((typeof properties !== 'undefined' && properties) ? properties : []).find(p => String(p.id) === String(propId)));
      if (!item) {
        try {
          const alt = (window.__props || []).find(p => String(p.id) === String(propId));
          if (alt) item = pubItem(alt);
        } catch (e) { }
      }
      if (!item || !item.images || item.images.length === 0) return;
      activeGalleryPropId = propId;
      activeGalleryImages = galImages(item);
      if (!activeGalleryImages.length) return;
      activeGalleryIndex = Math.max(0, Math.min(startIdx, activeGalleryImages.length - 1));
      document.getElementById('galleryTitle').textContent = item.title;
      renderGallerySlide();
      const modal = document.getElementById('imageGalleryModal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeImageGallery() {
      const modal = document.getElementById('imageGalleryModal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    function exportBackup() {
      const payload = { properties, newsItems, mallsList, exportDate: new Date().toISOString() };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `sohag_new_backup_${new Date().toISOString().slice(0,10)}.json`;
      a.click();
      showToast("تم تنزيل النسخة الاحتياطية بنجاح");
    }

    function downloadAppHtmlFile() {
      const clone = document.documentElement.cloneNode(true);
      const htmlContent = "<!DOCTYPE html>\n" + clone.outerHTML;
      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'index.html';
      a.click();
      showToast("تم تنزيل ملف التطبيق index.html");
    }

    // التشغيل الأولي عند تحميل الصفحة
    window.addEventListener('DOMContentLoaded', () => {
      initDarkMode();
      applyViewModeUI();
      updateMobileNotifyUI();
      updateStats();
      renderNews();
      refreshLiveNewsTicker();
      switchTab('latest');
      initCloudSync();
    });
  