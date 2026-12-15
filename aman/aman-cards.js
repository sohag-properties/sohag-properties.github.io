/* ============================================================================
   aman-cards.js — كارت الشخص pcard2 (عقد المصمم v1) لكل شاشات الأشخاص في أمان
   BUILD: 20261215T0315Z-pcard2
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

  var BUILD = '20261215T0415Z-pcard2';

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

  function inject() {
    try {
      ensureFont();
      if (document.getElementById('aman-cards-css')) return;
      var s = document.createElement('style');
      s.id = 'aman-cards-css';
      s.textContent = CSS;
      (document.head || document.documentElement).appendChild(s);
    } catch (e) {}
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
  function bdi(t) { return t ? '<bdi dir="rtl">' + esc(t) + '</bdi>' : ''; }
  function timeOf(v) { var d = toDate(v); return d ? bdi(hhmm(d)) : ''; }
  function clockTime(v) { var d = toDate(v); return d ? hhmm(d) : ''; }
  /* «10:00» أو «09:12» (وقت مش تاريخ) → «10:00 ص» */
  function clockOf(v) {
    var s = String(v == null ? '' : v).trim();
    if (!s) return '';
    var m = s.match(/(\d{1,2}):(\d{2})/);
    if (!m) { var d0 = toDate(s); return d0 ? hhmm(d0) : s; }
    var h = Number(m[1]), mm = m[2], ap = h < 12 ? 'ص' : 'م';
    if (/\bص\b/.test(s)) ap = 'ص'; else if (/\bم\b/.test(s)) ap = 'م';
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return h12 + ':' + mm + ' ' + ap;
  }
  function clockOfBdi(v) { var t = clockOf(v); return t ? bdi(t) : ''; }
  /* نفس تنسيق dsp() في التطبيق: 14/12/2026 · 2:30 م */
  function dsp(v) {
    var d = toDate(v);
    if (!d) return '';
    return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear() + ' · ' + hhmm(d);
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
    if (!d) return { kind: 'never', dot: '', text: 'مش دخل التطبيق' };
    var diff = dayDiff(d);
    if (diff <= 0) return { kind: 'seen', dot: '', text: 'آخر ظهور ' + bdi(hhmm(d)) };
    if (diff === 1) return { kind: 'seen', dot: '', text: 'آخر ظهور أمس ' + bdi(hhmm(d)) };
    return { kind: 'seen', dot: '', text: 'آخر ظهور ' + dspBdi(d) };
  }

  function shiftMinutes(shift) {
    var m = String(shift || '10:00').match(/(\d{1,2}):(\d{2})/);
    if (!m) return 600;
    return Number(m[1]) * 60 + Number(m[2]);
  }
  function shiftStarted(shift) {
    var n = new Date();
    return (n.getHours() * 60 + n.getMinutes()) >= shiftMinutes(shift);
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
  function attChip(u, ctx) {
    ctx = ctx || {};
    var A = ctx.att || null;
    if (A && A['in']) {
      /* حاضر دايماً بالوقت؛ التأخير بيتكتب في سطر الحالة */
      return 'حاضر ' + clockOfBdi(A['in']);
    }
    if (ctx.friday) return 'إجازة';
    if (ctx.shift && !shiftStarted(ctx.shift)) return 'برّه الشيفت';
    return 'غايب';
  }

  /* ---------- الكارت ---------- */
  var ICON_CALL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16.5 16.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"/></svg>';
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
    /* النقطة والنص جوّه عنصر واحد ملزوقين — الشريحة لوحدها على الطرف التاني */
    var prsAttr = (o.uid != null && o.uid !== '')
      ? ' data-prs="' + esc(o.uid) + '" data-mode="stf"' : '';
    var row2 = '<div class="pcard2-row">'
      + '<span class="pcard2-state pcard2-st"' + prsAttr + '>'
      + '<i class="' + dotCls + '"></i>'
      + '<span class="' + txtCls + '">' + (o.text || '') + '</span>'
      + '</span>'
      + (o.chip ? '<span class="pcard2-k" style="margin-inline-start:auto">' + o.chip + '</span>' : '')
      + '</div>';
    var clickAttr = o.click
      ? ' role="button" tabindex="0" onclick="' + esc(o.click) + '" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){' + esc(o.click) + '}"'
      : '';
    return '<div class="pcard2' + (o.extraClass ? ' ' + o.extraClass : '') + '" data-pcard2="1"' + clickAttr + (o.attrs || '') + '>'
      + '<div class="pcard2-hd">'
      + '<span class="pcard2-av">' + esc(o.avatar || initials(o.name)) + '</span>'
      + '<span class="pcard2-t"><span class="pcard2-n">' + esc(o.name || '') + '</span>'
      + '<span class="pcard2-r">' + esc(o.sub || '') + '</span></span>'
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
    if (P.kind === 'bad' && ctx.chip == null) chip = 'غايب';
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
    if (P.kind === 'never') return 'مش دخل التطبيق';
    var d = toDate(x && x.last_seen);
    if (!d) return '';
    var diff = dayDiff(d);
    if (diff <= 0) return 'آخر ظهور ' + bdi(hhmm(d));
    if (diff === 1) return 'آخر ظهور أمس ' + bdi(hhmm(d));
    return 'آخر ظهور ' + dspBdi(d);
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
      var diff = dayDiff(d);
      text = 'آخر تواصل ' + (diff <= 0 ? 'النهاردة ' + bdi(hhmm(d))
        : diff === 1 ? 'أمس ' + bdi(hhmm(d))
          : bdi(shortDate(d)) + ' ' + bdi(hhmm(d)));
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
    if (dot) dot.className = 'pcard2-dot' + (P.dot ? ' ' + P.dot : '');
    if (txt) {
      txt.className = 'pcard2-v' + (STATE_CLASS[P.kind] ? ' ' + STATE_CLASS[P.kind] : '');
      txt.innerHTML = P.text;
    }
    return true;
  }
  function presenceTick(byId) {
    var nodes = document.querySelectorAll('.pcard2 [data-prs]');
    var n = 0;
    for (var i = 0; i < nodes.length; i++) {
      var id = nodes[i].getAttribute('data-prs');
      var u = byId && (byId[id] || (typeof byId.get === 'function' ? byId.get(id) : null));
      if (u && setState(nodes[i], u)) n++;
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
    helpers: { esc: esc, bdi: bdi, toDate: toDate, dayDiff: dayDiff, initials: initials }
  };
  global.AmanCards = AmanCards;

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject);
    else inject();
  }
})(typeof window !== 'undefined' ? window : this);
