/* ============================================================================
   aman-cards.js — كارت الشخص pcard2 (عقد المصمم v1) لكل شاشات الأشخاص في أمان
   BUILD: 20261215T1150Z-pcard2
   ----------------------------------------------------------------------------
   - مستقل تمامًا: كل الأنماط متحقونة من الملف ده في <style id="aman-cards-css">.
     مفيش أي اعتماد على الكلاسات المحقونة وقت التشغيل (.stf-*) ولا على أي CSS برّه.
   - بيحمّل خط Cairo بنفس أوزان التطبيق (400;600;700;800) لو مش محمّل.
   - الأربع حالات بارتفاع واحد (140px) وبمساحة سطر الرقم محفوظة حتى لو مفيش رقم.
   - أي وقت جوه نص بيتلفّ في <bdi dir="rtl"> عشان «ص/م» مايتقلبوش.
   - النقطة أول عنصر في الصف في RTL وملزوقة بالنص في كل الحالات.
   - لا يلمس أي شاشة تانية: كل قاعدة تحت .pcard2.
   ============================================================================ */
(function (global) {
  'use strict';

  var BUILD = '20261215T1150Z-pcard2';

  /* تسمية إشارة الظهور. النص الطويل «آخر ظهور على التطبيق» (190px) بيتقصّر
     جوه الكارت الحقيقي (306px عند ٣٦٠) مع شريحة «حاضر 9:12 ص» (87px)،
     فالمستخدم هنا الشكل القصير اللي بيسمّي الإشارة وبيعدّي في المساحة.
     لو التصميم عايز اللفظ الأطول: غيّر السطر ده بس واعرف إنه بيتقصّر عند ٣٦٠. */
  var PRESENCE_LABEL = 'ظهور التطبيق';

  /* ---------- خط Cairo ---------- */
  var FONT_HREF = 'https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap';
  function ensureFont() {
    try {
      if (document.getElementById('aman-cards-font')) return;
      var l = document.createElement('link');
      l.id = 'aman-cards-font';
      l.rel = 'stylesheet';
      l.href = FONT_HREF;
      (document.head || document.documentElement).appendChild(l);
    } catch (e) {}
  }

  /* ---------- الأنماط: عقد pcard2 حرفيًا + قيم بديلة للمتغيّرات الناقصة ---------- */
  var CSS = [
    /* القيم البديلة: التطبيق معرّفش --am-ok-solid و --am-wa-solid، فبنحطهم هنا
       على مستوى الكارت نفسه (مش على :root) عشان مانغيّرش أي توكن في التطبيق. */
    '.pcard2{--pc-ok-solid:var(--am-ok-solid,#1f9d5b);--pc-wa-solid:var(--am-wa-solid,#0f7a46);--pc-danger-solid:var(--am-danger-solid,#c0392b);--pc-accent:var(--am-accent,#d79f14);',
    'background:var(--am-surface,#fff);border:1px solid var(--am-line,#e7e1d2);border-radius:12px;overflow:hidden;margin-bottom:8px;height:140px;box-sizing:border-box;display:flex;flex-direction:column;box-shadow:var(--am-shadow-1,0 1px 8px rgba(11,21,80,.10));',
    'font-family:"Cairo",system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;text-align:start}',
    '.pcard2 *{box-sizing:border-box}',
    /* مؤشر «الكارت بيفتح التفاصيل» — شيفرون صغير في آخر الهيدر (شمال في RTL)،
       بعيد عن أزرار الاتصال والواتساب اللي في نص الكارت. */
    /* من غير opacity: تباين السهم في الفاتح كان ~3.44:1 وبقى 4.53:1 — والسهم هو المدخل الوحيد للتفاصيل */
    '.pcard2-go{flex:none;display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;color:var(--am-muted,#6b7080)}',
    '.pcard2-go svg{width:16px;height:16px;display:block}',
    '.pcard2-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}',
    '.pcard2[role="button"]:active .pcard2-go{transform:translateX(-1px)}',
    '.pcard2[role="button"]{cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.pcard2[role="button"]:active{background:var(--am-surface-2,#f4f5f9)}',
    '.pcard2[role="button"]:focus{outline:none}',
    '.pcard2[role="button"]:focus-visible{outline:2px solid var(--am-focus,#d79f14);outline-offset:2px}',
    '.pcard2-hd{display:flex;align-items:center;gap:10px;padding:8px 12px;min-height:52px;box-sizing:border-box;background:var(--am-surface-2,#f4f5f9);border-bottom:1px solid var(--am-line,#d9dceb)}',
    '.pcard2-av{flex:none;width:36px;height:36px;border-radius:50%;background:var(--am-primary-soft,#e8ebf7);color:var(--am-primary,#0b1550);display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800;line-height:1}',
    '.pcard2-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}',
    '.pcard2-n{font-size:15px;line-height:19px;height:19px;font-weight:800;color:var(--am-ink,#12172b);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.pcard2-r{font-size:12px;line-height:15px;height:15px;font-weight:600;color:var(--am-muted,#6b7080);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.pcard2-bd{flex:1;min-height:0;padding:10px 12px;display:flex;flex-direction:column;gap:6px;justify-content:center}',
    '.pcard2-row{display:flex;align-items:center;gap:8px;min-width:0}',
    '.pcard2-k{flex:none;font-size:12px;font-weight:600;color:var(--am-muted,#6b7080);white-space:nowrap}',
    '.pcard2-v{flex:1;min-width:0;font-size:13px;font-weight:700;color:var(--am-ink,#12172b);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.pcard2-tel{font-size:14px;font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:.2px;direction:ltr;unicode-bidi:isolate;text-align:left}',
    '.pcard2 bdi{direction:rtl;unicode-bidi:isolate;font-variant-numeric:tabular-nums}',
    '.pcard2-st,.pcard2-state{flex:1;min-width:0;display:flex;align-items:center;gap:5px}',
    '.pcard2-st .pcard2-v{flex:1;min-width:0}',
    '.pcard2-dot{flex:none;width:8px;height:8px;margin:0;padding:0;border-radius:50%;background:var(--am-muted,#6b7080)}',
    '.pcard2-dot.on{background:var(--pc-ok-solid)}',
    '.pcard2-dot.late{background:var(--pc-accent)}',
    '.pcard2-dot.bad{background:var(--pc-danger-solid)}',
    '.pcard2-btn{flex:none;width:44px;height:44px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;border:0;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.pcard2-btn svg{width:20px;height:20px}',
    '.pcard2-btn.call{background:var(--am-primary,#0b1550);color:#fff}',
    '.pcard2-btn.wa{background:var(--am-ok-bg,#eef8ef);color:var(--pc-wa-solid);border:1px solid var(--am-ok-line,#bfe3c4)}',
    '.pcard2-btn:active{transform:translateY(1px)}',
    '.pcard2 .st-on{color:var(--am-ok-ink,#0d5c33)!important}',
    '.pcard2 .st-late{color:var(--am-ink,#12172b)!important}',
    '.pcard2 .st-bad{color:var(--am-danger-ink,#7d1d13)!important}',
    /* أزرار الشاشات (موافقة/إيقاف/تعديل/حذف) — تحت الكارت، بره الـ140px */
    '.pcard2-acts{display:flex;flex-wrap:wrap;gap:8px;margin:-2px 0 12px}',
    '.pcard2-acts button{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:0 16px;border-radius:10px;font-family:inherit;font-size:13px;font-weight:700;background:var(--am-surface,#fff);border:1px solid var(--am-line-strong,#b9bed4);color:var(--am-primary,#0b1550);margin:0;cursor:pointer}',
    '.pcard2-acts button.pri{background:var(--am-primary,#0b1550);border-color:var(--am-primary,#0b1550);color:var(--am-primary-ink,#fff);font-weight:800}',
    '.pcard2-acts button.del{color:var(--am-danger-ink,#7d1d13);border-color:var(--am-danger-line,#f3c3bf)}',
    /* الوضع الليلي: التطبيق بيحط .dark على body — التوكنز بتتغيّر لوحدها،
       وده بس للقيم البديلة الناقصة عشان النقطة وواتساب يفضلوا واضحين. */
    '.dark .pcard2{--pc-ok-solid:#2fbe78;--pc-wa-solid:#5fd39b;--pc-danger-solid:#e05a4f}',
    /* الوضع الليلي: --am-primary في التطبيق (#3b4bb0) على --am-primary-soft (#1e2750)
       تباينه ضعيف جدًا في الحرف الأول — نستخدم primary-ink (أبيض) بدلًا منه. */
    '.dark .pcard2-av{color:var(--am-primary-ink,#fff)}',
    '.dark .pcard2-btn.call{background:var(--am-primary,#3b4bb0);color:var(--am-primary-ink,#fff)}'
  ].join('\n');

  /* الحقن لازم يحصل وقت تحميل الموديول نفسه، مش مستني DOMContentLoaded:
     الصفحة بترجع لشاشة الفريق وترسم الكروت جوه boot() قبل الحدث ده، فلو
     الاستايل اتأجل الكارت بيرسم لحظة بارتفاع كبير. الحقن هنا متكررش نفسه:
     لو <style id="aman-cards-css"> موجود بنكتفي بتحديث محتواه لو البيلد اتغيّر. */
  function inject() {
    try {
      ensureFont();
      var el = document.getElementById('aman-cards-css');
      if (el) {
        if (el.getAttribute('data-build') !== BUILD) {
          el.textContent = CSS;
          el.setAttribute('data-build', BUILD);
        }
        return el;
      }
      var s = document.createElement('style');
      s.id = 'aman-cards-css';
      s.setAttribute('data-build', BUILD);
      s.textContent = CSS;
      (document.head || document.documentElement).appendChild(s);
      return s;
    } catch (e) { return null; }
  }

  /* ---------- أدوات ---------- */
  var AR_DIGITS = /[\u0660-\u0669]/g;
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function latinDigits(s) {
    return String(s == null ? '' : s).replace(AR_DIGITS, function (d) {
      return String(d.charCodeAt(0) - 0x0660);
    });
  }
  function localPhone(p) {
    var d = latinDigits(p).replace(/[^0-9]/g, '');
    if (!d) return '';
    if (d.slice(0, 4) === '0020') d = d.slice(4);
    else if (d.slice(0, 2) === '00') d = d.slice(2);
    if (d.length === 12 && d.slice(0, 2) === '20') d = d.slice(2);
    if (d.length === 10 && d.charAt(0) !== '0') d = '0' + d;
    return d;
  }
  function fmtPhone(p) {
    var d = localPhone(p);
    if (!d) return '';
    if (d.length === 11) return d.slice(0, 4) + ' ' + d.slice(4, 7) + ' ' + d.slice(7);
    if (d.length === 10) return d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6);
    return d;
  }
  function waNumber(p) {
    var d = localPhone(p);
    if (!d) return '';
    if (d.length === 11 && d.charAt(0) === '0') return '20' + d.slice(1);
    if (d.length === 10 && /^1[0125]/.test(d)) return '20' + d;
    return d;
  }
  function toDate(v) {
    if (v == null || v === '') return null;
    if (v instanceof Date) return isNaN(v.getTime()) ? null : v;
    var s = String(v).trim();
    if (!s) return null;
    var iso = /[zZ]$|[+\-]\d{2}:?\d{2}$/.test(s) ? s : s.replace(' ', 'T');
    var d = new Date(iso);
    if (isNaN(d.getTime())) d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function hhmm(d) {
    var h = d.getHours(), m = d.getMinutes(), ap = h < 12 ? 'ص' : 'م';
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return h12 + ':' + pad2(m) + ' ' + ap;
  }
  /* كل وقت بيتلف في bdi عشان «ص/م» مايتقلبوش */
  /* .dtl هي استثناء «حارس الأرقام» في التطبيق: أي أرقام عربية-هندية جوّاها بتفضل زي ما هي.
     من غيرها الحارس بيحوّل الأرقام للاتيني بعد أول تحديث. */
  function bdi(t) { return t ? '<bdi dir="rtl" class="dtl">' + esc(t) + '</bdi>' : ''; }
  function timeOf(v) { var d = toDate(v); return d ? bdi(hhmm(d)) : ''; }
  function clockTime(v) { var d = toDate(v); return d ? hhmm(d) : ''; }
  /* «10:00» أو «09:12» (وقت مش تاريخ) → «10:00 ص» */
  function clockOf(v) {
    var s = String(v == null ? '' : v).trim();
    if (!s) return '';
    var m = s.match(/(\d{1,2}):(\d{2})/);
    if (!m) { var d0 = toDate(s); return d0 ? hhmm(d0) : s; }
    var h = Number(m[1]), mm = m[2], ap = h < 12 ? 'ص' : 'م';
    /* \b مش بيشتغل مع الحروف العربية: بنشوف ص/م بحتة */
    if (s.indexOf('م') >= 0) ap = 'م'; else if (s.indexOf('ص') >= 0) ap = 'ص';
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return h12 + ':' + mm + ' ' + ap;
  }
  function clockOfBdi(v) { var t = clockOf(v); return t ? bdi(t) : ''; }
  /* وقت الشريحة: الأرقام عربي-هندية زي باقي الكارت، والوقت نفسه جوّه .dtl
     (استثناء حارس الأرقام) و«ص/م» برّه الغلاف. */
  function chipClock(v) {
    var t = clockOf(v);
    if (!t) return '';
    var m = t.match(/^(.+?)\s*(ص|م)$/);
    if (!m) return bdi(arDigits(t));
    return bdi(arDigits(m[1])) + ' ' + m[2];
  }
  /* ===== التاريخ بصيغة التطبيق: ١٠ ديسمبر ٢٠٢٦ · ٣:١٠ ص =====
     كل حسابات اليوم/أمس والساعة بتتعمل بتوقيت القاهرة مش بتوقيت الجهاز. */
  var AR_MON = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  var CAIRO_TZ = 'Africa/Cairo';
  function cairoParts(d) {
    try {
      var f = new Intl.DateTimeFormat('en-GB', { timeZone: CAIRO_TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
      var o = {}, p = f.formatToParts(d);
      for (var i = 0; i < p.length; i++) o[p[i].type] = p[i].value;
      if (!o.year) throw 0;
      return { y: Number(o.year), m: Number(o.month), d: Number(o.day), h: Number(o.hour) % 24, min: Number(o.minute) };
    } catch (e) {
      return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(), h: d.getHours(), min: d.getMinutes() };
    }
  }
  function arDigits(s) { return String(s == null ? '' : s).replace(/[0-9]/g, function (x) { return '٠١٢٣٤٥٦٧٨٩'[x]; }); }
  function cairoClock(p) { var ap = p.h < 12 ? 'ص' : 'م', h12 = p.h % 12; if (h12 === 0) h12 = 12; return h12 + ':' + (p.min < 10 ? '0' : '') + p.min + ' ' + ap; }
  function cairoDate(p) { return p.d + ' ' + AR_MON[p.m - 1] + ' ' + p.y; }
  /* في الكارت: نفس صيغة «آخر ظهور» بتاعة التطبيق (يوم + شهر عربي)، والسنة تظهر بس لو مش السنة الحالية */
  function cairoDateShort(p) {
    var nowY = cairoParts(new Date()).y;
    return p.d + ' ' + AR_MON[p.m - 1] + (p.y !== nowY ? ' ' + p.y : '');
  }
  function cairoDayNum(p) { return p.y * 10000 + p.m * 100 + p.d; }
  function cairoDiff(d) { return cairoDayNum(cairoParts(new Date())) - cairoDayNum(cairoParts(d)); }

  /* نفس تنسيق dsp()/dAny() في التطبيق: ١٠ ديسمبر ٢٠٢٦ · ٣:١٠ ص */
  function dsp(v) {
    var d = toDate(v);
    if (!d) return '';
    var p = cairoParts(d);
    return arDigits(cairoDate(p) + ' · ' + cairoClock(p));
  }
  function dspBdi(v) { var t = dsp(v); return t ? bdi(t) : ''; }
  function startOfDay(d) { var x = new Date(d.getTime()); x.setHours(0, 0, 0, 0); return x; }
  function dayDiff(d) {
    var a = startOfDay(new Date()), b = startOfDay(d);
    return Math.round((a - b) / 86400000);
  }
  function shortDate(d) { return d.getDate() + '/' + (d.getMonth() + 1); }
  function initials(name) {
    var s = String(name || '').trim();
    return s ? s.charAt(0) : '؟';
  }
  function num(n) { return String(latinDigits(n)); }

  /* ---------- الحالة: قائمة مغلقة ---------- */
  /* kind: on | seen | never | late | bad   (dot: on | late | bad | '') */
  function presence(u) {
    u = u || {};
    var st = String(u.status || '');
    if (st === 'blocked' || st === 'stopped' || st === 'suspended')
      return { kind: 'bad', dot: 'bad', text: 'الحساب موقوف' };
    if (st === 'pending')
      return { kind: 'bad', dot: 'late', text: 'بانتظار الموافقة' };
    if (u.online === true)
      return { kind: 'on', dot: 'on', text: 'متصل الآن' };
    var d = toDate(u.last_seen);
    /* مفيش بيانات ظهور = حالة مجهولة، مش «مش دخل التطبيق»: غياب الدليل
       مش دليل على حاجة. الحالات المثبتة فوق بتفضل زي ما هي. */
    /* مفيش بيانات ظهور: مفيش نص خالص — الكارت مايولّدش سطر حالة،
       وشريحة الحضور بتفضل مكانها. */
    if (!d) return { kind: 'unknown', dot: '', text: '' };
    var diff = cairoDiff(d);
    /* النهاردة أو أونلاين: الوقت كفاية. قبل النهاردة: بنسمّي الإشارة (نشاط التطبيق)
       ومن غير ساعة — عشان مايتقريش كأنه عن الحضور. مفيش إخفاء لأي حقيقة. */
    if (diff <= 0) return { kind: 'seen', dot: '', text: 'آخر ظهور ' + bdi(arDigits(cairoClock(cairoParts(d)))) };
    if (diff === 1) return { kind: 'seen', dot: '', text: PRESENCE_LABEL + ': امبارح' };
    return { kind: 'seen', dot: '', text: PRESENCE_LABEL + ': ' + bdi(arDigits(cairoDateShort(cairoParts(d)))) };
  }

  function shiftMinutes(shift) {
    var m = String(shift || '10:00').match(/(\d{1,2}):(\d{2})/);
    if (!m) return 600;
    return Number(m[1]) * 60 + Number(m[2]);
  }
  function shiftStarted(shift) {
    /* توقيت القاهرة مش توقيت الجهاز */
    var p = cairoParts(new Date());
    return (p.h * 60 + p.min) >= shiftMinutes(shift);
  }

  /* نص الموقع — مصدره التطبيق بس (الويب مش بيبعت موقع).
     loc = {at:'2026-12-14 14:30', dist:981, radius:150} */
  function locText(loc) {
    loc = loc || {};
    var dist = (loc.dist == null || loc.dist === '') ? null : Number(loc.dist);
    var radius = (loc.radius == null || loc.radius === '') ? 150 : Number(loc.radius);
    if (dist != null && isFinite(dist) && dist > radius) return 'برّه النطاق (' + num(Math.round(dist)) + ' م)';
    if (!loc.at && dist == null) return 'آخر موقع من التطبيق · مفيش نقاط';
    var t = dsp(loc.at);
    return 'آخر موقع من التطبيق' + (t ? ' · ' + t : '') + (dist != null && isFinite(dist) ? ' · ' + num(Math.round(dist)) + ' م من المكتب' : '');
  }

  /* الشريحة اليمين: حضور/شيفت — قائمة مغلقة */
  /* نص الشريحة: قصير عشان ٣٦٠، وكامل لقارئ الشاشة وللتفاصيل */
  var CHIP_NO_ATT = 'مفيش تسجيل حضور';
  var CHIP_NO_ATT_FULL = 'مفيش تسجيل حضور';
  function attChip(u, ctx) {
    ctx = ctx || {};
    var A = ctx.att || null;
    if (A && A['in']) {
      /* حاضر دايماً بالوقت؛ التأخير بيتكتب في سطر الحالة */
      return 'حاضر ' + chipClock(A['in']);
    }
    if (ctx.friday) return 'إجازة';
    /* «غايب» تتكتب بس لو المصدر قال غياب صريح. مفيش صف حضور = مفيش سجل،
       مش غياب — ووجود التطبيق حاجة وتسجيل الحضور حاجة تانية خالص. */
    var mark = String((A && (A.status || A.state || A.mark)) || (u && (u.att_status || u.attendance)) || '').trim();
    if (/^(absent|غياب|غايب|no_?show|no_?attend)$/i.test(mark)) return 'غايب';
    if (ctx.shift && !shiftStarted(ctx.shift)) return 'برّه الشيفت';
    /* نص قصير عشان المساحة عند ٣٦٠، والمعنى الكامل لقارئ الشاشة والتفاصيل */
    return CHIP_NO_ATT;
  }
  /* النص الكامل — للتفاصيل أو أي مكان فيه مساحة */
  function attFull(u, ctx) {
    var c = attChip(u, ctx);
    return c === CHIP_NO_ATT ? CHIP_NO_ATT_FULL : c;
  }

  /* ---------- الكارت ---------- */
  var ICON_CALL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16.5 16.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"/></svg>';
  var ICON_GO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7"/></svg>';
  var ICON_WA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.5L3.5 20.5l1.4-4.3A8.5 8.5 0 1 1 20.5 11.6z"/><path d="M8.8 8.2c.4-.1.7 0 .9.4l.8 1.5c.1.3 0 .5-.2.7l-.6.5c.5 1 1.3 1.8 2.3 2.3l.5-.6c.2-.2.4-.3.7-.2l1.5.8c.4.2.5.5.4.9-.2.7-.9 1.2-1.6 1.2-2.9 0-5.6-2.7-5.6-5.6 0-.7.5-1.4 1.2-1.6z"/></svg>';

  var STATE_CLASS = { on: 'st-on', late: 'st-late', bad: 'st-bad' };

  /* o = {name, sub, phone, text, kind, dot, chip, avatar, click, noPhoneText, extraClass, attrs} */
  function person(o) {
    o = o || {};
    var tel = localPhone(o.phone), wa = waNumber(o.phone);
    var row1;
    if (tel) {
      row1 = '<div class="pcard2-row">'
        + '<a class="pcard2-btn call" href="tel:+' + esc(tel) + '" aria-label="اتصال" title="اتصال"'
        + (o.click ? ' onclick="event.stopPropagation();"' : '') + '>' + ICON_CALL + '</a>'
        + '<a class="pcard2-btn wa" href="https://wa.me/' + esc(wa) + '" target="_blank" rel="noopener" aria-label="واتساب" title="واتساب"'
        + (o.click ? ' onclick="event.stopPropagation();"' : '') + '>' + ICON_WA + '</a>'
        + '<span class="pcard2-v pcard2-tel" dir="ltr">' + esc(fmtPhone(o.phone)) + '</span>'
        + '</div>';
    } else {
      /* مفيش رقم: نفس السطر بنفس الارتفاع، والنص مكان الرقم */
      row1 = '<div class="pcard2-row">'
        + '<span class="pcard2-v" style="color:var(--am-muted,#6b7080);font-weight:600">'
        + esc(o.noPhoneText || 'مفيش رقم مسجّل') + '</span>'
        + '</div>';
    }
    var dotCls = 'pcard2-dot' + (o.dot ? ' ' + o.dot : '');
    var txtCls = 'pcard2-v' + (STATE_CLASS[o.kind] ? ' ' + STATE_CLASS[o.kind] : '');
    var uidAttr = esc(o.uid != null ? o.uid : '');
    /* سطر الحالة مايتولدش لو نصه فاضي — مفيش سطر فاضي في الكارت */
    var hasState = !!(o.text && String(o.text).trim());
    /* النقطة والنص جوّه عنصر واحد ملزوقين — الشريحة لوحدها على الطرف التاني */
    /* مفيش data-prs هنا بقصد: presencePaint في index.html بيكتب textContent وبيستبدل
       className على أي [data-prs]، وده بيمسح النقطة والنص. التحديث بيتم من
       AmanCards.presenceTick() اللي الصفحة بتناديه بعد اللفة العامة. */
    var stateHTML = hasState
      ? '<span class="pcard2-state pcard2-st" data-card-state="' + uidAttr + '">'
        + '<i class="' + dotCls + '"></i>'
        + '<span class="' + txtCls + '">' + o.text + '</span>'
        + '</span>'
      : '';
    /* شريحة الحضور بتتولد دايماً لو موجودة، ومابتتشالش أبداً */
    /* الشريحة: الاسم الميسّر بيبدأ بالنص الظاهر وبيزوّد التوضيح، مش بيستبدله.
       aria-label بيدي الاسم الكامل، ولو قارئ تجاهله بيقرا المحتوى: الظاهر + المكمّل المخفي. */
    /* الشريحة: الاسم الميسّر بيبدأ بالنص الظاهر وبيزوّد التوضيح، مش بيستبدله.
       المحتوى نفسه بيتحط زي ما هو (شريحة الحضور فيها <bdi> لوقت عربي)، والـaria-label
       بياخد النص من غير وسوم. */
    var chipRaw = o.chip ? String(o.chip) : '';
    var chipText = chipRaw.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
    var chipHTML = chipRaw
      ? '<span class="pcard2-k" style="margin-inline-start:auto"'
        + (o.chipFull ? ' aria-label="' + esc(chipText + '، ' + o.chipFull) + '"' : '')
        + '>' + chipRaw
        + (o.chipFull ? '<span class="pcard2-sr">، ' + esc(o.chipFull) + '</span>' : '')
        + '</span>'
      : '';
    var row2 = (stateHTML || chipHTML)
      ? '<div class="pcard2-row" data-state-row="' + uidAttr + '">' + stateHTML + chipHTML + '</div>'
      : '';
    var clickAttr = o.click
      ? ' role="button" tabindex="0" onclick="' + esc(o.click) + '" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){' + esc(o.click) + '}"'
      : '';
    /* height/box-sizing/overflow مكرّرين inline بنفس قيمة العقد (140px) عشان أول رسم
       قبل ما الاستايل يتحسب مايطلعش كارت طويل. نفس التصميم بالحرف. */
    return '<div class="pcard2' + (o.extraClass ? ' ' + o.extraClass : '') + '" data-pcard2="1"'
      + ' style="height:140px;box-sizing:border-box;overflow:hidden"' + clickAttr + (o.attrs || '') + '>'
      + '<div class="pcard2-hd">'
      + '<span class="pcard2-av">' + esc(o.avatar || initials(o.name)) + '</span>'
      + '<span class="pcard2-t"><span class="pcard2-n">' + esc(o.name || '') + '</span>'
      + '<span class="pcard2-r">' + esc(o.sub || '') + '</span></span>'
      + (o.click ? '<span class="pcard2-go" aria-hidden="true">' + ICON_GO + '</span>' : '')
      + '</div>'
      + '<div class="pcard2-bd">' + row1 + row2 + '</div>'
      + '</div>';
  }

  /* ---------- موظف / سيلز (شاشة الموظفين) ----------
     u: {id,name,role,username,phone,status,online,last_seen}
     ctx: {att:{in,out,late_min}, shift:'10:00', friday:bool, roleLabel:'سيلر',
           dupName:bool, click:'staffOpen(12)', chip:'...'} */
  function staff(u, ctx) {
    u = u || {}; ctx = ctx || {};
    var P = presence(u);
    var A = ctx.att || null;
    var late = !!(A && A['in'] && Number(A.late_min || 0) > 0);
    var kind = P.kind, dot = P.dot, text = P.text;
    if (late && P.kind !== 'on' && P.kind !== 'bad') {
      kind = 'late'; dot = 'late'; text = 'متأخر ' + num(A.late_min) + ' د';
    }
    var chip = ctx.chip != null ? ctx.chip : attChip(u, ctx);
    /* الحالة الأمنية (موقوف/بانتظار الموافقة) مالهاش علاقة بالحضور —
       مفيش «غايب» من هنا؛ الشريحة بتيجي من سجل الحضور بس. */
    /* مسافة أطول من النطاق المسموح أهم من «غايب» — بتظهر في الشريحة */
    if (ctx.chip == null && ctx.loc && ctx.loc.dist != null && Number(ctx.loc.dist) > (ctx.loc.radius || 150)) {
      chip = 'برّه النطاق (' + num(Math.round(Number(ctx.loc.dist))) + ' م)';
    }
    var role = ctx.roleLabel || '';
    var sub = role;
    if (ctx.dupName && u.username && role) sub = role + ' · ' + u.username;
    else if (!role && u.username) sub = u.username;
    return person({
      name: u.name || '',
      sub: sub,
      phone: u.phone,
      text: text, kind: kind, dot: dot,
      chip: chip,
      chipFull: (chip === CHIP_NO_ATT ? CHIP_NO_ATT_FULL : ''),
      uid: u.id,
      click: ctx.click,
      attrs: u.id != null ? ' data-id="' + esc(u.id) + '"' : ''
    });
  }

  /* ---------- حساب مستخدم (شاشة المستخدمين) ----------
     السطر التاني = حالة الحساب، والشريحة = الوجود.
     x: {id,name,role,username,phone,status,online,last_seen}
     ctx: {adm:bool, roleLabel:'مدير', click:'userOpen(3)', acts:[...]} */
  var ACC = {
    approved: { kind: 'on', dot: 'on', text: 'مفعّل' },
    pending: { kind: 'bad', dot: 'late', text: 'بانتظار الموافقة' },
    blocked: { kind: 'bad', dot: 'bad', text: 'الحساب موقوف' }
  };
  function user(x, ctx) {
    x = x || {}; ctx = ctx || {};
    var A = ACC[x.status] || { kind: '', dot: '', text: 'مش مفعّل' };
    var P = presence({ online: x.online, last_seen: x.last_seen });
    var chip = presenceShort(x);
    var role = ctx.roleLabel || '';
    var un = String(x.username || '').trim();
    var sub = role;
    if (un && role && un !== String(x.name || '').trim()) sub = role + ' · ' + un;
    else if (un && !role) sub = un;
    var html = person({
      name: x.name || '', sub: sub, phone: x.phone,
      text: A.text, kind: A.kind, dot: A.dot, chip: chip,
      uid: x.id,
      click: ctx.click, attrs: x.id != null ? ' data-id="' + esc(x.id) + '"' : ''
    });
    if (ctx.acts && ctx.acts.length) html += acts(ctx.acts);
    return html;
  }

  /* وجود مختصر للشريحة */
  function presenceShort(x) {
    var P = presence(x);
    if (P.kind === 'on') return 'متصل الآن';
    if (P.kind === 'never' || P.kind === 'unknown') return 'مفيش بيانات ظهور';
    var d = toDate(x && x.last_seen);
    if (!d) return '';
    var diff = cairoDiff(d);
    if (diff <= 0) return 'آخر ظهور ' + bdi(arDigits(cairoClock(cairoParts(d))));
    if (diff === 1) return PRESENCE_LABEL + ': امبارح';
    return PRESENCE_LABEL + ': ' + bdi(arDigits(cairoDateShort(cairoParts(d))));
  }

  function acts(list) {
    return '<div class="pcard2-acts">' + list.map(function (a) {
      var cls = a.kind === 'pri' ? ' class="pri"' : (a.kind === 'del' ? ' class="del"' : '');
      return '<button type="button"' + cls + ' onclick="' + esc(a.click || '') + '">' + esc(a.label || '') + '</button>';
    }).join('') + '</div>';
  }

  /* ---------- عميل ----------
     c: {id,name,phone,status,project,owner,last_touch}
     ctx: {click, sub:'عميل · أبكون مول', chip:'جديد'} */
  var CST = {
    new: 'جديد', contacted: 'تم التواصل', interested: 'مهتم', reserved: 'حجز',
    sold: 'بيع', lost: 'مش مهتم', follow: 'متابعة'
  };
  function client(c, ctx) {
    c = c || {}; ctx = ctx || {};
    var d = toDate(c.last_touch || c.last_contact || c.last_seen);
    var text, kind = '', dot = '';
    if (d) {
      var diff = cairoDiff(d);
      text = 'آخر تواصل ' + (diff <= 0 ? 'النهاردة ' + bdi(arDigits(cairoClock(cairoParts(d))))
        : diff === 1 ? 'أمس ' + bdi(arDigits(cairoClock(cairoParts(d))))
          : bdi(arDigits(cairoDateShort(cairoParts(d)) + ' · ' + cairoClock(cairoParts(d)))));
    } else { text = 'مفيش تواصل مسجّل'; }
    var sub = ctx.sub || ('عميل' + (c.project ? ' · ' + c.project : ''));
    return person({
      name: c.name || '', sub: sub, phone: c.phone,
      text: text, kind: kind, dot: dot,
      chip: ctx.chip != null ? ctx.chip : (CST[c.status] || ''),
      click: ctx.click, attrs: c.id != null ? ' data-id="' + esc(c.id) + '"' : ''
    });
  }

  /* ---------- بروكر ----------
     b: {id,name,phone,status,online,last_seen,units,deals}
     ctx: {click, chip} */
  function broker(b, ctx) {
    b = b || {}; ctx = ctx || {};
    var P = presence(b);
    var chip = ctx.chip != null ? ctx.chip
      : (b.units != null ? (num(b.units) + (Number(b.units) === 1 ? ' وحدة' : ' وحدات')) : attChip(b, {}));
    return person({
      name: b.name || '', sub: 'بروكر', phone: b.phone,
      text: P.text, kind: P.kind, dot: P.dot, chip: chip,
      uid: b.id,
      click: ctx.click, attrs: b.id != null ? ' data-id="' + esc(b.id) + '"' : ''
    });
  }

  /* تحديث الحالة في مكانها — على نفس مسار [data-prs] بتاع التطبيق.
     عربي بيندها من presenceTick() بعد ما يجيب الوجود الجديد. */
  function setState(el, u) {
    if (!el || !u) return false;
    var P = presence(u);
    var dot = el.querySelector('.pcard2-dot');
    var txt = el.querySelector('.pcard2-v');
    if (!dot || !txt) {
      /* حد برّه الموديول مسح الأطفال — نعيد بناءهم بنفس التنسيق */
      el.className = 'pcard2-state pcard2-st';
      el.innerHTML = '<i class="pcard2-dot' + (P.dot ? ' ' + P.dot : '') + '"></i>'
        + '<span class="pcard2-v' + (STATE_CLASS[P.kind] ? ' ' + STATE_CLASS[P.kind] : '') + '">' + P.text + '</span>';
      return true;
    }
    dot.className = 'pcard2-dot' + (P.dot ? ' ' + P.dot : '');
    txt.className = 'pcard2-v' + (STATE_CLASS[P.kind] ? ' ' + STATE_CLASS[P.kind] : '');
    txt.innerHTML = P.text;
    return true;
  }
  /* PRS_LIVE في التطبيق شكله {id, presence:{last_pulse, left_at}} — نطبّعه لـ{online,last_seen} */
  function normLive(u) {
    if (!u) return null;
    var pr = u.presence;
    if (!pr || (pr.last_pulse == null && pr.left_at == null)) return u;
    var lp = Date.parse(String(pr.last_pulse || '')) || 0;
    var lv = Date.parse(String(pr.left_at || '')) || 0;
    var on = !!lp && (Date.now() - lp) < 90000 && !(lv && lv >= lp);
    return {
      online: on,
      last_seen: pr.last_pulse || u.last_seen || null,
      status: u.status || (u.online === false && u.status === undefined ? undefined : u.status)
    };
  }

  /* سطر الحالة: بيتولد عند الحاجة (لو الظهور اتأخر عن الرسم) وبيتشال لو النص فاضي.
     شريحة الحضور مابتتلمسش. */
  function ensureStateRow(card, uid) {
    var row = card.querySelector('[data-state-row]');
    if (row) return row;
    var bd = card.querySelector('.pcard2-bd');
    if (!bd) return null;
    row = document.createElement('div');
    row.className = 'pcard2-row';
    row.setAttribute('data-state-row', String(uid == null ? '' : uid));
    bd.appendChild(row);
    return row;
  }
  function stateHTMLFor(uid, P) {
    var d = document.createElement('div');
    d.innerHTML = '<span class="pcard2-state pcard2-st" data-card-state="' + esc(uid == null ? '' : uid) + '">'
      + '<i class="pcard2-dot' + (P.dot ? ' ' + P.dot : '') + '"></i>'
      + '<span class="pcard2-v' + (STATE_CLASS[P.kind] ? ' ' + STATE_CLASS[P.kind] : '') + '">' + P.text + '</span>'
      + '</span>';
    return d.firstChild;
  }
  function presenceTick(byId) {
    var cards = document.querySelectorAll('.pcard2[data-pcard2]');
    var n = 0;
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var row = card.querySelector('[data-state-row]');
      var id = row ? row.getAttribute('data-state-row') : '';
      if (!id) continue;
      var u = byId && (byId[id] || (typeof byId.get === 'function' ? byId.get(id) : null));
      if (!u) continue;
      var nu = normLive(u);
      var P = presence(nu);
      var hasText = !!(P.text && String(P.text).trim());
      var el = card.querySelector('[data-card-state]');
      if (!hasText) {
        if (el && el.parentNode) el.parentNode.removeChild(el);   /* مفيش سطر حالة، الشريحة تفضل */
        n++;
        continue;
      }
      if (!el) {
        row = ensureStateRow(card, id);
        if (!row) continue;
        el = stateHTMLFor(id, P);
        row.insertBefore(el, row.firstChild);
        n++;
        continue;
      }
      if (setState(el, nu)) n++;
    }
    return n;
  }

  var AmanCards = {
    build: BUILD,
    inject: inject,
    css: CSS,
    person: person,
    staff: staff,
    user: user,
    client: client,
    broker: broker,
    acts: acts,
    presence: presence,
    presenceTick: presenceTick,
    setState: setState,
    fmtPhone: fmtPhone,
    waNumber: waNumber,
    clockTime: clockTime,
    clockOf: clockOf,
    dsp: dsp,
    locText: locText,
    presenceShort: presenceShort,
    attFull: attFull,
    helpers: { esc: esc, bdi: bdi, toDate: toDate, dayDiff: dayDiff, initials: initials }
  };
  global.AmanCards = AmanCards;

  if (typeof document !== 'undefined') {
    inject();                       /* فورًا — قبل أي كارت يترسم */
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject);
  }
})(typeof window !== 'undefined' ? window : this);
