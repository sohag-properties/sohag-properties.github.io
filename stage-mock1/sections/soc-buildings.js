/* =====================================================================
   sections/soc-buildings.js — قسم وحدات الإسكان والعمارات (ستيدجنج فقط)
   مالك الملف: مطوّر قسم وحدات الإسكان والعمارات.
   الحدود: مفيش أي تعديل على index.html / premium.js / desc-geom.json
   أو أي ملف قسم تاني. الملف ده بيقرأ الداتا اللي موجودة ويزوّد طبقة عرض.

   القاعدة اللي بنشتغل بيها (المالك):
   - أي مساحة أو رقم من الكاد بس. مفيش تخمين ومفيش «غير محدد».
   - العمارة اللي ملهاش مضلع في الكاد بتتكتب صريح: «مفيش مضلع في الكاد»
     بدل «غير محدد»، ومش بنخترع لها رقم.
   - كل عمارة تعرض مساحتها من مضلعها + مساحة الوحدة لو مسجّلة عند المالك.

   المصادر:
   - مضلعات العمارات: cl_all (عن طريق window.SPMapGet اللي premium.js بيستخدمه)
   - مساحات الوحدات: قواعد المالك المسجّلة (٩٠ م² للشرطة/القاهرة/عثمان/138/50/41،
     ٧٥ م² لبندق مجاورة ٣٦، ٦٥ م² لعماير البندق)
   - أعداد الأرقام: window.pmBldg (حمولة prem_zones_light_stage)

   ⚠ مجاورة 36 في cl_all مضلعاتها مضلعات مجاورة 28 (مسجّل في premium.js نفسه)،
     فمش بنحسب منها مساحات خالص.
   ===================================================================== */
(function () {
  'use strict';

  var BUILD = 'soc-buildings-1';
  /* قاعدة وصف الواجهات (المالك، ٩ ديسمبر ٧:١٢ص): أي نص وصف بطلع أو بفحصه
     لازم يعدّي descCheck تحت — واجهة واحدة بتحدد نوعها (شارع/ممر)،
     وواجهتين لازم «دبل فيس» + الاتجاهين + نوع كل واحدة، وممر معاهم =
     «دبل فيس وناصية ممر». «واجبتان» لوحدها ممنوعة. */

  /* كل مناطق قسمي: الاسم في الداتا → إعداداته */
  var AREAS = {
    'عمارات الشرطة': { label: 'عمارات الشرطة', zones: ['عمارات الشرطة'], unit: 90 },
    'منطقة 138 عمارة': { label: '138 عمارة', zones: ['منطقة 138 عمارة'], unit: 90 },
    'منطقة الـ 50 عمارة': { label: 'الـ50 عمارة', zones: ['منطقة الـ 50 عمارة'], unit: 90 },
    'منطقة 41 عمارة': { label: '41 عمارة', zones: ['منطقة 41 عمارة'], unit: 90 },
    'عماير الحي الأول': { label: 'عماير الحي الأول', zones: ['عمارات عثمان - الحي الأول', 'عمارات القاهرة إسكان اجتماعي - الحي الأول', 'عماير عثمان (إسكان اجتماعي)'], unit: 90 },
    'عمارات الإسكان القومي - الحي الأول': { label: 'عماير القومي', zones: [], unit: 90 },
    'استكمال عمارات البنا اسكان اجتماعي ٩٠ متر': { label: 'استكمال البنا', zones: [], unit: 90 },
    'عماير الشريف': { label: 'الشريف', zones: [], unit: 90 },
    'عماير البندق': { label: 'البندق', zones: [], unit: 65 },
    'إسكان اجتماعي مجاورة 36': { label: 'إسكان اجتماعي مجاورة 36', zones: [], unit: 90 },
    'عمارات البندق مجاورة 36': { label: 'عمارات البندق مجاورة 36', zones: [], unit: 75 },
    'مجاورة 36': { label: 'مجاورة 36', zones: [], unit: null, skip: 'مضلعات مجاورة ٣٦ في الكاد هي مضلعات مجاورة ٢٨ — مش بنحسب منها' },
    /* 795: قرار المالك (٣ ديسمبر) — «إسكان عمارات» تتعرض جوه كارت «منازل وبيوت».
       ضفتها هنا عشان سطر الكارت (ومقارنة المساحة و«مضلع مدموج») يشتغل عليها زي باقي المناطق. */
    'إسكان عمارات': { label: 'إسكان عمارات', zones: ['إسكان عمارات'], unit: null }
  };

  /* نتائج أوديت ١٥ ديسمبر ٢٠٢٦ على تصدير الداتابيز (٧٨٣ عمارة) مقابل مضلعات cl_all.
     أرقام محسوبة مش تقديرية: بتتعرض على الكارت كمصدرها، ومفيش رقم مخترع. */
  var AUDIT = {
    'عمارات الشرطة': 'أوديت ١٥ ديسمبر: ١٦ عمارة، ١٦ ليها مضلع، كل الإحداثيات مطابقة',
    'منطقة 138 عمارة': 'أوديت ١٥ ديسمبر: ١٣٨ عمارة، ١٣٧ ليها مضلع، ناقص رقم ١١١',
    'منطقة الـ 50 عمارة': 'أوديت ١٥ ديسمبر: ٥٠ عمارة، ٤٨ ليها مضلع، ناقص ٥٠ و٦٥',
    'منطقة 41 عمارة': 'أوديت ١٥ ديسمبر: ٤١ عمارة، ٤٠ ليها مضلع، ناقص رقم ٢٤',
    'عماير الحي الأول': 'أوديت ١٥ ديسمبر: ١٥٨ عمارة (القاهرة ٢١ + عثمان ١٣٧)، عثمان ١٣٧ ليها مضلع، القاهرة بلا مضلع في الكاد',
    'عمارات الإسكان القومي - الحي الأول': 'مفيش صف في الداتا ولا مضلع في الكاد',
    'استكمال عمارات البنا اسكان اجتماعي ٩٠ متر': 'مفيش صف في الداتا ولا مضلع في الكاد',
    'عماير الشريف': 'أوديت ١٥ ديسمبر: ٢٠ عمارة، ولا واحدة ليها مضلع في الكاد',
    'عماير البندق': 'أوديت ١٥ ديسمبر: ٣ عمارات، ولا واحدة ليها مضلع في الكاد',
    'إسكان اجتماعي مجاورة 36': 'المالك: ٩١ عمارة — مفيش مضلع في الكاد لمجاورة ٣٦ (مضلعاتها مضلعات ٢٨)',
    'عمارات البندق مجاورة 36': 'أوديت ١٥ ديسمبر: ١٢ عمارة، ولا واحدة ليها مضلع في الكاد',
    'مجاورة 36': 'مضلعات مجاورة ٣٦ في الكاد هي مضلعات مجاورة ٢٨ — مش بنحسب منها'
  };

  /* أسماء بديلة بتيجي من PM_VIEW_LABEL أو من العناوين المختصرة */
  var ALIAS = {};
  Object.keys(AREAS).forEach(function (k) { ALIAS[AREAS[k].label] = k; });

  /* الكاد → إحداثيات (نفس تحويل premium.js v382 مع تصحيح الإزاحة) */
  function spC(lat, lon) {
    var K0 = 111320, cc = Math.cos(lat * Math.PI / 180);
    return [-2.37 / K0, 8.25 / (K0 * cc)];
  }
  function cadToGeo(X, Y) {
    var lo = CADK.A * X + CADK.B * Y + CADK.C, la = CADK.D * X + CADK.E * Y + CADK.F;
    var s = spC(la, lo);
    return [la + s[0], lo + s[1]];
  }
  function centroid(poly) {
    var x = 0, y = 0, n = (poly || []).length - 1;
    if (n < 1) return null;
    for (var i = 0; i < n; i++) { x += poly[i][0]; y += poly[i][1]; }
    return [x / n, y / n];
  }

  function areaOfPoly(poly) {
    if (!poly || poly.length < 4) return 0;
    var s = 0, n = poly.length, i, a, b;
    for (i = 0; i < n - 1; i++) {
      a = poly[i]; b = poly[i + 1];
      if (!a || !b) continue;
      s += (+a[0]) * (+b[1]) - (+b[0]) * (+a[1]);
    }
    return Math.abs(s) / 2;
  }

  function median(a) {
    if (!a.length) return 0;
    var b = a.slice().sort(function (x, y) { return x - y; });
    var m = Math.floor(b.length / 2);
    return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2;
  }

  var CAD = null;          /* cl_all خام */
  var IDX = {};            /* اسم الداتا → { nums: {num: area}, stats: {...} } */
  var ready = null;

  function buildIndex(raw) {
    var out = {};
    Object.keys(AREAS).forEach(function (name) {
      var cfg = AREAS[name];
      var rec = { nums: {}, geo: {}, stats: null, polys: 0, note: cfg.skip || null };
      var zones = cfg.zones || (cfg.cad ? [cfg.cad] : []);
      var areas = [];
      zones.forEach(function (zn) {
        var arr = (raw && raw[zn]) || [];
        arr.forEach(function (e) {
          var num = String(e && e[0] != null ? e[0] : '').trim();
          var a = areaOfPoly(e && e[1]);
          if (!num) return;
          rec.polys++;
          if (a > 20 && a < 5000) {
            rec.nums[num] = Math.round(a);
            areas.push(a);
            var c0 = centroid(e[1]);
            if (c0) { var g0 = cadToGeo(c0[0], c0[1]); rec.geo[num] = [+g0[0].toFixed(6), +g0[1].toFixed(6)]; }
          }
        });
      });
      if (areas.length) {
        rec.stats = {
          polygons: areas.length,
          median: Math.round(median(areas)),
          min: Math.round(Math.min.apply(null, areas)),
          max: Math.round(Math.max.apply(null, areas)),
          total: Math.round(areas.reduce(function (s, x) { return s + x; }, 0))
        };
      }
      if (!rec.stats && !cfg.skip && (cfg.zones || []).length) {
        var m = null;
        try { m = matchByPoints(cfg.zones[0]); } catch (e) { m = null; }
        if (m) { rec.nums = m.nums; rec.geo = m.geo || {}; rec.stats = m.stats; rec.matched = m.matched; rec.polys = m.matched || 0; rec.pts = m.total; rec.owners = m.owners; }
      }
      out[name] = rec;
    });
    return out;
  }

  /* ---- مطابقة بالنقطة (point-in-polygon) ----
     قرار المدير ٩ ديسمبر: لو المنطقة ملهاش مضلع باسمها، بندوّر على أي مضلع في
     الكاد جواه نقطة العمارة — بغض النظر عن اسم المنطقة اللي المضلع مسجل تحتها.
     النقاط بتيجي من window.pmBldgPts (حمولة prem_bldg_pts_stage). */
  var ALLPOLY = null;
  function allPolygons() {
    if (ALLPOLY) return ALLPOLY;
    ALLPOLY = [];
    if (!CAD) return ALLPOLY;
    Object.keys(CAD).forEach(function (an) {
      (CAD[an] || []).forEach(function (e) {
        var p = e && e[1];
        if (!p || p.length < 4) return;
        var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, i;
        for (i = 0; i < p.length; i++) {
          if (p[i][0] < x0) x0 = p[i][0];
          if (p[i][0] > x1) x1 = p[i][0];
          if (p[i][1] < y0) y0 = p[i][1];
          if (p[i][1] > y1) y1 = p[i][1];
        }
        ALLPOLY.push({ a: an, n: String(e[0]), p: p, x0: x0, x1: x1, y0: y0, y1: y1 });
      });
    });
    return ALLPOLY;
  }
  function inPoly(x, y, p) {
    var c = false, i, x1, y1, x2, y2;
    for (i = 0; i < p.length - 1; i++) {
      x1 = p[i][0]; y1 = p[i][1]; x2 = p[i + 1][0]; y2 = p[i + 1][1];
      if (((y1 > y) !== (y2 > y)) && (x < (x2 - x1) * (y - y1) / (y2 - y1) + x1)) c = !c;
    }
    return c;
  }
  /* تحويل الإحداثيات: نقاط prem_bldg_pts_stage بتيجي lat/lon (درجات)،
     ومضلعات cl_all في مساحة الكاد (آلاف). بنستخدم دالة premium.js لو ظاهرة،
     وإلا نفس التحويل العكسي بنفس ثوابت premium.js v382 (تُحدَّث لو اتغيرت). */
  var CADK = {
    A: 1.002321523391541e-05, B: 5.268545457499593e-08, C: 31.585974730202853,
    D: -4.738336019496432e-08, E: 9.025128577432734e-06, F: 26.309973641631284
  };
  CADK.DET = CADK.A * CADK.E - CADK.B * CADK.D;
  function toCad(lo, la) {
    if (Math.abs(la) > 1000 || Math.abs(lo) > 1000) return [lo, la]; /* أصلاً كاد */
    try {
      if (typeof window.geo2cadX === 'function' && typeof window.geo2cadY === 'function') {
        return [window.geo2cadX(lo, la), window.geo2cadY(lo, la)];
      }
    } catch (e) { }
    return [
      ((lo - CADK.C) * CADK.E - CADK.B * (la - CADK.F)) / CADK.DET,
      (CADK.A * (la - CADK.F) - (lo - CADK.C) * CADK.D) / CADK.DET
    ];
  }

  function matchByPoints(name) {
    var pts = (window.pmBldgPts && window.pmBldgPts[name]) || null;
    if (!pts || !pts.length) return null;
    var polys = allPolygons(), nums = {}, geo = {}, areas = [], owners = {}, matched = 0;
    pts.forEach(function (q) {
      var num = String(q && q[0] != null ? q[0] : '').trim();
      var la = +(q && q[1]), lo = +(q && q[2]);
      if (!num || !isFinite(la) || !isFinite(lo)) return;
      var xy = toCad(lo, la), x = xy[0], y = xy[1];
      var hit = null;
      for (var i = 0; i < polys.length; i++) {
        var P = polys[i];
        if (x < P.x0 || x > P.x1 || y < P.y0 || y > P.y1) continue;
        if (inPoly(x, y, P.p)) { hit = P; break; }
      }
      if (!hit) return;
      matched++;
      owners[hit.a] = (owners[hit.a] || 0) + 1;
      var a = areaOfPoly(hit.p);
      if (a > 20 && a < 5000) {
        nums[num] = Math.round(a);
        areas.push(a);
        var c1 = centroid(hit.p);
        if (c1) { var g1 = cadToGeo(c1[0], c1[1]); geo[num] = [+g1[0].toFixed(6), +g1[1].toFixed(6)]; }
      }
    });
    if (!matched) return null;
    return {
      nums: nums,
      geo: geo,
      stats: areas.length ? {
        polygons: areas.length,
        median: Math.round(median(areas)),
        min: Math.round(Math.min.apply(null, areas)),
        max: Math.round(Math.max.apply(null, areas)),
        total: Math.round(areas.reduce(function (s2, x2) { return s2 + x2; }, 0))
      } : null,
      matched: matched, total: pts.length, owners: owners
    };
  }

  function loadCad() {
    if (ready) return ready;
    ready = new Promise(function (resolve) {
      if (!window.SPMapGet) { resolve(null); return; }
      window.SPMapGet('cl_all.json').then(function (d) {
        CAD = d || null;
        IDX = buildIndex(CAD);
        resolve(IDX);
      }).catch(function () { resolve(null); });
    });
    return ready;
  }

  /* v400: مساحات عندنا من كاد المالك نفسه — المنطقة اللي عندها رقم هنا مينفعش يطلع
     عليها «المساحة مش مسجّلة في رسم الأوتوكاد». مفيش رقم غير اللي المالك بعته. */
  var OWNER_AREA = { 'إسكان الشباب': 19847.386 };

  /* سطر الكارت: عدد + متوسط مساحة المبنى من الكاد + مساحة الوحدة لو مسجّلة */
  function hasPolyCount(rec) { return (rec && (rec.polys || rec.matched)) || 0; }

  /* وسيط المساحة المخزّنة من حمولة النقاط لو فيها مساحة (الحقل الرابع) */
  function storedMedian(name) {
    var pts = (window.pmBldgPts && window.pmBldgPts[name]) || null;
    if (!pts || !pts.length) return null;
    var a = [];
    for (var i = 0; i < pts.length; i++) {
      var v = pts[i] && pts[i][3];
      if (typeof v === 'number' && v > 20 && v < 5000) a.push(v);
    }
    return a.length ? median(a) : null;
  }

  /* 795 (طلب المدير ٦:٢٤ص): مساحة المبنى تتقاس من رسمه نفسه — مش مقارنة وسيط بوسيط.
     كل مبنى: مساحته المخزنة (الحقل الرابع من prem_bldg_pts) مقابل مساحة مضلعه
     المحسوبة من إحداثيات cl_all (shoelace على مساحة الكاد). فرق > ٢٪ = «محتاج تأكيد»،
     ومبنى من غير مساحة مخزنة = «ناقص بيانات» (متخلطش مع الأولى). */
  function areaAudit(name) {
    var pts = (window.pmBldgPts && window.pmBldgPts[name]) || [];
    var rec = IDX[name];
    if (!pts.length || !rec) return null;
    var withStored = 0, noStored = 0, bad = 0, noPoly = 0, worst = null;
    for (var i = 0; i < pts.length; i++) {
      var q = pts[i] || [];
      var num = String(q[0] != null ? q[0] : '').trim();
      var st = +q[3];
      if (!(typeof q[3] === 'number' && q[3] > 20 && q[3] < 5000) && !(isFinite(st) && st > 20 && st < 5000)) { noStored++; continue; }
      withStored++;
      var ca = (rec.nums || {})[num];
      if (!ca) { noPoly++; continue; }
      var pct = Math.abs(ca - st) / st * 100;
      if (pct > 2) { bad++; if (!worst || pct > worst.pct) worst = { num: num, pct: pct, stored: st, cad: ca }; }
    }
    return { total: pts.length, withStored: withStored, noStored: noStored, bad: bad, noPoly: noPoly, worst: worst };
  }

  function cardLine(name) {
    var cfg = AREAS[name], rec = IDX[name];
    if (!cfg || !rec) return '';
    var count = (window.pmBldg && window.pmBldg[name]) || 0;
    var bits = [];
    if (count) bits.push(count.toLocaleString('ar-EG') + ' عمارة');
    if (rec.stats) bits.push('متوسط مساحة المبنى من الكاد ' + rec.stats.median.toLocaleString('ar-EG') + ' م²');
    if (hasPolyCount(rec)) bits.push(hasPolyCount(rec).toLocaleString('ar-EG') + ' عمارة ليها مضلع في الكاد');
    if (cfg.unit) bits.push('الوحدة ' + cfg.unit.toLocaleString('ar-EG') + ' م²');
    /* البادج تظهر بس لما مفيش مضلع ومفيش مساحة معروضة — مش لمجرد غياب stats */
    var hasPoly = (rec.polys || 0) > 0 || (rec.matched || 0) > 0;
    var hasArea = Object.keys(rec.nums || {}).length > 0;
    if (!rec.stats && !hasPoly && !hasArea && !cfg.skip) {
      if (OWNER_AREA[name]) bits.push('المساحة من كاد المالك ' + OWNER_AREA[name].toLocaleString('ar-EG') + ' م²');
      else bits.push('المساحة مش مسجّلة في رسم الأوتوكاد');
    }
    if (cfg.skip) bits.push(cfg.skip);
    /* مقارنة مساحة الكاد بالمساحة المخزّنة لو الاتنين موجودين.
       القاعدة: بنعرض مساحة الكاد دايمًا، ولو الفرق >٢٪ بنكتب «محتاج تأكيد»
       بدل ما نختار إحنا أي رقم. */
    var aud = areaAudit(name);
    if (aud && aud.bad) {
      var _w = aud.worst ? (' — أكبر فرق رقم ' + aud.worst.num + ' (' + aud.worst.pct.toFixed(1) + '٪: مخزنة ' +
        Math.round(aud.worst.stored).toLocaleString('ar-EG') + ' م² مقابل ' + Math.round(aud.worst.cad).toLocaleString('ar-EG') + ' م² من الرسم)') : '';
      bits.push(aud.bad.toLocaleString('ar-EG') + ' من ' + aud.withStored.toLocaleString('ar-EG') + ' عمارة مساحتها المخزنة بتفرق عن رسمها بأكتر من ٢٪ — محتاج تأكيد' + _w);
    }
    if (aud && aud.noStored) {
      bits.push(aud.noStored.toLocaleString('ar-EG') + ' عمارة من غير مساحة مخزنة — ناقص بيانات');
    }
    /* مضلع مدموج: أي مضلع أكبر من ٣ أضعاف الوسيط مش مبنى واحد */
    if (rec.stats && rec.stats.max > rec.stats.median * 3) bits.push('في مضلع مدموج في الكاد — محتاج تأكيد');
    /* عدّاد ناقص هندسة: المسجّل عند المالك ناقص اللي ليه مضلع */
    var reg = 0;
    (cfg.zones || []).forEach(function (zn) { reg += (window.pmBldg && window.pmBldg[zn]) || 0; });
    if (!reg) reg = (window.pmBldg && window.pmBldg[name]) || 0;
    var hp = hasPolyCount(rec);
    if (reg && hp && reg > hp) bits.push('ناقص هندسة ' + (reg - hp).toLocaleString('ar-EG'));
    if (AUDIT[name]) bits.push(AUDIT[name]);
    return bits.join(' · ');
  }

  /* نصوص «غير محدد» اللي لازم تتشال من كروت قسمي */
  var BAD = /^\s*(غير محدد|غير مسجل|غير مسجّل|مش مسجل|مش مسجّل|—|-)\s*$/;

  /* كروت قسمي بس — أي نص بره الكروت دي مش بتاعي ومش بلمسه */
  var CARD_SEL = '.pmZCard,.pmCat,.pmSocArea,.pmSocOpen,.pmLandClassView,.pmZBody';
  /* v400: مطابقة الاسم كانت بترجع أول مفتاح في الترتيب، فكارت «عمارات البندق مجاورة 36»
     كان بياخد ليبل «البندق» بتاع «عماير البندق» (٣ عمارات ووحدة ٦٥) بدل بياناته (١٢ عمارة ووحدة ٧٥).
     دلوقتي بنختار أطول نص مطابق. */
  function matchArea(t) {
    if (!t) return null;
    var best = null, bestLen = 0, keys = Object.keys(AREAS);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i], lb = AREAS[k].label || '';
      if (t.indexOf(k) > -1 && k.length > bestLen) { best = k; bestLen = k.length; }
      if (lb && t.indexOf(lb) > -1 && lb.length > bestLen) { best = k; bestLen = lb.length; }
    }
    return best;
  }
  function areaOfCard(container) {
    if (!container) return null;
    return matchArea(container.textContent || '');
  }

  function nearestArea(el) {
    var node = el, hops = 0;
    while (node && hops < 12) {
      var m2 = matchArea(node.textContent || '');
      if (m2) return m2;
      node = node.parentElement; hops++;
    }
    return null;
  }

  function numberNear(el) {
    var node = el, hops = 0;
    while (node && hops < 6) {
      var m = /(?:عمارة|عمارات|رقم|مبنى)\s*([0-9]{1,3})/.exec(node.textContent || '');
      if (m) return m[1];
      node = node.parentElement; hops++;
    }
    return null;
  }

  /* (١) كروت المناطق: نضيف سطر مساحة لكل كارت من كروت قسمي */
  function decorateCards() {
    var cards = document.querySelectorAll('.pmZCard, .pmCat');
    var mine = [];
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      if (c.getAttribute('data-socb') === BUILD) {
        /* السطر اتكتب قبل ما النقاط توصل؟ نحدّثه بدل ما نسيبه ناقص */
        var nm0 = matchArea(c.textContent || '');
        var ex0 = c.querySelector('[data-socb-line]');
        if (nm0 && ex0) { var ln0 = cardLine(nm0); if (ln0 && ex0.textContent !== ln0) ex0.textContent = ln0; }
        continue;
      }
      var txt = c.textContent || '';
      var name = matchArea(txt);
      if (!name) continue;
      var line = cardLine(name);
      if (!line) continue;
      var body = c.querySelector('.pmZBody') || c;
      var d = document.createElement('div');
      d.setAttribute('data-socb-line', '1');
      d.style.cssText = 'font-size:10.5px;color:#93a7c2;margin-top:3px;line-height:1.5';
      d.textContent = line;
      body.appendChild(d);
      c.setAttribute('data-socb', BUILD);
      mine.push(c);
    }
    /* 797: سطر «قيد الإضافة: ...» تحت الكروت اتشال — البادج على كل كارت بقى كفاية
       وكان بيطلع تاني في شاشات تانية (منازل وبيوت). */
  }

  /* هل الكارت اللي جواه النص ده بيوري مساحة أصلاً؟ */
  function rowHasArea(el, skipNode) {
    var node = el, hops = 0;
    while (node && hops < 3) {
      var kids = node.childNodes || [];
      for (var i = 0; i < kids.length; i++) {
        var k = kids[i];
        if (k === skipNode || (k.contains && skipNode && k.contains(skipNode))) continue;
        var t2 = k.textContent || '';
        if (/[\d\u0660-\u0669]+([.,][\d\u0660-\u0669]+)?\s*م\u00B2/.test(t2)) return true;
      }
      node = node.parentElement; hops++;
    }
    return false;
  }

  /* الكروت اللي مالهاش صف في الداتا: تتكتب «قيد الإضافة» جوه حاوية كروت قسمي
     بس لو الحاوية موجودة أصلاً وفيها كارت من كروتي — مش بنبني شاشة جديدة. */
  function notePending(cards) {
    if (!cards || !cards.length) return;
    if (document.querySelector('[data-socb-pending]')) return;
    var pend = (window.SOCB && window.SOCB.pending) ? window.SOCB.pending() : [];
    if (!pend.length) return;
    var host = cards[0].parentElement;
    if (!host) return;
    var d = document.createElement('div');
    d.setAttribute('data-socb-pending', '1');
    d.style.cssText = 'font-size:11px;color:#93a7c2;padding:6px 10px;line-height:1.6';
    d.textContent = 'قيد الإضافة: ' + pend.map(function (n) { return AREAS[n] ? AREAS[n].label : n; }).join(' · ');
    host.appendChild(d);
  }

  /* (٢) أي «غير محدد» جوه منطقة من منطقتي: نستبدلها بالمساحة من الكاد،
         أو بنص صريح لو مفيش مضلع — ممنوع نخترع رقم */
  function fixUndefined() {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var hits = [], n;
    while ((n = walker.nextNode())) {
      if (BAD.test(n.nodeValue || '')) hits.push(n);
    }
    hits.forEach(function (t) {
      var el = t.parentElement;
      if (!el || el.closest('[data-socb-fixed]')) return;
      /* الحصر الصارم: لازم النص يكون جوه كارت من كروت قسمي، والكارت نفسه
         يكون بيذكر اسم منطقة من مناطق العمارات. قبل كده كان بيدوّر في
         الأسلاف لحد ١٢ مستوى، فكان ممكن يلزق البادج في بوب-أب قطعة أرض
         لمجرد إن اسم منطقة عمارات موجود في حاوية أعلى. */
      var card = el.closest ? el.closest(CARD_SEL) : null;
      var name = card ? areaOfCard(card) : null;
      if (!name) return;
      var rec = IDX[name] || { nums: {} };
      var num = numberNear(el);
      var val = num ? rec.nums[num] : null;
      var txt;
      if (val) txt = val.toLocaleString('ar-EG') + ' م² (من الكاد)';
      else if (AREAS[name].skip) txt = 'مش محسوبة — ' + AREAS[name].skip;
      else if (rowHasArea(el, t)) txt = '—'; /* الكارت بيوري مساحة أصلاً: ممنوع بادج يناقضها */
      else if (OWNER_AREA[name]) txt = 'المساحة من كاد المالك ' + OWNER_AREA[name].toLocaleString('ar-EG') + ' م²';
      else txt = 'المساحة مش مسجّلة في رسم الأوتوكاد';
      t.nodeValue = String(t.nodeValue).replace(BAD, txt);
      try { el.setAttribute('data-socb-fixed', '1'); } catch (e) { }
    });
  }

  /* 791: نقاط العمارات لازم تتحمّل قبل رسم الكروت — قبل كده كانت بتتحمّل من شاشة
     تانية بس، فـ storedMedian كانت دايمًا null و«محتاج تأكيد» عمره ما ظهر. */
  /* 795: الفهرس (IDX) بيتبني قبل ما النقاط توصل، فالمناطق اللي مالهاش مضلع باسمها
     في الكاد كانت بتفضل من غير nums. بعد وصول النقاط بنعيد المطابقة بالنقطة. */
  function rebuildFromPoints() {
    Object.keys(AREAS).forEach(function (name) {
      var rec = IDX[name], cfg = AREAS[name];
      if (!rec || rec.stats || !cfg.zones || !cfg.zones.length) return;
      try {
        var m = matchByPoints(cfg.zones[0]);
        if (m) {
          rec.nums = m.nums; rec.geo = m.geo || {}; rec.stats = m.stats;
          rec.matched = m.matched; rec.polys = m.matched || 0; rec.owners = m.owners;
        }
      } catch (e) { }
    });
  }

  var ptsInFlight = null, ptsDone = false;
  function loadPts() {
    /* 794: القسم بيبدأ قبل الدخول، والنداء الأول بيروح بتوكن فاضي فبيرجع فاضي —
       وكانت ptsAsked بتقفل الباب للأبد. دلوقتي بنعيد المحاولة، والنجاح بس هو اللي يقفل. */
    if (ptsDone || !window.pmBldgPtsLoad) return Promise.resolve(window.pmBldgPts || {});
    if (ptsInFlight) return ptsInFlight;
    var names = [];
    Object.keys(AREAS).forEach(function (k) {
      names.push(k);
      (AREAS[k].zones || []).forEach(function (z) { if (names.indexOf(z) < 0) names.push(z); });
    });
    var p;
    try { p = window.pmBldgPtsLoad(names); } catch (e) { return Promise.resolve(window.pmBldgPts || {}); }
    ptsInFlight = Promise.resolve(p).then(function (M) {
      ptsInFlight = null;
      var n = Object.keys((M && M !== window.pmBldgPts ? M : window.pmBldgPts) || {}).length;
      if (n) {
        ptsDone = true;
        try { rebuildFromPoints(); } catch (e) {}
        try { decorateCards(); } catch (e) {}
        try { badgePending(); } catch (e) {}
      }
      return M;
    }).catch(function () { ptsInFlight = null; return window.pmBldgPts || {}; });
    return ptsInFlight;
  }

  /* 791: بادج «قيد الإضافة» جوه كارت المنطقة نفسها (مش سطر تحت الكروت بس) */
  var PEND_LABEL = {
    'عمارات الإسكان القومي - الحي الأول': ['عماير القومي', 'عمارات الإسكان القومي', 'الإسكان القومي'],
    'استكمال عمارات البنا اسكان اجتماعي ٩٠ متر': ['استكمال البنا', 'استكمال عمارات البنا'],
    'إسكان الشباب': ['إسكان الشباب']
  };
  function badgePending() {
    var all = [].slice.call(document.querySelectorAll('.pmZCard,.pmSocArea,.pmZBody'));
    /* 793: المحددات دي متداخلة (الكارت جواه .pmZBody جواه .pmSocArea)، فكل كارت
       كان بياخد ٣ بادجات. بنسيب العنصر الخارجي بس. */
    var cards = all.filter(function (c) {
      return !all.some(function (o) { return o !== c && o.contains(c); });
    });
    if (!cards.length) return;
    cards.forEach(function (card) {
      if (card.querySelector('[data-socb-badge]')) return;
      var t = card.textContent || '';
      Object.keys(PEND_LABEL).forEach(function (key) {
        if (card.querySelector('[data-socb-badge]')) return;
        var hit = PEND_LABEL[key].some(function (lb) { return t.indexOf(lb) > -1; });
        if (!hit) return;
        var b = document.createElement('span');
        b.setAttribute('data-socb-badge', '1');
        b.textContent = 'قيد الإضافة';
        b.style.cssText = 'display:inline-block;margin:6px 4px 0;padding:3px 8px;border-radius:999px;' +
          'background:#3a2a12;border:1px solid #c9a24a88;color:#f0cd6d;font-size:11px;font-weight:900;line-height:1.4';
        card.appendChild(b);
      });
    });
  }

  var scheduled = false;
  function run() {
    if (scheduled) return;
    loadPts();
    try { badgePending(); } catch (e) {}
    scheduled = true;
    setTimeout(function () {
      scheduled = false;
      try { decorateCards(); } catch (e) { }
      try { fixUndefined(); } catch (e) { }
    }, 120);
  }

  function start() {
    if (window.__SOCB_ON) return;
    window.__SOCB_ON = 1;
    loadCad().then(function () {
      try { run(); } catch (e) { }
    });
    try {
      new MutationObserver(run).observe(document.body, { childList: true, subtree: true });
    } catch (e) { }
    /* تفعيل تلقائي بدون أي تعديل في index:
       - الكروت بتترسم بعد التحميل بفترات مختلفة (premium.js بيرسم بالطلب)،
         فبنعيد المحاولة أول ٣٠ ثانية، وبعدها كل ٥ ثواني كل ما القسم يبان.
       - أي تنقل بين الأقسام أو تغيير hash بيعيد التشغيل. */
    var tries = 0;
    var boot = setInterval(function () {
      tries++;
      run();
      if (tries > 20) {
        clearInterval(boot);
        setInterval(function () {
          if (document.querySelector('.pmZCard, .pmCat, .pmLandClassView, .pmSocArea')) run();
        }, 5000);
      }
    }, 1500);
    window.addEventListener('hashchange', run);
    document.addEventListener('click', function () { setTimeout(run, 400); }, true);
  }

  /* ---- فحص نص الوصف حسب قاعدة المالك (٩ ديسمبر ٧:١٢ص) ----
     • واجهة واحدة مفتوحة = «واجهة على شارع» أو «واجهة على ممر».
     • واجهتين = «دبل فيس» + الاتجاهين + نوع كل واجهة.
     • لو واحدة منهم ممر = «دبل فيس وناصية ممر».
     • ممنوع «واجبتان» لوحدها من غير نوع محدّد.
     الدالة بتفحص ومش بتعدّل نص حد؛ أي نص أنا بطلعه لازم يعدّي منها. */
  var DIRS = ['بحري', 'قبلي', 'شرقي', 'غربي', 'بحرى', 'قبلى'];
  var KINDS = ['شارع', 'ممر', 'مساحة مفتوحة', 'ناصية', 'حديقة', 'حوش'];
  function descCheck(txt) {
    var t = String(txt || '').replace(/[إأآ]/g, 'ا').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim();
    var why = [];
    if (!t) return { ok: false, why: ['نص فاضي'] };
    var dual = /واجبتان|واجهتين|واجهتان|دبل فيس|دوبل فيس/.test(t);
    var kindCount = 0;
    KINDS.forEach(function (k) { if (t.indexOf(k) > -1) kindCount++; });
    var dirCount = 0;
    DIRS.forEach(function (d) { if (t.indexOf(d) > -1) dirCount++; });
    if (dual) {
      if (!/دبل فيس|دوبل فيس/.test(t)) why.push('واجهتين من غير لفظ «دبل فيس»');
      if (dirCount < 2) why.push('مفيش اتجاهين مذكورين');
      if (kindCount < 2) why.push('نوع كل واجهة مش مذكور');
      if (t.indexOf('ممر') > -1 && !/ناصية ممر/.test(t)) why.push('فيها ممر ولازم «دبل فيس وناصية ممر»');
    } else if (/واجهة|واجهه/.test(t)) {
      if (!/علي شارع|علي ممر/.test(t)) why.push('واجهة واحدة لازم تحدد: على شارع أو على ممر');
    }
    if (/واجبتان|واجهتان/.test(t) && !/دبل فيس|دوبل فيس/.test(t)) why.push('ممنوع «واجبتان» لوحدها');
    return { ok: why.length === 0, why: why };
  }

  /* واجهة للاستخدام من أي شاشة أو من الديف الأساسي */
  window.SOCB = {
    build: BUILD,
    areas: AREAS,
    ready: loadCad,
    areaOf: function (name, num) {
      var rec = IDX[name] || IDX[ALIAS[name]];
      return rec && rec.nums ? (rec.nums[String(num)] || null) : null;
    },
    stats: function (name) {
      var rec = IDX[name] || IDX[ALIAS[name]];
      return rec ? rec.stats : null;
    },
    cardLine: function (name) { return cardLine(ALIAS[name] || name); },
    descCheck: descCheck,
    /* الكروت اللي مالهاش أي صف في الداتا — تتعرض «قيد الإضافة» مش تختفي */
    pending: function () {
      return ['عمارات الإسكان القومي - الحي الأول', 'استكمال عمارات البنا اسكان اجتماعي ٩٠ متر', 'إسكان الشباب'];
    },
    /* سجل عمارة واحدة: المساحة والإحداثيات من الكاد مع مصدرها */
    building: function (name, num) {
      var rec = IDX[name] || IDX[ALIAS[name]];
      if (!rec) return null;
      var k = String(num);
      var a = (rec.nums || {})[k] || null;
      var g = (rec.geo || {})[k] || null;
      return {
        num: k, area: a, areaSrc: a ? 'cad' : null,
        lat: g ? g[0] : null, lon: g ? g[1] : null, coordSrc: g ? 'cad' : null,
        hasPolygon: !!a
      };
    },
    geo: function (name, num) {
      var rec = IDX[name] || IDX[ALIAS[name]];
      return rec && rec.geo ? (rec.geo[String(num)] || null) : null;
    },
    refresh: run
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();

/* =====================================================================
   سجل تعارضات (مش بنلمس الداتا — تسجيل للتنبيه بس)
   ---------------------------------------------------------------------
   ١) «عماير عثمان»:
      - حمولة prem_zones_light_stage: المفتاح «عماير عثمان» = ٢٨ رقم.
      - الكاد cl_all: «عماير عثمان (إسكان اجتماعي)» = ٤٧ مضلع.
      - مراجعة بيلد ٣٦٥: الكارت بيعرض ٤٧/٤٧.
      → مفتاحين لنفس المنطقة بعددين مختلفين (٢٨ مقابل ٤٧). لازم قرار: أي مفتاح هو الرسمي.
   ٢) «مجاورة 36»:
      - cl_all فيها ٢٢٢ مضلع، و١٨٩ منهم مطابق حرفياً لمضلعات «مجاورة 28» (مسجّل في premium.js).
      - المالك (٩ ديسمبر ١:٤٣ص): ٩١ عمارة إسكان اجتماعي + ١٢ عمارة بندق.
      → مضلعات مجاورة ٣٦ في cl_all مش بتاعة المنطقة؛ ممنوع الحساب منها.
   ٣) فحص point-in-polygon (٩ ديسمبر، ٢١٬٥١٨ مضلع في cl_all):
      - عمارات القاهرة (السجل القديم ٨٦ نقطة): ٦٣ نقطة منهم قاعدين جوه مضلعات
        مسجّلة باسم «عمارات عثمان - الحي الأول» — الرسم موجود والاسم هو الغلط.
        ده يفسّر الأرقام الـ٦٢ المشتركة بين القاهرة وعثمان. القرار للمالك،
        والداتا ما اتلمستش.
      - عمارات الإسكان القومي (١٣ نقطة) واستكمال عمارات البنا (٥ نقاط):
        صفر تغطية في الكاد كله — مش مسألة اسم.
   ٤) عيب داتا مؤكد (٩ ديسمبر، تأكيد الديف الأساسي): المناطق السبع اللي تحت
      مالهاش مضلعات عمارات في cl_all أصلاً، ومفيش ليها نقاط عمارات في الداتا —
      فيه مضلع «منطقة» واحد بس. يعني مش نقص رسم عمارة، ده عيب في مصدر البيانات
      ومحتاج تسجيل عند المالك، مش حل هندسي.
      سبع مناطق عمارات مالهاش أي مضلع في cl_all:
      عمارات القاهرة (٢١) · الإسكان القومي (١٣) · الشريف (٢٠) · البندق (٣) ·
      بندق مجاورة ٣٦ (١٢) · استكمال البنا (٥) · إسكان الشباب (٠ رقم مسجل).
      كروت الخريطة (citymap/c/*.json) اتفحصت: بريميتيفات رسم بس (خطوط/أقواس)
      من غير أي نصوص أو أرقام، فمطابقة أرقام العمارات منها مش ممكنة لوحدها.
      الطريق الوحيد: إعادة بناء حلقات مغلقة حوالين نقاط prem_bldg_pts_stage.
   ===================================================================== */
