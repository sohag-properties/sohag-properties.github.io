/* ==== cadfix.js?v=414 ==== */
/* stage v402 (طلب المالك ١٠ ديسمبر ٢٠٢٦): إحداثيات كل قطعة من رسم الكاد بدل الإحداثيات القديمة */
/* 1063: كتلة CADFIX (إحداثيات ومساحات القطع من رسم الكاد) اتنقلت لملف cadfix-1063.js
   وبتتحمّل من pmCadReady() عند فتح الخريطة الذهبية بس. مفيش بايت من الداتا هنا. */
;
/* ==== premium-ds487.js?v=42 ==== */
/* 2026-12-08: قاعدة المالك — الوصف واجهات بس. الجدار الملاصق للجار (فلاج j) مخفي افتراضيًا؛ حوّل المفتاح لـtrue لعرض «ملاصقة لجار». */
window.PM_SHOW_ADJ = false;
/* Premium section: members-only. All access checks are server-side (RPCs). */
(function () {
  /* v456 (بلاغ المراجع ١١ ديسمبر): ar-EG في المتصفح بيطبع فاصلة الآلاف ٫ (U+066B) اللي هي نفس علامة العشرية،
     فأرقام القطع بتتقرا كسور: «٣١٫٦٥٢» بدل «٣١٬٦٥٢». بنصلّحها مرة واحدة لكل الأرقام الصحيحة في التطبيق. */
  try {
    var _tls = Number.prototype.toLocaleString;
    Number.prototype.toLocaleString = function (loc, opts) {
      var out = _tls.call(this, loc, opts);
      try {
        var isAr = (typeof loc === 'string' && loc.indexOf('ar') === 0) || (Object.prototype.toString.call(loc) === '[object Array]' && String(loc).indexOf('ar') >= 0);
        if (isAr && typeof out === 'string' && isFinite(this) && Math.floor(this) === Number(this)) out = out.replace(/\u066B/g, '\u066C');
      } catch (e) { }
      return out;
    };
  } catch (e0) { }
})();
(function () {
  'use strict';
  /* v253 stage: تسمية بالكود (مفيش لمس للداتا): الكمبوند اللي ملوش اسم في الرسم اسمه «كمبوند السراج» (طلب المالك ٦ ديسمبر) */
  window.__pmRN = { 'كمبوند بدون اسم': 'كمبوند السراج', 'كمبوند فيلات جديد': 'كمبوند بالم فيو' };
  var URL_ = 'https://ddjdejmzuucdbsprigbz.supabase.co', KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var ERR = { BAD_LOGIN: 'اسم المستخدم أو كلمة السر غلط', SUB_EXPIRED: 'انتهى اشتراكك أو الحساب موقوف. تواصل مع الإدارة للتجديد', TOO_MANY_ATTEMPTS: 'محاولات كتير غلط. حاول بعد 10 دقايق', DEVICE_LOCKED: 'الحساب ده مربوط بجهاز تاني. تواصل مع الإدارة لفك الربط', DEVICE_REQUIRED: 'المتصفح مش مدعوم', DUPLICATE_TXN: 'رقم العملية ده مستخدم قبل كده', BAD_INPUT: 'راجع البيانات (الاسم، الموبايل، رقم العملية)', IMAGE_TOO_BIG: 'الصورة كبيرة', BUSY: 'الخدمة مشغولة. حاول بعد شوية', BAD_MESSAGE: 'اكتب تفاصيل الطلب (5 حروف على الأقل)', TOO_MANY_REQUESTS: 'وصلت للحد اليومي للطلبات' };
  var SHOW_NAV = true; /* owner 2026-11-29 01:28: navigation stays; set false to hide the Google Maps + navigation buttons */ var SHOW_PLANS = true; function stagePlans(p) { /* المالك ٣ ديسمبر ٥:٠٤م: خطتين بس — 15 يوم = 150 جنيه و30 يوم = 250 جنيه. تعديل عرض على staging فقط، وجدول premium_plans المشترك زي ما هو لحد ما يقول «انشر» */ var PR = { 15: 150, 30: 250 }; return (p || []).filter(function (x) { return PR[x.days] != null; }).sort(function (a, b) { return a.days - b.days; }).map(function (x) { return Object.assign({}, x, { price_egp: PR[x.days], name: x.days === 15 ? 'نصف شهر' : 'شهر' }); }); }
  var _SPX = false; /*  /* visitors: login + «قريبا» only; set true to show plans & subscribe request again */
  /* 1059: قراءة وقت السيرفر ووقت الانتهاء بالعقلة — «١٢:٥٠ م» يعني ١٢:٥٠ ظهرًا، «١٢:٥٠ ص» يعني ٠٠:٥٠،
     وأي «م» تانية +١٢ ساعة. قبل كده «١٢:٥٠» كانت بتتقري ٠٠:٥٠ فالعدّاد بيطلع ١٢ ساعة ناقص بالظبط.
     وفرق السيرفر بيتجاهل لو أكبر من ٣ ساعات — ده قراءة غلط مش ساعة جهاز غلط. */
  function pmTsParse(v) {
    try {
      if (v == null || v === '') return 0;
      if (typeof v === 'number') return isFinite(v) ? v : 0;
      if (v instanceof Date) return v.getTime();
      var s = String(v).trim();
      if (!s) return 0;
      var AR = '٠١٢٣٤٥٦٧٨٩';
      s = s.replace(/[٠-٩]/g, function (d) { return String(AR.indexOf(d)); });
      var half = null;
      if (/[\u0635]\s*$/.test(s)) half = 'am';
      else if (/[\u0645]\s*$/.test(s)) half = 'pm';
      else if (/AM\s*$/i.test(s)) half = 'am';
      else if (/PM\s*$/i.test(s)) half = 'pm';
      s = s.replace(/\s*[\u0635\u0645]\s*$/, '').replace(/\s*(AM|PM)\s*$/i, '').trim();
      var m = /(\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(s);
      if (half && m) {
        var hh = (parseInt(m[1], 10) % 12) + (half === 'pm' ? 12 : 0);
        var pad = (hh < 10 ? '0' + hh : String(hh)) + ':' + m[2] + (m[3] ? ':' + m[3] : '');
        s = s.replace(/\d{1,2}:\d{2}(?::\d{2})?/, pad);
      }
      var t = new Date(s.replace(' ', 'T')).getTime();
      if (!isFinite(t)) t = new Date(s).getTime();
      return isFinite(t) ? t : 0;
    } catch (e) { return 0; }
  }
  function pmOffFrom(raw) {
    try {
      var t = pmTsParse(raw);
      if (!t) return 0;
      var o = t - Date.now();
      if (!isFinite(o) || Math.abs(o) > 3 * 3600e3) return 0;
      return o;
    } catch (e) { return 0; }
  }
  window.__pmTsProbe = function (v) { return pmTsParse(v); };
  window.__pmOffProbe = function (v) { return pmOffFrom(v); };
  var tok = null, me = null, offset = 0, timer = null;
  /* v302: النص المحسوب من الرسم — نموذج مجاورة ٦ قطعة ١ فقط (قرار المالك ٨ ديسمبر ٢٠٢٦) */
  window.PM6CARD = '<div style="background:#0b2a1e;border:1px solid #22c55e55;border-radius:10px;padding:8px;margin:6px 0">'
    + '<div style="font-weight:900;color:#6ee7a8;margin-bottom:4px">النص المحسوب من الرسم <span style="font-size:10px;color:#94a3b8;font-weight:400">(نموذج: مجاورة ٦ — قطعة ١)</span></div>'
    + '<div style="font-size:14px;font-weight:800;color:#fff">ناصية صريحة — البحرية والشرقية</div>'
    + '<div style="font-size:12.5px;color:#cbd5e1;margin-top:4px">• واجهة بحرية 21 م على الشارع</div>'
    + '<div style="font-size:12.5px;color:#cbd5e1">• واجهة شرقية 29.6 م على ممر أخضر (361 م²) وبعده الشارع</div>'
    + '<div style="font-size:12.5px;color:#cbd5e1">• الغربي والقبلي ملاصقين لقطعتين (ظهر لظهر) — مش واجهات</div>'
    + '<div style="font-size:10.5px;color:#94a3b8;margin-top:4px">محسوب من مضلعات القطع: مضلع القطعة 629 م² مطابق لمساحتها، والجيران على أقل من متر.</div></div>';
  /* v303: تعريف المالك ٨ ديسمبر — «ناصية ممر = قطعة وبجوارها شريط أخضر وبعده قطعة من نفس البلوك». المفعّل دلوقتي على مجاورة ٤٩ بس (نموذج)، والمدينة مستنية موافقة. */
  window.PM_MAMAR_ZONES = { 'مجاورة 49': 1 };
  /* v306: قاعدة المالك ٨ ديسمبر (١١:٤٨م) — «ناصية الباركينج تتكتب ناصية باركينج باتجاهاتها، ودبل الفيس يتكتب دبل فيس
     من غير أي ذكر للباركينج». التسمية محسوبة من هندسة الرسم: الفراغ بين صفوف القطع بعمق ≥ ٢٠ م ومحصور من الطرفين = باركينج سيارات.
     المفعّل على مجاورة ٤٩ بس (نموذج). الشكل: window.PM_PARKING['مجاورة 49'] = { 'رقم القطعة': 'حروف الاتجاهات' } (ق/ب/ش/غ).
     استُثنيت ٥ قطع (265، 274، 275، 283، 458) لأن ناحية الباركينج مش مرسومة كنص في الكاد أو إن الرسم بيعطي نفس الناحية شارع وباركينج — مستنية توضيح المالك. */
  window.PM_PARKING = { 'مجاورة 49': { '28': 'ق', '140': 'ب', '182': 'ب', '183': 'ق', '352': 'ش', '353': 'غ', '459': 'ش', '505': 'ق', '506': 'ب', '567': 'ب', '568': 'ق', '599': 'ش', '600': 'غ', '695': 'ق', '696': 'ب', '712': 'ق', '724': 'ق', '744': 'ق', '745': 'ب', '770': 'ق', '771': 'ب', '780': 'ق', '781': 'ب', '798': 'ق', '809': 'ق', '888': 'غ', '889': 'ش' } };
  window.pmParkTag = function (area, num) { try { var z = (window.PM_PARKING || {})[String(area)] || {}; return z[String(num)] || null; } catch (e) { } return null; };
  /* v324: طبقة الحدائق — مساحات خضراء فقط: مساحة ≥150 م² وعرض ≥8 م (استُبعدت شرائط الممر بعرض وسيط 1.5 م ورسم الشجر) */
window.PM_GARDEN_RAW = 'مجاورة 3~23,28,71;مجاورة 7~15,21,89,93;مجاورة 8~99;مجاورة 9~61;بيت الوطن الحي الثامن - بلوك A~21,23;مجاورة 13~249,335;مجاورة 49~153,157,159,163,359,364,365,370,528,532,533,537,663,668,693,696,722,728,750,754,807,812,839,842,871,876,877,882,954,958;مجاورة 18~140,170;مجاورة 19~71,126,203,216,282,314,327,335;مجاورة 20~122,168,204,333,412;مجاورة 21~92,105,135,141,147,246;مجاورة 24~320,338,339,358;مجاورة 26~271,369,370,371,372,373,379;مجاورة 27~94,100,101,104,105,108,109,112,113,116,117,125;مجاورة 28~38,42,43,46,47,50,51,57,140,146,147,153,327,333;مجاورة 29~4,8,9,13,386,393,411,413,414,442,447;مجاورة 30~76,83,144,148,149,153,226,233,288,289,292,293,296,297,301,334,337;مجاورة 31~1,268,272,273,277;مجاورة 32~110,116,117,121,212;مجاورة 33~378,380,385,440,446;مجاورة 35~214,224,225,231,262,266,333,492,494,495,502,503,508,509,513;مجاورة 43~165,172;مجاورة 44~146,149;مجاورة 45~119,124,413,420,509,512,595,600,621,626,683,686,687,691;مجاورة 46~84,92,93,97,130,137,138,145,385,391,432,441,444,447,448,452,480,483,524,530,531,535,536,540,541,545;مجاورة 47~117,122,123,131,333,338,394,400,401,406,535,539,587,593,594,595,596,597,598,603;مجاورة 48~153,157,287,294,359,368,369,380,544,548,592,603,604,613,704,709,710,719,731,739,740,744,799,801;ابني بيتك - مرحلة ثانية~34,35,36,64,65,85,176,195;المنازل العائلية - عائلي أول~205,206;إسكان عمارات~115,116,117;الاقتصادي المتميز~165,166';
(function(){var m={};String(window.PM_GARDEN_RAW||'').split(';').forEach(function(g){var q=g.split('~');if(q.length>1&&q[0]){var o={};(q[1]||'').split(',').forEach(function(n){if(n)o[n]=1});m[q[0]]=o}});window.PM_GARDENS=m;})();
  window.premSpecHtml = function (c, area, num) { var zl = ''; var _pk = window.pmParkTag ? window.pmParkTag(area, num) : null; if (_pk && typeof c === 'string') String(_pk).split('').forEach(function (L) { c = c.replace(new RegExp('(^|\\|)' + L + '(\\d+)s'), '$1' + L + '$2k'); }); var _u = (area && pmBldg(area, pmLandClass(area))) ? 'العمارة' : 'القطعة'; /* v248: قطعة ملهاش مضلع في رسم الكاد — «حدود غير متاحة» بدل وصف مش موثّق */ try { if (num != null && window.pmNoBoundary && window.pmNoBoundary[String(area) + '|' + String(num)] && !(window.pmDescOf && window.pmDescOf(area, num)) && !(window.pmAreaOf && window.pmAreaOf && window.pmAreaOf(num))) return '<div style="background:#1e293b;border-radius:10px;padding:8px;margin:6px 0"><div style="font-weight:900;color:#e6c36a;margin-bottom:4px">مواصفات ' + _u + '</div><div style="font-size:12.5px;color:#ffb27d;font-weight:800">حدود غير متاحة</div><div style="font-size:11.5px;color:#cbd5e1;margin-top:2px">حدود القطعة دي مش متاحة لسه، فمفيش وصف مواصفات موثّق لها. راجع ' + _u + ' على الطبيعة.</div></div>'; } catch (e) { } /* v231: _u كان مستخدم في آخر سطر من غير تعريف — كان بيرمي _u is not defined وقت فتح أي قطعة ليها مواصفات */ if (c === undefined || c === null) return '<div style="font-size:12px;color:#94a3b8;margin:6px 0">مواصفات القطعة: غير متاحة من الرسم لهذه القطعة</div>' + zl; var N = { 'ب': 'بحرية', 'ق': 'قبلية', 'ش': 'شرقية', 'غ': 'غربية' }, ORD = { 'ب': 0, 'ق': 0, 'ش': 1, 'غ': 1 }, o = c.split('|').filter(Boolean).map(function (t) { var xx = /x$/.test(t); if (xx) t = t.slice(0, -1); var mn = /M$/.test(t); if (mn) t = t.slice(0, -1); return { d: t[0], g: parseInt(t.slice(1), 10), p: /g$/.test(t), v: /v$/.test(t), h: /h$/.test(t), st: /s$/.test(t), k: /k$/.test(t), x: xx, mn: mn, j: /j$/.test(t) }; }).filter(function (e) { return !e.j || window.PM_SHOW_ADJ; }), hasP = o.some(function (e) { return e.p; }), ds = o.map(function (e) { return e.d; }), adj = (ds.indexOf('ب') > -1 || ds.indexOf('ق') > -1) && (ds.indexOf('ش') > -1 || ds.indexOf('غ') > -1), sides = o.slice().sort(function (x, y) { return ORD[x.d] - ORD[y.d]; }).map(function (e) { return N[e.d]; }).join(' '), h = '<div style="background:#1e293b;border-radius:10px;padding:8px;margin:6px 0"><div style="font-weight:900;color:#e6c36a;margin-bottom:4px">مواصفات القطعة <span style="font-size:10px;color:#94a3b8;font-weight:400">(من الرسم)</span></div>'; /* قاعدة المالك 2026-12-02: الناصية = جانبان أو أكثر على شوارع حقيقية (s) فقط؛ المساحة المفتوحة والشريط الأخضر بلا مبانٍ خلفه (v) لا يحسبان ناصية؛ ناصية ممر فقط بقاعدة الشريط الأخضر الذي خلفه قطع (g) */ /* v248: قاعدة المالك 2026-12-02 — قطعة بجانبين وأحدهم بس شارع حقيقي مش «ناصية»، تتكتب «واجهتان <الاتجاهين>» */ if (!o.length || o.length > 4) h += '<div style="font-size:12px">القطعة داخلية — مفيش واجهة على شارع</div>'; else { var STS = o.filter(function (e) { return e.st; }), stAdj = STS.some(function (e) { return e.d === 'ب' || e.d === 'ق'; }) && STS.some(function (e) { return e.d === 'ش' || e.d === 'غ'; }), stSides = STS.slice().sort(function (x, y) { return ORD[x.d] - ORD[y.d]; }).map(function (e) { return N[e.d]; }).join(' '), hasK = o.some(function (e) { return e.k; }), anyX = o.some(function (e) { return e.x; }); var _svc = (anyX ? ' أمام الخدمات' : ''), _mn = (o.some(function (e) { return e.mn; }) ? ' على الشارع الرئيسي ' + o.filter(function (e) { return e.mn; }).map(function (e) { return ({ 'ب': 'البحري', 'ق': 'القبلي', 'ش': 'الشرقي', 'غ': 'الغربي' })[e.d]; }).join(' والرئيسي ') : ''), _pk = (hasK && !anyX), _lb; if (hasP && o.length > 1) _lb = 'ناصية ' + o.slice().sort(function (x, y) { return (x.p ? 1 : 0) - (y.p ? 1 : 0) || ORD[x.d] - ORD[y.d]; }).map(function (e) { return N[e.d]; }).join(' '); else if (STS.length >= 3) _lb = 'ثلاث نواصي ' + stSides; else if (STS.length >= 2 && stAdj) _lb = 'ناصية صريحة ' + stSides; else if (_pk && o.length > 1) _lb = 'ناصية باركينج ' + o.slice().sort(function (x, y) { return (x.k ? 0 : 1) - (y.k ? 0 : 1) || ORD[x.d] - ORD[y.d]; }).map(function (e) { return N[e.d]; }).join(' '); else if (anyX && o.length > 1) _lb = 'ناصية صريحة ' + sides; else if (o.length === 1) _lb = 'واجهة ' + sides + (hasP ? ' على ممر' : _pk ? ' على باركينج' : o[0].h ? ' تطل على حديقة' : ''); else if (o.length === 2) _lb = (STS.length < 2 ? 'واجهتان ' : 'دبل فيس ') + sides; else if (o.length === 3) _lb = 'ثلاث واجهات ' + sides; else _lb = (o.length === 4 ? 'أربع' : o.length) + ' واجهات ' + sides; var _gd = (window.PM_GARDENS && window.PM_GARDENS[area] && window.PM_GARDENS[area][String(num)]) ? ' على حديقة' : ''; h += '<div style="font-size:14px;font-weight:800">' + _lb + _svc + ((_gd && _lb.indexOf('حديقة') < 0) ? _gd : '') + '</div>'; /* تصحيح المالك ٩ ديسمبر: مجاورة ٦ قطعة ٢١ — «٣ نواصي على حديقة» (الحديقة مش مسجّلة باتجاه في الداتا) */ if (area === 'مجاورة 6' && String(num) === '21') { h = h.replace(/<div style="font-size:14px;font-weight:800">[^<]*/, '<div style="font-size:14px;font-weight:800">ثلاث نواصي شرقية غربية على حديقة'); } o.forEach(function (e) { h += '<div style="font-size:12px;color:#cbd5e1">• واجهة ' + N[e.d] + (e.j ? ' ملاصقة لجار' : e.p ? ' على ممر' : e.k ? (e.x ? ' على خدمات' : ' على باركينج سيارات') : e.h ? ' تطل على حديقة' : e.v ? ' على مساحة مفتوحة' : e.st ? (e.mn ? ' تطل على الشارع الرئيسي ' + ({ 'ب': 'البحري', 'ق': 'القبلي', 'ش': 'الشرقي', 'غ': 'الغربي' })[e.d] : ' تطل على شارع') : ' على مساحة مفتوحة') + (!e.p && !e.k && e.g > 0 && e.g < 70 ? ' عرضها حوالي ' + e.g + ' م' : '') + (e.x ? ' — تطل على الخدمات' : '') + '</div>'; }); } return h + (area === 'مجاورة 6' && String(num) === '1' ? (window.PM6CARD || '') : '') + (area === 'مجاورة 6' && String(num) === '21' ? '<div style="font-size:12px;color:#cbd5e1">• ضلع ثالث على حديقة</div>' : '') + zl + '<div style="font-size:10px;color:#94a3b8;margin-top:4px">الأسعار لا يحددها الرسم. راجع ' + _u + ' على الطبيعة.</div></div>'; };
  function dev() { var d = localStorage.getItem('prem_dev'); if (!d || d.length < 16) { d = 'd' + Array.from(crypto.getRandomValues(new Uint8Array(20))).map(function (b) { return b.toString(16).padStart(2, '0'); }).join(''); localStorage.setItem('prem_dev', d); } return d; }
  /* 1060: التوكن بيتقرا من التخزين وقت النداء نفسه، مش من متغير اتقرا قبل كده —
     عشان توكن اتجدد بعد إعادة دخول يبقى هو اللي رايح في النداء الجاي. */
  function pmTokNow() { try { return sessionStorage.getItem('prem_tok') || localStorage.getItem('prem_tok') || ''; } catch (e) { return ''; } }
  function pmWithTok(args) {
    try {
      if (!args || args.p_token === undefined) return args;
      var _t = pmTokNow();
      if (!_t || _t === args.p_token) return args;
      var a2 = {}; for (var k in args) a2[k] = args[k];
      a2.p_token = _t; tok = _t; return a2;
    } catch (e) { return args; }
  }
  function rpc(fn, args, ms) {
    args = pmWithTok(args);
    /* 935: الاتنين prem_templates_list/prem_requests_mine وتحميل النموذج بيرجعوا 200 من السيرفر الحقيقي —
     البلاك ليست كان بيقفلهم على حساب مدفوع. اللي مش موجود فعلاً (404) هو pay_request بس. */
    if (/^prem_pay_request$/.test(fn)) return Promise.reject(new Error('غير متاح في نسخة التجربة'));
    var _ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var _tm = _ctl ? setTimeout(function () { try { _ctl.abort(); } catch (e) { } }, (ms || 20000)) : null;
    function _clr() { if (_tm) { clearTimeout(_tm); _tm = null; } }
    return fetch(URL_ + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args || {}), signal: _ctl ? _ctl.signal : undefined })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) {
          var m = (d && d.message) || '', k = null, msgAr = null;
          if (m.indexOf('SESSION_LOST') >= 0) { k = 'SESSION_LOST'; msgAr = 'جلستك انتهت، سجّل دخول تاني'; }
          else if (m.indexOf('SUB_EXPIRED') >= 0) { k = 'SUB_EXPIRED'; msgAr = 'اشتراكك انتهى'; }
          else { k = Object.keys(ERR).filter(function (x) { return m.indexOf(x) >= 0; })[0]; msgAr = k ? ERR[k] : 'حصل خطأ. حاول تاني'; }
          var e = new Error(msgAr); e.code = k; e.serverMessage = m; throw e;
        } if (fn === 'prem_map_get' && d && d.zo) { pmShababAdd(d.zo); } if (fn === 'prem_map_get' && d && d.zo && d.hid) { var HN = d.hid; d.zo = d.zo.filter(function (z) { return !HN[z.n]; }); (d.t || []).forEach(function (sec) { (sec.s || []).forEach(function (sub) { sub.l = (sub.l || []).filter(function (l) { return !HN[l.n]; }); }); }); } return d; }); })
      .then(function (v) { _clr(); return v; }, function (e) {
        _clr();
        /* v431: DOMException بتاعة الإلغاء عندها code رقمي (20) — كان بيتقرا كأنه خطأ سيرفر فمفيش إعادة محاولة
           والرسالة تطلع «signal is aborted without reason» بدل مهلة. بنشوف الاسم الأول. */
        if (e && e.name === 'AbortError') { var t1 = new Error('السيرفر اتأخر في الرد'); t1.code = 'TIMEOUT'; throw t1; }
        if (e && (e.code || e.code === 'SESSION_LOST')) throw e;
        var t2 = new Error('تعذّر الاتصال بالسيرفر'); t2.code = 'NETWORK'; throw t2;
      });
  }
  /* محاولتين كحد أقصى بمهلة معروفة — مفيش انتظار لانهائي */
  function rpcR(fn, args, ms, tries) {
    /* v400 (قرار المالك ٩ ديسمبر): مهلة ١٠ ثواني بدل ٢٥، وإعادة المحاولة على مشاكل الشبكة بس —
       مش على خطأ راجع من السيرفر، عشان العميل ما يستناش ٥٠ ثانية عشان يعرف إن فيه مشكلة */
    tries = tries || 2;
    var n = 0;
    function go() {
      n++;
      return rpc(fn, args, ms || 10000).catch(function (e) {
        /* 1060: SESSION_LOST مش خروج. نقرا التوكن من التخزين ونحاول مرة واحدة كمان،
           وبعد كده بس نسلّم الخطأ لفوق. مفيش مسح للتوكن هنا خالص. */
        if (e && e.code === 'SESSION_LOST' && n < 2) {
          var _ft = pmTokNow();
          if (_ft) { tok = _ft; args = pmWithTok(args); return go(); }
        }
        if (e && (e.code === 'SESSION_LOST' || e.code === 'SUB_EXPIRED' || e.code === 'BAD_LOGIN')) throw e;
        var _net = !e || !e.code || e.code === 'TIMEOUT' || e.code === 'NETWORK';
        if (_net && n < tries) return new Promise(function (res) { setTimeout(res, 600); }).then(go);
        throw e;
      });
    }
    return go();
  }
  function pmFail(e, retryJs) {
    var m = (e && e.message) ? e.message : 'تعذّر تحميل البيانات';
    /* v436 (طلب المدير ١١:٢١ص): زائر من غير حساب كان بيشوف «تعذّر تحميل بيانات المناطق» بدل ما يتقاله سجّل دخول.
       أي فشل وإحنا مش داخلين = الخريطة المتقدمة للمشتركين + زرار دخول، مش رسالة خطأ. */
    if (!tok || (e && (e.code === 'SESSION_LOST' || e.code === 'SUB_EXPIRED' || e.code === 'BAD_LOGIN'))) {
      return '<div style="' + C + '"><div style="font-weight:900;color:#ffd479;font-size:14px;margin-bottom:6px">الخريطة المتقدمة للمشتركين</div>' +
        '<div style="color:#cbd5e1;font-size:12.5px;line-height:1.8">' + ((e && (e.code === 'SESSION_LOST' || e.code === 'SUB_EXPIRED')) ? esc(e.message || '') : 'سجّل دخول بحساب المشترك عشان تشوف الخريطة المتقدمة وبيانات المناطق.') + '</div>' +
        '<button type="button" onclick="try{premLogin()}catch(e){}" style="' + B + ';width:100%;margin-top:10px">تسجيل الدخول</button></div>';
    }
    return '<div style="' + C + '"><div style="font-weight:900;color:#ffb27d;font-size:13.5px;margin-bottom:6px">تعذّر تحميل بيانات المناطق</div>' +
      '<div style="color:#cbd5e1;font-size:12.5px;line-height:1.8">' + esc(m) + '</div>' +
      '<button type="button" onclick="' + (retryJs || 'premCats()') + '" style="' + B + ';width:100%;margin-top:10px">حاول تاني</button></div>';
  }
  /* نسخة خفيفة: أسماء المناطق وأعداد المباني بس — من غير مضلعات (104 كيلو بدل 2.4 ميجا) */
  /* ===== v282 (مؤقت — ٧ ديسمبر، قرار المدير ٦:٠٠م): «إسكان الشباب» =====
     منطقة استنتاجية إحنا اللي حسبناها، مش من رسم المالك: الحدود من ليبلات الكاد ٢٦→٤٠
     الواقعة جوه «عماير عثمان». مضافة على الستيدج عن طريق الكود ده بس (مش في premium_map)،
     لحد ما المالك يراجعها ويوافق، وبعدها تتشال من هنا وتدخل الداتا الحقيقية.
     المساحة 16,564.6 م² — المحيط 553.3 م — الأرقام 26→40. */
  /* v394 (١٠ ديسمبر ٣:٢٠م): المالك بعت الكاد الصحيح — الحدود القديمة (١٦٬٥٦٤٫٦ م² / ٢٦→٤٠) كانت تخمين واتشالت بالكامل.
     المساحة الصحيحة ١٩٬٨٤٧٫٣٨٦٠ م² والمحيط ٥٥٦٫١١٢٨ م وعدد العمارات ١٠ — بانتظار تثبيت الموقع على الخريطة قبل إضافتها تاني. */
  /* v398 (١٠ ديسمبر ٣:٣٦م): قرار المدير — رجّعنا المنطقة على الستيدج بس (كود، مش داتا) عشان تتعرض على المالك في الكارت نفسه.
     المساحة ١٩٬٨٤٧٫٣٨٦٠ م² والمحيط ٥٥٦٫١١٢٨ م و١٠ عمارات (٢–١١) من كاد المالك. الشكل من صورة الكاد، والموقع شرق القومي من سكرين ٩ ديسمبر.
     الموقع لسه مش مثبت — المعاينة دي عشان المالك يقول أيوه/لأ. */
  window.PM_SHABAB = { n: 'إسكان الشباب', s: null, a: 19847.386, u: null,
    m: [2,3,4,5,6,7,8,9,10,11],
    P: [[31.6723582,26.4423212],[31.6723322,26.4421295],[31.6722802,26.4419916],[31.6722021,26.441894],
      [31.6719828,26.4417124],[31.671823,26.4416148],[31.6717932,26.4416081],[31.6715814,26.4416182],
      [31.6714067,26.4417797],[31.6712952,26.441894],[31.6711948,26.4419983],[31.6711167,26.442079],
      [31.6709606,26.4422405],[31.670864,26.442338],[31.6707487,26.4424591],[31.6705926,26.4426206],
      [31.6705332,26.4426811],[31.6706409,26.4427955],[31.6707785,26.4429334],[31.6710164,26.4431655],
      [31.6711725,26.4433203],[31.671284,26.4434279],[31.6713881,26.443327],[31.6715702,26.4431521],
      [31.6716966,26.443031],[31.671797,26.4429334],[31.6719605,26.4427787],[31.672046,26.442698],
      [31.6721835,26.442624],[31.6722653,26.442476],[31.6723582,26.4423212]] };
  /* v391: أرقام عمارات الحي الأول — من كلام المالك ٩ ديسمبر (ترقيم متصل): القاهرة ١–٢١ وعثمان ٢٢–٤٩ */
  window.PM_BLD_RNG = { 'عمارات القاهرة إسكان اجتماعي - الحي الأول': '١–٢١', 'عماير عثمان': '٢٢–٤٩' };
  function pmArNum(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); } /* v391: اسم مختلف عن pmAr بتاع الرسائل (كان بيحصل تعارض */
  function pmBldRng(z) {
    try {
      if (z && z.m && z.m.length) {
        var mn = Math.min.apply(null, z.m), mx = Math.max.apply(null, z.m);
        return mn === mx ? pmArNum(mn) : pmArNum(mn) + '–' + pmArNum(mx);
      }
      return (window.PM_BLD_RNG || {})[z && z.n] || '';
    } catch (e) { return ''; }
  }
  function pmShababAdd(list) {
    try {
      if (!list || !window.PM_SHABAB) return list;
      if (list.some(function (z) { return z && z.n === window.PM_SHABAB.n; })) return list;
      /* v400 (قرار المدير ٣:٤٦م): الشكل والمضلع يفضلوا في الكود للمراجعة، بس ممنوع يظهروا للمستخدم
         لحد ما اللوكيشن يتأكد. __hidden بيوقف رسم الحدود على الخريطة، والسجل بيفضل موجود. */
      /* v401: الطريق اللي بيبني pmZo بيعيد نسخ السجلات، فعلامة على مصفوفة المضلع بتضيع.
         الحل الثابت: السجل بيتحقن من غير هندسة خالص (P فاضية) — مفيش رسم ولا زوم للمنطقة،
         والمضلع الحقيقي بيفضل محفوظ في window.PM_SHABAB.P لحد ما اللوكيشن يتأكد. */
      list.push({ n: window.PM_SHABAB.n, s: null, a: window.PM_SHABAB.a, u: null,
                  m: window.PM_SHABAB.m.slice(), P: [] });
      window.pmBldg = window.pmBldg || {};
      window.pmBldg[window.PM_SHABAB.n] = window.PM_SHABAB.m.length;
      window.__pmSocCounts = window.__pmSocCounts || {};
      window.__pmSocCounts[window.PM_SHABAB.n] = window.PM_SHABAB.m.length;
      /* v397: عدد العمارات في خريطة مستقلة — الكارت كان بيطلع «١» لأن pmBldg بيتبني من الحمولة وبيرجع يتصفّر بعد كده */
      window.__pmCntOverride = window.__pmCntOverride || {};
      window.__pmCntOverride[window.PM_SHABAB.n] = window.PM_SHABAB.m.length;
    } catch (e) { }
    return list;
  }
  /* v359: وصف المنطقة (s) بقى بيتجاب عند الطلب — نص واحد صغير بدل ما يتحمّل مع كل الـ٨١٩ منطقة */
  window.pmZoneDetail = function (nm) {
    var k = 'pmZD_' + nm;
    /* v501: الكاش كان ٢٤ ساعة ومن غير تحقق من إصدار الخريطة — التصحيح ماكانش بيبان في نفس اليوم. بقى ساعة + إصدار. */
    try { var c0 = JSON.parse(localStorage.getItem(k) || 'null');
      if (c0 && c0.d && (Date.now() - (c0.t || 0)) < 36e5 && (!c0.v || !window.pmMapV || c0.v === window.pmMapV)) return Promise.resolve(c0.d); } catch (e0) { }
    return rpcR('prem_zone_detail', { p_token: tok, p_name: nm }, 20000, 2).then(function (D) { try { localStorage.setItem(k, JSON.stringify({ t: Date.now(), v: window.pmMapV || '', d: D })); } catch (e1) { } return D; });
  };
  function pmZonesLight() {
    if (window.__pmZLD) return Promise.resolve(window.__pmZLD); /* v510: الحمولة الجاهزة بتتخدم من الذاكرة — نداء واحد لكل جلسة */
    if (window.__pmZL) return window.__pmZL;
    /* v387: كاش الجلسة — نفس الحمولة الخفيفة مش بتتطلب تاني في نفس التاب (٥ دقايق) */
    var _src = null, _stale = 0;
    /* v390: الكاش بيرجّع الحمولة الخام وتمر بنفس التحويل — v387 كان بيرجّعها خام للكولر فبيقع بـ«تعذّر تحميل بيانات المناطق» */
    try { var _sc = JSON.parse(sessionStorage.getItem('pmZL_s') || 'null'); if (_sc && _sc.d && (Date.now() - (_sc.t || 0)) < 60000) _src = Promise.resolve(_sc.d); /* v501: دقيقة بدل ٥ */ } catch (e0) { }
    /* 1225د: الكاش القديم (٧ أيام) بيتعرض فورًا، والجديد بييجي في الخلفية */
    if (!_src) { try { var _c1q = JSON.parse(localStorage.getItem('pmZL_c1') || 'null'); if (_c1q && _c1q.d && (Date.now() - (_c1q.t || 0)) < PM_ZL_GOOD) { _src = Promise.resolve(_c1q.d); _stale = 1; window.__pmZLBg = 1; } } catch (e1q) { } }
    /* v232: نداء واحد صغير بدل نداءين كبيرين (١٠٥ كيلو + ٦٨ كيلو). على وصلة بطيئة كانوا بيخلصوا بمهلة والقايمة تفضل «جاري تحميل بيانات المناطق...» */
    window.__pmZL = (_src || rpcR('prem_zones_light', { p_token: tok }, PM_ZL_MS, PM_ZL_TRIES).then(function (D) { try { var _p = JSON.stringify({ t: Date.now(), d: D }); if (_p.length < 300000) sessionStorage.setItem('pmZL_s', _p); } catch (e9) { } return D; }).catch(function (e0) {
      /* v357: مهلة ١٠ ثواني كانت بتقطع حمولة المناطق على الوصلات البطيئة — بنرجع للنسخة المخزنة لو النداء فشل */
      try { var _c0 = JSON.parse(localStorage.getItem('pmZL_c1') || 'null'); if (_c0 && _c0.d && (Date.now() - (_c0.t || 0)) < PM_ZL_GOOD) { try { window.__pmZLCached = 1; } catch (e) { } return _c0.d; } } catch (e9) { } /* v501: نسخة الطوارئ ٦ ساعات */
      throw e0;
    })).then(function (D) {
      try { var _zl = JSON.stringify({ t: Date.now(), v: (D && D.v) || '', d: D }); if (_zl.length < 400000) localStorage.setItem('pmZL_c1', _zl); else localStorage.removeItem('pmZL_c1'); } catch (e8) { } /* v364: سقف صريح ٤٠٠ ألف حرف لكاش المناطق — فوق كده بنمسحه بدل ما ياكل مساحة */
      var HN = (D && D.h) || {};
      /* v359: الحمولة بقت ٤ خانات [n,a,u,m] بدل ٥ — بنقبل الشكلين عشان النشر ما يقطعش حاجة في أي ترتيب */
      /* v473: شكل الصف بيختلف بين اللايف (٤ خانات: الاسم، الوصف، المساحة، الاستخدام)
         والستيدج (٥ خانات: الاسم، الوصف، المساحة، الاستخدام، عدد العمارات).
         قبل كده الخانة الرابعة على اللايف كانت بتقرا الوصف مكان المساحة → «NaN م²» في ١٢٢ كارت مول. */
      var _pmNum = function (x) { return x !== null && x !== undefined && x !== '' && isFinite(+x); };
      var zo = ((D && D.z) || []).map(function (r) {
        var nn = (window.__pmRN || {})[r[0]] || r[0];
        if (r.length >= 5) return { n: nn, s: r[1], a: r[2], u: r[3], m: r[4] || null };
        if (r.length === 4 && !_pmNum(r[1]) && _pmNum(r[2])) return { n: nn, s: r[1], a: r[2], u: r[3], m: null };
        return { n: nn, s: null, a: r[1], u: r[2], m: r[3] || null };
      }).filter(function (z) { return !HN[z.n]; });
      var bldg = (D && D.b) || {};
      /* v329: أرقام العمارات بقت جوه حمولة المناطق (m) — العدد بيتاخد منها لو طبقة المباني مش مسمّية البند */
      zo.forEach(function (z) { if (z.m && z.m.length && !bldg[z.n]) bldg[z.n] = z.m.length; });
      window.pmZo = zo; window.pmBldg = bldg; window.pmCnt = bldg; pmShababAdd(window.pmZo); /* v282 مؤقت: إسكان الشباب */
      window.__premCMP = (D && D.c) || [];
      window.pmPts = window.pmPts || [];
      var have = {}; window.pmPts.forEach(function (q) { have[String(q.n)] = 1; });
      window.__premCMP.forEach(function (c) { var nn = 'كمبوند ' + c.n; if (have[nn]) return; have[nn] = 1; window.pmPts.push({ n: nn, pt: c.pt, sec: 'كمبوندات', _cmp: 1, _raw: c.n }); });
      /* v247: متوسط القطعة في كارت المجاورة بييجي من data/zone-avg.json المحسوب من مساحات القطع — ولو نسخة الخريطة مختلفة الملف بيترمي */
      window.pmMapV = (D && D.v) ? String(D.v) : '';
      /* v510: الملفين الإضافيين (متوسط المساحة / حدود غير متاحة) بقوا في الخلفية بمهلة —
         ماكانوش بيقفلوا الحمولة على طول، وأي تعليق فيهم كان بيسيب الشاشة على «...» للأبد. */
      var _res = { zo: zo, bldg: bldg, hid: HN };
      window.__pmZLD = _res;
      pmZLBackground();
      if (_stale) {
        try {
          rpcR('prem_zones_light', { p_token: tok }, PM_ZL_MS, PM_ZL_TRIES).then(function (D2) {
            try { var _p2 = JSON.stringify({ t: Date.now(), d: D2 }); if (_p2.length < 300000) sessionStorage.setItem('pmZL_s', _p2); } catch (e9b) { }
            try { var _zl2 = JSON.stringify({ t: Date.now(), v: (D2 && D2.v) || '', d: D2 }); if (_zl2.length < 400000) localStorage.setItem('pmZL_c1', _zl2); } catch (e8b) { }
            window.__pmZLBg = 0; window.__pmZLD = null; window.__pmZL = null;
            try { if (typeof window.__pmZLBgDone === 'function') window.__pmZLBgDone(D2); } catch (eB) { }
          }).catch(function () { window.__pmZLBg = 0; try { if (typeof window.__pmZLBgDone === 'function') window.__pmZLBgDone(null); } catch (eB2) { } });
        } catch (eS) { window.__pmZLBg = 0; }
      }
      return _res;
    }).catch(function (e) { window.__pmZL = null; window.__pmZLD = null; throw e; });
    return window.__pmZL;
  }

  /* ===== v510 (٢٥ ديسمبر ٢٠٢٦) — إصلاح جذري لتعليق القسم الذهبي على «...» =====
     اللي اتأكد بالقياس على اللايف:
     ١) نتيجة prem_zones_light كانت متقفولة على تحميل ملفين إضافيين (zone-avg / no-boundary)
        من غير أي مهلة — لو واحد فيهم علّق، الوعد ما بيخلصش أبداً والشاشة تفضل «...» للأبد
        (اتقاست: النداء رجع في ٧٠٤ مللي ثانية والشاشة فضلت «...» لحد ما قفلنا الصفحة).
     ٢) النداء نفسه كان ٣٠ ثانية × محاولتين = لحد ٦١ ثانية شاشة ميتة من غير أي رسالة.
     ٣) الكاش بيتفضّى جوه معالج النجاح، فكل شاشة كانت بتعمل نداء جديد (٧ نداءات في تنقل واحد).
     ٤) مفيش أي حارس للشاشة: لو حصل أي تعليق، «...» بتفضل من غير رسالة ولا زرار.
     الحل: نداء واحد لكل جلسة + كاش جاهز في الذاكرة + مهلة ١٠ ثواني للمحاولة،
     والملفين الإضافيين في الخلفية، وآخر نسخة سليمة من الديسك بتتخدم فوراً عند الفشل،
     وحارس بيمنع أي «...» إنها تفضل أكتر من ١٢ ثانية. */
  var PM_ZL_MS = 30000, PM_ZL_TRIES = 1, PM_ZL_GOOD = 7 * 864e5; /* 1225د: ٣٠ ثانية ومحاولة واحدة بدل ١٠×٢ */
  var _pmZLBg = 0;
  function pmZLBackground() {
    if (_pmZLBg) return; _pmZLBg = 1;
    /* 1058: الملفين بقوا من static_get — نفس مضيف النداءات، والرد jsonb جاهز (مفيش نص ولا فك ضغط). */
    rpc('static_get', { p_key: 'zone-avg' }, 8000).then(function (j) {
      try {
        var _k = function (x) { return String(x || '').replace(/[^0-9]/g, '').slice(0, 14); };
        if (j && j.z && (!window.pmMapV || _k(j.v) === _k(window.pmMapV))) window.pmAvgArea = j.z;
      } catch (e) { }
    }).catch(function () { });
    rpc('static_get', { p_key: 'no-boundary' }, 8000).then(function (j) {
      try { var m = {}; ((j && j.nb) || []).forEach(function (k) { m[k] = 1; }); window.pmNoBoundary = m; } catch (e) { }
    }).catch(function () { });
  }
  /* كل شاشة قوائم بتمر من هنا: النتيجة إما محتوى أو رسالة + «حاول تاني» — مفيش حالة تالتة */
  function pmZScreen(retryJs, render) {
    pmZonesLight().then(function (D) {
      var e = document.getElementById('pmZList'); if (!e) return;
      try { render(D, e); } catch (er) { e.innerHTML = pmFail(er, retryJs); }
    }).catch(function (er) { var e = document.getElementById('pmZList'); if (e) e.innerHTML = pmFail(er, retryJs); });
  }
  window.pmZLRefresh = function () {
    window.__pmZLD = null; window.__pmZL = null; window.__pmZLCached = 0; _pmZLBg = 0;
    try { sessionStorage.removeItem('pmZL_s'); } catch (e) { }
    return pmZonesLight();
  };
  window.pmRetry = function () {
    try { window.pmZLRefresh(); } catch (e) { }
    var v = window.__pmView || null;
    if (v && typeof window[v.f] === 'function') { try { window[v.f].apply(null, v.a || []); return; } catch (e2) { } }
    try { location.reload(); } catch (e3) { }
  };
  /* حارس السكيليتون: أي «...» أو «بيتم التحميل» يقعد أكتر من المدة بيتحول لرسالة + زرار.
     1073: الخريطة ٣٠ ثانية بدل ١٨ (كان بيضرب على خريطة فعلاً بتتحمّل على موبايل)، والقوائم ٢٠ بدل ١٢.
     فيه إعادة تصفير عند أي تقدّم حقيقي (رسم/وصول بيانات) — بس فيه سقف مطلق ٤٥ ثانية
     مش بيتصفّر، فمنطقة مش بتوصل أبداً لازم تطلّع الرسالة مهما حصل. */
  (function () {
    var seen = {}, born = {}, LIMIT = 20000, MAPLIM = 30000, ABS = 45000;
    function keyOf(el) { return el.id || 'skel'; }
    function sweep() {
      try {
        var m = document.getElementById('premModal');
        if (!m || m.classList.contains('hidden')) { seen = {}; return; }
        var now = Date.now(), live = [], found = [];
        var zl = document.getElementById('pmZList');
        if (zl && zl.children.length === 1) {
          var c0 = zl.firstElementChild;
          if (c0 && /^\s*(\.{3}|بيتم تحميل)/.test(c0.textContent || '')) { found.push({ k: 'zl', n: c0, map: 0 }); live.push('zl'); }
        }
        var mw = document.getElementById('mapWrap');
        if (mw && mw.children.length === 1) {
          var c1 = mw.firstElementChild;
          if (c1 && /^\s*(\.{3}|بيتم تحميل)/.test(c1.textContent || '')) { found.push({ k: 'map', n: c1, map: 1 }); live.push('map'); }
        }
        var cnt = m.querySelectorAll('[id^="pmCnt-"]');
        for (var i = 0; i < cnt.length; i++) {
          var el = cnt[i];
          if ((el.textContent || '').trim() !== '...') continue;
          var kk = keyOf(el); live.push(kk); found.push({ k: kk, n: el, map: 0, cnt: 1 });
        }
        found.forEach(function (o) {
          if (!seen[o.k]) seen[o.k] = now;
          if (!born[o.k]) born[o.k] = now;
          if ((now - seen[o.k]) < (o.map ? MAPLIM : LIMIT) && (now - born[o.k]) < ABS) return;
          if (o.n.__pmStuck) return;
          o.n.__pmStuck = 1;
          if (o.cnt) { o.n.textContent = '—'; return; }
          var box = document.createElement('div');
          box.className = 'pmSkelFail';
          box.style.cssText = C + ';text-align:center';
          box.innerHTML = '<div style="font-weight:900;color:#ffb27d;font-size:13.5px">البيانات اتأخرت</div>'
            + '<div style="font-size:12px;color:#cbd5e1;margin-top:4px;line-height:1.8">السيرفر بيرد ببطء. اضغط «حاول تاني» — مش محتاج تقفل التطبيق.</div>'
            + '<button type="button" onclick="try{window.pmRetry()}catch(e){}" style="margin-top:9px;width:100%;background:#c9a24a;border:0;border-radius:10px;padding:10px;font-weight:900;color:#0b1626">حاول تاني</button>';
          if (o.map) { try { o.n.parentNode.appendChild(box); o.n.__pmNote = 1; } catch (e) { } }
          else { try { o.n.replaceWith(box); } catch (e) { } }
        });
        Object.keys(seen).forEach(function (k) { if (live.indexOf(k) < 0) { delete seen[k]; delete born[k]; } });
        Object.keys(born).forEach(function (k) { if (live.indexOf(k) < 0) delete born[k]; });
      } catch (e) { }
    }
    try { window.__pmSkelReset = function () { seen = {}; }; } catch (eR) { }
    setInterval(sweep, 1000);
    try { document.addEventListener('visibilitychange', function () { seen = {}; }); } catch (e) { }
  })();

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function root() { var m = document.getElementById('premModal'); if (!m) { m = document.createElement('div'); m.id = 'premModal'; m.className = 'hidden'; m.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#0b1626;overflow:auto;direction:rtl;color:#fff;font-family:inherit'; document.body.appendChild(m); } return m; }
  var C = 'background:#13233b;border:1px solid #c9a24a55;border-radius:16px;padding:14px;margin:10px 0';
  var I = 'width:100%;padding:10px;border-radius:10px;border:1px solid #c9a24a66;background:#0b1626;color:#fff;margin:4px 0;font-size:14px';
  var B = 'background:linear-gradient(90deg,#c9a24a,#e6c36a);color:#0b1626;font-weight:900;border:0;border-radius:12px;padding:10px 16px;cursor:pointer;font-size:14px';
  var B2 = 'background:#1d3354;color:#e6c36a;font-weight:800;border:1px solid #c9a24a66;border-radius:12px;padding:9px 14px;cursor:pointer;font-size:13px';
  /* v406 (طلب المالك ١٠ ديسمبر ٩:١٤م): كل كارت لازم يكون فيه سطر «اضغط للدخول» — بيتضاف تلقائي لأي كارت ناقص */
  function pmEnsureCTA(scope) {
    try {
      var cards = scope.querySelectorAll('.pmCat,.pmZCard');
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        if (/اضغط لل/.test(c.textContent)) continue;
        var d = document.createElement('div');
        d.className = 'pmCta';
        d.textContent = '◀ اضغط للدخول';
        (c.querySelector('.pmZBody') || c).appendChild(d);
      }
    } catch (e) { }
  }
  function shell(inner, title) {
    /* v455 (بلاغ المراجع ١١ ديسمبر): شيت «سوهاج» كان بيفضل فوق الخريطة الذهبية — بنقفله مع أي شاشة بريميوم */
    try { var _sm = document.getElementById('sohagModal'); if (_sm && _sm.style.display !== 'none') { _sm.style.display = 'none'; document.body.style.overflow = ''; } } catch (eS) { }
    var ov = document.getElementById('pmZoomOv'); if (ov) ov.remove(); var m = root(); m.classList.remove('hidden'); document.body.style.overflow = 'hidden'; m.innerHTML = '<div style="max-width:560px;margin:0 auto;padding:14px"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:nowrap"><div style="font-weight:900;font-size:20px;color:#e6c36a;display:flex;align-items:center;gap:7px;flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8l4 4 5-6 5 6 4-4-1.5 11h-15z"/></svg> ' + esc(title || 'الخدمات الذهبية') + '</div><button onclick="pmBackBtn()" style="' + B2 + ';flex:0 0 auto">' + (pmStack.length > 0 ? 'رجوع' : 'إغلاق ') + '</button></div><div id="premBody">' + inner + '</div></div>'; pmEnsureCTA(m); setTimeout(function () { try { pmEnsureCTA(m); } catch (e) { } }, 500); }
  /* v358: أي رسالة خطأ إنجليزية تتحول لرسالة عربية واحدة + زرار محاولة */
  function pmAr(t) { t = String(t == null ? '' : t); if (/[A-Za-z]{3,}/.test(t) && !/[\u0600-\u06FF]/.test(t)) return 'تعذّر تحميل البيانات. جرّب تاني'; return t; }
  function msg(t, ok) { var e = document.getElementById('premMsg'); if (!e) return; e.style.color = ok ? '#6ee7b7' : '#fca5a5'; var _raw = String(t == null ? '' : t); var _en = /[A-Za-z]{3,}/.test(_raw) && !/[\u0600-\u06FF]/.test(_raw); if (ok) { e.textContent = _raw; return; } e.textContent = pmAr(_raw); if (_en) { var b = document.createElement('button'); b.textContent = 'حاول تاني'; b.style.cssText = 'margin-right:8px;background:#c9a24a;color:#0b1728;border:0;border-radius:8px;padding:3px 10px;font:800 11px Cairo,sans-serif;cursor:pointer'; b.onclick = function () { try { if (window.pmReg && window.__pmReg) { } } catch (x) { } location.reload(); }; e.appendChild(document.createTextNode(' ')); e.appendChild(b); } }
  window.premClose = function () { var m = root(); if (m.classList.contains('hidden')) return; window.__pmCloseSeq = (window.__pmCloseSeq || 0) + 1; var sq = window.__pmCloseSeq; window.premSnd('gateclose'); var d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:10002;pointer-events:none;display:flex;transition:opacity .3s'; d.innerHTML = '<div style="flex:1;background:linear-gradient(105deg,#0d1a30,#16294a);border-left:2px solid #e6c36a;animation:pmDoorLIn .6s cubic-bezier(.7,0,.3,1) forwards"></div>' + '<div style="flex:1;background:linear-gradient(255deg,#0d1a30,#16294a);border-right:2px solid #e6c36a;animation:pmDoorRIn .6s cubic-bezier(.7,0,.3,1) forwards"></div>'; document.body.appendChild(d); setTimeout(function () { d.style.opacity = '0'; setTimeout(function () { d.remove(); }, 320); if (window.__pmCloseSeq === sq) { m.classList.add('hidden'); document.body.style.overflow = ''; } }, 620); };
  /* زر الرجوع في أندرويد: يرجع شاشة واحدة داخل بريميوم، وميخرجش من التطبيق غير من الجذر */
  var pmStack = [], pmNavSilent = false;
  /* 896: كشف نية الرجوع من نص الزرار — قبل تنفيذ أي شاشة */
  try {
    document.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('button,a') : null;
      if (!b) return;
      var m = root(); if (!m || m.classList.contains('hidden')) return;
      var tx = (b.textContent || '').replace(/\s+/g, ' ').trim();
      if (/^(رجوع|إغلاق)/.test(tx)) { window.__pmUpIntent = 1; setTimeout(function () { window.__pmUpIntent = 0; }, 0); }
    }, true);
  } catch (e) { }
  /* v317: أسماء العرض الجديدة للمستثمر الصغير في كل الشاشات (قرار المالك ٩ ديسمبر ١٢:٠٢ص) — الداتا زي ما هي */
  var PM_NAME = { 'المستثمر الصغير القديم': 'المستثمر الصغير', 'المستثمر الصغير الجديد': 'شريط المستثمر الصغير' };
  window.PM_NAME = PM_NAME;
  function pmReg(fn) {
    if (pmNavSilent) return;
    /* 896: لو الضغطة كانت «رجوع» (زرار لفوق) → بنشيل مستوى بدل ما نضيف مستوى. */
    if (window.__pmUpIntent) { try { if (pmStack.length) pmStack.pop(); } catch (e0) { } return; }
    pmStack.push(fn); try { history.pushState({ pmK: pmStack.length }, ''); } catch (e) { }
  }
  function pmReset() { pmStack = []; try { history.pushState({ pmR: 1 }, ''); } catch (e) { } }
  function pmBack(ev) {
    var m = root(); if (!m || m.classList.contains('hidden')) return false;
    if (ev && ev.__pmHandled) return true;
    if (ev) ev.__pmHandled = true;
    pmNavSilent = true;
    try {
      if (pmStack.length > 1) { pmStack.pop(); pmStack[pmStack.length - 1](); }
      else if (pmStack.length === 1) { pmStack.pop(); if (tok && me) dash(); else landing(); }
      else { window.premClose(); }
    } finally { pmNavSilent = false; }
    return true;
  }
  window.__pmBack = pmBack;
  window.pmBackBtn = function () {
    /* 896: ممنوع history.back() من كود التطبيق — كان بيطلّع المستخدم بره الموقع (about:blank). */
    try { if (pmStack.length > 0) { pmBack(); return; } } catch (e) { }
    try { window.premClose(); } catch (e) { }
  };
  /* 895: «رجوع» من أي شاشة لفوق لازم يـpop من الـstack مش يـpush.
     قبل كده: زرار «رجوع» جوه قايمة المجاورات كان بينفّذ pmLandGrade اللي بتعمل pmReg → الـstack يبقى
     [group, grade, list, zone, grade]، فأول رجوع بعدها بينفّذ العنصر اللي قبله = premGoZone(0) → الخريطة على مجاورة ٣. */
  window.__pmUpTo = function (marker, fn) {
    try { while (pmStack.length && String(pmStack[pmStack.length - 1]).indexOf(marker) === -1) pmStack.pop(); } catch (e) { }
    pmNavSilent = true;
    try { fn(); } finally { pmNavSilent = false; }
  };
  window.addEventListener('popstate', function (e) {
    var m = root();
    var open = m && !m.classList.contains('hidden');
    if (!open) return;                       /* القسم مقفول — المتصفح حر */
    try { history.pushState({ pmK: pmStack.length || 1 }, ''); } catch (e0) { }  /* sentinel: نفضل في الصفحة */
    pmBack(e);
  });
  function fmt(s) { s = Math.max(0, s); var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), mi = Math.floor(s % 3600 / 60), se = s % 60; return d + ' يوم ' + h + ' ساعة ' + mi + ' دقيقة ' + se + ' ثانية'; }
  window.premOpen = function () { window.__pmCloseSeq = (window.__pmCloseSeq || 0) + 1; pmReset(); if (tok && me) { dash(); setTimeout(function(){try{window.premDeepLink();}catch(e){}},400); return; } var _st = null; try { var _exp = Number(localStorage.getItem('prem_remember_until') || 0); if (_exp && _exp < Date.now()) { localStorage.removeItem('prem_tok'); localStorage.removeItem('prem_remember_until'); } _st = localStorage.getItem('prem_tok') || sessionStorage.getItem('prem_tok'); } catch (e) { } if (_st) { tok = _st; landing(); msg('...', true);
    (function () { var _done = false;
      /* v390: الـAPI بيعمل قفزات ٧–١٤ ثانية — مهلة ٨ ثواني كانت بتطرد المشترك لشاشة الدخول وهو شغال.
         بقى: محاولتين × ١٢ ثانية، والخروج بس لما الخادم يقول إن التوكن منتهي */
      var _tries = 0, _to = null;
      /* 946: مسار واحد لمسح التوكن — out(). _hard بيمسح بس لما الخادم نفسه يقول إن التوكن منتهي. */
      function _hard() { if (_done) return; _done = true; clearTimeout(_to); try { out('انتهت الجلسة، سجّل دخول تاني'); } catch (e) { tok = null; me = null; landing(); } }
      function _soft() { if (_done) return; _done = true; clearTimeout(_to); landing(); msg('تعذّر الاتصال بالخادم — اضغط «دخول» وجرّب تاني'); }
      function _ok(m) { if (_done) return; _done = true; clearTimeout(_to); me = m; try { offset = pmOffFrom(m && m.server_now); } catch (e) { } try { if (localStorage.getItem('prem_remember_until')) localStorage.setItem('prem_remember_until', String(Date.now() + PM_REMEMBER_DAYS * 864e5)); } catch (e) { } dash(); setTimeout(function () { try { window.premDeepLink(); } catch (e) { } }, 400); }
      function _attempt() {
        _tries++;
        _to = setTimeout(function () { if (_done) return; if (_tries < 2) { _attempt(); return; } _soft(); }, 12000);
        rpc('prem_me', { p_token: tok }).then(function (m) { _ok(m); }).catch(function (e) {
          clearTimeout(_to); if (_done) return;
          var _c = e && e.code;
          if (_c === 'SUB_EXPIRED' || _c === 'SESSION_LOST' || _c === 'BAD_TOKEN' || _c === 'SUB_NOT_FOUND') { _hard(); return; }
          if (_tries < 2) { _attempt(); return; }
          _soft();
        });
      }
      _attempt();
    })(); return; } landing(); };

  /* Premium landing: animated entrance + animated example under each upcoming service. CSS only, no network. Examples show masked (blurred) placeholders, no real plot id or area. */
  function premCss() { if (document.getElementById('premAnimCss')) return; var st = document.createElement('style'); st.id = 'premAnimCss'; st.textContent =
    '@keyframes pmIn{from{opacity:0;transform:translateY(18px) scale(.97)}to{opacity:1;transform:none}}' +
    '@keyframes pmZoom{0%{transform:scale(.3) rotate(-8deg);opacity:0;filter:blur(8px)}55%{transform:scale(1.1);opacity:1;filter:blur(0)}100%{transform:scale(1)}}' +
    '@keyframes pmRing{0%{transform:scale(.6);opacity:.9}100%{transform:scale(2.6);opacity:0}}' +
    '@keyframes pmOut{0%,70%{opacity:1}100%{opacity:0;visibility:hidden}}' +
    '@keyframes pmTxt{from{opacity:0;transform:translateY(12px);letter-spacing:6px}to{opacity:1;transform:none;letter-spacing:0}}' +
    '@keyframes pmGlow{0%,100%{box-shadow:0 0 12px 1px #c9a24a55}50%{box-shadow:0 0 30px 6px #e6c36aaa}}' +
    '@keyframes pmPop{0%,8%{opacity:0;transform:scale(.2)}18%,100%{opacity:1;transform:scale(1)}}' +
    '@keyframes pmDrop{0%,10%{transform:translateY(-46px);opacity:0}30%{transform:translateY(0);opacity:1}38%{transform:translateY(-8px)}46%,100%{transform:translateY(0);opacity:1}}' +
    '@keyframes pmFade{0%,35%{opacity:0;transform:translateY(8px)}50%,100%{opacity:1;transform:none}}' +
    '@keyframes pmLine{0%{width:0}60%,100%{width:100%}}' +
    '@keyframes pmPulse{0%{transform:scale(.4);opacity:.8}100%{transform:scale(1.6);opacity:0}}' +
    '@keyframes pmBub{0%,10%{opacity:0;transform:translateY(10px)}25%,100%{opacity:1;transform:none}}' +
    '.pmSvc{animation:pmIn .6s ease both;border:1px solid #c9a24a44;border-radius:14px;background:linear-gradient(135deg,#13233b,#1a3050);margin:10px 0;overflow:hidden}' +
    '.pmHd{display:flex;align-items:center;gap:10px;padding:11px 12px;font-weight:800;font-size:15px;color:#fff}.pmHd b{font-size:22px}' +
    '.pmSt{position:relative;height:118px;margin:0 10px 10px;border-radius:10px;background:#0b1626;border:1px solid #ffffff12;overflow:hidden;direction:rtl}' +
    '.pmCell{position:absolute;width:18px;height:14px;border:1px solid #6b7fa3;border-radius:2px;background:#16294a;animation:pmPop 4.2s infinite both}' +
    '.pmTag{position:absolute;right:10px;bottom:8px;padding:3px 9px;border-radius:99px;background:#e6c36a;color:#0b1626;font-weight:900;font-size:12px}' +
    '@media (prefers-reduced-motion:reduce){.pmSvc,.pmCell,.pmTag,.pmSt *{animation:none!important;opacity:1!important}}';
    document.head.appendChild(st); }
  function pmScene(k) {
    if (k === 'map') { var h = '', r, c; for (r = 0; r < 6; r++) for (c = 0; c < 10; c++) h += '<i class="pmCell" style="left:' + (14 + c * 26) + 'px;top:' + (10 + r * 17) + 'px;animation-delay:' + ((r * 10 + c) * 0.045).toFixed(2) + 's"></i>'; return h + '<div class="pmTag" style="animation:pmFade 4.2s infinite both">الخريطة بالقطع والأرقام</div>'; }
    if (k === 'loc') return '<div style="position:absolute;left:30%;top:42px;width:70px;height:46px;border:2px solid #c9a24a;border-radius:4px;background:#c9a24a22"></div><div style="position:absolute;left:calc(30% + 28px);top:8px;font-size:30px;animation:pmDrop 4.2s infinite both"></div><div style="position:absolute;left:calc(30% + 35px);top:80px;width:16px;height:16px;margin-left:-8px;border-radius:50%;border:2px solid #e6c36a;animation:pmPulse 2.1s infinite"></div><div class="pmTag" style="animation:pmFade 4.2s infinite both">المنطقة · قطعة <span style="filter:blur(5px);display:inline-block">000</span></div>';
    if (k === 'spec') return '<div style="position:absolute;right:14px;top:12px;left:14px;font-size:13px;line-height:2;color:#e2e8f0"><div style="animation:pmFade 4.2s infinite both"><span style="color:#94a3b8">المنطقة:</span> <span style="filter:blur(5px);display:inline-block">مجاورة 00</span></div><div style="animation:pmFade 4.2s .5s infinite both"><span style="color:#94a3b8">رقم القطعة:</span> <span style="filter:blur(5px);display:inline-block">000</span></div><div style="animation:pmFade 4.2s 1s infinite both"><span style="color:#94a3b8">المساحة:</span> <b style="color:#e6c36a;filter:blur(5px);display:inline-block">000.00 م²</b></div></div>';
    if (k === 'gmap') return '<div style="position:absolute;inset:0;background:repeating-linear-gradient(0deg,#ffffff0a 0 1px,transparent 1px 22px),repeating-linear-gradient(90deg,#ffffff0a 0 1px,transparent 1px 22px)"></div><svg viewBox="0 0 300 118" style="position:absolute;inset:0;width:100%;height:100%"><path d="M30 95 C90 90 110 40 170 55 S250 30 270 24" fill="none" stroke="#e6c36a" stroke-width="3" stroke-dasharray="320" stroke-dashoffset="320" stroke-linecap="round"><animate attributeName="stroke-dashoffset" values="320;0;0;320" keyTimes="0;.55;.9;1" dur="4.2s" repeatCount="indefinite"/></path></svg><div style="position:absolute;left:18px;top:80px;font-size:20px"></div><div style="position:absolute;right:20px;top:4px;font-size:26px;animation:pmDrop 4.2s infinite both"></div><div class="pmTag" style="animation:pmFade 4.2s infinite both">اتجاهات للقطعة على خرائط جوجل</div>';
    if (k === 'doc') return '<div style="position:absolute;right:50%;margin-right:-60px;top:10px;width:120px;height:98px;background:#f8fafc;border-radius:6px;padding:10px 10px"><div style="height:6px;background:#0b1626;border-radius:3px;margin-bottom:9px;animation:pmLine 4.2s infinite both"></div><div style="height:4px;background:#94a3b8;border-radius:3px;margin:7px 0;animation:pmLine 4.2s .3s infinite both"></div><div style="height:4px;background:#94a3b8;border-radius:3px;margin:7px 0;animation:pmLine 4.2s .6s infinite both"></div><div style="height:4px;background:#94a3b8;border-radius:3px;margin:7px 0;width:70%;animation:pmLine 4.2s .9s infinite both"></div><div style="position:absolute;left:10px;bottom:8px;font-size:18px;animation:pmFade 4.2s infinite both"></div></div><div class="pmTag" style="animation:pmFade 4.2s infinite both">عقد جاهز للطباعة</div>';
    return '<div style="position:absolute;right:14px;top:14px;max-width:70%;padding:7px 11px;border-radius:12px 12px 2px 12px;background:#1d3354;color:#fff;font-size:13px;animation:pmBub 4.2s infinite both">عايز أعاين قطعة</div><div style="position:absolute;left:14px;top:60px;max-width:70%;padding:7px 11px;border-radius:12px 12px 12px 2px;background:#e6c36a;color:#0b1626;font-weight:800;font-size:13px;animation:pmBub 4.2s 1.2s infinite both">تمام، هنحدد معاد المعاينة</div>';
  }

  /* Premium infographic (animated, scroll-triggered): six services, one short benefit line each. No prices, no plot ids, no figures. */
  function premObs() {
    var els = document.querySelectorAll('#premModal .pmRv'); if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('pmOn'); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('pmOn'); io.unobserve(x.target); } }); }, { threshold: 0.25 });
    els.forEach(function (e) { io.observe(e); });
    /* v43: شبكة أمان — أي كارت .pmRv لسه مخفي بعد 1.2 ثانية يظهر فورًا. كان بيقفل opacity:0 والمحتوى يختفي لو الأنيميشن/المراقب اتأخر على الموبايل */
    clearTimeout(window.__pmObsT);
    window.__pmObsT = setTimeout(function () {
      var rest = document.querySelectorAll('#premModal .pmRv:not(.pmOn)');
      rest.forEach(function (e) { e.classList.add('pmOn'); });
    }, 1200);
  }
  function pmWords(t, d0) { return t.split(' ').map(function (w, n) { return '<span class="pmW" style="animation-delay:' + (d0 + n * 0.16).toFixed(2) + 's">' + w + '</span>'; }).join(' '); }
  function premInfo() {
    if (!document.getElementById('premInfCss')) { var st = document.createElement('style'); st.id = 'premInfCss'; st.textContent =
      '.pmRv{opacity:0;transform:translateY(18px)}.pmRv.pmOn{animation:pmIn .7s var(--d,0s) ease both}' +
      '.pmW{display:inline-block;opacity:0}.pmOn .pmW{animation:pmWord .55s ease both}' +
      '@keyframes pmWord{from{opacity:0;transform:translateY(10px);filter:blur(4px)}to{opacity:1;transform:none;filter:blur(0)}}' +
      '@keyframes pmFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}' +
      '@keyframes pmSwing{0%,100%{transform:rotate(-10deg)}50%{transform:rotate(10deg)}}' +
      '@keyframes pmSpin{0%{transform:rotate(0)}60%,100%{transform:rotate(360deg)}}' +
      '@keyframes pmBeat{0%,100%{transform:scale(1)}50%{transform:scale(1.18)}}' +
      '@keyframes pmDraw{from{stroke-dashoffset:var(--l)}to{stroke-dashoffset:0}}' +
      '@keyframes pmShine{from{transform:translateX(-140%) skewX(-18deg)}to{transform:translateX(260%) skewX(-18deg)}}' +
      '.pmIc{display:inline-block}.pmOn .pmIc.a1{animation:pmFloat 2.6s infinite}.pmOn .pmIc.a2{animation:pmBeat 2s infinite}.pmOn .pmIc.a3{animation:pmSwing 2.4s infinite}.pmOn .pmIc.a4{animation:pmSpin 4s infinite}.pmOn .pmIc.a5{animation:pmFloat 3s infinite}.pmOn .pmIc.a6{animation:pmBeat 2.4s infinite}' +
      '.pmTile{position:relative;overflow:hidden}.pmOn.pmTile::after{content:"";position:absolute;top:0;bottom:0;width:40%;background:linear-gradient(90deg,transparent,#e6c36a22,transparent);animation:pmShine 1.4s var(--d,0s) ease both}' +
      '.pmPath{stroke-dasharray:var(--l);stroke-dashoffset:var(--l)}.pmOn .pmPath{animation:pmDraw 2.2s .3s ease forwards}' +
      '@media (prefers-reduced-motion:reduce){.pmRv,.pmW{opacity:1!important;transform:none!important;animation:none!important}.pmPath{stroke-dashoffset:0!important;animation:none!important}.pmIc{animation:none!important}}';
      document.head.appendChild(st); }
    var T = [['', 'الخريطة المتطورة', 'شوف المدينة بالقطع وأرقامها'], ['', 'موقع القطعة', 'اكتب الرقم والمنطقة وشوف مكانها'], ['', 'مواصفات القطعة', 'بيانات القطعة في مكان واحد'], ['', 'جوجل ماب', 'اتجاهات للقطع والمعالم'], ['', 'نماذج العقود', 'نماذج جاهزة للطباعة'], ['', 'استشارة ومعاينة', 'اطلب استشارة أو معاينة']];
    var tiles = T.map(function (x, n) { var d = (0.5 + n * 0.35).toFixed(2); return '<div class="pmRv pmTile" style="--d:' + d + 's;background:linear-gradient(160deg,#16294a,#0f1d33);border:1px solid #c9a24a55;border-radius:14px;padding:14px 8px 12px;text-align:center;z-index:1"><div style="width:52px;height:52px;margin:6px auto 8px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#2a4470,#0b1626);border:1.5px solid #e6c36a;display:flex;align-items:center;justify-content:center;font-size:25px"><span class="pmIc a' + (n + 1) + '">' + x[0] + '</span></div><div style="font-weight:900;font-size:13.5px;color:#e6c36a;margin-bottom:4px">' + pmWords(x[1], +d + 0.2) + '</div><div style="font-size:12px;line-height:1.7;color:#cbd5e1">' + pmWords(x[2], +d + 0.6) + '</div></div>'; }).join('');
    var path = '<svg viewBox="0 0 100 300" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0"><path class="pmPath" style="--l:420" d="M25 18 C60 40 40 70 75 92 C40 118 60 146 25 168 C60 192 40 222 75 246 C45 266 55 280 50 292" fill="none" stroke="#e6c36a88" stroke-width="1.6" stroke-dasharray="420" stroke-linecap="round"/></svg>';
    return '<div class="pmRv" id="pmInfo" style="margin:18px 0 6px;padding:16px 12px 14px;border-radius:18px;background:radial-gradient(circle at 50% 0%,#1b3358,#0b1626 70%);border:1px solid #c9a24a88"><div style="text-align:center;margin-bottom:16px"><div class="pmIc a1" style="font-size:30px"></div><div style="font-weight:900;font-size:19px;color:#e6c36a;margin-top:2px">' + pmWords('الخدمات الذهبية', 0.2) + '</div><div style="margin:8px auto 0;width:120px;height:2px;background:linear-gradient(90deg,transparent,#e6c36a,transparent)"></div><div style="font-size:12px;color:#94a3b8;margin-top:8px">' + pmWords('ست خدمات للمشتركين فقط، بأسم مستخدم وكلمة سر', 0.9) + '</div></div><div style="position:relative"><div style="display:grid;grid-template-columns:1fr 1fr;gap:16px 10px;position:relative">' + tiles + '</div></div></div>';
  }
  function premSoon(noIntro) {
    premCss();
    var S = [['', 'الخريطة المتطورة', 'map'], ['', 'تحديد موقع أي قطعة بالرقم والمنطقة', 'loc'], ['', 'معرفة مواصفات القطعة', 'spec'], ['', 'مواقع جوجل ماب للمعالم والقطع', 'gmap'], ['', 'نماذج عقود جاهزة للطباعة', 'doc'], ['', 'طلب استشارة أو معاينة', 'chat']];
    var intro = '<div id="pmIntro" style="position:fixed;inset:0;z-index:10000;background:radial-gradient(circle at 50% 45%,#16294a,#070d18);display:flex;flex-direction:column;align-items:center;justify-content:center;animation:pmOut 2.4s ease forwards;pointer-events:none"><div style="position:relative;width:120px;height:120px;display:flex;align-items:center;justify-content:center"><i style="position:absolute;inset:0;border-radius:50%;border:2px solid #e6c36a;animation:pmRing 1.4s .2s ease-out"></i><i style="position:absolute;inset:0;border-radius:50%;border:2px solid #e6c36a;animation:pmRing 1.4s .6s ease-out"></i><div style="font-size:58px;animation:pmZoom .9s ease both,pmGlow 1.6s .9s infinite;border-radius:50%;width:104px;height:104px;display:flex;align-items:center;justify-content:center;background:#0b1626;border:2px solid #c9a24a"></div></div><div style="margin-top:22px;font-weight:900;font-size:26px;color:#e6c36a;animation:pmTxt .9s .5s ease both">الخدمات الذهبية</div><div style="margin-top:6px;font-size:14px;color:#cbd5e1;animation:pmTxt .9s .8s ease both">مستوى أعلى من المعرفة بالمدينة</div></div>';
    setTimeout(premObs, 120);
    return (noIntro ? '' : intro) + premInfo() +
      S.map(function (x, n) { return '<div class="pmSvc" style="animation-delay:' + (1.6 + n * 0.18).toFixed(2) + 's"><div class="pmHd"><b>' + x[0] + '</b><span>' + x[1] + '</span></div><div class="pmSt">' + pmScene(x[2]) + '</div></div>'; }).join('');
  }
  function landing() { setTimeout(pmShowLeft, 60);
    shell('<div style="' + C + '"><div style="background:#2a1f0a;border:1px solid #c9a24a66;border-radius:12px;padding:10px 12px;margin-bottom:10px;font-size:13.5px;line-height:1.75;color:#f3e6c8"><div style="font-weight:900;color:#e6c36a;margin-bottom:4px">قبل ما تدخل</div><div>• الحساب مربوط بجهاز واحد. لو غيّرت الموبايل أو مسحت بيانات المتصفح، كلّم الإدارة على <span dir="ltr" style="font-weight:800">01112303616</span> لفك الربط.</div><div>• ٥ محاولات باسورد غلط بتقفل الحساب ١٠ دقايق.</div><div>• متشاركش بيانات الحساب؛ الدخول من جهاز تاني بيقفل الحساب.</div></div><div style="font-weight:900;margin-bottom:6px">دخول المشتركين</div><input id="pu" placeholder="اسم المستخدم" autocomplete="username" style="' + I + '"><div style="position:relative"><input id="pp" type="password" placeholder="كلمة السر" autocomplete="current-password" style="' + I + ';padding-left:44px"><button type="button" id="ppEye" onclick="premEye()" aria-label="إظهار كلمة السر" style="position:absolute;left:8px;top:50%;transform:translateY(-50%);background:none;border:0;color:#c9a24a;cursor:pointer;padding:4px;line-height:0"><svg id="ppEyeIc" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg></button></div><div id="pmLeft" style="margin-top:8px;font-size:13px;color:#cbd5e1;min-height:18px"></div><div style="display:flex;align-items:center;gap:7px;margin-top:9px;font-size:12.5px;color:#93a7c2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#c9a24a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex:0 0 auto"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg><span>الجلسة محفوظة على الجهاز طول مدة الاشتراك</span></div><button onclick="premLogin()" style="' + B + ';width:100%;margin-top:6px">دخول</button><div id="premMsg" style="margin-top:8px;font-size:13px"></div></div>' +
      (SHOW_PLANS ? '<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px">اشترك في الخدمات الذهبية</div><div id="plans" style="font-size:13px;color:#cbd5e1">...</div><div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-top:10px;flex-wrap:wrap"><span style="font-size:12px;color:#cbd5e1">حوّل على محفظة الإدارة:</span><b id="pmPayNum" style="direction:ltr;unicode-bidi:embed;font-size:17px;font-weight:900;color:#e6c36a;letter-spacing:1px">01112303616</b><button type="button" onclick="premCopyNum()" aria-label="نسخ الرقم" style="background:#c9a24a22;border:1px solid #c9a24a88;color:#e6c36a;border-radius:10px;padding:5px 9px;cursor:pointer;line-height:0"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/></svg></button></div><div id="pmCopyMsg" style="text-align:center;font-size:11.5px;color:#4ade80;font-weight:800;margin-top:4px;height:14px"></div><button onclick="premSub()" style="' + B2 + ';width:100%;margin-top:8px">اطلب اشتراك</button></div>' : '') +
      premSoon(true)); /* المالك ٣ ديسمبر ٥:٠٤م: خطة الأسعار تحت اليوزر والباسورد على طول، وبلوك «قريبا» والمميزات بعدها */
    setTimeout(premObs, 400); var __pmM = document.getElementById('premModal'); if (__pmM) __pmM.addEventListener('scroll', function () { premObs(); }, { passive: true }); /* كروت المميزات تظهر مع التمرير جوه المودال */
    if (SHOW_PLANS) new Promise(function (_r0) { setTimeout(_r0, 1200); }).then(function () { return rpc('prem_plans_public'); }).then(function (p) { /* v362: أسعار الخطط بعد ما شاشة الدخول تبقى جاهزة */ p = stagePlans(p); var e = document.getElementById('plans'); if (!e) return; e.innerHTML = p.length ? p.map(function (x) { return '<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed #ffffff22"><span>' + esc(x.name) + ' (' + x.days + ' يوم)</span><b style="color:#e6c36a">' + (x.price_egp == null ? '' : esc(x.price_egp) + ' جنيه') + '</b></div>'; }).join('') : 'الأسعار قريبًا'; window._premPlans = p; }).catch(function () {
      /* 922: لما نداء الأسعار يفشل كان بيسيب «...» للأبد → بلوك 1225ب بيحوّلها «بيتم التحديث…»
         وشريط «بيتم تحديث البيانات…» يفضل ثابت على اللوحة. بقى فيه رسالة واضحة. */
      try { var _e = document.getElementById('plans'); if (_e) _e.innerHTML = '<div style="color:#fca5a5;font-size:12.5px;line-height:1.9">الأسعار مش متاحة دلوقتي — حدّث الصفحة بعد شوية.</div>'; } catch (e0) { }
    });
  }

  /* v240: تنبيه الجهاز + عدّاد محاولات في المتصفح + تذكرني (من غير أي تعديل على دوال السيرفر) */
  var PM_MAX_FAILS = 5, PM_LOCK_MS = 10 * 60 * 1000, PM_REMEMBER_DAYS = 30;
  function pmFails() { try { return JSON.parse(localStorage.getItem('prem_fails') || '{}') || {}; } catch (e) { return {}; } }
  function pmSetFails(o) { try { localStorage.setItem('prem_fails', JSON.stringify(o)); } catch (e) { } }
  function pmLockLeft() { var f = pmFails(); if (!f.last || (f.count || 0) < PM_MAX_FAILS) return 0; var l = (f.last + PM_LOCK_MS) - Date.now(); return l > 0 ? l : 0; }
  function pmShowLeft() {
    var e = document.getElementById('pmLeft'); if (!e) return;
    var left = pmLockLeft();
    if (left > 0) { e.style.color = '#fca5a5'; e.textContent = 'الحساب مقفول مؤقتًا — جرّب بعد ' + Math.ceil(left / 60000) + ' دقيقة'; return; }
    var n = PM_MAX_FAILS - (pmFails().count || 0); if (n < 0) n = 0;
    e.style.color = n <= 2 ? '#fca5a5' : '#cbd5e1';
    e.textContent = 'فاضل لك ' + n + ' محاولات في الجلسة دي';
  }
  function pmPersist(t) {
    try {
      sessionStorage.setItem('prem_tok', t);
      localStorage.setItem('prem_tok', t); localStorage.setItem('prem_remember_until', String(Date.now() + PM_REMEMBER_DAYS * 864e5));
    } catch (e) { }
  }
  /* v502 (١٥ ديسمبر ٢٠٢٦): صفحة مفيهاش خانات #pu/#pp، فـ premLogin كانت بترمي
     Cannot read properties of null وزراير الدخول ماتعملش حاجة. بنبني نافذة دخول لو مش موجودة. */
  function pmLoginForm() {
    var o = document.getElementById('pmLoginOv');
    if (o) { o.style.display = 'flex'; try { document.getElementById('pu').focus(); } catch (e) { } return; }
    o = document.createElement('div');
    o.id = 'pmLoginOv';
    o.style.cssText = 'position:fixed;inset:0;z-index:10001;background:rgba(3,8,17,.88);display:flex;align-items:center;justify-content:center;padding:16px';
    o.innerHTML = '<div style="width:100%;max-width:340px;background:#0e1c34;border:1px solid #c9a24a88;border-radius:16px;padding:16px">'
      + '<div style="font-weight:900;color:#f2e3ac;font-size:16px;margin-bottom:10px">دخول الخريطة المتقدمة</div>'
      + '<input id="pu" type="text" autocomplete="username" placeholder="اسم المستخدم" style="width:100%;padding:10px;border-radius:10px;border:1px solid #35507a;background:#0b1626;color:#fff;margin-bottom:8px">'
      + '<input id="pp" type="password" autocomplete="current-password" placeholder="كلمة السر" style="width:100%;padding:10px;border-radius:10px;border:1px solid #35507a;background:#0b1626;color:#fff;margin-bottom:10px">'
      + '<div style="display:flex;gap:6px;align-items:center;color:#93a7c2;font-size:11.5px;margin-bottom:10px"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#c9a24a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex:0 0 auto"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg><span>الجلسة محفوظة على الجهاز</span></div>'
      + '<div id="pmLoginMsg" style="color:#ffb27d;font-size:12px;min-height:16px;margin-bottom:6px"></div>'
      + '<button type="button" onclick="premLogin()" style="width:100%;padding:11px;border-radius:10px;background:#e6c36a;color:#0b1626;font-weight:900;margin-bottom:6px">دخول</button>'
      + '<button type="button" onclick="document.getElementById(\'pmLoginOv\').style.display=\'none\'" style="width:100%;padding:9px;border-radius:10px;background:#1e293b;color:#cbd5e1;font-weight:800">إلغاء</button>'
      + '</div>';
    document.body.appendChild(o);
    try { document.getElementById('pu').focus(); } catch (e) { }
  }
  window.premLogin = function () {
    var _u = document.getElementById('pu'), _p = document.getElementById('pp');
    if (!_u || !_p) { pmLoginForm(); return; }
    var u = _u.value, p = _p.value; msg('...', true);
    var _left = pmLockLeft();
    if (_left > 0) { msg(''); pmShowLeft(); return; }
    rpc('prem_login_v2', { p_username: u, p_password: p, p_device: dev() }).then(function (r) {
      if (r.error) {
        if (r.error === 'BAD_LOGIN') { var f = pmFails(); f.count = (f.count || 0) + 1; f.last = Date.now(); pmSetFails(f); }
        else if (r.error === 'TOO_MANY_ATTEMPTS') { pmSetFails({ count: PM_MAX_FAILS, last: Date.now() }); }
        pmShowLeft();
        var e = new Error(ERR[r.error] || 'حصل خطأ'); e.code = r.error; throw e;
      }
      tok = r.token; offset = pmOffFrom(r.server_now);
      pmSetFails({ count: 0, last: 0 }); pmPersist(tok);
      /* 941: بعد الدخول لازم الصفحة تجيب الإعلانات بالتوكن الجديد بدل ما تفضل على حالة الزائر
         (بوابة السعر على الكروت + «لوكيشن القطعة» مخفي) لحد ما العميل يعمل refresh بنفسه. */
      try { sessionStorage.removeItem('__authFresh905'); } catch (eF) { }
      try { if (window.__freshAfterAuth905) { window.__freshAfterAuth905(); return; } } catch (eG) { }
      try { if (window.__priceRefresh) window.__priceRefresh(); } catch (eH) { } try { var _ov = document.getElementById('pmLoginOv'); if (_ov) _ov.style.display = 'none'; } catch (eO) { }
      return (r && r.me) ? r.me : rpc('prem_me', { p_token: tok }); /* v363: بيانات المشترك بقت جوه رد الدخول — توفير رحلة شبكة كاملة */
    }).then(function (m) { me = m; try { pmZonesLight(); } catch (e0) { } dash(); setTimeout(function(){try{window.premDeepLink();}catch(e){}},500); }).catch(function (e) { msg(e.message); });
  };
  function out(why) { clearInterval(timer); if (tok) rpc('prem_logout', { p_token: tok }).catch(function () { }); tok = null; me = null; window.__pmZL = null; try { sessionStorage.removeItem('pmZL_s'); } catch (e0) { } try { sessionStorage.removeItem('prem_tok'); localStorage.removeItem('prem_tok'); localStorage.removeItem('prem_remember_until'); sessionStorage.removeItem('sohag_intro'); sessionStorage.removeItem('sohag_sec_intro'); } catch (e) { } landing(); if (why) msg(why); }
  /* 1060: البوابة النهائية بعد ما إعادة المحاولة تفشل — رسالتين مختلفتين،
     ومسح التوكن في حالة SESSION_LOST بس. الاشتراك المنتهي مش جلسة ميتة. */
  function pmSessionGate(e) {
    var code = e && e.code;
    var txt = (code === 'SESSION_LOST') ? 'جلستك انتهت، سجّل دخول تاني'
      : (code === 'SUB_EXPIRED' ? 'اشتراكك انتهى'
        : ((e && e.message) || 'تعذّر الاتصال بالخادم — اضغط «دخول» وجرّب تاني'));
    try { clearInterval(timer); } catch (e0) { }
    if (code === 'SESSION_LOST') {
      tok = null; me = null; window.__pmZL = null;
      try { sessionStorage.removeItem('prem_tok'); } catch (e1) { }
      try { localStorage.removeItem('prem_tok'); localStorage.removeItem('prem_remember_until'); } catch (e2) { }
    }
    try { landing(); } catch (e3) { }
    try { msg(txt); } catch (e4) { }
  }
  /* 1060: مسابر للاختبار على اللايف — بتقرا نفس المسار اللي الشاشات بتستخدمه. */
  window.__pmRpcProbe = function (fn, a) {
    try {
      return rpcR(fn, a || {}, 15000, 2).then(function (v) { return { ok: true, kind: (v === null ? 'null' : typeof v) }; },
        function (e) { return { ok: false, code: (e && e.code) || null, msg: (e && e.message) || null }; });
    } catch (e) { return Promise.resolve({ ok: false, code: 'THROW', msg: String(e && e.message) }); }
  };
  window.__pmTokProbe = function (a) { try { return pmWithTok(a || { p_token: 'stale-token' }).p_token; } catch (e) { return null; } };
  window.premLogout = function () {
    /* 925: الخروج يمسح التوكن من sessionStorage و localStorage مع prem_remember_until */
    try { sessionStorage.removeItem('prem_tok'); } catch (e0) { }
    try { localStorage.removeItem('prem_tok'); localStorage.removeItem('prem_remember_until'); } catch (e1) { }
    try { if (window.__priceRefresh) window.__priceRefresh(); } catch (e2) { }
    try { setTimeout(function () { if (window.scrubGuestPrices) window.scrubGuestPrices(); }, 80); } catch (e3) { }
    out();
  };
  function pmDashCss() { if (document.getElementById('pmDashCss')) return; var st = document.createElement('style'); st.id = 'pmDashCss'; st.textContent = '/* v41: حركة الدخول بالحركة فقط من غير شفافية — المحتوى مايختفيش لو الأنيميشن اتأخر أو اتقطع على الموبايل */@keyframes pmDin{from{transform:translateY(16px) scale(.98)}to{transform:none}}.pmDC{animation:pmDin .55s cubic-bezier(.22,1,.36,1) both}@keyframes pmShim{to{background-position:-200% 0}}.pmShimT{background:linear-gradient(90deg,#9a7b34 0%,#f7e6ad 45%,#fff3c4 50%,#f7e6ad 55%,#9a7b34 100%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:pmShim 3.2s linear infinite}@keyframes pmSpin{to{transform:rotate(360deg)}}.pmRing{position:relative;width:54px;height:54px;flex:none;display:flex;align-items:center;justify-content:center}.pmRing::before{content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 0deg,#c9a24a00,#e6c36a,#c9a24a00 62%);animation:pmSpin 3.8s linear infinite}.pmRing::after{content:"";position:absolute;inset:2.5px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#223c66,#0b1626)}.pmRing>span{position:relative;z-index:1;display:flex}.pmHero{position:relative;overflow:hidden;border:1.5px solid transparent!important;background:linear-gradient(160deg,#1d3354,#0e1b2e) padding-box,linear-gradient(120deg,#e6c36a,#c9a24a22 40%,#e6c36a 60%,#c9a24a22) border-box!important}.pmAur{position:absolute;top:-80px;left:50%;transform:translateX(-50%);width:360px;height:180px;background:radial-gradient(closest-side,#e6c36a30,transparent);pointer-events:none}@keyframes pmPulse{0%,100%{box-shadow:0 0 0 0 #e6c36a00}50%{box-shadow:0 0 22px 2px #e6c36a22}}@keyframes pmFloatY{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}@keyframes pmSheen{0%{background-position:220% 0}100%{background-position:-120% 0}}.pmCard{animation:pmDin .55s cubic-bezier(.22,1,.36,1) both,pmPulse 4.6s ease-in-out infinite,pmFloatY 6.5s ease-in-out infinite}.pmSheen{background-image:linear-gradient(105deg,transparent 40%,#e6c36a14 50%,transparent 60%);background-size:250% 100%;animation:pmSheen 5.5s linear infinite;border-radius:inherit;pointer-events:none;position:absolute;inset:0}.pmChip{width:34px;height:34px;border-radius:10px;flex:none;display:inline-flex;align-items:center;justify-content:center;background:linear-gradient(140deg,#c9a24a33,#e6c36a14);border:1px solid #c9a24a55}.pmTiles{display:flex;gap:6px;margin-top:4px;position:relative}.pmTile{flex:1;background:#0b1626cc;border:1px solid #c9a24a55;border-radius:10px;padding:7px 2px 5px;text-align:center}.pmTN{color:#f2e3ac;font-weight:900;font-size:19px;font-variant-numeric:tabular-nums;line-height:1.15}.pmTL{color:#94a3b8;font-size:10.5px;margin-top:1px}.pmPlan{display:inline-block;padding:2px 10px;border-radius:999px;border:1px solid #c9a24a77;background:#c9a24a1a;color:#e6c36a;font-size:11px;font-weight:800}.pmHero{overflow:visible!important}@media (prefers-reduced-motion:reduce){.pmDC,.pmCard,.pmShimT,.pmRing::before,.pmSheen{animation:none!important}}'; document.head.appendChild(st); }
  function dash() {
    try { window.__pmMe = me; } catch (eMe) { }
    pmDashCss();
    /* 937: مصدر واحد للتاريخ = prem_profile_get (P.end_at)، مش me.end_at.
       لو P لسه ما وصلش بنعرض شرطات بدل رقم من مصدر تاني، وبعد ما يوصل بنعيد الرسم. */
    var __P937 = window.__pmProf || null;
    var __endSrc = (__P937 && __P937.end_at) ? __P937.end_at : null;
    window.__pmEndOk = !!__endSrc;
    try { if (/[?&]diag=1/.test(location.search)) console.log('[940] end_at raw', JSON.stringify({ me_end: (me && me.end_at) || null, P_end: (__P937 && __P937.end_at) || null, used: __endSrc })); } catch (eL) { }
    var end = pmTsParse(__endSrc);
    try { window.__pmCdProbe = function () { return { endSrc: __endSrc, end: end, offset: offset, now: Date.now(), serverNow: (me && me.server_now) || null, remainingSec: end ? Math.floor((end - (Date.now() + offset)) / 1000) : 0, endMinusNowSec: end ? Math.floor((end - Date.now()) / 1000) : 0 }; }; } catch (eCd) { }
    /* 939: لو البروفايل لسه ما وصلش، بنعيد رسم الهيرو بعد ١.٥ ثانية (٦ محاولات كحد أقصى)
       عشان العدّاد مايفضلش شرطات لما P.end_at يوصل. */
    if (!__endSrc) {
      window.__pmRedashN = (window.__pmRedashN || 0) + 1;
      if (window.__pmRedashN < 6) setTimeout(function () {
        /* 945: ممنوع إعادة رسم اللوحة وهي فاتحة خريطة — كانت بتشيل كانفاس #mC من الصفحة
           والموديول بيفضل يرسم على عقدة مقطوعة (الشاشة تفضل سودا). */
        if (document.getElementById('mC') || document.getElementById('mapFailMsg')) return;
        try { dash(); } catch (eR) { }
      }, 1500);
    }
    var MED = 'position:absolute;top:-44px;left:50%;transform:translateX(-50%);width:88px;height:88px;border-radius:50%;border:2.5px solid #e6c36a;background:radial-gradient(circle at 35% 30%,#223c66,#0b1626);display:flex;align-items:center;justify-content:center;box-shadow:0 10px 24px -8px #000,0 0 20px #c9a24a30;z-index:2';
    var T = 'text-align:center;font-weight:900;font-size:16.5px;color:#fff';
    var S = 'text-align:center;font-size:12px;color:#cbd5e1;margin-top:4px';
    var CT = ';margin-top:58px;padding-top:52px;position:relative';
    shell('<div class="pmDC pmHero pmCard" style="' + C + ';margin-top:60px;padding-top:14px;position:relative;animation-delay:.02s"><div class="pmAur"></div><div class="pmSheen"></div>' +
      '<div id="pmHeroAva" style="width:88px;height:88px;border-radius:50%;margin:-64px auto 0;position:relative;z-index:2;border:2.5px solid #e6c36a;background:radial-gradient(circle at 35% 30%,#223c66,#0b1626);display:flex;align-items:center;justify-content:center;overflow:hidden;box-shadow:0 10px 24px -8px #000,0 0 20px #c9a24a30"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c1.4-3.4 4-5 7-5s5.6 1.6 7 5"/></svg></div>' +
      '<div class="pmShimT" style="text-align:center;font-weight:900;font-size:19px;line-height:1.4;word-break:break-word;overflow-wrap:anywhere;margin-top:12px;padding:0 6px">أهلاً ' + esc(me.display_name) + '</div><div style="text-align:center;margin-top:6px"><span class="pmPlan">' + esc(me.plan || (String(me.kind || '') === 'review' ? 'مراجعة' : 'بدون خطة')) + '</span></div><div style="text-align:center;margin-top:10px;position:relative"><button type="button" id="pmChatBtn" onclick="try{pmChatOpen()}catch(e){}" style="display:inline-flex;align-items:center;gap:7px;background:linear-gradient(180deg,#f0cd6d,#d8ab3f);color:#20180a;border:0;border-radius:999px;padding:9px 16px;font:900 13.5px Cairo,sans-serif;cursor:pointer;box-shadow:0 6px 16px -8px #000"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#20180a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.9 8.9 0 0 1-3.8-.9L3 21l1.9-4.6A8.4 8.4 0 0 1 12 3.1a8.4 8.4 0 0 1 9 8.4z"/></svg> الدردشة <span id="pmChatBadge" style="display:none;background:#7a1f1f;color:#ffd9d9;border:1px solid #a33;border-radius:999px;padding:0 7px;font-size:11px;font-weight:900">٠</span></button></div><div style="margin-top:14px;color:#cbd5e1;font-size:11.5px;text-align:center;position:relative">المتبقي من اشتراكك</div><div id="left"></div><div style="margin-top:9px;font-size:11.5px;color:#94a3b8;text-align:center;position:relative">تاريخ الانتهاء: ' + (end ? (function () { try { return new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }).format(new Date(end)); } catch (e952d) { return '—'; } })() : '—') + '</div><div style="text-align:center;position:relative"><button onclick="premLogout()" style="' + B2 + ';margin-top:10px">تسجيل خروج</button></div></div>' +
      (window.pmProfileCard?window.pmProfileCard():'') +
      '<div class="pmDC pmCard" onclick="premHome()" style="' + C + CT + ';animation-delay:.12s;cursor:pointer"><div class="pmSheen"></div><div style="' + MED + '"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/></svg></div><div style="' + T + '">أقسام الخدمات الذهبية</div><div style="' + S + '">الأراضي والإسكان — نماذج العقود — طلب المعاينة</div><div style="text-align:center;color:#4ade80;font-weight:800;font-size:13.5px;margin-top:8px;position:relative">◀ اضغط للدخول</div></div>' +
      '<div class="pmDC pmCard" style="' + C + CT + ';animation-delay:.2s"><div class="pmSheen"></div><div style="' + MED + '"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 2h7l5 5v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><path d="M14 2v5h5"/></svg></div><div style="' + T + '">نماذج العقود</div><div style="' + S + '">جاهزة للطباعة</div><div id="tpls" style="font-size:13px;margin-top:8px;position:relative">...</div></div>' +
      '<div class="pmDC pmCard" style="' + C + CT + ';animation-delay:.28s"><div class="pmSheen"></div><div style="' + MED + '"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12.5h5"/></svg></div><div style="' + T + '">طلب استشارة أو معاينة</div><div style="' + S + '">ابعت طلبك والإدارة ترد عليك</div><div style="margin-top:8px;position:relative"><select id="rk" style="' + I + '"><option value="consultation">استشارة</option><option value="inspection">معاينة</option></select><textarea id="rm" rows="4" placeholder="اكتب تفاصيل طلبك" style="' + I + '"></textarea><input id="rph" placeholder="رقم موبايل للتواصل (اختياري)" style="' + I + '"><button onclick="premReq()" style="' + B + ';width:100%">إرسال للإدارة</button><div id="premMsg" style="margin-top:8px;font-size:13px"></div></div></div>' +
      '<div class="pmDC pmCard" style="' + C + CT + ';animation-delay:.36s"><div class="pmSheen"></div><div style="' + MED + '"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13l2-9h12l2 9v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M4 13h5a3 3 0 0 0 6 0h5"/></svg></div><div style="' + T + '">طلباتي ووارد الإدارة</div><div style="' + S + '">حالة طلباتك وردود الإدارة عليها</div><div id="mine" style="font-size:13px;margin-top:8px;position:relative">...</div></div>');
    try{ if(window.pmProfileLoad) window.pmProfileLoad(); }catch(eP){}
    clearInterval(timer);
    function tick() { var s = end ? Math.max(0, Math.floor((end - (Date.now() + offset)) / 1000)) : 0; var e = document.getElementById('left'); if (e) { if (!end) { e.innerHTML = '<div class="pmTiles">' + ['يوم', 'ساعة', 'دقيقة', 'ثانية'].map(function (L) { return '<div class="pmTile"><div class="pmTN">—</div><div class="pmTL">' + L + '</div></div>'; }).join('') + '</div>'; return; } var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), mi = Math.floor(s % 3600 / 60), se = s % 60; e.innerHTML = '<div class="pmTiles">' + [[d, 'يوم'], [h, 'ساعة'], [mi, 'دقيقة'], [se, 'ثانية']].map(function (p) { return '<div class="pmTile"><div class="pmTN">' + p[0] + '</div><div class="pmTL">' + p[1] + '</div></div>'; }).join('') + '</div>'; } if (s <= 0) out('انتهى اشتراكك'); }
    tick(); timer = setInterval(tick, 1000);
    rpc('prem_templates_list', { p_token: tok }).then(function (l) { var e = document.getElementById('tpls'); if (e) e.innerHTML = l.length ? l.map(function (t) { return '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0"><span>' + esc(t.title) + '</span><button onclick="premTpl(' + t.id + ')" style="' + B2 + '">تحميل / طباعة</button></div>'; }).join('') : 'لا توجد نماذج بعد'; }).catch(function (e) { if (e.code === 'SUB_EXPIRED' || e.code === 'SESSION_LOST') { pmSessionGate(e); return; } var _e0 = document.getElementById('tpls'); if (_e0) _e0.textContent = (e && e.message) ? e.message : 'غير متاح دلوقتي'; });
    mine();
  }
  function mine() { rpc('prem_requests_mine', { p_token: tok }).then(function (l) { var e = document.getElementById('mine'); if (!e) return; e.innerHTML = l.length ? l.map(function (r) { return '<div style="padding:8px 0;border-bottom:1px dashed #ffffff22"><b>' + (r.kind === 'inspection' ? 'معاينة' : 'استشارة') + '</b> <span style="color:#94a3b8">(' + ({ new: 'جديد', seen: 'تمت المشاهدة', replied: 'تم الرد', closed: 'مغلق' }[r.status] || r.status) + ')</span><div>' + esc(r.message) + '</div>' + (r.owner_reply ? '<div style="margin-top:4px;color:#6ee7b7">رد الإدارة: ' + esc(r.owner_reply) + '</div>' : '') + '</div>'; }).join('') : 'لا توجد طلبات'; }).catch(function (e) { if (e.code === 'SUB_EXPIRED' || e.code === 'SESSION_LOST') { pmSessionGate(e); return; } var _e1 = document.getElementById('mine'); if (_e1) _e1.textContent = (e && e.message) ? e.message : 'غير متاح دلوقتي'; }); }
  window.premReq = function () { rpc('prem_request_create', { p_token: tok, p_kind: document.getElementById('rk').value, p_message: document.getElementById('rm').value, p_phone: document.getElementById('rph').value }).then(function () { document.getElementById('rm').value = ''; msg('تم الإرسال للإدارة ', true); mine(); }).catch(function (e) { if (e.code === 'SUB_EXPIRED' || e.code === 'SESSION_LOST') pmSessionGate(e); else msg(e.message); }); };
  window.premTpl = function (id) {
    rpc('prem_template_get', { p_token: tok, p_id: id }).then(function (t) { var bin = atob(t.data_b64), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); var u = URL.createObjectURL(new Blob([a], { type: t.mime || 'application/pdf' })); var l = document.createElement('a'); l.href = u; l.download = t.filename; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { window.open(u, '_blank'); }, 300); }).catch(function (e) { msg(e.message); });
  };
  /* المالك ٣ ديسمبر ٥:٠٥م: أيقونة نسخ جنب رقم التحويل — الرقم نفسه من غير أي تنسيق أو مسافات */
  window.premCopyNum = function () {
    var n = '01112303616';
    function done() { var m = document.getElementById('pmCopyMsg'); if (m) { m.textContent = 'تم نسخ الرقم '; setTimeout(function () { m.textContent = ''; }, 2500); } }
    function fb() {
      try {
        var t = document.createElement('textarea'); t.value = n; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:-1000px;opacity:0';
        document.body.appendChild(t); t.select(); t.setSelectionRange(0, n.length);
        var ok = document.execCommand('copy'); t.remove(); if (ok) done();
      } catch (e) { }
    }
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(n).then(done).catch(fb); return; } } catch (e) { }
    fb();
  };
  window.premSub = function () {
    if (!SHOW_PLANS) return;
    var p = stagePlans(window._premPlans || []);
    shell('<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px">طلب اشتراك</div><div style="font-size:13px;color:#cbd5e1;margin-bottom:8px;text-align:center">حوّل المبلغ للمحفظة على رقم الإدارة<div style="display:flex;align-items:center;justify-content:center;gap:8px;margin:6px 0 2px"><span style="font-size:26px;font-weight:900;color:#e6c36a;letter-spacing:2px;direction:ltr;unicode-bidi:embed">01112303616</span><button type="button" onclick="premCopyNum()" aria-label="نسخ الرقم" style="background:#c9a24a22;border:1px solid #c9a24a88;color:#e6c36a;border-radius:10px;padding:6px 10px;cursor:pointer;line-height:0"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/></svg></button></div>ثم املأ البيانات. بعد التأكد من التحويل تصلك بيانات الدخول.</div><input id="sn" placeholder="الاسم" style="' + I + '"><input id="sp" placeholder="رقم موبايلك" inputmode="tel" style="' + I + '"><select id="spl" data-nogate="1" style="' + I + '">' + p.map(function (x) { return '<option value="' + x.id + '">' + esc(x.name) + ' - ' + x.days + ' يوم' + (x.price_egp == null ? '' : ' - ' + esc(x.price_egp) + ' جنيه') + '</option>'; }).join('') + '</select><input id="ss" placeholder="رقم المحفظة اللي حولت منها" inputmode="tel" style="' + I + '"><label style="font-size:12px;color:#cbd5e1">صورة التحويل (مطلوبة)</label><input id="sf" type="file" accept="image/*" style="' + I + '"><button onclick="premSend()" style="' + B + ';width:100%;margin-top:6px">إرسال الطلب</button><button onclick="premWa()" style="width:100%;margin-top:8px;background:#25D366;color:#06351b;font-weight:900;border:0;border-radius:12px;padding:11px 16px;cursor:pointer;font-size:14.5px">تأكيد التحويل واتساب واستلام بيانات الدخول</button><div id="premMsg" style="margin-top:8px;font-size:13px"></div><button onclick="premOpen()" style="' + B2 + ';margin-top:8px">رجوع</button></div>');
  };
  function shrink(file) { return new Promise(function (res) { if (!file) return res(null); var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () { var s = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * s; c.height = im.height * s; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.7).split(',')[1]); }; im.onerror = function () { res(null); }; im.src = r.result; }; r.readAsDataURL(file); }); }
  window.premWa = function () {
    var p = stagePlans(window._premPlans || []); var pl = p.filter(function (x) { return String(x.id) === document.getElementById('spl').value; })[0];
    var t = 'طلب اشتراك الخدمات الذهبية\n' + 'الاسم: ' + (document.getElementById('sn').value || '') + '\nالموبايل: ' + (document.getElementById('sp').value || '') + '\nالباقة: ' + (pl ? pl.name + ' - ' + pl.days + ' يوم' + (pl.price_egp == null ? '' : ' - ' + pl.price_egp + ' جنيه') : '') + '\nحولت المبلغ على 01112303616 — برجاء تأكيد التحويل وإرسال اسم المستخدم وكلمة السر.';
    window.open('https://wa.me/201112303616?text=' + encodeURIComponent(t), '_blank');
  };
  window.premSend = function () {
    var g = function (i) { return document.getElementById(i).value; }; msg('...', true);
    if (!document.getElementById('sf').files[0]) { msg('صورة التحويل مطلوبة'); return; }
    if (!/^[0-9+\s]{10,15}$/.test(g('ss').trim())) { msg('اكتب رقم المحفظة اللي حولت منها'); return; }
    shrink(document.getElementById('sf').files[0]).then(function (shot) { var pl = (stagePlans(window._premPlans || [])).filter(function (x) { return String(x.id) === g('spl'); })[0]; return rpc('prem_pay_request', { p_name: g('sn'), p_phone: g('sp'), p_plan: +g('spl') || null, p_sender: g('ss'), p_amount: (pl && pl.price_egp != null) ? +pl.price_egp : null, p_shot: shot }); }).then(function (r) {
      shell('<div style="' + C + ';text-align:center"><div style="font-size:40px"></div><div style="font-weight:900">تم استلام طلبك</div><div style="margin:8px 0">كود الطلب: <b style="color:#e6c36a;font-size:22px">' + esc(r.code) + '</b></div><div style="font-size:12px;color:#cbd5e1">احتفظ بالكود. هنراجع التحويل ونبعتلك بيانات الدخول.</div><button onclick="premClose()" style="' + B2 + ';margin-top:10px">تمام</button></div>');
    }).catch(function (e) { msg(e.message); });
  };

  /* ===== Premium map: plot pins with zone labels + locator ===== */
  function zcol(n, sec, sub, d) { n = n || ''; sub = sub || ''; var m = /مجاورة (\d+)/.exec(n), z = m ? +m[1] : 0; if (/المستثمر الصغير/.test(n + sub)) return '#10b981'; if (/^فيلات/.test(n) || /الحي الثالث/.test(n)) return '#d4a93c'; if (/مول/.test(n)) return '#c2703d'; if (z >= 22 && z <= 35 || z >= 45 && z <= 49) return '#86efac'; if (/النخيل|شريط المطار|214 فدان|127 فدان/.test(n) || (z >= 3 && z <= 21) || (z >= 37 && z <= 44)) return '#4f8fe0'; return '#94a3b8'; }
    var PAL = ['#f59e0b', '#38bdf8', '#34d399', '#f472b6', '#a78bfa', '#fb7185', '#facc15', '#22d3ee'];
  var MP = null;
  /* v229: معاينة سريعة للخريطة من المصدر الخفيف (حدود المناطق) — ترسم فورًا على خلفية بسيطة قبل ما يوصل ملف القطع الكبير، ولو الملف الكبير اتأخر أو فشل الخريطة بتفضل شغالة */
  /* ===== قرار ٦ ديسمبر: البحث يقرا من نفس المصدر اللي الخريطة بترسم منه (cl_all.json) — مصدر واحد للحقيقة ===== */
  window.__pmCad = null;
  window.pmCadLoad = function () {
    if (window.__pmCad) return Promise.resolve(window.__pmCad);
    if (window.__pmCadP) return window.__pmCadP;
    /* v254 stage (قرار ٦ ديسمبر): فهرس الأرقام الكامل من شرائح الكاد citymap/c/*.json (nidx.json) —
       cl_all تحويل ناقص (١٠٬٨٣٢ رقم مش موجود فيه)، فالبحث بقى يقرا من الفهرس الكامل، والرسم يفضل على cl_all */
    /* فهرس الأرقام ملف ثابت في الريبو (مش من RPC الماب) — بيوصل مع الصفحة ويتكاش في المتصفح */
    /* 1062: فهرس الأرقام بقى من static_get — نفس المضيف، مفيش ملف على Pages، وبيتاخد من رد prem_zone_open للمنطقة لو موجود */
    var pIdx = (function () { try { return rpc('static_get', { p_key: 'nidx' }, 25000).catch(function () { return null; }); } catch (e) { return Promise.resolve(null); } })();
    var pAll = window.SPMapGet ? window.SPMapGet('cl_all.json').catch(function (e) {
      try { window.__mapDbg = window.__mapDbg || []; if (window.__mapDbg.length < 20) window.__mapDbg.push('cl_all: ' + String(e && (e.message || e)).slice(0, 40)); } catch (e2) { }
      setTimeout(function () { try { draw(); } catch (e3) { } }, 10000);
      return null;
    }) : Promise.resolve(null);
    /* v268: مناطق عمارات أرقامها مش مسجّلة في الداتا — الأرقام من ليبلات الكاد اللي واقعة جوه حدود المنطقة نفسها (نقطة-داخل-مضلع) */
    var pSoc = (function () { try { return rpc('static_get', { p_key: 'soc-areas' }, 15000).catch(function () { return null; }); } catch (e) { return Promise.resolve(null); } })();
    window.__pmCadP = Promise.all([pAll, pIdx, pSoc]).then(function (r) {
      var d = r[0] || {}, idx = r[1] || null, soc = r[2] || null, byZone = {}, byNum = {}, pt = {}, apt = {};
      Object.keys(d).forEach(function (z) {
        var seen = {}, nums = [];
        (d[z] || []).forEach(function (x) {
          var n = String(x[0] == null ? '' : x[0]).trim(); if (!n || seen[n]) return; seen[n] = 1; nums.push(n);
          (byNum[n] = byNum[n] || []); if (byNum[n].indexOf(z) < 0) byNum[n].push(z);
        });
        byZone[z] = nums;
      });
      if (idx && idx.z) {
        byZone = {}; byNum = {};
        Object.keys(idx.z).forEach(function (z) {
          var nums = [];
          (idx.z[z] || []).forEach(function (e) {
            var n = String(e[0]); if (nums.indexOf(n) < 0) nums.push(n);
            (byNum[n] = byNum[n] || []); if (byNum[n].indexOf(z) < 0) byNum[n].push(z);
            var pk = z + '|' + n; if (!pt[pk]) pt[pk] = [e[1], e[2]];
            (apt[n] = apt[n] || []).push([e[1], e[2], z]);
          });
          byZone[z] = nums;
        });
        var cz = idx.cz || {};
        (idx.f || []).forEach(function (e) {
          var n = String(e[0]), z = cz[e[3]];
          (apt[n] = apt[n] || []).push([e[1], e[2], z || '']);
          if (!z) return;
          var pk2 = z + '|' + n; if (!pt[pk2]) pt[pk2] = [e[1], e[2]];
          (byZone[z] = byZone[z] || []); if (byZone[z].indexOf(n) < 0) byZone[z].push(n);
          (byNum[n] = byNum[n] || []); if (byNum[n].indexOf(z) < 0) byNum[n].push(z);
        });
      }
      window.__pmCad = { z: byZone, n: byNum, poly: d, pt: pt, apt: apt, full: !!(idx && idx.z) };
      /* v268: الدمج للمناطق اللي ملهاش أرقام مسجّلة بس — أي منطقة عندها أرقام في الداتا بياناتها هي المرجع ومابنلمسهاش */
      window.__pmSocCounts = {};
      if (soc) Object.keys(soc).forEach(function (zn) {
        if (byZone[zn] && byZone[zn].length) return;
        var arr = soc[zn] || [], nums = [];
        arr.forEach(function (e) {
          var n = String(e[0]); if (!n) return;
          var pk = zn + '|' + n; if (!pt[pk]) pt[pk] = [e[1], e[2]];
          if (nums.indexOf(n) < 0) nums.push(n);
          (byNum[n] = byNum[n] || []); if (byNum[n].indexOf(zn) < 0) byNum[n].push(zn);
          (apt[n] = apt[n] || []).push([e[1], e[2], zn]);
        });
        if (nums.length) { byZone[zn] = nums; window.__pmSocCounts[zn] = nums.length; }
      });
      /* 1064: صفوف الأرقام اللي وصلت قبل بناء الفهرس بتتطبق دلوقتي */
      try {
        var _mz = window.__pmMarksZ || {};
        Object.keys(_mz).forEach(function (k) { try { window.pmMarksPrime(k, _mz[k]); } catch (e2) { } delete _mz[k]; });
      } catch (eMZ) { }
      return window.__pmCad;
    }).catch(function () { return null; });
    /* 1062: أرقام المنطقة وحدود «غير متاحة» بقت جوه رد prem_zone_open — بنحطها في نفس الفهارس
       اللي الخريطة بتقرا منها، فمسار فتح المنطقة ما بينزّلش nidx (٩٢٠ كيلو) ولا soc-areas. */
    window.pmMarksPrime = function (nm, rows) {
      try {
        if (!nm || !rows || !rows.length) return;
        var C = window.__pmCad;
        /* 1064: ممنوع نعمل __pmCad ناقص هنا — pmCadLoad بيقف عند أول __pmCad موجود، فالفهرس الكامل
           ما كانش بيتحمّل أبداً والهندسة (poly) تفضل فاضية. لو الفهرس لسه مابنى بنحتفظ بالصفوف ونطبقها بعدين. */
        if (!C) { window.__pmMarksZ = window.__pmMarksZ || {}; window.__pmMarksZ[nm] = rows; return; }
        C.z = C.z || {}; C.n = C.n || {}; C.pt = C.pt || {}; C.apt = C.apt || {};
        if (C.z[nm] && C.z[nm].length) { window.__pmCad = C; return; }
        var nums = C.z[nm] || [];
        rows.forEach(function (e) {
          if (!e) return;
          var n = String(e[0]); if (!n) return;
          if (nums.indexOf(n) < 0) nums.push(n);
          (C.n[n] = C.n[n] || []); if (C.n[n].indexOf(nm) < 0) C.n[n].push(nm);
          var pk = nm + '|' + n; if (!C.pt[pk]) C.pt[pk] = [e[1], e[2]];
          (C.apt[n] = C.apt[n] || []).push([e[1], e[2], nm]);
        });
        C.z[nm] = nums;
        window.__pmCad = C;
      } catch (e) { }
    };
    window.pmSocPrime = function (nm, soc) {
      try {
        if (!nm || !soc) return;
        var rows = Array.isArray(soc) ? soc : (soc[nm] || null);
        if (!rows || !rows.length) return;
        window.__pmSocCounts = window.__pmSocCounts || {};
        var C = window.__pmCad;
        if (!C) return;
        if (C.z[nm] && C.z[nm].length) return;
        var nums = [];
        rows.forEach(function (e) {
          var n = String(e && e[0]); if (!n) return;
          var pk = nm + '|' + n; if (!C.pt[pk]) C.pt[pk] = [e[1], e[2]];
          if (nums.indexOf(n) < 0) nums.push(n);
          (C.n[n] = C.n[n] || []); if (C.n[n].indexOf(nm) < 0) C.n[n].push(nm);
          (C.apt[n] = C.apt[n] || []).push([e[1], e[2], nm]);
        });
        if (nums.length) { C.z[nm] = nums; window.__pmSocCounts[nm] = nums.length; window.__pmCad = C; }
      } catch (e) { }
    };
    return window.__pmCadP;
  };
  /* إحداثيات رقم موجود في الكاد بس: تحويل أفيني (x,y)→(lat,lon) بيتحسب من نقاط المنطقة نفسها */
  /* v254: الرقم الواحد ليه أكتر من موقع في المدينة — نختار الأقرب للي المستخدم شايفه على الخريطة */
  window.pmCadNearest = function (num) {
    try {
      var C = window.__pmCad; if (!C || !C.apt) return null;
      var list = C.apt[String(num)]; if (!list || !list.length) return null;
      if (list.length === 1) return list[0];
      var vc = null;
      try {
        if (typeof v !== 'undefined' && v) {
          if (isFinite(v.lat) && isFinite(v.lon)) vc = geo2cad(v.lon, v.lat);
          else vc = geo2cad(lon0 + v.x / kx, lat0 - v.y / ky);
        }
      } catch (e1) { }
      if (!vc) return list[0];
      var best = list[0], bd = 1e18;
      list.forEach(function (q) { var dd = (q[0] - vc[0]) * (q[0] - vc[0]) + (q[1] - vc[1]) * (q[1] - vc[1]); if (dd < bd) { bd = dd; best = q; } });
      return best;
    } catch (e) { return null; }
  };
  window.pmCadPoint = function (zoneName, num) {
    try {
      var C = window.__pmCad; if (!C) return null;
      /* v254: الإحداثيات المضبوطة من فهرس الشرائح (x,y بالكاد) — أدق من الحساب الأفيني */
      var _k0 = (window.pmCadZoneKey ? window.pmCadZoneKey(zoneName) : zoneName) + '|' + String(num);
      var _pp = (C.pt && C.pt[_k0]) || null; /* v501: ممنوع fallback لمنطقة تانية */
      if (_pp && typeof cad2lat === 'function') {
        var _la = cad2lat(_pp[0], _pp[1]), _lo = cad2lon(_pp[0], _pp[1]);
        if (isFinite(_la) && isFinite(_lo)) return { lat: _la, lon: _lo };
      }
      var arr = (C.poly[zoneName] || []).filter(function (x) { return String(x[0]) === String(num); })[0];
      if (!arr) return null;
      var ring = arr[1] || []; if (!ring.length) return null;
      var cx = 0, cy = 0; ring.forEach(function (q) { cx += q[0]; cy += q[1]; }); cx /= ring.length; cy /= ring.length;
      var A = (typeof AREAS_RAW !== 'undefined' && AREAS_RAW) || [], a = A.filter(function (x) { return x.name === zoneName; })[0] || (areas || []).filter(function (x) { return x.name === zoneName; })[0];
      var pairs = (a && a.p || []).filter(function (q) { return isFinite(q[4]) && isFinite(q[5]) && isFinite(q[1]) && isFinite(q[2]); });
      if (pairs.length < 3) return null;
      /* حل أقل مربعات لـ lat = a1*x + a2*y + a3 و lon = b1*x + b2*y + b3 */
      var S = [[0,0,0],[0,0,0],[0,0,0]], T1 = [0,0,0], T2 = [0,0,0];
      pairs.forEach(function (q) { var v = [q[4], q[5], 1]; for (var i = 0; i < 3; i++) { for (var j = 0; j < 3; j++) S[i][j] += v[i] * v[j]; T1[i] += v[i] * q[1]; T2[i] += v[i] * q[2]; } });
      function solve(M, T) {
        var m = M.map(function (r, i) { return r.concat([T[i]]); });
        for (var c = 0; c < 3; c++) {
          var piv = c; for (var r = c + 1; r < 3; r++) if (Math.abs(m[r][c]) > Math.abs(m[piv][c])) piv = r;
          if (Math.abs(m[piv][c]) < 1e-12) return null;
          var t = m[c]; m[c] = m[piv]; m[piv] = t;
          for (var r2 = 0; r2 < 3; r2++) { if (r2 === c) continue; var f = m[r2][c] / m[c][c]; for (var k = c; k < 4; k++) m[r2][k] -= f * m[c][k]; }
        }
        return [m[0][3] / m[0][0], m[1][3] / m[1][1], m[2][3] / m[2][2]];
      }
      var la = solve(S, T1), lo = solve(S, T2); if (!la || !lo) return null;
      var lat = la[0] * cx + la[1] * cy + la[2], lon = lo[0] * cx + lo[1] * cy + lo[2];
      if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
      return { lat: lat, lon: lon };
    } catch (e) { return null; }
  };
  /* البحث الاحتياطي: الرقم مش في نقاط المنطقة — نشوف الكاد (نفس اللي مرسوم) */
  /* مطابقة اسم المنطقة: الشاشة ممكن تكتب الاسم مختلف عن اسم الكاد — نطابق بالكلمات المشتركة */
  /* تطبيع اسم المنطقة: اسكان، عمارات/عماير، ا/إ، ه/ة، ي/ى، التشكيل والتطويل، والحي الأول */
  window.pmNormZone = function (n) {
    return String(n || '')
      .replace(/[\u0640\u064B-\u0652]/g, '')
      .replace(/[-\u2013_()]+/g, ' ')
      .replace(/[\u0625\u0623\u0622\u0671]/g, '\u0627').replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647')
      .replace(/\u0639\u0645\u0627\u0631\u0627\u062A|\u0639\u0645\u0627\u064A\u0631/g, '\u0639\u0645\u0627\u0631')
      .replace(/\s+/g, ' ').trim();
  };
  /* v466: كارت القسم الذهبي بييجي باسم المنطقة من الـzo، والداتا ساعات باسم مختلف (زي «اراضي ...» قدّام نفس الاسم).
     بنجرب الاسم زي ما هو، وبعدين من غير بادئة «اراضي/أراضي» بس — من غير أي تخمين تاني. */
  window.pmAreaLookup = function (nm) {
    var A = window.__premAreasAll || [];
    var h = A.filter(function (a) { return a.name === nm; })[0]; if (h) return h;
    var m = String(nm || '').replace(/^\s*(اراضي|أراضي|أراضى)\s+/, '');
    if (m && m !== nm) { h = A.filter(function (a) { return a.name === m; })[0]; if (h) return h; }
    return null;
  };
  window.pmZoneEq = function (a, b) {
    if (!a || !b) return false;
    if (a === b) return true;
    var na = window.pmNormZone(a), nb = window.pmNormZone(b);
    if (na === nb) return true;
    try { if (window.pmCadZoneKey && window.pmCadZoneKey(a) === b) return true; } catch (e) { }
    return false;
  };
  var PM_GENERIC_W = { 'عمارات': 1, 'عماير': 1, 'اسكان': 1, 'إسكان': 1, 'اجتماعي': 1, 'الحي': 1, 'الاول': 1, 'الأول': 1, 'منطقة': 1, 'مجاورة': 1, 'بيتك': 1, 'ابني': 1, 'مرحلة': 1, 'ثانية': 1 };
  window.pmCadZoneKey = function (zoneName) {
    var C = window.__pmCad; if (!C) return zoneName;
    if (C.z[zoneName]) return zoneName;
    /* ٩ ديسمبر: السجلات المعلَّمة «سجل قديم غير مربوط» مش بتتطابق — عشان الكارت ما يوريش أرقام السجل القديم */
    var _isOld = function (z) { return /سجل قديم غير مربوط/.test(z); };
    /* v501 (١٥ ديسمبر ٢٠٢٦): مطابقة بالاسم بالظبط بعد التطبيع بس. شيلنا مطابقة «الكلمات المميزة»
       لأنها كانت بترجّع منطقة تانية: «منازل اجتماعي ٢» و«٣» و«أول» نفس الكلمات بعد ما الرقم بيتشال.
       مفيش مطابقة → null، والبحث يقول «مفيش». */
    var nk = window.pmNormZone(zoneName);
    var byNorm = Object.keys(C.z).filter(function (z) { return !_isOld(z) && window.pmNormZone(z) === nk; })[0];
    return byNorm || null;
  };
  /* v255 stage (قرار ٧ ديسمبر): مجاورة ٣٦ في cl_all مرسومة بمضلعات مجاورة ٢٨ (١٨٩ من ٢٢٢ متطابقة)
     — البحث برقم جواها بيدي إجابة غلط بثقة، فبنوقفه لحد ما الهندسة تتصلح */
  window.pmCadBadGeom = function (zoneName) {
    try {
      var t = String(zoneName || '').replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); }).replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
      return /(^|\s)(?:ال)?(?:مجاور[هة]|مج)\s*36(?:\s|$)/.test(window.pmNormZone(t));
    } catch (e) { return false; }
  };
  window.pmCadFind = function (num, zoneName) {
    return window.pmCadLoad().then(function (C) {
      if (!C) return null;
      var key = window.pmCadZoneKey(zoneName);
      var zoneInCad = !!(C.z[key] && C.z[key].length);
      var zs = C.n[String(num)] || [];
      var _pt = (C.pt && C.pt[key + '|' + String(num)]) || null, _free = false;
      /* v501 (١٥ ديسمبر ٢٠٢٦): ممنوع نقطة من منطقة تانية — الرقم لو مش في المنطقة بنقول «مفيش»
         بدل ما نجيب أقرب رقم في المدينة ونرسمه. */
      if (!zs.length) return { inZone: false, zones: [], key: key, zoneInCad: zoneInCad, pt: null, free: _free };
      var toks = String(key || '').split(/[\s\-\u2013_()]+/).filter(function (w) { return w && w.length > 2; });
      function score(z) { var sc = 0; toks.forEach(function (w) { if (z.indexOf(w) >= 0) sc += 10; }); return sc - z.length / 100; }
      /* v254: ترتيب المناطق اللي فيها الرقم بالأقرب للي المستخدم شايفه (كان بالكلمات المشتركة بس) */
      var _vc = null;
      try { if (typeof v !== 'undefined' && v) { _vc = (isFinite(v.lat) && isFinite(v.lon)) ? geo2cad(v.lon, v.lat) : geo2cad(lon0 + v.x / kx, lat0 - v.y / ky); } } catch (e0) { }
      function zdist(z) { var l = (C.apt && C.apt[String(num)]) || [], bd = 1e18; if (!_vc) return 0; for (var i = 0; i < l.length; i++) { if (l[i][2] !== z) continue; var dd = (l[i][0] - _vc[0]) * (l[i][0] - _vc[0]) + (l[i][1] - _vc[1]) * (l[i][1] - _vc[1]); if (dd < bd) bd = dd; } return bd; }
      var sorted = zs.slice().sort(function (a, b) { var d1 = zdist(a), d2 = zdist(b); if (d1 !== d2) return d1 - d2; return score(b) - score(a); });
      return { inZone: zs.indexOf(key) >= 0, zones: sorted, key: key, zoneInCad: zoneInCad, pt: (zs.indexOf(key) >= 0 ? _pt : null), free: _free };
    });
  };
  window.pmMapPreview = function (ZO) {
    /* v434: spotZ كان معرّف جوه دالة الخريطة بس، فكان بيرمي ReferenceError لأي حد ينادي pmMapPreview من برّه */
    var spotZ = window.__pmSpotZ || null;
    var host = document.getElementById('mapWrap'); if (!host || !ZO || !ZO.length || document.getElementById('mC')) return;
    var P = []; ZO.forEach(function (o) { if (o.P && o.P.length > 2) P.push({ n: o.n, P: o.P, u: o.u }); });
    /* قرار ٦ ديسمبر: في صفحة المنطقة نعرض مضلعات المنطقة المختارة بس */
    if (spotZ) P = P.filter(function (o) { return window.pmZoneEq(o.n, spotZ); });
    if (!P.length) return;
    var box = document.createElement('div'); box.id = 'mPrev';
    box.style.cssText = 'position:relative;height:58vh;border-radius:16px;overflow:hidden;border:1px solid #c9a24a55;background:#0e1b2e';
    box.innerHTML = '<canvas style="width:100%;height:100%;display:block"></canvas><div style="position:absolute;right:10px;top:10px;background:#0e1b2eee;border:1px solid #c9a24a66;border-radius:10px;padding:6px 10px;font-size:12px;color:#f2e3ac;font-weight:800">حدود المناطق ظاهرة — بنجهّز القطع…</div>';
    host.appendChild(box);
    var cv = box.querySelector('canvas'), ctx = cv ? cv.getContext('2d') : null, dpr = Math.min(devicePixelRatio || 1, 2);
    var b = [1e9, 1e9, -1e9, -1e9]; P.forEach(function (o) { o.P.forEach(function (q) { b = [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[0]), Math.max(b[3], q[1])]; }); });
    var cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, SATP = {};
    function sat(zz, tx, ty, redraw) { var k = zz + '/' + tx + '/' + ty; if (SATP[k]) return SATP[k].ok ? SATP[k].i : null; var im = new Image(); im.crossOrigin = 'anonymous'; SATP[k] = { i: im, ok: false }; im.onload = function () { SATP[k].ok = true; redraw(); }; im.onerror = function () { SATP[k].ok = true; }; im.src = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/' + zz + '/' + ty + '/' + tx; return null; }
    function mxc(lon, zz) { return (lon + 180) / 360 * Math.pow(2, zz) * 256; } function myc(lat, zz) { var r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * Math.pow(2, zz) * 256; }
    function draw() { if (!cv || !ctx || !document.body.contains(cv)) { var _c9 = document.getElementById('mC'); if (_c9) { cv = _c9; ctx = _c9.getContext('2d'); } } if (!cv || !ctx || !document.body.contains(cv)) return;
      var W = cv.clientWidth, H = cv.clientHeight, w2 = Math.round(W * dpr), h2 = Math.round(H * dpr); if (cv.width !== w2 || cv.height !== h2) { cv.width = w2; cv.height = h2; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = '#0e1b2e'; ctx.fillRect(0, 0, W, H);
      var kx = Math.cos(cy * Math.PI / 180) * 111320, ky = 110574, s = Math.min(W / ((b[2] - b[0]) * kx + 60), H / ((b[1] - b[3]) * ky + 60));
      function sx(lon) { return W / 2 + (lon - cx) * kx * s; } function sy(lat) { return H / 2 - (lat - cy) * ky * s; }
      var zz = Math.max(12, Math.min(17, Math.round(Math.log2(156543.03392 * Math.cos(cy * Math.PI / 180) * s)))), tcx = mxc(cx, zz), tcy = myc(cy, zz), x0 = Math.floor((tcx - W / 2) / 256), x1 = Math.floor((tcx + W / 2) / 256), y0 = Math.floor((tcy - H / 2) / 256), y1 = Math.floor((tcy + H / 2) / 256), tiles = 0, x, y;
      for (x = x0; x <= x1; x++) for (y = y0; y <= y1; y++) { var im = sat(zz, x, y, draw); if (!im) continue; tiles++; ctx.drawImage(im, W / 2 + (x * 256 - tcx), H / 2 + (y * 256 - tcy), 256.5, 256.5); }
      if (!tiles) { ctx.strokeStyle = 'rgba(148,163,184,.12)'; ctx.lineWidth = 1; for (var gx = 0; gx < W; gx += 64) { ctx.beginPath(); ctx.moveTo(gx + .5, 0); ctx.lineTo(gx + .5, H); ctx.stroke(); } for (var gy = 0; gy < H; gy += 64) { ctx.beginPath(); ctx.moveTo(0, gy + .5); ctx.lineTo(W, gy + .5); ctx.stroke(); } }
      ctx.fillStyle = 'rgba(8,14,26,.42)'; ctx.fillRect(0, 0, W, H);
      ctx.lineJoin = 'round'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      /* قرار ٦ ديسمبر: في صفحة المنطقة نرسم مضلعات المنطقة المختارة بس — مش كل مناطق المدينة فوق بعض */
      var _PF = spotZ ? P.filter(function (o) { return window.pmZoneEq(o.n, spotZ); }) : P;
      _PF.forEach(function (o) { ctx.beginPath(); o.P.forEach(function (q, i) { if (i) ctx.lineTo(sx(q[0]), sy(q[1])); else ctx.moveTo(sx(q[0]), sy(q[1])); }); ctx.closePath(); ctx.fillStyle = o.u ? 'rgba(255,122,26,.28)' : 'rgba(230,195,106,.26)'; ctx.fill(); ctx.strokeStyle = o.u ? '#ff7a1a' : '#f3d77a'; ctx.lineWidth = 1.6; ctx.stroke(); });
      _PF.slice().sort(function (p, q) { return q.P.length - p.P.length; }).slice(0, 26).forEach(function (o) { var qx = 0, qy = 0; o.P.forEach(function (q) { qx += sx(q[0]); qy += sy(q[1]); }); qx /= o.P.length; qy /= o.P.length; var tx = o.n.replace('مجاورة ', 'مج '); ctx.font = '800 11px Cairo, sans-serif'; ctx.lineWidth = 4; ctx.strokeStyle = '#0b1626'; ctx.strokeText(tx, qx, qy); ctx.fillStyle = '#fff3c4'; ctx.fillText(tx, qx, qy); });
    }
    draw();
    var iv = setInterval(function () { if (!document.getElementById('mPrev')) { clearInterval(iv); return; } if (document.getElementById('mC')) { clearInterval(iv); var p = document.getElementById('mPrev'); if (p) p.remove(); } }, 500);
  };
  /* v400 (قرار المالك ٩ ديسمبر): بيانات الخريطة (٢٫٦ ميجا) بتتحفظ في الذاكرة مرة واحدة لكل صفحة —
     فتح منطقة تانية بعد كده بياخدها من الذاكرة بدل ما ينزّلها من الأول (كانت ١٣ ميجا لكل ٥ مناطق) */
  /* ===== 1047: مسار سريع للمنطقة والقطعة =====
     الفتحة كانت بتستنى prem_map_get (٢٫٧ ميجا) + cl_all (٣ ميجا) قبل ما الكارت يظهر.
     prem_zone_bundle بترجّع المنطقة لوحدها (٤١–١٥٦ كيلو) وprem_plot_card بترجّع القطعة (٢–٥ كيلو).
     أي رد مش على الشكل المكتوب في عقد السيرفر بيرجع للمسار القديم — مفيش رسم نص-نص. */
  function pmHullPts(pts) {
    if (!pts || pts.length < 3) return null;
    var P = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    var cr = function (o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); };
    var lo = [], up = [], i;
    for (i = 0; i < P.length; i++) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], P[i]) <= 0) lo.pop(); lo.push(P[i]); }
    for (i = P.length - 1; i >= 0; i--) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], P[i]) <= 0) up.pop(); up.push(P[i]); }
    lo.pop(); up.pop();
    var h = lo.concat(up);
    return h.length > 2 ? h : null;
  }
  /* بنحوّل رد prem_zone_bundle لشجرة mapInit بالظبط: plots[].p هي نفس صف القطعة اللي الشجرة بتديه،
     وpolys في متر كاد فبتتحوّل بـ cad2lon/cad2lat، والهال بيتحسب منها عشان الزوم على المنطقة يفضل شغال. */
  function pmZoneFastD(B, nm) {
    try {
      if (!B || typeof B !== 'object' || !B.plots || !B.plots.length) return null;
      var secs = [], si = {};
      for (var i = 0; i < B.plots.length; i++) {
        var pl = B.plots[i]; if (!pl || !pl.p || !pl.p.length) continue;
        var sn = pl.sec || 'المناطق', un = pl.sub || 'عام';
        if (!si[sn]) { si[sn] = { n: sn, s: [], _i: {} }; secs.push(si[sn]); }
        if (!si[sn]._i[un]) { si[sn]._i[un] = { n: un, l: [] }; si[sn].s.push(si[sn]._i[un]); }
        si[sn]._i[un].l.push({ n: pl.n || nm, p: pl.p });
      }
      if (!secs.length) return null;
      secs.forEach(function (x) { delete x._i; });
      var zo = [], CG = window.__pmCad2geo;
      /* 1064 (بلاغ QA: «mapInit: 0 zone(s)» وأرقام القطع مش ظاهرة): أول فتحة منطقة بعد تحميل الصفحة
         بتحصل قبل ما __pmCad2geo يتعرّف — التحويل بيتعمل جوه mapInit نفسها. الكود القديم كان بيرجع zo
         فاضية في الحالة دي، فالمنطقة تترسم من غير هال ومن غير اسمها. بنحتفظ بنقاط المضلع وmapInit
         بتكمّل الهال بعد ما التحويل يتعرّف، فالأول والتاني زي بعض. */
      if (B.zo) {
        var z = { n: B.zo.n || nm, s: B.zo.s || '', a: B.zo.a, u: B.zo.u, m: B.zo.m };
        z._po = B.polys || [];
        if (CG) {
          var vp = [];
          z._po.forEach(function (po) { ((po && po[1]) || []).forEach(function (q) { if (!q) return; var g = CG(q[0], q[1]); if (isFinite(g[0]) && isFinite(g[1])) vp.push(g); }); });
          var h = pmHullPts(vp);
          if (h) z.P = h; /* [lon, lat] زي __premZO */
        }
        zo.push(z);
      }
      return { t: secs, zo: zo, xf: null };
    } catch (e) { return null; }
  }
  function pmDbg(txt) { try { window.__mapDbg = window.__mapDbg || []; if (window.__mapDbg.length < 40) window.__mapDbg.push(txt); } catch (e) { } }
  /* 1052: وضع «منطقة واحدة» — المنطقة بتترسم من بانلها بس. مفيش prem_map_get، مفيش شجرة الخريطة الكاملة،
     ومفيش رجوع تلقائي للرسم الكامل لو البانل فشل (الرجوع التلقائي هو اللي كان بيجمّد ٣٨–٤٥ ثانية).
     لو فشل: كارت صريح + «حاول تاني» + «رجوع للخريطة كاملة». */
  function pmLoadStrip(on, txt) {
    try {
      var id = 'pmLoadStrip', el = document.getElementById(id);
      if (!on) { if (el && el.parentNode) el.parentNode.removeChild(el); return; }
      var wrap = document.getElementById('mWrap') || document.getElementById('mapWrap');
      if (!wrap) return;
      if (!el) { el = document.createElement('div'); el.id = id; }
      if (el.parentNode !== wrap) wrap.appendChild(el);
      if (wrap.id === 'mapWrap' && !wrap.style.position) wrap.style.position = 'relative';
      el.style.cssText = 'position:absolute;left:0;right:0;top:0;height:22px;box-sizing:border-box;z-index:12;display:flex;align-items:center;justify-content:center;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;padding:0 8px;background:rgba(11,22,38,.88);color:#e6c36a;font:800 11px Cairo,sans-serif;pointer-events:none';
      el.textContent = txt || 'بيتم تحميل بيانات المنطقة…';
    } catch (e) { }
  }
  function pmZoneFailCard(nm) {
    pmLoadStrip(0);
    window.__pmFastFailed = nm || '1';
    try {
      var host = document.getElementById('mInfo');
      if (!host) return;
      var z = String(nm || '').replace(/'/g, '');
      host.innerHTML = '<div style="font-weight:900;color:#ffb27d;font-size:14px">مش قادرين نجيب بيانات المنطقة</div>' +
        '<div style="font-size:12.5px;color:#cbd5e1;margin-top:4px">بيانات ' + esc(nm) + ' مش راضية تتحمّل دلوقتي. جرّب تاني، أو افتح الخريطة الكاملة.</div>' +
        '<button type="button" onclick="try{premGoZone(0,\'' + z + '\')}catch(e){}" style="margin-top:8px;width:100%;background:#c9a24a;border:0;border-radius:10px;padding:10px;font-weight:900;color:#0b1626">حاول تاني</button>' +
        '<button type="button" onclick="try{window.pmFullMap()}catch(e){}" style="margin-top:6px;width:100%;background:#16294a;border:1px solid #c9a24a88;border-radius:10px;padding:10px;font-weight:900;color:#e6c36a">رجوع للخريطة كاملة</button>';
    } catch (e) { }
  }
  function pmZoneBackBar() {
    try {
      var w = document.getElementById('mapWrap'); if (!w || !w.parentNode) return;
      var old = document.getElementById('pmZoneBn'); if (old) old.remove();
      var b = document.createElement('div'); b.id = 'pmZoneBn';
      b.style.cssText = 'margin:8px 0;text-align:center';
      b.innerHTML = '<button type="button" onclick="try{window.pmFullMap()}catch(e){}" style="background:#16294a;border:1px solid #c9a24a88;border-radius:10px;padding:8px 14px;font:900 12.5px Cairo,sans-serif;color:#e6c36a;width:100%">رجوع للخريطة كاملة</button>';
      w.parentNode.insertBefore(b, w);
    } catch (e) { }
  }
  /* الباب الوحيد للخريطة الكاملة: بنمسح وضع المنطقة ونفتح الخريطة العادية (هنا بس بيشتغل prem_map_get) */
  window.pmFullMap = function () {
    try {
      window.__pmOneZone = null; window.__pmFastZone = null; window.__pmFastCard = 0;
      window.__pmFastFailed = null; window.__pmFastPainted = 0; window.__pmLockZone = null;
      window.__pmPlotFast = 0; window.__pmNoGeom = ''; window.__pmTarget = null; window.__pmZoneOnlyOn = 0;
      var b = document.getElementById('pmZoneBn'); if (b) b.remove();
    } catch (e) { }
    try { if (window.premMap) window.premMap(); } catch (e2) { }
  };
  /* ===== 1063: CADFIX خارج التحميل الأول =====
     ٧١٧ كيلوبايت إحداثيات ومساحات قطع من رسم الكاد، مفيش حاجة على مسار الزائر بتقراها.
     بتتحمّل مرة واحدة، عند فتح الخريطة الذهبية بس، وبعد كده المتصفح بيكاشّها.
     قاعدة ١٠٦٣: pmCadReady بترجع دايماً — لو الملف ما وصلش الخريطة بتكمل بإحداثيات الداتا
     زي ما كانت قبل ١٠٦٣، ممنوع سبينر أو خريطة فاضية بسبب ملف. */
  var __cadR = null;
  window.pmCadReady = function () {
    if (window.CADFIX) return Promise.resolve(true);
    if (__cadR) return __cadR;
    if (!tok) return Promise.resolve(false);          /* زائر من غير جلسة: مفيش تحميل أصلاً */
    __cadR = new Promise(function (res) {
      var done = false;
      function fin(ok) { if (done) return; done = true; res(!!ok); }
      function load(src, next) {
        var el = document.createElement('script');
        el.src = src; el.async = false;
        el.onload = function () { next(true); };
        el.onerror = function () { try { pmDbg('cadfix load fail: ' + src); } catch (e) { } next(false); };
        (document.head || document.documentElement).appendChild(el);
      }
      load('cadfix-1063.js?v=1063', function (ok1) {
        if (!ok1) { fin(false); return; }
        load('cadfix36-patch.js?v=1063', function () { fin(!!window.CADFIX); });
      });
      setTimeout(function () { fin(!!window.CADFIX); }, 15000);   /* سقف: الخريطة ما تتعلّقش */
    });
    return __cadR;
  };
  window.__pmCadReady = window.pmCadReady;
  function pmZoneOnly(nm, flt) {
    window.__pmFastFailed = null;
    if (!nm || !tok) { pmZoneFailCard(nm); return; }
    var reqId = (window.__pmFastReq = (window.__pmFastReq || 0) + 1);
    /* 1058: فتحة المنطقة بقت نداء واحد — prem_zone_open بترجّع الباندل + متوسط المنطقة (av)
       + حدود غير متاحة (nob) + شريط المطار (strip) في نفس الرد. مفيش prem_zones_light على المسار ده،
       مفيش prem_map_get، ومفيش ملفات ستاتيك. المنطقة المخفية بترجع null من السيرفر = مش متاحة. */
    /* 1073: باندل المنطقة و CADFIX في نفس الوقت.
       قبل كده: pmCadReady (٧١٧ كيلو + باتش ٧ كيلو) لازم يخلص الأول، وبعد كده prem_zone_open (٤١–١٥٦ كيلو).
       الرسم مالوش علاقة بالكاد: الهندسة جاية في باندل المنطقة، والتحويل cad2lon/cad2lat ثوابت في الملف ده نفسه.
       الكاد بيلزم لمساحات القطع وإحداثياتها التفصيلية، وده بيوصل في الخلفية قبل أي لمسة على قطعة. */
    var _mpN = function () { try { return Math.round((window.performance && performance.now ? performance.now() : Date.now())); } catch (e) { return 0; } };
    var _mp = (window.__mapPerf = { zone: nm, t_open: _mpN(), t_zone_req: null, t_zone_ok: null, zone_bytes: null, t_cadfix_ok: null, cad_ok: null, t_first_canvas: null, reqs_since_open: null, bytes_since_open: null });
    var _cadP = pmCadReady();
    _cadP.then(function (ok) { try { _mp.t_cadfix_ok = _mpN(); _mp.cad_ok = !!ok; } catch (e) { } });
    _mp.t_zone_req = _mpN();
    rpcR('prem_zone_open', { p_token: tok, p_name: nm }, 20000, 2).then(function (B) {
        try { _mp.t_zone_ok = _mpN(); try { _mp.zone_bytes = JSON.stringify(B).length; } catch (eB) { _mp.zone_bytes = null; } } catch (e) { }
        if (window.__pmFastReq !== reqId) { try { _mp.dropped = 'stale-req'; } catch (e) { } return; }      /* فتحة تانية بدأت — الرد ده قديم */
        if (!B || !B.plots || !B.plots.length) {
          /* 1073: رد ٢٠٠ بجسم فاضي. قبل ما نقول «مش متاحة» بنحاول مرة واحدة بعد نص ثانية —
             لو ده تقطيع مؤقت (فتح سريع ورا بعض) المحاولة التانية بترسم، ولو المنطقة فعلاً مخفية
             المحاولة التانية بترجع فاضية كمان وبنقولها. */
          var _er = window.__pmEmptyRetry || (window.__pmEmptyRetry = { nm: '', t: 0, n: 0 });
          if (_er.nm !== nm || (Date.now() - _er.t) > 4000) { _er.nm = nm; _er.t = Date.now(); _er.n = 0; }
          _er.n++;
          try { _mp.dropped = 'empty-body'; _mp.retry_n = _er.n; } catch (e) { }
          if (_er.n <= 1) {
            try { pmDbg('zoneOpen: جسم فاضي — محاولة تانية'); } catch (e2) { }
            setTimeout(function () { try { pmZoneOnly(nm, flt); } catch (e3) { } }, 500);
            return;
          }
          pmDbg('zoneOpen: مش متاحة (مخفية أو مش موجودة): ' + nm); pmZoneFailCard(nm); return;
        }
        try { if (B.av != null && isFinite(+B.av)) { var _am0 = window.pmAvgArea || {}; _am0[nm] = +B.av; window.pmAvgArea = _am0; } } catch (eA0) { }
        try {
          if (B.nob && B.nob.length) {
            var _nb0 = window.pmNoBoundary || {};
            B.nob.forEach(function (k) { var kk = String(k); _nb0[kk.indexOf('|') >= 0 ? kk : (nm + '|' + kk)] = 1; });
            window.pmNoBoundary = _nb0;
          }
        } catch (eN0) { }
        try { if (B.strip && window.pmStripPrime) window.pmStripPrime(B.strip); } catch (eS0) { }
        try { if (B.svc && B.svc.length && window.pmSvcPrime) window.pmSvcPrime(nm, B.svc); } catch (eV0) { }
        try { if (B.marks && B.marks.length && window.pmMarksPrime) window.pmMarksPrime(nm, B.marks); } catch (eM0) { }
        try { if (B.soc && window.pmSocPrime) window.pmSocPrime(nm, B.soc); } catch (eSo0) { }
        var D = pmZoneFastD(B, nm);
        if (!D) { try { _mp.dropped = 'fastD-null'; } catch (e) { } pmDbg('zoneOnly: شكل غير متوقع'); pmZoneFailCard(nm); return; }
        if (!document.getElementById('mapWrap')) { try { _mp.dropped = 'no-mapWrap'; } catch (e) { } return; }
        window.__pmFastPainted = 1; window.__pmZoneOnlyOn = 1;
        pmDbg('zoneOnly ok: ' + nm);
        try { mapInit(D, flt); } catch (e2) { window.__pmFastPainted = 0; pmDbg('zoneOnly paint fail: ' + String(e2 && e2.message).slice(0, 60)); pmZoneFailCard(nm); return; }
        try { requestAnimationFrame(function () { try {
          _mp.t_first_canvas = _mpN();
          var _rs = (window.performance && performance.getEntriesByType) ? performance.getEntriesByType('resource') : [], _n = 0, _b = 0;
          _rs.forEach(function (r) { if (r.startTime >= (_mp.t_open || 0)) { _n++; _b += (r.transferSize || r.encodedBodySize || 0); } });
          _mp.reqs_since_open = _n; _mp.bytes_since_open = _b; _mp.painted = 1;
        } catch (e) { } }); } catch (e) { }
        try { if (window.__pmSkelReset) window.__pmSkelReset(); } catch (eSR) { }
        try { if (B.av != null && isFinite(+B.av)) { var _am1 = window.pmAvgArea || {}; _am1[nm] = +B.av; window.pmAvgArea = _am1; } } catch (eA1) { }
        pmLoadStrip(0);
        pmZoneBackBar();
    }).catch(function (e) {
      if (window.__pmFastReq !== reqId) return;
      pmDbg('zoneOnlyFail: ' + String((e && (e.code || e.message)) || 'no-code').slice(0, 40));
      pmZoneFailCard(nm);
    });
  }
  function pmPlotMissMsg(zn, num) {
    try { if (window.pmClearPlotCard) window.pmClearPlotCard(); } catch (e) { }
    try { var m = document.getElementById('mMsg'); if (m) m.textContent = 'مفيش قطعة رقم ' + num + ' في ' + zn; } catch (e2) { }
  }
  var PM_STAGE_D = null;
  window.premMap = function (flt) {
    pmReg(window.premMap);
    window.__pmView = { f: 'premMap', a: [flt] };
    /* v444: كاميرا محفوظة من فتحة سابقة ما تتوّرش لفتحة جديدة — بتتصفّر مع كل فتح */
    try { window.__pmKeepView = null; } catch (ePK) { }
    shell('<div id="mapWrap" style="margin-top:8px"><div class="pmSkel" style="' + C + '">بيتم تحميل الخريطة…</div></div>', 'الخريطة المتقدمة');
    window.__pmFastPainted = 0; window.__pmFastCard = 0; window.__pmZoneOnlyOn = 0;
    var _fzN = null; try { _fzN = window.__pmOneZone || null; window.__pmOneZone = null; } catch (eFZ0) { }
    /* 1066: في وضع المنطقة الواحدة مفيش خريطة كاملة تتجهز — prem_zones_light كان بيتنادى هنا مع prem_zone_open
       على نفس الفتحة (شكوى QA). المعاينة والحمولة الخفيفة للخريطة الكاملة بس. */
    if (!_fzN) { pmZonesLight().then(function (L) { try { window.pmMapPreview((L && L.zo) || []); } catch (e) { } }).catch(function () { }); }
    /* 1052: فتحة المنطقة مالهاش علاقة بالخريطة الكاملة — مفيش prem_map_get ومفيش رسم للشجرة كلها.
       ده اللي كان بيجمّد الصفحة ٣٨–٤٥ ثانية (قياس QA من برّه الصفحة). الخريطة الكاملة ليها باب واحد:
       زرار «رجوع للخريطة كاملة». المنطقة بتترسم من بانلها لوحده. */
    if (_fzN) { try { pmZoneOnly(_fzN, flt); } catch (eZO) { pmDbg('zoneOnly throw'); pmZoneFailCard(_fzN); } return; }
    var _cadR = pmCadReady();
    var _pmD = _cadR.then(function () { return PM_STAGE_D ? Promise.resolve(PM_STAGE_D) : rpcR('prem_map_get', { p_token: tok }, 60000, 3).then(function (D) { PM_STAGE_D = D; return D; }); });
    /* v442: أول رسم من هندسة المناطق (~١٠٣ كيلو مضغوط) بدل ما نستنى البلوب الكامل (٦٥١ كيلو).
       الهندسة كاملة الدقة — مفيش تبسيط — والبلوب الكامل بيستبدلها مع الحفاظ على الزوم. */
    var _fpDone = false, _fpTries = 0;
    function _fpNote(on, txt) {
      try {
        var w = document.getElementById('mapWrap'); if (!w || !w.parentNode) return;
        var el = document.getElementById('pmFullBn');
        if (!on) { if (el) el.remove(); return; }
        if (!el) { el = document.createElement('div'); el.id = 'pmFullBn'; el.style.cssText = 'margin:8px 0;background:#13233b;border:1px solid #c9a24a55;color:#cbd5e1;border-radius:12px;padding:8px 12px;font:800 12px Cairo,sans-serif;text-align:center'; w.parentNode.insertBefore(el, w); }
        el.textContent = txt || 'بنجيب باقي البيانات…';
      } catch (e) { }
    }
    try { window.__pmFpNote = _fpNote; } catch (eFP) { }   /* 1047: البانل السريع بيشغّل نفس شريط التحميل */
    if (!PM_STAGE_D) {
      var _geomSrc = null;
      try { var _gc0 = JSON.parse(localStorage.getItem('pmZG_c1') || 'null'); if (_gc0 && _gc0.d && (Date.now() - (_gc0.t || 0)) < PM_ZL_GOOD) _geomSrc = _gc0.d; } catch (eG0) { }
      var _gP = _cadR.then(function () { return _geomSrc ? Promise.resolve(_geomSrc) : rpcR('prem_zones_geom', { p_token: tok }, 20000, 1); });
      if (_geomSrc) { rpcR('prem_zones_geom', { p_token: tok }, 20000, 1).then(function (G2) { try { localStorage.setItem('pmZG_c1', JSON.stringify({ t: Date.now(), d: G2 })); } catch (eG1) { } }).catch(function () { }); }
      _gP.then(function (G) {
        try { if (!_geomSrc && G && G.zo && G.zo.length) localStorage.setItem('pmZG_c1', JSON.stringify({ t: Date.now(), d: G })); } catch (eG2) { }
        if (PM_STAGE_D || _fpDone) return;
        if (!G || !G.zo || !G.zo.length) return;
        if (document.querySelector('#mapWrap canvas')) return;
        var _z = G.zo.filter(function (z) { return z && z.P && z.P.length > 2; });
        if (!_z.length) return;
        _fpDone = true;
        mapInit({ t: [{ n: 'المناطق', s: [{ n: 'عام', l: _z.map(function (z) { return { n: z.n, p: z.P }; }) }] }], zo: G.zo, boundary: G.boundary || [], hid: G.hid || {}, cmp: G.cmp || [] }, flt);
        _fpNote(true, 'بنجيب بيانات القطع كاملة…');
      }).catch(function () { });
    }
    function _waitCam(t0) {
      return new Promise(function (res) {
        (function tick() {
          var gv = window.__pmGetView ? window.__pmGetView() : null;
          if (gv && isFinite(gv.x) && isFinite(gv.y) && isFinite(gv.s) && gv.s > 0) { window.__pmKeepView = gv; return res(); }
          if (Date.now() - t0 > 2500) return res();
          setTimeout(tick, 100);
        })();
      });
    }
    /* 1047: الكارت اللي اترسم من البانل السريع يتعاد بناؤه من البيانات الكاملة بعد ما توصل —
       أرقام البانل بتترمي، مش بتتدمج. */
    function _pmFastRerender() {
      try {
        if (!window.__pmFastCard) return;
        window.__pmFastCard = 0;
        if (!window.__pmLockZone) return;
        setTimeout(function () { try { if (typeof window.premMapFind === 'function') window.premMapFind(); } catch (e) { } }, 90);
      } catch (e0) { }
    }
    function _loadFull() {
      var _fst = false;   /* 1047: المنطقة اترسمت من البانل السريع؟ */
      _pmD.then(function (D) {
        _fst = !!window.__pmFastPainted; window.__pmFastPainted = 0;
        if (!_fpDone && !_fst) { mapInit(D, flt); _fpNote(false); pmClearStuck(); return; }
        return _waitCam(Date.now()).then(function () { mapInit(D, flt); _fpNote(false); pmClearStuck(); _pmFastRerender(); });
      }).catch(function (e) {
        /* 951: تسجيل كود فشل prem_map_get في __mapDbg عشان نعرف السبب من غير تخمين (تسجيل بس، مفيش تغيير سلوك) */
        try {
          var _mc = (e && (e.code || e.status || e.name)) || 'no-code';
          var _mm = (e && e.message) || '';
          window.__mapDbg = window.__mapDbg || [];
          if (window.__mapDbg.length < 40) window.__mapDbg.push('mapFail: ' + _mc + ' — ' + String(_mm).slice(0, 90));
          window.__pmMapErr = _mc + ' — ' + String(_mm).slice(0, 90);
        } catch (eLg) { }
        if (e.code === 'SUB_EXPIRED' || e.code === 'SESSION_LOST') { pmSessionGate(e); return; }
        if ((_fpDone || _fst) && _fpTries < 4) {
          _fpTries++;
          _fpNote(true, 'البيانات الكاملة بتتأخر — بنحاول تاني… (' + _fpTries + ')');
          setTimeout(function () { PM_STAGE_D = null; _pmD = rpcR('prem_map_get', { p_token: tok }, 60000, 2).then(function (D) { PM_STAGE_D = D; return D; }); _loadFull(); }, 15000);
          return;
        }
        var host = document.getElementById('premBody');
        if (host && !document.getElementById('pmMapFail')) { var box = document.createElement('div'); box.id = 'pmMapFail'; box.innerHTML = pmFail(e, 'premMap()'); host.insertBefore(box, host.firstChild); }
        msg(e.message);
      });
    }
    _loadFull();
  };
  /* 921: أي رسالة «تعذّر فتح الخريطة» أو توست تحميل اتعلّق على body بيتشال أول ما الخريطة ترسم —
     كان بيفضل فوق خريطة شغالة لحد ما المستخدم يدوس «حاول تاني» تاني. */
  function pmClearStuck() {
    try {
      var f = document.getElementById('pmMapFail'); if (f && f.parentNode) f.parentNode.removeChild(f);
      ['pmColdMsg', 'mInfo'].forEach(function (id) {
        var all = document.querySelectorAll('#' + id);
        for (var i = 0; i < all.length; i++) {
          var el = all[i];
          if (el && el.parentNode === document.body) el.parentNode.removeChild(el);
        }
      });
    } catch (e) { }
  }
  window.pmClearStuck = pmClearStuck;
  function mapInit(D, FLT) {
    pmClearStuck();
    var areas = [], pts = [], si = 0;
    (D.t || []).forEach(function (sec, i) { (sec.s || []).forEach(function (sub) { (sub.l || []).forEach(function (l) {
      if (l.p && l.p.length) areas.push({ name: l.n, sec: sec.n, sub: sub.n, c: zcol(l.n, sec.n, sub.n, PAL[i % PAL.length]), p: l.p });
      else if (l.pt) pts.push({ name: l.n, sec: sec.n, c: PAL[i % PAL.length], lat: l.pt[0], lon: l.pt[1] });
    }); }); });
    /*  تحذير (١١ ديسمبر ٢٠٢٦ — درس مدفوع التمن): cadfix.js بيخزّن كل قطعة كـ[خط الطول، خط العرض]، والكود تحت بيسند
       v_[0] لـq[1] (خانة خط العرض) وv_[1] لـq[2] (خانة خط الطول). يعني بعد كده lat0 بتحمل متوسط خط الطول وlon0 بتحمل
       متوسط خط العرض — عن قصد، وكل حتة في الخريطة (px، geo2cadX/Y، cad2lon/cad2lat، مفاتيح شرائح الكاد) بتقراهم
       بالترتيب ده فبيتعوّضوا. «تصحيح» ترتيب واحد منهم لوحده بيكسر الباقي: حصل في v441/v448 وخلّى مفاتيح الشرائح تطلع
       -518_12 بدل 7_12 والخطوط تختفي خالص. أي إصلاح للترتيب لازم يكون على السلسلة كلها مرة واحدة. */
    /* stage v403 (طلب المالك ١٠ ديسمبر ٢٠٢٦): إحداثيات القطع تاخد من رسم الكاد (cadfix.js) بدل الإحداثيات القديمة في الداتا.
       تغيير الإحداثيات بس — p[1]=خط العرض، p[2]=خط الطول، والمساحة p[3] لو كانت فاضية. أي رقم مش في الرسم بيفضل زي ما هو. */
    try {
      var CF_ = window.CADFIX || null;
      if (CF_) {
        var _nk = function (x) { return String(x || '').replace(/\s*[—–-]\s*\d+\s*$/, '').replace(/[\u0623\u0625\u0622]/g, '\u0627').replace(/\u0649/g, '\u064a').replace(/\s+/g, ' ').trim(); };
        var _cfIdx = {}; Object.keys(CF_).forEach(function (k) { _cfIdx[_nk(k)] = CF_[k]; });
        var _hit = 0, _all = 0;
        areas.forEach(function (a) {
          var f_ = CF_[a.name] || _cfIdx[_nk(a.name)]; if (!f_) return;
          a.p.forEach(function (q) {
            _all++;
            var v_ = f_[String(q[0])];
            if (v_) { q[1] = v_[0]; q[2] = v_[1]; if (v_[2] && !q[3]) q[3] = v_[2]; _hit++; }
          });
        });
        try { console.log('CADFIX applied ' + _hit + ' / ' + _all + ' plots'); } catch (e2) { }
      }
    } catch (e) { }
    /* مؤقتاً: المولات والخدمات وسوق الجملة مخفية من الخريطة والبحث (البيانات موجودة وما اتمسحتش) لحد ما قسم الخدمات داخل المدينة يتجهز */
    var AREAS_RAW = areas.slice(); /* v235: نسخة قبل الفلترة — صفحات العمارات (سكن اجتماعي) مش في areas فالبحث جواها كان بيقفز لمنطقة قطع */
    areas = areas.filter(function (a) { return pmCatOf(a.name) === 'lands' && !/سوق الجملة|مول|مولات/.test(a.name); }); pts = [];
    /* v247: متوسط مساحة القطعة لكل منطقة = مجموع مساحات القطع ÷ عددها (من بيانات الخريطة نفسها) — مساحة المنطقة فيها شوارع وخدمات فمينفعش تتقسم على عدد القطع */
    try { var _av = {}; AREAS_RAW.forEach(function (a) { if (_av[a.name] != null) return; var _s = 0, _n = 0; a.p.forEach(function (q) { if (q[3]) { _s += +q[3]; _n++; } }); if (_n) _av[a.name] = Math.round(_s / _n); }); window.pmAvgArea = _av; } catch (e) { }
    var all = []; areas.forEach(function (a) { a.p.forEach(function (q) { all.push(q); }); }); pts.forEach(function (q) { all.push([0, q.lat, q.lon]); });
    if (!all.length) { document.getElementById('mapWrap').innerHTML = '<div style="' + C + '">لا توجد بيانات خريطة بعد</div>'; return; }
    var lat0 = all.reduce(function (a, q) { return a + q[1]; }, 0) / all.length, lon0 = all.reduce(function (a, q) { return a + q[2]; }, 0) / all.length, kx = Math.cos(lat0 * Math.PI / 180) * 111320, ky = 110574;
    /* staging v72: تصحيح محلي CAD→قمر صناعي من نقاط ضبط على أسطح عمارات حقيقية (شريف/بندق/عثمان/138/41/50/36). IDW + تلاشي بعيد عن النقاط، الأماكن البعيدة بدون تصحيح */
    var SPCTL = [[26.436241, 31.665497, 10.16, -2.67], [26.436744, 31.665335, 8.02, -1.6], [26.441139, 31.668947, 7.75, -2.14], [26.426038, 31.66757, 9.63, -2.67], [26.421883, 31.672131, 7.49, -2.14], [26.422622, 31.675421, 5.88, -2.14], [26.383937, 31.679698, 8.83, -3.21]];
    function spCorr(lat, lon) { var K0 = 111320, cc = Math.cos(lat * Math.PI / 180); return [-2.37 / K0, 8.25 / (K0 * cc)]; } /* v73: إزاحة عامة واحدة (8.25 م شرق، 2.37 م جنوب) لكل الكاد، الدوران والمقياس مش مؤثرين */
    function px(lat, lon) { var cr = spCorr(lat, lon); return [(lon + cr[1] - lon0) * kx, -(lat + cr[0] - lat0) * ky]; }
    areas.forEach(function (a) { a.m = a.p.map(function (q) { return px(q[1], q[2]); }); var cx = 0, cy = 0; a.m.forEach(function (m) { cx += m[0]; cy += m[1]; }); a.cx = cx / a.m.length; a.cy = cy / a.m.length; });
    pts.forEach(function (q) { q.m = px(q.lat, q.lon); }); var bnd = (D.boundary && D.boundary.p) ? D.boundary.p.map(function (q) { return px(q[0], q[1]); }) : null;
    /* === staging v26: خريطة القمر الصناعي + خطوط الكاد + المناطق المسجلة مضيئة (طلب المالك ٣ ديسمبر ٤:٢١ص و٤:٢٥ص) === */
    var CADA = 1.002321523391541e-05, CADB = 5.268545457499593e-08, CADC = 31.585974730202853, CADD = -4.738336019496432e-08, CADE = 9.025128577432734e-06, CADF = 26.309973641631284, CADDET = CADA * CADE - CADB * CADD;
    function cad2lon(X, Y) { var lo = CADA * X + CADB * Y + CADC, la = CADD * X + CADE * Y + CADF; return lo + spCorr(la, lo)[1]; }
    function cad2lat(X, Y) { var lo = CADA * X + CADB * Y + CADC, la = CADD * X + CADE * Y + CADF; return la + spCorr(la, lo)[0]; }
    /* 1047: نفس تحويل الكاد متاح لبره mapInit (المسار السريع للمنطقة) — مفيش أرقام مكررة هنا */
    try { window.__pmCad2geo = function (X, Y) { return [cad2lon(X, Y), cad2lat(X, Y)]; }; } catch (eCG) { }
    /* 1064: كمّل هال أي منطقة جت من pmZoneFastD قبل ما التحويل يتعرّف (أول فتحة بعد تحميل الصفحة) */
    try {
      ((D && D.zo) || []).forEach(function (z) {
        try {
          if (!z || !z._po) return;
          if (!z.P || z.P.length < 3) {
            var _vp = [];
            z._po.forEach(function (po) { ((po && po[1]) || []).forEach(function (q) { if (!q) return; var g = [cad2lon(q[0], q[1]), cad2lat(q[0], q[1])]; if (isFinite(g[0]) && isFinite(g[1])) _vp.push(g); }); });
            var _h = pmHullPts(_vp); if (_h) z.P = _h;
          }
          delete z._po;
        } catch (e1) { }
      });
    } catch (eZO) { }
    function geo2cadX(lon, lat) { return ((lon - CADC) * CADE - CADB * (lat - CADF)) / CADDET; }
    function geo2cadY(lon, lat) { return (CADA * (lat - CADF) - (lon - CADC) * CADD) / CADDET; }
    function cadM(pts2) { var g0 = cad2lon(pts2[0], pts2[1]), g1 = cad2lat(pts2[0], pts2[1]); return px(g1, g0); }
    var SAT = {}, _satTries = {};
    /* v227: كل صورة قمر صناعي كانت بتنادي draw() كامل لوحدها — عشرات الرسمات الكاملة ورا بعض = بطء أول فتح */
    var _dswPending = false;
    function drawSoon() { if (_dswPending) return; _dswPending = true; (window.requestAnimationFrame || function (f) { setTimeout(f, 16); })(function () { _dswPending = false; draw(); }); }
    function satGet(Z, tx, ty) { var k = Z + '/' + tx + '/' + ty; if (SAT[k]) return SAT[k].ok ? SAT[k].im : null; var im = new Image(); im.crossOrigin = 'anonymous'; SAT[k] = { im: im, ok: false }; im.onload = function () { SAT[k].ok = 1; drawSoon(); }; im.onerror = function () {
      /* v456 (بلاغ المراجع: خريطة سوداء): الفشل كان بيتخزن كأنه نجاح (ok:true بصورة فاضية) فما كانش بيتحاول تاني أبداً.
         بقى يتشال من الكاش ويتعاد بعد ٤ ثواني (٣ محاولات) وبيتسجل في __mapDbg. */
      try { _satTries[k] = (_satTries[k] || 0) + 1; } catch (e) { _satTries[k] = 1; }
      try { window.__mapDbg = window.__mapDbg || []; if (window.__mapDbg.length < 20) window.__mapDbg.push('tile ' + k + ' #' + _satTries[k]); } catch (e2) { }
      try { delete SAT[k]; } catch (e3) { }
      if (_satTries[k] <= 3) setTimeout(function () { try { draw(); } catch (e4) { } }, 4000 * _satTries[k]);
    }; im.src = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/' + Z + '/' + ty + '/' + tx; return null; }
    var cadChunks = {}, cadLoading = {}, litCells = {}, litLoading = {}, labelHits = [];
    function prepCad(dd) { var ff = (dd.f || []).map(function (r) { var p2 = [], x = 0, y = 0; for (var i = 1; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; p2.push(x / 10, y / 10); } var x0 = 1e18, y0 = 1e18, x1 = -1e18, y1 = -1e18; for (var j = 0; j < p2.length; j += 2) { if (p2[j] < x0) x0 = p2[j]; if (p2[j] > x1) x1 = p2[j]; if (p2[j + 1] < y0) y0 = p2[j + 1]; if (p2[j + 1] > y1) y1 = p2[j + 1]; } p2.bb = [x0, y0, x1, y1]; return p2; }); var tt = (dd.t || []).map(function (r) { return { s: r[0], x: r[1] / 10, y: r[2] / 10 }; }); return { f: ff, t: tt }; }
    /* v442: لما الخادم يرد rate_limited الشرائح ما تتقفلش بسكوت — حالة ظاهرة + إعادة محاولة */
    var _cadLim = { tries: 0, timer: 0 };
    function cadLimitUI(on, txt) {
      try {
        var w = document.getElementById('mapWrap'); if (!w || !w.parentNode) return;
        var el = document.getElementById('pmCadLim');
        if (!on) { if (el) el.remove(); return; }
        if (!el) { el = document.createElement('div'); el.id = 'pmCadLim'; el.style.cssText = 'margin:8px 0;background:#3a2a10;border:1px solid #c9a24a88;color:#f3d9a4;border-radius:12px;padding:8px 12px;font:800 12px Cairo,sans-serif;text-align:center'; w.parentNode.insertBefore(el, w); }
        el.textContent = txt || 'خطوط القطع مش بتحمّل دلوقتي — بنحاول تاني…';
      } catch (e) { }
    }
    /* 1058: شرائح الكاد بقت جوه رد prem_plot_card (cells) — بنحطها في نفس كاش الرسم
       فـcadLoad ما ينزّلش c/<key>.json تاني. p جاي متر جاهز (مفيش فك دلتا ولا قسمة على ١٠). */
    function pmPrimeCells(cells) {
      try {
        (cells || []).forEach(function (c) {
          if (!c || !c.c || cadChunks[c.c]) return;
          var ff = (c.f || []).map(function (rec) {
            var p2 = [];
            ((rec && rec.p) || []).forEach(function (q) { if (q && q.length >= 2 && isFinite(+q[0]) && isFinite(+q[1])) p2.push(+q[0], +q[1]); });
            if (p2.length < 6) return null;
            var bb = rec && rec.bb, x0 = 1e18, y0 = 1e18, x1 = -1e18, y1 = -1e18;
            if (bb && bb.length === 4 && isFinite(+bb[0])) { x0 = +bb[0]; y0 = +bb[1]; x1 = +bb[2]; y1 = +bb[3]; }
            else { for (var j = 0; j < p2.length; j += 2) { if (p2[j] < x0) x0 = p2[j]; if (p2[j] > x1) x1 = p2[j]; if (p2[j + 1] < y0) y0 = p2[j + 1]; if (p2[j + 1] > y1) y1 = p2[j + 1]; } }
            p2.bb = [x0, y0, x1, y1];
            return p2;
          }).filter(function (x) { return !!x; });
          var tt = (c.t || []).map(function (r) { return { s: r[0], x: +r[1], y: +r[2] }; });
          cadChunks[c.c] = { f: ff, t: tt };
        });
      } catch (e) { }
    }
    window.__pmPrimeCells = pmPrimeCells;
    window.__pmLabelHit = function (x, y) { return pmLabelHit(x, y); };
    window.__pmLabelDbg = function () { try { return { n: (labelHits || []).length, vs: v.s, spotZ: spotZ, chunks: Object.keys(cadChunks || {}).length, areas: (areas || []).length }; } catch (e) { return { err: String(e && e.message) }; } };
    function cadLoad(k) {
      if (cadChunks[k] || cadLoading[k] || !window.SPMapGet) return;
      cadLoading[k] = 1;
      window.SPMapGet('c/' + k + '.json').then(function (dd) {
        cadChunks[k] = prepCad(dd); cadLoading[k] = 0;
        try { window.__cadDbg = window.__cadDbg || { keys: [], ok: 0, fail: 0, errs: [] }; window.__cadDbg.ok++; if (window.__cadDbg.keys.indexOf(k) < 0 && window.__cadDbg.keys.length < 12) window.__cadDbg.keys.push(k); } catch (eO) { }
        if (_cadLim.tries) { _cadLim.tries = 0; cadLimitUI(false); }
        if (!window.__cdq) { window.__cdq = requestAnimationFrame(function () { window.__cdq = 0; draw(); }); }
      }).catch(function (e) {
        cadLoading[k] = 0;
        /* v450: تشخيص + إعادة محاولة — بدل ما الشريحة تتخزن فاضية للأبد من غير أي أثر */
        try {
          window.__cadDbg = window.__cadDbg || { keys: [], ok: 0, fail: 0, errs: [] };
          window.__cadDbg.fail++;
          if (window.__cadDbg.errs.length < 8) window.__cadDbg.errs.push(k + ': ' + String(e && (e.message || e)).slice(0, 40));
        } catch (eD) { }
        if (String(e && e.message) === 'nokey') {
          /* v451: الشريحة مش موجودة في التخزين (السيرفر رد null) — دي حالة نهائية، ما نعيدش المحاولة عليها للأبد */
          cadChunks[k] = { f: [], t: [] }; return;
        }
        if (String(e && e.message) !== 'rate_limited') {
          /* فشل شبكة/مهلة: ما نخزّنش فاضي — نسيبها تتحاول تاني بعد ٨ ثواني */
          _cadLim.retry = (_cadLim.retry || 0) + 1;
          if (_cadLim.retry <= 12 && !_cadLim.rtimer) {
            _cadLim.rtimer = setTimeout(function () { _cadLim.rtimer = 0; try { draw(); } catch (eR) { } }, 8000);
          }
          return;
        }
        _cadLim.tries++;
        if (_cadLim.tries > 8) { cadLimitUI(true, 'خطوط القطع مش متاحة دلوقتي — حدّث الصفحة بعد شوية'); return; }
        cadLimitUI(true, 'خطوط القطع بتتأخر — بنحاول تاني… (' + _cadLim.tries + ')');
        if (!_cadLim.timer) _cadLim.timer = setTimeout(function () { _cadLim.timer = 0; try { draw(); } catch (e2) { } }, 20000);
      });
    }
    var litAreas = {}, litAll = null; if (window.SPMapGet) { window.SPMapGet('cl_all.json').then(function (dd) { litAll = dd; for (var an in dd) litAreas[an] = 1; drawSoon(); }).catch(function () {}); } try { if (window.pmCadLoad) setTimeout(function () { try { window.pmCadLoad(); } catch (e) { } }, 1200); } catch (e) { }
    var ZN_SHOW = {}; /* طلب المالك ٣ ديسمبر ٣:٣٩م: إخفاء كل المناطق (منها جاردن سيتي ٤ وسوق الجملة) لحد ما يخلص معايرة المناطق الناقصة والتصنيف الداخلي — إخفاء مش مسح، البيانات موجودة */
    ((D && D.zo) || []).forEach(function (z) { if (window.__pmRN && window.__pmRN[z.n]) z.n = window.__pmRN[z.n]; });
    var ZZ = ((D && D.zo) || []).filter(function (z) { return ZN_SHOW[z.n] && z.P && z.P.length > 2; }).map(function (z) { var m = z.P.map(function (q) { return px(q[1], q[0]); }), cx = 0, cy = 0; m.forEach(function (t) { cx += t[0]; cy += t[1]; }); return { n: z.n, a: z.a, s: z.s, u: z.u, m: m, cx: cx / m.length, cy: cy / m.length }; });
    var sorted = areas.slice().sort(function (a, b) { return b.p.length - a.p.length; });
    var haveN = {}; areas.forEach(function (a) { haveN[a.name] = 1; });
    var ZL = []; ZZ.forEach(function (zz, i) { if (!ZN_SHOW[zz.n] && !haveN[zz.n] && !/بدون اسم/.test(zz.n) && !/طرح مسكن/.test(zz.n) && !/الحي الثامن - بلوك [A-D] - قطعة/.test(zz.n)) ZL.push({ i: i, zz: zz }); }); /* ZN_SHOW خارج القائمة: قاعدة ١٤ — مفيش مناطق غير القطع في المختار */
    function zlab(o) { return esc((o.zz.u ? '؟ ' : '') + o.zz.n); }
    var FLT2 = FLT || null;
    /* v253 stage: شريط «صور المنطقة» جوه شاشة المنطقة (مش غلاف على الكارت) */
    function zoneGalleryBar(nm, f) {
      try {
        var old = document.getElementById('zGalBar'); if (old) old.remove();
        var ph = ((window.__pmZP || {})[nm] || []).filter(Boolean); if (!ph.length || !f || !f.parentNode) return;
        var bar = document.createElement('div'); bar.id = 'zGalBar';
        bar.style.cssText = 'flex:1 1 100%;display:flex;align-items:center;gap:6px;overflow-x:auto;padding:4px 0 2px;-webkit-overflow-scrolling:touch';
        var lab = document.createElement('button'); lab.type = 'button';
        lab.style.cssText = 'flex:0 0 auto;background:#0b1626;border:1px solid #e6c36a99;color:#f2e3ac;font:800 11px system-ui,sans-serif;border-radius:999px;padding:6px 10px;cursor:pointer';
        lab.textContent = 'صور المنطقة (' + ph.length + ')'; lab.onclick = function () { window.pmGalList(ph, 'صور ' + nm); };
        bar.appendChild(lab);
        ph.forEach(function (src) {
          var im = document.createElement('img'); im.src = src; im.loading = 'lazy'; im.alt = '';
          im.style.cssText = 'flex:0 0 auto;width:62px;height:46px;object-fit:cover;border-radius:8px;border:1.5px solid #c9a24a77;cursor:zoom-in';
          im.onclick = function () { window.pmGalList(ph, 'صور ' + nm); };
          bar.appendChild(im);
        });
        f.parentNode.appendChild(bar);
      } catch (e) { }
    }
    function setLock(nm) { var s = document.getElementById('mA'), f = document.getElementById('mAFixed'), ch = document.getElementById('mAChg'); if (!s || !f) return; window.__pmLockZone = nm || null; if (nm) { s.style.display = 'none'; f.style.display = 'inline-flex'; f.textContent = nm; /* v309: الترتيب العنوان ← الوصف ← الصور ← الخريطة */ try { var _dz = document.getElementById('mDesc'); if (!_dz) { _dz = document.createElement('div'); _dz.id = 'mDesc'; _dz.style.cssText = 'flex:1 1 100%;margin-top:2px'; f.parentNode.appendChild(_dz); } } catch (eD) { } zoneGalleryBar(nm, f); } else { s.style.display = ''; f.style.display = 'none'; f.textContent = ''; var _gb = document.getElementById('zGalBar'); if (_gb) _gb.remove(); var _d0 = document.getElementById('mDesc'); if (_d0) _d0.remove(); } }
    window.premAreaChg = function () { }; window.premLockName = function (nm) { setLock(nm); }; window.premZoomPoly = function (P) { try { var bx0 = 1e12, bx1 = -1e12, by0 = 1e12, by1 = -1e12; P.forEach(function (q) { var m = px(q[1], q[0]); bx0 = Math.min(bx0, m[0]); bx1 = Math.max(bx1, m[0]); by0 = Math.min(by0, m[1]); by1 = Math.max(by1, m[1]); }); var zc = size(); v.x = (bx0 + bx1) / 2; v.y = (by0 + by1) / 2; v.s = Math.min(zc[0] / (bx1 - bx0 + 60), zc[1] / (by1 - by0 + 60), 8);/* v315: المناطق اللي مالهاش طبقة قطع (منازل اجتماعي ٢ و٣ وغيرها) — بنرسم حدود مضلعها فوق الخريطة عشان تبان */
window.__pmZoomPoly = P;
if (!draw.__pmZH) { draw.__pmZH = 1; window.__pmZoomHook = 1; var _d0 = draw; draw = function () { _d0.apply(null, arguments); try { var Q = window.__pmZoomPoly; if (Q && Q.length > 2 && !Q.__hidden) { ctx.beginPath(); Q.forEach(function (q, i) { var s2 = toS(px(q[1], q[0])); if (!i) ctx.moveTo(s2[0], s2[1]); else ctx.lineTo(s2[0], s2[1]); }); ctx.closePath(); /* 1043: شيلنا الغسيل الأصفر وخط الغلاف المحدب — المالك رفض الاتنين (١:٤٨ و١:٥٠ص). مفيش fill ومفيش stroke هنا. */ } } catch (eQ) { } }; }
draw(); } catch (e) { } };
    function lockArea(nm) { setLock(nm); var _ms = document.getElementById('mA'); if (!_ms) return; var _hit = [].slice.call(_ms.options).filter(function (o) { return o.textContent.replace(/^؟ /, '').trim() === String(nm).trim(); })[0]; if (!_hit) return; /* v236: العمارات/السكن الاجتماعي مش في قائمة الزونات (القايمة مفلترة ومرتبة) فالفهرس مش بيمثلها — الهيدر يفضل مقفول على زون العمارات */ if (_ms.value === _hit.value) return; _ms.value = _hit.value; try { _ms.dispatchEvent(new Event('change')); } catch (e) { } }
    function clsOK(n) { if (/^حديقة - النخيل$/.test(n)) return false; return !FLT2 || pmLandClass(n) === FLT2 || (FLT2 === 'malls_open' && pmCatOf(n) === 'malls_open') || (FLT2 === 'services' && pmCatOf(n) === 'services') || (FLT2 === 'parks' && pmCatOf(n) === 'parks'); }
    var grp = {}, order = [], majs = [];
    areas.forEach(function (a, i) {
      if (!clsOK(a.name)) return;
      /* v219: الإسكان الاجتماعي/العمارات بره قائمة البحث برقم القطعة (بند ٣) — بتفضل على الخريطة وبتتفتح من كارت الإسكان الاجتماعي. في خريطة الإسكان الاجتماعي نفسها بتظهر عادي. */
      if (pmBldg(a.name) && FLT2 !== 'soc_build' && FLT2 !== 'housing') return;
      if (/^مجاورة \d+$/.test(a.name)) { majs.push([i, a.name]); return; }
      var g = a.sub || a.sec || 'أخرى'; if (!grp[g]) { grp[g] = []; order.push(g); } grp[g].push('<option value="' + i + '">' + esc(a.name) + '</option>');
    });
    majs.sort(function (x, y) { return parseInt(x[1].replace(/\D+/g, ''), 10) - parseInt(y[1].replace(/\D+/g, ''), 10); });
    var opts = (majs.length ? '<optgroup label="المجاورات">' + majs.map(function (m) { return '<option value="' + m[0] + '">' + esc(m[1]) + '</option>'; }).join('') + '</optgroup>' : '') +
      order.filter(function (g) { return grp[g].length; }).map(function (g) { var gl = g.replace(/\s*[—-]\s*مسودة.*$/, '').replace(/\s*\(أرقامها من الأوتوك[ا]د\)$/, ''); if (/مضافة من الكاد/.test(gl)) gl = 'مناطق مضافة'; return '<optgroup label="' + esc(gl) + '">' + grp[g].join('') + '</optgroup>'; }).join('');
    opts = opts + pmxOpts;
    /* v265: مناطق العمارات في قائمة الاختيار — كانت القائمة قطع أراضي بس فمفيش مدخل للعمارات */
    var PMX = (typeof AREAS_RAW !== 'undefined' ? AREAS_RAW : []).filter(function (a) { try { return pmCatOf(a.name) !== 'lands'; } catch (e) { return true; } }).map(function (a) { return a.name; });
    var pmxOpts = PMX.length ? '<optgroup label="مناطق العمارات">' + PMX.map(function (nm, k) { return '<option value="x' + k + '">' + esc(nm) + '</option>'; }).join('') + '</optgroup>' : '';
    var DIVB = ';flex:0 0 44px;padding:8px 0;border-radius:10px;border:1px solid #c9a24a88;font-weight:900;font-size:14px;cursor:pointer';
    var divRow = '<div id="mDiv" style="display:none;gap:6px;flex-wrap:wrap;align-items:center;margin-top:8px"><span style="font-size:12px;color:#cbd5e1;font-weight:800">التقسيم:</span>' + ['A', 'B', 'C', 'D'].map(function (k) { return '<button type="button" data-d="' + k + '" onclick="premDiv(\'' + k + '\')" style="background:linear-gradient(160deg,#16294a,#0f1d33);color:#e6c36a' + DIVB + '">' + k + '</button>'; }).join('') + '<button type="button" data-d="all" onclick="premDiv(\'all\')" style="background:linear-gradient(160deg,#16294a,#0f1d33);color:#e6c36a' + DIVB + ';flex:0 0 64px">الكل</button></div>';
    document.getElementById('mapWrap').innerHTML = '<div style="' + C + ';padding:8px"><div style="display:flex;gap:6px;flex-wrap:wrap"><select id="mA" style="' + I + ';flex:1 1 100%">' + opts + '</select><span id="mAFixed" style="display:none;' + I + ';flex:1 1 100%;align-items:center;font-weight:900;color:#e6c36a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></span><input id="mN" autocomplete="off" placeholder="رقم القطعة / العمارة" inputmode="numeric" onfocus="setTimeout(function(){var w=document.getElementById(\'mapWrap\');if(w)w.scrollIntoView({block:\'start\'})},350)" style="' + I + ';flex:1 1 120px;min-width:0"><button onclick="premMapFind()" style="' + B + '">بحث</button><button onclick="premCover()" style="' + B2 + ';padding:8px 10px">تغطية</button></div>' + divRow + '<div id="mMsg" style="font-size:12px;color:#fca5a5"></div></div>' +
      '<div id="mWrap" style="position:relative;height:58vh;border-radius:16px;overflow:hidden;border:1px solid #c9a24a55;background:#0e1b2e"><canvas id="mC" style="width:100%;height:100%;touch-action:none;display:block"></canvas><div style="position:absolute;left:8px;top:8px;display:flex;flex-direction:column;gap:6px"><button onclick="premMapZ(1.5)" style="' + B2 + '">+</button><button onclick="premMapZ(1/1.5)" style="' + B2 + '">-</button><button onclick="premMapFit()" style="' + B2 + '">⤢</button></div></div>' +
      '<div style="' + C + ';font-size:12px;color:#cbd5e1;line-height:1.9"><span style="color:#4f8fe0">●</span> متميز &nbsp; <span style="color:#86efac">●</span> متوسط &nbsp; <span style="color:#d4a93c">●</span> فيلات &nbsp; <span style="color:#10b981">●</span> المستثمر الصغير &nbsp; <span style="color:#94a3b8">●</span> غير مصنفة بعد &nbsp; <span style="color:#f43f5e">┅</span> حدود المدينة (تقريبية)</div>' +
      '<div id="mInfo" style="' + C + ';font-size:13px;color:#cbd5e1">اضغط على أي قطعة لتفاصيلها، أو اختر المنطقة واكتب رقم القطعة.</div>' +
      '<button onclick="premClose();try{switchTab(\'citymap\')}catch(e){}" style="' + B2 + ';width:100%">فتح مخطط المدينة (الخريطة العامة)</button><button onclick="pmBackBtn()" style="' + B2 + ';width:100%;margin-top:8px">رجوع</button>';
    window.__premAreasAll = areas; window.__premZO = (D && D.zo) || []; window.__premXF = (D && D.xf) || null;
    /* 1043: شاشة واحدة — الكروت فوق والخريطة تحتها (المالك ١:٥٤ص). */
    try { var _mw = document.getElementById('mWrap'), _mi = document.getElementById('mInfo'); if (_mw && _mi && _mi.parentNode) { _mi.parentNode.insertBefore(_mw, _mi.nextSibling); } } catch (eOrd) { }
    /* v460 (بلاغ المراجع ١١ ديسمبر): الخريطة كانت بتطلع سودا في أول فتح — الكانفس بيتقاس وهو لسه ٠×٠ فيرسم على ولا حاجة.
       بنراقب المقاس لحد ما الكونتينر ياخد مقاسه وبعدين نعيد الرسم مرة واحدة. و__mapDbg بقى موجود دايماً للتشخيص. */
    try {
      window.__mapDbg = window.__mapDbg || [];
      window.__mapDbg.push('mapInit: ' + ((window.__premZO || []).length) + ' zone(s)');
      (function _paintGuard(t) {
        var c = document.getElementById('mC');
        if (!c) { if (t < 25) setTimeout(function () { _paintGuard(t + 1); }, 120); return; }
        var cw = c.clientWidth, ch = c.clientHeight;
        if (cw < 40 || ch < 40) { if (t < 25) setTimeout(function () { _paintGuard(t + 1); }, 120); return; }
        if (c.width !== Math.round(cw * dpr) || c.height !== Math.round(ch * dpr)) {
          if (window.__mapDbg.length < 40) window.__mapDbg.push('repaint ' + cw + 'x' + ch);
          try { fit(); } catch (e1) { try { draw(); } catch (e2) { } }
        } else if (t === 0 && window.__mapDbg.length < 40) window.__mapDbg.push('paint ok ' + cw + 'x' + ch);
      })(0);
    } catch (eP) { }
    /* v314: «مفيش مخطط مسجل» كانت بتطلع لأي منطقة بتتفتح قبل ما حمولة الخريطة توصل (مثال المالك: منازل اجتماعي ٢ و٣)
       — بعد التحميل بنعيد حساب وجود الهندسة ونشيل العلم لو المضلع موجود */
    try {
      if (window.__pmNoGeom) {
        var _ngN = window.__pmNoGeom;
        var _ngZ = (window.__premZO || []).filter(function (z) { return z.n === _ngN; })[0];
        var _ngA = (AREAS_RAW || []).filter(function (a) { return a.name === _ngN; })[0];
        if ((_ngZ && _ngZ.P && _ngZ.P.length > 2) || (_ngA && _ngA.p && _ngA.p.length)) window.__pmNoGeom = '';
      }
    } catch (eNG) { }
    premBar(); var cv = document.getElementById('mC'), ctx = cv ? cv.getContext('2d') : null, dpr = Math.min(devicePixelRatio || 1, 2);
    /* 1068: في وضع المنطقة الواحدة مفيش showZone بينادى، فـspotZ كان بيفضل null وareaMode يقفل،
       وأرقام القطع (المسار اللي بيشتغل تحت زوم ٠٫٥) ما كانتش بتترسم خالص. المنطقة المقفولة هي المنطقة المفتوحة. */
    var v = { x: 0, y: 0, s: 1 }, sel = null, spotZ = (window.__pmZoneOnlyOn ? (window.__pmLockZone || window.__pmSpotZ || null) : null), ptr = {}, pinch = null, drag = null, moved = false;
    try { if (spotZ) window.__pmSpotZ = spotZ; } catch (eSZ0) { }
    /* v444: الكاميرا بتتقرأ من المتغير الحقيقي للخريطة، وأي حد يقراها بياخد آخر قيمة محسوبة */
    try { window.__pmGetView = function () { return { x: v.x, y: v.y, s: v.s }; }; } catch (eV) { }
    var b = { x0: 1e12, y0: 1e12, x1: -1e12, y1: -1e12 };
    (bnd || []).forEach(function (m) { b.x0 = Math.min(b.x0, m[0]); b.x1 = Math.max(b.x1, m[0]); b.y0 = Math.min(b.y0, m[1]); b.y1 = Math.max(b.y1, m[1]); }); areas.forEach(function (a) { a.m.forEach(function (m) { b.x0 = Math.min(b.x0, m[0]); b.x1 = Math.max(b.x1, m[0]); b.y0 = Math.min(b.y0, m[1]); b.y1 = Math.max(b.y1, m[1]); }); }); pts.forEach(function (q) { b.x0 = Math.min(b.x0, q.m[0]); b.x1 = Math.max(b.x1, q.m[0]); b.y0 = Math.min(b.y0, q.m[1]); b.y1 = Math.max(b.y1, q.m[1]); });
    /* 1069 (بلاغ QA: زرار + ميت بعد إعادة فتح منطقة): premMap بيعيد بناء mapWrap، فالـcanvas اللي في الإغلاق
       القديم بيتفصل من الصفحة وclientWidth بيبقى ٠، فالتكبير كان يتحسب على ولا حاجة. بنجيب العنصر الحالي. */
    function size() { if (!cv || !cv.isConnected) { cv = document.getElementById('mC'); if (!cv) return; try { ctx = cv.getContext('2d'); } catch (eCtx) { } } var w = cv.clientWidth, h = cv.clientHeight, W = Math.round(w * dpr), H = Math.round(h * dpr); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } return [w, h]; }
    /* staging v80: اختيار التقسيم (A/B/C/D) لبلوكات الحي الثامن — يعرض قطع البلوك المختار بس والبحث يبقى جواه */
    function stopSat() { try { window.__premSatTok = (window.__premSatTok || 0) + 1; var c = document.getElementById('mSatC'); if (c && c.__raf) { cancelAnimationFrame(c.__raf); c.__raf = 0; } } catch (e) { } }
    function divOK(n) { var m = /الحي الثامن - بلوك ([A-D])/.exec(n || ''); if (!m) return true; var d = window.__pmDiv; return !d || d === 'all' || d === m[1]; }
    function paintDiv() { var el = document.getElementById('mDiv'); if (!el) return; [].slice.call(el.querySelectorAll('button[data-d]')).forEach(function (b) { var on = (window.__pmDiv === b.getAttribute('data-d')); b.style.background = on ? 'linear-gradient(160deg,#e6c36a,#c9a24a)' : 'linear-gradient(160deg,#16294a,#0f1d33)'; b.style.color = on ? '#0b1626' : '#e6c36a'; }); }
    function divSync(nm) {
      var m = /الحي الثامن - بلوك ([A-D])/.exec(nm || ''), el = document.getElementById('mDiv');
      if (!el) return;
      if (!m) { window.__pmDiv = null; el.style.display = 'none'; return; }
      el.style.display = 'flex';
      if (!window.__pmDiv) window.__pmDiv = m[1];
      paintDiv();
    }
    window.premDiv = function (k) {
      stopSat(); window.__pmDiv = k; paintDiv();
      if (k !== 'all') {
        var nm = 'بيت الوطن الحي الثامن - بلوك ' + k, idx = -1;
        areas.forEach(function (a, i) { if (a.name === nm) idx = i; });
        if (idx > -1) { var s2 = document.getElementById('mA'); if (s2) s2.value = String(idx); var a2 = areas[idx]; setLock(a2.name); var i2 = document.getElementById('mN'); if (i2) i2.value = ''; showZone({ n: a2.name, m: pmHull(a2.m) }); }
      } else {
        var bx0 = 1e12, bx1 = -1e12, by0 = 1e12, by1 = -1e12, any = false;
        areas.forEach(function (a) { if (!/الحي الثامن - بلوك [A-D]/.test(a.name)) return; any = true; a.m.forEach(function (m) { bx0 = Math.min(bx0, m[0]); bx1 = Math.max(bx1, m[0]); by0 = Math.min(by0, m[1]); by1 = Math.max(by1, m[1]); }); });
        if (any) { var zc = size(); v.x = (bx0 + bx1) / 2; v.y = (by0 + by1) / 2; v.s = Math.min(zc[0] / (bx1 - bx0 + 60), zc[1] / (by1 - by0 + 60), 8); }
        setLock('بيت الوطن الحي الثامن - كل البلوكات'); draw();
      }
    };
    function fit() { var z = size(); v.x = (b.x0 + b.x1) / 2; v.y = (b.y0 + b.y1) / 2; v.s = Math.min(z[0] / (b.x1 - b.x0 + 200), z[1] / (b.y1 - b.y0 + 200)); draw(); /* v426: أي fit بعد ما الكارت حدد منطقة يرجّع التقريب للمنطقة نفسها — الخريطة بتتبني بعد الـRPC فكانت بترجّع المدينة كلها */ if (window.__pmZoomHold && window.__pmZoomHold.length > 2 && window.premZoomPoly) { try { window.premZoomPoly(window.__pmZoomHold); } catch (eH) { } } }
    function toS(m) { var z = size(); return [(m[0] - v.x) * v.s + z[0] / 2, (m[1] - v.y) * v.s + z[1] / 2]; }
    function draw() { if (!cv || !ctx || !document.body.contains(cv)) { var _c9 = document.getElementById('mC'); if (_c9) { cv = _c9; ctx = _c9.getContext('2d'); } } if (!cv || !ctx || !document.body.contains(cv)) return;
      var z = size(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, z[0], z[1]);
      if (v.s > 4) v.s = 4; /* سقف الزووم: أعمق من كده مفيش صور قمر صناعي والشبكة تبقى فاضية */
      /* v341: ماركر النزول من البحث — sel بيتظبط من الهدف عشان الدايرة والتظليل يبانوا */
      if (window.__pmTarget) { try { sel = { lat: window.__pmTarget.lat, lon: window.__pmTarget.lon, m: px(window.__pmTarget.lat, window.__pmTarget.lon), area: window.__pmTarget.area || '', num: String(window.__pmTarget.num == null ? '' : window.__pmTarget.num) }; } catch (eT) { } }
      /* v257 (قرار ٧ ديسمبر): منطقة مالهاش هندسة مسجّلة — الخريطة تفضل فاضية تمامًا،
         مفيش رسم مضلعات منطقة تانية تحتها (شكوى المالك: «واقف على ابني بيتك مش المنطقة») */
      if (window.__pmNoGeom) {
        ctx.fillStyle = '#0e1b2e'; ctx.fillRect(0, 0, z[0], z[1]);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = '#e6c36a'; ctx.font = '900 17px Cairo, sans-serif';
        ctx.fillText(String(window.__pmNoGeom), z[0] / 2, z[1] / 2 - 16);
        ctx.fillStyle = '#cbd5e1'; ctx.font = '800 13px Cairo, sans-serif';
        ctx.fillText('مفيش مخطط مسجّل للمنطقة دي', z[0] / 2, z[1] / 2 + 14);
        return;
      }
      /* v229: خلفية بسيطة (لون + شبكة) بتترسم فورًا — صور القمر الصناعي بتتغطى فوقها لما توصل، والرسم مش مستنيها */
      ctx.fillStyle = '#0e1b2e'; ctx.fillRect(0, 0, z[0], z[1]); var _satDrawn = 0;
      /* v26 satellite base */
      (function () {
        var x0 = v.x - z[0] / 2 / v.s, x1 = v.x + z[0] / 2 / v.s, y0 = v.y - z[1] / 2 / v.s, y1 = v.y + z[1] / 2 / v.s;
        var lonA = x0 / kx + lon0, lonB = x1 / kx + lon0, latA = lat0 - y1 / ky, latB = lat0 - y0 / ky, latC = (latA + latB) / 2;
        var Z = Math.round(Math.log2(156543.03392 * Math.cos(latC * Math.PI / 180) * v.s));
        Z = Math.max(12, Math.min(18, Z));
        var n = Math.pow(2, Z);
        var TX0 = Math.max(0, Math.floor((lonA + 180) / 360 * n)), TX1 = Math.min(n - 1, Math.floor((lonB + 180) / 360 * n));
        var mcy = function (la) { var r = la * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n; };
        var TY0 = Math.max(0, Math.floor(mcy(latB))), TY1 = Math.min(n - 1, Math.floor(mcy(latA)));
        for (var ix = TX0; ix <= TX1; ix++) for (var iy = TY0; iy <= TY1; iy++) {
          var im = satGet(Z, ix, iy); if (!im) continue; _satDrawn++;
          var lonw = ix / n * 360 - 180, lone = (ix + 1) / n * 360 - 180;
          var latN = Math.atan(Math.sinh(Math.PI * (1 - 2 * iy / n))) * 180 / Math.PI, latS = Math.atan(Math.sinh(Math.PI * (1 - 2 * (iy + 1) / n))) * 180 / Math.PI;
          var p0 = toS([(lonw - lon0) * kx, -(latN - lat0) * ky]), p1 = toS([(lone - lon0) * kx, -(latS - lat0) * ky]);
          ctx.drawImage(im, p0[0], p0[1], p1[0] - p0[0] + 0.5, p1[1] - p0[1] + 0.5);
        }
      })();
      if (!_satDrawn) { ctx.strokeStyle = 'rgba(148,163,184,.12)'; ctx.lineWidth = 1; for (var gx = 0; gx < z[0]; gx += 64) { ctx.beginPath(); ctx.moveTo(gx + .5, 0); ctx.lineTo(gx + .5, z[1]); ctx.stroke(); } for (var gy = 0; gy < z[1]; gy += 64) { ctx.beginPath(); ctx.moveTo(0, gy + .5); ctx.lineTo(z[0], gy + .5); ctx.stroke(); } }
      var r = Math.max(1.5, Math.min(5, v.s * 6)); if (bnd) { ctx.save(); if (spotZ) ctx.globalAlpha = 0.1; ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 2; ctx.setLineDash([8, 5]); ctx.beginPath(); bnd.forEach(function (m, i) { var p = toS(m); if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.stroke(); ctx.restore(); }
      var plotMode = !!sel, areaMode = !!(spotZ && !sel);
      ZZ.forEach(function (zz) { if (!divOK(zz.n)) return; if (areaMode && zz.n === spotZ) return; var lit = plotMode && zz.n === spotZ; ctx.save(); if (spotZ && !lit) ctx.globalAlpha = plotMode ? 0.07 : 0.22; ctx.beginPath(); zz.m.forEach(function (m, i) { var p = toS(m); if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); if (lit) { ctx.shadowColor = '#e6c36a'; ctx.shadowBlur = 18; } ctx.shadowBlur = 0; /* v1044 wash+stroke off zone polys */ if (lit) { ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3; ctx.stroke(); } ctx.restore(); });
      /* v412: شريط المطار التجاري — مضلعات الوحدات المرقّمة فوق الخريطة */
      if (ASTRIP && ASTRIP.units && v.s > 0.06) {
        ASTRIP.units.forEach(function (u) {
          var hot = (ASTRIPsel === u.n), P = u.P;
          ctx.save(); ctx.beginPath();
          for (var i = 0; i < P.length; i++) { var q = toS(px(P[i][1], P[i][0])); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }
          ctx.closePath();
          ctx.fillStyle = hot ? 'rgba(255,122,26,0.55)' : 'rgba(230,195,106,0.10)';
          ctx.fill();
          ctx.strokeStyle = hot ? '#ffd479' : 'rgba(230,195,106,0.60)';
          ctx.lineWidth = hot ? 2.6 : 1;
          ctx.stroke(); ctx.restore();
        });
      }
      if (v.s > 0.5 || areaMode) areas.forEach(function (a) { if (!divOK(a.name)) return; if (litAreas[a.name]) return; /* v26: الكاد هو المرجع — النقط القديمة (معايرة أقدم بانحراف ~٦م) تختفي حيث توجد خطوط الكاد */ ctx.fillStyle = a.c; ctx.globalAlpha = spotZ ? (a.name === spotZ ? 0.95 : (plotMode ? 0.07 : 0.22)) : 0.9; a.m.forEach(function (m) { var p = toS(m); if (p[0] < -5 || p[1] < -5 || p[0] > z[0] + 5 || p[1] > z[1] + 5) return; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fill(); }); }); /* v26: النقط تظهر فقط عند التقريب — خطوط الكاد هي الأساس */
      ctx.globalAlpha = 1;
      pts.forEach(function (q) { var p = toS(q.m); if (spotZ) ctx.globalAlpha = plotMode ? 0.1 : 0.22; ctx.fillStyle = '#fff'; ctx.strokeStyle = q.c; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p[0], p[1], 6, 0, 7); ctx.fill(); ctx.stroke(); });
      ctx.globalAlpha = 1;
      if (areaMode) { ctx.save(); ctx.fillStyle = 'rgba(3,8,17,0.70)'; ctx.fillRect(0, 0, z[0], z[1]); ctx.restore(); ZZ.forEach(function (zz) { if (zz.n.indexOf(spotZ + ' - قطعة ') !== 0) return; ctx.save(); ctx.beginPath(); zz.m.forEach(function (m, i) { var p = toS(m); if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); /* v1044 area wash removed */ ctx.restore(); }); areas.forEach(function (a) { if (a.name !== spotZ || litAreas[a.name]) return; a.m.forEach(function (m) { var p = toS(m); if (p[0] < -5 || p[1] < -5 || p[0] > z[0] + 5 || p[1] > z[1] + 5) return; ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(2.5, Math.min(6, v.s * 6)), 0, 7); ctx.fillStyle = a.c; ctx.globalAlpha = 1; ctx.fill(); }); }); ctx.globalAlpha = 1; }
      (function () { /* staging v63: تظليل بصمة العمارة من الكاد (مساحة الكاد) للمناطق اللي بصماتها متطابقة 1:1 */
        var FPz = (D && D.fp) || {}; for (var nm in FPz) { if (!divOK(nm)) continue; if (spotZ && nm !== spotZ) continue; if (!spotZ && v.s < 0.5) continue; var o = FPz[nm]; for (var k in o) { var pl = o[k], hot = !!(sel && sel.area === nm && String(sel.num) === k.split('~')[0] && (k.indexOf('~') < 0 && !(o[k + '~2']) ? true : (function () { var c = false, j2, i2; for (i2 = 0, j2 = pl.length - 1; i2 < pl.length; j2 = i2++) { if ((pl[i2][0] > sel.lat) !== (pl[j2][0] > sel.lat) && sel.lon < (pl[j2][1] - pl[i2][1]) * (sel.lat - pl[i2][0]) / (pl[j2][0] - pl[i2][0]) + pl[i2][1]) c = !c; } return c; })())); ctx.beginPath(); pl.forEach(function (q, i) { var p = toS(px(q[0], q[1])); if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.fillStyle = hot ? 'rgba(230,195,106,0.8)' : 'rgba(230,195,106,0.28)'; ctx.fill(); ctx.strokeStyle = hot ? '#ffffff' : 'rgba(230,195,106,0.8)'; ctx.lineWidth = hot ? 2.5 : 1; ctx.stroke(); } }
      })();
      /* v449: خطوط الكاد بترسم بعد البصمات عشان تبان فوقها مش تحتها */
      /* v26 CAD linework (dim) + plot numbers + lit registered polygons */
      (function () {
        if (!window.SPMapGet) return;
        var x0 = v.x - z[0] / 2 / v.s, x1 = v.x + z[0] / 2 / v.s, y0 = v.y - z[1] / 2 / v.s, y1 = v.y + z[1] / 2 / v.s;
        /* v441 (١١:٥٨ص): geo2cadX بتاخد (خط العرض، خط الطول) — كان الترتيب مقلوب فـCX0/CX1 بيطلعوا ~-٥١٧ ألف،
           وشرائح الكاد اللي بتتحمّل كلها مفاتيح مش موجودة، فخطوط الكاد ما كانت بتترسم أبداً على الخريطة. */
        var cAX = geo2cadX(x0 / kx + lon0, lat0 - y0 / ky), cAY = geo2cadY(x0 / kx + lon0, lat0 - y0 / ky);
        var cBX = geo2cadX(x1 / kx + lon0, lat0 - y1 / ky), cBY = geo2cadY(x1 / kx + lon0, lat0 - y1 / ky);
        var CX0 = Math.min(cAX, cBX), CX1 = Math.max(cAX, cBX), CY0 = Math.min(cAY, cBY), CY1 = Math.max(cAY, cBY);
        /* v227: تحميل شرائح الكاد بس لما تكون هتترسم فعلاً (نفس شرط الرسم) — كان بيحمّل شرائح كتير على زوم بعيد من غير ما ترسم */
        /* v442: حد ٩ شرائح في الرسمة الواحدة والأولوية للنص — عند زوم قريب من العتبة كان ممكن يتطلب ٣٠ شريحة مرة واحدة */
        if (v.s > 0.10) {
          var _cx = Math.floor(((CX0 + CX1) / 2) / 1000), _cy = Math.floor(((CY0 + CY1) / 2) / 1000), _cl = [];
          for (var gx = Math.floor(CX0 / 1000); gx <= Math.floor(CX1 / 1000); gx++) for (var gy = Math.floor(CY0 / 1000); gy <= Math.floor(CY1 / 1000); gy++) _cl.push([gx, gy, Math.abs(gx - _cx) + Math.abs(gy - _cy)]);
          _cl.sort(function (a, b) { return a[2] - b[2]; });
          for (var _ci = 0; _ci < Math.min(9, _cl.length); _ci++) cadLoad(_cl[_ci][0] + '_' + _cl[_ci][1]);
        }
        var k, ch;
        if (v.s > 0.10) {
          ctx.save(); ctx.strokeStyle = 'rgba(24,52,104,0.95)'; ctx.lineWidth = Math.max(1.8, Math.min(4, v.s * 1.4)); ctx.lineJoin = 'round'; /* v446 (اختيار المالك ١١ ديسمبر): كحلي غامق بدل الأبيض الشفاف — كان بيدوب في الرمل — والسماكة تكبر مع الزوم */
          /* v479 (بلاغ المالك ١٣ ديسمبر: «القسم الذهبي بيقف كله»): كان بيبدأ مسار جديد ويعمل stroke
             لكل مضلع كاد على حدة — 71 ألف مضلع في الملفات، وكلهم ظاهرين على zoom الـfit، يعني 71 ألف
             stroke في ردة رسم واحدة. دلوقتي كل المضلعات الظاهرة بتتجمع في مسار واحد وبتتحدد مرة واحدة. */
          ctx.beginPath(); var _anyCad = false;
          for (k in cadChunks) { ch = cadChunks[k]; ch.f.forEach(function (pl) { if (pl.bb) { var bb = pl.bb, cs = [[bb[0], bb[1]], [bb[2], bb[1]], [bb[2], bb[3]], [bb[0], bb[3]]], mnx = 1e9, mny = 1e9, mxx = -1e9, mxy = -1e9; for (var q = 0; q < 4; q++) { var pc = toS([(cad2lon(cs[q][0], cs[q][1]) - lon0) * kx, -(cad2lat(cs[q][0], cs[q][1]) - lat0) * ky]); if (pc[0] < mnx) mnx = pc[0]; if (pc[0] > mxx) mxx = pc[0]; if (pc[1] < mny) mny = pc[1]; if (pc[1] > mxy) mxy = pc[1]; } if (mxx < -30 || mxy < -30 || mnx > z[0] + 30 || mny > z[1] + 30) return; } var vis = false; for (var i = 0; i < pl.length; i += 2) { var p = toS([(cad2lon(pl[i], pl[i + 1]) - lon0) * kx, -(cad2lat(pl[i], pl[i + 1]) - lat0) * ky]); if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); if (p[0] > -30 && p[1] > -30 && p[0] < z[0] + 30 && p[1] < z[1] + 30) vis = true; } if (vis) _anyCad = true; }); }
          if (_anyCad) ctx.stroke();
          ctx.restore();
        }
        /* 1065 (بلاغ المدير + تحقق بالحساب): مسار أرقام الكاد كان بيحوّل lat في خانة x وlon في خانة y،
           عكس مسار المضلعات اللي جنبه، فكل رقم كان بيتحسب على مسافة ~٥٢٠ ألف بكسل بره الكانفس — الأرقام
           كانت موجودة في الشرائح ومش بتترسم. التصحيح: cad2lon للـx وcad2lat للـy، زي المضلعات بالظبط. */
        /* 1071h: مكان كل رقم مرسوم — الدوسة على الرقم بتفتح القطعة اللي الرقم بتاعها */
        labelHits = []; try { window.__pmLabelHits = 0; } catch (eLH0) { }
        if (v.s > 0.5) {
          ctx.font = '700 10px Cairo, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          for (k in cadChunks) { ch = cadChunks[k]; ch.t.forEach(function (t) { if (typeof t.s !== 'string' || !/^\d{1,4}$/.test(t.s)) return; if (window.__pmTarget && String(t.s) !== String(window.__pmTarget.num)) return; var p = toS([(cad2lon(t.x, t.y) - lon0) * kx, -(cad2lat(t.x, t.y) - lat0) * ky]); if (p[0] < 0 || p[1] < 0 || p[0] > z[0] || p[1] > z[1]) return; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(5,10,20,.85)'; ctx.strokeText(t.s, p[0], p[1]); ctx.fillStyle = '#fff'; ctx.fillText(t.s, p[0], p[1]); if (labelHits.length < 4000) labelHits.push({ s: t.s, x: p[0], y: p[1] }); }); try { window.__pmLabelHits = labelHits.length; } catch (eLH1) { } }
        }
        ctx.save();
        /* v478 (بلاغ المالك ١٣ ديسمبر: «القسم الذهبي بيقف كله»): كان بيدور على كل مضلع في litAll
           ويرسمه بـbeginPath/fill/stroke لوحده — 45 ألف مضلع في كل ردة رسم، فالصفحة بتتجمّد.
           دلوقتي: قصل بالمحيط المرئي + مسار واحد بيتجمع كله وبيتعبّى ويتحدد مرة واحدة. */
        if (litAll) { ctx.beginPath(); var _anyLit = false; for (var nm in litAll) { if (!divOK(nm)) continue; litAll[nm].forEach(function (rec) { var pl = rec[1], _sp = [], _mnx = 1e9, _mny = 1e9, _mxx = -1e9, _mxy = -1e9, i, p; for (i = 0; i < pl.length; i++) { p = toS([(cad2lon(pl[i][0], pl[i][1]) - lon0) * kx, -(cad2lat(pl[i][0], pl[i][1]) - lat0) * ky]); _sp.push(p); if (p[0] < _mnx) _mnx = p[0]; if (p[0] > _mxx) _mxx = p[0]; if (p[1] < _mny) _mny = p[1]; if (p[1] > _mxy) _mxy = p[1]; } if (_mxx < -30 || _mxy < -30 || _mnx > z[0] + 30 || _mny > z[1] + 30) return; for (i = 0; i < _sp.length; i++) { if (i === 0) ctx.moveTo(_sp[i][0], _sp[i][1]); else ctx.lineTo(_sp[i][0], _sp[i][1]); } ctx.closePath(); _anyLit = true; }); } /* v1044 anyLit wash removed */ }
        ctx.restore();
      })();
      if (plotMode) { var hasZ = false; ZZ.forEach(function (zz) { if (zz.n === spotZ) hasZ = true; }); if (!hasZ && !((D && D.fp) && D.fp[spotZ])) { var _sa = areas.find(function (a) { return a.name === spotZ; }); if (_sa) { var hp = pmHull(_sa.m); ctx.save(); ctx.beginPath(); hp.forEach(function (m, i) { var pp = toS(m); if (i) ctx.lineTo(pp[0], pp[1]); else ctx.moveTo(pp[0], pp[1]); }); ctx.closePath(); ctx.shadowBlur = 0; /* v1044 hull fill+stroke removed */ ctx.stroke(); ctx.restore(); } } }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; var boxes = [];
      function label(txt, p, fs, col) { ctx.font = '800 ' + fs + 'px sans-serif'; var w = ctx.measureText(txt).width + 6, bx = [p[0] - w / 2, p[1] - fs / 2, p[0] + w / 2, p[1] + fs / 2]; if (bx[2] < 0 || bx[0] > z[0] || bx[3] < 0 || bx[1] > z[1]) return; for (var i = 0; i < boxes.length; i++) { var o = boxes[i]; if (bx[0] < o[2] && bx[2] > o[0] && bx[1] < o[3] && bx[3] > o[1]) return; } boxes.push(bx); ctx.lineWidth = 4; ctx.strokeStyle = '#0b1626'; ctx.strokeText(txt, p[0], p[1]); ctx.fillStyle = col; ctx.fillText(txt, p[0], p[1]); }
      if (!spotZ) pts.forEach(function (q) { var p = toS(q.m); label(q.name, [p[0], p[1] - 14], 12, '#fff'); });
      ZZ.forEach(function (zz) { if (!divOK(zz.n)) return; if (spotZ && zz.n !== spotZ) return; label((zz.u ? '؟ ' : '') + zz.n, toS([zz.cx, zz.cy]), 11, '#e6c36a'); });
      /* v438 (طلب المالك ١٢:٥٥ص + المدير ١١:٣٤ص): أرقام وحدات شريط المطار تظهر من زوم 0.10، وبأرقام عربية، والرقم ٢١ مع ٢٠ لأن مفيش مضلع مستقل ليه */
      if (ASTRIP && ASTRIP.units && v.s > 0.10) ASTRIP.units.forEach(function (u) { var c = aStripC(u), _ar = function (n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }; var _tx = (u.n === 20) ? (_ar(20) + '/' + _ar(21)) : _ar(u.n); label(_tx, toS(px(c[1], c[0])), ASTRIPsel === u.n ? 14 : (v.s > 0.25 ? 12 : 10), ASTRIPsel === u.n ? '#ffd479' : '#ffe9a8'); });
      sorted.forEach(function (a) { if (!divOK(a.name)) return; if (spotZ) { if (a.name !== spotZ) return; var dup = false; ZZ.forEach(function (zz) { if (zz.n === a.name) dup = true; }); if (dup) return; } label(a.name, toS([a.cx, a.cy]), 13, a.c); });
      if ((!window.SPMapGet && v.s > 0.9) || (areaMode && v.s > 0.22)) { /* v422: أرقام القطع تظهر على الزوم الأوسع — لوحة بيانات المنطقة بتقصّر الخريطة فالأرقام كانت تختفي */ /* 1070 (بلاغ QA: دوسة على الرقم ٦٠ فتحت قطعة ٨٨): أرقام الطبقة دي بتترسم من نقطة القطعة (a.m) والمضلع
   اللي بيتلمس بيتحسب من هندسة تانية خالص — فالتقاط بيقع على الجيران. رجعناها لأعلى من ٠٫٥ اللي
   طبقة نصوص الكاد بتشتغل عنده، عشان الرقم اللي بيفتح قطعة غلط أسوأ من مفيش رقم. */
      areas.forEach(function (a) { if (spotZ && a.name !== spotZ) return; if (litAreas[a.name]) return; a.m.forEach(function (m, i) { var p = toS(m); if (p[0] < 0 || p[1] < 0 || p[0] > z[0] || p[1] > z[1]) return; ctx.font = '700 9px sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText(a.p[i][0], p[0], p[1] - 9); }); }); }

      if (sel) { var p = toS(sel.m); ctx.save(); /* 1043: تاج أخضر مدوّر بدل النقطة الحمرا — الشكل واللون من صورة المالك (#0E968A) */ var _tagArea = window.pmPlotArea ? window.pmPlotArea(sel) : sel.ar, _at = _tagArea ? Number(_tagArea).toLocaleString('ar-EG', { maximumFractionDigits: 1 }) + ' \u0645\u00b2' : ''; ctx.font = '900 10px sans-serif'; var _aw = _at ? ctx.measureText(_at).width + 14 : 0; var TW = Math.max(48, Math.ceil(_aw + 10)), TH = 25, TX = p[0] - TW / 2, TY = p[1] - TH - 6, R = 6; ctx.beginPath(); ctx.moveTo(TX + R, TY); ctx.lineTo(TX + TW - R, TY); ctx.quadraticCurveTo(TX + TW, TY, TX + TW, TY + R); ctx.lineTo(TX + TW, TY + TH - R); ctx.quadraticCurveTo(TX + TW, TY + TH, TX + TW - R, TY + TH); ctx.lineTo(TX + R, TY + TH); ctx.quadraticCurveTo(TX, TY + TH, TX, TY + TH - R); ctx.lineTo(TX, TY + R); ctx.quadraticCurveTo(TX, TY, TX + R, TY); ctx.closePath(); ctx.fillStyle = '#0E968A'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#0E4139'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(p[0] - 6, TY + TH); ctx.lineTo(p[0], TY + TH + 7); ctx.lineTo(p[0] + 6, TY + TH); ctx.closePath(); ctx.fillStyle = '#0E968A'; ctx.fill(); ctx.strokeStyle = '#0E4139'; ctx.lineWidth = 1.5; ctx.stroke(); if (sel.num) { ctx.font = '900 16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff'; ctx.fillText(sel.num, p[0], TY + TH / 2); } if (_at) { ctx.font = '900 10px sans-serif'; ctx.beginPath(); var _px = p[0] - _aw / 2, _py = TY + TH + 10; ctx.moveTo(_px + 4, _py); ctx.lineTo(_px + _aw - 4, _py); ctx.quadraticCurveTo(_px + _aw, _py, _px + _aw, _py + 4); ctx.lineTo(_px + _aw, _py + 13); ctx.quadraticCurveTo(_px + _aw, _py + 17, _px + _aw - 4, _py + 17); ctx.lineTo(_px + 4, _py + 17); ctx.quadraticCurveTo(_px, _py + 17, _px, _py + 13); ctx.lineTo(_px, _py + 4); ctx.quadraticCurveTo(_px, _py, _px + 4, _py); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.fillStyle = '#0E4139'; ctx.textBaseline = 'middle'; ctx.fillText(_at, p[0], _py + 9); } ctx.restore(); }
    }
    /* v360: العمارات بلا مساحة مسجّلة — بنحسب مساحة الأرض من مضلع الكاد (بصمة المبنى) بدل ما السطر يطلع فاضي */
    function pmFootArea(zone, num) {
      try {
        var F = (D && D.fp && D.fp[zone]) || null; if (!F || num == null) return 0;
        var key = null, want = String(num);
        for (var k in F) { if (k.split('~')[0] === want) { key = k; break; } }
        if (!key) return 0;
        var pl = F[key]; if (!pl || pl.length < 3) return 0;
        var s = 0;
        for (var i = 0; i < pl.length; i++) {
          var a = pl[i], b = pl[(i + 1) % pl.length];
          var x1 = a[1] * 111320 * Math.cos(a[0] * Math.PI / 180), y1 = a[0] * 110540;
          var x2 = b[1] * 111320 * Math.cos(b[0] * Math.PI / 180), y2 = b[0] * 110540;
          s += x1 * y2 - x2 * y1;
        }
        var ar = Math.abs(s) / 2;
        return (ar > 20 && ar < 20000) ? Math.round(ar) : 0;
      } catch (e) { return 0; }
    }

    function info(it) {
      /* 1057: مسارات البحث السريع والكارت بتنادي info({lat, lon}) من غير m — التاج كان بيترسم
         على غير مكانه. بنحسب m من الإحداثيات لو مش موجودة، وأي m جاي من فوق بيفضل زي ما هو. */
      try { if ((it.m == null || !isFinite(it.m)) && isFinite(+it.lat) && isFinite(+it.lon)) it.m = px(+it.lat, +it.lon); } catch (eM1057) { }
      pmLoadStrip(0);
      /* v488: أي كارت قطعة بيتعرض = البحث نجح — نمسح رسالة «مفيش قطعة» القديمة (كانت بتفضل تحت الكارت) */
      try { var _mC = document.getElementById('mMsg'); if (_mC) _mC.textContent = ''; } catch (eMC) { }
      clearTimeout(fitT); window.__premAreas = areas; window.__premSel = it; sel = it; spotZ = it.area; window.__pmSpotZ = spotZ; lockArea(it.area); var la = it.lat, lo = it.lon;
      var _u = pmBldg(it.area, pmLandClass(it.area)) ? 'العمارة' : 'القطعة';
      /* v397: أي مبنى له بصمة في fp بيتعامل كعمارة، مش حسب تصنيف المنطقة */
      var _isB = pmBldg(it.area, pmLandClass(it.area)) || !!(D && D.fp && D.fp[it.area] && pmFootArea(it.area, it.num) > 0);
      document.getElementById('mInfo').innerHTML = '<div style="font-weight:900;color:#e6c36a">' + (/^ابني بيتك مرحلة أولى - /.test(it.area) ? esc(it.area.replace(/^ابني بيتك مرحلة أولى - /, 'ابني بيتك المرحلة الأولى ')) + (it.num ? ' - ' + esc(it.num) : '') : esc((window.PM_NAME && window.PM_NAME[it.area]) || it.area) + (it.num ? (pmBldg(it.area, pmLandClass(it.area)) ? ' - عمارة ' : ' - قطعة ') + esc(it.num) : '')) + '</div>' + '<div style="font-size:13px;font-weight:900;color:#fff;margin:2px 0">' + (it.ar ? 'المساحة: <span id="mAreaInf">' + Number(it.ar).toLocaleString('ar-EG', { maximumFractionDigits: 1 }) + '</span> م²' : (_isB ? (function () { var _fa = pmFootArea(it.area, it.num); return _fa ? 'مساحة الأرض من الكاد: <span id="mAreaInf">' + Number(_fa).toLocaleString('ar-EG', { maximumFractionDigits: 1 }) + '</span> م²' : 'المساحة: غير مسجّلة'; })() : 'المساحة: غير مسجّلة')) + '</div>' + (it.area !== 'منطقة النخيل' && it.x ? '<div style="display:flex;gap:6px;margin-top:6px"><button id="mvPlan" onclick="premPlotMode(\'plan\')" style="' + B2 + ';flex:1;padding:7px 8px">رسم المخطط</button><button id="mvMap" onclick="premPlotMode(\'map\')" style="' + B2 + ';flex:1;padding:7px 8px">شكل ' + _u + ' على الخريطة</button></div>' : '') + (it.area !== 'منطقة النخيل' && it.x ? '<canvas id="mPlot" width="780" height="585" onclick="plotBig()" style="width:100%;border-radius:10px;margin:6px 0;display:block;background:#f1ede4"></canvas>' : '') + (it.area === 'منطقة النخيل' && it.num ? '<img src="plots/nakheel/' + encodeURIComponent(it.num) + '.jpg" alt="موقع ' + _u + '" loading="lazy" onclick="window.open(this.src)" style="width:100%;border-radius:10px;margin:6px 0;display:block">' : '') + (it.x && window.__premXF ? '<div id="mSatBox" style="margin:8px 0"></div>' : '') + (it.area !== 'منطقة النخيل' && it.x ? premSpecHtml(it.sp, it.area, it.num) : '') + '<div style="font-size:12px;color:#94a3b8">' + esc(it.sec || '') + '</div>' + (SHOW_NAV ? '<a target="_blank" rel="noopener" href="https://www.google.com/maps/place/' + la + ',' + lo + '/@' + la + ',' + lo + ',19z/data=!3m1!1e3" style="' + B + ';display:block;text-align:center;text-decoration:none;margin-top:6px">فتح في خرائط جوجل</a><a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=' + la + ',' + lo + '" style="' + B2 + ';display:block;text-align:center;text-decoration:none;margin-top:6px">ابدأ الملاحة</a>' : '') + '<div style="font-size:11px;color:#94a3b8;margin-top:6px">' + (pmNoPoly(it) ? 'الموقع من سجل القطعة (نقطة مسجّلة). راجع ' + _u + ' على الطبيعة.' : 'الموقع تقريبي (حوالي متر إلى مترين). راجع ' + _u + ' على الطبيعة.') + '</div><button onclick="premSpotOff()" style="' + B2 + ';width:100%;margin-top:6px;padding:6px 8px">رجوع للخريطة كاملة</button>'; if (it.area !== 'منطقة النخيل' && it.x) { window.__premSel = it; if (!window.__premMode) window.__premMode = 'map'; premShape(it); } draw(); if (window.premSat) window.premSat(it);
    }
    function pmLabelHit(sx, sy) {
      try {
        if (!labelHits || !labelHits.length) return null;
        var best = null, bd = 11;
        for (var i = 0; i < labelHits.length; i++) {
          var d = Math.hypot(labelHits[i].x - sx, labelHits[i].y - sy);
          if (d < bd) { bd = d; best = labelHits[i]; }
        }
        if (!best) return null;
        for (var j = 0; j < areas.length; j++) {
          var a = areas[j];
          if (spotZ && a.name !== spotZ) continue;
          for (var k = 0; k < a.p.length; k++) {
            if (String(a.p[k][0]) === String(best.s)) {
              return { area: a.name, sec: a.sub, num: a.p[k][0], lat: a.p[k][1], lon: a.p[k][2], ar: a.p[k][3], x: a.p[k][4], y: a.p[k][5], sp: a.p[k][6], m: a.m[k], __fromLabel: 1 };
            }
          }
        }
        return null;
      } catch (e) { return null; }
    }
    function nearest(sx, sy) { var best = null, bd = 22; areas.forEach(function (a) { a.m.forEach(function (m, i) { var p = toS(m), d = Math.hypot(p[0] - sx, p[1] - sy); if (d < bd) { bd = d; best = { area: a.name, sec: a.sub, num: a.p[i][0], lat: a.p[i][1], lon: a.p[i][2], ar: a.p[i][3], x: a.p[i][4], y: a.p[i][5], sp: a.p[i][6], m: m }; } }); }); pts.forEach(function (q) { var p = toS(q.m), d = Math.hypot(p[0] - sx, p[1] - sy); if (d < bd) { bd = d; best = { area: q.name, sec: q.sec, lat: q.lat, lon: q.lon, m: q.m }; } }); return best; }
    function zoneTap(sx, sy) { var z = size(), mx = (sx - z[0] / 2) / v.s + v.x, my = (sy - z[1] / 2) / v.s + v.y, hit = null; ZZ.forEach(function (zz) { var ins = false, P = zz.m; for (var i = 0, j = P.length - 1; i < P.length; j = i++) { if ((P[i][1] > my) !== (P[j][1] > my) && mx < (P[j][0] - P[i][0]) * (my - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) ins = !ins; } if (ins && (!hit || (zz.a || 1e12) < (hit.a || 1e12))) hit = zz; }); if (!hit) return; showZone(hit); }
    /* v237: تنظيف عرض القطعة (كانفس المخطط + كارت القطعة + شريط الأوضاع) قبل رسم أي عرض تاني — الاتجاهين */
    function pmClearPlotView() { try { var _ov = document.getElementById('mOv'); if (_ov) _ov.remove(); var _cd = document.getElementById('mCard'); if (_cd) _cd.style.display = 'none'; var _br = document.getElementById('mBar'); if (_br) _br.style.display = 'none'; window.__premSel = null; window.__premMode = null; } catch (e) { } }
    /* v261: هل للمنطقة هندسة مسجّلة فعلاً؟ (كاد أو نقاط أو حدود) — بيتحسب من اسم المنطقة نفسه */
    function pmHasGeom(nm) {
      try {
        var A = (typeof AREAS_RAW !== 'undefined' && AREAS_RAW) || [];
        var ar = A.filter(function (x) { return x.name === nm; })[0];
        if (ar && ar.p && ar.p.length) return true;
        /* ملاحظة: مضلع __premZO ممكن يكون هالّ لنقاط عمارات مش حدود مسجّلة — مش دليل حدود، فمش بنحسبه */
        var c = window.__pmCad;
        if (c && c.poly && c.poly[nm] && c.poly[nm].length) return true;
      } catch (e0) { }
      return false;
    }
    /* v411: الخدمات الداخلية لكل مجاورة — ملف zone-services.json مبني من بيانات الكاد */
    var ZSVC = null, ZSVCp = null, ZSVCZ = {};   /* 1064: شرائح المناطق الجاهزة — مش بديل عن الخريطة الكاملة */
    /* 1071i (بلاغ QA على اللايف: ٢٧ خدمة أول فتحة، صفر بعد كده على إعادة الفتح وعلى تحميلين جداد):
       الفشل كان بيتخزن — ZSVC={} و__pmSvcLoaded=1 — فالكارت ما بيحاولش تاني طول عمر الصفحة.
       دلوقتي: {} مش معناها "وصل"، فشل واحد بيتبعه محاولة تانية، ولو الاتنين فشلوا بنعلّم فشل ونسمح
       بإعادة المحاولة بدل ما نسيب الكارت فاضي للأبد. */
    window.pmSvcLoad = function () {
      try { if (ZSVC && Object.keys(ZSVC).length) return Promise.resolve(ZSVC); } catch (e0) { }
      if (ZSVCp) return ZSVCp;
      var attempt = function (nTry) {
        return rpc('static_get', { p_key: 'zone-services' }, 20000).then(function (d) {
          var k = (d && typeof d === 'object') ? Object.keys(d).length : 0;
          if (k) { ZSVC = d; window.__pmSvcFailed = 0; return d; }
          /* 1073: المحاولة التانية بعد وقفة قصيرة — قبل كده كانت بترجع تطلب نفس الطلب في نفس اللحظة */
          if (nTry < 1) return new Promise(function (res) { setTimeout(res, 800); }).then(function () { return attempt(nTry + 1); });
          ZSVC = null; ZSVCp = null; window.__pmSvcFailed = 1; window.__pmSvcLoaded = 0; return null;
        }).catch(function () {
          if (nTry < 1) return new Promise(function (res) { setTimeout(res, 800); }).then(function () { return attempt(nTry + 1); });
          ZSVC = null; ZSVCp = null; window.__pmSvcFailed = 1; window.__pmSvcLoaded = 0; return null;
        });
      };
      ZSVCp = attempt(0);
      return ZSVCp;
    };
    /* 1071i: إعادة المحاولة من جوه الكارت — بتفضّي العلم وبتعيد فتح نفس المنطقة */
    window.__pmSvcRetry = function () {
      try { ZSVC = null; ZSVCp = null; window.__pmSvcLoaded = 0; window.__pmSvcFailed = 0; } catch (e1) { }
      var zn = window.__pmLockZone || window.__pmSpotZ || null;
      try { if (zn && window.premGoZone) window.premGoZone(null, zn); } catch (e2) { }
    };
    /* 1064 (بلاغ QA: كارت الخدمات فاضي و__pmSvcLoaded=1): الشرائح بقت في مخزن لوحدها.
       الكود القديم كان بيحط الشريحة في ZSVC ويعلّم __pmSvcLoaded — فالخريطة الكاملة ما كانتش بتتنزّل
       أبداً (pmSvcLoad بيقف عند ZSVC) والكارت يفضل فاضي للأبد. العلم رجع معناه الأصلي: الملف الكامل وصل. */
    window.pmSvcPrime = function (n, list) { try { if (!n || !list || !list.length) return; ZSVCZ[n] = list; } catch (e) { } };
    /* 1066: قراءة تشخيصية لـQA — الخريطة نفسها في ZSVC (جوه الـIIFE، مش على window) والشرائح في ZSVCZ */
    window.__pmSvcDbg = function () {
      try {
        var a = Object.keys(ZSVC || {}), b = Object.keys(ZSVCZ || {}), q = window.__pmLockZone || '';
        return { full_type: (ZSVC===null?'null':(typeof ZSVC)), full_keys: a.length, full_sample: a.slice(0, 12), primed_keys: b, looking_for: q,
                 hit_full: !!(ZSVC && ZSVC[q]), hit_primed: !!(ZSVCZ && ZSVCZ[q]),
                 via_lookup: !!(window.pmSvcFor && window.pmSvcFor(q)), loaded_flag: window.__pmSvcLoaded || 0 };
      } catch (e) { return { err: String(e && e.message) }; }
    };
    window.pmSvcFor = function (n) {
      try {
        if (!n) return null;
        var hit = (ZSVC && ZSVC[n]) || ZSVCZ[n];
        if (hit) return hit;
        /* 1066: بعض مفاتيح zone-services قديمة وطويلة: «منطقة 162 فدان — (منطقة النخيل)» بدل «منطقة النخيل».
           بنجرب الاسم اللي جوه الأقواس قبل ما نقول مفيش خدمات. */
        var src = ZSVC || ZSVCZ, ks = Object.keys(src || {}), q = String(n).trim();
        for (var i = 0; i < ks.length; i++) {
          var ps = String(ks[i]).match(/\(([^)]+)\)/g) || [];
          for (var j = 0; j < ps.length; j++) {
            if (ps[j].replace(/[()]/g, '').trim() === q) return src[ks[i]];
          }
        }
        return null;
      } catch (e) { return null; }
    };
    window.pmSvcHTML = function (list) {
      var byT = {}, order = [];
      list.forEach(function (s) { var t = s.t || 'أخرى'; if (!byT[t]) { byT[t] = []; order.push(t); } byT[t].push(s); });
      order.sort(function (a, b) { return byT[b].length - byT[a].length; });
      var h = '<div style="margin-top:12px;border-top:1px solid #2b4462;padding-top:10px"><div style="font-weight:900;font-size:13.5px;color:#7fe0a3;margin-bottom:6px">الخدمات (' + list.length.toLocaleString('ar-EG') + ')</div>';
      order.forEach(function (t) {
        var arr = byT[t];
        var areas = arr.filter(function (s) { return s.a; }).map(function (s) { return Math.round(s.a).toLocaleString('ar-EG') + ' م²'; });
        h += '<div style="font-size:12.5px;color:#e8eef7;margin-bottom:4px"><b style="color:#f2e3ac">' + esc(t) + ' (' + arr.length.toLocaleString('ar-EG') + ')</b>' + (areas.length ? ': ' + areas.join(' — ') : '') + '</div>';
      });
      return h + '</div>';
    };
    /* v412: شريط المطار التجاري — ٨٢ وحدة مرقّمة، كل وحدة بالرقم والاسم والمساحة والقسم (مصدر: مرجع الكاد) */
    var ASTRIP = null, ASTRIPp = null, ASTRIPsel = null;
    function aStripLoad() {
      if (ASTRIP) return Promise.resolve(ASTRIP);
      if (ASTRIPp) return ASTRIPp;
      /* 1058: الشريط بقى من static_get، وبيتغذى كمان من رد prem_zone_open (strip) — مفيش ملف ستاتيك. */
      ASTRIPp = rpc('static_get', { p_key: 'airport-strip' }, 15000).then(function (d) { ASTRIP = d || null; drawSoon(); return ASTRIP; }).catch(function () { ASTRIP = null; return null; });
      return ASTRIPp;
    }
    window.pmStripLoad = aStripLoad;
    window.pmStripPrime = function (d) { try { if (d && d.units && d.units.length) { ASTRIP = d; ASTRIPp = Promise.resolve(d); drawSoon(); } } catch (e) { } };
    function aStripC(u) { var sx = 0, sy = 0; u.P.forEach(function (p) { sx += p[0]; sy += p[1]; }); return [sx / u.P.length, sy / u.P.length]; }
    window.pmStripAt = function (sx, sy) {
      if (!ASTRIP || !ASTRIP.units) { try { aStripLoad(); } catch (e) { } return null; }
      var z = size(), mx = (sx - z[0] / 2) / v.s + v.x, my = (sy - z[1] / 2) / v.s + v.y;
      for (var i = 0; i < ASTRIP.units.length; i++) {
        var u = ASTRIP.units[i], P = u.P, ins = false;
        for (var a = 0, b = P.length - 1; a < P.length; b = a++) {
          var pa = px(P[a][1], P[a][0]), pb = px(P[b][1], P[b][0]);
          if ((pa[1] > my) !== (pb[1] > my) && mx < (pb[0] - pa[0]) * (my - pa[1]) / ((pb[1] - pa[1]) || 1e-12) + pa[0]) ins = !ins;
        }
        if (ins) return u;
      }
      return null;
    };
    window.pmStripShow = function (u) {
      ASTRIPsel = u.n; spotZ = null; window.__pmSpotZ = null; sel = null; window.__pmTarget = null;
      var ar = function (x) { return Number(x).toLocaleString('ar-EG'); };
      var h = '<div style="font-weight:900;color:#e6c36a;font-size:15px">شريط المطار التجاري \u2014 وحدة ' + ar(u.n) + '</div>';
      if (u.nm) h += '<div style="font-size:14px;color:#fff;font-weight:900;margin-top:3px">' + esc(u.nm) + '</div>';
      if (u.act) h += '<div style="font-size:12.5px;color:#cbd5e1;margin-top:2px">النشاط: ' + esc(u.act) + '</div>';
      if (u.sec) h += '<div style="font-size:12.5px;color:#f2e3ac;font-weight:800;margin-top:2px">القسم: ' + esc(u.sec) + '</div>';
      if (u.a !== null && u.a !== undefined && u.a !== '' && isFinite(+u.a) && +u.a > 0) h += '<div style="font-size:12.5px;color:#fff;margin-top:2px">المساحة: ' + ar(u.a) + ' م²</div>'; /* v473: مساحة مش موجودة = السطر يتشال */
      if (u.also) h += '<div style="font-size:11.5px;color:#94a3b8;margin-top:4px">المضلع ده في المرجع شايل كمان رقم ' + u.also.join(' و ') + ' — مفيش ليه مضلع مستقل</div>';
      h += '<button onclick="pmStripOff()" style="' + B2 + ';width:100%;margin-top:8px;padding:6px 8px">رجوع للخريطة</button>';
      document.getElementById('mInfo').innerHTML = h;
      draw();
    };
    window.pmStripOff = function () { ASTRIPsel = null; var mi = document.getElementById('mInfo'); if (mi) mi.innerHTML = 'اضغط على أي قطعة لتفاصيلها، أو اختر المنطقة واكتب رقم القطعة.'; draw(); };
    /* v425 (طلب المالك ١١ ديسمبر): المول مول واحد برقم واحد — خانة البحث «رقم القطعة/العمارة» تتقفل في المولات، ويفضل الملاحة والمساحة */
    /* v429: القاعدة على تصنيف الكارت مش على الاسم — كل كارت في قسم المولات (مولات + تجاري/إداري مستقبلي) ملاحة بس،
       وأي كارت تاني (قطعة/عمارة/وحدة برقمها) بيفضل فيه البحث والتفاصيل زي ما هو. */
    window.pmMallSearchToggle = function (nm) { try { var _g = (window.pmGroupOf ? window.pmGroupOf(String(nm || '')) : ''); var _isMall = (_g === 'malls' || _g === 'malls_future'); var _n = document.getElementById('mN'); var _sb = document.querySelector('#mapWrap button[onclick="premMapFind()"]'); if (_n) _n.style.display = _isMall ? 'none' : ''; if (_sb) _sb.style.display = _isMall ? 'none' : ''; } catch (e) { } };
    function _areaP2() { try { var a = (window.pmAreaLookup ? window.pmAreaLookup(spotZ) : null) || (window.__premAreasAll || []).filter(function (x) { return x.name === spotZ; })[0]; return (a && a.p) ? a.p : []; } catch (e) { return []; } }
    function showZone(hit) {
      pmLoadStrip(0);
      pmClearPlotView();
      try { window.pmMallSearchToggle(hit.n); } catch (eM) { }
      clearTimeout(fitT); sel = null; spotZ = hit.n; window.__pmSpotZ = spotZ; stopSat(); try { divSync(hit.n); } catch (e) { }
      var bx0 = 1e12, bx1 = -1e12, by0 = 1e12, by1 = -1e12; hit.m.forEach(function (m) { bx0 = Math.min(bx0, m[0]); bx1 = Math.max(bx1, m[0]); by0 = Math.min(by0, m[1]); by1 = Math.max(by1, m[1]); });
      var zc2 = size(); v.x = (bx0 + bx1) / 2; v.y = (by0 + by1) / 2; v.s = Math.min(zc2[0] / (bx1 - bx0 + 60), zc2[1] / (by1 - by0 + 60), 8);
      draw();
      var _ba = areas.find(function (a) { return a.name === hit.n; });
      /* v463: نسخة الداتا قبل فلترة الأراضي — عشان العدد يطلع من قطع الداتا حتى في مناطق المنازل/العمارات */
      var _baA0 = (window.pmAreaLookup ? window.pmAreaLookup(hit.n) : null) || _ba || null;
      lockArea(hit.n);
      /* v254 stage: أرقام المنطقة من فهرس شرائح الكاد الكامل (nidx.json) — مصدر الأرقام الحقيقي */
      var _rangeShown = false;
      var _zi = (function () { try { var C = window.__pmCad; if (!C || !C.z) return null; var k = window.pmCadZoneKey(hit.n), ar = C.z[k]; if (!ar || !ar.length) return null; var ns = ar.map(Number).filter(function (x) { return isFinite(x); }).sort(function (x, y) { return x - y; }); if (!ns.length) return null; return { c: ns.length, lo: ns[0], hi: ns[ns.length - 1] }; } catch (e) { return null; } })();
      var cls = pmLandClass(hit.n), ct = (PM_CLASS[cls] || {}).t || '';
      var _sec = (window.pmZoneSection && window.pmZoneSection(hit.n)) || null;
      if (_sec) ct = _sec.g + (_sec.t ? (' \u2014 ' + (_sec.t === '\u0645\u0631\u0641\u0642' ? '\u0645\u0631\u0641\u0642\u0629' : '\u063a\u064a\u0631 \u0645\u0631\u0641\u0642\u0629')) : '');
      var h = '<div style="font-weight:900;color:#e6c36a;font-size:15px">' + esc(hit.n) + '</div>';
      if (ct && ct !== '—') h += '<div style="font-size:12px;color:#f2e3ac;font-weight:800;margin-top:2px">' + esc(ct) + '</div>';
      /* v235: عدد العمارات من عدّاد البلدج لو المنطقة مش في areas (سكن اجتماعي) — الرقم من الداتا، ولو مش موجود مفيش سطر */
      /* v458: عدد القطع من فهرس الكاد أولاً (المصدر المعتمد)، والمضلعات آخر حل — عدد المضلعات مش عدد قطع */
      var _cadCnt0 = (function () { try { var C = window.__pmCad; if (!C || !C.z) return 0; var _k = window.pmCadZoneKey(hit.n), _a = C.z[_k]; return (_a && _a.length) ? _a.length : 0; } catch (e) { return 0; } })();
      /* v462: العدد من قطع الداتا (الرقم اللي المالك راجعه)، والمدى من فهرس الكاد.
         لو الفهرس فيه أرقام أقل من عدد القطع، بنقول «أرقام مسجّلة» — عشان ما نكتبش «١١٨ قطعة (١–١١٧)». */
      var _cnt = (_baA0 && _baA0.p ? _baA0.p.length : 0) || (_ba && _ba.p.length ? _ba.p.length : 0) || _cadCnt0 || (((window.__pmCntOverride || {})[hit.n]) || ((window.pmBldg || {})[hit.n]) || 0); /* v399: نفس باج «عدد العمارات: ١» — الكارت التاني كان بيقرا pmBldg لوحده */
      /* v468 (بلاغ المراجع ١١ ديسمبر): الفرع بيتحدد من قسم المنطقة في الداتا (أراضي/مباني)
         مش من وجود رقم في pmBldg — لأن pmBldg بيتملى لكل منطقة فيها قطع، فكان بيخفي سطر الأرقام عن كروت الأراضي. */
      var _isLandSec = !!(_sec && /أراضي/.test(_sec.g || ''));
      if (pmBldg(hit.n, cls) && !_isLandSec) { if (_cnt) h += '<div style="font-size:12.5px;color:#e6c36a;font-weight:800;margin-top:2px">عدد العمارات: ' + _cnt.toLocaleString('ar-EG') + '</div>';
        /* v460 (بلاغ المراجع ١١ ديسمبر): كارت «العائلي أول» (٦٦٠ قطعة) كان ناقصه سطر العدد والمتوسط لأنه مصنّف مباني.
           بنكتب العدد من فهرس الكاد + المتوسط من مساحات الداتا لو موجودة، من غير أي رقم منطقة تانية. */
        var _bcnt = _cnt || _cadCnt0 || 0, _bavg = '';
        /* v470: كروت العمارات مابتاخدش سطر «N قطعة» — سطرها هو «عدد العمارات» (زي ما كانت) */
        if (_bcnt && !/^(soc_build|housing|prem_housing|soc_homes)$/.test(cls)) {
          var _bs = 0, _bn = 0; (_areaP2()).forEach(function (q) { if (q[3] && isFinite(+q[3]) && +q[3] > 0) { _bs += +q[3]; _bn++; } });
          if (_bn >= 3 && _bn >= _bcnt * 0.5) _bavg = ' — متوسط المساحة: ' + Math.round(_bs / _bn).toLocaleString('ar-EG') + ' م²';
          h += '<div style="font-size:12.5px;color:#e6c36a;font-weight:800;margin-top:2px">' + _bcnt.toLocaleString('ar-EG') + ' قطعة' + _bavg + '</div>';
        }
      }
      else if (_baA0) {
        /* v401 (طلب المالك عبر المراجع ٩ ديسمبر): «عدد القطع: ١٥٤» جنب «قطعة 177» كان بيوهم بغلط.
           الهيدر بقى يقول «١٥٤ قطعة (أرقام ٢٤–١٧٧)» لأي منطقة أرقامها مش ١..عدد القطع. */
        /* v457 (بلاغ المراجع ١١ ديسمبر): مضلعات zo في الداتا **مفيهاش أرقام قطع أصلاً** — كل نقطة [خط العرض، خط الطول].
           فقراءة q[0] كرقم كانت بتطلع خط العرض ويعرض «أرقام ٣١٫٦٥٢–٣١٫٦٥٩» كأنها أرقام قطع.
           بقى: العدد والمدى من فهرس الكاد لو موجود، وغير كده العدد بس من غير مدى وهمي. */
        /* v467 (قرار المدير ١١ ديسمبر ٢:١٢م): العدد والمدى من أرقام قطع الداتا نفسها.
           الفهرس بيفضل احتياطي لما الداتا مفيهاش أرقام. */
        var _dataIds = (_baA0 && _baA0.p ? _baA0.p.map(function (q) { return Number(q[0]); }).filter(function (x) { return isFinite(x) && Math.floor(x) === x; }) : []);
        var _dataRng = (_dataIds.length && _dataIds.length === (_baA0.p ? _baA0.p.length : 0)) ? (function () { var c = _dataIds.slice().sort(function (x, y) { return x - y; }); return { lo: c[0], hi: c[c.length - 1] }; })() : null;
        var _rng = (function () {
          if (_dataRng) return _dataRng;
          if (_zi && isFinite(_zi.lo) && isFinite(_zi.hi)) return { lo: +_zi.lo, hi: +_zi.hi };
          var _nn = _ba.p.map(function (q) { return Number(q[0]); }).filter(function (x) { return isFinite(x) && Math.floor(x) === x; });
          if (!_nn.length) return null;
          _nn.sort(function (x, y) { return x - y; });
          return { lo: _nn[0], hi: _nn[_nn.length - 1] };
        })();
        /* v464: العدد المعروض = عدد قطع الداتا (مش عدد أرقام الفهرس) */
        var _cntNum = _cnt || ((_zi && isFinite(_zi.c) && _zi.c > 0) ? _zi.c : (_ba ? _ba.p.length : 0));
        var _cntTxt = _cntNum.toLocaleString('ar-EG');
        var _fullRng = !!_dataRng || (_zi && _rng && _zi.c === _cntNum && _rng.lo === 1 && _rng.hi === _cntNum && _cntNum === _cnt);
        if (_fullRng) { _rangeShown = true; h += '<div style="font-size:12.5px;color:#e6c36a;font-weight:800;margin-top:2px">' + _cntTxt + ' قطعة (أرقام ' + _rng.lo.toLocaleString('ar-EG') + '\u2013' + _rng.hi.toLocaleString('ar-EG') + ')</div>'; }
        else if (!_dataRng && _zi && _rng && (_zi.c < _cntNum || _zi.c < _cnt)) { _rangeShown = true; h += '<div style="font-size:12.5px;color:#e6c36a;font-weight:800;margin-top:2px">' + _cntTxt + ' قطعة — أرقام مسجّلة: ' + _zi.c.toLocaleString('ar-EG') + ' (من ' + _rng.lo.toLocaleString('ar-EG') + ' لـ ' + _rng.hi.toLocaleString('ar-EG') + ')</div>'; }
        else if (_rng && (_rng.lo !== 1 || _rng.hi !== _cntNum)) { _rangeShown = true; h += '<div style="font-size:12.5px;color:#e6c36a;font-weight:800;margin-top:2px">' + _cntTxt + ' قطعة (أرقام ' + _rng.lo.toLocaleString('ar-EG') + '\u2013' + _rng.hi.toLocaleString('ar-EG') + ')</div>'; }
        else h += '<div style="font-size:12.5px;color:#e6c36a;font-weight:800;margin-top:2px">عدد القطع: ' + _cntTxt + '</div>';
      }
      /* v228: متوسط المساحة في صفحة المجاورة (مساحة المنطقة ÷ عدد القطع) — الجهات الأربع لسه مش في الداتا */
      /* v231: متوسط المساحة بيتحسب من مساحات القطع نفسها (مجموع ÷ عدد) — مش مستني مساحة المنطقة اللي مش موجودة في الداتا */
      /* v458 (طلب المالك عبر المراجع ١١ ديسمبر): متوسط المساحة ونطاق المساحات بيقروا من نقاط الداتا (q[3]) مش من المضلعات.
         المصدر: __premAreasAll (نسخة الداتا قبل فلترة الأراضي) — ٧٥ منطقة كل قطعها فيها مساحة، ١٣ مفيهاش، والباقي جزئي.
         لو المساحات قليلة (أقل من ٣ أو أقل من نص القطع) بنكتب العدد مع الرقم عشان مايبقاش مضلل. */
      var _baA = (window.__premAreasAll || []).filter(function (a) { return a.name === hit.n; })[0] || _ba || null;
      var _areaP = (_baA && _baA.p) ? _baA.p : [];
      var _as = 0, _an = 0; _areaP.forEach(function (q) { if (q[3] && isFinite(+q[3]) && +q[3] > 0) { _as += +q[3]; _an++; } });
      var _areaOk = _an >= 3 && _an >= (_areaP.length || _areaP.length) * 0.5;
      if (_areaOk && !pmBldg(hit.n, cls)) h += '<div style="font-size:12.5px;color:#cbd5e1;font-weight:800;margin-top:2px">متوسط المساحة: ' + Math.round(_as / _an).toLocaleString('ar-EG') + ' م²' + (_an < _areaP.length ? ' (من ' + _an.toLocaleString('ar-EG') + ' قطعة)' : '') + '</div>';
      /* v471 (قاعدة المدير ١١ ديسمبر ٢:٣٦م): سطر المساحات من غير أي قايمة أرقام.
         كلهم متساويين → «مساحات القطع: X م²». الفرق أقل من ٥ م² → «A–B م²». غير كده → «الأشهر X م² — وتتراوح من A إلى B م²». */
      if (_areaP.length) {
        var fr = {}, ars = [];
        _areaP.forEach(function (q) { if (q[3] && isFinite(+q[3]) && +q[3] > 0) { fr[q[3]] = (fr[q[3]] || 0) + 1; if (ars.indexOf(q[3]) < 0) ars.push(q[3]); } });
        ars.sort(function (x, y) { return x - y; });
        var best = ars[0]; ars.forEach(function (x) { if (fr[x] > fr[best]) best = x; });
        var _w = pmBldg(hit.n, cls) ? 'العمارات' : 'القطع';
        var _nf = function (x) { return Number(x).toLocaleString('ar-EG', { maximumFractionDigits: 1 }); };
        var _lo = ars.length ? +ars[0] : 0, _hi = ars.length ? +ars[ars.length - 1] : 0;
        var _showArea = ars.length && cls !== 'soc_build' && !/عمارة|عمارات|عماير/.test(hit.n);
        if (_showArea && ars.length === 1) h += '<div style="font-size:12.5px;color:#fff;margin-top:2px">مساحات ' + _w + ': ' + _nf(_lo) + ' م²</div>';
        else if (_showArea && (_hi - _lo) < 5) h += '<div style="font-size:12.5px;color:#fff;margin-top:2px">مساحات ' + _w + ': ' + _nf(_lo) + '\u2013' + _nf(_hi) + ' م²</div>';
        else if (_showArea) {
          /* v472 (قرار المدير ٣:٠٤م): «الأشهر» بس لو فيه مساحة مكررة فعلاً — غير كده مفيش أشهر */
          var _maxF = 0; for (var _k in fr) { if (fr[_k] > _maxF) _maxF = fr[_k]; }
          if (_maxF >= 2) h += '<div style="font-size:12.5px;color:#fff;margin-top:2px">مساحات ' + _w + ': الأشهر ' + _nf(best) + ' م² — وتتراوح من ' + _nf(_lo) + ' إلى ' + _nf(_hi) + ' م²</div>';
          else h += '<div style="font-size:12.5px;color:#fff;margin-top:2px">مساحات ' + _w + ': من ' + _nf(_lo) + ' إلى ' + _nf(_hi) + ' م²</div>';
        }
      }
      /* v396 (ملاحظة المراجع ٩ ديسمبر): العدّادين كانوا من مصدرين مختلفين وبيتناقضوا.
         سطر واحد للعدد من مصدر واحد (بيانات المنطقة)، والنطاق بيتكتب من غير عدّاد تاني. */
      if (_zi && _ba && !pmBldg(hit.n, cls)) {
        if (_zi.c !== _areaP.length && !_rangeShown) h += '<div style="font-size:12.5px;color:#f2e3ac;font-weight:800;margin-top:2px">أرقام المنطقة: من ' + _zi.lo + ' لـ ' + _zi.hi + ((_zi.hi - _zi.lo + 1) > _zi.c ? ' (فيها فراغات)' : '') + '</div>';
      } else if (_zi) h += '<div style="font-size:12.5px;color:#f2e3ac;font-weight:800;margin-top:2px">أرقام مسجّلة: ' + _zi.c.toLocaleString('ar-EG') + ' رقم (من ' + _zi.lo + ' لـ ' + _zi.hi + ')</div>';
      /* المالك ٩ ديسمبر ٢:٤٤ص: إجمالي مساحة المنطقة ممنوع يظهر — شيلنا سطر «مساحة المنطقة» من هيدر المنطقة */
      /* v260 (قرار المالك ٧ ديسمبر): منطقة مالهاش هندسة مسجّلة — مينفعش نقول «الحدود مثبتة على الكاد» وهي مش موجودة */
      var _sub = hit.s || '';
      try { window.__pmCardSrc = 'showZone'; window.__pmCardSvc = null; } catch (eCS) { }
      if (_sub && /Auto[C]AD|أوتوك[ا]د/i.test(_sub)) _sub = ''; /* 1072: السطر اللي بيقول «مفيش رسم في الأوتوكاد» ممنوع يظهر للعميل — حتى لو للقطعة مضلع، السطر نفسه بيكذّب */
      if (_sub) h += '<div style="font-size:12px;color:#cbd5e1">' + esc(_sub) + '</div>';
      /* v411: كارت «الخدمات» جوه كارت المجاورة — الخدمات الداخلية بالنوع والعدد ومساحة كل واحدة (طلب المالك ١١ ديسمبر) */
      (function () {
        var _sv = window.pmSvcFor ? window.pmSvcFor(hit.n) : null;
        try { window.__pmCardSvc = _sv ? _sv.length : 0; } catch (eCS2) { }
        if (_sv && _sv.length) { h += window.pmSvcHTML(_sv); return; }
        /* v420 (11 ديسمبر): منطقة مالهاش خدمات في zone-services.json كانت بتلفّ على نفسها للأبد: showZone -> pmSvcLoad -> showZone ... والتبويب يعلّق. التحميل مرة واحدة في عمر الصفحة، وبعدها مفيش إعادة استدعاء. */
        /* 1073: لو ملف الخدمات نفسه وصل (فيه مفاتيح) والمنطقة مالهاش صف، دي منطقة مفيش لها خدمات مسجّلة —
           مش فشل تحميل. الرسالة القديمة كانت بتقول «الخدمات مش بتحمّل دلوقتي» وتدّي زرار إعادة محاولة
           على حاجة مفيش فيها حاجة تتحاول. لو الملف نفسه مش موجود، بنكمل مسار التحميل زي ما هو. */
        var _svcFull = 0; try { _svcFull = (window.__pmSvcDbg ? (window.__pmSvcDbg().full_keys || 0) : 0); } catch (eSF) { _svcFull = 0; }
        /* 1073: العلم بيقول «وصل» والملف مش موجود = علم كاذب. بنصلّحه بدل ما نصدّقه ونسكت. */
        if (!_svcFull && window.__pmSvcLoaded) { window.__pmSvcLoaded = 0; }
        if (_svcFull && !(window.pmSvcFor && window.pmSvcFor(hit.n))) {
          h += '<div style="margin-top:10px;border-top:1px solid #2b4462;padding-top:8px;font-size:12.5px;color:#93a7c2;font-weight:800">مفيش خدمات مسجّلة للمنطقة دي</div>';
          return;
        }
        if (window.pmSvcLoad && !_sv && !window.__pmSvcLoaded) {
          window.pmSvcLoad().then(function () {
            var _got = window.pmSvcFor ? window.pmSvcFor(hit.n) : null;
            if (_got && _got.length) {
              window.__pmSvcLoaded = 1;
              if (spotZ === hit.n || window.__pmLockZone === hit.n) { try { showZone(hit); } catch (e) { } }
              return;
            }
            /* 1073: نفس القاعدة بعد التحميل — ملف موجود والمنطقة مالهاش صف = مفيش خدمات مسجّلة */
            var _full2 = 0; try { _full2 = (window.__pmSvcDbg ? (window.__pmSvcDbg().full_keys || 0) : 0); } catch (eSF2) { _full2 = 0; }
            if (_full2) {
              window.__pmSvcLoaded = 1; window.__pmSvcFailed = 0;
              try {
                var _dn = document.getElementById('mDesc');
                if (_dn && !document.getElementById('pmSvcNone')) {
                  _dn.insertAdjacentHTML('beforeend', '<div id="pmSvcNone" style="margin-top:10px;border-top:1px solid #2b4462;padding-top:8px;font-size:12.5px;color:#93a7c2;font-weight:800">مفيش خدمات مسجّلة للمنطقة دي</div>');
                }
              } catch (eDN) { }
              return;
            }
            /* 1071i: مفيش خدمات بعد محاولتين — بنقولها للعميل بدل كارت فاضي، وبنحط زرار محاولة */
            window.__pmSvcLoaded = 0; window.__pmSvcFailed = 1;
            try {
              var _d = document.getElementById('mDesc');
              if (_d && !document.getElementById('pmSvcFail')) {
                _d.insertAdjacentHTML('beforeend', '<div id="pmSvcFail" style="margin-top:10px;border-top:1px solid #2b4462;padding-top:8px;font-size:12.5px;color:#ffb27d;font-weight:800">الخدمات مش بتحمّل دلوقتي. <button onclick="window.__pmSvcRetry&&window.__pmSvcRetry()" style="background:#e6c36a;color:#0b1626;border:0;border-radius:8px;padding:3px 10px;font:800 12px Cairo,sans-serif;cursor:pointer">حاول تاني</button></div>');
              }
            } catch (eD) { }
          });
        }
      /* v412: كارت شريط المطار — ٨٢ وحدة مرقّمة، والدخول لأي وحدة بالضغط عليها */
      if (/^شريط المطار/.test(hit.n) && window.pmStripLoad) {
        h += '<div style="margin-top:12px;border-top:1px solid #2b4462;padding-top:10px"><div style="font-weight:900;font-size:13.5px;color:#7fe0a3;margin-bottom:6px">وحدات الشريط</div><div style="font-size:12.5px;color:#e8eef7;line-height:1.6">الشريط متقسّم <b>٨٢ وحدة مرقّمة</b> في المرجع — كل وحدة ليها رقم واسم ومساحة وقسم. اضغط على أي وحدة على الخريطة تشوف بياناتها.</div><button onclick="pmStripFit()" style="' + B2 + ';width:100%;margin-top:8px;padding:7px 8px">افتح الشريط وأظهر الأرقام</button></div>';
        window.pmStripLoad().then(function () { try { draw(); } catch (e) { } });
      }
      })();
      if (false && hit.u) h += '';
      if (pmModelArea(hit.n) && cls !== 'soc_build' && cls !== 'housing') h += '<div style="margin-top:10px"><div style="font-weight:900;font-size:13px;color:#f2e3ac;margin-bottom:6px">نماذج الاسكان المتوسط والاجتماعي</div><div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:6px">' + PM_GALLERY.housing_models.imgs.map(function (u) { return '<img src="' + u + '" onclick="pmZoom(\'' + u + '\',\'نماذج الاسكان المتوسط والاجتماعي\')" style="height:110px;border-radius:10px;border:1px solid #c9a24a77;flex:none" alt="">'; }).join('') + '</div><div style="font-size:11px;color:#94a3b8">اسحب لمشاهدة كل النماذج — اضغط للتكبير</div></div>';
      h += '<div style="font-size:11.5px;color:#93a7c2;margin-top:6px">اضغط على أي ' + (pmBldg(hit.n, cls) ? 'عمارة' : 'قطعة') + ' جوه المنطقة لتفاصيلها</div><button onclick="premSpotOff()" style="' + B2 + ';width:100%;margin-top:6px;padding:6px 8px">رجوع للخريطة كاملة</button>';
      var _dtop = document.getElementById('mDesc');
      if (_dtop) { _dtop.innerHTML = h; var _mi = document.getElementById('mInfo'); if (_mi) _mi.innerHTML = ''; } else { document.getElementById('mInfo').innerHTML = h; }
    }
    window.pmStripFit = function () {
      if (!ASTRIP || !ASTRIP.units) { window.pmStripLoad().then(function () { window.pmStripFit(); }); return; }
      var bx0 = 1e12, bx1 = -1e12, by0 = 1e12, by1 = -1e12;
      ASTRIP.units.forEach(function (u) { u.P.forEach(function (p) { var q = px(p[1], p[0]); bx0 = Math.min(bx0, q[0]); bx1 = Math.max(bx1, q[0]); by0 = Math.min(by0, q[1]); by1 = Math.max(by1, q[1]); }); });
      var zc = size(); v.x = (bx0 + bx1) / 2; v.y = (by0 + by1) / 2; v.s = Math.min(zc[0] / (bx1 - bx0 + 40), zc[1] / (by1 - by0 + 40), 4);
      ASTRIPsel = null; draw();
    };
    window.premSpotOff = function () { spotZ = null; window.__pmSpotZ = null; sel = null; window.__pmZoomHold = null; setLock(null); fit(); var mi = document.getElementById('mInfo'); if (mi) mi.innerHTML = 'اضغط على أي قطعة لتفاصيلها، أو اختر المنطقة واكتب رقم القطعة.'; };
    /* v390 (ملاحظة مطور الخريطة ٩ ديسمبر): بحث فاشل لازم يمسح كارت وتظليل القطعة اللي قبله — من غير ما نحرّك الخريطة أو نفك قفل المنطقة */
    window.pmClearPlotCard = function () { /* v392: v390 كان بيمسح #mInfo بس — الكارت والتظليل بيفضلوا لأنهم معتمدين على __premSel و#mOv و#mCard */ try { pmClearPlotView(); } catch (e0) { } try { spotZ = null; window.__pmSpotZ = null; sel = null; window.__pmTarget = null; draw(); } catch (e) { } var _d = document.getElementById('mDesc'); if (_d) _d.innerHTML = ''; var mi = document.getElementById('mInfo'); if (mi) mi.innerHTML = 'اضغط على أي قطعة لتفاصيلها، أو اختر المنطقة واكتب رقم القطعة.'; };
    function pmHull(P) { var p = P.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }), cr = function (o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }, lo = [], up = [], i; for (i = 0; i < p.length; i++) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p[i]) <= 0) lo.pop(); lo.push(p[i]); } for (i = p.length - 1; i >= 0; i--) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p[i]) <= 0) up.pop(); up.push(p[i]); } lo.pop(); up.pop(); return lo.concat(up); }
        function zoomAt(f, sx, sy) { var z = size(), wx = (sx - z[0] / 2) / v.s + v.x, wy = (sy - z[1] / 2) / v.s + v.y; v.s = Math.max(0.02, Math.min(40, v.s * f)); v.x = wx - (sx - z[0] / 2) / v.s; v.y = wy - (sy - z[1] / 2) / v.s; draw(); }
    window.premGesture(cv, { pan: function (dx, dy) { v.x -= dx / v.s; v.y -= dy / v.s; draw(); }, zoomAt: zoomAt, tap: function (x, y) { var _su = (window.pmStripAt ? window.pmStripAt(x, y) : null); if (_su) { window.pmStripShow(_su); return; } var _lh = pmLabelHit(x, y); var _nn = nearest(x, y); try { window.__pmTapDbg = { x: x, y: y, lh: _lh ? _lh.num : null, n: _nn ? _nn.num : null, vs: v.s, hits: (labelHits || []).length }; } catch (eTD) { } if (_lh) { info(_lh); return; } var n = _nn; if (n && (!spotZ || n.area === spotZ)) info(n); else if (!spotZ) zoneTap(x, y); } });
    cv.onwheel = function (e) { e.preventDefault(); zoomAt(e.deltaY < 0 ? 1.25 : 0.8, e.offsetX, e.offsetY); };
    window.premMapZ = function (f) {
      try {
        window.__pmZCall = (window.__pmZCall || 0) + 1;
        var z = size();
        window.__pmZLast = { f: f, z: z ? [z[0], z[1]] : null, s0: v.s };
        if (!z || !z[0] || !z[1]) { try { if (window.premMap) window.premMap(); } catch (eP) { } return; }
        zoomAt(f, z[0] / 2, z[1] / 2);
        try { window.__pmZLast.s1 = v.s; } catch (eZ1) { }
      } catch (eZ) { try { window.__pmZLast = { err: String(eZ && eZ.message).slice(0, 80) }; window.__mapDbg = window.__mapDbg || []; window.__mapDbg.push('premMapZ: ' + String(eZ && eZ.message).slice(0, 60)); } catch (eD) { } }
    };
    window.premMapFit = fit;
    /* v265: بحث برقم في كل المدينة — بيرجع كل المناطق اللي فيها الرقم، ومش بيختار واحدة لوحده */

    /* v372: أي منطقة في الشجرة (أراضي أو عمارات) بالاسم — البحث بيستخدمها بدل ما يقع على أول اختيار */
    function pmAreaByName(nm) {
      try {
        var T = (D && D.t) || [];
        for (var i = 0; i < T.length; i++) {
          var cs = (T[i] && T[i].s) || [];
          for (var j = 0; j < cs.length; j++) {
            var ls = (cs[j] && cs[j].l) || [];
            for (var k = 0; k < ls.length; k++) { if (ls[k] && ls[k].n === nm) return ls[k]; }
          }
        }
      } catch (e) { }
      return null;
    }
    window.premFindInZone = function (zn, num) {
      var fx = document.getElementById('mAFixed'), n = document.getElementById('mN');
      if (!fx || !n) {
        /* v330: الشاشة دي مش شاشة الخريطة — بنفتحها الأول وبعدها نكمّل البحث بالرقم */
        var _t = window.__pmFizT || 0;
        if (_t < 3) {
          window.__pmFizT = _t + 1;
          try { if (window.premMap) window.premMap('soc_build'); } catch (e) { }
          setTimeout(function () { window.premFindInZone(zn, num); }, 1400);
          return;
        }
        window.__pmFizT = 0;
        return;
      }
      window.__pmFizT = 0;
      /* v488: رسالة البحث القديمة بتتمسح في أول أي بحث جديد، والرقم الفاضي مش بيدوّر ومش بيطبع «مفيش قطعة رقم» */
      try { var _mZ = document.getElementById('mMsg'); if (_mZ) _mZ.textContent = ''; } catch (eMZ) { }
      var _numZ = String(num == null ? '' : num).trim();
      if (!_numZ) return;
      fx.style.display = ''; fx.textContent = zn; n.value = String(num);
      /* v354: مساحة القطعة وواجهتها من سجل المنطقة، والمكان من مركز مضلع القطعة نفسها */
      var _meta = (function () { try {
        var A = (window.__premAreasAll || []).filter(function (a) { return a.name === zn; })[0];
        if (A && A.p) { var q = A.p.filter(function (x) { return String(x[0]) === String(num); })[0]; if (q) {
          var _ar = q[3] || '', _sp = q[6] || '';
          /* v368: لو السجل مفيهوش مساحة/واجهة، ناخدهم من مضلع القطعة في الكاد */
          if (!_ar) { var _fa = (typeof pmFootArea === 'function') ? pmFootArea(zn, num) : 0; if (_fa) _ar = _fa; }
          return { ar: _ar, sp: _sp, lat: (isFinite(+q[1]) ? +q[1] : null), lon: (isFinite(+q[2]) ? +q[2] : null), px: (isFinite(+q[4]) ? +q[4] : null), py: (isFinite(+q[5]) ? +q[5] : null) }; } }
        var CD = window.__pmCad, key = (window.pmCadZoneKey ? window.pmCadZoneKey(zn) : zn);
        var P = (CD && CD.poly && (CD.poly[key] || CD.poly[zn])) || null;
        if (P) { var e = P.filter(function (x) { return String(x[0]) === String(num); })[0]; if (e && e[1] && e[1].length > 3) { var poly = e[1], sx = 0, sy = 0, k; for (k = 0; k < poly.length - 1; k++) { sx += poly[k][0]; sy += poly[k][1]; } var cx = sx / (poly.length - 1), cy = sy / (poly.length - 1); return { ar: '', sp: '', lat: cad2lat(cx, cy), lon: cad2lon(cx, cy), px: cx, py: cy }; } }
      } catch (e) { } return { ar: '', sp: '', lat: null, lon: null, px: null, py: null }; })();
      /* v329: الرقم بيتدور الأول في نقاط طبقة المباني (بندق/شريف/شرطة) — دي مش في فهرس الكاد */
      var _bps = [];
      (window.pmBldgAliasList ? window.pmBldgAliasList(zn) : [zn]).forEach(function (k) { var a = (window.pmBldgPts || {})[k]; if (a && a.length) _bps = _bps.concat(a); });
      var _bp = _bps.length ? _bps : null;
      if (_bp) {
        var _m = _bp.filter(function (q) { return String(q[0]) === String(num); })[0];
        var _la = _m ? +_m[1] : NaN, _lo = _m ? +_m[2] : NaN;
        if (isFinite(_la) && isFinite(_lo)) {
          try { var _pv = px(_la, _lo); v.x = _pv[0]; v.y = _pv[1]; v.lat = _la; v.lon = _lo; v.s = Math.max(v.s || 1, 4); window.__pmTarget = { lat: v.lat, lon: v.lon, area: zn, num: num }; draw(); info({ area: zn, sec: '', num: String(num), lat: _la, lon: _lo, ar: _meta.ar, x: (_meta.px != null ? _meta.px : 0), y: (_meta.py != null ? _meta.py : 0), sp: _meta.sp }); } catch (e) { }
          return;
        }
      }
      /* v333: أرقام المناطق اللي جاية من soc-areas (كاد) — نطير عليها مباشرة */
      try {
        var CD = window.__pmCad, key = (window.pmCadZoneKey ? window.pmCadZoneKey(zn) : zn);
        var arr = (CD && CD.z && (CD.z[key] || CD.z[zn])) || null;
        if (arr) {
          var _h = arr.filter(function (q) { return String(q[0]) === String(num); })[0];
          if (_h && _h[1] != null && isFinite(+_h[1]) && isFinite(+_h[2])) {
            var _la2 = (_meta.lat != null ? _meta.lat : cad2lat(_h[1], _h[2])), _lo2 = (_meta.lon != null ? _meta.lon : cad2lon(_h[1], _h[2]));
            window.__pmNoGeom = '';
            var _pv = px(_la2, _lo2); v.x = _pv[0]; v.y = _pv[1]; v.lat = _la2; v.lon = _lo2; v.s = Math.max(v.s || 1, 4); window.__pmTarget = { lat: v.lat, lon: v.lon, area: zn, num: num }; draw();
            info({ area: zn, sec: '', num: String(num), lat: _la2, lon: _lo2, ar: _meta.ar, x: (_meta.px != null ? _meta.px : 0), y: (_meta.py != null ? _meta.py : 0), sp: _meta.sp });
            return;
          }
        }
      } catch (e2) { }
      /* v335: نقاط الكاد المفردة (zone|رقم) — بتغطي مناطق زي استكمال البنا اللي soc-areas عندها أرقام بس */
      try {
        var PT = window.__pmCad && window.__pmCad.pt;
        if (PT) {
          var _p = PT[zn + '|' + num] || PT[(window.pmCadZoneKey ? window.pmCadZoneKey(zn) : zn) + '|' + num];
          if (_p && isFinite(_p[0]) && isFinite(_p[1])) {
            var _la3 = cad2lat(_p[0], _p[1]), _lo3 = cad2lon(_p[0], _p[1]);
            window.__pmNoGeom = '';
            var _pv = px(_la3, _lo3); v.x = _pv[0]; v.y = _pv[1]; v.lat = _la3; v.lon = _lo3; v.s = Math.max(v.s || 1, 4); window.__pmTarget = { lat: v.lat, lon: v.lon, area: zn, num: num }; draw();
            info({ area: zn, sec: '', num: String(num), lat: _la3, lon: _lo3, ar: _meta.ar, x: (_meta.px != null ? _meta.px : 0), y: (_meta.py != null ? _meta.py : 0), sp: _meta.sp });
            return;
          }
        }
      } catch (e3) { }
      /* إصلاح ١٣ ديسمبر (بلاغ المالك: «مجابش بحث»): قبل كده كان بينادي premMapFind تاني،
         وpremMapFind بينادي premFindInZone — فأي رقم مش في فهرس الكاد كان بيعمل لوب لا نهائي
         ويجمّد الصفحة كلها. دلوقتي بنقفل على منطقة القطعة نفسها وبنقول «مفيش» بدل اللوب. */
      try {
        /* إصلاح ١٣ ديسمبر (بلاغ المالك): pmAreaByName مش معرّفة على window فالحته دي كانت بترجع null دايمًا، وأي رقم موجود في الداتا ومش في فهرس الكاد كان بيطلع «مفيش قطعة». دلوقتي بناخد القطعة من __premAreasAll (سجل المناطق نفسه) الأول. */
        var _A3 = ((window.__premAreasAll || []).filter(function (x) { return x.name === zn; })[0]) || ((typeof pmAreaByName === 'function') ? pmAreaByName(zn) : null);
        if (_A3 && _A3.p) {
          var _q3 = _A3.p.filter(function (x) { return String(x[0]) === String(num); })[0];
          if (_q3 && isFinite(+_q3[1]) && isFinite(+_q3[2])) {
            var _pv3 = px(+_q3[1], +_q3[2]); v.x = _pv3[0]; v.y = _pv3[1]; v.lat = +_q3[1]; v.lon = +_q3[2]; v.s = Math.max(v.s || 1, 4);
            window.__pmNoGeom = '';
            window.__pmTarget = { lat: v.lat, lon: v.lon, area: zn, num: num };
            draw();
            info({ area: zn, sec: (_A3.sub || ''), num: String(num), lat: v.lat, lon: v.lon, ar: (_q3[3] || _meta.ar), x: (isFinite(+_q3[4]) ? +_q3[4] : 0), y: (isFinite(+_q3[5]) ? +_q3[5] : 0), sp: (_q3[6] || _meta.sp) });
            return;
          }
        }
      } catch (e4) { }
      /* 1047: مسار سريع للكارت — prem_plot_card (٢–٥ كيلو) قبل ما نقول «مفيش قطعة».
         بيرجع {plot:null} لو الرقم مش موجود فعلًا، وساعتها بنقول نفس الرسالة القديمة. */
      if (tok && !window.__pmPlotFast) {
        window.__pmPlotFast = 1;
        var _fZn = zn, _fNum = String(num);
        rpcR('prem_plot_card', { p_token: tok, p_name: _fZn, p_num: _fNum }, 15000, 1).then(function (R) {
          window.__pmPlotFast = 0;
          try { if (R && R.cells && R.cells.length) { window.__pmPrimeCells(R.cells); draw(); } } catch (eC0) { }
          var q = (R && R.plot) ? R.plot : null;
          if (!q || !q.length) { pmPlotMissMsg(_fZn, _fNum); return; }
          var _laF = +q[1], _loF = +q[2];
          if (!isFinite(_laF) || !isFinite(_loF)) { pmPlotMissMsg(_fZn, _fNum); return; }
          try {
            var _pvF = px(_laF, _loF); v.x = _pvF[0]; v.y = _pvF[1]; v.lat = _laF; v.lon = _loF; v.s = Math.max(v.s || 1, 4);
            window.__pmNoGeom = ''; window.__pmTarget = { lat: _laF, lon: _loF, area: _fZn, num: _fNum };
            draw();
            info({ area: _fZn, sec: '', num: _fNum, lat: _laF, lon: _loF, ar: (q[3] || ''), x: (isFinite(+q[4]) ? +q[4] : 0), y: (isFinite(+q[5]) ? +q[5] : 0), sp: (q[6] || '') });
            pmDbg('fastCard ok: ' + _fZn + ' ' + _fNum);
          } catch (eFC) { pmDbg('fastCard paint fail'); pmPlotMissMsg(_fZn, _fNum); }
        }).catch(function (e) { window.__pmPlotFast = 0; pmDbg('fastCardFail: ' + String((e && (e.code || e.message)) || 'no-code').slice(0, 40)); pmPlotMissMsg(_fZn, _fNum); });
        return;
      }
      try { if (window.pmClearPlotCard) window.pmClearPlotCard(); } catch (e5) { }
      try { var _eM = document.getElementById('mMsg'); if (_eM) _eM.textContent = 'مفيش قطعة رقم ' + num + ' في ' + zn; } catch (e6) { }
    };
    window.premMapFind = function () { var _fx0 = document.getElementById('mAFixed'); if (_fx0 && _fx0.style.display !== 'none' && String(_fx0.textContent || '').trim() && String((document.getElementById('mN') || {}).value || '').trim() && !window.__pmFizBusy) { window.__pmFizBusy = 1; try { return window.premFindInZone(String(_fx0.textContent).trim(), document.getElementById('mN').value); } finally { window.__pmFizBusy = 0; } } var mv = document.getElementById('mA').value; if (mv.charAt(0) === 'x') { var _xz = PMX[+mv.slice(1)]; if (_xz) { return window.premFindInZone(_xz, document.getElementById('mN').value); } } if (mv.charAt(0) === 'z') { var zo = ZL[+mv.slice(1)].zz, bx0 = 1e12, bx1 = -1e12, by0 = 1e12, by1 = -1e12; zo.m.forEach(function (m) { bx0 = Math.min(bx0, m[0]); bx1 = Math.max(bx1, m[0]); by0 = Math.min(by0, m[1]); by1 = Math.max(by1, m[1]); }); var zc = size(); v.x = (bx0 + bx1) / 2; v.y = (by0 + by1) / 2; v.s = Math.min(zc[0] / (bx1 - bx0 + 60), zc[1] / (by1 - by0 + 60), 8); document.getElementById('mMsg').textContent = ''; showZone(zo); return; } var _lkEl = document.getElementById('mAFixed'), _lkn = (_lkEl && _lkEl.style.display !== 'none') ? String(_lkEl.textContent || '').trim() : '';
      /* v371: البحث في مناطق العمارات (ابني بيتك، عثمان، 138...) — القائمة المنسدلة فيها المجاورات بس،
         فبناخد المنطقة من قايمة المناطق الكاملة بدل ما نقع على أول اختيار في القائمة */
      var a = _lkn ? (AREAS_RAW.filter(function (x) { return x.name === _lkn; })[0] || areas.filter(function (x) { return x.name === _lkn; })[0] || (typeof pmAreaByName === 'function' ? pmAreaByName(_lkn) : null)) : areas[+document.getElementById('mA').value];
      if (!a) {
        /* v256 (٧ ديسمبر): منطقة مش موجودة في areas — البحث في فهرس شرائح الكاد بالاسم */
        var _eA = document.getElementById('mMsg'), _nA = String(document.getElementById('mN').value || '').trim().replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); }).replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
        var _zA = _lkn || (function () { try { var sl = document.getElementById('mA'); return (sl && sl.options[sl.selectedIndex]) ? sl.options[sl.selectedIndex].text : ''; } catch (e0) { return ''; } })();
        if (!_nA) { _eA.textContent = ''; return; }
        /* قاعدة المالك ٩ ديسمبر: مقفول على المنطقة — ممنوع نسمّي منطقة تانية أو نحرّك الخريطة */
        var _missA = function () { try { if (window.pmClearPlotCard) window.pmClearPlotCard(); } catch (e1) { } _eA.textContent = 'مفيش قطعة رقم ' + _nA + ' في ' + _zA; };
        if (!window.pmCadFind || (window.pmCadBadGeom && window.pmCadBadGeom(_zA))) { _missA(); return; }
        function _goA(pt) { try { var _pv = px(cad2lat(pt[0], pt[1]), cad2lon(pt[0], pt[1])); v.x = _pv[0]; v.y = _pv[1]; v.lat = cad2lat(pt[0], pt[1]); v.lon = cad2lon(pt[0], pt[1]); window.__pmTarget = { lat: v.lat, lon: v.lon }; draw(); } catch (e0) { } }
        window.pmCadFind(_nA, _zA).then(function (r) {
          if (r && r.inZone && r.pt) { _goA(r.pt); var _pt = window.pmCadPoint ? window.pmCadPoint(_zA, _nA) : null; if (_pt) info({ area: _zA, sec: '', num: _nA, lat: _pt.lat, lon: _pt.lon, ar: _meta.ar, x: (_meta.px != null ? _meta.px : 0), y: (_meta.py != null ? _meta.py : 0), sp: _meta.sp }); _eA.textContent = ''; return; }
          _missA();
        });
        return;
      }
      if (!a.m) a.m = a.p.map(function (q) { return px(q[1], q[2]); });
      window.__pmNoGeom = '';
      var n = document.getElementById('mN').value.trim().replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }), e = document.getElementById('mMsg'); e.textContent = ''; if (!n) { showZone({ n: a.name, m: pmHull(a.m) }); return; } var i = a.p.findIndex(function (q) { return String(q[0]) === n; }); if (i < 0) { /* قاعدة المالك ٩ ديسمبر: البحث مقفول على المنطقة — ممنوع نسمّي منطقة تانية أو نحرّك الخريطة */
        var _miss = function () { try { if (window.pmClearPlotCard) window.pmClearPlotCard(); } catch (e1) { } e.textContent = 'مفيش قطعة رقم ' + n + ' في ' + a.name; };
        if (!window.pmCadFind || (window.pmCadBadGeom && window.pmCadBadGeom(a.name))) { _miss(); return; }
        window.pmCadFind(n, a.name).then(function (r) {
          var pt = (r && r.inZone && r.pt) ? { lat: cad2lat(r.pt[0], r.pt[1]), lon: cad2lon(r.pt[0], r.pt[1]) } : (window.pmCadPoint ? window.pmCadPoint(a.name, n) : null);
          if (!pt) { _miss(); return; }
          try {
            var _pv = px(pt.lat, pt.lon); v.x = _pv[0]; v.y = _pv[1]; v.lat = pt.lat; v.lon = pt.lon; window.__pmTarget = { lat: pt.lat, lon: pt.lon };
            showZone({ n: a.name, m: pmHull(a.m) }); draw();
            info({ area: a.name, sec: a.sub, num: n, lat: pt.lat, lon: pt.lon, ar: _meta.ar, x: (_meta.px != null ? _meta.px : 0), y: (_meta.py != null ? _meta.py : 0), sp: _meta.sp });
          } catch (e0) { _miss(); }
        });
        return; } /* v236: البحث جوه زون عمارات — نرسم زون العمارات نفسه بدل ما نفضل على شبكة قطع زون تاني */ /* v237: نرسم زون البحث نفسه الأول (بيمسح عرض القطعة القديم) — في الاتجاهين */ showZone({ n: a.name, m: pmHull(a.m) }); v.x = a.m[i][0]; v.y = a.m[i][1]; v.s = 2.6; window.__pmTarget = { lat: a.p[i][1], lon: a.p[i][2], area: a.name, num: a.p[i][0] }; info({ area: a.name, sec: a.sub, num: a.p[i][0], lat: a.p[i][1], lon: a.p[i][2], ar: a.p[i][3], x: a.p[i][4], y: a.p[i][5], sp: a.p[i][6], m: a.m[i] }); };
    (function () { var sel = document.getElementById('mA'), inp = document.getElementById('mN'); if (!sel || !inp) return;
      function fill() { var a = areas[+sel.value]; inp.value = ''; document.getElementById('mMsg').textContent = ''; }
      /* v233: Enter (وزرار «تم/بحث» في كيبورد الموبايل) بيشغّل نفس البحث — كان زرار «بحث» بس */
      inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.keyCode === 13) { ev.preventDefault(); try { window.premMapFind(); } catch (er) { } } });
      inp.addEventListener('search', function () { try { window.premMapFind(); } catch (er) { } });
      sel.addEventListener('change', function () { fill(); var a = areas[+sel.value]; if (a) { try { divSync(a.name); } catch (e) { } var f = document.getElementById('mAFixed'); if (!(f && f.style.display !== 'none' && f.textContent === a.name)) { setLock(a.name); showZone({ n: a.name, m: pmHull(a.m) }); } } }); fill(); })();
    /* v444: لو فيه كاميرا محفوظة من الرسم الأول، منعملش fit خالص — بنركّب الكاميرا على طول (كان في سباق: fit بتاعة التحميل الكامل كانت بتلغي الاسترجاع) */
    var _kv0 = window.__pmKeepView; window.__pmKeepView = null;
    if (_kv0 && isFinite(_kv0.x) && isFinite(_kv0.y) && isFinite(_kv0.s) && _kv0.s > 0) {
      v.x = _kv0.x; v.y = _kv0.y; v.s = _kv0.s; draw();
    } else {
      fit(); var fitT = setTimeout(fit, 150);
    }
  }
  /* v367: الشريط الذهبي العريض اتشال — أيقونة الخدمات الذهبية بقت في صف الأزرار */


  /* plot picture from the city drawing (same vector chunks as the city map); area printed from the stored value */
  var CMB = null, CMM = null, CMC = {};
  function cmJSON(u) { return window.SPMapGet(u); }
  function cmChunk(k) {
    /* v450: الفشل ما بيتخزّنش كأنه نتيجة فاضية — الشريحة تتحاول تاني بعد ٨ ثواني */
    if (CMC[k]) return CMC[k];
    return cmJSON('citymap/c/' + k + '.json').then(function (d) { CMC[k] = d; return d; }).catch(function (e) {
      try { window.__mapDbg = window.__mapDbg || []; if (window.__mapDbg.length < 20) window.__mapDbg.push('cm ' + k + ': ' + String(e && (e.message || e)).slice(0, 40)); } catch (e2) { }
      setTimeout(function () { try { CMC[k] = null; } catch (e3) { } }, 8000);
      throw e;
    });
  }
  /* coverage overview: zone outlines on satellite tiles. lit = zones in the app drawn from the city drawing; dim = zones labelled "مج N" in the drawing that are not done yet */
  var COVDIM = [["16",26.38935,31.64714],["17",26.38474,31.65281],["19",26.37398,31.62819],["20",26.37375,31.63384],["21",26.37413,31.64292],["22",26.38407,31.6627],["23",26.38052,31.65349],["24",26.37765,31.65682],["25",26.37938,31.66644],["26",26.39185,31.67777],["27",26.38836,31.67978],["28",26.38467,31.68268],["29",26.38058,31.68268],["30",26.37798,31.68598],["31",26.37749,31.68077],["32",26.37773,31.67565],["33",26.38092,31.6736],["34",26.38469,31.67233],["35",26.3892,31.67144],["36",26.38395,31.67647],["37",26.38418,31.64052],["38",26.38024,31.64191],["39",26.37903,31.635],["40",26.38194,31.63286],["41",26.3824,31.62943],["42",26.38491,31.62472],["43",26.37908,31.62156],["44",26.3783,31.62776],["45",26.37182,31.6861],["46",26.37314,31.68178],["47",26.37303,31.67485],["48",26.36524,31.67531],["50",26.39085,31.63298],["51",26.39772,31.64457]];
  var COVWS = [[31.678605, 26.425857], [31.679293, 26.426633], [31.680428, 26.427531], [31.684088, 26.422696], [31.683249, 26.422089], [31.681915, 26.42146]]; /* wholesale market outline: owner CAD shape fitted to 2 owner map points, unconfirmed */
  var COVGC = [[31.678898, 26.419455], [31.680742, 26.419455], [31.681298, 26.41912], [31.681537, 26.418201], [31.681716, 26.417054], [31.681527, 26.416785], [31.679295, 26.416801], [31.678915, 26.416972], [31.678844, 26.417156]]; /* Garden City 4 outline: owner CAD shape fitted to 2 owner corner points (NE and SW), unconfirmed, drawn without a label */
  var COVH3 = [[31.670009, 26.438401], [31.673059, 26.439301], [31.673799, 26.438983], [31.675715, 26.436341], [31.672332, 26.43446]]; /* third district villas: owner CAD outline, north-up assumed, placed so both owner villa points (177, 115) are inside and no app plot is covered, position about +-80 m, unconfirmed, no label */
  var COVGC2 = []; /* Garden City 2: owner CAD outline (85,234.99 m2) traced from his screenshot, rotation+offset fitted to his 4 corners, unconfirmed, no label */
  var COVRJ1 = []; /* Ritaj 1 villas: owner CAD polygon (59,011.84 m2) georeferenced via the shared CAD parcels of GC2, area check +4.5%, unconfirmed, no label */
  var COVGC3 = []; /* Garden City 3: owner CAD outline fitted to 2 owner corner points, unconfirmed, no label */
  /* plot outlines on the satellite view: corners "lat, lon" (as copied from Google Earth), drawn as a shaded polygon. TEST ONLY: one invented rectangle, not a real plot. */
  window.premParseCorners = function (t) { var out = [], re = /(-?\d{1,3}(?:\.\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:\.\d+)?)/g, m; String(t || '').replace(/[\u0660-\u0669]/g, function (d) { return d.charCodeAt(0) - 1632; }).split(/\n+/).forEach(function (ln) { re.lastIndex = 0; if ((m = re.exec(ln))) { var la = +m[1], lo = +m[2]; if (Math.abs(la) <= 90 && Math.abs(lo) <= 180) out.push([lo, la]); } }); return out; };
  var PLOTPOLY = [{ n: 'نموذج تجريبي - أرقام وهمية', c: '#22d3ee', P: window.premParseCorners('26.43120, 31.68430\n26.43120, 31.68468\n26.43096, 31.68472\n26.43097, 31.68433') }];
  /* satellite zoom to one plot: its CAD polygon is placed on the ground with the fitted transform (window.__premXF from the premium RPC) and shaded */
  var SATT = {};
  function satTile(z, x, y, redraw) { var k = z + '/' + x + '/' + y; if (SATT[k]) return SATT[k].ok ? SATT[k].i : null; var im = new Image(); im.crossOrigin = 'anonymous'; SATT[k] = { i: im, ok: false }; im.onload = function () { SATT[k].ok = true; redraw(); }; im.src = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/' + z + '/' + y + '/' + x; return null; }
  /* ١٢٢٨: هل القطعة ليها مضلع في الرسم؟ NOGEOM (sections/land.js) = قطع مالهاش مضلع (nopoly) أو ترقيمها بلوكات (block) */
  function pmNoPoly(it) { try { var g = window.__LANDS_FIX && window.__LANDS_FIX.NOGEOM; return !!(g && it && it.area != null && it.num != null && g[String(it.area) + '|' + String(it.num)]); } catch (e) { return false; } }
  /* ===== 1052: الصورة الجوية في وضع المنطقة الواحدة =====
     بترسم من مضلع prem_plot_card نفسه (poly) والجيران (near) — كلهم في متر كاد فبيتحوّلوا بـ cad2lon/cad2lat.
     مفيش شرائح map_get_stage ومفيش حمولة كاملة: الصور نفس صور الخريطة (Esri)، والهندسة كلها من رد الكارت. */
  window.premSatZone = function (it) {
    var box = document.getElementById('mSatBox');
    if (!box || !it || !it.area) return;
    var sid = (window.__premSatTok = (window.__premSatTok || 0) + 1);
    var BTN = 'background:#16294a;border:1px solid #c9a24a88;border-radius:10px;padding:6px 12px;font:900 14px Cairo,sans-serif;color:#e6c36a;cursor:pointer';
    box.innerHTML = '<div style="font-size:13px;font-weight:900;color:#e6c36a;margin-bottom:4px">القطعة على الصورة الجوية</div>' +
      '<div style="position:relative"><canvas id="mSatC" style="width:100%;height:320px;border-radius:12px;display:block;background:#0e1b2e;border:1px solid #c9a24a55"></canvas>' +
      '<div style="position:absolute;left:8px;top:8px;display:flex;flex-direction:column;gap:6px"><button type="button" id="mSatZ" style="' + BTN + '">+</button><button type="button" id="mSatO" style="' + BTN + '">-</button></div>' +
      '<div style="position:absolute;left:8px;bottom:6px;font-size:9px;color:#fff9;direction:ltr">Imagery © Esri</div></div>' +
      '<div id="mSatN" style="font-size:11px;color:#94a3b8;margin-top:4px">بنجيب صورة القطعة…</div>';
    var note = function (t) { var n = document.getElementById('mSatN'); if (n) n.textContent = t; };
    if (!tok) { note('الصورة الجوية محتاجة تسجيل دخول'); return; }
    rpcR('prem_plot_card', { p_token: tok, p_name: it.area, p_num: String(it.num) }, 15000, 1).then(function (R) {
      if (sid !== window.__premSatTok) return;
      try { if (R && R.cells && R.cells.length) window.__pmPrimeCells(R.cells); } catch (eC1) { }
      var CG = window.__pmCad2geo;
      if (!R || !R.plot || !R.poly || !R.poly.length || !CG) { note('مفيش مضلع مسجّل للقطعة دي — مفيش صورة جوية'); return; }
      var proj = function (arr) { var out = []; (arr || []).forEach(function (q) { var g = CG(q[0], q[1]); if (isFinite(g[0]) && isFinite(g[1])) out.push([g[0], g[1]]); }); return out; };
      var poly = proj(R.poly);
      if (poly.length < 3) { note('مفيش مضلع مسجّل للقطعة دي — مفيش صورة جوية'); return; }
      var near = [];
      (R.near || []).forEach(function (o) { var p2 = proj(o && o.p); if (p2.length > 2) near.push(p2); });
      var cv = document.getElementById('mSatC'); if (!cv) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2), W = cv.clientWidth || 340, H = 320;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      var ctx = cv.getContext('2d'); if (!ctx) return;
      var c = [0, 0]; poly.forEach(function (q) { c[0] += q[0]; c[1] += q[1]; }); c[0] /= poly.length; c[1] /= poly.length;
      var st = { lon: c[0], lat: c[1], z: 18 };
      var TILE = {}; var PENDING = 0;
      function mx(lon, z) { return (lon + 180) / 360 * Math.pow(2, z) * 256; }
      function my(lat, z) { var r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * Math.pow(2, z) * 256; }
      function fitZ() {
        var b = [1e9, 1e9, -1e9, -1e9];
        poly.forEach(function (q) { b = [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[0]), Math.max(b[3], q[1])]; });
        var kx = 111320 * Math.cos(c[1] * Math.PI / 180), ky = 110574;
        var wm = Math.max(8, (b[2] - b[0]) * kx), hm = Math.max(8, (b[3] - b[1]) * ky), need = Math.max(wm, hm) / 0.55;
        var z = 20; while (z > 12 && (156543.03392 * Math.cos(c[1] * Math.PI / 180) / Math.pow(2, z)) * Math.max(W, H) < need) z--;
        return Math.max(12, Math.min(19, z));
      }
      function tile(z, x, y, again) {
        var k = z + '/' + x + '/' + y;
        if (TILE[k]) return TILE[k].ok ? TILE[k].im : null;
        var im = new Image(); im.crossOrigin = 'anonymous'; TILE[k] = { im: im, ok: false }; PENDING++;
        im.onload = function () { TILE[k].ok = true; PENDING--; again(); };
        im.onerror = function () { TILE[k].ok = true; PENDING--; again(); };
        im.src = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/' + z + '/' + y + '/' + x;
        return null;
      }
      function draw() {
        if (sid !== window.__premSatTok || !document.body.contains(cv)) return;
        var z = st.z, cxp = mx(st.lon, z), cyp = my(st.lat, z);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = '#0e1b2e'; ctx.fillRect(0, 0, W, H);
        var x0 = Math.floor((cxp - W / 2) / 256), x1 = Math.floor((cxp + W / 2) / 256), y0 = Math.floor((cyp - H / 2) / 256), y1 = Math.floor((cyp + H / 2) / 256);
        for (var x = x0; x <= x1; x++) for (var y = y0; y <= y1; y++) { var im = tile(z, x, y, draw); if (im) ctx.drawImage(im, W / 2 + (x * 256 - cxp), H / 2 + (y * 256 - cyp), 256.5, 256.5); }
        function sx(lon) { return W / 2 + (mx(lon, z) - cxp); } function sy(lat) { return H / 2 + (my(lat, z) - cyp); }
        ctx.lineJoin = 'round';
        near.forEach(function (p2) { ctx.beginPath(); p2.forEach(function (q, i) { if (i) ctx.lineTo(sx(q[0]), sy(q[1])); else ctx.moveTo(sx(q[0]), sy(q[1])); }); ctx.closePath(); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1; ctx.stroke(); });
        ctx.beginPath(); poly.forEach(function (q, i) { if (i) ctx.lineTo(sx(q[0]), sy(q[1])); else ctx.moveTo(sx(q[0]), sy(q[1])); }); ctx.closePath();
        ctx.fillStyle = 'rgba(245,197,66,.38)'; ctx.fill(); ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 2.6; ctx.stroke();
        var b = [1e9, 1e9, -1e9, -1e9]; poly.forEach(function (q) { b = [Math.min(b[0], sx(q[0])), Math.min(b[1], sy(q[1])), Math.max(b[2], sx(q[0])), Math.max(b[3], sy(q[1]))]; });
        var lb = 'قطعة ' + it.num; ctx.font = '900 14px Cairo, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 4; ctx.strokeStyle = '#0b1626'; ctx.fillStyle = '#fff';
        var lx = Math.max(40, Math.min(W - 40, (b[0] + b[2]) / 2)), ly = Math.max(14, b[1] - 14);
        ctx.strokeText(lb, lx, ly); ctx.fillText(lb, lx, ly);
      }
      st.z = fitZ(); draw();
      var bz = box.querySelector('#mSatZ'), bo = box.querySelector('#mSatO');
      if (bz) bz.onclick = function () { st.z = Math.min(19, st.z + 1); draw(); };
      if (bo) bo.onclick = function () { st.z = Math.max(12, st.z - 1); draw(); };
      var drag = null;
      cv.style.touchAction = 'none';
      cv.onpointerdown = function (e) { drag = [e.clientX, e.clientY]; try { cv.setPointerCapture(e.pointerId); } catch (x) { } };
      cv.onpointermove = function (e) {
        if (!drag) return;
        var n = Math.pow(2, st.z) * 256;
        st.lon -= (e.clientX - drag[0]) / n * 360;
        var cyp = my(st.lat, st.z) - (e.clientY - drag[1]);
        st.lat = 180 / Math.PI * Math.atan(Math.sinh(Math.PI * (1 - 2 * cyp / n)));
        drag = [e.clientX, e.clientY]; draw();
      };
      cv.onpointerup = cv.onpointercancel = function () { drag = null; };
      note('الصورة تتحرك وتكبّر: الشكل = حدود القطعة من بيانات المنطقة، وموضعه على الصورة تقريبي (عدة أمتار). راجع القطعة على الطبيعة.');
    }).catch(function (e) {
      if (sid !== window.__premSatTok) return;
      note(String((e && e.message) || '') ? 'تعذّر تحميل صورة القطعة' : 'تعذّر تحميل صورة القطعة');
    });
  };
  window.premSat = function (it) {
    var _ub = pmBldg(it.area, pmLandClass(it.area)) ? 'العمارة' : 'القطعة';
    /* 1052: في وضع المنطقة الواحدة مفيش __premXF (بيجي مع الحمولة الكاملة) — بنرسم من رد الكارت نفسه */
    if (!window.__premXF && window.__pmZoneOnlyOn) { try { return window.premSatZone(it); } catch (eSZ) { return; } }
    var box = document.getElementById('mSatBox'), F = window.__premXF; if (!box || !F || !it || !it.x) return;
    var tok = (window.__premSatTok = (window.__premSatTok || 0) + 1);
    box.innerHTML = '<div style="font-size:13px;font-weight:900;color:#e6c36a;margin-bottom:4px"> ' + _ub + ' على الصورة الجوية</div><div style="position:relative"><canvas id="mSatC" style="width:100%;height:320px;border-radius:12px;display:block;background:#0e1b2e;border:1px solid #c9a24a55"></canvas><div style="position:absolute;left:8px;top:8px;display:flex;flex-direction:column;gap:6px"><button type="button" id="mSatZ" style="' + B2 + ';padding:6px 12px">+</button><button type="button" id="mSatO" style="' + B2 + ';padding:6px 12px">-</button><button type="button" id="mSatR" style="' + B2 + ';padding:6px 12px" title="رجوع لل' + _ub + '">◎</button></div><div style="position:absolute;left:8px;bottom:6px;font-size:9px;color:#fff9;direction:ltr">Imagery © Esri</div></div><div id="mSatN" style="font-size:11px;color:#94a3b8;margin-top:4px">الخريطة تتحرك وتكبّر بالإصبع: راجع ' + _ub + ' على الطبيعة.</div>';
    var cv = box.querySelector('#mSatC'), dpr = Math.min(window.devicePixelRatio || 1, 2), W = cv.clientWidth || 340, H = 320; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var ctx = cv ? cv.getContext('2d') : null, K = 111320, c0 = Math.cos(26.4 * Math.PI / 180);
    /* per-area satellite placement fixes, measured against Esri imagery (owner-approved areas only): CAD block offset in ground meters (du=east, dv=north). مجاورة 34 measured 2026-12-02 across 4 built plots: drawn ~3m W and ~8m N of reality; per-plot residual up to ~3m from duplicated/shifted CAD polys in this block. */
    var SATFIX = { 'مجاورة 34': { du: 3, dv: -8 } };
    function c2ll(x, y) { var xx = x - F.mx, yy = y - F.my, u = F.A * xx - F.B * yy + F.mu, v = F.B * xx + F.A * yy + F.mv, fx = SATFIX[it.area]; if (fx) { u += fx.du; v += fx.dv; } return [31.66 + u / (K * c0), 26.4 + v / K]; }
    function mx(lon, z) { return (lon + 180) / 360 * Math.pow(2, z) * 256; } function my(lat, z) { var r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * Math.pow(2, z) * 256; }
    function inside(x, y, p) { var c = false; for (var i = 0, j = p.length - 1; i < p.length; j = i++) { if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; } return c; }
    function parea(p) { var a = 0; for (var i = 0; i < p.length; i++) { var q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return Math.abs(a) / 2; }
    var mp = CMM ? Promise.resolve(CMM) : cmJSON('citymap/meta.json').then(function (m) { CMM = m; return m; });
    mp.then(function (meta) { var keys = [], C = meta.cell, i, j; for (i = Math.floor((it.x - 130) / C); i <= Math.floor((it.x + 130) / C); i++) for (j = Math.floor((it.y - 130) / C); j <= Math.floor((it.y + 130) / C); j++) { var k = i + '_' + j; if (meta.cells.indexOf(k) !== -1) keys.push(k); } return Promise.all(keys.map(cmChunk)); }).then(function (cs) {
      if (tok !== window.__premSatTok || !document.body.contains(cv)) return;
      var polys = [], sel = null, selA = 1e12;
      cs.forEach(function (d) { (d.f || []).forEach(function (r) { var x = 0, y = 0, p = [], i; for (i = 1; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; p.push([x / 10, y / 10]); } var n = p.length; if (n < 4 || Math.hypot(p[0][0] - p[n - 1][0], p[0][1] - p[n - 1][1]) > 1.5) return; var a = parea(p); if (a < 40 || a > 20000) return; var cx = 0, cy = 0; p.forEach(function (q) { cx += q[0]; cy += q[1]; }); cx /= n; cy /= n; if (Math.abs(cx - it.x) > 120 || Math.abs(cy - it.y) > 120) return; var o = { p: p.map(function (q) { return c2ll(q[0], q[1]); }), a: a }; polys.push(o); if (a < selA && inside(it.x, it.y, p)) { sel = o; selA = a; } }); }); /* v244: مفيش رسم لشكل مش بتاع القطعة — لو مساحة المضلع اللي فيه مركز القطعة مش مطابقة لمساحة القطعة في الكاد (±25% أو 25 م²) يبقى مفيش حدود نرسمها */ if (sel && it.ar && Math.abs(sel.a - it.ar) > Math.max(25, 0.25 * it.ar)) sel = null;
      /* ١٢٢٨: النص التحتي حسب الحقيقة — فيه مضلع: كلام الكاد زي ما هو؛ مفيش مضلع: نقول إن الحدود مش متاحة والنقطة موقع مسجل */
      var _sn = document.getElementById('mSatN'); if (_sn) _sn.textContent = sel ? ('الخريطة تتحرك وتكبّر بالإصبع: الشكل = حدود القطعة، وموضعه على الصورة تقريبي (عدة أمتار)، راجع ' + _ub + ' على الطبيعة.') : ('الخريطة تتحرك وتكبّر بالإصبع: النقطة بتوضّح موقع القطعة المسجل، راجع ' + _ub + ' على الطبيعة.');
      var cl = [it.lon, it.lat]; if (sel) { cl = [0, 0]; sel.p.forEach(function (q) { cl[0] += q[0]; cl[1] += q[1]; }); cl[0] /= sel.p.length; cl[1] /= sel.p.length; }
      var sz = 30; if (sel) { var b = [1e9, 1e9, -1e9, -1e9]; sel.p.forEach(function (q) { b = [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[0]), Math.max(b[3], q[1])]; }); sz = Math.max((b[2] - b[0]) * K * c0, (b[3] - b[1]) * K); }
      var zEnd = Math.max(15, Math.min(19.6, Math.log(156543.03 * c0 * 0.4 * Math.min(W, H) / Math.max(sz, 12)) / Math.LN2)), zStart = Math.max(14, zEnd - 3), t0 = 0, DUR = 1800, LIFE = 30000, P = sel ? sel.p : [], ST = { lon: cl[0], lat: cl[1], z: zStart, user: false };
      function draw(ts, fromRaf) { if (!cv || !ctx || !document.body.contains(cv)) { var _c9 = document.getElementById('mC'); if (_c9) { cv = _c9; ctx = _c9.getContext('2d'); } } if (!cv || !ctx || !document.body.contains(cv)) return;
        if (fromRaf) cv.__raf = 0; if (tok !== window.__premSatTok || !document.body.contains(cv)) return; if (ts == null) ts = performance.now();
        var e = t0 ? ts - t0 : 0, k = Math.min(1, e / DUR), ez = 1 - Math.pow(1 - k, 3), z; if (ST.user) z = ST.z; else { z = zStart + (zEnd - zStart) * ez; ST.z = z; }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = '#0e1b2e'; ctx.fillRect(0, 0, W, H);
        var zt = Math.max(1, Math.min(18, Math.round(z))), f = Math.pow(2, z - zt), cx = mx(ST.lon, zt), cy = my(ST.lat, zt), x0 = Math.floor((cx - W / 2 / f) / 256), x1 = Math.floor((cx + W / 2 / f) / 256), y0 = Math.floor((cy - H / 2 / f) / 256), y1 = Math.floor((cy + H / 2 / f) / 256), x, y;
        for (x = x0; x <= x1; x++) for (y = y0; y <= y1; y++) { var im = satTile(zt, x, y, function () { if (tok === window.__premSatTok) draw(); }); if (im) ctx.drawImage(im, W / 2 + (x * 256 - cx) * f, H / 2 + (y * 256 - cy) * f, 256 * f + 0.5, 256 * f + 0.5); }
        function sx(lon) { return W / 2 + (mx(lon, z) - mx(ST.lon, z)); } function sy(lat) { return H / 2 + (my(lat, z) - my(ST.lat, z)); }
        ctx.lineJoin = 'round'; ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,.6)';
        polys.forEach(function (o) { if (o === sel) return; ctx.beginPath(); o.p.forEach(function (q, i) { if (i) ctx.lineTo(sx(q[0]), sy(q[1])); else ctx.moveTo(sx(q[0]), sy(q[1])); }); ctx.closePath(); ctx.stroke(); });
        if (sel) {
          var pts = P.map(function (q) { return [sx(q[0]), sy(q[1])]; }); var pulse = 0.5 + 0.5 * Math.sin(e / 380);
          ctx.save(); ctx.beginPath(); pts.forEach(function (q, i) { if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath();
          var fa = e < DUR ? 0 : Math.min(1, (e - DUR) / 500); ctx.shadowColor = '#f5c542'; ctx.shadowBlur = fa * (8 + 16 * pulse); ctx.fillStyle = 'rgba(245,197,66,' + (fa * (0.34 + 0.18 * pulse)).toFixed(3) + ')'; ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 2.6; ctx.stroke(); ctx.restore();
          var bx = 1e9, by = 1e9, bX = -1e9; pts.forEach(function (q) { bx = Math.min(bx, q[0]); by = Math.min(by, q[1]); bX = Math.max(bX, q[0]); }); var lb = (pmBldg(it.area, pmLandClass(it.area)) ? 'عمارة ' : 'قطعة ') + it.num; ctx.font = '900 14px Cairo, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 4; ctx.strokeStyle = '#0b1626'; ctx.fillStyle = '#fff'; var lx = Math.max(40, Math.min(W - 40, (bx + bX) / 2)), ly = Math.max(14, by - 14); ctx.strokeText(lb, lx, ly); ctx.fillText(lb, lx, ly);
        } else { var px = sx(cl[0]), py = sy(cl[1]); ctx.beginPath(); ctx.arc(px, py, 10, 0, 7); ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3; ctx.stroke(); ctx.font = '800 12px Cairo, sans-serif'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(('حدود ' + (pmBldg(it.area, pmLandClass(it.area)) ? 'العمارة' : 'القطعة') + ' غير متاحة'), W / 2, H - 14); }
        if (e < LIFE && !cv.__raf && window.requestAnimationFrame) cv.__raf = requestAnimationFrame(function (t) { draw(t, 1); });
      }
      var dr = null, ptrs = {}, pin = 0;
      function setZ(z) { ST.user = true; ST.z = Math.max(14, Math.min(20.5, z)); draw(); }
      function panBy(dx, dy) { ST.user = true; var n = Math.pow(2, ST.z) * 256; ST.lon -= dx / n * 360; var cyp = my(ST.lat, ST.z) - dy; ST.lat = 180 / Math.PI * Math.atan(Math.sinh(Math.PI * (1 - 2 * cyp / n))); draw(); }
      cv.style.touchAction = 'none';
      cv.onpointerdown = function (e) { try { cv.setPointerCapture(e.pointerId); } catch (x) { } ptrs[e.pointerId] = [e.clientX, e.clientY]; var ks = Object.keys(ptrs); if (ks.length === 2) pin = Math.hypot(ptrs[ks[0]][0] - ptrs[ks[1]][0], ptrs[ks[0]][1] - ptrs[ks[1]][1]); dr = [e.clientX, e.clientY]; ST.user = true; };
      cv.onpointermove = function (e) { if (!ptrs[e.pointerId]) return; ptrs[e.pointerId] = [e.clientX, e.clientY]; var ks = Object.keys(ptrs); if (ks.length === 2 && pin) { var d = Math.hypot(ptrs[ks[0]][0] - ptrs[ks[1]][0], ptrs[ks[0]][1] - ptrs[ks[1]][1]); setZ(ST.z + Math.log(d / pin) / Math.LN2); pin = d; } else if (ks.length === 1 && dr) { panBy(e.clientX - dr[0], e.clientY - dr[1]); dr = [e.clientX, e.clientY]; } };
      cv.onpointerup = cv.onpointercancel = function (e) { delete ptrs[e.pointerId]; pin = 0; var ks2 = Object.keys(ptrs); dr = ks2.length ? ptrs[ks2[0]].slice() : null; };
      cv.onwheel = function (e) { e.preventDefault(); setZ(ST.z + (e.deltaY < 0 ? 0.5 : -0.5)); };
      var bz = box.querySelector('#mSatZ'), bo = box.querySelector('#mSatO'), bc = box.querySelector('#mSatR'); if (bz) bz.onclick = function () { setZ(ST.z + 0.75); }; if (bo) bo.onclick = function () { setZ(ST.z - 0.75); }; if (bc) bc.onclick = function () { ST.user = true; ST.lon = cl[0]; ST.lat = cl[1]; ST.z = zEnd; draw(); };
      requestAnimationFrame(function (ts) { t0 = ts; draw(ts, 1); });
    }).catch(function () { var n = document.getElementById('mSatN'); if (n) n.textContent = 'تعذر تحميل الصورة الجوية'; });
  };

  window.premGesture = function (cv, api) {
    var P = {}, lastC = null, lastD = 0, moved = false, t0 = 0, startP = null;
    cv.style.touchAction = 'none'; cv.style.userSelect = 'none'; cv.style.webkitUserSelect = 'none';
    ['touchstart', 'touchmove'].forEach(function (n) { cv.addEventListener(n, function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false }); });
    function rel(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function ref() { var k = Object.keys(P); if (!k.length) { lastC = null; lastD = 0; return; } var cx = 0, cy = 0; k.forEach(function (i) { cx += P[i][0]; cy += P[i][1]; }); lastC = [cx / k.length, cy / k.length]; lastD = k.length > 1 ? Math.hypot(P[k[0]][0] - P[k[1]][0], P[k[0]][1] - P[k[1]][1]) : 0; }
    cv.addEventListener('pointerdown', function (e) { try { cv.setPointerCapture(e.pointerId); } catch (x) { } P[e.pointerId] = rel(e); if (Object.keys(P).length === 1) { moved = false; t0 = Date.now(); startP = P[e.pointerId].slice(); } else moved = true; ref(); });
    cv.addEventListener('pointermove', function (e) {
      if (!P[e.pointerId]) return; P[e.pointerId] = rel(e); var k = Object.keys(P), cx = 0, cy = 0; k.forEach(function (i) { cx += P[i][0]; cy += P[i][1]; }); cx /= k.length; cy /= k.length;
      if (k.length === 1 && !moved && Math.hypot(cx - startP[0], cy - startP[1]) < 8) return; moved = true;
      var d = k.length > 1 ? Math.hypot(P[k[0]][0] - P[k[1]][0], P[k[0]][1] - P[k[1]][1]) : 0;
      if (lastC) { var dx = cx - lastC[0], dy = cy - lastC[1]; if (k.length > 1 && lastD > 8 && d > 8) { api.zoomAt(d / lastD, cx, cy); } if (dx || dy) api.pan(dx, dy); }
      lastC = [cx, cy]; lastD = d;
    });
    function up(e, cancel) { if (!P[e.pointerId]) return; var wasOne = Object.keys(P).length === 1, p = P[e.pointerId]; delete P[e.pointerId]; if (wasOne && !moved && !cancel && Date.now() - t0 < 600 && api.tap) api.tap(p[0], p[1]); ref(); }
    cv.addEventListener('pointerup', function (e) { up(e, false); });
    cv.addEventListener('pointercancel', function (e) { up(e, true); });
    cv.addEventListener('lostpointercapture', function (e) { if (P[e.pointerId]) up(e, true); });
  };
  window.premCover = function () {
    var wrap = document.getElementById('mWrap'), A = window.__premAreasAll || []; if (!wrap || !A.length) return; var old = document.getElementById('mCov'); if (old) { old.remove(); return; }
    var box = document.createElement('div'); box.id = 'mCov'; box.style.cssText = 'position:absolute;inset:0;z-index:8;background:#0e1b2e'; var cv = document.createElement('canvas'); cv.style.cssText = 'width:100%;height:100%;display:block;touch-action:none'; box.appendChild(cv); wrap.appendChild(box);
    var ctl = document.createElement('div'); ctl.style.cssText = 'position:absolute;left:8px;top:8px;display:flex;flex-direction:column;gap:6px;z-index:2;pointer-events:none'; ctl.innerHTML = '<button type="button" id="cvX" style="' + B2 + '"></button><button type="button" id="cvP" style="' + B2 + '">+</button><button type="button" id="cvM" style="' + B2 + '">-</button><button type="button" id="cvF" style="' + B2 + '">⤢</button><button type="button" id="cvT" style="' + B2 + '">▱</button>'; Array.prototype.forEach.call(ctl.querySelectorAll('button'), function (bt) { bt.style.pointerEvents = 'auto'; }); box.appendChild(ctl);
    var lg = document.createElement('div'); lg.style.cssText = 'position:absolute;right:8px;bottom:8px;background:#0e1b2ecc;border:1px solid #c9a24a66;border-radius:10px;padding:6px 10px;font-size:12px;color:#fff;line-height:1.7;z-index:2;text-align:right;pointer-events:none'; box.appendChild(lg);
    var dpr = Math.min(window.devicePixelRatio || 1, 2), W = 0, H = 0, ctx = cv.getContext('2d'), tiles = {}, st = { lat: 26.39, lon: 31.66, z: 13 };
    function mx(lon, z) { return (lon + 180) / 360 * Math.pow(2, z) * 256; } function my(lat, z) { var r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * Math.pow(2, z) * 256; }
    function size() { if (!cv) { cv = document.getElementById('mC'); if (!cv) return; } W = cv.clientWidth; H = cv.clientHeight; var w2 = Math.round(W * dpr), h2 = Math.round(H * dpr); if (cv.width !== w2 || cv.height !== h2) { cv.width = w2; cv.height = h2; } }
    var Z = []; A.forEach(function (a) { var P = a.p.filter(function (q) { return q[4]; }).map(function (q) { return [q[2], q[1]]; }); if (P.length < 3) return; var H2 = hull(P), cx = 0, cy = 0; P.forEach(function (q) { cx += q[0]; cy += q[1]; }); Z.push({ n: a.name, P: P, H: H2, c: [cx / P.length, cy / P.length] }); });
    var ZC = ['#f59e0b', '#38bdf8', '#34d399', '#f472b6', '#a78bfa', '#fb7185', '#facc15', '#22d3ee', '#fb923c', '#a3e635']; if (window.__premZO && window.__premZO.length) { Z = window.__premZO.map(function (o, i) { var cx = 0, cy = 0; o.P.forEach(function (q) { cx += q[0]; cy += q[1]; }); return { n: o.n, P: o.P, H: o.P, c: [cx / o.P.length, cy / o.P.length], col: i, u: o.u, a: o.a, s: o.s }; }); var cmap = {}, cn = 0; Z.forEach(function (z) { if (cmap[z.n] == null) cmap[z.n] = cn++; z.col = cmap[z.n]; }); }
    function hull(P) { var p = P.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }), cr = function (o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }, lo = [], up = [], i; for (i = 0; i < p.length; i++) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p[i]) <= 0) lo.pop(); lo.push(p[i]); } for (i = p.length - 1; i >= 0; i--) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p[i]) <= 0) up.pop(); up.push(p[i]); } up.pop(); lo.pop(); return lo.concat(up); }
    var have = {}; A.forEach(function (a) { have[a.name] = 1; }); var D = COVDIM.filter(function (d) { return !have['مجاورة ' + d[0]]; });
    function fit() { size(); var b = [1e9, 1e9, -1e9, -1e9]; Z.forEach(function (z) { z.P.forEach(function (q) { b = [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[0]), Math.max(b[3], q[1])]; }); }); D.forEach(function (d) { b = [Math.min(b[0], d[2]), Math.min(b[1], d[1]), Math.max(b[2], d[2]), Math.max(b[3], d[1])]; }); st.lat = (b[1] + b[3]) / 2; st.lon = (b[0] + b[2]) / 2; var z = 20; while (z > 8 && (mx(b[2], z) - mx(b[0], z) > W * 0.92 || my(b[1], z) - my(b[3], z) > H * 0.92)) z -= 0.25; st.z = z; draw(); }
    function tile(z, x, y) { var k = z + '/' + x + '/' + y; if (tiles[k]) return tiles[k].ok ? tiles[k].i : null; var im = new Image(); im.crossOrigin = 'anonymous'; tiles[k] = { i: im, ok: false }; im.onload = function () { tiles[k].ok = true; if (document.getElementById('mCov')) draw(); }; im.src = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/' + z + '/' + y + '/' + x; return null; }
    function draw() { if (!cv || !ctx || !document.body.contains(cv)) { var _c9 = document.getElementById('mC'); if (_c9) { cv = _c9; ctx = _c9.getContext('2d'); } } if (!cv || !ctx || !document.body.contains(cv)) return;
      size(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = '#0e1b2e'; ctx.fillRect(0, 0, W, H);
      var zt = Math.max(1, Math.min(18, Math.round(st.z))), f = Math.pow(2, st.z - zt), cx = mx(st.lon, zt), cy = my(st.lat, zt), x0 = Math.floor((cx - W / 2 / f) / 256), x1 = Math.floor((cx + W / 2 / f) / 256), y0 = Math.floor((cy - H / 2 / f) / 256), y1 = Math.floor((cy + H / 2 / f) / 256), x, y;
      for (x = x0; x <= x1; x++) for (y = y0; y <= y1; y++) { var im = tile(zt, x, y); if (im) ctx.drawImage(im, W / 2 + (x * 256 - cx) * f, H / 2 + (y * 256 - cy) * f, 256 * f + 0.5, 256 * f + 0.5); }
      ctx.fillStyle = 'rgba(8,14,26,.42)'; ctx.fillRect(0, 0, W, H);
      function sx(lon) { return W / 2 + (mx(lon, st.z) - mx(st.lon, st.z)); } function sy(lat) { return H / 2 + (my(lat, st.z) - my(st.lat, st.z)); }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      Z.forEach(function (z) { ctx.beginPath(); z.H.forEach(function (q, i) { if (i) ctx.lineTo(sx(q[0]), sy(q[1])); else ctx.moveTo(sx(q[0]), sy(q[1])); }); ctx.closePath(); var zc = z.col != null ? ZC[z.col % ZC.length] : null; if (/^حديقة/.test(z.n)) zc = '#22c55e'; else if (/^شريط المطار التجاري/.test(z.n)) zc = '#fb923c'; else if (/^شريط المطار/.test(z.n)) zc = '#a78bfa'; ctx.save(); ctx.globalAlpha = zc ? 0.34 : 1; ctx.fillStyle = z.u ? 'rgba(255,122,26,.30)' : (zc || 'rgba(230,195,106,.30)'); ctx.fill(); ctx.restore(); ctx.strokeStyle = z.u ? '#ff7a1a' : (zc || '#f3d77a'); ctx.lineWidth = z.u ? 2.6 : 2.2; if (z.u) ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]); });
      var bx2 = []; Z.slice().sort(function (p, q) { return q.P.length - p.P.length; }).forEach(function (z) { var tx = z.n.replace('مجاورة ', 'مج '); if (/^مجاورة \d+$/.test(z.n)) tx += ' '; if (z.u) tx = '؟ ' + tx; ctx.font = '800 12px Cairo, sans-serif'; var tw = ctx.measureText(tx).width + 4, X0 = sx(z.c[0]) - tw / 2, Y0 = sy(z.c[1]) - 8, hit = bx2.some(function (o) { return X0 < o[2] && X0 + tw > o[0] && Y0 < o[3] && Y0 + 16 > o[1]; }); if (hit) return; bx2.push([X0, Y0, X0 + tw, Y0 + 16]); ctx.lineWidth = 4; ctx.strokeStyle = '#0b1626'; ctx.strokeText(tx, sx(z.c[0]), sy(z.c[1])); ctx.fillStyle = '#fff3c4'; ctx.fillText(tx, sx(z.c[0]), sy(z.c[1])); });
      ctx.beginPath(); COVWS.forEach(function (q, i) { if (i) ctx.lineTo(sx(q[0]), sy(q[1])); else ctx.moveTo(sx(q[0]), sy(q[1])); }); ctx.closePath(); ctx.fillStyle = 'rgba(56,189,248,.28)'; ctx.fill(); ctx.setLineDash([7, 4]); ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.setLineDash([]); ctx.font = '800 12px Cairo, sans-serif'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#0e1b2e'; ctx.lineWidth = 3; ctx.strokeText('سوق الجملة', sx(31.6816), sy(26.4245)); ctx.fillText('سوق الجملة', sx(31.6816), sy(26.4245));
      ctx.beginPath(); COVGC.forEach(function (q, i) { if (i) ctx.lineTo(sx(q[0]), sy(q[1])); else ctx.moveTo(sx(q[0]), sy(q[1])); }); ctx.closePath(); ctx.fillStyle = 'rgba(226,232,240,.22)'; ctx.fill(); ctx.setLineDash([7, 4]); ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.setLineDash([]);
      if (COVH3.length) { ctx.beginPath(); COVH3.forEach(function (q, i) { if (i) ctx.lineTo(sx(q[0]), sy(q[1])); else ctx.moveTo(sx(q[0]), sy(q[1])); }); ctx.closePath(); ctx.fillStyle = 'rgba(226,232,240,.22)'; ctx.fill(); ctx.setLineDash([7, 4]); ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.setLineDash([]); }
      ctx.beginPath(); COVGC2.forEach(function (q, i) { if (i) ctx.lineTo(sx(q[0]), sy(q[1])); else ctx.moveTo(sx(q[0]), sy(q[1])); }); ctx.closePath(); ctx.fillStyle = 'rgba(226,232,240,.22)'; ctx.fill(); ctx.setLineDash([7, 4]); ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); COVRJ1.forEach(function (q, i) { if (i) ctx.lineTo(sx(q[0]), sy(q[1])); else ctx.moveTo(sx(q[0]), sy(q[1])); }); ctx.closePath(); ctx.fillStyle = 'rgba(226,232,240,.22)'; ctx.fill(); ctx.setLineDash([7, 4]); ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); COVGC3.forEach(function (q, i) { if (i) ctx.lineTo(sx(q[0]), sy(q[1])); else ctx.moveTo(sx(q[0]), sy(q[1])); }); ctx.closePath(); ctx.fillStyle = 'rgba(226,232,240,.22)'; ctx.fill(); ctx.setLineDash([7, 4]); ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.setLineDash([]);
      PLOTPOLY.forEach(function (pp) { if (pp.P.length < 3) return; var ph = (Date.now() % 2400) / 2400, gl = 0.5 + 0.5 * Math.sin(ph * 6.2832); ctx.save(); ctx.beginPath(); pp.P.forEach(function (q, i) { if (i) ctx.lineTo(sx(q[0]), sy(q[1])); else ctx.moveTo(sx(q[0]), sy(q[1])); }); ctx.closePath(); ctx.shadowColor = pp.c; ctx.shadowBlur = 8 + 14 * gl; ctx.fillStyle = 'rgba(34,211,238,' + (0.28 + 0.2 * gl).toFixed(2) + ')'; ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = pp.c; ctx.lineWidth = 2.5; ctx.stroke(); pp.P.forEach(function (q) { ctx.beginPath(); ctx.arc(sx(q[0]), sy(q[1]), 3.5, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); }); var cx0 = 0, cy0 = 0; pp.P.forEach(function (q) { cx0 += sx(q[0]); cy0 += sy(q[1]); }); cx0 /= pp.P.length; cy0 /= pp.P.length; ctx.font = '800 12px Cairo, sans-serif'; ctx.lineWidth = 4; ctx.strokeStyle = '#0b1626'; ctx.fillStyle = '#fff'; ctx.strokeText(pp.n, cx0, cy0 - 26); ctx.fillText(pp.n, cx0, cy0 - 26); ctx.restore(); });
      D.forEach(function (d) { var px = sx(d[2]), py = sy(d[1]); ctx.beginPath(); ctx.arc(px, py, 13, 0, 7); ctx.fillStyle = 'rgba(127,29,29,.78)'; ctx.fill(); ctx.setLineDash([3, 3]); ctx.strokeStyle = '#fca5a5'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.setLineDash([]); ctx.font = '800 11px Cairo, sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText(d[0], px, py); });
      var NH = Z.filter(function (z) { return /^مجاورة \d+$/.test(z.n); }).length; lg.innerHTML = '<div style="font-weight:900">المجاورات: ' + NH + ' مرسومة / ' + D.length + ' لسه ناقصة</div><div><span style="color:#f3d77a">■</span> ' + Z.filter(function (z) { return !z.u; }).length + ' منطقة (الشكل والمساحة من الكاد)</div><div><span style="color:#ff7a1a">▨</span> برتقالي: ' + Z.filter(function (z) { return z.u; }).length + ' منطقة (حي تقريبي أو اسم مكرر أو رقم ناقص)</div><div><span style="color:#fca5a5">●</span> أحمر: مجاورة لسه ناقصة</div><div><span style="color:#38bdf8">▭</span> سوق الجملة: تقريبي من نقطتين</div>';
    }
    function wx2lon(x, z) { return x / (Math.pow(2, z) * 256) * 360 - 180; } function wy2lat(y, z) { return 180 / Math.PI * Math.atan(Math.sinh(Math.PI * (1 - 2 * y / (Math.pow(2, z) * 256)))); }
    var cvI = document.createElement('div'); cvI.style.cssText = 'position:absolute;left:8px;right:8px;bottom:8px;background:#0e1b2eee;border:1px solid #c9a24a99;border-radius:12px;padding:8px 12px;font-size:13px;color:#fff;z-index:3;text-align:right;display:none'; box.appendChild(cvI);
    function showInfo(h) { cvI.innerHTML = h; cvI.style.display = h ? 'block' : 'none'; lg.style.display = h ? 'none' : 'block'; }
    function covTap(x, y) {
      size(); var z = st.z, wx = mx(st.lon, z) + (x - W / 2), wy = my(st.lat, z) + (y - H / 2), lo = wx2lon(wx, z), la = wy2lat(wy, z), hit = null;
      Z.forEach(function (zz) { var ins = false, Q = zz.P; for (var i = 0, j = Q.length - 1; i < Q.length; j = i++) { if ((Q[i][1] > la) !== (Q[j][1] > la) && lo < (Q[j][0] - Q[i][0]) * (la - Q[i][1]) / (Q[j][1] - Q[i][1]) + Q[i][0]) ins = !ins; } if (ins && (!hit || (zz.a || 1e12) < (hit.a || 1e12))) hit = zz; });
      if (!hit) { var dd = null, bd = 18; D.forEach(function (d) { var q = Math.hypot(sx2(d[2]) - x, sy2(d[1]) - y); if (q < bd) { bd = q; dd = d; } }); if (dd) { showInfo('<b>مجاورة ' + esc(String(dd[0])) + '</b><div style="font-size:12px;color:#fca5a5">لسه ناقصة (مكانها تقريبي من الرسم)</div>'); return; } showInfo(''); return; }
      showInfo('<div style="font-weight:900;color:#e6c36a">' + esc(hit.n) + '</div>' + (hit.s ? '<div style="font-size:12px;color:#cbd5e1">' + esc(hit.s) + '</div>' : '') + '');
    }
    function sx2(lon) { return W / 2 + (mx(lon, st.z) - mx(st.lon, st.z)); } function sy2(lat) { return H / 2 + (my(lat, st.z) - my(st.lat, st.z)); }
    function covPan(dx, dy) { var n = Math.pow(2, st.z) * 256; st.lon -= dx / n * 360; var cyp = my(st.lat, st.z) - dy; st.lat = wy2lat(cyp, st.z); draw(); }
    function covZoomAt(f, x, y) { size(); var z = st.z, wx = mx(st.lon, z) + (x - W / 2), wy = my(st.lat, z) + (y - H / 2), lo = wx2lon(wx, z), la = wy2lat(wy, z), z2 = Math.max(8, Math.min(19.5, z + Math.log(f) / Math.LN2)); st.z = z2; st.lon = wx2lon(mx(lo, z2) - (x - W / 2), z2); st.lat = wy2lat(my(la, z2) - (y - H / 2), z2); draw(); }
    window.premGesture(cv, { pan: covPan, zoomAt: covZoomAt, tap: covTap });
    cv.onwheel = function (e) { e.preventDefault(); var r = cv.getBoundingClientRect(); covZoomAt(e.deltaY < 0 ? 1.4 : 1 / 1.4, e.clientX - r.left, e.clientY - r.top); };
    box.querySelector('#cvX').onclick = function () { box.remove(); }; box.querySelector('#cvP').onclick = function () { st.z = Math.min(19, st.z + 0.75); draw(); }; box.querySelector('#cvM').onclick = function () { st.z = Math.max(8, st.z - 0.75); draw(); }; box.querySelector('#cvF').onclick = fit; box.querySelector('#cvT').onclick = function () { var P = PLOTPOLY[0].P, la = 0, lo = 0; P.forEach(function (q) { lo += q[0]; la += q[1]; }); st.lat = la / P.length; st.lon = lo / P.length; st.z = 18.4; draw(); }; var tk = setInterval(function () { if (!document.getElementById('mCov')) { clearInterval(tk); return; } if (PLOTPOLY.some(function (p) { return p.P.length > 2; })) draw(); }, 100);
    window.__covSt = st; window.__covDraw = draw; fit(); setTimeout(fit, 200);
  };

  function premCallout(ctx, W, H, it, sel, X, Y, sc, inside, MAPM, st, al, kk) {
    var u = Math.max(0.8, Math.min(1.3, W / 640)), FF = "'Cairo', sans-serif";
    var L = [{ t: (pmBldg(it.area, pmLandClass(it.area)) ? 'عمارة رقم ' : 'قطعة رقم ') + it.num, f: 26, c: '#e6c36a', w: 900 }, { t: it.area, f: 17, c: '#ffffff', w: 700 }];
    if (it.ar) L.push({ t: 'المساحة: ' + Number(it.ar).toLocaleString('ar-EG', { maximumFractionDigits: 1 }) + ' م²', f: 19, c: '#f3d77a', w: 800 });
    var pad = 12 * u, bw = 0, bh = pad, i;
    L.forEach(function (l) { ctx.font = l.w + ' ' + (l.f * u) + 'px ' + FF; l.W = ctx.measureText(l.t).width; bw = Math.max(bw, l.W); l.y = bh + l.f * u * 0.62; bh += l.f * u * 1.35; });
    bw += pad * 2; bh += pad * 0.4;
    var bb = [1e12, 1e12, -1e12, -1e12]; sel.p.forEach(function (q) { var x = X(q[0]), y = Y(q[1]); bb = [Math.min(bb[0], x), Math.min(bb[1], y), Math.max(bb[2], x), Math.max(bb[3], y)]; });
    var m = 14 * u, top = 58 * u, xs = [m, (W - bw) / 2, W - bw - m], ys = [top, (H - bh) / 2, H - bh - m], cand = [];
    for (var a = 0; a < 3; a++) for (var b = 0; b < 3; b++) { if (a === 1 && b === 1) continue; cand.push([xs[a], ys[b]]); }
    var bgc = MAPM ? [233, 236, 239] : [241, 237, 228], best = null, bs = 1e18, pcx = (bb[0] + bb[2]) / 2, pcy = (bb[1] + bb[3]) / 2;
    if (st.best) best = st.best; else cand.forEach(function (c) {
      var x = Math.round(c[0]), y = Math.round(c[1]); if (x < 0 || y < 0 || x + bw > W || y + bh > H) return;
      if (x < bb[2] + 10 && x + bw > bb[0] - 10 && y < bb[3] + 10 && y + bh > bb[1] - 10) return;
      var d = ctx.getImageData(x, y, Math.ceil(bw), Math.ceil(bh)).data, n = 0, k;
      for (k = 0; k < d.length; k += 16) { if (Math.abs(d[k] - bgc[0]) + Math.abs(d[k + 1] - bgc[1]) + Math.abs(d[k + 2] - bgc[2]) > 30) n++; }
      var sc2 = n / (d.length / 16) * 1000 + Math.hypot(x + bw / 2 - pcx, y + bh / 2 - pcy) * 0.05;
      if (sc2 < bs) { bs = sc2; best = [x, y]; }
    });
    if (!best) best = [xs[2], ys[2]]; st.best = best; ctx.globalAlpha = al;
    var bx = best[0], by = best[1], ex = bx + bw / 2, ey = by + bh / 2, ax = pcx, ay = pcy, dx = ax - ex, dy = ay - ey, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
    var sx = ex, sy = ey, t0 = 0; while (t0 < len && sx > bx - 2 && sx < bx + bw + 2 && sy > by - 2 && sy < by + bh + 2) { t0 += 2; sx = ex + ux * t0; sy = ey + uy * t0; }
    var tx = ax, ty = ay, wx0 = 0; for (var t1 = len; t1 > 0; t1 -= 2) { var px = ex + ux * t1, py = ey + uy * t1; var wx = (px - W / 2) / sc, wy = (H / 2 - py) / sc; tx = px; ty = py; if (!inside(wx + (it.x || 0), wy + (it.y || 0), sel.p)) break; }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0e1b2e'; ctx.lineWidth = 6 * u; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(tx, ty); ctx.stroke();
    var hl = 20 * u, px1 = -uy, py1 = ux, h1 = [tx - ux * hl + px1 * hl * 0.5, ty - uy * hl + py1 * hl * 0.5], h2 = [tx - ux * hl - px1 * hl * 0.5, ty - uy * hl - py1 * hl * 0.5];
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(h1[0], h1[1]); ctx.lineTo(h2[0], h2[1]); ctx.closePath(); ctx.fillStyle = '#c9a24a'; ctx.strokeStyle = '#0e1b2e'; ctx.lineWidth = 2 * u; ctx.stroke(); ctx.fill();
    ctx.save(); ctx.translate(bx + bw / 2, by + bh / 2); ctx.scale(kk, kk); ctx.translate(-(bx + bw / 2), -(by + bh / 2));
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 12 * u; ctx.shadowOffsetY = 3 * u;
    var g = ctx.createLinearGradient(bx, by, bx, by + bh); g.addColorStop(0, '#1d3354'); g.addColorStop(1, '#0e1b2e'); ctx.fillStyle = g;
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 12 * u); else ctx.rect(bx, by, bw, bh); ctx.fill(); ctx.restore();
    ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 1.5 * u; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 12 * u); else ctx.rect(bx, by, bw, bh); ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    L.forEach(function (l) { ctx.font = l.w + ' ' + (l.f * u) + 'px ' + FF; ctx.fillStyle = l.c; ctx.fillText(l.t, bx + bw / 2, by + l.y); }); ctx.restore(); ctx.globalAlpha = 1;
  }

  function premCard(it, still) {
    var wrap = document.getElementById('mWrap'); if (!wrap || !wrap.parentNode) return;
    if (!document.getElementById('pcCss')) { var st = document.createElement('style'); st.id = 'pcCss'; st.textContent =
      '@keyframes pcIn{0%{opacity:0;transform:translateY(-16px) scale(.94)}60%{opacity:1;transform:translateY(2px) scale(1.02)}100%{opacity:1;transform:none}}' +
      '@keyframes pcPop{0%{transform:scale(.2) rotate(-12deg);opacity:0}55%{transform:scale(1.3) rotate(3deg);opacity:1}100%{transform:scale(1) rotate(0)}}' +
      '@keyframes pcSlide{from{opacity:0;transform:translateX(18px);letter-spacing:4px}to{opacity:1;transform:none;letter-spacing:0}}' +
      '@keyframes pcShine{from{transform:translateX(-160%) skewX(-20deg)}to{transform:translateX(320%) skewX(-20deg)}}' +
      '@keyframes pcGlow{0%,100%{box-shadow:0 0 10px 0 #c9a24a44}50%{box-shadow:0 0 26px 4px #e6c36a99}}' +
      '#mCard{position:relative;overflow:hidden;align-items:center;gap:12px;padding:10px 14px;margin:0 0 8px 0;border-radius:14px;background:linear-gradient(135deg,#1d3354,#0e1b2e);border:1px solid #c9a24a;color:#fff;animation:pcIn 1.1s cubic-bezier(.2,.8,.2,1) both,pcGlow 2.4s .9s 2}' +
      '#pcAr{display:inline-block;animation:pcArIn .9s cubic-bezier(.2,.8,.2,1) both}@keyframes pcArIn{0%{transform:scale(1.35);text-shadow:0 0 18px #e6c36acc}100%{transform:scale(1);text-shadow:0 0 0 #e6c36a00}}' +
      '#mCard::after{content:"";position:absolute;top:0;bottom:0;width:35%;background:linear-gradient(90deg,transparent,#e6c36a44,transparent);animation:pcShine 1.8s .7s 2 both;pointer-events:none}' +
      '#mCard .pcN{font-size:34px;font-weight:900;color:#e6c36a;line-height:1;min-width:56px;text-align:center;animation:pcPop 1.1s .25s both}' +
      '#mCard .pcT{flex:1;min-width:0}#mCard .pcA{font-size:12px;color:#cbd5e1;animation:pcSlide .9s .5s both}#mCard .pcR{font-size:20px;font-weight:900;margin-top:2px;animation:pcSlide .9s .75s both}' +
      '@media (prefers-reduced-motion:reduce){#mCard,#mCard *{animation:none!important}#mCard::after{display:none}}';
      document.head.appendChild(st); }
    var c = document.getElementById('mCard'); if (c) c.remove();
    c = document.createElement('div'); c.id = 'mCard'; c.style.display = 'flex';
    var ar = it.ar ? Number(it.ar) : 0, fmt = function (n) { return n.toLocaleString('ar-EG', { maximumFractionDigits: 1 }); };
    c.innerHTML = '<div class="pcN">' + esc(it.num) + '</div><div class="pcT"><div class="pcA">' + esc(String(it.area).replace(/^ابني بيتك مرحلة أولى - /, 'ابني بيتك المرحلة الأولى ')) + '</div><div class="pcR">' + (ar ? 'المساحة: <span id="pcAr">' + fmt(ar) + '</span> م²' : (pmBldg(it.area, pmLandClass(it.area)) ? '' : '')) + '</div></div>';
    wrap.parentNode.insertBefore(c, wrap);
    if (ar) { var e2 = c.querySelector('#pcAr'); if (e2) e2.textContent = fmt(ar); var e3 = document.getElementById('mAreaInf'); if (e3) e3.textContent = fmt(ar); }
  }
  function plotDraw(it, cv) {
    if (!cv) return; var MAPM = window.__premMode === 'map'; var OV = cv.getAttribute('data-ov') === '1', R = MAPM ? (OV ? Math.min(420, Math.max(150, 110 * cv.width / cv.height)) : 150) : (OV ? Math.min(200, Math.max(62, 45 * cv.width / cv.height)) : 62), cx = it.x, cy = it.y;
    var mp = CMM ? Promise.resolve(CMM) : cmJSON('citymap/meta.json').then(function (m) { CMM = m; return m; });
    mp.then(function (meta) {
      var keys = [], C = meta.cell;
      for (var i = Math.floor((cx - R) / C); i <= Math.floor((cx + R) / C); i++) for (var j = Math.floor((cy - R * 0.75) / C); j <= Math.floor((cy + R * 0.75) / C); j++) { var k = i + '_' + j; if (meta.cells.indexOf(k) !== -1) keys.push(k); }
      return Promise.all(keys.map(cmChunk)).then(function (cs) {
        var W = cv.width, H = cv.height, sc = W / (2 * R), ctx = cv.getContext('2d'), HR = H / sc / 2;
        function X(x) { return (x - cx) * sc + W / 2; } function Y(y) { return H / 2 - (y - cy) * sc; }
        ctx.fillStyle = MAPM ? '#e9ecef' : '#f1ede4'; ctx.fillRect(0, 0, W, H);
        var feats = [], texts = [];
        cs.forEach(function (d) {
          (d.f || []).forEach(function (r) { var x = 0, y = 0, p = [], i; for (i = 1; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; p.push([x / 10, y / 10]); } var b = [1e12, 1e12, -1e12, -1e12]; p.forEach(function (q) { b[0] = Math.min(b[0], q[0]); b[1] = Math.min(b[1], q[1]); b[2] = Math.max(b[2], q[0]); b[3] = Math.max(b[3], q[1]); }); if (b[2] < cx - R || b[0] > cx + R || b[3] < cy - HR || b[1] > cy + HR) return; feats.push({ p: p, b: b }); });
          (d.t || []).forEach(function (r) { var x = r[1] / 10, y = r[2] / 10; if (Math.abs(x - cx) < R && Math.abs(y - cy) < HR) texts.push({ s: r[0], x: x, y: y, h: r[3] / 10 }); });
        });
        function ar(p) { var a = 0; for (var i = 0; i < p.length; i++) { var q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return Math.abs(a) / 2; }
        function inside(x, y, p) { var c = false; for (var i = 0, j = p.length - 1; i < p.length; j = i++) { if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; } return c; }
        var selCol = null; function plotCol(f) { var A = window.__premAreas || [], best = null, bd = 1e9; for (var a = 0; a < A.length; a++) { var P = A[a].p; for (var i = 0; i < P.length; i++) { var dx = P[i][4] - cx, dy = P[i][5] - cy; if (Math.abs(dx) > R + 20 || Math.abs(dy) > R + 20) continue; if (inside(P[i][4], P[i][5], f.p)) { return A[a].c + 'cc'; } } } return '#cfd4da'; } var sel = null, selA = 1e12;
        feats.forEach(function (f) { var p = f.p, n = p.length; f.cl = n >= 4 && Math.hypot(p[0][0] - p[n - 1][0], p[0][1] - p[n - 1][1]) < 1.5; f.a = f.cl ? ar(p) : 0; if (f.cl && f.a > 40 && f.a < 20000 && f.a < selA && inside(cx, cy, p)) { sel = f; selA = f.a; } });
        /* v399 (قرار المالك ٩ ديسمبر): بحث بالرقم لازم يورّي كارت القطعة — حتى لو نقطة المرجع واقعة على الحد أو بره المضلع بمسافة صغيرة.
           بنختار مضلع الرقم نفسه من لابل الكاد (لازم اللابل يكون موجود — مفيش تخمين لرقم مش موجود)،
           ولو أكتر من مضلع قريب بنفضّل اللي مساحته أقرب للمساحة المسجّلة. عرض فقط، مفيش أي تغيير في الداتا. */
        var _anx = cx, _any = cy;
        if (!sel) {
          var _nmn = String(it.num == null ? '' : it.num).trim(), _lbn = [];
          if (_nmn) texts.forEach(function (t) { if (String(t.s).trim() === _nmn) _lbn.push(t); });
          if (_lbn.length) {
            _lbn.sort(function (a, b) { return Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy); });
            var _lx = _lbn[0].x, _ly = _lbn[0].y, _cd = [];
            var _pd = function (p) { var b = 1e9; for (var i = 0; i < p.length; i++) { var a = p[i], c2 = p[(i + 1) % p.length], dx = c2[0] - a[0], dy = c2[1] - a[1], L = dx * dx + dy * dy, tt = L ? Math.max(0, Math.min(1, ((_lx - a[0]) * dx + (_ly - a[1]) * dy) / L)) : 0, dd = Math.hypot(_lx - (a[0] + tt * dx), _ly - (a[1] + tt * dy)); if (dd < b) b = dd; } return b; };
            feats.forEach(function (f) { if (!f.cl || f.a < 40 || f.a > 20000) return; var dd = inside(_lx, _ly, f.p) ? 0 : _pd(f.p); if (dd <= 20) _cd.push({ f: f, d: dd }); });
            if (_cd.length) {
              var _ta = it.ar ? Number(it.ar) : 0;
              _cd.sort(function (a, b) { if (_ta) { var da = Math.abs(a.f.a - _ta), db = Math.abs(b.f.a - _ta); if (Math.abs(da - db) > 0.5) return da - db; } return a.d - b.d; });
              sel = _cd[0].f; selA = sel.a; _anx = _lx; _any = _ly;
            }
          }
        }
        /* قرار المالك: علامة التحديد تتحرك لأقرب نقطة جوه المضلع (مركزه) — عرض فقط */
        if (sel && !inside(_anx, _any, sel.p)) { var _sx = 0, _sy = 0; sel.p.forEach(function (q) { _sx += q[0]; _sy += q[1]; }); _anx = _sx / sel.p.length; _any = _sy / sel.p.length; }
        feats.forEach(function (f) { if (!f.cl || f.a < 40 || f.a > 20000) return; ctx.beginPath(); f.p.forEach(function (q, i) { if (i) ctx.lineTo(X(q[0]), Y(q[1])); else ctx.moveTo(X(q[0]), Y(q[1])); }); ctx.closePath(); ctx.fillStyle = MAPM ? (sel ? plotCol(f).slice(0, 7) + '55' : plotCol(f)) : '#fff'; ctx.fill(); });
        ctx.lineJoin = 'round'; ctx.strokeStyle = MAPM ? '#ffffff99' : '#8a8f98'; ctx.lineWidth = MAPM ? 1.2 : 2; ctx.beginPath();
        feats.forEach(function (f) { f.p.forEach(function (q, i) { if (i) ctx.lineTo(X(q[0]), Y(q[1])); else ctx.moveTo(X(q[0]), Y(q[1])); }); });
        ctx.stroke();
        if (sel && MAPM) { selCol = (window.__premSel && (window.__premAreas || []).filter(function (a) { return a.name === window.__premSel.area; })[0] || { c: '#0f9d8a' }).c; } if (sel) { ctx.beginPath(); sel.p.forEach(function (q, i) { if (i) ctx.lineTo(X(q[0]), Y(q[1])); else ctx.moveTo(X(q[0]), Y(q[1])); }); ctx.closePath(); ctx.fillStyle = MAPM ? '#7a3b12' : '#0f9d8a'; ctx.fill(); ctx.strokeStyle = OV ? 'rgba(255,255,255,.9)' : (MAPM ? '#111827' : '#065f53'); ctx.lineWidth = OV ? 2 : (MAPM ? 3.5 : 4); ctx.stroke(); }
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        texts.forEach(function (t) { if (!/^[0-9]+$/.test(t.s.trim())) return; if (sel && OV && t.s.trim() === String(it.num) && inside(t.x, t.y, sel.p)) return; var fs = MAPM ? Math.max(8, Math.min(13, t.h * sc * 0.8)) : Math.max(11, Math.min(20, t.h * sc * 0.9)); ctx.font = '600 ' + fs + 'px sans-serif'; ctx.fillStyle = MAPM ? '#6b728099' : '#6b7280'; ctx.fillText(t.s.trim(), X(t.x), Y(t.y)); });
        window.__premSelFound = !!sel; if (cv.__anim) cancelAnimationFrame(cv.__anim); cv.__anim = 0;
        if (sel && OV) {
          var st = {}, reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
          if (reduce) { premCard(it, true); }
          else {
            var base = document.createElement('canvas'); base.width = W; base.height = H; base.getContext('2d').drawImage(cv, 0, 0);
            var P = sel.p.map(function (q) { return [X(q[0]), Y(q[1])]; }), cum = [0], k2; P.push(P[0]); for (k2 = 1; k2 < P.length; k2++) cum.push(cum[k2 - 1] + Math.hypot(P[k2][0] - P[k2 - 1][0], P[k2][1] - P[k2 - 1][1]));
            var tot = cum[cum.length - 1] || 1, t0 = 0, T1 = 1700, T2 = 3600, bbx = [1e12, 1e12, -1e12, -1e12]; P.forEach(function (q) { bbx = [Math.min(bbx[0], q[0]), Math.min(bbx[1], q[1]), Math.max(bbx[2], q[0]), Math.max(bbx[3], q[1])]; }); var pcx2 = (bbx[0] + bbx[2]) / 2, pcy2 = (bbx[1] + bbx[3]) / 2, rr0 = Math.max(14, Math.hypot(bbx[2] - bbx[0], bbx[3] - bbx[1]) / 2); premCard(it, false);
            function pt(d) { d = ((d % tot) + tot) % tot; var i2 = 1; while (i2 < cum.length - 1 && cum[i2] < d) i2++; var r = (d - cum[i2 - 1]) / ((cum[i2] - cum[i2 - 1]) || 1); return [P[i2 - 1][0] + (P[i2][0] - P[i2 - 1][0]) * r, P[i2 - 1][1] + (P[i2][1] - P[i2 - 1][1]) * r]; }
            function frame(ts) {
              if (!document.body.contains(cv)) return; if (!t0) t0 = ts; var e = ts - t0; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(base, 0, 0);
              if (e < T1) { var h = e / T1, head = h * tot, tail = 0.35 * tot, seg = 8, i3; ctx.lineCap = 'round'; ctx.shadowColor = '#e6c36a'; ctx.shadowBlur = 8; for (i3 = 0; i3 < seg; i3++) { var a0 = head - tail * (i3 + 1) / seg, a1 = head - tail * i3 / seg; if (a0 < 0 && h < 1) a0 = Math.max(a0, 0); if (a1 < 0) continue; ctx.strokeStyle = 'rgba(255,236,170,' + (0.95 - i3 * 0.11) + ')'; ctx.lineWidth = 4; ctx.beginPath(); var p0 = pt(a0); ctx.moveTo(p0[0], p0[1]); for (var m2 = 0; m2 <= 3; m2++) { var q2 = pt(a0 + (a1 - a0) * m2 / 3); ctx.lineTo(q2[0], q2[1]); } ctx.stroke(); } ctx.shadowBlur = 0; cv.__anim = requestAnimationFrame(frame); }
              else { var a = Math.min(1, (e - T1) / T2); if (a < 1) { var tt = e - T1, r2, ph, i5; ctx.save(); ctx.beginPath(); P.forEach(function (q, i6) { if (i6) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath(); ctx.fillStyle = 'rgba(255,214,102,' + (0.16 + 0.22 * Math.abs(Math.sin(tt / 380))) + ')'; ctx.fill(); ctx.shadowColor = '#ffd36a'; ctx.shadowBlur = 10 + 12 * Math.abs(Math.sin(tt / 380)); ctx.strokeStyle = 'rgba(255,236,170,.95)'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); for (r2 = 0; r2 < 3; r2++) { ph = ((tt / 1100) - r2 * 0.34); if (ph < 0) continue; ph = ph % 1; ctx.strokeStyle = 'rgba(255,211,106,' + (0.75 * (1 - ph)) + ')'; ctx.lineWidth = 3 * (1 - ph) + 1; ctx.beginPath(); ctx.arc(pcx2, pcy2, rr0 * (0.5 + 2.2 * ph), 0, 7); ctx.stroke(); } cv.__anim = requestAnimationFrame(frame); } else cv.__anim = 0; }
            }
            cv.__anim = requestAnimationFrame(frame);
          }
        }
        if (it.ar && !(sel && OV)) { var tx = Number(it.ar).toLocaleString('ar-EG', { maximumFractionDigits: 1 }) + ' م²'; ctx.font = '900 30px sans-serif'; var w = ctx.measureText(tx).width + 36; ctx.fillStyle = '#064e45'; ctx.fillRect(W / 2 - w / 2, H - 62, w, 46); ctx.fillStyle = '#fff'; ctx.fillText(tx, W / 2, H - 39); }
        if (sel && OV) { }
        else if (sel) { ctx.font = '900 40px sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText(String(it.num), X(_anx), Y(_any)); }
        else { ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(X(_anx), Y(_any), 16, 0, 7); ctx.stroke(); }

      });
    }).catch(function () { try { var x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#e9ecef'; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = '#334155'; x.font = '700 ' + Math.round(cv.width / 20) + 'px Cairo, sans-serif'; x.textAlign = 'center'; x.fillText(window.__mapLimited ? 'ضغط على بيانات الخريطة، جرّب كمان شوية' : 'تعذر تحميل بيانات الخريطة، جرّب تاني', cv.width / 2, cv.height / 2); } catch (e) { } });
  }
  window.__premRedraw = function () { var c = document.getElementById('mPlot'), it = window.__premSel; if (c && it) plotDraw(it, c); };
  window.premBar = function () { var wrap = document.getElementById('mWrap'); if (!wrap || document.getElementById('mBar')) return; var bar = document.createElement('div'); bar.id = 'mBar'; bar.style.cssText = 'display:none;flex-wrap:wrap;gap:6px;margin:0 0 8px 0;justify-content:flex-start'; bar.innerHTML = '<button type="button" onclick="premOv(1,\'map\')" style="' + B2 + ';padding:6px 10px">على الخريطة</button><button type="button" onclick="premOv(1,\'plan\')" style="' + B2 + ';padding:6px 10px">رسم المخطط</button><button type="button" onclick="premOv(0)" style="' + B2 + ';padding:6px 10px"> الخريطة العامة</button>'; wrap.parentNode.insertBefore(bar, wrap); };
  window.premOv = function (show, mode) { var ov = document.getElementById('mOv'), cd = document.getElementById('mCard'); if (cd) cd.style.display = show ? 'flex' : 'none'; if (mode) window.__premMode = mode; if (ov) ov.style.display = show ? 'block' : 'none'; if (show && !ov && window.__premSel) window.premShape(window.__premSel); else if (show && ov && mode) premPlotMode(mode); };
  window.premShape = function (it) { var wrap = document.getElementById('mWrap'), old = document.getElementById('mOv'); if (old) old.remove(); var pc = document.querySelector('#mInfo #mPlot'); if (!wrap || !pc) return; premBar(); var bb0 = document.getElementById('mBar'); if (bb0) bb0.style.display = 'flex'; var ov = document.createElement('div'); ov.id = 'mOv'; ov.style.cssText = 'position:absolute;inset:0;z-index:5;background:#e9ecef'; var dpr = Math.min(window.devicePixelRatio || 1, 2); pc.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;border-radius:0;margin:0'; pc.onclick = null; pc.width = Math.round(wrap.clientWidth * dpr); pc.height = Math.round(wrap.clientHeight * dpr); pc.setAttribute('data-ov', '1'); ov.appendChild(pc); wrap.appendChild(ov); premPlotMode(window.__premMode); };
  window.plotBig = function () { var c = document.getElementById('mPlot'); if (c) window.open(c.toDataURL('image/png')); };
  /* ===== Premium home: categorized sections (staging demo) ===== */
  function pmHomeCss() { if (document.getElementById('pmHomeCss')) return; var st = document.createElement('style'); st.id = 'pmHomeCss'; st.textContent =
    '@keyframes pmFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}' +
    '@keyframes pmSheen{0%{left:-80%}100%{left:135%}}' +
    '@keyframes pmCatGlow{0%,100%{box-shadow:0 0 14px 2px #c9a24a44}50%{box-shadow:0 0 34px 8px #e6c36a66}}' +
    '@keyframes pmRing2{0%{transform:scale(.7);opacity:.9}100%{transform:scale(1.7);opacity:0}}' +
    '@keyframes pmNumGlow{0%,100%{text-shadow:0 0 4px #e6c36a33}50%{text-shadow:0 0 16px #e6c36add}}' +
    '.pmCat{position:relative;overflow:hidden;background:linear-gradient(160deg,#16294a,#0f1d33);border:1px solid #c9a24a66;border-radius:16px;padding:16px 10px 13px;text-align:center;cursor:pointer;animation:pmIn .6s cubic-bezier(.22,1,.36,1) both,pmFloat 6.5s ease-in-out infinite}' +
    '.pmCat::after{content:"";position:absolute;top:0;left:-80%;width:55%;height:100%;background:linear-gradient(105deg,transparent,#f6d97622,transparent);animation:pmSheen 6.5s linear infinite}' +
    '.pmNum{position:absolute;top:0;left:0;width:24px;height:24px;background:linear-gradient(135deg,#f6d976,#c9971f);color:#0b1626;font-weight:900;font-size:12px;display:flex;align-items:center;justify-content:center;border-radius:0 0 10px 0}' +
    '.pmRing2c{position:relative;width:56px;height:56px;margin:2px auto 9px;border-radius:50%;border:1.6px solid #e6c36a99;background:radial-gradient(circle at 35% 30%,#223c66,#0b1626);display:flex;align-items:center;justify-content:center;box-shadow:0 0 18px #e6c36a55}' +
    '.pmRing2c::before{content:"";position:absolute;inset:-5px;border-radius:50%;border:1.5px solid #e6c36a80;animation:pmRing2 2.2s ease-out infinite}' +
    '.pmRow{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;border:1px solid #c9a24a33;border-radius:12px;background:#101f38;margin:8px 0;cursor:pointer;animation:pmIn .5s ease both}' +
    '.pmCta{color:#4ade80;font-weight:800;font-size:11.5px;margin-top:5px}' +
    '.pmZCard{position:relative;margin:46px 0 10px;padding:38px 12px 13px;border:1px solid #c9a24a55;border-radius:16px;background:linear-gradient(160deg,#16294a,#0f1d33);cursor:pointer;animation:pmIn .5s ease both,pmFloat 6.5s ease-in-out infinite;text-align:center;overflow:visible}' +
    '.pmZMed{position:absolute;top:-30px;left:50%;transform:translateX(-50%);width:60px;height:60px;border-radius:50%;border:2px solid #e6c36a;background:radial-gradient(circle at 35% 30%,#223c66,#0b1626);display:flex;align-items:center;justify-content:center;box-shadow:0 8px 18px -6px #000,0 0 14px #c9a24a40}' +
    '.pmZMed svg{width:26px;height:26px}' +
    '.pmZGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 12px;margin-top:36px;width:100%}' +
    '@media (max-width:430px){.pmZGrid{gap:14px 10px}.pmZGrid .pmZCard{padding:26px 5px 8px}.pmZGrid .pmZMed{width:40px;height:40px;top:-20px}}' +
    '.pmZGrid .pmZCard{margin:0;padding:31px 7px 10px}' +
    '.pmZGrid .pmZMed{width:46px;height:46px;top:-23px}' +
    '.pmZGrid .pmZMed svg{width:20px;height:20px}' +
    /* v252 stage: كارت المنطقة بصورة (طلب المالك ٦ ديسمبر) */
    '.pmZCardPh{padding:0 0 10px!important;margin-top:10px!important;overflow:hidden}' +
    '.pmZPh{position:relative;display:block;width:100%;height:104px;background:#0b1626}' +
    '.pmZPh img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.pmZPhN{position:absolute;left:6px;top:6px;background:#0b1626d9;border:1px solid #e6c36a99;color:#f2e3ac;font:800 10.5px system-ui,sans-serif;border-radius:999px;padding:3px 8px;cursor:zoom-in;z-index:2}' +
    '.pmZCardPh .pmZBody{display:block;padding:8px 6px 0}' +
    '@media (max-width:430px){.pmZPh{height:92px}.pmZGrid .pmZCard.pmZCardPh{padding:0 0 8px!important}}' +
    '.pmRow:hover{border-color:#e6c36a99}' +
    '.pmRow b{color:#e6c36a;white-space:nowrap;font-size:12.5px}' +
    '.pmKV{display:flex;justify-content:space-between;font-size:13px;color:#cbd5e1;padding:6px 2px;border-bottom:1px dashed #c9a24a33}.pmKV b{color:#e6c36a;animation:pmNumGlow 2.8s ease-in-out infinite}' +
    '.pmChipD{display:inline-block;background:#c9a24a1f;border:1px solid #c9a24a55;color:#f2e3ac;font-size:11px;font-weight:800;padding:4px 11px;border-radius:99px;margin:8px 0 0 6px;cursor:pointer}' +
    '.pmSvc{display:flex;gap:10px;align-items:center;padding:10px;border:1px solid #c9a24a44;border-radius:14px;background:linear-gradient(160deg,#14264a,#0e1c34);margin:9px 0;animation:pmIn .55s cubic-bezier(.22,1,.36,1) both,pmCatGlow 5s ease-in-out infinite}' +
    '.pmSvcPh{width:76px;height:76px;border-radius:12px;border:1.5px dashed #c9a24a77;background:radial-gradient(circle at 40% 30%,#1b3257,#0b1626);display:flex;align-items:center;justify-content:center;text-align:center;font-size:10.5px;color:#93a7c2;font-weight:800;line-height:1.5;flex:none}' +
    '.pmSvcLoc{background:linear-gradient(135deg,#f6d976,#c9971f);color:#0b1626;border:none;font-family:inherit;font-weight:900;font-size:11.5px;padding:7px 12px;border-radius:99px;cursor:pointer;margin-top:7px}' +
    '.pmMallGrid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-top:8px}' +
    '@keyframes pmShimmer{to{background-position:200% center}}' +
    '@keyframes pmTw{0%,100%{opacity:.12}50%{opacity:.85}}' +
    '@keyframes pmDraw2{from{stroke-dashoffset:520}to{stroke-dashoffset:0}}' +
    '@keyframes pmEnterGlow{0%,100%{box-shadow:0 10px 30px -8px #c9a24a99,0 0 0 0 #e6c36a55}50%{box-shadow:0 10px 30px -8px #c9a24a99,0 0 0 12px #e6c36a00}}' +
    '@keyframes pmDraw3{from{stroke-dashoffset:1200}to{stroke-dashoffset:0}}' +
    '@keyframes pmSweep{0%{opacity:0;transform:scale(.4)}25%{opacity:1}100%{opacity:0;transform:scale(2.2)}}' +
    '@keyframes pmDoorL{to{transform:translateX(-102%)}}' +
    '@keyframes pmDoorR{to{transform:translateX(102%)}}' +
    '@keyframes pmDoorLIn{from{transform:translateX(-102%)}to{transform:translateX(0)}}' +
    '@keyframes pmDoorRIn{from{transform:translateX(102%)}to{transform:translateX(0)}}' +
    '.pmEnter{position:relative;display:block;width:100%;background:linear-gradient(120deg,#b8862b,#f3d77a 50%,#b8862b);background-size:200% auto;color:#0b1626;font-family:inherit;font-weight:900;font-size:16.5px;padding:15px;border-radius:16px;border:0;cursor:pointer;animation:pmShimmer 3.2s linear infinite,pmEnterGlow 2.6s ease-in-out infinite}' +
    '@media (prefers-reduced-motion:reduce){.pmCat,.pmRow,.pmZCard,.pmRing2c::before,.pmKV b,.pmCat::after{animation:none!important}}';
    document.head.appendChild(st); }
  function pmAC() { try { if (!window.__pmAC) window.__pmAC = new (window.AudioContext || window.webkitAudioContext)(); if (window.__pmAC.state === 'suspended') window.__pmAC.resume(); return window.__pmAC; } catch (e) { return null; } }
  window.premSnd = function (k, fr) { var a = pmAC(); if (!a) return; try {
    if (k === 'whoosh') { var d = 0.28, b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), ch = b.getChannelData(0); for (var i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length); var s = a.createBufferSource(); s.buffer = b; var f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(500, a.currentTime); f.frequency.exponentialRampToValueAtTime(2600, a.currentTime + d); f.Q.value = 1.1; var g = a.createGain(); g.gain.setValueAtTime(0.0001, a.currentTime); g.gain.exponentialRampToValueAtTime(0.16, a.currentTime + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + d); s.connect(f); f.connect(g); g.connect(a.destination); s.start(); }
    else if (k === 'vip') { var t0 = a.currentTime; var th = a.createOscillator(), tg = a.createGain(); th.type = 'sine'; th.frequency.setValueAtTime(130, t0); th.frequency.exponentialRampToValueAtTime(46, t0 + 0.55); tg.gain.setValueAtTime(0.3, t0); tg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.75); th.connect(tg); tg.connect(a.destination); th.start(t0); th.stop(t0 + 0.8); var lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(340, t0); lp.frequency.exponentialRampToValueAtTime(3400, t0 + 1.0); lp.connect(a.destination);[98, 130.81, 196, 261.63].forEach(function (fr) { var o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = fr; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.7); o.connect(g); g.connect(lp); o.start(t0); o.stop(t0 + 1.8); });[523.25, 659.25, 783.99, 1046.5, 1318.5].forEach(function (fr, n) { var o = a.createOscillator(), g = a.createGain(); o.type = 'triangle'; o.frequency.value = fr; var st = t0 + 0.38 + n * 0.09; g.gain.setValueAtTime(0.0001, st); g.gain.exponentialRampToValueAtTime(0.12, st + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, st + 0.7); o.connect(g); g.connect(a.destination); o.start(st); o.stop(st + 0.75); }); }
    else if (k === 'gateopen' || k === 'gateclose') { var t0 = a.currentTime, op = (k === 'gateopen'); var r = a.createOscillator(), rg = a.createGain(); r.type = 'sine'; if (op) { r.frequency.setValueAtTime(95, t0); r.frequency.exponentialRampToValueAtTime(42, t0 + 0.8); } else { r.frequency.setValueAtTime(50, t0); r.frequency.exponentialRampToValueAtTime(85, t0 + 0.5); } rg.gain.setValueAtTime(0.0001, t0); rg.gain.exponentialRampToValueAtTime(0.3, t0 + 0.08); rg.gain.exponentialRampToValueAtTime(0.0001, t0 + (op ? 0.9 : 0.6)); r.connect(rg); rg.connect(a.destination); r.start(t0); r.stop(t0 + 1); var nd = op ? 0.7 : 0.45, nb = a.createBuffer(1, Math.floor(a.sampleRate * nd), a.sampleRate), nch = nb.getChannelData(0); for (var i = 0; i < nch.length; i++) nch[i] = (Math.random() * 2 - 1) * (1 - i / nch.length); var ns = a.createBufferSource(); ns.buffer = nb; var nf = a.createBiquadFilter(); nf.type = 'bandpass'; nf.Q.value = 2.2; if (op) { nf.frequency.setValueAtTime(160, t0); nf.frequency.exponentialRampToValueAtTime(750, t0 + nd); } else { nf.frequency.setValueAtTime(700, t0); nf.frequency.exponentialRampToValueAtTime(150, t0 + nd); } var ng = a.createGain(); ng.gain.setValueAtTime(0.0001, t0); ng.gain.exponentialRampToValueAtTime(0.14, t0 + 0.1); ng.gain.exponentialRampToValueAtTime(0.0001, t0 + nd); ns.connect(nf); nf.connect(ng); ng.connect(a.destination); ns.start(t0); var ct = op ? t0 : t0 + nd - 0.12, co = a.createOscillator(), cg = a.createGain(); co.type = 'triangle'; co.frequency.setValueAtTime(op ? 240 : 150, ct); co.frequency.exponentialRampToValueAtTime(op ? 90 : 55, ct + 0.09); cg.gain.setValueAtTime(0.0001, ct); cg.gain.exponentialRampToValueAtTime(0.4, ct + 0.008); cg.gain.exponentialRampToValueAtTime(0.0001, ct + 0.16); co.connect(cg); cg.connect(a.destination); co.start(ct); co.stop(ct + 0.2); }
    else if (k === 'tick') { var t0 = a.currentTime, f0 = fr || 900;[1, 2.76].forEach(function (m, i) { var o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = f0 * m; var v = i ? 0.05 : 0.16; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22); o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + 0.24); }); }
    else { var t0 = a.currentTime;[880, 1318.5].forEach(function (fr, n) { var o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = fr; g.gain.setValueAtTime(0.0001, t0 + n * 0.09); g.gain.exponentialRampToValueAtTime(0.12, t0 + n * 0.09 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + n * 0.09 + 0.22); o.connect(g); g.connect(a.destination); o.start(t0 + n * 0.09); o.stop(t0 + n * 0.09 + 0.25); }); }
  } catch (e) { } };
  var PM_GALLERY = {
    housing_models: { title: 'نماذج الاسكان المتوسط والاجتماعي', imgs: ['img/social1.jpg', 'img/social2.jpg', 'img/social3.jpg', 'img/model1_ground.jpg', 'img/model1_repeat.jpg'] }
  };
  window.pmGallery = function (g) {
    var G = PM_GALLERY[g]; if (!G) return;
    var o = document.getElementById('pmZoomOv'); if (o) o.remove();
    var d = document.createElement('div'); d.id = 'pmZoomOv';
    d.style.cssText = 'position:fixed;inset:0;background:#050b16ee;z-index:9999;overflow-y:auto;padding:16px 12px';
    d.innerHTML = '<div style="color:#f2e3ac;font-weight:900;font-size:15px;text-align:center;margin-bottom:12px">' + G.title + '</div>' +
      G.imgs.map(function (s) { return '<img src="' + s + '" style="width:100%;border-radius:14px;border:1.5px solid #c9a24a77;margin-bottom:12px;display:block" alt="">'; }).join('') +
      '<div style="color:#93a7c2;font-size:11.5px;text-align:center;margin-bottom:20px">اضغط في أي مكان للرجوع</div>';
    d.onclick = function () { d.remove(); window.premSnd('whoosh'); };
    document.body.appendChild(d); window.premSnd('chime');
  };
  window.pmGalList = function (imgs, title) {
    imgs = (imgs || []).filter(Boolean); if (!imgs.length) return;
    var o = document.getElementById('pmZoomOv'); if (o) o.remove();
    var d = document.createElement('div'); d.id = 'pmZoomOv';
    d.style.cssText = 'position:fixed;inset:0;background:#050b16ee;z-index:9999;overflow-y:auto;padding:16px 12px';
    d.innerHTML = '<div style="color:#f2e3ac;font-weight:900;font-size:15px;text-align:center;margin-bottom:12px">' + esc(title || 'صور المشروع') + ' <span dir="ltr" style="color:#93a7c2;font-size:12px">(' + imgs.length + ')</span></div>' +
      imgs.map(function (s) { return '<img src="' + esc(s) + '" style="width:100%;border-radius:14px;border:1.5px solid #c9a24a77;margin-bottom:12px;display:block" loading="lazy" alt="">'; }).join('') +
      '<div style="color:#93a7c2;font-size:11.5px;text-align:center;margin-bottom:20px">اضغط في أي مكان للرجوع</div>';
    d.onclick = function () { d.remove(); window.premSnd('whoosh'); };
    document.body.appendChild(d); window.premSnd('chime');
  };
  var PM_MODEL_ZONES = {};
  (function () { var a = []; for (var z = 21; z <= 36; z++) a.push(z); for (var z2 = 45; z2 <= 49; z2++) a.push(z2); a.forEach(function (z) { PM_MODEL_ZONES[z] = 1; }); })();
  function pmModelArea(n) { var m = /^مجاورة (\d+)$/.exec(n || ''); return m && PM_MODEL_ZONES[+m[1]]; }
  var PM_MODELS = [
    { t: 'النموذج الأول — المسقط الأفقي للدور الأرضي', u: 'مساحة الوحدة ٢٣٠ م²', img: 'img/model1_ground.jpg' },
    { t: 'النموذج الأول — المسقط الأفقي للدور المتكرر', u: 'مساحة الوحدة ١٤٨ م²', img: 'img/model1_repeat.jpg' }
  ];
  window.pmZoom = function (src, cap) {
    var o = document.getElementById('pmZoomOv'); if (o) o.remove();
    var d = document.createElement('div'); d.id = 'pmZoomOv';
    d.style.cssText = 'position:fixed;inset:0;background:#050b16ee;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:14px;cursor:zoom-out';
    d.onclick = function () { d.remove(); window.premSnd('whoosh'); };
    d.innerHTML = '<img src="' + src + '" style="max-width:100%;max-height:84vh;object-fit:contain;border-radius:12px;border:1.5px solid #c9a24a88" alt=""><div style="color:#f2e3ac;font-weight:800;font-size:13px;margin-top:10px;text-align:center">' + cap + '<br><span style="color:#93a7c2;font-weight:600;font-size:11px">اضغط في أي مكان للرجوع</span></div>';
    document.body.appendChild(d); window.premSnd('chime');
  };
  window.pmModels = function () {
    pmReg(window.pmModels);
    premCss(); window.premSnd('chime');
    var photos = ['img/social1.jpg', 'img/social2.jpg', 'img/social3.jpg'];
    shell('<div style="' + C + '"><div style="font-weight:900">نماذج الاسكان المتوسط والاجتماعي</div><div style="font-size:12px;color:#cbd5e1">نموذج واحد يسري على كل قطع المتوسط والاجتماعي — صور التنفيذ ورسومات كراسة الشروط</div></div>' +
      '<div class="pmSvc" style="cursor:pointer" onclick="pmGallery(\'housing_models\')"><div style="flex:1;min-width:0"><div style="font-weight:800;font-size:13.5px;color:#f2e3ac"> ألبوم النماذج كامل</div><div style="font-size:11.5px;color:#93a7c2;margin-top:3px">صور المباني + رسومات النموذج — اضغط للعرض</div></div></div>' +
      photos.map(function (u, i) {
        return '<div class="pmSvc" style="animation-delay:' + (0.1 + i * 0.08).toFixed(2) + 's;align-items:flex-start;cursor:zoom-in" onclick="pmZoom(\'' + u + '\',\'نموذج الاسكان المتوسط والاجتماعي\')">' +
          '<img src="' + u + '" style="width:96px;height:96px;object-fit:cover;border-radius:12px;border:1.5px solid #c9a24a77;flex:none" alt="">' +
          '<div style="flex:1;min-width:0"><div style="font-weight:800;font-size:13px;color:#f2e3ac;line-height:1.7">نموذج البيت من الموقع</div><div style="font-size:10.5px;color:#93a7c2;margin-top:5px">اضغط للتكبير</div></div></div>';
      }).join('') +
      PM_MODELS.map(function (m, i) {
        return '<div class="pmSvc" style="animation-delay:' + (0.3 + i * 0.08).toFixed(2) + 's;align-items:flex-start;cursor:zoom-in" onclick="pmZoom(\'' + m.img + '\',\'' + m.t + '<br>' + m.u + '\')">' +
          '<img src="' + m.img + '" style="width:96px;height:120px;object-fit:cover;object-position:top;border-radius:12px;border:1.5px solid #c9a24a77;flex:none" alt="">' +
          '<div style="flex:1;min-width:0"><div style="font-weight:800;font-size:13px;color:#f2e3ac;line-height:1.7">' + m.t + '</div><div class="pmKV" style="border:none"><span>الوحدة</span><b>' + m.u + '</b></div><div style="font-size:10.5px;color:#93a7c2;margin-top:5px">اضغط للتكبير</div></div></div>';
      }).join('') +
      '<div style="' + C + ';margin-top:8px"><button onclick="premCat(\'lands\')" style="' + B2 + ';width:100%">رجوع للأراضي</button></div>', 'نماذج الاسكان المتوسط والاجتماعي');
  };
  var PM_MALL_OPEN = ['مول الدون تاون', 'مول تومورا'];
  function pmCatOf(n) {
    n = n || '';
    if (/عمارات الشرطة/.test(n)) return 'lands';
    if (/مول/.test(n)) return PM_MALL_OPEN.indexOf(n) > -1 ? 'malls_open' : 'malls_build';
    if (/حديقة|منتزه/.test(n)) return /ميريت|شيخ العرب|الطيور الذهبية|الطور الذهبية/.test(n) ? 'parks' : 'lands';
    if (/مدرسة|مدارس|نادي|نادى|مستشفى|مسجد|كنيسة|حضانة|ملعب|نقابة|جهاز|مركز خدمات|خدمات|معهد|معاهد|جامعة|جامعات|بريد|شرطة|إطفاء|اطفاء|محطة|صيدلية|بنك|موقف/.test(n)) return 'services';
    return 'lands';
  }
  var PM_IC = {
    lands: '<svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 3 7l9 5 9-5-9-5z"/><path d="M3 12l9 5 9-5"/><path d="M3 17l9 5 9-5"/></svg>',
    land: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16v16H4z" stroke-dasharray="3 2.6"/><circle cx="12" cy="12" r="2.2"/></svg>',
    shop: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h16l-1.2 11H5.2z"/><path d="M8 9V6.5a4 4 0 0 1 8 0V9"/><path d="M9 13h6"/></svg>',
    gate: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21V11l3-2 3 2v10"/><path d="M15 21V11l3-2 3 2v10"/><path d="M9 21V9l3-2 3 2v12"/><path d="M2 21h20"/></svg>',
    dev: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="14" rx="1"/><path d="M8 7V3h8v4"/><path d="M8 12h2M14 12h2M8 16h2M14 16h2"/></svg>',
    svc: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17.5h16"/><path d="M6.5 17.5a5.5 5.5 0 0 1 11 0"/><path d="M12 8.5V7"/><circle cx="12" cy="5.6" r="1.1"/></svg>',
    map: '<svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-5.4-6.5-10a6.5 6.5 0 0 1 13 0c0 4.6-6.5 10-6.5 10z"/><circle cx="12" cy="10.5" r="2.4"/></svg>',
  };
  function pmCatCard(n, k, t, d) { return '<div class="pmCat" style="animation-delay:' + (n * 0.13) + 's,' + (n * 0.4) + 's" onclick="premCat(\'' + k + '\')"><div class="pmRing2c">' + PM_IC[k] + '</div><div style="font-weight:900;font-size:17px;color:#f2e3ac">' + t + '</div><div style="font-size:11.5px;color:#93a7c2;margin-top:3px;line-height:1.7">' + d + '</div><div id="pmCnt-' + k + '" style="margin-top:8px;font-size:11px;font-weight:800;color:#e6c36a">...</div></div>'; }
  window.premHome = function () {
    pmReg(window.premHome);
    premCss(); pmHomeCss(); window.premSnd('whoosh');
    var win = '';
    var wx = [38, 47, 88, 99, 156, 168, 212, 221, 258, 308, 318];
    for (var wi = 0; wi < wx.length; wi++)
      win += '<rect x="' + wx[wi] + '" y="' + (40 + (wi % 4) * 12) + '" width="4" height="6" fill="#f6d976" style="animation:pmTw ' + (2.2 + (wi % 3)) + 's ' + (wi * 0.3) + 's ease-in-out infinite"/>';
    shell('<div style="position:relative;overflow:hidden;border-radius:22px;border:1px solid #c9a24a88;background:linear-gradient(180deg,#0e1c34,#070d18);padding:26px 14px 22px;text-align:center;box-shadow:0 18px 50px -18px #000,inset 0 0 70px #c9a24a10">' +
      '<div style="position:absolute;inset:8px;border:1px solid #c9a24a33;border-radius:16px;pointer-events:none"></div>' +
      '<svg viewBox="0 0 360 110" style="width:100%;max-width:340px;display:block;margin:0 auto">' +
      '<path d="M4 106 L4 70 L30 70 L30 44 L56 44 L56 80 L80 80 L80 30 L96 30 L96 16 L106 16 L106 30 L122 30 L122 74 L150 74 L150 48 L176 48 L176 84 L206 84 L206 24 L226 24 L226 58 L250 58 L250 38 L272 38 L272 76 L302 76 L302 52 L332 52 L332 68 L356 68 L356 106" fill="none" stroke="#e6c36a" stroke-width="2.2" style="stroke-dasharray:1200;stroke-dashoffset:1200;animation:pmDraw3 1.8s .2s ease forwards;filter:drop-shadow(0 0 5px #e6c36a66)"/>' + win +
      '<line x1="0" y1="107" x2="360" y2="107" stroke="#c9a24a" stroke-width="1.4"/></svg>' +
      '<div style="font-weight:900;font-size:28px;margin-top:10px;background:linear-gradient(90deg,#8a6a24,#f6d976 45%,#fff3c4 50%,#f6d976 55%,#8a6a24);background-size:200% auto;-webkit-background-clip:text;background-clip:text;color:transparent;animation:pmShimmer 3.5s linear infinite">الخدمات الذهبية</div>' +
      '<div style="color:#cbd5e1;font-size:13px;margin-top:5px">مفتاحك لكل مكان في سوهاج الجديدة</div>' +
      '<div style="display:flex;align-items:center;gap:10px;margin:16px 8px 18px"><span style="flex:1;height:1px;background:linear-gradient(90deg,transparent,#c9a24a)"></span><span style="color:#e6c36a;font-size:11px">◆</span><span style="flex:1;height:1px;background:linear-gradient(90deg,#c9a24a,transparent)"></span></div>' +
      '<button class="pmEnter" onclick="premGateIn()"> ادخل الخدمات الذهبية </button>' +
      '<div style="color:#93a7c2;font-size:11.5px;margin-top:12px">الأراضي والإسكان — نماذج العقود — طلب المعاينة</div></div>' +
      '<div style="' + C + ';margin-top:10px"><button onclick="premOpen()" style="' + B2 + ';width:100%">رجوع للوحة</button></div>', 'الخدمات الذهبية');
  };
  window.premGateIn = function () {
    window.premSnd('gateopen');
    window.premSnd('vip');
    premCats();
    var d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;z-index:10002;pointer-events:none;display:flex';
    d.innerHTML = '<div style="flex:1;background:linear-gradient(105deg,#0d1a30,#16294a);border-left:2px solid #e6c36a;animation:pmDoorL 1s .05s cubic-bezier(.7,0,.3,1) forwards"></div>' +
      '<div style="flex:1;background:linear-gradient(255deg,#0d1a30,#16294a);border-right:2px solid #e6c36a;animation:pmDoorR 1s .05s cubic-bezier(.7,0,.3,1) forwards"></div>';
    document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 1250);
  };
  /* v374: دالة واحدة لعدّاد كل قسم — بتعدّ نفس الكروت اللي القسم بيرسمها، عشان الرقم على الكارت يساوي اللي المستخدم بيشوفه جوه */
  var PMV_COPIES = ['مجاورة 3', 'مجاورة 6', 'مجاورة 7', 'مجاورة 8', 'مجاورة 9', 'مجاورة 10'];
  function pmZoneListCount(rows) {
    var seen = {};
    return (rows || []).filter(function (z) {
      if (/بدون اسم/.test(z.n)) return false;
      if (pmLandClass(z.n) === 'hidden') return false;
      if (seen[z.n]) return false;
      seen[z.n] = 1; return true;
    }).length;
  }
  function pmSecCards(kind) {
    var zo = window.pmZo || [];
    var cls = function (list) { return zo.filter(function (z) { return pmCatOf(z.n) === 'lands' && list.indexOf(pmLandClass(z.n)) > -1; }); };
    if (kind === 'lands') {
      /* شجرة الأراضي بتعدّ المناطق نفسها — مش سطور القطع الفردية اللي جوه بلوكات بيت الوطن */
      var T = pmLandTable(zo), seen = {}, n = 0;
      (T || []).forEach(function (c) { (c.zs || []).forEach(function (z) { if (seen[z.n]) return; seen[z.n] = 1; n++; }); });
      return n;
    }
    if (kind === 'villa') {
      var vz = cls(['villas']);
      var copies = PMV_COPIES.some(function (nm) { return zo.some(function (z) { return z.n === nm; }); });
      return pmZoneListCount(vz) + (copies ? 1 : 0); /* +1 كارت «فيلات المجاورات» */
    }
    if (kind === 'home') {
      var hz = cls(['homes']);
      var ph1 = hz.filter(function (z) { return /ابني بيتك مرحلة أولى - /.test(z.n); });
      var ph2 = hz.filter(function (z) { return /^ابني بيتك - مرحلة ثانية$/.test(z.n); });
      var rest = hz.filter(function (z) { return !/ابني بيتك/.test(z.n); });
      return pmZoneListCount(rest) + ((ph1.length || ph2.length) ? 1 : 0); /* +1 كارت «ابني بيتك» */
    }
    if (kind === 'soc') {
      var sz = cls(['soc_build']);
      var MERGE = ['عمارات القاهرة إسكان اجتماعي - الحي الأول', 'عمارات عثمان - الحي الأول'].concat(window.PM_SOC_HIDDEN_AREAS || []);
      var zones = sz.filter(function (z) { return MERGE.indexOf(z.n) === -1; });
      zones.push({ n: 'عماير الحي الأول', m: [], __grp: 1 });
      ['عمارات عثمان - الحي الأول', 'عماير عثمان (إسكان اجتماعي)'].forEach(function (nm) {
        if (zones.some(function (z) { return z.n === nm; })) return;
        if ((window.PM_SOC_HIDDEN_AREAS || []).indexOf(nm) > -1) return; /* المستخبية بتتفلتر في العرض */
        var zz = (window.__premZO || []).filter(function (z) { return z.n === nm; })[0];
        zones.push(zz || { n: nm, m: [] });
      });
      return pmZoneListCount(zones);
    }
    return 0;
  }
  window.premCats = function () {
    pmReg(window.premCats);
    window.__pmView = { f: 'premCats', a: [] };
    premCss(); pmHomeCss();
    shell('<div style="' + C + '"><div style="font-weight:900;margin-bottom:2px">أقسام الخدمات الذهبية</div><div style="font-size:12px;color:#cbd5e1">اختار القسم — كل مكان في المدينة له بيت</div></div>' +
      '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;margin-top:10px;align-items:stretch">' +
      '<div class="pmCat" onclick="pmGroupView(\'g_land\')" style="animation-delay:0.09s,.8s"><div class="pmRing2c">' + PM_IC.land + '</div><div style="font-weight:900;font-size:17px;color:#f2e3ac;line-height:1.6">أراضي</div><div style="font-size:11.5px;color:#93a7c2;margin-top:3px;line-height:1.7">قطع أراضي — أكثر تميّزاً / متميّزة / متوسّط × مرفق وغير مرفق</div><div id="pmCnt-lands" style="margin-top:8px;font-size:11px;font-weight:800;color:#e6c36a">...</div></div>' +
      '<div class="pmCat" onclick="pmGroupView(\'g_villa\')" style="animation-delay:0.18s,.8s"><div class="pmRing2c">' + PM_CLASS.villas_srv.ic + '</div><div style="font-weight:900;font-size:17px;color:#f2e3ac;line-height:1.6">فيلات</div><div style="font-size:11.5px;color:#93a7c2;margin-top:3px;line-height:1.7">فيلات ومشروعات الفيلات</div><div id="pmCnt-villa" style="margin-top:8px;font-size:11px;font-weight:800;color:#e6c36a">...</div></div>' +
      '<div class="pmCat" onclick="pmGroupView(\'g_home\')" style="animation-delay:0.27s,.8s"><div class="pmRing2c">' + PM_CLASS.homes.ic + '</div><div style="font-weight:900;font-size:17px;color:#f2e3ac;line-height:1.6">منازل</div><div style="font-size:11.5px;color:#93a7c2;margin-top:3px;line-height:1.7">منازل وبيوت ومنازل الإسكان الاجتماعي</div><div id="pmCnt-home" style="margin-top:8px;font-size:11px;font-weight:800;color:#e6c36a">...</div></div>' +
      '<div class="pmCat" onclick="pmGroupView(\'g_soc\')" style="animation-delay:0.36s,.8s"><div class="pmRing2c">' + PM_CLASS.soc_build.ic + '</div><div style="font-weight:900;font-size:17px;color:#f2e3ac;line-height:1.6">وحدات الإسكان</div><div style="font-size:11.5px;color:#93a7c2;margin-top:3px;line-height:1.7">الإسكان الاجتماعي بأقسامه + الإسكان المتميز + المستثمر الصغير — مجاورة ٣٦ وغيرها</div><div id="pmCnt-soc" style="margin-top:8px;font-size:11px;font-weight:800;color:#e6c36a">...</div></div>' +
      '<div class="pmCat" onclick="pmCompoundsView()" style="animation-delay:0.44999999999999996s,.8s"><div class="pmRing2c">' + PM_CLASS.compounds.ic + '</div><div style="font-weight:900;font-size:17px;color:#f2e3ac;line-height:1.6">كمبوندات</div><div style="font-size:11.5px;color:#93a7c2;margin-top:3px;line-height:1.7">المجمعات السكنية المغلقة — أسماء ومساحات رسمية</div><div id="pmCnt-compounds" style="margin-top:8px;font-size:11px;font-weight:800;color:#e6c36a">...</div></div>' +
      '<div class="pmCat" onclick="pmMallsView()" style="animation-delay:0.54s,.8s"><div class="pmRing2c">' + "<svg width=\"26\" height=\"26\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#e8c658\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 8h16l-1.2 12H5.2z\"/><path d=\"M8 8V6a4 4 0 018 0v2\"/><path d=\"M9 12h6\"/></svg>" + '</div><div style="font-weight:900;font-size:17px;color:#f2e3ac;line-height:1.6">مولات تجارية</div><div style="font-size:11.5px;color:#93a7c2;margin-top:3px;line-height:1.7">المولات والشرائط التجارية — مساحات من الكاد</div><div id="pmCnt-malls" style="margin-top:8px;font-size:11px;font-weight:800;color:#e6c36a">...</div></div>' +
      /* مخفي مؤقتاً لحد ما مزامنة الخريطة تخلص: المولات والخدمات والحدائق (البيانات موجودة وما اتمسحتش) */
      /* قسم الكمبوندات — قسم مستقل (طلب المالك ٣ ديسمبر ٣:٤٥م) */
      '</div>' +
      '<div style="' + C + ';margin-top:10px"><button onclick="premOpen()" style="' + B2 + ';width:100%">رجوع للوحة</button></div>', 'الخدمات الذهبية');
    pmZonesLight().then(function (D) {
      var zo = (D && D.zo) || [];
      var setCnt = function (id, txt) { var e = document.getElementById(id); if (e) e.textContent = txt; };
      /* v374: عدّاد القسم = عدد الكروت اللي القسم بيعرضها فعلاً — من نفس مصدر القوائم (pmZo) وبنفس الفلاتر */
      setCnt('pmCnt-lands', pmSecCards('lands').toLocaleString('ar-EG') + ' منطقة');
      /* v488: عدّاد كل قسم = مجموع اللي القسم بيعرضه جوّه فعلاً (نفس الحساب اللي شاشة القسم بتستخدمه) */
      /* v489: العدّاد بيقرأ من window.pmZo — نفس الكائن اللي شاشات الأقسام بترسم منه، مش نسخة قديمة */
      var _zoc = window.pmZo || zo;
      var _byC = pmLandByClass(_zoc);
      setCnt('pmCnt-villa', pmGroupCount('g_villa', _byC, _zoc).toLocaleString('ar-EG') + ' منطقة');
      setCnt('pmCnt-home', pmGroupCount('g_home', _byC, _zoc).toLocaleString('ar-EG') + ' منطقة');
      setCnt('pmCnt-soc', pmGroupCount('g_soc', _byC, _zoc).toLocaleString('ar-EG') + ' منطقة');
      setCnt('pmCnt-compounds', pmCmpPlan(_zoc, window.pmPts || []).total + ' كمبوند');
      var malls = {}; zo.forEach(function (z) { var gg = pmGroupOf(z.n); if ((gg === 'malls' || gg === 'malls_future') && !malls[z.n]) malls[z.n] = 1; }); setCnt('pmCnt-malls', Object.keys(malls).length + ' منطقة');
    }).catch(function (e) { var be = document.getElementById('pmCnt-lands'); if (be) be.textContent = '—'; var cel = document.getElementById('pmCnt-compounds'); if (cel) cel.textContent = '—'; var host = document.getElementById('premBody'); if (host && !document.getElementById('pmFailCard')) { var d = document.createElement('div'); d.id = 'pmFailCard'; d.innerHTML = pmFail(e, 'premCats()'); host.appendChild(d); } });
  };
  var PM_CLASS = {
    hidden: { t: '', d: '', ic: '', rt: '' },
    svc: { t: 'خدمات', d: '', ic: PM_IC.svc, rt: '' },
    prime_plus: { t: 'أراضي أكثر تميزًا — غير مرفقة', d: 'مجاورات ١٨، ١٩، ٢٠، ٢١', ic: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8z"/></svg>', rt: 'أكثر تميزًا غير مرفقة' },
    villas_srv: { t: 'أراضي مميزة — مرفقة', d: 'مجاورات ٣، ٦، ٧، ٨، ٩، ١٠', ic: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/><path d="M17 6V4h2v4"/></svg>', rt: 'مميزة مرفقة' },
    villas_unsrv: { t: 'أراضي مميزة — غير مرفقة', d: 'مجاورات ١١–١٧ و٣٧–٤٤', ic: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M6 21V10l6-4 6 4v11"/><path d="M9 13h2M13 13h2M9 17h2M13 17h2"/><path d="M12 6V3h4" stroke-dasharray="2 2"/></svg>', rt: 'غير مرفقة' },
    mid_srv: { t: 'قطع متوسط واجتماعي — مرفقة', d: 'مجاورات ٢٦–٣٥', ic: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12l7-6 7 6"/><path d="M5 11v8h10v-8"/><path d="M15 19h6v-7l-4-3"/><path d="M8 19v-4h4v4"/></svg>', rt: 'متوسط واجتماعي مرفق' },
    mid_unsrv: { t: 'إسكان متوسط غير مرفق', d: 'مجاورات ٢٢–٢٥ و٤٥–٤٩', ic: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 13l6-5 6 5"/><path d="M4 12v7h8v-7"/><path d="M12 19h10v-8l-5-4-5 4"/><path d="M17 7V4" stroke-dasharray="2 2"/></svg>', rt: 'متوسط غير مرفق' },
    soc_build: { t: 'وحدات الإسكان الاجتماعي', d: 'عمارات ووحدات إسكان اجتماعي — مجاورة ٣٦ وغيرها، مش قطع أراضي', ic: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="10" height="17" rx="1"/><path d="M14 9h6v12M14 21h-2"/><path d="M7 8h2M11 8h0M7 12h2M7 16h2M17 13h1.5M17 17h1.5"/></svg>', rt: 'إسكان اجتماعي' },
    soc_homes: { t: 'منازل الإسكان الاجتماعي', d: 'اجتماعي أول وثاني وثالث', ic: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12l5-4 5 4"/><path d="M5 11v8h6v-8"/><path d="M13 12l4-3.2L21 12"/><path d="M15 11v8h5v-8"/></svg>', rt: 'منازل اجتماعي' },
    family: { t: 'منازل إسكان عائلي', d: 'العائلي الأول والعائلي الثاني', ic: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11l8-7 8 7"/><path d="M6 10v9h12v-9"/><path d="M9 19v-4h6v4"/></svg>', rt: 'منازل عائلي' },
    prem_housing: { t: 'الإسكان المتميز', d: 'مشروع ديارنا', ic: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="3" width="12" height="18" rx="1"/><path d="M10 7h1.5M13.5 7H15M10 11h1.5M13.5 11H15M10 15h1.5M13.5 15H15"/><path d="M3 21h18"/></svg>', rt: 'إسكان متميز' },
    investor: { t: 'المستثمر الصغير', d: 'قطع المستثمر الصغير', ic: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/></svg>', rt: 'مستثمر صغير' },
    housing: { t: 'وحدات سكنية أخرى', d: 'عمارات الإسكان والمستثمر', ic: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/><path d="M10 21v-3h4v3"/></svg>', rt: 'وحدات سكنية' },
    homes: { t: 'منازل وبيوت', d: 'ابني بيتك، إسكان عمارات، الاقتصادي المتميز', ic: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11l8-7 8 7"/><path d="M6 10v9h12v-9"/><path d="M12 19v-5"/><path d="M9 19h6"/></svg>', rt: 'منازل وبيوت' },
    compounds: { t: 'كمبوندات', d: 'مجمعات سكنية مغلقة', ic: PM_IC.gate, rt: 'كمبوند' },
    other: { t: 'مناطق أخرى', d: 'تصنيفها هيتأكد قريبا', ic: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2"/></svg>', rt: '—' }
  };
  PM_CLASS.villas = { t: 'فيلات', d: 'فيلات ومجاورات الفيلات', ic: PM_CLASS.villas_srv.ic, rt: 'فيلات' };
  var PM_CLASS_ORDER = ['prime_plus', 'villas_srv', 'villas_unsrv', 'villas', 'mid_srv', 'mid_unsrv', 'soc_build', 'soc_homes', 'family', 'prem_housing', 'investor', 'housing', 'homes', 'compounds', 'other'];
  function pmBldg(n, cls) { return cls === 'housing' || cls === 'soc_build' || /عمارة|عمارات|عماير/.test(n || ''); }
  function pmLandClass(n) {
    n = n || '';
    if (/طرح مسكن/.test(n)) return 'hidden';
    if (/^حديقة - النخيل$/.test(n)) return 'hidden';
    if (/^منطقة الـ 127 فدان$/.test(n)) return 'prime_plus';
    if (/^خدمات منطقة 127 فدان/.test(n)) return 'svc';
    if (/ - الحي الثامن( \(\d+\))?$/.test(n) && pmCatOf(n) === 'services') return 'svc';
    if (/^فيلات/.test(n)) return 'villas';
    var m = /^مجاورة (\d+)$/.exec(n), z = m ? +m[1] : 0;
    if (/ابني بيتك/.test(n)) return 'homes';
    if (/^إسكان عمارات$/.test(n)) return 'homes'; /* staging: إسكان عمارات ضمن منازل وبيوت (طلب المالك ٣ ديسمبر ٤:١٤ص) */
    if (/المنازل العائلية/.test(n)) return 'family';
    if (/المستثمر الصغير/.test(n)) return 'investor';
    if (/منازل اجتماعي/.test(n)) return 'soc_homes';
    if (/الاقتصادي المتميز/.test(n)) return 'homes';
    if (/ديارنا/.test(n)) return 'prem_housing';
    if (/إسكان المجاورات المتميز|مجاورات المتميز/.test(n)) return 'prem_housing'; /* 11 ديسمبر: منطقة المالك طلبها في الإسكان المتميز */
    if (/عمارات الشرطة|عمارات القاهرة|عمارات الإسكان القومي|عمارات عثمان|عماير عثمان|منطقة 138 عمارة|منطقة الـ 50 عمارة|منطقة 41 عمارة|عماير البندق|عماير الشريف|عمارات الشريف|استكمال عمارات البنا|إسكان الشباب|إسكان اجتماعي مجاورة 36|عمارات البندق مجاورة 36/.test(n)) return 'soc_build';
    if (z && [3, 6, 7, 8, 9, 10].indexOf(z) > -1) return 'villas_srv';
    if (z && ((z >= 11 && z <= 17) || (z >= 37 && z <= 44))) return 'villas_unsrv';
    if (z && z >= 18 && z <= 21) return 'prime_plus'; /* المالك ٦ ديسمبر: ١٨–٢١ الأكثر تميزاً وغير مرفقة */
    if (z === 36) return 'soc_build'; /* المالك ٤ ديسمبر: مجاورة ٣٦ = إسكان اجتماعي عمارات، مكانها كارت المنازل والبيوت بأرقام العمارات بس */
    if (z && (z === 22 || z === 23 || z === 24 || z === 25 || (z >= 45 && z <= 49))) return 'mid_unsrv';
    if (z && z >= 26 && z <= 35) return 'mid_srv';
    if (z) return 'other';
    if (/كمبوند|ريتاج|مدينة بي جاردن/.test(n)) return 'compounds';
    if (/214 فدان|127 فدان|فيلات/.test(n)) return 'villas_srv';
    if (/^منطقة النخيل$|^حديقة - النخيل$|بيت الوطن/.test(n)) return 'prime_plus';
    if (/عمارات|عماير|عمارة|اسكان|إسكان|وحدات سكنية|المستثمر الصغير|مسكن|الاقتصادي|منازل اجتماعي/.test(n)) return 'housing';
    return 'other';
  }
  /* v211: أي شاشة تصنيف بتحتاج بيانات الخريطة — بتحمّلها بنفسها من نفس المصدر (prem_map_get) بدل ما تعتمد على إن حد فتح الخريطة قبلها */
  window.pmEnsureZones = function () { return pmZonesLight().then(function (D) { return D.zo; }); };
  window.pmEnsureMap = window.pmEnsureZones;
  /* v267 (طلب المالك ٧ ديسمبر): كارت كل منطقة عمارات بيفتح شاشة المنطقة — أرقامها هي بس، والسبوت على قطعها، وطريق واضح للرجوع */
  /* v276: دمج مجموعات الحي الأول (ستيجنج) — أرقام المنطقة كوحدة واحدة من غير تكرار، وكل رقم بيتعرف على منطقته الأصلية */
  window.pmSocNumbers = function (names) {
    var zo = window.pmZo || [], CD = window.__pmCad || {}, out = { list: [], owner: {} }, seen = {};
    (names || []).forEach(function (nm) {
      var z = zo.filter(function (x) { return x.n === nm; })[0] || (window.__premZO || []).filter(function (x) { return x.n === nm; })[0];
      var add = function (arr) {
        (arr || []).forEach(function (m) {
          var v = (m && typeof m === 'object' && m.length) ? m[0] : m;
          var t = String(v == null ? '' : v).trim();
          if (!t) return;
          if (!seen[t]) { seen[t] = 1; out.list.push(t); out.owner[t] = nm; }
        });
      };
      if (z && z.m) add(z.m);
      var key = (window.pmCadZoneKey ? window.pmCadZoneKey(nm) : nm);
      if (CD.z && CD.z[key]) add(CD.z[key]);
      if (CD.z && CD.z[nm] && nm !== key) add(CD.z[nm]);
    });
    out.list.sort(function (a, b) { return (+a) - (+b); });
    return out;
  };
  /* v280: تصحيح ٧ ديسمبر — عثمان = المضلع الكبير (عمارات عثمان - الحي الأول، ١٣٧ رقم)، مش الغربية.
     الجزءين منفصلين تماماً: مفيش دمج ولا توحيد أرقام بين القاهرة وعثمان.
     الغربية (٣٥٬٠٥٥ م²) مش عثمان — مرفوعة على جنب كمنطقة مستقلة من غير كارت لحد ما المالك يسميها. */
  /* v329: نقاط العمارات من طبقة المباني (رقم + خط عرض + خط طول) — بتتجاب عند الطلب لشاشة الأرقام والبحث */
  window.PM_BLDG_ALIAS = {}; /* v394: اتشال alias إسكان الشباب مع الحدود القديمة (كان بيربطها بعثمان بالغلط) */
  window.pmBldgAlias = function (n) { return (window.PM_BLDG_ALIAS || {})[n] || n; };
  window.pmBldgAliasList = function (n) { var a = window.pmBldgAlias(n); return Array.isArray(a) ? a : [a]; };
  window.pmBldgPtsLoad = function (names) {
    window.pmBldgPts = window.pmBldgPts || {};
    var need = [];
    (names || []).forEach(function (n) { (window.pmBldgAliasList ? window.pmBldgAliasList(n) : [n]).forEach(function (k) { if (k && !(window.pmBldgPts[k] || []).length && need.indexOf(k) < 0) need.push(k); }); });
    if (!need.length) return Promise.resolve(window.pmBldgPts);
    return rpcR('prem_bldg_pts', { p_token: tok, p_names: need }, 10000, 1).then(function (D) {
      Object.keys(D || {}).forEach(function (k) { window.pmBldgPts[k] = D[k]; });
      return window.pmBldgPts;
    }).catch(function () { return window.pmBldgPts; });
  };
  /* v331: من شاشة الأرقام — بنجهّز نقاط الطبقة، بنفتح الخريطة المتقدمة، وبعد ما تبنى بندوّر على الرقم */
  window.pmSocGo = function (zn, num) {
    var openMap = function () {
      var t = 0;
      var iv = setInterval(function () {
        t++;
        if (document.getElementById('mAFixed') && typeof window.premFindInZone === 'function') {
          clearInterval(iv);
          try { window.__pmNoGeom = ''; } catch (e) { }
          try { var _z = (window.pmZo || []).filter(function (x) { return x.n === zn; })[0]; if (_z && _z.P && _z.P.length > 2 && window.premZoomPoly) window.premZoomPoly(_z.P); } catch (e) { }
          try { window.premFindInZone(zn, num); } catch (e) { }
        }
        else if (t > 80) clearInterval(iv);
      }, 250);
      try { if (window.premMap) window.premMap('soc_build'); } catch (e) { }
    };
    /* v334: بنستنى نقاط الطبقة وفهرس الكاد قبل ما نفتح الخريطة — عشان البحث يلاقي الرقم من أول مرة */
    var p = (window.pmBldgPtsLoad ? window.pmBldgPtsLoad([zn]) : null);
    var cad = null;
    try { cad = (window.pmCadLoad ? window.pmCadLoad() : null); } catch (e) { }
    if (p || cad) { Promise.all([Promise.resolve(p).catch(function () { }), Promise.resolve(cad).catch(function () { })]).then(openMap).catch(openMap); }
    else { openMap(); }
  };
  window.PM_SOC_HIDDEN_AREAS = ['عماير عثمان (إسكان اجتماعي)', 'عماير عثمان'];
  window.PM_SOC_GROUPS = {
    'عماير الحي الأول': {
      parts: [
        { t: 'عماير القاهرة', zones: ['عمارات القاهرة إسكان اجتماعي - الحي الأول'] },
        { t: 'عماير عثمان', zones: ['عمارات عثمان - الحي الأول'] }
      ]
    }
  };
  window.pmSocGroup = function (gname) {
    pmReg(function () { window.pmSocGroup(gname); });
    premCss(); pmHomeCss();
    try { window.premSnd('chime'); } catch (e) { }
    var G = (window.PM_SOC_GROUPS || {})[gname] || { parts: [] };
    function render() {
      var cards = (G.parts || []).map(function (p, i) {
        var nz = (window.pmSocNumbers ? window.pmSocNumbers(p.zones).list.length : 0);
        /* v374: منطقة ليها أرقام في بيانات المباني بس مش في فهرس الكاد كانت بتطلع «٠ رقم عمارة» */
        if (!nz) { var _bn = 0; p.zones.forEach(function (zn) { _bn += (window.pmBldg && window.pmBldg[zn]) || 0; }); nz = _bn; }
        var multi = p.zones.length > 1;
        var oc = 'pmSocArea(\'' + String(p.zones[0]).replace(/'/g, '') + '\',\'' + p.zones.join('|').replace(/'/g, '') + '\')';
        return '<div class="pmZCard" style="animation-delay:' + (0.1 + i * 0.08).toFixed(2) + 's,' + (0.1 + i * 0.08).toFixed(2) + 's" onclick="' + oc + '">'
          + '<div class="pmZMed">' + PM_CLASS.soc_build.ic + '</div>'
          + '<div class="pmZBody"><div style="font-weight:900;font-size:13.5px;color:#fff">' + esc(p.t) + '</div>'
          + '<div style="font-size:11px;color:#93a7c2;margin-top:2px">' + nz.toLocaleString('ar-EG') + ' رقم عمارة</div>'
          + (multi ? '<div style="font-size:9.5px;color:#8ea3bd;margin-top:2px;line-height:1.35">' + esc(p.zones.join(' + ')) + '</div>' : '')
          + '<div style="color:#4ade80;font-weight:800;font-size:11.5px;margin-top:5px">◀ اختار الجزء</div></div></div>';
      }).join('');
      var head = '<div style="' + C + '"><div style="font-weight:900;font-size:17px;color:#f2e3ac">' + esc(gname) + '</div><div style="font-size:12px;color:#cbd5e1;margin-top:5px">المجموعة دي فيها جزئين — اختار الجزء الأول وبعدين رقم العمارة.</div></div>';
      var foot = '<div style="' + C + ';margin-top:9px"><button onclick="pmLandClassView(\'soc_build\')" style="' + B2 + ';width:100%">رجوع لمناطق الإسكان الاجتماعي</button></div>';
      shell(head + '<div class="pmZGrid" style="margin-top:8px">' + cards + '</div>' + foot, gname);
    }
    if (!(window.pmZo && window.pmZo.length)) {
      shell('<div style="' + C + '">جاري تحميل بيانات المنطقة...</div>', gname);
      window.pmEnsureZones().then(function () { try { return window.pmCadLoad ? window.pmCadLoad() : null; } catch (e) { return null; } }).then(render).catch(function (e) { shell(pmFail(e, 'pmSocGroup'), gname); });
      return;
    }
    if (!window.__pmCad && window.pmCadLoad) { try { window.pmCadLoad().then(render).catch(render); return; } catch (e) { } }
    render();
  };
  /* v339 (٩ ديسمبر ٣:٢٨ص، طلب المالك): مفيش شاشة أرقام خلاص — الكارت بيفتح الخريطة على طول،
     وخانة بحث واحدة فوق والمؤشر جواها، والرقم ينزل على المبنى على الخريطة. */
  /* v427: مناطق العمارات (سكن اجتماعي/إسكان شباب...) مالهاش مضلع في بيانات الخريطة — بناخد حدود مواقع عماراتها
     من نفس مصدر نقاط العمارات ونعمل منها مضلع للتقريب عليه بس (مش ادعاء حدود ولا مساحة). */
  window.pmSocHull = function (nm) {
    try {
      var norm = function (x) { return String(x || '').replace(/[\u0623\u0625\u0622]/g, '\u0627').replace(/\u0649/g, '\u064a').replace(/\s+/g, ' ').trim(); };
      /* v433: إسكان الشباب مش في بيانات الخريطة — مضلعها في الكود (PM_SHABAB.P) ومنسوخ من موقع المالك، فبنستخدمه زي باقي المناطق */
      if (window.PM_SHABAB && window.PM_SHABAB.P && window.PM_SHABAB.P.length > 2 && norm(nm) === norm(window.PM_SHABAB.n)) return window.PM_SHABAB.P.slice();
      var cands = [nm];
      try { var fx = document.getElementById('mAFixed'); if (fx && fx.textContent) cands.push(String(fx.textContent).trim()); } catch (e0) { }
      var P = window.pmBldgPts || {}, keys = Object.keys(P), pick = null, i, k2;
      for (i = 0; i < cands.length && !pick; i++) {
        var c = cands[i]; if (!c) continue;
        if (P[c] && P[c].length) { pick = P[c]; break; }
        var nc = norm(c);
        k2 = keys.filter(function (k) { var nk = norm(k); return nk === nc || nk.indexOf(nc) > -1 || nc.indexOf(nk) > -1; })[0];
        if (k2 && P[k2] && P[k2].length) { pick = P[k2]; break; }
      }
      var pts = [];
      if (pick) pick.forEach(function (r) { if (r && isFinite(r[2]) && isFinite(r[1])) pts.push([r[2], r[1]]); });
      if (pts.length < 3) {
        var C = window.CADFIX || {}, ck = Object.keys(C).filter(function (k) {
          var nk = norm(k);
          return cands.some(function (c) { var nc = norm(c); return nc && (nk === nc || nk.indexOf(nc) > -1 || nc.indexOf(nk) > -1); });
        })[0];
        if (ck) { Object.keys(C[ck]).forEach(function (num) { var v = C[ck][num]; if (v && isFinite(v[0]) && isFinite(v[1])) pts.push([v[1], v[0]]); }); }
      }
      if (pts.length < 3) return null;
      pts = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
      var cr = function (o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); };
      var lo = [], up = [], k;
      for (k = 0; k < pts.length; k++) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], pts[k]) <= 0) lo.pop(); lo.push(pts[k]); }
      for (k = pts.length - 1; k >= 0; k--) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], pts[k]) <= 0) up.pop(); up.push(pts[k]); }
      lo.pop(); up.pop();
      var h = lo.concat(up);
      if (h.length < 3) return null;
      var cx = 0, cy = 0;
      h.forEach(function (q) { cx += q[0]; cy += q[1]; }); cx /= h.length; cy /= h.length;
      return h.map(function (q) { return [cx + (q[0] - cx) * 1.14, cy + (q[1] - cy) * 1.14]; });
    } catch (e) { return null; }
  };
  window.pmSocOpen = function (nm) {
    var open = function () {
      var t = 0, done = false;
      var iv = setInterval(function () {
        t++;
        var fx = document.getElementById('mAFixed'), n = document.getElementById('mN');
        if (fx && n) {
          if (!done) {
            done = true;
            fx.style.display = ''; fx.textContent = nm;
            n.value = '';
            var e0 = document.getElementById('mMsg'); if (e0) e0.textContent = '';
            try { window.__pmNoGeom = ''; window.__pmTarget = null; } catch (e1) { }
            try { var _zA = (window.__premZO && window.__premZO.length) ? window.__premZO : (window.pmZo || []); var _z = _zA.filter(function (x) { return x.n === nm; })[0] || (window.pmZo || []).filter(function (x) { return x.n === nm; })[0]; var _zpz = (_z && _z.P && _z.P.length > 2) ? _z.P : window.pmSocHull(nm); window.__pmZoomHold = (_zpz && _zpz.length > 2) ? _zpz : null; if (_zpz && _zpz.length > 2 && window.premZoomPoly) { window.premZoomPoly(_zpz); /* v423: الخريطة بتعمل fit بعد ما بتبني، فكانت بترجّع العرض للمدينة كلها بعد التقريب — نعيد التقريب كذا مرة بعد ما تستقر */[500, 1200, 2200, 3200].forEach(function (ms) { setTimeout(function () { try { window.premZoomPoly(_zpz); } catch (e9) { } }, ms); }); } } catch (e2) { }
            var sel = document.getElementById('mA'); if (sel) sel.style.display = 'none';
          }
          /* v340: المؤشر يفضل جوه خانة البحث والكيبورد مفتوح — بنحاول كذا مرة لأن الخريطة بتبني بعد الـRPC */
          try { var w = document.getElementById('mapWrap'); if (w && t < 8) w.scrollIntoView({ block: 'start' }); } catch (e3) { }
          try { if (document.activeElement !== n) { n.focus(); } } catch (e4) { }
          if (t > 16) clearInterval(iv);
        } else if (t > 80) clearInterval(iv);
      }, 250);
      try { if (window.premMap) window.premMap('soc_build'); } catch (e) { }
    };
    var p = (window.pmBldgPtsLoad ? window.pmBldgPtsLoad([nm]) : null);
    var cad = null; try { cad = (window.pmCadLoad ? window.pmCadLoad() : null); } catch (e) { }
    /* v440 (بلاغ المدير ١١:٤١ص): على كاش نضيف pmCadLoad/pmBldgPtsLoad ممكن تعلّق (حمولة كبيرة) فالكارت كان بيسكت خالص.
       بنفتح الخريطة فوراً، والبيانات تكمل في الخلفية. */
    var _started = false; function _start() { if (_started) return; _started = true; try { open(); } catch (e5) { } }
    if (p || cad) { Promise.all([Promise.resolve(p).catch(function () { }), Promise.resolve(cad).catch(function () { })]).then(_start).catch(_start); setTimeout(_start, 1200); } else { _start(); }
  };
  window.pmSocArea = function (nm, listStr) {
    premCss(); pmHomeCss();
    try { window.premSnd('chime'); } catch (e) { }
    window.pmSocOpen(nm);
  };
  /* v353: شاشة فيلات المجاورات — اختيار المجاورة (٣/٦/٧/٨/٩/١٠)، وكل واحدة بتفتح على فللها وأرقامها زي ما هي */
  window.pmVillaMujView = function () {
    pmReg(window.pmVillaMujView);
    window.premSnd('chime');
    var zo = window.pmZo || [];
    var L = ['مجاورة 3', 'مجاورة 6', 'مجاورة 7', 'مجاورة 8', 'مجاورة 9', 'مجاورة 10'];
    var items = L.map(function (nm) { return zo.filter(function (z) { return z.n === nm; })[0]; }).filter(Boolean);
    var html = items.map(function (zz, i) {
      var cnt = (window.pmBldg && window.pmBldg[zz.n]) ? '<div style="font-size:11px;font-weight:800;color:#e6c36a;margin-top:4px">' + window.pmBldg[zz.n].toLocaleString('ar-EG') + ' رقم</div>' : '';
      return '<div class="pmCat" style="animation-delay:' + (i * 0.06).toFixed(2) + 's,' + (i * 0.2).toFixed(2) + 's" onclick="premGoZone(' + zo.indexOf(zz) + ',\'' + zz.n + '\')"><div class="pmRing2c">' + PM_CLASS.villas_srv.ic + '</div><div style="font-weight:900;font-size:15px;color:#f2e3ac">فيلات ' + zz.n + '</div><div style="font-size:11px;color:#93a7c2;margin-top:3px">مميزة مرفقة</div>' + cnt + '<div style="color:#4ade80;font-weight:800;font-size:11.5px;margin-top:5px">◀ اضغط للدخول</div></div>';
    }).join('');
    shell('<div style="' + C + '"><div style="font-weight:900">فيلات المجاورات</div><div style="font-size:12px;color:#cbd5e1">اختار المجاورة — كل مجاورة فيها فللها وأرقامها وموقعها</div></div>' +
      '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;margin-top:8px">' + html + '</div>' +
      '<div style="' + C + ';margin-top:8px"><button onclick="pmLandClassView(\'villas\')" style="' + B2 + ';width:100%">رجوع للفيلات</button></div>', 'فيلات المجاورات');
  };
  window.pmLandClassView = function (c) {
    if (!window.pmZo || !window.pmZo.length) {
      shell('<div style="' + C + '">جاري تحميل بيانات المناطق...</div>', 'الأراضي والإسكان');
      window.pmEnsureZones().then(function () { window.pmLandClassView(c); }).catch(function (e) { shell(pmFail(e, "pmLandClassView('" + c + "')"), 'الأراضي والإسكان'); });
      return;
    }
    pmReg(function () { window.pmLandClassView(c); });
    window.__pmView = { f: 'pmLandClassView', a: [c] };
    premCss(); pmHomeCss(); /* v271: نفس السبب — الكروت من غير استايل */
    window.premSnd('chime');
    var zo = window.pmZo || [];
    var M = PM_CLASS[c];
    var zones = zo.filter(function (z) { return pmCatOf(z.n) === 'lands' && pmLandClass(z.n) === c; });
    /* v310: قرار المالك ٨ ديسمبر ١١:٥٤م — مجاورات ٣،٦،٧،٨،٩،١٠ فيهم فيلات فعلاً: كارت في الأراضي وكارت تاني في الفيلات.
       عرض بس — نفس المنطقة ونفس البيانات، ومفيش أي تغيير في قسم الأراضي. */
    var PM_VILLA_COPIES = ['مجاورة 3', 'مجاورة 6', 'مجاورة 7', 'مجاورة 8', 'مجاورة 9', 'مجاورة 10'];
    if (c === 'villas') {
      var _hv = {}; zones.forEach(function (z) { _hv[z.n] = 1; });
      PM_VILLA_COPIES.forEach(function (nm) { if (_hv[nm]) return; var zz = zo.filter(function (z) { return z.n === nm; })[0]; if (zz) { zones.push(zz); _hv[nm] = 1; } });
    }
    if (c === 'soc_build') {
      /* v269: ترتيب الأيقونات الرسمي من المدخل (٧ ديسمبر): الشرطة → القاهرة → القومي → عثمان → 138 → 50 → 41 → البندق → (الشباب) → البنا → مجاورة 36 آخر أيقونة */
      var ORD = ['عمارات الشرطة', 'عمارات القاهرة إسكان اجتماعي - الحي الأول', 'عمارات الإسكان القومي - الحي الأول', 'عمارات عثمان - الحي الأول', 'عماير عثمان (إسكان اجتماعي)', 'عماير عثمان', 'منطقة 138 عمارة', 'منطقة الـ 50 عمارة', 'منطقة 41 عمارة', 'عماير البندق', 'إسكان الشباب', 'استكمال عمارات البنا اسكان اجتماعي ٩٠ متر', 'عماير الشريف', 'إسكان اجتماعي مجاورة 36', 'عمارات البندق مجاورة 36', 'مجاورة 36'];
      /* v272: عثمان التلاتة كل واحد كارت باسمه الحقيقي — سجل ١٣٧ وسجل ٤٧ مش في قائمة مناطق التطبيق، بنجيبهم من قائمة الخريطة الكاملة */
      ['عمارات عثمان - الحي الأول', 'عماير عثمان (إسكان اجتماعي)'].forEach(function (_nm) {
        if (zones.some(function (z) { return z.n === _nm; })) return;
        var _zz = (window.__premZO || []).filter(function (z) { return z.n === _nm; })[0];
        if (!_zz) _zz = { n: _nm, m: [] }; /* v272: مش في الحمولة الخفيفة — الكارت بياخد عدده من pmBldg وأرقامه من فهرس الكاد */
        zones.push(_zz);
      });
      /* v276 (ستيجنج): الحي الأول مجموعة واحدة — القاهرة + عثمان الحي الأول متداخلين (62 رقم مشترك)، والغربية عثمان لوحدها جوه نفس الكارت */
      var _G1 = 'عماير الحي الأول', _MERGE = ['عمارات القاهرة إسكان اجتماعي - الحي الأول', 'عمارات عثمان - الحي الأول'].concat(window.PM_SOC_HIDDEN_AREAS || []);
      ORD.splice(1, 0, _G1);
      zones = zones.filter(function (z) { return _MERGE.indexOf(z.n) === -1; });
      zones.push({ n: _G1, m: [], __grp: 1 });
      zones.sort(function (a, b) { var ia = ORD.indexOf(a.n), ib = ORD.indexOf(b.n); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
      /* v269: «استكمال عمارات البنا» بقت تظهر — داخلة في الترتيب الرسمي اللي من المدخل */

      /* v212: العرض بأسماء المالك المختصرة زي القسم المجاني — أسماء الداتا نفسها ماتلمستش */
      window.PM_VIEW_LABEL = { 'عمارات الإسكان القومي - الحي الأول': 'عماير القومي', 'عمارات القاهرة إسكان اجتماعي - الحي الأول': 'عماير القاهرة', 'عمارات الشرطة': 'عمارات الشرطة', 'عماير الشريف': 'الشريف', 'عماير البندق': 'البندق', 'منطقة 138 عمارة': '138 عمارة', 'منطقة الـ 50 عمارة': 'الـ50 عمارة', 'منطقة 41 عمارة': '41 عمارة', 'استكمال عمارات البنا اسكان اجتماعي ٩٠ متر': 'استكمال البنا', 'مجاورة 36': 'مجاورة 36' };
    } else {
      window.PM_VIEW_LABEL = null;
      /* v310: كارت الفيلات بيتسمى «فيلات مجاورة N» عشان يبان إنه نسخة الفيلات — الاسم في الداتا زي ما هو */
      if (c === 'villas') { window.PM_VIEW_LABEL = {}; PM_VILLA_COPIES.forEach(function (nm) { window.PM_VIEW_LABEL[nm] = 'فيلات ' + nm; }); }
    }
    window.__pmSocMode = (c === 'soc_build'); /* v267: كروت مناطق العمارات تفتح شاشة المنطقة مش الخريطة على طول */
    var body = '';
    if (c === 'soc_homes') {
      var SH = [{ t: 'اجتماعي أول', ar: '209 م²', zn: 'منازل اجتماعي أول' }, { t: 'اجتماعي ثاني', ar: '276 م²', zn: 'منازل اجتماعي ٢' }, { t: 'اجتماعي ثالث', ar: '209 م²', zn: 'منازل اجتماعي ٣' }];
      SH = SH.filter(function (h) { return zo.some(function (z) { return z.n === h.zn; }); }); /* v250: «منازل اجتماعي أول» نزلت من الستيدج للداتا، فالكارت بقى بيظهر زي ثاني وتالت */
      body += '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;align-items:stretch">' + SH.map(function (h, i) {
        var zz = zo.filter(function (z) { return z.n === h.zn; })[0];
        var cnt = (window.pmBldg && window.pmBldg[h.zn]) ? '<div style="margin-top:6px;font-size:11px;font-weight:800;color:#e6c36a">' + window.pmBldg[h.zn].toLocaleString('ar-EG') + ' منزل</div>' : '';
        var onclick = zz ? 'premGoZone(' + zo.indexOf(zz) + ',\'' + h.zn + '\')' : 'void(0)';
        var soon = zz ? '' : '<div style="font-size:10.5px;color:#93a7c2;margin-top:3px">بيانات المنازل جاية قريب</div>';
        return '<div class="pmCat" style="animation-delay:' + (0.1 + i * 0.08).toFixed(2) + 's,' + (0.1 + i * 0.08).toFixed(2) + 's" onclick="' + onclick + '"><div class="pmRing2c">' + PM_CLASS.soc_homes.ic + '</div><div style="font-weight:900;font-size:14.5px;color:#f2e3ac">' + h.t + '</div><div style="font-size:11.5px;color:#93a7c2;margin-top:3px">مساحة المنزل ' + h.ar + '</div>' + cnt + soon + '</div>';
      }).join('') + '</div>';
    }
    if (c === 'family') {
      var FM = [{ t: 'العائلي الأول', zn: 'المنازل العائلية - عائلي أول' }, { t: 'العائلي الثاني', zn: 'المنازل العائلية - عائلي ثاني' }];
      body += '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px">' + FM.map(function (h, i) {
        var zz = zo.filter(function (z) { return z.n === h.zn; })[0];
        var cnt = (window.pmBldg && window.pmBldg[h.zn]) ? '<div style="margin-top:6px;font-size:11px;font-weight:800;color:#e6c36a">' + window.pmBldg[h.zn].toLocaleString('ar-EG') + ' منزل</div>' : '';
        var onclick = zz ? 'premGoZone(' + zo.indexOf(zz) + ',\'' + h.zn + '\')' : 'void(0)';
        var _fph = zPhotoHead(h.zn);
        return '<div class="pmZCard' + (_fph ? ' pmZCardPh' : '') + '" style="animation-delay:' + (0.1 + i * 0.08).toFixed(2) + 's,' + (0.1 + i * 0.08).toFixed(2) + 's" onclick="' + onclick + '">' + (_fph || '<div class="pmZMed">' + PM_CLASS.family.ic + '</div>') + '<div class="pmZBody"><div style="font-weight:900;font-size:13px;color:#fff">' + h.t + '</div>' + cnt + '<div style="color:#e8c658;font-weight:900;font-size:11px;margin-top:4px">منازل عائلي</div><div style="color:#4ade80;font-weight:800;font-size:11.5px;margin-top:5px">◀ اضغط للدخول</div></div></div>';
      }).join('') + '</div>';
    }
    if (c === 'homes') {
      /* v316: شجرة «ابني بيتك» (قرار المالك ٩ ديسمبر ١٢:١٤ص) — الأب في كارت المنازل، تحته ٣ مراحل */
      var ph1 = zones.filter(function (z) { return /ابني بيتك مرحلة أولى - /.test(z.n); });
      var ph2 = zones.filter(function (z) { return /^ابني بيتك - مرحلة ثانية$/.test(z.n); })[0];
      var rest = zones.filter(function (z) { return !/ابني بيتك/.test(z.n); });
      var _bc = function (nm) { return (window.pmBldg && window.pmBldg[nm]) || 0; };
      var _tot = ph1.reduce(function (s2, z) { return s2 + _bc(z.n); }, 0);
      var _d = ph1.length.toLocaleString('ar-EG') + ' تقسيمات' + (_tot ? ' — ' + _tot.toLocaleString('ar-EG') + ' منزل' : '') + (ph2 ? ' + المرحلة الثانية بلوك كامل' : '');
      var _bny = (ph1.length || ph2) ? pmAggCard({ oc: 'pmBnyView()', ic: PM_CLASS.homes.ic, t: 'ابني بيتك', d2: _d, rt: 'منازل وبيوت' }) : '';
      body += pmZoneRows('lands', zo, rest, false, false, _bny);
    } else if (c !== 'soc_homes' && c !== 'family') {
      /* staging: كارت مجمع منطقة 214 فدان يضم الشمالية/الوسطى/الجنوبية (طلب المالك ٣ ديسمبر ٤:١٨ص) */
      if (c === 'villas') {
        /* v353: قرار المالك ٩ ديسمبر ٤:٤٠ص — كروت فيلات مجاورات ٣،٦،٧،٨،٩،١٠ تتجمع في كارت واحد «فيلات المجاورات» والاختيار جواه */
        var _six = zones.filter(function (z) { return PM_VILLA_COPIES.indexOf(z.n) > -1; });
        var _restV = zones.filter(function (z) { return PM_VILLA_COPIES.indexOf(z.n) === -1; });
        var _vMuj = _six.length ? pmAggCard({ oc: 'pmVillaMujView()', ic: PM_CLASS.villas_srv.ic, t: 'فيلات المجاورات', d2: 'مجاورات ٣، ٦، ٧، ٨، ٩، ١٠', cnt: _six.length.toLocaleString('ar-EG') + ' مجاورة', rt: 'مميزة مرفقة' }) : '';
        body += pmZoneRows('lands', zo, _restV, false, false, _vMuj);
      } else if (c === 'villas_srv') {
        var f214 = zones.filter(function (z) { return /^214 فدان - /.test(z.n); });
        var _f214 = f214.length ? pmAggCard({ oc: 'pm214View()', ic: PM_CLASS.villas_srv.ic, t: 'منطقة 214 فدان', d2: 'الشمالية، الوسطى، الجنوبية', cnt: f214.length.toLocaleString('ar-EG') + ' مناطق', rt: 'مميزة مرفقة' }) : '';
        body += pmZoneRows('lands', zo, zones.filter(function (z) { return !/^214 فدان - /.test(z.n); }), false, false, _f214);
      } else {
        body += pmZoneRows('lands', zo, zones, false, c === 'soc_build');
      }
      if (c === 'investor' && window.pmBldg && window.pmBldg['المستثمر الصغير الجديد'] && !zones.some(function (z) { return z.n === 'المستثمر الصغير الجديد'; })) {
        /* staging: كارت المستثمر الصغير الجديد — القطع مسجلة (من بيانات الخريطة) ولكن حدود المنطقة لسه مش مرسومة في zo فمكانش ليها كارت */
        var _iph = zPhotoHead('المستثمر الصغير الجديد');
        var _nj = '<div class="pmZCard' + (_iph ? ' pmZCardPh' : '') + '" style="animation-delay:.17s,.17s" onclick="premGoZone(0,\'المستثمر الصغير الجديد\')">' + (_iph || '<div class="pmZMed">' + PM_CLASS.investor.ic + '</div>') + '<div class="pmZBody"><div style="font-weight:900;font-size:13px;color:#fff">المستثمر الصغير الجديد</div><div style="font-size:11px;color:#93a7c2;margin-top:2px">' + window.pmBldg['المستثمر الصغير الجديد'].toLocaleString('ar-EG') + ' قطعة</div><div style="color:#e8c658;font-weight:900;font-size:11px;margin-top:4px">مستثمر صغير</div><div style="color:#4ade80;font-weight:800;font-size:11.5px;margin-top:5px">◀ اضغط للدخول</div></div></div>';
        body = body.replace(/<\/div>$/, _nj + '</div>');
      }
    }
    if (c === 'mid_unsrv' || c === 'mid_srv') body = '<div style="' + C + '">نماذج الاسكان موجودة في كارت كل مجاورة على الخريطة</div>' + body;
    shell('<div style="' + C + '"><div style="font-weight:900">' + M.t + '</div><div style="font-size:12px;color:#cbd5e1">' + M.d + ' — اضغط أي منطقة لموقعها على الخريطة</div><button onclick="premMap(\'' + c + '\')" style="' + B + ';width:100%;margin-top:8px">افتح ' + M.t + ' على الخريطة</button></div><div style="margin-top:8px">' + body + '</div><div style="' + C + ';margin-top:8px"><button onclick="premCat(\'lands\')" style="' + B2 + ';width:100%">رجوع للتصنيفات</button></div>', M.t);
  };
  /* v316: شاشة مراحل ابني بيتك — الأولى (٥ تقسيمات) / الثانية (بلوك كامل بدون تقسيمات) / الثالثة (قيد الاستلام) */
  window.pmBnyView = function () {
    pmReg(window.pmBnyView);
    window.premSnd('chime');
    var zo = window.pmZo || [];
    var ph1 = zo.filter(function (z) { return /ابني بيتك مرحلة أولى - /.test(z.n); });
    var ph2 = zo.filter(function (z) { return /^ابني بيتك - مرحلة ثانية$/.test(z.n); })[0];
    var bc = function (nm) { return (window.pmBldg && window.pmBldg[nm]) || 0; };
    var tot = ph1.reduce(function (s2, z) { return s2 + bc(z.n); }, 0);
    var c1 = '<div class="pmZCard" style="animation-delay:.10s,.10s" onclick="pmHomesPhase()"><div class="pmZMed">' + PM_CLASS.homes.ic + '</div><div class="pmZBody"><div style="font-weight:900;font-size:13px;color:#fff">ابني بيتك مرحلة أولى</div><div style="font-size:11px;color:#93a7c2;margin-top:2px">' + ph1.length.toLocaleString('ar-EG') + ' تقسيمات: ' + ph1.map(function (z) { return z.n.split(' - ')[1]; }).join('، ') + (tot ? ' — ' + tot.toLocaleString('ar-EG') + ' منزل' : '') + '</div><div style="color:#e8c658;font-weight:900;font-size:11px;margin-top:4px">منازل وبيوت</div><div style="color:#4ade80;font-weight:800;font-size:11.5px;margin-top:5px">◀ اضغط للدخول</div></div></div>';
    var c2 = ph2 ? '<div class="pmZCard" style="animation-delay:.18s,.18s" onclick="premGoZone(' + zo.indexOf(ph2) + ',\'' + String(ph2.n).replace(/'/g, '') + '\')"><div class="pmZMed">' + PM_CLASS.homes.ic + '</div><div class="pmZBody"><div style="font-weight:900;font-size:13px;color:#fff">ابني بيتك مرحلة ثانية</div><div style="font-size:11px;color:#93a7c2;margin-top:2px">بلوك كامل بدون تقسيمات' + (bc(ph2.n) ? ' — ' + bc(ph2.n).toLocaleString('ar-EG') + ' منزل' : '') + ((ph2.a !== null && ph2.a !== undefined && ph2.a !== '' && isFinite(+ph2.a) && +ph2.a > 0) ? ' — ' + Number(ph2.a).toLocaleString('ar-EG') + ' م²' : '') + '</div><div style="color:#e8c658;font-weight:900;font-size:11px;margin-top:4px">منازل وبيوت</div><div style="color:#4ade80;font-weight:800;font-size:11.5px;margin-top:5px">◀ اضغط للدخول</div></div></div>' : '';
    var c3 = '<div class="pmZCard" style="animation-delay:.26s,.26s" onclick="void(0)"><div class="pmZMed">' + PM_CLASS.homes.ic + '</div><div class="pmZBody"><div style="font-weight:900;font-size:13px;color:#fff">ابني بيتك مرحلة ثالثة</div><div style="font-size:11px;color:#93a7c2;margin-top:2px">قيد الاستلام — البيانات لسه مجتش</div><div style="color:#e8c658;font-weight:900;font-size:11px;margin-top:4px">منازل وبيوت</div><div style="color:#4ade80;font-weight:800;font-size:11.5px;margin-top:5px">◀ اضغط للدخول</div></div></div>';
    shell('<div style="' + C + '"><div style="font-weight:900">ابني بيتك</div><div style="font-size:12px;color:#cbd5e1">اختار المرحلة</div></div><div style="margin-top:8px"><div class="pmZGrid">' + c1 + c2 + c3 + '</div></div><div style="' + C + ';margin-top:8px"><button onclick="pmLandClassView(\'homes\')" style="' + B2 + ';width:100%">رجوع</button></div>', 'ابني بيتك');
  };
  window.pmHomesPhase = function () {
    pmReg(window.pmHomesPhase);
    window.premSnd('chime');
    var zo = window.pmZo || [];
    var ph1 = zo.filter(function (z) { return /ابني بيتك مرحلة أولى - /.test(z.n); });
    /* v316: أسماء التقسيمات على الكروت بأ/ب/ج/د/هـ زي ما المالك بيسميها */
    window.PM_VIEW_LABEL = {}; ph1.forEach(function (z) { window.PM_VIEW_LABEL[z.n] = z.n.split(' - ')[1]; });
    shell('<div style="' + C + '"><div style="font-weight:900">ابني بيتك — المرحلة الأولى</div><div style="font-size:12px;color:#cbd5e1">اختار التقسيمة ثم القطعة على الخريطة</div></div><div style="margin-top:8px">' + pmZoneRows('lands', zo, ph1, false) + '</div><div style="' + C + ';margin-top:8px"><button onclick="pmBnyView()" style="' + B2 + ';width:100%">رجوع</button></div>', 'ابني بيتك — المرحلة الأولى');
  };
  window.pm214View = function () {
    pmReg(window.pm214View);
    window.premSnd('chime');
    var zo = window.pmZo || [];
    var ORD214 = ['214 فدان - الشمالية', '214 فدان - الوسطى', '214 فدان - الجنوبية'];
    var zs = zo.filter(function (z) { return /^214 فدان - /.test(z.n); });
    zs.sort(function (a, b) { var ia = ORD214.indexOf(a.n), ib = ORD214.indexOf(b.n); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
    shell('<div style="' + C + '"><div style="font-weight:900">منطقة 214 فدان</div><div style="font-size:12px;color:#cbd5e1">اختار المنطقة لموقعها على الخريطة</div></div><div style="margin-top:8px">' + pmZoneRows('lands', zo, zs, false) + '</div><div style="' + C + ';margin-top:8px"><button onclick="pmLandClassView(\'villas_srv\')" style="' + B2 + ';width:100%">رجوع</button></div>', 'منطقة 214 فدان');
  };
  /* v252 stage: صور المناطق (طلب المالك ٦ ديسمبر) — المفتاح هو اسم المنطقة المخزّن في الداتا n بالحرف، والصور في img/areas */
  var ZONE_PHOTO = {
    'منطقة 138 عمارة': ['img/areas/138-omara/01.jpg', 'img/areas/138-omara/02.jpg', 'img/areas/138-omara/03.jpg'],
    'المستثمر الصغير القديم': ['img/areas/investor-old/01.jpg', 'img/areas/investor-old/02.jpg'],
    'فيلات الحي الأول': ['img/areas/villas-h1/01.jpg', 'img/areas/villas-h1/02.jpg', 'img/areas/villas-h1/03.jpg', 'img/areas/villas-h1/04.jpg', 'img/areas/villas-h1/05.jpg', 'img/areas/villas-h1/06.jpg', 'img/areas/villas-h1/07.jpg'],
    'المنازل العائلية - عائلي أول': ['img/areas/family-1/01.jpg', 'img/areas/family-1/02.jpg', 'img/areas/family-1/03.jpg', 'img/areas/family-1/04.jpg'],
    'المنازل العائلية - عائلي ثاني': ['img/areas/family-2/01.jpg', 'img/areas/family-2/02.jpg', 'img/areas/family-2/03.jpg', 'img/areas/family-2/04.jpg'],
    'منطقة الـ 50 عمارة': ['img/areas/50-omara/01.jpg'],
    'كمبوند جاردن سيتي ٤': ['img/areas/garden-city-4/01.jpg']
  };
  /* مستنية تأكيد المالك (مش متركّبة): 'عمارات الإسكان القومي - الحي الأول' = national-housing، 'الاقتصادي المتميز' = economic، 'المستثمر الصغير الجديد' = investor-new */
  window.__pmZP = ZONE_PHOTO;
  function zPhotos(n) { return (ZONE_PHOTO[n] || []).filter(Boolean); }
  /* v254 stage: مساحة كمبوند بالم فيو وكمبوند السراج تتحسب من المضلع مش من الرقم القديم المخزّن (طلب المالك ٦ ديسمبر) */
  function pmPolyArea(P) {
    if (!P || P.length < 3) return 0;
    var la = 0; for (var i = 0; i < P.length; i++) la += P[i][1]; la /= P.length;
    var kx = 111320 * Math.cos(la * Math.PI / 180), ky = 110574, s = 0;
    for (var j = 0; j < P.length; j++) { var a1 = P[j], b1 = P[(j + 1) % P.length]; s += (a1[0] * kx) * (b1[1] * ky) - (b1[0] * kx) * (a1[1] * ky); }
    return Math.abs(s) / 2;
  }
  /* الأرقام دي محسوبة من مضلع الكاد نفسه: بالم فيو ٢٥٢٤٥.٧ والسراج ١٨٩٠٦.٩ — بتستخدم كاحتياطي لو المضلع مش موجود في المسار الخفيف */
  var PM_AREA_FIX = { 'كمبوند بالم فيو': 25246, 'كمبوند السراج': 18907, 'كمبوند بدون اسم': 18907, 'كمبوند فيلات جديد': 25246 };
  function pmAreaOf(z) { if (!z) return 0; if (PM_AREA_FIX[z.n]) { if (z.P && z.P.length > 2) { var v = Math.round(pmPolyArea(z.P)); if (v > 0) return v; } return PM_AREA_FIX[z.n]; } return z.a; }
  function zPhotoHead(n) {
    /* v253 stage: الصورة مش غلاف على الكارت (رفض المالك ٦ ديسمبر) — وش الكارت يفضل أيقونة، والصور جوه شاشة المنطقة (zoneGalleryBar) */
    return '';
    var p = zPhotos(n); if (!p.length) return '';
    var q = String(n).replace(/'/g, '');
    return '<div class="pmZPh"><img src="' + esc(p[0]) + '" alt="' + esc(n) + '" loading="lazy">' +
      (p.length > 1 ? '<button type="button" class="pmZPhN" onclick="event.stopPropagation();pmGalList(window.__pmZP[\'' + q + '\'],\'صور ' + esc(q) + '\')">' + p.length + ' صور</button>' : '') + '</div>';
  }
  /* v405 (طلب المالك ١٠ ديسمبر ٩:١٠م): الكروت المجمّعة (فيلات المجاورات / ابني بيتك / منطقة 214 فدان)
     كانت شريط عريض مختلف عن باقي الكروت — بقت بنفس شكل كارت المنطقة: أيقونة دائرية + عنوان + سطر + «اضغط للدخول». */
  function pmAggCard(o) {
    var dl = o.dl || '0.10';
    return '<div class="pmZCard" style="animation-delay:' + dl + 's,' + dl + 's" onclick="' + o.oc + '">' +
      '<div class="pmZMed">' + o.ic + '</div>' +
      '<div class="pmZBody"><div style="font-weight:900;font-size:13px;color:#fff">' + o.t + '</div>' +
      (o.d2 ? '<div style="font-size:11px;color:#93a7c2;margin-top:2px">' + o.d2 + '</div>' : '') +
      (o.cnt ? '<div style="font-size:11px;color:#93a7c2;margin-top:2px">' + o.cnt + '</div>' : '') +
      (o.rt ? '<div style="color:#e8c658;font-weight:900;font-size:11px;margin-top:4px">' + o.rt + '</div>' : '') +
      '<div style="color:#4ade80;font-weight:800;font-size:11.5px;margin-top:5px">◀ اضغط للدخول</div></div></div>';
  }
  function pmZoneRows(k, zo, rows, hdr, noSort, pre) {
    var seen = {}; rows = rows.filter(function (z) { if (/بدون اسم/.test(z.n)) return false; if (pmLandClass(z.n) === 'hidden') return false; if (seen[z.n]) return false; seen[z.n] = 1; return true; });
    if (!noSort) rows = rows.slice().sort(function (a, b) { var ma = /^مجاورة (\d+)$/.exec(a.n || ''), mb = /^مجاورة (\d+)$/.exec(b.n || ''); var na = ma ? +ma[1] : 1e9, nb = mb ? +mb[1] : 1e9; if (na !== nb) return na - nb; return String(a.n).localeCompare(String(b.n), 'ar'); });
    /* staging: كارت صور ونماذج الإسكان الاجتماعي — بيستخدم شاشة النماذج الموجودة أصلاً في التطبيق (pmModels) بنفس صور المالك، وبيتحط تحت كارتي مجاورة ٣٦ (إسكان اجتماعي + البندق) */
    var PM_SOC_MODELS_CARD = '<div class="pmZCard" style="grid-column:1/-1;animation-delay:.2s,.2s" onclick="pmModels()">' + '<div class="pmZMed"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="14" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8.5 6l1.5-2h4l1.5 2"/></svg></div>' + '<div class="pmZBody"><div style="font-weight:900;font-size:13px;color:#fff">صور ونماذج الإسكان الاجتماعي</div>' + '<div style="font-size:11px;color:#93a7c2;margin-top:2px">صور المباني ورسومات النموذج</div>' + '<div style="color:#4ade80;font-weight:800;font-size:11.5px;margin-top:5px">◀ اضغط للعرض</div></div></div>';
    var H = (hdr === false ? '' : '<div style="font-size:12px;color:#94a3b8;margin:4px 2px">' + (hdr || (rows.length + ' منطقة مسجلة في هذا القسم')) + '</div>');
    return H + '<div class="pmZGrid">' + (pre || '') + rows.map(function (z, i) {
      var mm = /مجاورة (\d+)/.exec(z.n || ''), zn2 = mm ? +mm[1] : 0;
      var chip = '';
      var BCL = { housing: 'عمارة', soc_build: 'عمارة', family: 'منزل', soc_homes: 'منزل', homes: 'منزل', prem_housing: 'وحدة', investor: 'قطعة' };
      var _cl = pmLandClass(z.n);
      if (z.__grp && window.PM_SOC_GROUPS && window.PM_SOC_GROUPS[z.n]) _cl = 'soc_build'; /* v497: كارت المجموعة إسكان اجتماعي مش «وحدات سكنية» */
      var _un = /^إسكان عمارات$/.test(z.n) ? 'عمارة' : BCL[_cl];
      var _soc = !!(window.__pmSocCounts || {})[z.n];
      var _bcn = (window.pmBldg && window.pmBldg[z.n]) || (window.pmBldg && window.pmAreaName && window.pmBldg[window.pmAreaName(z.n)]) || (window.__pmSocCounts || {})[z.n]; /* v498: عدد ديارنا مسجّل باسم «مشروع ديارنا» */
      var bc = (_bcn && _un) ? '<div style="font-size:11px;color:#93a7c2;margin-top:2px">' + _bcn.toLocaleString('ar-EG') + ' ' + _un + '' + '</div>' : '';
      /* v496: كارت المجموعة (عماير الحي الأول) كان من غير عدد عمارات — بنجمّع أعداد أجزائه */
      if (!bc && z.__grp && window.PM_SOC_GROUPS && window.PM_SOC_GROUPS[z.n]) {
        var _sg = 0; ((window.PM_SOC_GROUPS[z.n].parts) || []).forEach(function (p) { (p.zones || []).forEach(function (nm) { _sg += ((window.pmBldg || {})[nm] || 0); }); });
        if (_sg) bc = '<div style="font-size:11px;color:#93a7c2;margin-top:2px">' + _sg.toLocaleString('ar-EG') + ' عمارة</div>';
      }
      var _isBld = (_cl === 'soc_build') || /عمارة|عمارات|عماير/.test(z.n);
      var ar = '';
      if (z.a && z.a > 0 && !_isBld) {
        if (/^مجاورة \d+$/.test(z.n)) {
          /* v247: نفس معادلة كارت تفاصيل المنطقة — مجموع مساحات القطع ÷ عددها، مش مساحة المنطقة (اللي فيها شوارع وخدمات) ÷ عدد القطع */
          var _avg = (window.pmAvgArea || {})[z.n];
          if (_avg) ar = '<div style="color:#93a7c2;font-size:11px;margin-top:2px">متوسط القطعة ' + Math.round(_avg).toLocaleString('ar-EG') + ' م²</div>';
        } /* v494: سطر «المساحة» الكلية اتشال من كروت المناطق — قرار المالك: مساحات القطع بس. سطر «متوسط القطعة» فضل لأنه من مساحات القطع. */
      }
      var _ph = zPhotoHead(z.n);
      var _oc = z.__grp ? ('pmSocGroup(\'' + String(z.n).replace(/'/g, '') + '\')') : (window.__pmSocMode ? ('pmSocArea(\'' + String(z.n).replace(/'/g, '') + '\')') : ('premGoZone(' + zo.indexOf(z) + ',\'' + String(z.n).replace(/'/g, '') + '\')'));
      var _ttl = (window.PM_VIEW_LABEL && window.PM_VIEW_LABEL[z.n]) || (window.PM_NAME && window.PM_NAME[z.n]) || z.n;
      var _ic = (/^(prime_plus|villas_srv|villas_unsrv|mid_srv|mid_unsrv|investor)$/.test(_cl)) ? PM_IC.land : PM_CLASS[_cl].ic;
      if (/^فيلات/.test(_ttl)) _ic = PM_CLASS.villas.ic;
      return '<div class="pmZCard' + (_ph ? ' pmZCardPh' : '') + '" style="animation-delay:' + (0.1 + i * 0.07).toFixed(2) + 's,' + (0.1 + i * 0.07).toFixed(2) + 's" onclick="' + _oc + '">' + (_ph || '<div class="pmZMed">' + _ic + '</div>') + '<div class="pmZBody"><div style="font-weight:900;font-size:13px;color:#fff">' + esc(_ttl) + chip + '</div>' + (((window.PM_VIEW_LABEL && window.PM_VIEW_LABEL[z.n]) && window.PM_VIEW_LABEL[z.n] !== z.n) ? '<div style="font-size:9.5px;color:#8ea3bd;margin-top:1px;line-height:1.35">' + esc(z.n) + '</div>' : '') + ar + bc + '<div style="color:#e8c658;font-weight:900;font-size:11px;margin-top:4px">' + PM_CLASS[_cl].rt + '</div><div style="color:#4ade80;font-weight:800;font-size:11.5px;margin-top:5px">◀ اضغط للدخول</div></div></div>' + (z.n === 'عمارات البندق مجاورة 36' ? PM_SOC_MODELS_CARD : '');
    }).join('') + '</div>';
  }
  window.pmZoneFilter = function (k, fn) {
    var zo = window.pmZo || []; var e = document.getElementById('pmZList'); if (!e) return;
    e.innerHTML = pmZoneRows(k, zo, zo.filter(function (z) { return pmCatOf(z.n) === k && (!fn || fn(z)); }));
  };
  /* ==== staging v31: التصنيف الداخلي للمناطق (قرارات المالك ٣ ديسمبر ٣:٤٥م) — قطع أراضي / مولات / مولات تجارية مستقبلية / خدمات / الإسكان الاجتماعي / مصانع ومخازن + الكمبوندات قسم لوحده ==== */
  var PM_GROUPS = { lands_plots: 'قطع أراضي', malls: 'مولات', malls_future: 'مولات تجارية مستقبلية', services: 'خدمات', social: 'الإسكان الاجتماعي', factories: 'مصانع ومخازن', compounds: 'كمبوندات' };
  function pmGroupOf(n) {
    n = n || '';
    if (/كمبوند|ريتاج|مدينة بي جاردن|بي فالي/.test(n)) return 'compounds';
    if (/تجاري مستقبلي|شريط المطار التجاري|خدمات إدارية|خدمات تجارية إدارية/.test(n)) return 'malls_future'; /* «التجاري والإداري كلها تحت اسم مولات تجارية مستقبلية» — ومخفية دلوقتي */
    if (/مول/.test(n)) return 'malls';
    if (/منطقة المصانع|منطقة المخازن/.test(n)) return 'factories';
    if (/عمارات الشرطة|عمارات القاهرة|عمارات الإسكان القومي|عمارات عثمان|عماير عثمان|منطقة 138 عمارة|منطقة الـ 50 عمارة|منطقة 41 عمارة|عماير البندق|عماير الشريف|عمارات الشريف|استكمال عمارات البنا|إسكان عمارات|منازل اجتماعي|^مجاورة 36$/.test(n)) return 'social';
    if (/حديقة|منتزه|مدرسة|مدارس|نادي|مستشفى|مسجد|جامعة|جامعات|معاهد|خدمات|محطة|بنك|البنوك|موقف|مقابر|المينا الجاف|جهاز|^شريط المطار$/.test(n)) return 'services';
    return 'lands_plots';
  }
  window.pmGroupOf = pmGroupOf;

  /* قسم الكمبوندات — قسم مستقل مجمّع بالمطور (تجميعة المالك بلفظه ٣ ديسمبر ~٤:٠٤م) — بطاقات بالاسم والمساحة الرسمية من الكاد وحالة الحدود */
  var PM_DEV_GROUPS = [
    { dev: 'شركة ABC العقارية', logo: 'co-abc.png', fit: 'contain', zones: ['كمبوند جاردن سيتي ١  شركة Abc العقارية', 'كمبوند جاردن سيتي ٢', 'كمبوند جاردن سيتي ٣', 'كمبوند جاردن سيتي ٤', 'مدينة بي جاردن', 'نادي بي فالي - جاردن سيتي'] }, /* نادي بي فالي: نادي رياضي تابع لجاردن سيتي — تحت ABC بطلب المالك مع بقائه في القسم */
    /* كنان: اسم المضلع في الكاد «المجاورة ٥ كمبوند كنان _ شركة ابني» — مطابقة بالاسم مش بتنجح، فبينزل «كمبوندات أخرى». بنطابقه بـ rx (طلب المالك ٦ ديسمبر) */
    { dev: 'شركة ابني', logo: 'co-abni.png', fit: 'contain', zones: ['كمبوند جرين افينو - شركة ابني', 'كمبوند ازاليا'], pts: ['كمبوند كنان (شركة ابني)'], rx: /كنان/ },
    { dev: 'شركة سيدرا', logo: 'co-sidra.png', fit: 'contain', zones: ['كمبوند جوانا - شركة سيدرا', 'كمبوند جوانا اسكوير - شركة سيدرا'] },
    { dev: 'شركة حراء', logo: 'co-hara.png', zones: ['كمبوند ريتاج فيلات - ريتاج ١', 'ريتاج ٢', 'كمبوند ريتاج تشانس', 'كمبوند ريتاج ٤'] }
  ];
  function pmCompDev(n) { var m = /شركة\s+(.+?)\s*$/.exec(n || ''); return m ? m[1] : ''; }
  /* كمبوندات: نقاط القسم المدفوع (data.cmp) — اللوكيشن والملاحة هنا بس، مش في القسم العام */
  window.pmCmpMerge = function (D) {
    var cmp = (D && D.cmp) || []; window.__premCMP = cmp;
    var have = {}; (window.pmPts || []).forEach(function (p) { have[String(p.n).replace(/\s+/g, ' ')] = 1; });
    cmp.forEach(function (c) {
      var nm = 'كمبوند ' + (({ 'فيلات جديد': 'بالم فيو' })[c.n] || c.n);
      if (have[nm] || have[c.n]) return;
      window.pmPts.push({ n: nm, pt: c.pt, sec: 'كمبوندات', _cmp: 1, _raw: c.n });
    });
  };
  window.pmCmpNav = function (raw) {
    var c = (window.__premCMP || []).filter(function (x) { return x.n === raw; })[0];
    if (!c) return;
    window.open('https://www.google.com/maps/search/?api=1&query=' + c.pt[0] + ',' + c.pt[1], '_blank');
  };
  /* المالك ٣ ديسمبر ٤:٤٧م: كارت باسم الشركة، ومن الداخل كروت مشروعاتها — الشركة المستوى الأول والمشروعات جوّاها */

  /* ===== كارت كمبوند موحّد: خريطة الموقع + زر الملاحة — لكل الكمبوندات ===== */
  function pmCmpNorm(t) {
    t = String(t || '').replace(/[\u064b-\u0652\u0640]/g, '');
    t = t.replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
    return t.replace(/\s+/g, ' ').trim();
  }
  window.pmCmpPoint = function (raw) {
    var N = pmCmpNorm(raw), cmp = window.__premCMP || [], best = null, bl = 0;
    cmp.forEach(function (c) {
      var n = pmCmpNorm(c.n);
      if (n === N) { best = c; bl = 1e9; return; }
      if (!bl && (N.indexOf(n) > -1 || n.indexOf(N) > -1) && n.length > bl) { best = c; bl = n.length; }
    });
    if (best) return { pt: best.pt, name: best.n, rec: best };
    var z = (window.pmZo || []).filter(function (q) { return q.n === raw; })[0];
    if (z && z.P && z.P.length) {
      var la = 0, lo = 0; z.P.forEach(function (q) { lo += q[0]; la += q[1]; });
      return { pt: [la / z.P.length, lo / z.P.length], name: raw };
    }
    var lp = (window.pmPts || []).filter(function (q) { return q.n === raw; })[0];
    if (lp && lp.pt) return { pt: lp.pt, name: raw };
    return null;
  };

  /* ===== حدود القطعة من الكاد: مفتاح مطابقة + مركز المضلع + رسم SVG ===== */
  function pmCmpKey(t) {
    var a = pmCmpNorm(t).replace(/^كمبوند /, '').replace(/^مدينه /, '').replace(/^نادي /, '').replace(/\(.*?\)/g, '').replace(/\s*-\s*.*$/, '').replace(/^شركه /, '').replace(/\s+/g, '');
    var V = { '\u0633\u0648\u0643\u0627\u0628\u064a\u062a\u0644': '\u0633\u0648\u0643\u0627\u0628\u064a\u062a\u0627\u0644', '\u0631\u064a\u062a\u0627\u062c\u0641\u064a\u0644\u0627\u062a': '\u0631\u064a\u062a\u0627\u062c1', '\u0631\u064a\u062a\u0627\u062c\u062a\u0634\u0627\u0646\u0633': '\u0631\u064a\u062a\u0627\u062c3' };
    return V[a] || a;
  }
  /* المالك 4 ديسمبر: روتس = مجاورة ٤، كنان = مجاورة ٥ — المضلع المطابق في الكاد باسم المجاورة */
  var PM_CMP_ALIAS = { '\u0631\u0648\u062a\u0633': '\u0645\u062c\u0627\u0648\u0631\u0629 4', '\u0643\u0646\u0627\u0646': '\u0645\u062c\u0627\u0648\u0631\u0629 5' };
  window.pmCmpPoly = function (raw) {
    var K = pmCmpKey(raw), zo = window.pmZo || [], best = null, bl = 0, i0;
    var AN = PM_CMP_ALIAS[K];
    if (AN) { for (i0 = 0; i0 < zo.length; i0++) { var za = zo[i0]; if (za && za.P && za.P.length > 2 && String(za.n).trim() === AN) return za; } }
    for (var i = 0; i < zo.length; i++) {
      var z = zo[i];
      if (!z || !z.P || z.P.length < 3) continue;
      var k = pmCmpKey(z.n);
      if (k === K) return z;
    }
    return best;
  };
  function pmPolyCentroid(P) {
    var la0 = 0, i; for (i = 0; i < P.length; i++) la0 += P[i][1]; la0 = la0 / P.length;
    var kx = 111320 * Math.cos(la0 * Math.PI / 180), ky = 110574, A = 0, cx = 0, cy = 0;
    for (i = 0; i < P.length; i++) {
      var a = P[i], b = P[(i + 1) % P.length];
      var x1 = a[0] * kx, y1 = a[1] * ky, x2 = b[0] * kx, y2 = b[1] * ky;
      var cr = x1 * y2 - x2 * y1; A += cr; cx += (x1 + x2) * cr; cy += (y1 + y2) * cr;
    }
    A = A / 2;
    if (Math.abs(A) < 1e-9) return [la0, P[0][0]];
    return [(cy / (6 * A)) / ky, (cx / (6 * A)) / kx];
  }
  /* v413: الإحداثيات الحقيقية للملاحة — نفس تصحيح الخريطة (٨.٢٥ م شرق، ٢.٣٧ م جنوب) */
  function pmTrue(lat, lon) { var K0 = 111320, cc = Math.cos(lat * Math.PI / 180); return [lat - 2.37 / K0, lon + 8.25 / (K0 * cc)]; }
  /* v415: فهرس إحداثيات المناطق — الحمولة الخفيفة مش فيها مضلعات، فبنجيب مركز المنطقة من ملف صغير */
  window.pmZonePts = null;
  window.pmLoadZonePts = function () {
    if (window.pmZonePts) return Promise.resolve(window.pmZonePts);
    return fetch('zone-pts.json?v=1', { cache: 'force-cache' }).then(function (r) { return r.json(); }).then(function (d) {
      window.pmZonePts = d || {}; return window.pmZonePts;
    }).catch(function () { window.pmZonePts = {}; return window.pmZonePts; });
  };
  window.pmNavHTML = function (P, pt, nm) {
    var c = (P && P.length >= 3) ? pmPolyCentroid(P) : (pt && pt.length === 2 ? [pt[0], pt[1]] : null);
    if (!c && nm && window.pmZonePts) {
      c = window.pmZonePts[nm] || null;
      if (!c && window.__pmRN) { for (var _k in window.__pmRN) { if (window.__pmRN[_k] === nm && window.pmZonePts[_k]) { c = window.pmZonePts[_k]; break; } } }
    }
    if (!c) return '<div style="font-size:11px;color:#fca5a5;margin-top:4px;font-weight:800">ناقص إحداثيات</div>';
    var t = pmTrue(c[0], c[1]);
    var la = t[0].toFixed(6), lo = t[1].toFixed(6);
    var u = 'https://www.google.com/maps/dir/?api=1&destination=' + la + ',' + lo;
    return '<div style="font-size:10.5px;color:#93a7c2;margin-top:4px" dir="ltr">' + la + ' , ' + lo + '</div>'
      + '<button type="button" onclick="event.stopPropagation();window.open(&quot;' + u + '&quot;,&quot;_blank&quot;)" style="margin-top:6px;width:100%;background:linear-gradient(160deg,#e6c36a,#c9a24a);color:#0b1626;font-weight:900;border:0;border-radius:10px;padding:6px 8px;font-size:12px;cursor:pointer">الملاحة </button>';
  };
  window.pmCmpSvg = function (z) {
    var P = z.P, i, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (i = 0; i < P.length; i++) { var p = P[i]; if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    var dx = x1 - x0, dy = y1 - y0, pad = Math.max(dx, dy) * 0.45 + 1e-5;
    var vx0 = x0 - pad, vx1 = x1 + pad, vy0 = y0 - pad, vy1 = y1 + pad;
    var zb = z._bb || null;
    var near = [];
    var zo = window.pmZo || [];
    for (i = 0; i < zo.length; i++) {
      var q = zo[i];
      if (!q || q === z || !q.P || q.P.length < 3) continue;
      var b = q._bb;
      if (!b) {
        var bx0 = 1e9, bx1 = -1e9, by0 = 1e9, by1 = -1e9;
        for (var j = 0; j < q.P.length; j++) { var w = q.P[j]; if (w[0] < bx0) bx0 = w[0]; if (w[0] > bx1) bx1 = w[0]; if (w[1] < by0) by0 = w[1]; if (w[1] > by1) by1 = w[1]; }
        b = q._bb = [bx0, bx1, by0, by1];
      }
      if (b[1] < vx0 || b[0] > vx1 || b[3] < vy0 || b[2] > vy1) continue;
      near.push(q);
      if (near.length > 220) break;
    }
    function pathOf(PP) {
      var s = '';
      for (var k = 0; k < PP.length; k++) s += (k ? 'L' : 'M') + PP[k][0].toFixed(7) + ' ' + (-PP[k][1]).toFixed(7);
      return s + 'Z';
    }
    var bg = near.map(function (q) { return '<path d="' + pathOf(q.P) + '" fill="#1b2f4a" stroke="#35507a" stroke-width="0.8" vector-effect="non-scaling-stroke"/>'; }).join('');
    var main = '<path d="' + pathOf(P) + '" fill="rgba(232,198,88,0.28)" stroke="#e8c658" stroke-width="2.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>';
    return '<svg viewBox="' + vx0.toFixed(7) + ' ' + (-vy1).toFixed(7) + ' ' + (vx1 - vx0).toFixed(7) + ' ' + (vy1 - vy0).toFixed(7) + '" preserveAspectRatio="xMidYMid meet" style="width:100%;height:260px;display:block;background:#0b1626" role="img" aria-label="حدود المشروع">' + bg + main + '</svg>';
  };

  window.pmCmpOpen = function (raw) {
    /* v225: صفحة الكمبوند بتحتاج سجل الكمبوند بس — من غير تحميل بيانات الخريطة الثقيلة */
    if (!(window.__premCMP && window.__premCMP.length)) {
      shell('<div style="' + C + '">جاري تحميل بيانات الكمبوند...</div>', 'كمبوند');
      rpcR('prem_cmp', { p_token: tok }, 12000, 2).then(function (L) {
        window.__premCMP = (L && L.cmp) || [];
        window.pmPts = window.pmPts || [];
        (window.__premCMP || []).forEach(function (c) { window.pmPts.push({ n: 'كمبوند ' + (({ 'فيلات جديد': 'بالم فيو' })[c.n] || c.n), pt: c.pt, sec: 'كمبوندات', _cmp: 1, _raw: c.n }); });
        window.pmCmpOpen(raw);
      }).catch(function (e) { shell(pmFail(e, "pmCmpOpen('" + raw + "')"), 'كمبوند'); });
      return;
    }
    var r = window.pmCmpPoint(raw);
    var nm = String(raw || '').replace(/^كمبوند\s+/, '');
    if (!r) { shell('<div style="' + C + '">مفيش نقطة مسجلة للكمبوند ده.</div>', 'كمبوند ' + esc(nm)); return; }
    var rec = r.rec || {};
    var POLY = window.pmCmpPoly(raw);
    var CEN = POLY ? pmPolyCentroid(POLY.P) : null;
    var la = CEN ? CEN[0] : r.pt[0], lo = CEN ? CEN[1] : r.pt[1];
    var _tt = pmTrue(la, lo); la = _tt[0]; lo = _tt[1];
    var mapUrl = 'https://maps.google.com/maps?q=' + la + ',' + lo + '&z=16&hl=ar&output=embed';
    var navUrl = 'https://www.google.com/maps/dir/?api=1&destination=' + la + ',' + lo;
    var openUrl = 'https://www.google.com/maps/search/?api=1&query=' + la + ',' + lo;
    window.premSnd && window.premSnd('chime');
    /* اللوجو والصور من نفس سجل الكمبوند في data.cmp — مفيش تعديل كود لما تيجي */
    var logo = rec.logo || '';
    var logoH = logo
      ? '<img src="' + esc(logo) + '" alt="لوجو ' + esc(nm) + '" style="width:56px;height:56px;border-radius:14px;object-fit:cover;border:1.5px solid #c9a24a88;background:#0b1626;flex:none">'
      : '<div style="width:56px;height:56px;border-radius:14px;border:1.5px solid #c9a24a88;background:#16273f;color:#e6c36a;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:22px;flex:none">' + esc(String(nm).trim().charAt(0)) + '</div>';
    var DESC = String(rec.desc || rec.description || rec.about || '').trim();
    var descH = DESC ? '<div style="' + C + '"><div style="font-weight:900;color:#e6c36a;font-size:13px;margin-bottom:6px">عن المشروع</div><div style="color:#dbe6f5;font-size:13px;line-height:1.9;white-space:pre-line">' + esc(DESC) + '</div></div>' : '';
    var imgs = (rec.images || []).filter(Boolean);
    window.__pmCmpImgs = imgs;
    var galH = '';
    if (imgs.length) {
      var show = imgs.slice(0, 4);
      galH = '<div style="' + C + '"><div style="font-weight:900;color:#e6c36a;font-size:13px;margin-bottom:8px">صور المشروع (' + imgs.length + ')</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
        show.map(function (u, i) { return '<img src="' + esc(u) + '" alt="صورة ' + (i + 1) + ' — ' + esc(nm) + '" loading="lazy" onclick="window.pmZoom?window.pmZoom(\'' + esc(u) + '\',\'' + esc(nm) + '\'):window.open(\'' + esc(u) + '\')" style="width:100%;height:104px;object-fit:cover;border-radius:12px;border:1px solid #c9a24a55;display:block;cursor:zoom-in">'; }).join('') +
        '</div>' +
        (imgs.length > 4 ? '<button type="button" onclick="window.pmGalList(window.__pmCmpImgs,\'صور كمبوند ' + esc(nm) + '\')" style="' + B2 + ';width:100%;margin-top:8px">شوف كل الصور (' + imgs.length + ')</button>' : '') +
        '</div>';
    } else {
      galH = '<div style="' + C + '"><div style="font-weight:900;color:#e6c36a;font-size:13px;margin-bottom:8px">صور المشروع</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
        [0, 1].map(function () { return '<div style="height:104px;border-radius:12px;border:1px dashed #c9a24a55;background:#101f35;display:flex;align-items:center;justify-content:center;color:#5b708f;font-size:11.5px;font-weight:800">الصور قريباً</div>'; }).join('') +
        '</div></div>';
    }
    shell(
      '<div style="' + C + ';display:flex;align-items:center;gap:12px">' + logoH +
      '<div><div style="font-weight:900;font-size:17px;color:#fff">كمبوند ' + esc(nm) + '</div>' +
      '<div style="color:#93a7c2;font-size:12px;margin-top:4px">' + (POLY ? 'حدود المشروع من الكاد' : 'موقع الكمبوند على الخريطة') + '</div></div></div>' +
      '<div style="' + C + ';padding:8px"><div id="pmCmpMapBox" style="border-radius:14px;overflow:hidden;border:1px solid #c9a24a66;background:#0b1626">' +
      (POLY ? window.pmCmpSvg(POLY) : '<iframe id="pmCmpMapF" onload="try{this.setAttribute(\'data-ok\',\'1\')}catch(e){}" src="' + mapUrl + '" style="width:100%;height:260px;border:0;display:block" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="موقع كمبوند ' + esc(nm) + '"></iframe>') +
      '</div>' +
      (POLY ? '<div style="color:#93a7c2;font-size:11.5px;margin-top:8px;line-height:1.7">المضلع الملون = حدود المشروع من الكاد</div>' + ((POLY.a && POLY.a > 0) ? '<div style="color:#cbd5e1;font-size:11.5px;margin-top:2px">المساحة الرسمية: <span dir="ltr" style="display:inline-block;font-weight:800;color:#e8c658">' + Number(POLY.a).toLocaleString('en-US', { maximumFractionDigits: 1 }) + '</span> م² — من ملف الكاد</div>' : '') : '') +
      '<a target="_blank" rel="noopener" href="' + navUrl + '" style="' + B + ';display:block;text-align:center;text-decoration:none;margin-top:10px">الملاحة إلى الكمبوند </a>' +
      '<a target="_blank" rel="noopener" href="' + openUrl + '" style="' + B2 + ';display:block;text-align:center;text-decoration:none;margin-top:8px">فتح في خرائط جوجل</a>' +
      '</div>' + descH + galH, 'كمبوند ' + nm);
    /* v234: لو خريطة جوجل ما حمّلتش خلال ٥ ثواني، الصندوق يتشال خالص (كان بيظهر مستطيل غامق فاضي) — أزرار الملاحة وفتح الخرائط بتفضل زي ما هي */
    if (!POLY) setTimeout(function () { try { var f = document.getElementById('pmCmpMapF'); if (!f) return; if (f.getAttribute('data-ok') !== '1') { var b = document.getElementById('pmCmpMapBox'); if (b) b.parentNode.removeChild(b); } } catch (e) { } }, 5000);
  };

  /* سكيليتون تحميل — v206 */
  function pmSkel(n) {
    if (!document.getElementById('pmSkelCss')) { var st = document.createElement('style'); st.id = 'pmSkelCss'; st.textContent = '@keyframes pmShim{0%{background-position:-320px 0}100%{background-position:320px 0}}.pmSk{background:linear-gradient(90deg,#13233b 0%,#1d3354 50%,#13233b 100%);background-size:640px 100%;animation:pmShim 1.1s linear infinite;border-radius:14px;border:1px solid #c9a24a33}'; document.head.appendChild(st); }
    var h = '';
    for (var i = 0; i < (n || 4); i++) h += '<div class="pmSk" style="height:74px;margin:10px 0"></div>';
    return '<div style="' + C + ';padding:6px 10px"><div class="pmSk" style="height:16px;width:45%;margin:6px 0 12px"></div>' + h + '</div>';
  }
  window.pmSkel = pmSkel;
  /* v488: تجهيز كروت الكمبوندات في دالة واحدة — شاشة الكمبوندات وعدّاد كارت «كمبوندات» في شاشة الأقسام
     بيستخدموا نفس الحساب، عشان الرقم على الكارت (كان ٢٧) يساوي اللي جوّه فعلاً (٣٣ في ٥ شركات). */
  function pmCmpPlan(zo, ptsIn) {
    /* v490: تسمية الكمبوندين بالكود بتتم هنا مرة واحدة — قبل كده كانت في شاشة الكمبوندات بس،
       فالعدّاد كان يعدّ نقطة زيادة قبل ما الشاشة تفتح (٣٤ على الكارت و٣٣ جوّه). */
    try {
      (zo || []).forEach(function (z) { var _n = (window.__pmRN || {})[z.n]; if (_n) z.n = _n; });
      (ptsIn || []).forEach(function (p) { var _n = (window.__pmRN || {})[p.n]; if (_n) p.n = _n; });
    } catch (eRN) { }
    var seen = {}, zones = [];
    (zo || []).forEach(function (z) { if (pmGroupOf(z.n) === 'compounds' && !seen[z.n]) { seen[z.n] = 1; zones.push(z); } });
    /* نقاط كمبوندات من غير منطقة مسجلة (الأسماء المستبعدة مكررة مع مناطق موجودة) */
    var ALIAS = { 'كمبوند جاردن سيتي 3': 1, 'كمبوند بي جاردن': 1, 'كمبوند جوانا (شركة سيدرا)': 1, 'كمبوند ريتاج فيلات - ريتاج ١': 1 };
    var pts = (ptsIn || []).filter(function (p) { return /كمبوند/.test(p.n) && !ALIAS[p.n] && !seen[p.n]; });
    /* دمج التكرار: أي نقطة اسمها بيطابق منطقة موجودة أو نقطة تانية تتشال — كارت واحد لكل كمبوند */
    var _pn = function (t) {
      var a = pmCmpNorm(t).replace(/^كمبوند /, '').replace(/^مدينه /, '').replace(/^نادي /, '').replace(/\(.*?\)/g, '').replace(/\s*-\s*.*$/, '').replace(/^شركه /, '').replace(/\s+/g, '');
      var V = { 'سوكابيتل': 'سوكابيتال', 'ريتاجفيلات': 'ريتاج1', 'ريتاجتشانس': 'ريتاج3' };
      return V[a] || a;
    };
    pts = pts.filter(function (p) { var a = _pn(p.n); return !zones.some(function (z) { var b = _pn(z.n); return b.indexOf(a) > -1 || a.indexOf(b) > -1; }); });
    var _ps = {}; pts = pts.filter(function (p) { var a = _pn(p.n); if (_ps[a]) return false; _ps[a] = 1; return true; });
    var grouped = {}, groups = [];
    PM_DEV_GROUPS.forEach(function (g) {
      var gz = g.zones.map(function (n) { return zones.filter(function (z) { return z.n === n; })[0]; }).filter(Boolean);
      if (g.rx) zones.forEach(function (z) { if (g.rx.test(z.n) && g.zones.indexOf(z.n) < 0 && gz.indexOf(z) < 0) gz.push(z); });
      var gp = (g.pts || []).map(function (n) { return pts.filter(function (p) { return p.n === n; })[0]; }).filter(Boolean);
      if (g.rx) pts.forEach(function (p) { if (g.rx.test(p.n) && (g.pts || []).indexOf(p.n) < 0 && gp.indexOf(p) < 0) gp.push(p); });
      if (/سيدرا/.test(g.dev)) gp.push({ n: 'لونا دي جوانا', _luna: 1 });
      gz.forEach(function (z) { grouped[z.n] = 1; }); gp.forEach(function (p) { grouped[p.n] = 1; });
      if (!gz.length && !gp.length) return;
      groups.push({ dev: g.dev, logo: g.logo, fit: g.fit, z: gz, p: gp });
    });
    var oz = zones.filter(function (z) { return !grouped[z.n]; });
    oz.sort(function (a, b) { if (/بدون اسم/.test(a.n)) return 1; if (/بدون اسم/.test(b.n)) return -1; return a.n.localeCompare(b.n, 'ar'); });
    var op = pts.filter(function (p) { return !grouped[p.n]; });
    if (oz.length || op.length) groups.push({ dev: 'كمبوندات أخرى', z: oz, p: op, others: true });
    var total = 0; groups.forEach(function (g) { total += g.z.length + g.p.length; });
    return { groups: groups, total: total };
  }
  window.pmCompoundsView = function (di) {
    pmReg(function () { window.pmCompoundsView(); });
    window.__pmView = { f: 'pmCompoundsView', a: [di] };
    premCss(); pmHomeCss(); window.premSnd('chime');
    if (!window.pmZo) {
      shell(pmSkel(6), 'الكمبوندات');
      rpc('prem_cmp', { p_token: tok }).then(function (L) {
        window.pmZo = (L && L.zo) || []; window.pmBldg = {}; window.pmPts = [];
        ((L && L.cmp) || []).forEach(function (c) { window.pmPts.push({ n: 'كمبوند ' + (({ 'فيلات جديد': 'بالم فيو' })[c.n] || c.n), pt: c.pt, sec: 'كمبوندات', _cmp: 1, _raw: c.n }); });
        window.pmCompoundsView();
        return null;
      }).catch(function () {
        /* v230: المسار الاحتياطي بقى يجيب ٧٠ كيلو بدل ملف الخريطة الكامل ٢٫٤ ميجا (نفس اللي كان بيتبني منه: أسماء المناطق، عدد نقط كل اسم، دبابيس الكمبوندات، وسجلات الكمبوندات) */
        rpc('prem_cmp_pts', { p_token: tok }).then(function (D) {
        window.pmZo = (D && D.zo) || []; window.pmBldg = (D && D.bldg) || {}; window.pmPts = (D && D.pts) || [];
        window.pmCmpMerge(D);
        window.pmCompoundsView();
        }).catch(function () { shell('<div style="' + C + '">تعذر تحميل البيانات — جرب تاني</div>', 'الكمبوندات'); });
      });
      return;
    }
    var zo = window.pmZo;
    /* v488: نفس تجهيز الكروت اللي عدّاد الأقسام بيستخدمه — رقم واحد في الاتنين */
    var _plan = pmCmpPlan(zo, window.pmPts || []);
    if (!window.pmZonePts) { window.pmLoadZonePts().then(function () { try { window.pmCompoundsView(); } catch (e0) { } }); }
    function card(z, i, showDev) {
      var dev = showDev ? pmCompDev(z.n) : '', unnamed = /بدون اسم/.test(z.n);
      var ar = (z.a && z.a > 0) ? '<div style="color:#93a7c2;font-size:11.5px;margin-top:3px">المساحة الرسمية: ' + Number(pmAreaOf(z)).toLocaleString('ar-EG', { maximumFractionDigits: 1 }) + ' م²</div>' : '';
      var devH = dev ? '<div style="color:#cbd5e1;font-size:11.5px;margin-top:2px">المطور: ' + esc('شركة ' + dev) + '</div>' : '';
      var st = '';
      var _cph = zPhotoHead(z.n);
      return '<div class="pmZCard' + (_cph ? ' pmZCardPh' : '') + '" style="animation-delay:' + (0.1 + i * 0.07).toFixed(2) + 's,' + (0.1 + i * 0.07).toFixed(2) + 's" onclick="premGoZone(' + zo.indexOf(z) + ',\'' + String(z.n).replace(/'/g, '') + '\')">' + (_cph || '<div class="pmZMed">' + PM_CLASS.compounds.ic + '</div>') + '<div class="pmZBody"><div style="font-weight:900;font-size:13px;color:#fff">' + esc(z.n) + '</div>' + devH + ar + st + (unnamed ? '' : '<div style="color:#4ade80;font-weight:800;font-size:11.5px;margin-top:5px">◀ اضغط للموقع</div>') + window.pmNavHTML(z.P, null, z.n) + '</div></div>';
    }
    function ptCard(p, i, showDev) {
      var dev = showDev ? pmCompDev(p.n) : '';
      var _kn = /كنان/.test(p.n), _lu = !!p._luna; return '<div class="pmZCard" style="animation-delay:' + (0.1 + i * 0.07).toFixed(2) + 's,' + (0.1 + i * 0.07).toFixed(2) + 's"' + ' onclick="window.pmCmpOpen(\'' + String(p._raw || p.n).replace(/'/g, '') + '\')"' + '><div class="pmZMed">' + PM_CLASS.compounds.ic + '</div><div style="font-weight:900;font-size:13px;color:#fff">' + esc(p.n) + '</div>' + (dev ? '<div style="color:#cbd5e1;font-size:11.5px;margin-top:2px">المطور: ' + esc('شركة ' + dev) + '</div>' : '') + '<div style="color:#4ade80;font-weight:800;font-size:11.5px;margin-top:5px">◀ الموقع والملاحة</div>' + window.pmNavHTML(null, p.pt, p.n) + '</div>';
    }
    var groups = _plan.groups, total = _plan.total;
    /* المستوى الأول: كارت لكل شركة */
    if (typeof di !== 'number' || !groups[di]) {
      var coCards = groups.map(function (g, i) {
        var n = g.z.length + g.p.length;
        return '<div class="pmZCard" style="animation-delay:' + (0.1 + i * 0.07).toFixed(2) + 's,' + (0.1 + i * 0.07).toFixed(2) + 's" onclick="window.pmCompDev(' + i + ')"><div class="pmZMed" style="overflow:hidden;padding:0">' + (g.logo ? '<img src="' + esc(g.logo) + '" alt="' + esc(g.dev) + '" style="width:100%;height:100%;object-fit:' + (g.fit === 'contain' ? 'contain;padding:5px;box-sizing:border-box' : 'cover') + ';border-radius:50%;display:block">' : (g.others ? PM_CLASS.compounds.ic : PM_IC.dev || PM_CLASS.compounds.ic)) + '</div><div style="font-weight:900;font-size:13.5px;color:#fff">' + esc(g.dev) + '</div><div style="color:#e6c36a;font-weight:800;font-size:11.5px;margin-top:4px">' + n + ' كمبوند</div><div style="color:#4ade80;font-weight:800;font-size:11.5px;margin-top:5px">◀ اضغط للمشروعات</div></div>';
      }).join('');
      shell('<div style="' + C + '"><div style="font-weight:900">الكمبوندات</div><div style="font-size:12px;color:#cbd5e1">' + total + ' كمبوند مسجل في ' + groups.length + (groups.length === 1 ? ' شركة' : ' شركات') + ' — المساحات الرسمية</div></div>' +
        '<div class="pmZGrid" style="margin-top:10px">' + coCards + '</div>' +
        '<div style="' + C + ';margin-top:10px"><button onclick="premCats()" style="' + B2 + ';width:100%">رجوع للأقسام</button></div>', 'الكمبوندات');
      return;
    }
    /* المستوى الثاني: مشروعات الشركة المختارة */
    var G = groups[di];
    shell('<div style="' + C + ';display:flex;align-items:center;justify-content:space-between;gap:8px"><div style="min-width:0"><div style="font-weight:900">' + esc(G.dev) + '</div><div style="font-size:12px;color:#cbd5e1">' + (G.z.length + G.p.length) + ' كمبوند — المساحات الرسمية</div></div><button onclick="pmBackBtn()" style="' + B2 + ';flex:none">رجوع للشركات</button></div>' +
      '<div class="pmZGrid" style="margin-top:10px">' + G.z.map(function (z, i) { return card(z, i, !!G.others); }).join('') + G.p.map(function (p, i) { return ptCard(p, i, !!G.others); }).join('') + '</div>' +
      '<div style="' + C + ';margin-top:10px"><button onclick="pmBackBtn()" style="' + B2 + ';width:100%">رجوع للشركات</button></div>', G.dev);
  };
  window.pmCompDev = function (i) { window.pmCompoundsView(i); };
  /* كمبوند كنان — شركة ابني: صفحة المشروع من الملف الفني (٣ ديسمبر) — عرض فقط: لا أسعار ولا مساحات مخترعة */
  /* ٥:٥٦م: المخطط العام يفتح الصفحة + قسم الموقع + معرض بشرائح بحركة خفيفة */
  var PM_KENAN_SLIDES = [
    ['img/kenan/p1.jpg', 'المخطط العام للمشروع'],
    ['img/kenan/p2.jpg', 'توزيع الأحياء'],
    ['img/kenan/k1.jpg', 'واجهة المشروع'],
    ['img/kenan/k2.jpg', 'المبنى من الشارع'],
    ['img/kenan/k3.jpg', 'البلكونة — منظر على الحديقة'],
    ['img/kenan/k4.jpg', 'منظر من البلكونة']
  ];
  window.pmKDots = function (i) {
    var lg = document.getElementById('pmKLeg'); if (lg) lg.style.display = (i === 1) ? 'block' : 'none';
    var d = document.querySelectorAll('#pmKDots span');
    for (var k = 0; k < d.length; k++) { d[k].style.background = (k === i) ? '#e6c36a' : '#3b4a63'; d[k].style.width = (k === i) ? '18px' : '7px'; }
  };
  window.pmKGo = function (i) {
    var s = document.getElementById('pmKSl'); if (!s) return;
    var sl = s.querySelectorAll('[data-ks]'); if (!sl[i]) return;
    s.scrollTo({ left: sl[i].offsetLeft - s.offsetLeft, behavior: 'smooth' });
    window.pmKDots(i);
  };
  window.pmKenan = function () {
    pmReg(function () { window.pmKenan(); });
    window.premSnd('chime');
    var HR = 'font-weight:900;color:#e6c36a;font-size:13.5px;margin:0 0 9px';
    var RW = 'display:flex;justify-content:space-between;align-items:flex-start;gap:10px;font-size:12.5px;padding:6px 0;border-bottom:1px dashed #c9a24a33';
    function row(k, v) { return '<div style="' + RW + '"><span style="color:#cbd5e1">' + k + '</span><span style="font-weight:800;color:#fff;text-align:left">' + v + '</span></div>'; }
    function chip(t, c) { return '<span style="display:inline-block;background:' + (c || '#1d3354') + ';color:' + (c ? '#12233a' : '#e2e8f0') + ';border:1px solid ' + (c ? 'transparent' : '#c9a24a44') + ';border-radius:999px;padding:5px 10px;margin:3px 0 0 4px;font-size:12px;font-weight:800">' + t + '</span>'; }
    function sub(t) { return '<div style="font-weight:900;color:#e6c36a;font-size:12.5px;margin:10px 0 5px">' + t + '</div>'; }
    var AMEN = ['كلوب هاوس', 'ميني جولف', 'ممشى ومسار جري', 'مسارات دراجات وتزلج', 'منطقة رياضات خارجية', 'يوجا وتأمل', 'حديقة زن', 'منطقة قراءة', 'مناطق عائلية وبيك نيك وشوي', 'مناطق أطفال', 'بروميناد', 'مسطحات مائية (غير مخصصة للسباحة)', 'مول تجاري'];
    var NEAR = ['طريق سوهاج / القاهرة الغربي', 'الحزام الأخضر', 'ميدان ابني', 'منطقة الخدمات', 'جامعة سوهاج', 'جامعة الأزهر', 'مستشفى مبرة', 'مجمع البنوك', 'مدارس دولية', 'مطار سوهاج الدولي', 'مجمع سكني تابع للوزارة'];
    var slides = PM_KENAN_SLIDES.map(function (g, i) {
      return '<div data-ks="' + i + '" style="flex:0 0 100%;scroll-snap-align:start">' +
        '<img src="' + g[0] + '" alt="' + esc(g[1]) + '"' + (i > 2 ? ' loading="lazy"' : '') + ' onclick="pmZoom(\'' + g[0] + '\',\'' + esc(g[1]) + '\')" style="width:100%;height:200px;object-fit:cover;background:#0b1626;border-radius:12px;border:1px solid #c9a24a66;display:block">' +
        '<div style="font-size:11.5px;color:#cbd5e1;margin-top:6px;min-height:16px">' + g[1] + '</div></div>';
    }).join('');
    var dots = PM_KENAN_SLIDES.map(function (g, i) {
      return '<span onclick="pmKGo(' + i + ')" style="display:inline-block;height:7px;width:' + (i === 0 ? '18px' : '7px') + ';border-radius:999px;background:' + (i === 0 ? '#e6c36a' : '#3b4a63') + ';margin:0 3px;cursor:pointer;transition:width .25s ease,background .25s ease"></span>';
    }).join('');
    shell(
      '<img src="img/kenan/p1.jpg" alt="المخطط العام لكمبوند كنان" onclick="pmZoom(\'img/kenan/p1.jpg\',\'المخطط العام\')" style="width:100%;border-radius:16px;border:1.5px solid #c9a24a77;display:block;margin:10px 0 0">' +
      '<div style="font-size:11px;color:#94a3b8;margin-top:5px;text-align:center">المخطط العام — مبدئي وقابل للتعديل</div>' +
      '<div style="' + C + '"><div style="font-weight:900;font-size:17px;color:#fff">كمبوند كنان</div><div style="color:#e6c36a;font-weight:800;font-size:12.5px;margin-top:3px">شركة ابني</div><div style="color:#cbd5e1;font-size:11.5px;margin-top:6px">مشروع سكني متكامل على 60.25 فدان</div></div>' +

      '<div style="' + C + '"><div style="' + HR + '">بيانات المشروع</div>' +
      row('إجمالي المساحة', '253,065 م² (60.25 فدان)') +
      row('الأرض السكنية', '233,065 م² (55.49 فدان)') +
      row('نسبة البناء السكني', '16%') +
      row('المساحات المفتوحة', '84% لاندسكيب وطرق وجراجات سطحية') +
      row('أرض الخدمات', '20,000 م² — كلوب هاوس وتجاري وإداري') +
      row('الأحياء', 'فيلات · بارك · شرق · جنوب') +
      row('البوابات', '2') +
      row('عرض الطرق', '23 / 27 / 30 م') +
      row('الارتفاعات', 'شقق G+5 · تاون هاوس G+1.5 · فيلات مستقلة G+1.25') +
      '</div>' +

      '<div style="' + C + '"><div style="' + HR + '">الموقع</div>' +
      '<img src="img/kenan/p3.jpg" alt="خريطة موقع كمبوند كنان" loading="lazy" onclick="pmZoom(\'img/kenan/p3.jpg\',\'خريطة الموقع\')" style="width:100%;border-radius:12px;border:1px solid #c9a24a66;display:block">' +
      '<div style="font-size:12px;color:#cbd5e1;margin:9px 0 3px">على طريق سوهاج / القاهرة الغربي، وقريب من:</div>' +
      '<div>' + NEAR.map(function (x) { return chip(x); }).join('') + '</div>' +
      '</div>' +

      '<div style="' + C + '"><div style="' + HR + '">الخدمات والمرافق</div><div>' + AMEN.map(function (x) { return chip(x); }).join('') + '</div></div>' +

      '<div style="' + C + '"><div style="' + HR + '">الوحدات</div>' +
      sub('فيلات مستقلة — روف 67 م²') +
      row('فيلا SA1', 'المساحة 235 م² · غرف 4') +
      row('فيلا SA2', 'المساحة 260 م² · غرف 5 · حمامات 4') +
      sub('تاون هاوس — أرضي وأول وروف') +
      row('تاون هاوس TA', 'المساحة 180 إلى 185 م² · غرف 4 · حمامات 4') +
      row('تاون هاوس TB', 'المساحة 220 إلى 225 م² · غرف 4 · حمامات 5') +
      sub('شقق Type A') +
      row('المساحات', '65 م² (غرفة) · 97 · 115 · 120 · 125 م² (غرفتين)') +
      row('ملاحظة', 'لا توجد وحدات 3 غرف في Type A') +
      sub('شقق Type C') +
      row('المساحات', '110 و115 م² (غرفتين)') +
      row('كبيرة', '150 م² (3 غرف · 3 حمامات)') +
      sub('شقق Type B') +
      row('الحالة', '<span style="color:#fbbf24;font-weight:800">بانتظار ملف الوحدات — لا تُعرض مساحات قبل وصوله</span>') +
      '</div>' +

      '<div style="' + C + ';background:#1a2c1f;border-color:#4ade8055"><div style="font-size:11.5px;color:#a7f3d0;line-height:1.7">المخطط العام في الملف الفني مبدئي وقابل للتعديل أثناء التطوير التصميمي. الأحياء والخدمات معروضة كما وردت في الملف.</div></div>' +

      '<div style="' + C + '"><div style="' + HR + '">صور المشروع</div>' +
      '<div id="pmKSl" dir="ltr" style="display:flex;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;gap:10px;scrollbar-width:none;border-radius:12px">' + slides + '</div>' +
      '<div id="pmKDots" style="text-align:center;margin-top:9px;line-height:1">' + dots + '</div>' +
      '<div id="pmKLeg" style="text-align:center;margin-top:8px;display:none">' + chip('فيلات', '#d9bd85') + chip('بارك', '#e8aebd') + chip('شرق', '#8fbf6a') + chip('جنوب', '#9c5b48') + '</div>' +
      '<div style="font-size:11px;color:#94a3b8;text-align:center;margin-top:6px">اسحب لليسار أو اضغط النقط — اضغط أي صورة تشوفها بحجمها الكامل</div>' +
      '</div>' +

      '<div style="' + C + ';margin-top:10px"><button onclick="pmBackBtn()" style="' + B2 + ';width:100%">رجوع للشركات</button></div>'
      , 'كمبوند كنان');
    setTimeout(function () {
      var s = document.getElementById('pmKSl'); if (!s) return;
      var t = null;
      s.addEventListener('scroll', function () {
        if (t) return;
        t = requestAnimationFrame(function () { t = null; window.pmKDots(Math.round(s.scrollLeft / Math.max(1, s.clientWidth))); });
      }, { passive: true });
    }, 60);
  };


  /* لونا دي جوانا — شركة سيدرا: صفحة من ملفات المطور (٣ ديسمبر) — بدون أي رقم: لا مساحات ولا أسعار ولا مواقع */
  var PM_LUNA_SLIDES = [
    ['img/luna/l1.jpg', 'المخطط العام'],
    ['img/luna/l2.jpg', 'ليك فيو جيت — الدور الأرضي'],
    ['img/luna/l3.jpg', 'ليك فيو مول — الدور الأرضي'],
    ['img/luna/l4.jpg', 'ستاند ألون — الدور الأرضي'],
    ['img/luna/l5.jpg', 'توين — الدور الأرضي'],
    ['img/luna/l6.jpg', 'بدروم الستاند ألون — حمام سباحة، جيم داخلي وخارجي، منطقة شواء، منطقة ألعاب، غرفة ألعاب وسينما']
  ];
  window.pmLuna = function () {
    pmReg(function () { window.pmLuna(); });
    window.premSnd('chime');
    var HR = 'font-weight:900;color:#e6c36a;font-size:13.5px;margin:0 0 9px';
    function chip(t) { return '<span style="display:inline-block;background:#1d3354;color:#e2e8f0;border:1px solid #c9a24a44;border-radius:999px;padding:5px 10px;margin:3px 0 0 4px;font-size:12px;font-weight:800">' + t + '</span>'; }
    var MODELS = ['ليك فيو جيت', 'ليك فيو مول', 'ستاند ألون', 'توين'];
    var BSMT = ['حمام سباحة', 'جيم', 'جيم مفتوح', 'منطقة شواء', 'منطقة ألعاب', 'غرفة ألعاب فيديو وسينما', 'غرفة تغيير ملابس'];
    var slides = PM_LUNA_SLIDES.map(function (g, i) {
      return '<div data-ks="' + i + '" style="flex:0 0 100%;scroll-snap-align:start">' +
        '<img src="' + g[0] + '" alt="' + esc(g[1]) + '"' + (i > 0 ? ' loading="lazy"' : '') + ' onclick="pmZoom(\'' + g[0] + '\',\'' + esc(g[1]) + '\')" style="width:100%;height:260px;object-fit:contain;background:#f7f5f2;border-radius:12px;border:1px solid #c9a24a66;display:block">' +
        '<div style="font-size:11.5px;color:#cbd5e1;margin-top:6px;min-height:16px;line-height:1.6">' + g[1] + '</div></div>';
    }).join('');
    var dots = PM_LUNA_SLIDES.map(function (g, i) {
      return '<span onclick="pmKGo(' + i + ')" style="display:inline-block;height:7px;width:' + (i === 0 ? '18px' : '7px') + ';border-radius:999px;background:' + (i === 0 ? '#e6c36a' : '#3b4a63') + ';margin:0 3px;cursor:pointer;transition:width .25s ease,background .25s ease"></span>';
    }).join('');
    shell(
      '<img src="img/luna/l1.jpg" alt="المخطط العام للونا دي جوانا" onclick="pmZoom(\'img/luna/l1.jpg\',\'المخطط العام\')" style="width:100%;border-radius:16px;border:1.5px solid #c9a24a77;display:block;margin:10px 0 0">' +
      '<div style="font-size:11px;color:#94a3b8;margin-top:5px;text-align:center">المخطط العام</div>' +
      '<div style="' + C + '"><div style="font-weight:900;font-size:17px;color:#fff">لونا دي جوانا</div><div style="color:#e6c36a;font-weight:800;font-size:12.5px;margin-top:3px">شركة سيدرا</div><div style="color:#cbd5e1;font-size:11.5px;margin-top:6px;line-height:1.7">مشروع فلل ضمن كمبوند جوانا من سيدرا، بأربعة نماذج</div></div>' +
      '<div style="' + C + '"><div style="' + HR + '">النماذج</div><div>' + MODELS.map(chip).join('') + '</div>' +
      '<div style="font-size:12px;color:#cbd5e1;margin-top:10px;line-height:1.8">المخططات تشمل البدروم والأرضي والأول والثاني، وليك فيو كمان الثالث والسطح.</div></div>' +
      '<div style="' + C + '"><div style="' + HR + '">بدروم الستاند ألون</div><div>' + BSMT.map(chip).join('') + '</div></div>' +
      '<div style="' + C + ';background:#2a2412;border-color:#fbbf2466"><div style="font-size:12.5px;color:#fbbf24;font-weight:800;line-height:1.8">البيانات التفصيلية (المساحات والأسعار وخطة السداد) بانتظارها من المطور</div></div>' +
      '<div style="' + C + '"><div style="' + HR + '">المخططات</div>' +
      '<div id="pmKSl" dir="ltr" style="display:flex;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;gap:10px;scrollbar-width:none;border-radius:12px">' + slides + '</div>' +
      '<div id="pmKDots" style="text-align:center;margin-top:9px;line-height:1">' + dots + '</div>' +
      '<div style="font-size:11px;color:#94a3b8;text-align:center;margin-top:6px">اسحب أو اضغط النقط — اضغط أي صورة تشوفها بحجمها الكامل</div></div>' +
      '<div style="' + C + ';margin-top:10px"><button onclick="pmBackBtn()" style="' + B2 + ';width:100%">رجوع للشركات</button></div>'
      , 'لونا دي جوانا');
    setTimeout(function () {
      var s = document.getElementById('pmKSl'); if (!s) return; var t = null;
      s.addEventListener('scroll', function () { if (t) return; t = requestAnimationFrame(function () { t = null; window.pmKDots(Math.round(s.scrollLeft / Math.max(1, s.clientWidth))); }); }, { passive: true });
    }, 60);
  };

  /* v280 (staging): تجميع كروت القسم الذهبي في أربع مجموعات — أراضي / منازل / فيلات / إسكان اجتماعي (طلب المالك ٨ ديسمبر) */
  var PM_GROUPS = [
    { k: 'g_land', t: 'الأراضي', d: 'قطع أراضي — كل التصنيفات', cls: ['prime_plus', 'villas_srv', 'villas_unsrv', 'mid_srv', 'mid_unsrv', 'investor'], ic: PM_IC.land },
    { k: 'g_home', t: 'المنازل', d: 'منازل وبيوت ومنازل الإسكان الاجتماعي', cls: ['homes', 'family', 'soc_homes', 'housing'], ic: PM_CLASS.homes.ic },
    { k: 'g_villa', t: 'الفيلات', d: 'فيلات ومشروعات الفيلات', cls: ['villas'], ic: PM_CLASS.villas_srv.ic }, /* 11 ديسمبر: الإسكان المتميز مكانه في وحدات الإسكان مش الفيلات */
    { k: 'g_soc', t: 'وحدات الإسكان', d: 'الإسكان الاجتماعي بأقسامه + الإسكان المتميز + المستثمر الصغير', cls: ['soc_build'], ic: PM_CLASS.soc_build.ic }
  ];
  function pmGroupCards(byC) {
    return PM_GROUPS.map(function (g, i) {
      var n = 0; g.cls.forEach(function (c) { n += (byC[c] || []).length; });
      return '<div class="pmCat" style="animation-delay:' + (i * 0.1) + 's,' + (i * 0.3) + 's" onclick="pmGroupView(\'' + g.k + '\')"><div class="pmRing2c">' + g.ic + '</div><div style="font-weight:900;font-size:17px;color:#f2e3ac;line-height:1.6">' + g.t + '</div><div style="font-size:11px;color:#93a7c2;margin-top:3px">' + g.d + '</div><div style="margin-top:7px;font-size:12px;font-weight:900;color:#e6c36a">' + n + ' منطقة</div></div>';
    }).join('');
  }
  /* v295: شجرة الأراضي ٣ مستويات — تصنيف ← قسم (مرفق/غير مرفق) ← مناطق ← القطعة على الخريطة (طلب المالك ٨ ديسمبر ١٠:٥٧م) */
  var PM_LAND_GRADE_OF = { t1s: 'أكثر تميّزاً', t1u: 'أكثر تميّزاً', t2s: 'متميّزة', t2u: 'متميّزة', t3s: 'متوسّط', t3u: 'متوسّط' };
  window.pmLandBack = function (id) {
    var g = PM_LAND_GRADE_OF[id];
    if (g) {
      if (window.__pmUpTo) { window.__pmUpTo('pmLandGrade(', function () { window.pmLandGrade(g); }); return; }
      window.pmLandGrade(g); return;
    }
    if (window.__pmUpTo) { window.__pmUpTo('pmLandGrades(', function () { window.pmLandGrades(); }); return; }
    window.pmLandGrades();
  };
  window.pmLandGrades = function () {
    pmReg(function () { window.pmLandGrades(); });
    window.__pmView = { f: 'pmLandGrades', a: [] };
    window.premSnd('chime');
    shell('<div style="' + C + '"><div style="font-weight:900">الأراضي</div><div style="font-size:12px;color:#cbd5e1">اختار التصنيف — جوه كل تصنيف أقسامه (مرفق / غير مرفق)</div></div>' +
      '<div id="pmZList" style="margin-top:8px"><div class="pmSkel" style="' + C + '">بيتم تحميل بيانات المناطق…</div></div>' +
      '<div style="' + C + ';margin-top:8px"><button onclick="premCats()" style="' + B2 + ';width:100%">رجوع للأقسام</button></div>', 'الأراضي');
    pmZonesLight().then(function (D) {
      var zo = (D && D.zo) || [], T = pmLandTable(zo), e = document.getElementById('pmZList'); if (!e) return;
      var grades = ['أكثر تميّزاً', 'متميّزة', 'متوسّط', 'أراضي بيت الوطن'];
      var html = grades.map(function (g, i) {
        var rows = T.filter(function (c) { return c.g === g; }), seen = {}, n = 0;
        rows.forEach(function (c) { c.zs.forEach(function (z) { if (seen[z.n]) return; seen[z.n] = 1; n++; }); });
        var sub = rows.length > 1 ? ('أقسامه: ' + rows.map(function (c) { return c.t; }).join(' + ')) : 'كل اسم منطقة/قطعة في كارت لوحده';
        if (g === 'متوسّط') sub += ' — الأرض بنظامين: الاجتماعي والمتوسط';
        return '<div class="pmCat" style="animation-delay:' + (i * 0.1) + 's,' + (i * 0.3) + 's" onclick="pmLandGrade(\'' + g + '\')"><div class="pmRing2c">' + PM_IC.land + '</div><div style="font-weight:900;font-size:17px;color:#f2e3ac;line-height:1.6">' + g + '</div><div style="font-size:11.5px;color:#93a7c2;margin-top:3px;line-height:1.7">' + sub + '</div><div style="margin-top:7px;font-size:12px;font-weight:900;color:#e6c36a">' + n + ' منطقة</div></div>';
      }).join('');
      e.innerHTML = '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;margin-top:6px;align-items:stretch">' + html + '</div>';
    }).catch(function (er) { var el = document.getElementById('pmZList'); if (el) el.innerHTML = pmFail(er, 'pmLandGrades'); });
  };
  window.pmLandGrade = function (g) {
    pmReg(function () { window.pmLandGrade(g); });
    window.__pmView = { f: 'pmLandGrade', a: [g] };
    window.premSnd('chime');
    if (g === 'أراضي بيت الوطن') { window.pmLandListView('watan'); return; }
    shell('<div style="' + C + '"><div style="font-weight:900">' + g + '</div><div style="font-size:12px;color:#cbd5e1">أقسام التصنيف — مرفق وغير مرفق</div></div>' +
      '<div id="pmZList" style="margin-top:8px"><div class="pmSkel" style="' + C + '">بيتم تحميل بيانات المناطق…</div></div>' +
      '<div style="' + C + ';margin-top:8px"><button onclick="pmLandGrades()" style="' + B2 + ';width:100%">رجوع للأراضي</button></div>', g);
    pmZonesLight().then(function (D) {
      var zo = (D && D.zo) || [], T = pmLandTable(zo).filter(function (c) { return c.g === g; }), e = document.getElementById('pmZList'); if (!e) return;
      var html = T.map(function (c, i) {
        var pieces = 0; c.zs.forEach(function (z) { pieces += (window.pmBldg && window.pmBldg[z.n]) ? window.pmBldg[z.n] : 0; });
        return '<div class="pmCat" style="animation-delay:' + (i * 0.1) + 's,' + (i * 0.3) + 's" onclick="pmLandListView(\'' + c.id + '\')"><div class="pmRing2c">' + PM_IC.land + '</div><div style="font-weight:900;font-size:16px;color:#f2e3ac;line-height:1.6">' + c.t + '</div><div style="font-size:11px;color:#93a7c2;margin-top:3px">' + c.d + '</div>' + (c.note ? '<div style="font-size:10.5px;color:#e6c36a;margin-top:4px">' + c.note + '</div>' : '') + '<div style="margin-top:7px;font-size:12px;font-weight:900;color:#e6c36a">' + c.zs.length + ' منطقة — ' + pieces + ' قطعة</div></div>';
      }).join('');
      e.innerHTML = '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;margin-top:6px">' + html + '</div>';
    }).catch(function (er) { var el = document.getElementById('pmZList'); if (el) el.innerHTML = pmFail(er, 'pmLandGrade(\'' + g + '\')'); });
  };
  /* v296: مولات تجارية — شريط المطار التجاري أول عنصر (قرار المالك ٨ ديسمبر ١١:٠٦م) */
  function pmMallZones(zo) {
    var seen = {}, out = [];
    zo.forEach(function (z) {
      var g = pmGroupOf(z.n);
      if (g !== 'malls' && g !== 'malls_future') return;
      if (seen[z.n]) return; seen[z.n] = 1; out.push(z);
    });
    out.sort(function (a, b) {
      var A = /شريط المطار التجاري/.test(a.n) ? 0 : 1, B = /شريط المطار التجاري/.test(b.n) ? 0 : 1;
      return A - B;
    });
    return out;
  }
  window.pmMallsView = function () {
    pmReg(function () { window.pmMallsView(); });
    window.__pmView = { f: 'pmMallsView', a: [] };
    window.premSnd('chime');
    shell('<div style="' + C + '"><div style="font-weight:900">مولات تجارية</div><div style="font-size:12px;color:#cbd5e1">المولات والشرائط التجارية — المساحات من الكاد</div></div>' +
      '<div id="pmZList" style="margin-top:8px"><div class="pmSkel" style="' + C + '">بيتم تحميل بيانات المناطق…</div></div>' +
      '<div style="' + C + ';margin-top:8px"><button onclick="premCats()" style="' + B2 + ';width:100%">رجوع للأقسام</button></div>', 'مولات تجارية');
    pmZonesLight().then(function (D) {
      var zo = (D && D.zo) || [], e = document.getElementById('pmZList'); if (!e) return;
      var list = pmMallZones(zo).filter(function (z) { return !/رقم ناقص|تجاري مستقبلي/.test(z.n); });
      if (!window.pmZonePts) { window.pmLoadZonePts().then(function () { try { window.pmMallsView(); } catch (e0) { } }); }
      var _card = function (z, i) {
        var a = (z.a !== null && z.a !== undefined && z.a !== '' && isFinite(+z.a) && +z.a > 0) ? (Math.round(+z.a).toLocaleString('en-US') + ' م²') : 'مساحة غير محسوبة';
        var cnt = (window.pmBldg && window.pmBldg[z.n]) ? (window.pmBldg[z.n] + ' قطعة') : 'مفيش قطع مسجلة';
        return '<div class="pmCat" style="animation-delay:' + (0.05 + i * 0.03).toFixed(2) + 's,.8s" onclick="premGoZone(' + zo.indexOf(z) + ',\'' + z.n + '\')"><div class="pmRing2c">' + PM_IC.shop + '</div><div style="font-weight:900;font-size:14px;color:#f2e3ac;line-height:1.6">' + z.n + '</div><div style="font-size:11px;color:#93a7c2;margin-top:3px">' + a + ' — ' + cnt + '</div>' + window.pmNavHTML(z.P, null, z.n) + '</div>';
      };
      var _grid = function (arr) { return '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;margin-top:6px">' + arr.map(_card).join('') + '</div>'; };
      /* v495 (ملاحظات المراجعة ١٤ ديسمبر): المولات كانت ١٢٢ كارت خام مرة واحدة، وفيهم أسماء كاد داخلية للعميل.
         بنخفي «رقم ناقص» و«تجاري مستقبلي»، ونجمّع بالحي (اسم المنطقة فيه الحي أصلاً)، وشريط المطار يفضل الأول. */
      var _ORD = ['الاول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'];
      var _bk = {}, _free = [];
      list.forEach(function (z) {
        var m = /الحي (الاول|الثاني|الثالث|الرابع|الخامس|السادس|السابع|الثامن|التاسع|العاشر)/.exec(z.n);
        if (!m) { _free.push(z); return; }
        (_bk[m[1]] = _bk[m[1]] || []).push(z);
      });
      var _hdr = function (t, n) { return '<div style="font-size:12px;font-weight:900;color:#e6c36a;margin:12px 2px 2px">' + t + ' <span style="font-size:11px;color:#93a7c2;font-weight:400">— ' + n + ' مول</span></div>'; };
      var html = _free.length ? _grid(_free) : '';
      _ORD.forEach(function (d) { if (_bk[d] && _bk[d].length) html += _hdr('الحي ' + d, _bk[d].length) + _grid(_bk[d]); });
      e.innerHTML = html;
    }).catch(function (er) { var el = document.getElementById('pmZList'); if (el) el.innerHTML = pmFail(er, 'pmMallsView'); });
  };
  /* v301: القسم الحقيقي للمنطقة من شجرة الأراضي (مرفق / غير مرفق) — عشان وصف المنطقة على الخريطة مايخالفش الكارت اللي المستخدم دخل منه */
  window.pmZoneSection = function (n) {
    try {
      var zo = window.pmZo || []; if (!zo.length) return null;
      var T = pmLandTable(zo);
      for (var i = 0; i < T.length; i++) {
        if (T[i].zs.some(function (z) { return z.n === n; })) return { g: T[i].g, t: T[i].t };
      }
    } catch (e) { }
    return null;
  };
  /* v311: الاسمين الجديدين — القديم بقى «المستثمر الصغير» والجديد بقى «شريط المستثمر الصغير» (أسماء العرض بس، الداتا زي ما هي) */
  window.pmInvestorView = function () {
    pmReg(window.pmInvestorView);
    window.__pmView = { f: 'pmInvestorView', a: [] };
    window.premSnd('chime');
    var zo = window.pmZo || [];
    var L = [{ t: 'المستثمر الصغير', zn: 'المستثمر الصغير القديم' }, { t: 'شريط المستثمر الصغير', zn: 'المستثمر الصغير الجديد' }];
    shell('<div style="' + C + '"><div style="font-weight:900">وحدات الإسكان — المستثمر الصغير</div><div style="font-size:12px;color:#cbd5e1">كارتين: القديم والجديد (الأسماء في الداتا زي ما هي)</div></div>' +
      '<div id="pmZList" style="margin-top:8px"></div>' +
      '<div style="' + C + ';margin-top:9px"><button onclick="pmGroupView(\'g_soc\')" style="' + B2 + ';width:100%">رجوع</button></div>', 'المستثمر الصغير');
    var e = document.getElementById('pmZList'); if (!e) return;
    e.innerHTML = '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;margin-top:10px">' + L.map(function (h, i) {
      var zz = zo.filter(function (z) { return z.n === h.zn; })[0];
      var cnt = (window.pmBldg || {})[h.zn] || 0;
      var oc = zz ? ('premGoZone(' + zo.indexOf(zz) + ',\'' + h.zn + '\')') : ('premGoZone(0,\'' + h.zn + '\')');
      return '<div class="pmCat" style="animation-delay:' + (0.05 + i * 0.06).toFixed(2) + 's,.6s" onclick="' + oc + '"><div class="pmRing2c">' + PM_CLASS.investor.ic + '</div><div style="font-weight:900;font-size:15px;color:#f2e3ac;line-height:1.6">' + h.t + '</div><div style="font-size:11px;color:#93a7c2;margin-top:3px">' + (cnt ? (cnt.toLocaleString('en-US') + ' قطعة') : 'مساحة غير محسوبة') + '</div></div>';
    }).join('') + '</div>';
  };
  /* v488: دالة واحدة لحساب كروت أي قسم — شاشة الأقسام وشاشة القسم بيستخدموا نفس الحساب،
     عشان الرقم على كارت القسم يساوي مجموع اللي جوّه فعلاً (كان: فيلات ٥ وجوّه ٤، منازل ٣ وجوّه ١٣، إسكان ١٣ وجوّه ١٩). */
  function pmLandByClass(zo) {
    var byC = {}, seenN = {};
    (zo || []).forEach(function (z) { if (pmCatOf(z.n) === 'lands' && !seenN[z.n]) { seenN[z.n] = 1; var c = pmLandClass(z.n); if (c === 'hidden') return; (byC[c] = byC[c] || []).push(z); } });
    return byC;
  }
  function pmGroupCount(gk, byC, zo) {
    byC = byC || {};
    if (gk === 'g_soc') return (byC['soc_build'] || []).length + (byC['prem_housing'] || []).length + 2; /* +2 كارتي المستثمر الصغير */
    var G = PM_GROUPS.filter(function (g) { return g.k === gk; })[0]; if (!G) return 0;
    var n = 0; G.cls.forEach(function (c) { n += (byC[c] || []).length; });
    /* v493: قسم الفيلات بيعرض مجاورات ٣ و٦–١٠ كمان (قرار المالك ٨ ديسمبر) — العدّاد لازم يعدّهم */
    if (gk === 'g_villa') {
      var have = {}; (byC['villas'] || []).forEach(function (z) { have[z.n] = 1; });
      var _zo = zo || window.pmZo || [];
      PMV_COPIES.forEach(function (nm) { if (have[nm]) return; if (_zo.some(function (z) { return z.n === nm; })) { have[nm] = 1; n++; } });
    }
    return n;
  }
  window.pmGroupView = function (gk) {
    /* 897: «أراضي» بتسلّم على طول لشاشة «الأراضي» (pmLandGrades) — لو سجّلنا الاتنين في الـstack
       بيبقى فيه مستوى زيادة بيستهلك أول ضغطة «رجوع» والشاشة تفضل زي ما هي. بنسلّم قبل التسجيل. */
    if (gk === 'g_land') { window.pmLandGrades(); return; }
    pmReg(function () { window.pmGroupView(gk); });
    window.__pmView = { f: 'pmGroupView', a: [gk] };
    window.premSnd('chime');
    var G = PM_GROUPS.filter(function (g) { return g.k === gk; })[0]; if (!G) return;
    shell('<div style="' + C + '"><div style="font-weight:900">' + G.t + '</div><div style="font-size:12px;color:#cbd5e1">' + G.d + '</div></div>' +
      '<div id="pmZList" style="margin-top:8px"><div class="pmSkel" style="' + C + '">بيتم تحميل بيانات المناطق…</div></div>' +
      '<div style="' + C + ';margin-top:8px"><button onclick="premCats()" style="' + B2 + ';width:100%">رجوع للأقسام</button></div>', G.t);
    pmZonesLight().then(function (D) {
      var zo = (D && D.zo) || [], byC = pmLandByClass(zo);
      var e = document.getElementById('pmZList'); if (!e) return;
      /* v311: قرار المالك ٨ ديسمبر ١١:٥٨م — «وحدات الإسكان» كارت أب: الإسكان الاجتماعي بأقسامه + الإسكان المتميز + المستثمر الصغير (كارتين) */
      if (gk === 'g_soc') {
        var _cnt = function (cls) { var n = 0; cls.forEach(function (c) { n += (byC[c] || []).length; }); return n; };
        var _pc = ''
          + '<div class="pmCat" style="animation-delay:.05s,.5s" onclick="pmLandClassView(\'soc_build\')"><div class="pmRing2c">' + PM_CLASS.soc_build.ic + '</div><div style="font-weight:900;font-size:15px;color:#f2e3ac;line-height:1.6">الإسكان الاجتماعي</div><div style="font-size:11px;color:#93a7c2;margin-top:3px">' + _cnt(['soc_build']) + ' منطقة</div></div>'
          + '<div class="pmCat" style="animation-delay:.1s,.55s" onclick="pmLandClassView(\'prem_housing\')"><div class="pmRing2c">' + PM_CLASS.prem_housing.ic + '</div><div style="font-weight:900;font-size:15px;color:#f2e3ac;line-height:1.6">الإسكان المتميز</div><div style="font-size:11px;color:#93a7c2;margin-top:3px">' + _cnt(['prem_housing']) + ' منطقة</div></div>'
          + '<div class="pmCat" style="animation-delay:.15s,.6s" onclick="pmInvestorView()"><div class="pmRing2c">' + PM_CLASS.investor.ic + '</div><div style="font-weight:900;font-size:15px;color:#f2e3ac;line-height:1.6">المستثمر الصغير</div><div style="font-size:11px;color:#93a7c2;margin-top:3px">2 منطقة</div></div>';
        e.innerHTML = '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;margin-top:10px">' + _pc + '</div>';
        return;
      }
      if (gk === 'g_land') { window.pmLandGrades(); return; }
      var html = PM_CLASS_ORDER.filter(function (c) { if (c === 'compounds' || c === 'other') return false; if (G.cls.indexOf(c) === -1) return false; return byC[c] && byC[c].length; }).map(function (c, i) {
        return '<div class="pmCat" style="animation-delay:' + (i * 0.1) + 's,' + (i * 0.3) + 's" onclick="pmLandClassView(\'' + c + '\')"><div class="pmRing2c">' + PM_CLASS[c].ic + '</div><div style="font-weight:900;font-size:14px;color:#f2e3ac;line-height:1.6">' + PM_CLASS[c].t + '</div><div style="font-size:11px;color:#93a7c2;margin-top:3px">' + PM_CLASS[c].d + '</div><div style="margin-top:7px;font-size:11px;font-weight:800;color:#e6c36a">' + byC[c].length + ' منطقة</div></div>';
      }).join('');
      e.innerHTML = '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;margin-top:10px">' + html + '</div>';
    }).catch(function (e) { var el = document.getElementById('pmZList'); if (el) el.innerHTML = pmFail(e, 'pmGroupView'); });
  };
  /* فلاج إظهار كارت «الخريطة المتقدمة» في شاشة الأراضي — اتخفي ٨ ديسمبر بطلب المالك، الكود والصفحة موجودين زي ما هما */
  var PM_SHOW_ADV_MAP = false;
  /* v281 (staging): شجرة الأراضي بتقسيم المالك ٨ ديسمبر — أكثر تميّزاً / متميّزة / متوسّط × مرفق وغير مرفق + أراضي بيت الوطن */
  /* v307: أسماء zo جاية بسابقة «اراضي » بينما شجرة القطع/المناطق من غيرها (بيت الوطن الحي الثامن A-D) —
     النتيجة كانت كارت البلوك يقول «٠ قطعة» والخريطة تطلع «مفيش مخطط مسجّل». الدالة بترجّع الاسم المطابق للمناطق. */
  window.pmAreaName = function (n) {
    try {
      var s0 = String(n || ''), t = s0.replace(/^\s*(?:ا|أ|إ)راضي\s+/, '');
      /* v420: أسماء المناطق في الداتا مختلفة عن أسماء المناطق في الخريطة — نوصّلهم ببعض */
      if (s0 === 'وحدات سكنية مشروع ديارنا') return 'مشروع ديارنا';
      if (t === 'بيت الوطن ارض المستقبل') return 'أرض المستقبل طرح بيت الوطن';
      if (t === s0) return s0;
      if ((window.pmBldg || {})[t]) return t;
      var A = (typeof AREAS_RAW !== 'undefined' && AREAS_RAW) || [];
      if (A.some(function (x) { return x.name === t; })) return t;
    } catch (e0) { }
    return n;
  };
  function pmLandTable(zo) {
    var byNum = {};
    zo.forEach(function (z) { var m = /^مجاورة (\d+)$/.exec(z.n); if (m) byNum[+m[1]] = z; });
    function nums(a) { return a.map(function (n) { return byNum[n]; }).filter(Boolean); }
    function N(re) { return zo.filter(function (z) { return re.test(z.n); }); }
    /* عدّ الاسم مرة واحدة: الداتا فيها صفوف مكررة بنفس الاسم (النخيل ٥، شريط المطار ٢، شريط المطار التجاري ٣) */
    function uniq(a) { var seenU = {}, outU = []; a.forEach(function (z) { if (!z || seenU[z.n]) return; seenU[z.n] = 1; outU.push(z); }); return outU; }
    return [
      { id: 't1s', g: 'أكثر تميّزاً', t: 'مرفق', d: 'منطقة النخيل', zs: uniq(N(/^منطقة النخيل$/) ) },
      { id: 't1u', g: 'أكثر تميّزاً', t: 'غير مرفق', d: 'مجاورات ١٨–٢١', zs: uniq(nums([18, 19, 20, 21]) ) },
      { id: 't2s', g: 'متميّزة', t: 'مرفق', d: 'مجاورات ٣، ٦–١٠ + ٢١٤ فدان + شريط المطار', zs: uniq(nums([3, 6, 7, 8, 9, 10]).concat(N(/^214 فدان/)).concat(N(/^شريط المطار$/)) ) },
      { id: 't2u', g: 'متميّزة', t: 'غير مرفق', d: 'مجاورات ١١–١٧ و٣٧–٤٤', zs: uniq(nums([11, 12, 13, 14, 15, 16, 17, 37, 38, 39, 40, 41, 42, 43, 44]) ) },
      { id: 't3s', g: 'متوسّط', t: 'مرفق', d: 'مجاورات ٢٦–٣٥', note: 'الأرض بنظامين: الاجتماعي والمتوسط', zs: uniq(nums([26, 27, 28, 29, 30, 31, 32, 33, 34, 35]) ) },
      { id: 't3u', g: 'متوسّط', t: 'غير مرفق', d: 'مجاورات ٢٢–٢٥ و٤٥–٤٩', note: 'الأرض بنظامين: الاجتماعي والمتوسط', zs: uniq(nums([22, 23, 24, 25, 45, 46, 47, 48, 49]) ) },
      { id: 'watan', g: 'أراضي بيت الوطن', t: '', d: '١٢٧ فدان + الحي الثامن A/B/C/D + أرض المستقبل', hai: 1, zs: uniq(N(/127 فدان/).concat(N(/ارض المستقبل|أرض المستقبل/))).filter(function (z) { return !/^فيلات/.test(z.n) && pmLandClass(z.n) !== 'svc'; }) }
    ];
  }
  function pmLandCardHtml(c, i) {
    var n = c.zs.length;
    return '<div class="pmCat" style="animation-delay:' + (i * 0.08) + 's,' + (i * 0.25) + 's" onclick="pmLandListView(\'' + c.id + '\')"><div class="pmRing2c">' + PM_IC.land + '</div><div style="font-weight:900;font-size:15px;color:#f2e3ac;line-height:1.6">' + c.t + '</div><div style="font-size:11px;color:#93a7c2;margin-top:3px">' + c.d + '</div>' + (c.note ? '<div style="font-size:10.5px;color:#e6c36a;margin-top:4px">' + c.note + '</div>' : '') + '<div style="margin-top:7px;font-size:12px;font-weight:900;color:#e6c36a">' + n + ' منطقة</div></div>';
  }
  /* v308: قرار المالك ٨ ديسمبر ١١:٥١م — «الحي الثامن كارت لوحده ومن الداخل كل تقسيم كارت». */
  window.pmWatanHai = function () {
    pmReg(function () { window.pmWatanHai(); });
    window.__pmView = { f: 'pmWatanHai', a: [] };
    window.premSnd('chime');
    pmZonesLight().then(function (D) {
      var zo = (D && D.zo) || [];
      shell('<div style="' + C + '"><div style="font-weight:900">أراضي بيت الوطن — الحي الثامن</div><div style="font-size:12px;color:#cbd5e1">كل تقسيم في كارت — افتح التقسيم تشوف قطعه على الخريطة</div></div>' +
        '<div id="pmZList" style="margin-top:8px"></div>' +
        '<div style="' + C + ';margin-top:9px"><button onclick="pmLandListView(\'watan\')" style="' + B2 + ';width:100%">رجوع</button></div>', 'الحي الثامن');
      var e = document.getElementById('pmZList'); if (!e) return;
      var cards = ['A', 'B', 'C', 'D'].map(function (k, i) {
        var nm = 'بيت الوطن الحي الثامن - بلوك ' + k;
        var z = zo.filter(function (q) { return q.n === 'اراضي ' + nm; })[0] || zo.filter(function (q) { return q.n === nm; })[0];
        if (!z) return '';
        var cnt = (window.pmBldg || {})[nm] || 0;
        var ar = (isFinite(Number(z.a)) && Number(z.a) > 0) ? Math.round(Number(z.a)).toLocaleString('ar-EG') + ' م²' : ''; /* v321: z.a ممكن يكون نص ملاحظة مش رقم — كان بيطبع NaN م² */
        return '<div class="pmCat" style="animation-delay:' + (0.05 + i * 0.05).toFixed(2) + 's,' + (0.05 + i * 0.15).toFixed(2) + 's" onclick="premGoZone(' + zo.indexOf(z) + ',\'' + nm + '\')"><div class="pmRing2c">' + PM_IC.land + '</div><div style="font-weight:900;font-size:14px;color:#f2e3ac;line-height:1.6">تقسيم ' + k + '</div><div style="font-size:11px;color:#93a7c2;margin-top:3px">' + cnt.toLocaleString('en-US') + ' قطعة' + (ar ? ' — ' + ar : '') + '</div></div>';
      }).join('');
      e.innerHTML = '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;margin-top:10px">' + cards + '</div>';
    }).catch(function (er) { var el = document.getElementById('pmZList'); if (el) el.innerHTML = pmFail(er, 'pmWatanHai'); });
  };
  window.pmLandListView = function (id) {
    pmReg(function () { window.pmLandListView(id); });
    window.__pmView = { f: 'pmLandListView', a: [id] };
    window.premSnd('chime');
    pmZonesLight().then(function (D) {
      var zo = (D && D.zo) || [];
      var T = pmLandTable(zo), C0 = T.filter(function (x) { return x.id === id; })[0];
      if (!C0) return;
      var title = C0.g + (C0.t ? ' — ' + C0.t : '');
      var sysNote = (C0.g === 'متوسّط') ? '<div style="font-size:11.5px;color:#e6c36a;margin-top:4px">الأرض بنظامين: الاجتماعي والمتوسط</div>' : '';
      shell('<div style="' + C + '"><div style="font-weight:900">' + title + '</div><div style="font-size:12px;color:#cbd5e1">' + C0.d + '</div>' + sysNote + '</div>' +
        '<div id="pmZList" style="margin-top:8px"></div>' +
        '<div style="' + C + ';margin-top:9px"><button onclick="pmLandBack(\'' + id + '\')" style="' + B2 + ';width:100%">رجوع</button></div>', title);
      var e = document.getElementById('pmZList'); if (!e) return;
      var haiCard = '';
      if (C0.hai) {
        var _bt = ['A', 'B', 'C', 'D'], _tp = 0;
        _bt.forEach(function (k) { _tp += ((window.pmBldg || {})['بيت الوطن الحي الثامن - بلوك ' + k] || 0); });
        haiCard = '<div class="pmCat" style="animation-delay:.03s,.2s" onclick="pmWatanHai()"><div class="pmRing2c">' + PM_IC.land + '</div><div style="font-weight:900;font-size:15px;color:#f2e3ac;line-height:1.6">الحي الثامن</div><div style="font-size:11px;color:#93a7c2;margin-top:3px">' + _bt.length + ' تقسيمات — ' + _tp.toLocaleString('en-US') + ' قطعة</div></div>';
      }
      var cards = C0.zs.map(function (z, i) {
        var _zn = window.pmAreaName ? window.pmAreaName(z.n) : z.n;
        var cnt = (z.m && z.m.length) ? z.m.length : ((window.pmBldg && window.pmBldg[_zn]) ? window.pmBldg[_zn] : 0);
        var soon = (!cnt && /أرض المستقبل/.test(z.n)) ? '<div style="font-size:10.5px;color:#93a7c2;margin-top:3px">قريباً</div>' : '';
        /* v309: مفيش سطر «٠ قطعة» — المنطقة اللي مالهاش قطع تتكتب بمساحتها بس */
        var cntTxt = cnt ? (cnt.toLocaleString('en-US') + ' قطعة') : ''; /* المالك ٩ ديسمبر: ممنوع إجمالي مساحة المجاورة */
        return '<div class="pmCat" style="animation-delay:' + (0.05 + i * 0.05).toFixed(2) + 's,' + (0.05 + i * 0.15).toFixed(2) + 's" onclick="premGoZone(' + zo.indexOf(z) + ',\'' + z.n + '\')"><div class="pmRing2c">' + PM_IC.land + '</div><div style="font-weight:900;font-size:14px;color:#f2e3ac;line-height:1.6">' + esc(_zn) + '</div><div style="font-size:11px;color:#93a7c2;margin-top:3px">' + cntTxt + '</div>' + soon + '</div>';
      }).join('');
      e.innerHTML = '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;margin-top:10px">' + haiCard + cards + '</div>';
    }).catch(function (e) { var el = document.getElementById('pmZList'); if (el) el.innerHTML = pmFail(e, 'pmLandListView(\'' + id + '\')'); });
  };
  window.premCat = function (k) {
    pmReg(function () { window.premCat(k); });
    window.__pmView = { f: 'premCat', a: [k] };
    window.premSnd('chime');
    var T = { lands: 'الأراضي والإسكان' };
    var SUB = {
      lands: 'التصنيف ثم المنطقة ثم القطعة — الخريطة للوصول للموقع فقط'
    };
    shell('<div style="' + C + '"><div style="font-weight:900">' + T[k] + '</div><div style="font-size:12px;color:#cbd5e1">' + SUB[k] + '</div></div>' +
      '<div id="pmZList" style="margin-top:8px"><div class="pmSkel" style="' + C + '">بيتم تحميل بيانات المناطق…</div></div>' +
      '<div style="' + C + ';margin-top:8px"><button onclick="premCats()" style="' + B2 + ';width:100%">رجوع للأقسام</button></div>', T[k]);
    pmZonesLight().then(function (D) {
      var zo = (D && D.zo) || [];
      var e = document.getElementById('pmZList'); if (!e) return;
      if (k === 'lands') {
        var byC = {};
        var seenN = {};
        zo.forEach(function (z) { if (pmCatOf(z.n) === 'lands' && !seenN[z.n]) { seenN[z.n] = 1; var c = pmLandClass(z.n); if (c === 'hidden') return; (byC[c] = byC[c] || []).push(z); } });
        e.innerHTML = '<div style="font-size:12px;color:#94a3b8;margin:4px 2px">اختار التصنيف أولاً، ثم المنطقة، ثم القطعة على الخريطة</div><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;margin-top:10px">' +
          (PM_SHOW_ADV_MAP ? '<div class="pmCat" style="animation-delay:.02s,0s;border:1.5px solid #e6c36a;background:linear-gradient(160deg,#1d3354,#0e1b2e)" onclick="premMap()"><div class="pmRing2c">' + PM_IC.map + '</div><div style="font-weight:900;font-size:17px;color:#f2e3ac">الخريطة المتقدمة</div><div style="font-size:11.5px;color:#93a7c2;margin-top:3px;line-height:1.7">خريطة المدينة كاملة بالمناطق — البيانات الأساسية للأراضي والإسكان</div><div style="margin-top:8px;font-size:11px;font-weight:800;color:#e6c36a">اضغط لفتح الخريطة ←</div></div>' : '') +
          pmGroupCards(byC) + '</div>';
        return;
      }
    }).catch(function (e) { var el = document.getElementById('pmZList'); if (el) el.innerHTML = pmFail(e, "premCat('" + k + "')"); });
  };
  window.pmHasGeom = window.pmHasGeom || function (nm) {
    try {
      var A = (typeof AREAS_RAW !== 'undefined' && AREAS_RAW) || [];
      var ar = A.filter(function (x) { return x.name === nm; })[0];
      if (ar && ar.p && ar.p.length) return true;
      var c = window.__pmCad;
      if (c && c.poly && c.poly[nm] && c.poly[nm].length) return true;
    } catch (e0) { }
    return false;
  };
  window.premGoZone = function (zi, nm) {
      /* v257: نحسب الأول هل للمنطقة هندسة مسجّلة (كاد أو نقاط مسجلة أو حدود من pmZo) */
      window.__pmNoGeom = '';
      /* v460: keep loading status outside the flow so opening a zone does not move the map. */
      pmLoadStrip(1, 'بيتم تحميل بيانات المنطقة…');
      try { var _c1x = document.getElementById('pmColdMsg'); if (_c1x) _c1x.remove(); } catch (e0y) { }
      var _nm0 = nm; try { if (window.pmAreaName) nm = window.pmAreaName(nm); } catch (e0) { }
      try {
        var _hasG = false, _A = (typeof AREAS_RAW !== 'undefined' && AREAS_RAW) || [];
        if (window.__pmCad && window.__pmCad.poly && window.__pmCad.poly[nm] && window.__pmCad.poly[nm].length) _hasG = true;
        if (!_hasG) { var _ar = _A.filter(function (x) { return x.name === nm; })[0] || (typeof areas !== 'undefined' ? (areas || []).filter(function (x) { return x.name === nm; })[0] : null); if (_ar && _ar.p && _ar.p.length) _hasG = true; }
        if (!_hasG) { var _z0 = (window.__premZO || []).filter(function (z) { return z.n === nm; })[0]; if (_z0 && _z0.P && _z0.P.length > 2) _hasG = true; }
        if (!_hasG) window.__pmNoGeom = nm;
      } catch (e0) { }
    /* v88: قسم «اراضي بيت الوطن الحي الثامن» كان بيفتح منطقة المظلة اللي ملهاش قطع؛ القطع تحت بلوكات A-D، فنفتح البلوكات مع اختيار «الكل» */
    if (/^\s*(ا|أ)راضي بيت الوطن الحي الثامن\s*$/.test(_nm0 || '')) { window.premGoZone(zi, 'بيت الوطن الحي الثامن - بلوك A'); var tries = 0, tm = setInterval(function () { tries++; var d = document.getElementById('mDiv'), sA = document.getElementById('mA'); if (d && sA && d.style.display === 'flex' && typeof window.premDiv === 'function' && sA.options.length > 1) { clearInterval(tm); try { window.premDiv('all'); } catch (e) { } } else if (tries > 80) clearInterval(tm); }, 300); return; }
    try { window.__pmOneZone = nm; window.__pmFastCard = 0; } catch (eFZN) { }
    window.premSnd('whoosh'); premMap();
    /* premMap() rebuilds mapWrap, so put the loading strip back after the panel is rebuilt. */
    pmLoadStrip(1, 'بيتم تحميل بيانات المنطقة…');
    /* إصلاح ١٣ ديسمبر (بلاغ المالك: «الأول جابت التالتة»): القفل على المنطقة يتثبت فورًا بعد بناء البانل —
       قبل كده كان بيتأخر لحد ما قايمة المناطق تتجهز، فأول بحث كان بيتم على المنطقة الافتراضية (مجاورة ٣). */
    try { window.premLockName(nm); } catch (e0l) { }
    /* البانل بيتعاد بناؤه بعد التحميل الكامل للخريطة، والقفل كان بيضيع معاه (الكارت يفضى والقايمة ترجع لمجاورة ٣).
       بنثبته لحد ١٥ ثانية أو لحد ما المستخدم يرجع للخريطة كاملة. */
    window.__pmLockZone = nm;
    (function () {
      var _lk = setInterval(function () {
        try {
          if (window.__pmLockZone !== nm) { clearInterval(_lk); return; }
          var f = document.getElementById('mAFixed'); if (!f) return;
          if (f.style.display === 'none') window.premLockName(nm);
        } catch (e0) { }
      }, 500);
      setTimeout(function () { clearInterval(_lk); }, 15000);
    })();
    var tries = 0; var iv = setInterval(function () {
      var s = document.getElementById('mA'); tries++;
      if (window.__pmFastFailed === nm) { clearInterval(iv); return; }   /* 1052: فشلنا وقالينا بصراحة — مفيش رسايل تحميل كدّابة */
      /* 1047: البانل السريع بيرسم منطقة واحدة بس، فقايمة المناطق فيها اختيار واحد — بنسمح للكارت يفتح منها،
         ونسيب المؤقت شغال لحد ما البيانات الكاملة توصل وتعيد بناء القايمة كلها. */
      var _fastOnly = !!(s && s.options.length <= 1 && window.__pmFastPainted && !window.__pmFastCard);
      if (s && (s.options.length > 1 || _fastOnly)) {
        if (_fastOnly) window.__pmFastCard = nm; else clearInterval(iv);
        var _c1 = document.getElementById('pmColdMsg'); if (_c1) _c1.remove();
        var _os = [].slice.call(s.options), hit = _os.filter(function (o) { return o.textContent.replace(/^؟ /, '').trim() === String(nm).trim(); })[0];
        if (hit) { s.value = hit.value; try { window.premLockName(nm); } catch (e) { } /* v432: التقريب بيتلغي لما الخريطة تتبني — بنثبته للمنطقة المختارة */ try { var _hz = (window.__premZO || []).filter(function (z) { return z.n === nm; })[0]; window.__pmZoomHold = (_hz && _hz.P && _hz.P.length > 2) ? _hz.P : null; if (window.__pmZoomHold) { var _hp = window.__pmZoomHold; [0, 600, 1500, 2800].forEach(function (ms) { setTimeout(function () { try { if (window.__pmZoomHold === _hp) window.premZoomPoly(_hp); } catch (eZ) { } }, ms); }); } } catch (eZ2) { } premMapFind(); window.premSnd('chime'); }
        else { var zd = (window.__premZO || []).filter(function (z) { return z.n === nm; })[0]; if (zd) { clearInterval(iv); pmLoadStrip(0); window.__pmZoomHold = (zd.P && zd.P.length > 2) ? zd.P : null; if (zd.P && zd.P.length > 2) window.__pmNoGeom = ''; try { try { window.pmMallSearchToggle(zd.n); } catch (eM2) { } window.premLockName(zd.n); var _zp = function () { try { window.premZoomPoly(zd.P || []); } catch (e) { } }; _zp(); setTimeout(_zp, 400); setTimeout(_zp, 1200); setTimeout(_zp, 2500); } catch (e) { } var mi = document.getElementById('mInfo'); if (mi) { var _c2 = pmLandClass(zd.n), _t2 = (PM_CLASS[_c2] || {}).t || ''; var _h = '<div style="font-weight:900;color:#e6c36a;font-size:15px">' + esc(zd.n) + '</div>'; if (_t2 && _t2 !== '—') _h += '<div style="font-size:12px;color:#f2e3ac;font-weight:800;margin-top:2px">' + esc(_t2) + '</div>'; /* المالك ٩ ديسمبر: إجمالي مساحة المنطقة ممنوع يظهر في هيدر المنطقة */ var _s2 = zd.s || ''; /* v264: منطقة مالهاش هندسة — مفيش ادعاء «الحدود مثبتة على الكاد» */ if (_s2 && /Auto[C]AD|أوتوك[ا]د/i.test(_s2)) _s2 = ''; /* 1072: نفس القاعدة في هيدر المنطقة */ if (_s2) _h += '<div style="font-size:12px;color:#cbd5e1">' + esc(_s2) + '</div>'; if (zd.u) _h += '<div style="font-size:12px;color:#ff9a4d;margin-top:4px"></div>';
          /* v391: عدد العمارات وأرقامها بعنوان واضح — أرقام العمارات معروفة مش «غير مؤكد» (مراجعة كروت ١٠ ديسمبر) */
          try { var _bc2 = (window.__pmCntOverride || {})[zd.n] || (window.pmBldg || {})[zd.n] || 0; if (_bc2) { var _rg = pmBldRng(zd); _h += '<div style="font-size:12.5px;color:#e6c36a;font-weight:800;margin-top:4px">عدد العمارات: ' + _bc2.toLocaleString('ar-EG') + (_rg ? ' — أرقام ' + _rg : '') + '</div>'; } } catch (e0) { }
          /* v474: بيانات الكارت بتتكتب في الكارت العلوي (#mDesc) زي كروت الأراضي، والبانل السفلي بيتفضّى —
             كان الرقم بيظهر تحت الخريطة والكارت فوق فاضي. */
          /* 1069 (بلاغ QA: كارت الخدمات بيتبني أول فتحة بس): إعادة فتح المنطقة بتبني الكارت هنا inline،
             مش من showZone، فكان كارت الخدمات مش بيتحط فيه خالص. نفس اللي showZone بيعمله بالظبط. */
          try {
            var _sv2 = window.pmSvcFor ? window.pmSvcFor(zd.n) : null;
            var _svFull2 = 0; try { _svFull2 = (window.__pmSvcDbg ? (window.__pmSvcDbg().full_keys || 0) : 0); } catch (eSF3) { _svFull2 = 0; }
            if (!_svFull2 && window.__pmSvcLoaded) { window.__pmSvcLoaded = 0; }   /* 1073: علم كاذب — بنصلّحه */
            if (_sv2 && _sv2.length) _h += window.pmSvcHTML(_sv2);
            else if (_svFull2) _h += '<div style="margin-top:10px;border-top:1px solid #2b4462;padding-top:8px;font-size:12.5px;color:#93a7c2;font-weight:800">مفيش خدمات مسجّلة للمنطقة دي</div>';
            else if (window.pmSvcLoad && !window.__pmSvcLoaded) window.pmSvcLoad().then(function () { var _g2 = window.pmSvcFor ? window.pmSvcFor(zd.n) : null; if (_g2 && _g2.length) { window.__pmSvcLoaded = 1; } else { window.__pmSvcLoaded = 0; window.__pmSvcFailed = 1; } /* 1072: الوعد خلص مش معناه إن الخدمات وصلت — كان بيعلم «وصل» وهو فاضي فيقفل الكارت للأبد */ try { if (window.premGoZone) window.premGoZone(null, zd.n); } catch (e0) { } });
          } catch (eSv2) { }
          window.__pmCardSrc = 'premGoZone';
          var _dt2 = document.getElementById('mDesc');
          if (_dt2) { _dt2.innerHTML = _h; if (mi) mi.innerHTML = ''; } else if (mi) { mi.innerHTML = _h; } } } }
      } else if (window.__pmFastCard === nm && tries > 12) {
        /* 1066: في وضع المنطقة الواحدة القايمة بتفضل اختيار واحد للأبد، فالشرط اللي فوق ما بيتحققش،
           واللوب كان بيعيد كتابة «بيانات المنطقة بتتحمّل…» عند try 41 ويفضل شغال — الشريط يفضل على الشاشة. */
        clearInterval(iv); pmLoadStrip(0); return;
      } else if (tries > 40 && tries <= 41) {
        /* v439 (بلاغ المدير ١١:٤١ص): متصفح نضيف/كاش ممسوح = الخريطة بتاخد وقت، والكارت كان بيسكت خالص.
           بنقول للمستخدم إن البيانات بتتحمّل ونكمل لحد ٣٠ ثانية، وبعدها رسالة واضحة بزرار محاولة. */
        pmLoadStrip(1, 'بيانات المنطقة بتتحمّل…');
      }
    }, 250);
  };

})();

;window.premEye=function(){var i=document.getElementById('pp'),b=document.getElementById('ppEye');if(!i)return;var show=i.type==='password';i.type=show?'text':'password';b.style.color=show?'#fff':'#c9a24a';b.setAttribute('aria-label',show?'إخفاء كلمة السر':'إظهار كلمة السر');};
;window.premPlotMode=function(m){window.__premMode=m;var c=document.getElementById('mPlot');if(c&&window.__premSel){c.getContext('2d').clearRect(0,0,c.width,c.height);window.__premRedraw&&window.__premRedraw();}var a=document.getElementById('mvPlan'),b=document.getElementById('mvMap');if(a&&b){a.style.outline=m==='plan'?'2px solid #e6c36a':'none';b.style.outline=m==='map'?'2px solid #e6c36a':'none';}};
;window.premDeepLink=function(){var h=(location.hash||'').replace(/^#/,'');var m=/^h8([a-d])(?:\/(\d{1,3}))?$/i.exec(h);if(!m)return false;var z='بيت الوطن الحي الثامن - بلوك '+m[1].toUpperCase(),n=m[2]||'',k=m[1].toUpperCase();window.premGoZone(0,z);setTimeout(function(){try{window.premDiv(k);}catch(e){}},1500);if(n){setTimeout(function(){var i=document.getElementById('mN');if(i){i.value=n;try{window.premMapFind();}catch(e){}}},4200);}return true;};
;setTimeout(function(){try{if(/^#h8[a-d]/i.test(location.hash||'')&&window.premOpen){window.premOpen();}}catch(e){}},1200);

/* v377 — وصف القطعة محسوب من رسم الكاد بس.
   النص المكتوب بإيد (it.sp) ممنوع يظهر على الكارت خلاص.
   المصدر الوحيد: desc-geom.json?v=492 (محسوب من رسم الكاد بقاعدة المالك ١٠ ديسمبر: شارع / ممر / ملاصق).
   أي قطعة مش موجودة في الملف = «محتاج تأكيد من المالك» ومش بتتنشر. */
(function () {
  window.pmDescOf = function (area, num) {
    try {
      var g = window.PM_DESC && window.PM_DESC[String(area)];
      var t = g ? (g[String(num)] || null) : null;
      if (t) return t;
      var b = window.PM_DESC_BLDG && window.PM_DESC_BLDG[String(area)];
      return b ? (b[String(num)] || null) : null;
    } catch (e) { return null; }
  };
  window.pmDescGate = function (area, num) {
    var t = window.pmDescOf(area, num);
    if (t) return { ok: true, src: 'geom', text: t };
    return { ok: false, src: 'unknown', reason: 'الوصف مش محسوب من الرسم — البيانات بتتراجع' };
  };
  var _old = window.premSpecHtml;
  window.premSpecHtml = function (c, area, num) {
    var head = '<div style="background:#1e293b;border-radius:10px;padding:8px;margin:6px 0"><div style="font-weight:900;color:#e6c36a;margin-bottom:4px">مواصفات القطعة <span style="font-size:10px;color:#94a3b8;font-weight:400">(محسوبة من الرسم)</span></div>';
    var g = window.pmDescGate(area, num);
    if (g.ok) return head + '<div style="font-size:13.5px;color:#e2e8f0;font-weight:800;line-height:1.9">' + g.text + '</div></div>';
    if (!window.PM_DESC || !window.PM_DESC_BLDG) return head + '<div style="font-size:12.5px;color:#94a3b8">جاري تحميل وصف القطعة…</div></div>';
    return head + '<div style="font-size:12.5px;color:#ffb27d;font-weight:800">البيانات بتتراجع</div><div style="font-size:11.5px;color:#cbd5e1;margin-top:2px">القطعة دي فيها ضلع مش محسوم من الرسم (فراغ واسع أو حالة مركبة)، فمفيش وصف مكتوب لها دلوقتي.</div></div>';
  };
  if (!window.PM_DESC_BLDG && !window.__pmBldgLoading) {
    window.__pmBldgLoading = 1;
    fetch('desc-bldg.json?v=491').then(function (r) { return r.json(); }).then(function (j) {
      window.PM_DESC_BLDG = j || {}; window.__pmBldgLoading = 0;
      try { if (window.premMap && document.querySelector('#mInfo')) window.premMap(); } catch (e) { }
    }).catch(function () { window.__pmBldgLoading = 0; });
  }
  if (!window.PM_DESC && !window.__pmDescLoading) {
    window.__pmDescLoading = 1;
    fetch('desc-geom.json?v=492').then(function (r) { return r.json(); }).then(function (j) {
      window.PM_DESC = j || {}; window.__pmDescLoading = 0;
      try { if (window.premMap && document.querySelector('#mInfo')) window.premMap(); } catch (e) { }
    }).catch(function () { window.__pmDescLoading = 0; });
  }
})();

/* v408 (قرار المالك ١٠ ديسمبر ٩:٢٧م): المساحة من الكاد هي المرجع — لو للقطعة رقم في رسم الكاد (CADFIX) بنعرض مساحته بدل الرقم المخزّن. */
(function () {
  var ARD = { '٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9' };
  function toAscii(s) { return String(s || '').replace(/[٠-٩]/g, function (c) { return ARD[c]; }).replace(/[^\d.]/g, ''); }
  window.pmCadArea = function (area, num) {
    try { var f = window.CADFIX && window.CADFIX[area]; if (!f) return null; var v = f[String(num)]; return (v && v[2]) ? v[2] : null; } catch (e) { return null; }
  };
  window.pmPlotArea = function (it) {
    try {
      if (!it) return null;
      var a = window.pmCadArea(it.area, it.num);
      if (!(a !== null && a !== undefined && a !== '' && isFinite(+a) && +a > 0)) a = it.ar;
      if (a === null || a === undefined || a === '' || !isFinite(+a) || +a <= 0) return null;
      return Math.round(Number(a) * 10) / 10;
    } catch (e) { return null; }
  };
  function fixArea() {
    var s = window.__premSel; if (!s || !s.area || s.num == null) return;
    var a = window.pmPlotArea(s); if (!a) return;
    var want = Math.round(a * 10) / 10, txt = Number(want).toLocaleString('ar-EG', { maximumFractionDigits: 1 });
    /* v492: القطعة كانت بتطلع بمساحتين — #mAreaInf كانت بتتحدث بالكاد و#pcAr (بانر القطعة) بيفضل على الرقم المخزّن.
       المصدر واحد (الكاد، قرار المالك ١٠ ديسمبر) والاتنين بيتكتبوا بنفس الرقم. */
    ['mAreaInf', 'pcAr'].forEach(function (id) {
      var e = document.getElementById(id); if (!e) return;
      var cur = parseFloat(toAscii(e.textContent));
      if (isNaN(cur) || Math.abs(cur - want) > 0.5) e.textContent = txt;
    });
  }
  try {
    /* v487 (عطل ١٣ ديسمبر): المراقب كان بيرصد تغييرات الصفحة كلها، وfixArea بيكتب في #mAreaInf
       فكل كتابة كانت بتولّد تغيير جديد يرصد نفسه — لوب تعديلات DOM لا نهائي بيقفل الـmain thread. */
    var mo = new MutationObserver(function () { mo.disconnect(); try { fixArea(); } catch (e0) { } mo.observe(document.body, { childList: true, subtree: true }); });
    if (document.body) mo.observe(document.body, { childList: true, subtree: true });
    else document.addEventListener('DOMContentLoaded', function () { mo.observe(document.body, { childList: true, subtree: true }); });
  } catch (e) { }
})();

/* ===== v600 (١٦ ديسمبر ٢٠٢٦ ١:٠٤ص): البروفايل الكامل جوه لوحة المشترك =====
   نقل شاشة البروفايل اللي اتعملت ١٤ ديسمبر (stage-app/stage-profile) لجوه premium.js بتاع اللايف:
   الصورة، رقم الموبايل وحالته، تعديل البيانات، العضوية والحالة والبداية والنهاية،
   إظهار الموبايل، الإشعارات، كروت الدردشة الذهبية، أسهمي وعروضي.
   كل البيانات من prem_profile_get / prem_profile_save — مفيش أي بيانات محلية. */
(function () {
  'use strict';
  if (window.__pmProfV1) return; window.__pmProfV1 = 1;
  var API = 'https://ddjdejmzuucdbsprigbz.supabase.co/rest/v1/rpc/';
  var KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  function tok() { try { return sessionStorage.getItem('prem_tok') || localStorage.getItem('prem_tok') || ''; } catch (e) { return ''; } }
  function rpc(fn, b) {
    return fetch(API + fn, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + KEY }, body: JSON.stringify(b) })
      .then(function (r) {
        return r.text().then(function (t) {
          if (!r.ok) { var m = ''; try { m = (JSON.parse(t) || {}).message || ''; } catch (e) { } throw new Error(m || 'تعذر الاتصال بالسيرفر'); }
          return t ? JSON.parse(t) : null;
        });
      });
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function tm(iso) { var d = new Date(iso), h = d.getHours(), ap = h < 12 ? 'ص' : 'م', h12 = h % 12 || 12; return ar(h12) + ':' + ar(('0' + d.getMinutes()).slice(-2)) + ' ' + ap; }
  /* 955: نفس التسمية الكدّابة في بلوك البروفايل — كانت بترجع «ذهبية» لأي kind فاضي. */
  function kindAr(k) { return ({ individual: 'فردية', gold: 'ذهبية', platinum: 'بلاتينيوم', vip: 'VIP', review: 'مراجعة' })[k] || 'بدون خطة'; }
  /* 952: تاريخ البروفايل بتوقيت القاهرة — كان بيطبع بتوقيت الجهاز (UTC في المتصفحات اللي مش مضبوطة). */
  function dt(iso) { try { return new Intl.DateTimeFormat('ar-EG', { timeZone: 'Africa/Cairo', day: 'numeric', month: 'numeric', year: 'numeric' }).format(new Date(iso)); } catch (e) { return '—'; } }
  var P = null;
  var OFFERS = [], MYSH = null; /* عروض الأسهم وحصص المشترك — من الداتا */

  var TILE = 'background:#0b1626;border:1px solid #22314a;border-radius:11px;padding:8px 9px';
  var TL = 'color:#94a3b8;font-size:10.5px';
  var TV = 'color:#fff;font-weight:900;font-size:12.5px;margin-top:2px';

  window.pmProfileCard = function () {
    if (!tok()) return '';
    return '<div class="pmDC pmCard" id="pmProfCard" style="background:linear-gradient(165deg,#122340,#0b1626);border:1px solid #c9a24a55;border-radius:18px;padding:14px;margin-bottom:14px;position:relative">'
      + '<div class="pmSheen"></div>'
      + '<div id="pmProfBody" style="position:relative"><div style="text-align:center;color:#7c8ba1;font-size:12px;padding:6px">بيتحمّل…</div></div>'
      + '</div>';
  };

  function togglesHTML() {
    var on = '#6ee7a8', off = '#8fa3bd';
    var hasPhone = !!(P.phone && String(P.phone).trim());
    return '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:9px;font-size:12.5px;color:#cbd5e1">'
      + '<span>إظهار رقم الموبايل</span>'
      + (hasPhone
        ? '<span id="pmSwPhone" role="button" style="cursor:pointer;font-weight:900;color:' + (P.show_phone ? on : off) + '">' + (P.show_phone ? 'مفتوح' : 'مقفول') + '</span>'
        : '<span style="color:#6b7f99;font-weight:800;font-size:11.5px">ضيف رقمك الأول من «تعديل البيانات»</span>')
      + '</div>'
      + '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:7px;font-size:12.5px;color:#cbd5e1">'
      + '<span>الإشعارات</span><span id="pmSwNotify" role="button" style="cursor:pointer;font-weight:900;color:' + (P.notify_on ? on : off) + '">' + (P.notify_on ? 'مفتوح' : 'مقفول') + '</span></div>'
      + '<div id="pmProfMsg" style="min-height:14px;font-size:11.5px;color:#6ee7a8;margin-top:4px"></div>';
  }

  function chatHTML() {
    if (typeof window.goldChatOpen !== 'function') return '';
    if (P && String(P.kind || '') !== 'gold') return '';
    return '<div style="margin-top:10px;border-top:1px solid #22314a;padding-top:10px">'
      + '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">'
      + '<div style="font-size:12.5px;font-weight:900;color:#fff">كروت الدردشة الذهبية <span id="pmGcBadge" style="display:none;background:#7a1f1f;color:#ffd9d9;border:1px solid #a33;border-radius:999px;padding:1px 7px;font-size:10.5px;font-weight:900"></span></div>'
      + '<button type="button" id="pmGcOpen" style="background:linear-gradient(180deg,#f0cd6d,#d8ab3f);color:#20180a;border:0;border-radius:10px;padding:6px 11px;font:900 12px Cairo,sans-serif;cursor:pointer">افتح الدردشة</button>'
      + '</div>'
      + '<div id="pmGcLast" style="font-size:11.5px;color:#7c8ba1;margin-top:5px">دردشة المشتركين الذهبيين — رسايل، بلاغ، وحجب</div>'
      + '</div>';
  }

  /* كروت أسهمي/عروضي: بتقرا من P.cards اللي بترجّعها prem_profile_get (مصفوفة [{key,value,unit,note}]).
     دلوقتي السيرفر بيرجّعها فاضية، فالكارت بيعرض «—» و«لسه مفيش بيانات» — من غير أي أرقام من عندنا.
     لما البيانات تبقى جاهزة، بيتحطّت في نفس المصفوفة ومفيش أي تعديل في الواجهة. */
  function cardVal(key) {
    var list = (P && Object.prototype.toString.call(P.cards) === '[object Array]') ? P.cards : [];
    for (var i = 0; i < list.length; i++) { if (list[i] && String(list[i].key || '') === key) return list[i]; }
    return null;
  }
  function money(v) { try { return Number(v || 0).toLocaleString('ar-EG'); } catch (e) { return ar(v || 0); } }
  function durAr(m) {
    m = Number(m || 0);
    if (!m) return '—';
    if (m % 12 === 0) { var y = m / 12; return ar(y) + (y === 1 ? ' سنة' : ' سنوات'); }
    return ar(m) + ' شهر';
  }
  /* كارت العرض: كل الأرقام من إعلان «فرصة» نفسه (opportunity + offer) — مفيش أي رقم في الكود */
  /* مدخل «كروت العملاء» — للمالك بس (is_owner من prem_profile_get). القسم صفحة مستقلة /clients/ */
  function clientsHTML() {
    if (!P || !P.is_owner) return '';
    return '<div style="margin-top:11px">'
      + '<a href="/clients/" style="display:flex;align-items:center;justify-content:space-between;gap:10px;background:linear-gradient(180deg,#16305a,#0d1b30);border:1px solid #c9a24a55;border-radius:14px;padding:12px;text-decoration:none">'
      + '<div style="min-width:0"><div style="font-size:13px;font-weight:900;color:#fff">كروت العملاء</div>'
      + '<div style="font-size:11px;color:#93a7c2;margin-top:3px">عملاء المالك ومواعيدهم وملاحظاتهم</div></div>'
      + '<span style="background:linear-gradient(180deg,#f0cd6d,#d8ab3f);color:#20180a;border-radius:10px;padding:7px 13px;font:900 12px Cairo,sans-serif;flex:0 0 auto">افتح</span></a></div>';
  }
  function offersHTML() {
    if (!OFFERS.length) return '';
    return OFFERS.map(function (o) {
      var type = o.asset_type ? '<span style="background:#122340;border:1px solid #2a3b55;color:#c9d6e6;border-radius:999px;padding:1px 8px;font-size:10.5px;font-weight:800;flex:0 0 auto">' + esc(o.asset_type) + '</span>' : '';
      function row(l, v) { return '<div style="display:flex;justify-content:space-between;gap:8px;font-size:12px;padding:3px 0"><span style="color:#93a7c2">' + l + '</span><span style="color:#fff;font-weight:900">' + v + '</span></div>'; }
      var booked = !!o.booked;
      var btn = '<button type="button" data-offer="' + esc(o.id) + '" class="pmOfferBtn" style="width:100%;margin-top:9px;background:linear-gradient(180deg,#f0cd6d,#d8ab3f);color:#20180a;border:0;border-radius:11px;padding:10px;font:900 13px Cairo,sans-serif;cursor:pointer">' + (booked ? 'اتسجل طلبك  — كلّم الإدارة' : 'احجز العرض') + '</button>';
      var link = o.linked_listing ? '<div style="font-size:10.5px;color:#7c8ba1;margin-top:4px">مربوط بإعلان ' + esc(String(o.linked_listing)) + '</div>' : '';
      return '<div style="background:#0e1b2e;border:1px solid #c9a24a44;border-radius:14px;padding:12px;margin-top:8px">'
        + '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><div style="font-size:13.5px;font-weight:900;color:#fff">' + esc(o.asset_name || '') + '</div>' + type + '</div>'
        + '<div style="margin-top:7px;border-top:1px solid #22314a;padding-top:6px">'
        + row('سعر السهم كاش', money(o.share_price_egp) + ' جنيه')
        + row('العائد المتوقع', money(o.expected_return_egp) + ' جنيه')
        + row('مدة العائد', durAr(o.return_months))
        + '</div>'
        + (o.note ? '<div style="font-size:11px;color:#93a7c2;margin-top:6px;line-height:1.7">' + esc(o.note) + '</div>' : '')
        + link + btn
        + '</div>';
    }).join('');
  }
  function offerById(id) {
    for (var i = 0; i < OFFERS.length; i++) { if (String(OFFERS[i].id) === String(id)) return OFFERS[i]; }
    return null;
  }
  function offerWa(o) {
    var t = 'استفسار عن عرض: ' + (o.asset_name || '') + (o.asset_type ? ' — ' + o.asset_type : '')
      + (o.share_price_egp != null ? '\nسعر السهم: ' + o.share_price_egp + ' جنيه' : '')
      + (o.expected_return_egp != null ? '\nالعائد المتوقع: ' + o.expected_return_egp + ' جنيه' : '')
      + (o.return_months ? '\nمدة العائد: ' + o.return_months + ' شهر' : '');
    try { window.open('https://wa.me/201112303616?text=' + encodeURIComponent(t), '_blank'); } catch (e) { }
  }
  /* الحجز بيتسجل في الداتا الأول، وبعدين واتساب — حتى لو العميل ما كمّلش على واتساب الطلب مسجّل */
  window.pmOfferBook = function (btn) {
    var id = btn && btn.getAttribute ? btn.getAttribute('data-offer') : btn;
    var o = offerById(id);
    if (!o) return;
    if (o.booked) { offerWa(o); return; }
    btn.disabled = true; btn.textContent = 'بنسجّل طلبك…';
    rpc('prem_offer_book', { p_token: tok(), p_listing_id: String(o.id) })
      .then(function () { o.booked = true; paint(); offerWa(o); })
      .catch(function () { btn.disabled = false; btn.textContent = 'احجز العرض'; offerWa(o); });
  };
  function bindOfferButtons() {
    var bs = document.querySelectorAll('#pmProfBody .pmOfferBtn');
    for (var i = 0; i < bs.length; i++) {
      bs[i].onclick = function (ev) { ev.preventDefault(); try { window.pmOfferBook(this); } catch (e) { } };
    }
  }
  function bigCard(key, title, sub, icon) {
    var c = cardVal(key), val = '—', unit = '', note = '';
    if (c) {
      val = (c.value != null && c.value !== '') ? ar(c.value) : '—';
      unit = c.unit ? esc(c.unit) : '';
      note = c.note ? esc(c.note) : '';
    } else if (key === 'shares') {
      var n = (MYSH && MYSH.shares) ? Number(MYSH.shares) : 0;
      val = ar(n); unit = n === 1 ? 'حصة' : 'حصة';
      note = n > 0 ? ('بمبلغ ' + money(MYSH.paid_egp) + ' جنيه') : 'مفيش حصص مسجّلة';
    } else if (key === 'offers') {
      var k = OFFERS.length;
      val = ar(k); unit = k === 1 ? 'عرض' : 'عروض';
      note = k > 0 ? 'التفاصيل تحت' : 'مفيش عروض متاحة دلوقتي';
    } else {
      note = 'لسه مفيش بيانات';
    }
    return '<div style="background:linear-gradient(165deg,#16294a,#0b1626);border:1px solid #c9a24a66;border-radius:14px;padding:11px 12px;position:relative;overflow:hidden">'
      + '<div class="pmSheen"></div>'
      + '<div style="display:flex;align-items:center;justify-content:space-between;position:relative"><div style="font-size:12.5px;font-weight:900;color:#e8c658">' + title + '</div><div style="width:32px;height:32px;border-radius:10px;background:linear-gradient(140deg,#c9a24a33,#e6c36a14);border:1px solid #c9a24a55;display:flex;align-items:center;justify-content:center;flex:0 0 auto">' + icon + '</div></div>'
      + '<div style="margin-top:7px;display:flex;align-items:baseline;gap:5px;position:relative"><span style="font-size:25px;font-weight:900;color:#fff;font-variant-numeric:tabular-nums;line-height:1.1">' + val + '</span><span style="font-size:11px;color:#93a7c2;font-weight:800">' + unit + '</span></div>'
      + '<div style="font-size:10.5px;color:#7c8ba1;margin-top:3px;position:relative">' + note + '</div>'
      + '<div style="font-size:10.5px;color:#6b7f99;margin-top:5px;position:relative">' + sub + '</div>'
      + '</div>';
  }
  window.pmProfCards = function (cards) { if (P) { P.cards = cards || []; paint(); } };

  function paint() {
    var host = document.getElementById('pmProfBody'); if (!host || !P) return;
    var ph = P.phone ? esc(P.phone) : 'مفيش رقم مسجّل';
    var badge = P.phone ? (P.phone_confirmed
      ? '<span style="background:#12301f;color:#6ee7a8;border:1px solid #1f5c3a;border-radius:999px;padding:1px 7px;font-size:10px;font-weight:800">مؤكد</span>'
      : '<span style="background:#3a2a10;color:#f0c46a;border:1px solid #6b5220;border-radius:999px;padding:1px 7px;font-size:10px;font-weight:800">غير مؤكد</span>') : '';
    var hidden = (P.phone && !P.show_phone) ? '<span style="background:#2a1f0a;color:#f0c46a;border:1px solid #6b5220;border-radius:999px;padding:1px 7px;font-size:10px;font-weight:800">مخفي</span>' : '';
    var ava = (P.photo_b64 || P.photo_url)
      ? '<img src="' + esc(P.photo_b64 || P.photo_url) + '" style="width:100%;height:100%;object-fit:cover">'
      : esc(String(P.display_name || '؟').trim().charAt(0));
    host.innerHTML =
      '<div style="display:flex;align-items:center;gap:11px">'
      + '<div style="width:58px;height:58px;border-radius:50%;border:2.5px solid #e6c36a;background:radial-gradient(circle at 35% 30%,#223c66,#0b1626);display:flex;align-items:center;justify-content:center;overflow:hidden;flex:0 0 auto;font-weight:900;color:#e8c658;font-size:20px">' + ava + '</div>'
      + '<div style="flex:1;min-width:0">'
      + '<div style="font-size:15px;font-weight:900;color:#fff;line-height:1.35;word-break:break-word;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">' + esc(P.display_name || '') + '</div>'
      + '<div dir="ltr" style="font-size:12px;color:#94a3b8;margin-top:3px;text-align:right">' + ph + '</div>'
      + '<div style="margin-top:3px;display:flex;gap:4px;flex-wrap:wrap">' + badge + hidden + '</div>'
      + '</div>'
      + '<button type="button" onclick="try{pmProfEdit()}catch(e){}" style="background:linear-gradient(180deg,#f0cd6d,#d8ab3f);color:#20180a;border:0;border-radius:10px;padding:8px 11px;font:900 12px Cairo,sans-serif;cursor:pointer;flex:0 0 auto">تعديل البيانات</button>'
      + '</div>'
      + (P.bio ? '<div style="margin-top:9px;font-size:12px;color:#cbd5e1;line-height:1.7">' + esc(P.bio) + '</div>' : '')
      + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:11px">'
      + '<div style="' + TILE + '"><div style="' + TL + '">العضوية</div><div style="' + TV + '">' + esc(P.plan || kindAr(P.kind)) + '</div></div>'
      + '<div style="' + TILE + '"><div style="' + TL + '">حالة الحساب</div><div style="' + TV + ';color:' + (P.status === 'active' ? '#6ee7a8' : '#f0c46a') + '">' + (P.status === 'active' ? 'ساري' : 'منتهي') + '</div></div>'
      + '<div style="' + TILE + '"><div style="' + TL + '">البداية</div><div style="' + TV + '">' + dt(P.start_at) + '</div></div>'
      + '<div style="' + TILE + '"><div style="' + TL + '">النهاية</div><div style="' + TV + '">' + dt(P.end_at) + '</div></div>'
      + '</div>'
      + togglesHTML()
      + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:11px">'
      + bigCard('shares', 'أسهمي', 'الحصص المسجّلة باسمك', '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l5-6 4 3 5-7"/><path d="M3 21h18"/></svg>')
      + bigCard('offers', 'عروضي', 'العروض المتاحة ليك', '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e8c658" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V4h9l8.6 8.6a1.4 1.4 0 0 1 0 2.8z"/><circle cx="7.5" cy="8.5" r="1.3"/></svg>')
      + '</div>'
      + offersHTML()
      + clientsHTML();
    try { bindOfferButtons(); } catch (eB) { }
    /* صورة الهيدر من نفس حقل صورة الكارت بالظبط. لو مفيش صورة: أول حرف من الاسم في دايرة أنيقة */
    var hv = document.getElementById('pmHeroAva');
    if (hv) {
      if (P.photo_b64 || P.photo_url) {
        hv.innerHTML = '<img src="' + esc(P.photo_b64 || P.photo_url) + '" style="width:100%;height:100%;object-fit:cover">';
      } else {
        hv.innerHTML = '<span style="font-weight:900;color:#e8c658;font-size:30px;line-height:1">' + esc(String(P.display_name || '؟').trim().charAt(0)) + '</span>';
      }
    }
    var sp = document.getElementById('pmSwPhone');
    if (sp) sp.onclick = function () { saveToggle(!P.show_phone, P.notify_on); };
    var sn = document.getElementById('pmSwNotify');
    if (sn) sn.onclick = function () { saveToggle(P.show_phone, !P.notify_on); };
    if (typeof window.goldChatUnread === 'function') {
      try {
        window.goldChatUnread(function (n) {
          var bd = document.getElementById('pmChatBadge'); if (!bd) return;
          if (n > 0) { bd.textContent = ar(n); bd.style.display = 'inline-block'; } else { bd.style.display = 'none'; }
        });
      } catch (e) { }
    }
  }

  function chatPreview() {
    var box = document.getElementById('pmGcLast'); if (!box || !tok()) return;
    rpc('prem_gold_list', { p_token: tok(), p_after: 0, p_limit: 3 }).then(function (j) {
      var rows = (j && j.rows) || [];
      if (!rows.length) { box.textContent = 'لسه مفيش رسايل في الدردشة الذهبية'; return; }
      box.innerHTML = rows.slice(-3).map(function (r) {
        return '<div style="background:#0e1a2b;border:1px solid #22314a;border-radius:10px;padding:6px 8px;margin-top:5px">'
          + '<div style="font-size:10.5px;font-weight:900;color:' + (r.mine ? '#e8c658' : '#9fb3cc') + '">' + (r.mine ? 'أنا' : esc(r.name || 'مشترك')) + ' <span style="color:#6b7f99;font-weight:700">' + tm(r.at) + '</span></div>'
          + '<div style="font-size:11.5px;line-height:1.6;margin-top:2px;color:#cbd5e1;white-space:pre-wrap;word-break:break-word">' + esc(r.body) + '</div></div>';
      }).join('');
    }).catch(function () { });
  }

  function saveToggle(a, b) {
    rpc('prem_profile_save', { p_token: tok(), p_display_name: P.display_name, p_bio: P.bio || '', p_photo_b64: '', p_show_phone: a, p_notify_on: b, p_phone2: P.phone2 || '' })
      .then(function (j) { P = j; paint(); flash('اتحفظ '); })
      .catch(function (e) { flash(e.message, true); });
  }
  function flash(t, bad) {
    var m = document.getElementById('pmProfMsg'); if (!m) return;
    m.style.color = bad ? '#f87171' : '#6ee7a8'; m.textContent = t;
    setTimeout(function () { if (m) m.textContent = ''; }, 2500);
  }

  window.pmChatOpen = function () { try { if (typeof window.goldChatOpen === 'function') window.goldChatOpen(); } catch (e) { } };

  window.pmProfileLoad = function () {
    var host = document.getElementById('pmProfBody');
    if (!host) return;
    if (!tok()) { host.innerHTML = ''; return; }
    /* 935: لو البروفايل ما وصلش في ٦ ثواني، بنرسم كارت بسيط من بيانات الدخول
       بدل ما الصندوق يفضل «يتحمّل…» للأبد وصورته تفضل أيقونة فاضية. */
    setTimeout(function () {
      try {
        var h = document.getElementById('pmProfBody');
        if (!h || !/يتحمّل|ينتحل/.test(h.textContent || '')) return;
        var nm = (window.__pmMe && (window.__pmMe.display_name || window.__pmMe.username)) || '';
        var ph = (window.__pmMe && window.__pmMe.phone) || '';
        h.innerHTML = '<div style="display:flex;align-items:center;gap:10px;padding:6px 2px">'
          + '<span style="width:44px;height:44px;border-radius:50%;background:#13233b;border:1.5px solid #c9a24a66;display:inline-flex;align-items:center;justify-content:center;color:#e6c36a;font:900 18px Cairo,sans-serif">' + esc(String(nm || '؟').trim().charAt(0)) + '</span>'
          + '<span style="text-align:right"><b style="display:block;color:#f2e3ac;font:900 14px Cairo,sans-serif">' + esc(nm) + '</b>'
          + '<span style="color:#94a3b8;font:700 12px Cairo,sans-serif;direction:ltr;display:inline-block">' + esc(ph) + '</span></span></div>';
      } catch (e0) { }
    }, 6000);
    rpc('prem_offers_list', { p_token: tok() }).then(function (l) { OFFERS = l || []; paint(); }).catch(function () { });
    rpc('prem_shares_mine', { p_token: tok() }).then(function (m) { MYSH = m || null; paint(); }).catch(function () { });
    rpc('prem_profile_get', { p_token: tok() }).then(function (j) { P = j; window.__pmProf = j; paint(); if (!window.__pmEndOk) { try { dash(); } catch (eD) { } } })
      .catch(function (e) {
        host.innerHTML = '<div style="text-align:center;color:#f0c46a;font-size:12px;padding:6px">تعذر تحميل البروفايل: ' + esc(e.message) + '</div>';
      });
  };

  /* ===== شاشة تعديل البيانات ===== */
  var pic = '';
  window.pmProfEdit = function () {
    if (!P) return;
    var old = document.getElementById('pmProfEditOv'); if (old) old.remove();
    pic = '';
    var IN = 'width:100%;box-sizing:border-box;background:#0b1626;border:1px solid #2a3b55;border-radius:10px;padding:10px 12px;color:#fff;font:600 13.5px Cairo,sans-serif;margin-bottom:9px;outline:none';
    var ov = document.createElement('div');
    ov.id = 'pmProfEditOv';
    ov.setAttribute('dir', 'rtl');
    ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#08111d;overflow:auto;padding:16px 14px 26px;-webkit-overflow-scrolling:touch';
    var ava0 = (P.photo_b64 || P.photo_url)
      ? '<img id="pmEdAva" src="' + esc(P.photo_b64 || P.photo_url) + '" style="width:100%;height:100%;object-fit:cover">'
      : '<span id="pmEdAva">' + esc(String(P.display_name || '؟').trim().charAt(0)) + '</span>';
    ov.innerHTML =
      '<div style="max-width:520px;margin:0 auto">'
      + '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">'
      + '<div style="font-size:16px;font-weight:900;color:#e6c36a">تعديل بياناتي</div>'
      + '<button type="button" id="pmEdClose" style="background:#1b2b44;border:1px solid #2a3b55;color:#cbd5e1;border-radius:10px;padding:6px 12px;font:900 12.5px Cairo,sans-serif;cursor:pointer">رجوع</button>'
      + '</div>'
      + '<div style="text-align:center;margin-bottom:14px">'
      + '<div id="pmEdAvaBox" style="width:92px;height:92px;margin:0 auto;border-radius:50%;border:2.5px solid #e6c36a;background:radial-gradient(circle at 35% 30%,#223c66,#0b1626);display:flex;align-items:center;justify-content:center;overflow:hidden;font-weight:900;color:#e8c658;font-size:30px">' + ava0 + '</div>'
      + '<div style="display:flex;gap:7px;justify-content:center;margin-top:10px">'
      + '<label style="background:#1b2b44;border:1px solid #2a3b55;color:#cbd5e1;border-radius:10px;padding:7px 12px;font:900 12px Cairo,sans-serif;cursor:pointer">صورة من الجهاز<input type="file" id="pmEdFile" accept="image/*" style="display:none"></label>'
      + '<button type="button" id="pmEdCam" style="background:#1b2b44;border:1px solid #2a3b55;color:#cbd5e1;border-radius:10px;padding:7px 12px;font:900 12px Cairo,sans-serif;cursor:pointer">كاميرا</button>'
      + '</div>'
      + '<input type="file" id="pmEdFile2" accept="image/*" capture="user" style="display:none">'
      + '</div>'
      + '<div style="font-size:12px;color:#94a3b8;margin-bottom:5px">الاسم</div>'
      + '<input id="pmEdName" maxlength="40" value="' + esc(P.display_name || '') + '" style="' + IN + '">'
      + '<div style="font-size:12px;color:#94a3b8;margin-bottom:5px">نبذة عنك (اختياري — ١٦٠ حرف)</div>'
      + '<textarea id="pmEdBio" maxlength="160" rows="3" style="' + IN + ';resize:vertical">' + esc(P.bio || '') + '</textarea>'
      + '<div style="font-size:12px;color:#94a3b8;margin-bottom:5px">رقم الموبايل</div>'
      + '<input id="pmEdPhone" inputmode="tel" value="' + esc(P.phone || '') + '" style="' + IN + '">'
      + '<div style="font-size:12px;color:#94a3b8;margin-bottom:5px">رقم موبايل إضافي (اختياري)</div>'
      + '<input id="pmEdPhone2" inputmode="tel" value="' + esc(P.phone2 || '') + '" style="' + IN + '">'
      + '<div style="background:#0e1b2e;border:1px solid #22314a;border-radius:12px;padding:10px 12px;margin:6px 0 10px">'
      + '<div style="display:flex;justify-content:space-between;align-items:center;font-size:13px;color:#cbd5e1"><span>إظهار رقم الموبايل للمشتركين</span><span id="pmEdSwPhone" role="button" style="cursor:pointer;font-weight:900;color:' + (P.show_phone ? '#6ee7a8' : '#8fa3bd') + '">' + (P.show_phone ? 'مفتوح' : 'مقفول') + '</span></div>'
      + '<div style="display:flex;justify-content:space-between;align-items:center;font-size:13px;color:#cbd5e1;margin-top:8px"><span>الإشعارات</span><span id="pmEdSwNotify" role="button" style="cursor:pointer;font-weight:900;color:' + (P.notify_on ? '#6ee7a8' : '#8fa3bd') + '">' + (P.notify_on ? 'مفتوح' : 'مقفول') + '</span></div>'
      + '</div>'
      + '<button type="button" id="pmEdSave" style="width:100%;background:linear-gradient(180deg,#f0cd6d,#d8ab3f);color:#20180a;border:0;border-radius:12px;padding:12px;font:900 15px Cairo,sans-serif;cursor:pointer">حفظ البيانات</button>'
      + '<div id="pmEdMsg" style="min-height:18px;margin-top:9px;font-size:13px;text-align:center"></div>'
      + '</div>';
    document.body.appendChild(ov);
    var st = { show: !!P.show_phone, notify: !!P.notify_on };
    function setAva(url) {
      var b = document.getElementById('pmEdAvaBox');
      if (b) b.innerHTML = '<img src="' + url + '" style="width:100%;height:100%;object-fit:cover">';
    }
    function wire(inp) {
      if (!inp) return;
      inp.addEventListener('change', function () {
        var f = inp.files && inp.files[0]; if (!f) return;
        var rd = new FileReader();
        rd.onload = function () {
          var im = new Image();
          im.onload = function () {
            var m = Math.min(im.width, im.height), S = 320, c = document.createElement('canvas');
            c.width = S; c.height = S;
            c.getContext('2d').drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, S, S);
            pic = c.toDataURL('image/jpeg', 0.82); setAva(pic);
          };
          im.onerror = function () { msg('الصورة مش مقروءة — جرّب صورة تانية', true); };
          im.src = rd.result;
        };
        rd.readAsDataURL(f);
      });
    }
    wire(document.getElementById('pmEdFile'));
    wire(document.getElementById('pmEdFile2'));
    document.getElementById('pmEdCam').onclick = function () { var f2 = document.getElementById('pmEdFile2'); if (f2) f2.click(); };
    document.getElementById('pmEdClose').onclick = function () { ov.remove(); };
    var sp = document.getElementById('pmEdSwPhone'), sn = document.getElementById('pmEdSwNotify');
    sp.onclick = function () { st.show = !st.show; sp.textContent = st.show ? 'مفتوح' : 'مقفول'; sp.style.color = st.show ? '#6ee7a8' : '#8fa3bd'; };
    sn.onclick = function () { st.notify = !st.notify; sn.textContent = st.notify ? 'مفتوح' : 'مقفول'; sn.style.color = st.notify ? '#6ee7a8' : '#8fa3bd'; };
    function msg(t, bad) { var m = document.getElementById('pmEdMsg'); if (m) { m.style.color = bad ? '#f87171' : '#6ee7a8'; m.textContent = t; } }
    document.getElementById('pmEdSave').onclick = function () {
      var btn = this; btn.disabled = true; btn.textContent = 'بيتحفظ…'; msg('');
      rpc('prem_profile_save_full', {
        p_token: tok(),
        p_display_name: document.getElementById('pmEdName').value,
        p_bio: document.getElementById('pmEdBio').value,
        p_photo_b64: pic,
        p_show_phone: st.show,
        p_notify_on: st.notify,
        p_phone: document.getElementById('pmEdPhone').value,
        p_phone2: document.getElementById('pmEdPhone2').value
      }).then(function (j) {
        P = j; pic = ''; ov.remove();
        try { var h = document.querySelector('.pmShimT'); if (h && P.display_name) h.textContent = 'أهلاً ' + P.display_name; } catch (e) { }
        paint(); flash('اتحفظ ');
      }).catch(function (e) {
        btn.disabled = false; btn.textContent = 'حفظ البيانات';
        msg(e.message || 'مش اتحفظ', true);
      });
    };
  };
})();
