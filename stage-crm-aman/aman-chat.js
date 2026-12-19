/* ============================================================================
   aman-chat.js — شات أمان: محادثات الفريق + القناة الوحيدة للعميل (مدير المبيعات)
   BUILD: 20261215T0915Z-amanchat
   ----------------------------------------------------------------------------
   - مستقل: الستايل بيتحقن مرة واحدة في <style id="aman-chat-css">، ومفيش اعتماد
     على كلاسات وقت التشغيل (.stf-*) ولا على CSS برّه.
   - بيحمّل خط Cairo (400;600;700;800) لو مش محمّل.
   - أي وقت/رقم بيتلفّ في <bdi dir="ltr"> عشان «ص/م» و«س/د» مايتقلبوش في RTL.
   - الحكم على الصلاحيات من السيرفر (aman_chat_* + trigger على aman_crm_msgs)،
     الواجهة بتعرض بس.
   - الاستخدام:
       AmanChat.mount(el, {token: tok, onBack: fn});
       AmanChat.unread(tok).then(function(n){ ... });
   ============================================================================ */
(function (global) {
  'use strict';
  var BUILD = '20261215T0915Z-amanchat';
  var SB = 'https://nfjofcshfnemunbanhry.supabase.co';
  var KEY = 'sb_publishable_iGxbXIgK6sdMDWavVRq6lA_fVY46SVz';
  var FONT = 'https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap';

  /* ---------------- أدوات ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  /* dtl: التطبيق عنده حارس أرقام بيحوّل العربي-هندي لغربي إلا جوه .dtl — فبنلف الأرقام بيه */
  function bdi(v, dir) { return '<bdi dir="' + (dir || 'ltr') + '" class="ac-num dtl">' + esc(v) + '</bdi>'; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  /* أرقام عربية زي باقي التطبيق (arD) */
  var ARD = '٠١٢٣٤٥٦٧٨٩';
  function arD(v) { return String(v == null ? '' : v).replace(/[0-9]/g, function (c) { return ARD.charAt(+c); }); }
  function fmtTime(iso) {
    if (!iso) return '';
    var d = new Date(iso); if (isNaN(d.getTime())) return '';
    var h = d.getHours(), p = h < 12 ? 'ص' : 'م', h12 = h % 12; if (h12 === 0) h12 = 12;
    return bdi(arD(h12 + ':' + pad(d.getMinutes()))) + ' ' + p;
  }
  function sameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  var AM_MON = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  function fmtWhen(iso) {
    if (!iso) return '';
    var d = new Date(iso); if (isNaN(d.getTime())) return '';
    return bdi(arD(d.getDate())) + ' ' + AM_MON[d.getMonth()] + ' ' + bdi(arD(d.getFullYear())) + ' · ' + fmtTime(iso);
  }
  function initial(name) { var s = String(name || '').trim(); return s ? s.charAt(0) : '؟'; }

  /* ---------------- الاتصال بالسيرفر ---------------- */
  function call(fn, args) {
    if (typeof global.api === 'function') return global.api(fn, args);
    return fetch(SB + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(args || {})
    }).then(function (r) {
      return r.text().then(function (t) {
        if (!r.ok) { var m = t; try { var j = JSON.parse(t); m = j.message || j.hint || t; } catch (e) {} throw new Error(m); }
        return t ? JSON.parse(t) : null;
      });
    });
  }

  /* ---------------- الخط ---------------- */
  function ensureFont() {
    try {
      if (document.getElementById('aman-chat-font')) return;
      var l = document.createElement('link');
      l.id = 'aman-chat-font'; l.rel = 'stylesheet'; l.href = FONT;
      (document.head || document.documentElement).appendChild(l);
    } catch (e) {}
  }

  /* ---------------- الستايل ---------------- */
  var CSS = [
    '.ac{position:relative;--ac-h:min(74vh,620px);--ac-ink:var(--am-ink,#12172b);--ac-mut:var(--am-muted,#5f6676);--ac-sur:var(--am-surface,#fff);--ac-sur2:var(--am-surface-2,#f4f5f9);--ac-line:var(--am-line,#d9dceb);--ac-pri:var(--am-primary,#0b1550);--ac-pri2:var(--am-primary-soft,#e8ebf7);--ac-acc:var(--am-accent,#d79f14);--ac-ok:var(--am-ok,#1f9d5b);--ac-danger:var(--am-danger,#c0392b);display:flex;flex-direction:column;min-height:0;height:var(--ac-h);font-family:"Cairo",system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;color:var(--ac-ink);text-align:start;direction:rtl}',
    '.ac *{box-sizing:border-box}',
    '.ac-num{font-variant-numeric:tabular-nums;unicode-bidi:isolate}',
    '.ac-card{background:var(--ac-sur);border:1px solid var(--ac-line);border-radius:12px;margin-bottom:10px;overflow:hidden;box-shadow:var(--am-shadow-1,0 1px 8px rgba(11,21,80,.10))}',
    '.ac-hd{display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:1px solid var(--ac-line);background:var(--ac-sur2);min-height:48px}',
    '.ac-hd b{font-size:15px;line-height:20px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.ac-hd small{display:block;font-size:11.5px;line-height:15px;font-weight:600;color:var(--ac-mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.ac-grow{flex:1;min-width:0}',
    '.ac-back{flex:none;width:36px;height:36px;border-radius:10px;border:1px solid var(--ac-line);background:var(--ac-sur);color:var(--ac-pri);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0}',
    '.ac-back svg{width:18px;height:18px}',
    '.ac-row{display:flex;align-items:center;gap:10px;padding:11px 12px;border-bottom:1px solid var(--ac-line);cursor:pointer;background:var(--ac-sur);min-height:64px;text-align:start;width:100%;border-left:0;border-right:0;border-top:0;font-family:inherit}',
    '.ac-row:last-child{border-bottom:0}',
    '.ac-row:active{background:var(--ac-sur2)}',
    '.ac-av{flex:none;width:40px;height:40px;border-radius:50%;background:var(--ac-pri2);color:var(--ac-pri);display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800;line-height:1}',
    '.ac-av.grp{background:var(--ac-acc);color:#241a00}',
    '.ac-main{flex:1;min-width:0}',
    '.ac-nm{display:block;font-size:14.5px;line-height:19px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.ac-sub{display:block;font-size:12px;line-height:16px;font-weight:600;color:var(--ac-mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}',
    '.ac-meta{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:4px;max-width:92px}',
    '.ac-time{font-size:11px;font-weight:600;color:var(--ac-mut);white-space:nowrap}',
    '.ac-nb{min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:var(--ac-acc);color:#241a00;font-size:11.5px;font-weight:800;display:inline-flex;align-items:center;justify-content:center}',
    '.ac-sec{font-size:12px;font-weight:800;color:var(--ac-mut);padding:12px 4px 6px}',
    '.ac-btn{display:block;width:100%;min-height:44px;border-radius:12px;border:1px dashed var(--ac-line);background:var(--ac-sur);color:var(--ac-pri);font-family:inherit;font-size:14px;font-weight:800;cursor:pointer}',
    '.ac-btn:active{background:var(--ac-sur2)}',
    '.ac-note{font-size:11.5px;line-height:1.7;color:var(--ac-mut);margin:8px 2px 0}',
    '.tchat{--tb-them-bg:#eef0f3;--tb-them-ink:var(--am-ink,#12172b);--tb-me-bg:var(--am-primary,#0b1550);--tb-me-ink:#ffffff;--tb-meta-me:#c9d0f5;--tb-meta-them:var(--am-muted,#5f6676);--tch-bar:var(--am-surface,#fff);--tch-line:var(--am-line,#d9dceb);--tch-f-bg:var(--am-surface-2,#f4f5f9);--tch-f-ink:var(--am-ink,#12172b);--tday-bg:rgba(11,21,80,.06);--tday-ink:var(--am-muted,#5f6676);--tch-sub:#0d5c33;display:flex;flex-direction:column;height:100%;min-height:0;background:var(--am-chat-bg,#f6f4ee);border-radius:12px;overflow:hidden}',
    '.tchat-hd{display:flex;align-items:center;gap:10px;padding:8px 12px;min-height:56px;background:var(--tch-bar);border-bottom:1px solid var(--tch-line)}',
    '.tchat-back{flex:none;width:44px;height:44px;border:0;background:transparent;color:var(--am-primary,#0b1550);display:inline-flex;align-items:center;justify-content:center;border-radius:12px;cursor:pointer;padding:0}',
    '.tchat-back svg{width:22px;height:22px}',
    '.tchat-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}',
    '.tchat-t b{font-size:15px;line-height:19px;font-weight:800;color:var(--am-ink,#12172b);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.tchat-t span{font-size:12px;line-height:15px;font-weight:600;color:var(--tch-sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.tchat-av{flex:none;width:36px;height:36px;border-radius:50%;background:var(--am-primary-soft,#e8ebf7);color:var(--am-primary,#0b1550);display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800}',
    '.tchat-body{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;padding:12px 12px 8px}',
    '.tday{display:block;width:max-content;margin:6px auto 12px;padding:3px 10px;border-radius:999px;background:var(--tday-bg);font-size:11px;font-weight:700;color:var(--tday-ink)}',
    '.trow{display:flex;margin-bottom:2px}',
    '.trow.them{justify-content:flex-start}',
    '.trow.me{justify-content:flex-end}',
    '.trow.gap{margin-bottom:10px}',
    '.tbub{max-width:calc(75% - 4px);padding:7px 11px 6px;font-size:14.5px;line-height:1.45;position:relative;word-break:break-word;white-space:pre-wrap}',
    '.trow.them .tbub{background:var(--tb-them-bg);color:var(--tb-them-ink);border-radius:16px 16px 16px 4px}',
    '.trow.them .tbub::after{content:"";position:absolute;bottom:0;inset-inline-start:-5px;border:5px solid transparent;border-top-color:var(--tb-them-bg);border-inline-start-color:var(--tb-them-bg)}',
    '.trow.me .tbub{background:var(--tb-me-bg);color:var(--tb-me-ink);border-radius:16px 16px 4px 16px}',
    '.trow.me .tbub::after{content:"";position:absolute;bottom:0;inset-inline-end:-5px;border:5px solid transparent;border-top-color:var(--tb-me-bg);border-inline-end-color:var(--tb-me-bg)}',
    '.tname{display:block;font-size:12px;font-weight:700;color:var(--am-primary,#0b1550);margin-bottom:2px}',
    '.tmeta{display:block;clear:both;text-align:left;margin:5px 0 0;font-size:11px;font-weight:600;opacity:.75;font-variant-numeric:tabular-nums;unicode-bidi:isolate;line-height:1.2}',
    '.trow.them .tmeta{color:var(--tb-meta-them)}',
    '.trow.me .tmeta{color:var(--tb-meta-me)}',
    '.tmeta .tick{margin-inline-start:3px;letter-spacing:-1px;color:var(--tb-meta-me)}',
    '.tmeta .tick.read{color:#8fe0b4}',
    '.tick{font-style:normal}',
    '.tchat-in{display:flex;align-items:center;gap:8px;padding:8px 12px calc(8px + env(safe-area-inset-bottom));background:var(--tch-bar);border-top:1px solid var(--tch-line)}',
    '.tchat-f{flex:1;min-width:0;height:44px;padding:0 16px;border-radius:22px;border:1px solid var(--tch-line);background:var(--tch-f-bg);font-family:inherit;font-size:14px;font-weight:600;color:var(--tch-f-ink)}',
    '.tchat-f::placeholder{color:var(--am-muted,#5f6676);font-weight:600}',
    '.tchat-send{flex:none;width:44px;height:44px;border-radius:50%;border:0;background:var(--tb-me-bg);color:#fff;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0}',
    '.tchat-send svg{width:20px;height:20px}',
    '.tchat-send[disabled]{background:var(--am-surface-3,#e9ebf3);color:var(--am-muted,#5f6676);cursor:default}',
    '.tchat.bg-dots{background-color:var(--am-chat-bg,#f6f4ee);background-image:radial-gradient(rgba(11,21,80,.10) 1px,transparent 1px);background-size:14px 14px;background-position:0 0}',
    '.tchat.bg-lines{background-color:var(--am-chat-bg,#f6f4ee);background-image:repeating-linear-gradient(45deg,rgba(11,21,80,.055) 0 6px,transparent 6px 15px)}',
    '.tchat.bg-plain{background:var(--am-chat-bg,#f6f4ee)}',
    'body.dark .tchat.bg-dots{background-image:radial-gradient(rgba(255,255,255,.075) 1px,transparent 1px)}',
    'body.dark .tchat.bg-lines{background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.05) 0 6px,transparent 6px 15px)}',
    '.tchat-bgbtn{flex:none;width:36px;height:36px;border:0;background:transparent;color:var(--am-primary,#0b1550);display:inline-flex;align-items:center;justify-content:center;border-radius:10px;cursor:pointer;padding:0}',
    '.tchat-bgbtn svg{width:20px;height:20px}',
    'body.dark .tchat-bgbtn{color:#e9ecf7}',
    '.tchat.side-right .trow.me{justify-content:flex-start}',
    '.tchat.side-right .trow.them{justify-content:flex-end}',
    '.tchat.side-right .trow.me .tbub{border-radius:16px 16px 16px 4px}',
    '.tchat.side-right .trow.them .tbub{border-radius:16px 16px 4px 16px}',
    '.tchat.side-right .trow.me .tbub::after{inset-inline-end:auto;inset-inline-start:-5px;border-inline-end-color:transparent;border-inline-start-color:var(--tb-me-bg);border-top-color:var(--tb-me-bg)}',
    '.tchat.side-right .trow.them .tbub::after{inset-inline-start:auto;inset-inline-end:-5px;border-inline-start-color:transparent;border-inline-end-color:var(--tb-them-bg);border-top-color:var(--tb-them-bg)}',
    'body.dark .tchat{--tb-them-bg:#232e57;--tb-them-ink:#e9ecf7;--tb-me-bg:#243063;--tb-me-ink:#eef1fb;--tb-meta-me:#b9c3ee;--tb-meta-them:#9aa3bf;--tch-bar:#141b36;--tch-line:#27304f;--tch-f-bg:#1b2340;--tch-f-ink:#eef1fb;--tday-bg:rgba(255,255,255,.07);--tday-ink:#9aa3bf;--tch-sub:#8fe0b4}',
    'body.dark{--am-chat-bg:#070c1c}',
    'body.dark .tchat-t span{color:#8fe0b4}',
    '.ac-in{display:flex;gap:8px;align-items:center;padding:8px 10px;border-top:1px solid var(--ac-line);background:var(--ac-sur)}',
    '.ac-in input{flex:1;min-width:0;height:44px;border-radius:22px;border:1px solid var(--ac-line);background:var(--am-surface-2,#f4f5f9);color:var(--ac-ink);font-family:inherit;font-size:14px;padding:0 14px}',
    '.ac-in input:focus{outline:2px solid var(--ac-pri2);border-color:var(--ac-pri)}',
    '.ac-send{flex:none;width:44px;height:44px;border-radius:50%;border:0;background:var(--ac-pri);color:#fff;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0}',
    '.ac-send svg{width:20px;height:20px}',
    '.ac-send:disabled{opacity:.5}',
    '.ac-empty{padding:18px 12px;text-align:center;font-size:12.5px;color:var(--ac-mut)}',
    '.ac-err{margin:0 12px 8px;padding:8px 10px;border-radius:10px;background:var(--am-danger-bg,#fdeeed);border:1px solid var(--am-danger-line,#f3c3bf);color:var(--am-danger-ink,#7d1d13);font-size:12.5px;font-weight:700}',
    '.ac-pick{flex:1;min-height:0;overflow-y:auto}',
    '.ac-thread{flex:1;min-height:0;display:flex;flex-direction:column;margin-bottom:0}',
    '.ac-loading{padding:16px;text-align:center;font-size:12.5px;color:var(--ac-mut)}',
    '@media(max-width:380px){.ac-b{max-width:88%}.ac-row{min-height:62px;padding:10px 11px}.ac-av{width:36px;height:36px;font-size:14px}}'
  ].join('\n');
  function ensureCss() {
    try {
      if (document.getElementById('aman-chat-css')) return;
      var s = document.createElement('style');
      s.id = 'aman-chat-css'; s.textContent = CSS;
      (document.head || document.documentElement).appendChild(s);
    } catch (e) {}
  }

  /* ---------------- الحالة ---------------- */
  var CHAT_SIDE = 'out-right';
  var BG_KEY = 'aman_chat_bg', BG_OPTS = ['dots', 'lines', 'plain'];
  function bgLoad() { try { var v = localStorage.getItem(BG_KEY); return BG_OPTS.indexOf(v) >= 0 ? v : 'dots'; } catch (e) { return 'dots'; } }
  function bgSave(v) { try { localStorage.setItem(BG_KEY, v); } catch (e) {} }
  function bgSafe() { var v = S.bg; return BG_OPTS.indexOf(v) >= 0 ? v : 'dots'; }
  function bgCycle() {
    var i = BG_OPTS.indexOf(bgSafe());
    S.bg = BG_OPTS[(i + 1) % BG_OPTS.length]; bgSave(S.bg); render();
  }
  var S = { bg: bgLoad(), side: CHAT_SIDE, pres: null, token: '', el: null, onBack: null, view: 'list', me: null,
            targets: null, threads: null, conv: null, data: null,
            err: '', busy: false, timer: null, alive: false };

  function setErr(m) { S.err = m ? String(m.message || m) : ''; }

  function peerOf(id) {
    var P = (S.targets && S.targets.people) || [];
    for (var i = 0; i < P.length; i++) if (Number(P[i].id) === Number(id)) return P[i];
    var T = (S.threads && S.threads.threads) || [];
    for (var j = 0; j < T.length; j++) if (Number(T[j].user_id) === Number(id)) return T[j];
    return null;
  }
  function roleLabelOf(x) { return (x && (x.role_label || x.role)) || ''; }

  /* ---------------- التحميل ---------------- */
  function loadTargets() {
    return call('aman_chat_targets', { p_token: S.token }).then(function (r) { S.targets = r; });
  }
  function loadThreads() {
    return call('aman_chat_threads', { p_token: S.token }).then(function (r) { S.threads = r; });
  }
  function loadMsgs() {
    var c = S.conv; if (!c) return Promise.resolve();
    var args = { p_token: S.token };
    if (c.grp) args.p_grp = c.grp; else args.p_with = c.with;
    var peerId = c.grp ? null : c.with;
    return call('aman_chat_msgs', args).then(function (r) {
      S.data = r;
      if (!peerId) { S.pres = null; return; }
      return call('aman_chat_presence', { p_token: S.token, p_user: peerId })
        .then(function (p) { S.pres = p; }).catch(function () { S.pres = null; });
    });
  }

  /* ---------------- الرسم: القائمة ---------------- */
  function rowHtml(o) {
    var unread = Number(o.unread || 0);
    return '<button class="ac-row" data-act="open" data-grp="' + (o.grp ? '1' : '0') + '" data-with="' + (o.with || '') + '">' +
      '<span class="ac-av' + (o.grp ? ' grp' : '') + '">' + (o.grp ? '#' : esc(initial(o.title))) + '</span>' +
      '<span class="ac-main"><span class="ac-nm">' + esc(o.title) + '</span>' +
      '<span class="ac-sub">' + esc(o.sub || '') + '</span></span>' +
      '<span class="ac-meta">' + (o.at ? '<span class="ac-time">' + fmtWhen(o.at) + '</span>' : '') +
      (unread ? '<span class="ac-nb">' + (unread > 99 ? '<bdi class="dtl">٩٩+</bdi>' : bdi(arD(unread))) + '</span>' : '') + '</span>' +
      '</button>';
  }

  /* رسايل التجربة: قايمة IDs ثابتة بس — مفيش أي مطابقة نص، فأي رسالة حقيقية بتتعرض عادي.
     نفس القايمة اللي في السيرفر (public.aman_test_msg_ids). عرض بس، مفيش حذف من الداتابيز. */
  var TEST_IDS = [15,26,27,28,29,31,34,35,36,37,38,39,40,41,42,43,44,45,46];
  function isTestId(id) { return id != null && TEST_IDS.indexOf(Number(id)) >= 0; }

  function listHtml() {
    var T = S.threads || {}, rows = [], html = '';
    var isClient = S.targets && S.targets.my_role === 'client';
    if (T.group && S.targets && S.targets.can_group) {
      rows.push(rowHtml({ grp: true, title: T.group.title || 'جروب العمل', sub: 'الفريق كله',
        last: T.group.last, at: T.group.last_at, unread: T.group.unread }));
    }
    (T.threads || []).forEach(function (t) {
      if (t.real === false) return;                       /* ثريد كله رسايل تجربة */
      var tTest = isTestId(t.last_id);
      var sub = roleLabelOf(t) + (tTest ? ' · —' : (t.last ? ' · ' + t.last : ''));
      rows.push(rowHtml({ title: t.name, sub: sub,
        at: tTest ? '' : t.last_at, unread: t.unread, with: t.user_id }));
    });
    if (isClient) {
      html += '<div class="ac-note" style="margin:0 0 10px">قناتك الوحيدة للتواصل مع الشركة هي <b>مدير المبيعات</b>. مفيش محادثة مباشرة مع السيلز أو الإدارة.</div>';
    }
    if (!rows.length) {
      html += '<div class="ac-card"><div class="ac-empty">مفيش محادثات لسه.</div></div>';
    } else {
      html += '<div class="ac-card">' + rows.join('') + '</div>';
    }
    return html;
  }

  function pickHtml() {
    var P = (S.targets && S.targets.people) || [];
    if (!P.length) return '<div class="ac-empty">مفيش حد متاح للتواصل دلوقتي.</div>';
    var order = [], seen = {};
    P.forEach(function (p) { var k = roleLabelOf(p); if (!seen[k]) { seen[k] = 1; order.push(k); } });
    var out = '';
    order.forEach(function (k) {
      out += '<div class="ac-sec">' + esc(k) + '</div><div class="ac-card">';
      P.forEach(function (p) {
        if (roleLabelOf(p) !== k) return;
        out += '<button class="ac-row" data-act="open" data-grp="0" data-with="' + p.id + '">' +
          '<span class="ac-av">' + esc(initial(p.name)) + '</span>' +
          '<span class="ac-main"><span class="ac-nm">' + esc(p.name) + '</span>' +
          '<span class="ac-sub">' + esc(roleLabelOf(p) + (p.office ? ' · ' + p.office : '')) + '</span></span></button>';
      });
      out += '</div>';
    });
    return out;
  }

  /* ---------------- الرسم: المحادثة ---------------- */
  function threadHtml() {
    var d = S.data || {}, msgs = d.messages || [];
    var isGroup = !!(S.conv && S.conv.grp);
    var side = (S.side === 'out-right') ? ' side-right' : '';
    var nm = d.title || (S.conv && S.conv.grp ? 'جروب العمل' : '');
    var sub;
    if (S.conv && S.conv.grp) sub = 'الفريق كله';
    else {
      var pr = S.pres || {};
      sub = pr.state === 'online' ? esc('متصل الآن')
          : pr.state === 'offline' ? 'آخر ظهور ' + fmtWhen(pr.last_at)
          : esc(roleLabelOf(d.peer || peerOf(S.conv && S.conv.with)));
    }
    var out = '', lastDay = '', lastFrom = null, lastAt = 0;
    for (var i = 0; i < msgs.length; i++) {
      var m = msgs[i], nxt = msgs[i + 1];
      var at = new Date(m.created_at).getTime();
      var dayKey = new Date(m.created_at).toDateString();
      if (dayKey !== lastDay) {
        out += '<div class="tday">' + dayLabel(m.created_at) + '</div>';
        lastDay = dayKey; lastFrom = null;
      }
      var cont = (lastFrom === m.from_user) && (at - lastAt < 5 * 60000);
      var gap = !nxt || nxt.from_user !== m.from_user ||
        new Date(nxt.created_at).toDateString() !== dayKey;
      var showName = !m.mine && isGroup && !cont;
      out += '<div class="trow ' + (m.mine ? 'me' : 'them') + (gap ? ' gap' : '') + '">' +
        '<div class="tbub" data-mid="' + m.id + '">' +
        (showName ? '<span class="tname">' + esc(m.from_name || '') + '</span>' : '') +
        esc(m.body) +
        '<span class="tmeta">' + fmtTime(m.created_at) +
        (m.mine ? '<i class="tick' + (Number(m.readers) > 0 ? ' read' : '') + '">✓✓</i>' : '') +
        '</span></div></div>';
      lastFrom = m.from_user; lastAt = at;
    }
    if (!msgs.length) out = '<div class="ac-empty">مفيش رسايل لسه — ابدأ المحادثة.</div>';
    return '<div class="ac-card ac-thread"><div class="tchat' + side + ' bg-' + bgSafe() + '">' +
      '<div class="tchat-hd"><button class="tchat-back" data-act="back" aria-label="رجوع">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>' +
      '</button><div class="tchat-t"><b>' + esc(nm) + '</b><span>' + String(sub) + '</span></div>' +
      '<button class="tchat-bgbtn" data-act="bg" aria-label="شكل الخلفية" title="شكل الخلفية">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="9.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="15" cy="9.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="12" cy="15" r="1.15" fill="currentColor" stroke="none"/></svg>' +
      '</button><span class="tchat-av">' + esc(initial(nm)) + '</span></div>' +
      '<div class="tchat-body" id="ac-msgs">' + out + '</div>' +
      '<div class="tchat-in"><button class="tchat-send" id="ac-send" data-act="send" aria-label="إرسال" disabled>' +
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.4 20.4l17.5-8.4a.6.6 0 0 0 0-1.1L3.4 2.6a.6.6 0 0 0-.85.7L4 9.6l10 2.4-10 2.4-1.45 6.3a.6.6 0 0 0 .85.7z"/></svg>' +
      '</button><input class="tchat-f" id="ac-input" placeholder="اكتب رسالة..." autocomplete="off" enterkeyhint="send"></div>' +
      '</div></div>';
  }

  function dayLabel(iso) {
    var d = new Date(iso); if (isNaN(d.getTime())) return '';
    var now = new Date(), y = new Date(now.getTime() - 86400000);
    if (sameDay(d, now)) return 'النهاردة';
    if (sameDay(d, y)) return 'إمبارح';
    return bdi(arD(d.getDate())) + ' ' + AM_MON[d.getMonth()] + ' ' + bdi(arD(d.getFullYear()));
  }

  function headerHtml() {
    var back = '<button class="ac-back" data-act="back" aria-label="رجوع"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button>';
    if (S.view === 'thread') { return ''; }
    if (false) {
      var d = S.data || {};
      var nm = d.title || (S.conv && S.conv.grp ? 'جروب العمل' : '');
      var sub = S.conv && S.conv.grp ? 'الفريق كله' : roleLabelOf(d.peer || peerOf(S.conv && S.conv.with));
      return '<div class="ac-hd">' + back + '<div class="ac-grow"><b>' + esc(nm) + '</b><small>' + esc(sub) + '</small></div></div>';
    }
    if (S.view === 'pick') {
      var sub2 = (S.targets && S.targets.my_role === 'client') ? 'مدير المبيعات بس' : 'كل الفريق متاح — سيلز ومدير ومدير عام';
      return '<div class="ac-hd">' + back + '<div class="ac-grow"><b>محادثة جديدة</b><small>' + sub2 + '</small></div></div>';
    }
    return '<div class="ac-hd"><div class="ac-grow"><b>الشات</b><small>' +
      (S.targets && S.targets.my_role === 'client' ? 'مع مدير المبيعات' : 'كل الفريق مع بعض') + '</small></div></div>';
  }

  function render() {
    if (!S.el) return;
    ensureCss(); ensureFont();
    var inner;
    if (S.view === 'thread') inner = threadHtml();
    else if (S.view === 'pick') inner = '<div class="ac-pick">' + pickHtml() + '</div>';
    else inner = '<div class="ac-pick">' + listHtml() +
      ((S.targets && S.targets.people && S.targets.people.length) ? '<div style="padding:4px 0 10px"><button class="ac-btn" data-act="pick">محادثة جديدة</button></div>' : '') +
      '</div>';
    S.el.innerHTML = '<div class="ac">' + headerHtml() +
      (S.err ? '<div class="ac-err">' + esc(S.err) + '</div>' : '') + inner + '</div>';
    var box = S.el.querySelector('#ac-msgs');
    if (box) box.scrollTop = box.scrollHeight;
    var inp = S.el.querySelector('#ac-input');
    if (inp) inp.focus();
    var sb = S.el.querySelector('#ac-send');
    if (sb && inp) sb.disabled = !String(inp.value || '').trim();
  }

  /* ---------------- الإجراءات ---------------- */
  function openConv(grp, withId) {
    S.err = ''; S.busy = true;
    S.conv = grp ? { grp: 'work' } : { with: Number(withId) };
    S.data = null; S.view = 'thread'; render();
    return loadMsgs().catch(setErr).then(function () { S.busy = false; render(); });
  }

  function send() {
    var inp = S.el.querySelector('#ac-input'); if (!inp) return;
    var b = String(inp.value || '').trim(); if (!b) return;
    var btn = S.el.querySelector('#ac-send');
    if (btn) btn.disabled = true;
    var args = { p_token: S.token, p_body: b };
    if (S.conv.grp) args.p_grp = S.conv.grp; else args.p_to = S.conv.with;
    inp.value = ''; S.err = '';
    return call('aman_chat_send', args).then(function () {
      return loadMsgs().then(function () { return loadThreads().catch(function () {}); });
    }).catch(function (e) {
      setErr(e); inp.value = b;
    }).then(function () {
      if (btn) btn.disabled = false;
      render();
    });
  }

  function back() {
    S.err = '';
    if (S.view === 'thread' || S.view === 'pick') {
      S.view = 'list'; S.conv = null; S.data = null;
      render();
      return loadThreads().catch(setErr).then(render);
    }
    if (typeof S.onBack === 'function') { S.onBack(); return; }
    render();
  }

  function onClick(ev) {
    var t = ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!t) return;
    var act = t.getAttribute('data-act');
    if (act === 'open') openConv(t.getAttribute('data-grp') === '1', t.getAttribute('data-with'));
    else if (act === 'pick') { S.view = 'pick'; S.err = ''; render(); }
    else if (act === 'back') back();
    else if (act === 'send') send();
    else if (act === 'bg') bgCycle();
  }
  var LP = { t: null, bub: null };
  function closeMenu() {
    var m = S.el && S.el.querySelector('.msg-menu');
    if (m) m.remove();
    var b = S.el && S.el.querySelector('.bub.sel');
    if (b) b.classList.remove('sel');
  }
  function openMenu(bub) {
    closeMenu();
    var txt = bub.getAttribute('data-body') || '';
    bub.classList.add('sel');
    var menu = document.createElement('div');
    menu.className = 'msg-menu';
    menu.innerHTML = '<button data-mm="copy">نسخ</button><button data-mm="reply">رد</button>';
    menu.addEventListener('click', function (e) {
      var b = e.target.closest('[data-mm]'); if (!b) return;
      var act = b.getAttribute('data-mm');
      if (act === 'copy') { try { navigator.clipboard.writeText(txt); } catch (x) {} }
      if (act === 'reply') {
        var inp = S.el.querySelector('#ac-input');
        if (inp) { inp.value = '> ' + txt.split('\n')[0].slice(0, 120) + '\n'; inp.focus(); }
      }
      closeMenu();
    });
    S.el.querySelector('.ac').appendChild(menu);
    var r = bub.getBoundingClientRect(), pr = S.el.getBoundingClientRect();
    var top = r.bottom - pr.top + 4;
    if (top + 100 > pr.height) top = Math.max(4, r.top - pr.top - 100);
    menu.style.top = top + 'px';
    menu.style.insetInlineStart = Math.max(8, Math.min(r.left - pr.left, pr.width - 170)) + 'px';
  }
  function onDown(ev) {
    var bub = ev.target.closest ? ev.target.closest('.bub') : null;
    closeMenu();
    if (!bub) return;
    bub.setAttribute('data-body', bub.textContent.replace(/\s*✓+\s*$/, '').trim());
    LP.bub = bub;
    clearTimeout(LP.t);
    LP.t = setTimeout(function () { openMenu(bub); }, 450);
  }
  function onUp() { clearTimeout(LP.t); }

  function onInput(ev) {
    if (ev.target && ev.target.id === 'ac-input') {
      var sb = S.el.querySelector('#ac-send');
      if (sb) sb.disabled = !String(ev.target.value || '').trim();
    }
  }

  function onKey(ev) {
    if (ev.key === 'Enter' && ev.target && ev.target.id === 'ac-input') { ev.preventDefault(); send(); }
  }

  /* ---------------- التحديث الدوري ---------------- */
  function tick() {
    if (!S.alive || !S.token) return;
    if (S.view === 'thread') {
      if (S.busy) return;
      loadMsgs().then(function () {
        if (!S.alive) return;
        var box = S.el && S.el.querySelector('#ac-msgs');
        var atBottom = true;
        if (box) atBottom = (box.scrollHeight - box.scrollTop - box.clientHeight) < 40;
        var before = (S.data && S.data.messages || []).length;
        render();
        var nb = S.el && S.el.querySelector('#ac-msgs');
        if (nb && !atBottom) nb.scrollTop = nb.scrollHeight - nb.clientHeight - 60;
        void before;
      }).catch(function () {});
    } else {
      loadThreads().then(function () { if (S.alive && S.view === 'list') render(); }).catch(function () {});
    }
  }
  function startPoll() {
    stopPoll();
    S.timer = setInterval(tick, 15000);
  }
  function stopPoll() { if (S.timer) { clearInterval(S.timer); S.timer = null; } }

  /* ---------------- الواجهة العامة ---------------- */
  function mount(el, opts) {
    if (!el) throw new Error('aman-chat: مفيش عنصر');
    opts = opts || {};
    S.el = el; S.token = opts.token || ''; S.onBack = opts.onBack || null;
    S.view = 'list'; S.conv = null; S.data = null; S.err = ''; S.alive = true;
    ensureCss(); ensureFont();
    if (!S.token) { el.innerHTML = '<div class="ac"><div class="ac-empty">سجّل الدخول الأول عشان تشوف الشات.</div></div>'; return Promise.resolve(); }
    el.innerHTML = '<div class="ac"><div class="ac-loading">جاري التحميل…</div></div>';
    el.addEventListener('click', onClick);
    el.addEventListener('keydown', onKey);
    el.addEventListener('input', onInput);
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('scroll', onUp, true);
    startPoll();
    /* الشاشة بترسم أول ما المحادثات توصل؛ قايمة الأهداف (للبدء بمحادثة جديدة) بتتحمّل في الخلفية
       عشان ما تحتجزش القايمة كلها وراها. */
    var pl = loadThreads().catch(setErr).then(function () { render(); });
    var pt = loadTargets().catch(function () {});
    return Promise.all([pl, pt]);
  }

  function unmount() {
    S.alive = false; stopPoll();
    if (S.el) {
      S.el.removeEventListener('click', onClick);
      S.el.removeEventListener('keydown', onKey);
      S.el.removeEventListener('input', onInput);
      S.el.removeEventListener('pointerdown', onDown);
      S.el.removeEventListener('pointerup', onUp);
      S.el.removeEventListener('pointercancel', onUp);
      S.el.removeEventListener('scroll', onUp, true);
      S.el.innerHTML = '';
    }
    S.el = null;
  }

  function unread(token) {
    return call('aman_chat_unread', { p_token: token || S.token }).then(function (r) {
      return Number((r && r.total) || 0);
    }).catch(function () { return 0; });
  }

  /* فتح محادثة مع مستخدم بعينه من أي زرار في التطبيق (بدل chatOpen القديمة) */
  function openWith(userId) {
    var el = document.getElementById('amanchat');
    if (!el) return false;
    if (S.el !== el || !S.alive) { S.token = S.token || ''; mount(el, { token: S.token, onBack: S.onBack }); }
    setTimeout(function () { openConv(false, userId); }, 30);
    return true;
  }

  /* بيتنادى من render() بعد ما الصفحة تترسم: لو فيه #amanchat بيركّبه مرة واحدة */
  function attach(token) {
    var el = document.getElementById('amanchat');
    if (!el) return false;
    var tk = token || S.token;
    if (S.el === el && S.alive && S.token === tk) return true;
    if (S.alive) stopPoll();
    S.token = tk;
    mount(el, { token: tk, onBack: S.onBack });
    return true;
  }

  global.AmanChat = { BUILD: BUILD, side: function (v) { if (v === 'out-left' || v === 'out-right') { CHAT_SIDE = v; S.side = v; render(); } return CHAT_SIDE; }, mount: mount, attach: attach, openWith: openWith, unmount: unmount, unread: unread, css: ensureCss };
})(typeof window !== 'undefined' ? window : this);
