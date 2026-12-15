/* ============================================================================
   aman-chat.js — شات أمان: محادثات الفريق + القناة الوحيدة للعميل (مدير المبيعات)
   BUILD: 20261215T0415Z-amanchat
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
  var BUILD = '20261215T0415Z-amanchat';
  var SB = 'https://nfjofcshfnemunbanhry.supabase.co';
  var KEY = 'sb_publishable_iGxbXIgK6sdMDWavVRq6lA_fVY46SVz';
  var FONT = 'https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap';

  /* ---------------- أدوات ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function bdi(v, dir) { return '<bdi dir="' + (dir || 'ltr') + '" class="ac-num">' + esc(v) + '</bdi>'; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmtTime(iso) {
    if (!iso) return '';
    var d = new Date(iso); if (isNaN(d.getTime())) return '';
    var h = d.getHours(), p = h < 12 ? 'ص' : 'م', h12 = h % 12; if (h12 === 0) h12 = 12;
    return bdi(h12 + ':' + pad(d.getMinutes())) + ' ' + p;
  }
  function sameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  function fmtWhen(iso) {
    if (!iso) return '';
    var d = new Date(iso); if (isNaN(d.getTime())) return '';
    var now = new Date(), y = new Date(now.getTime() - 86400000);
    if (sameDay(d, now)) return fmtTime(iso);
    if (sameDay(d, y)) return 'إمبارح ' + fmtTime(iso);
    return bdi(pad(d.getDate()) + '/' + pad(d.getMonth() + 1)) + ' ' + fmtTime(iso);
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
    '.ac{--ac-h:min(74vh,620px);--ac-ink:var(--am-ink,#12172b);--ac-mut:var(--am-muted,#5f6676);--ac-sur:var(--am-surface,#fff);--ac-sur2:var(--am-surface-2,#f4f5f9);--ac-line:var(--am-line,#d9dceb);--ac-pri:var(--am-primary,#0b1550);--ac-pri2:var(--am-primary-soft,#e8ebf7);--ac-acc:var(--am-accent,#d79f14);--ac-ok:var(--am-ok,#1f9d5b);--ac-danger:var(--am-danger,#c0392b);display:flex;flex-direction:column;min-height:0;height:var(--ac-h);font-family:"Cairo",system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;color:var(--ac-ink);text-align:start;direction:rtl}',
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
    '.ac-msgs{flex:1;min-height:0;overflow-y:auto;padding:10px 12px;background:var(--ac-sur);display:flex;flex-direction:column;gap:8px}',
    '.ac-m{display:flex;flex-direction:column;align-items:flex-start;max-width:100%}',
    '.ac-m.mine{align-items:flex-end}',
    '.ac-b{max-width:82%;padding:8px 12px;border-radius:12px;font-size:14px;line-height:1.6;background:var(--ac-sur2);color:var(--ac-ink);white-space:pre-wrap;word-break:break-word;border:1px solid var(--ac-line)}',
    '.ac-m.mine .ac-b{background:var(--ac-pri);color:var(--am-primary-ink,#fff);border-color:var(--ac-pri)}',
    '.ac-mt{font-size:11px;font-weight:600;color:var(--ac-mut);margin-top:3px;padding:0 4px;display:flex;gap:6px;align-items:center}',
    '.ac-seen{color:var(--ac-ok);font-weight:700}',
    '.ac-in{display:flex;gap:8px;align-items:center;padding:8px 10px;border-top:1px solid var(--ac-line);background:var(--ac-sur)}',
    '.ac-in input{flex:1;min-width:0;height:42px;border-radius:10px;border:1px solid var(--ac-line);background:var(--ac-sur);color:var(--ac-ink);font-family:inherit;font-size:14px;padding:0 12px}',
    '.ac-in input:focus{outline:2px solid var(--ac-pri2);border-color:var(--ac-pri)}',
    '.ac-send{flex:none;height:42px;min-width:64px;border-radius:10px;border:0;background:var(--ac-pri);color:#fff;font-family:inherit;font-size:14px;font-weight:800;cursor:pointer}',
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
  var S = { token: '', el: null, onBack: null, view: 'list', me: null,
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
    return call('aman_chat_msgs', args).then(function (r) { S.data = r; });
  }

  /* ---------------- الرسم: القائمة ---------------- */
  function rowHtml(o) {
    var unread = Number(o.unread || 0);
    return '<button class="ac-row" data-act="open" data-grp="' + (o.grp ? '1' : '0') + '" data-with="' + (o.with || '') + '">' +
      '<span class="ac-av' + (o.grp ? ' grp' : '') + '">' + (o.grp ? '#' : esc(initial(o.title))) + '</span>' +
      '<span class="ac-main"><span class="ac-nm">' + esc(o.title) + '</span>' +
      '<span class="ac-sub">' + esc(o.sub || '') + '</span></span>' +
      '<span class="ac-meta">' + (o.at ? '<span class="ac-time">' + fmtWhen(o.at) + '</span>' : '') +
      (unread ? '<span class="ac-nb">' + (unread > 99 ? '99+' : bdi(unread)) + '</span>' : '') + '</span>' +
      '</button>';
  }

  function listHtml() {
    var T = S.threads || {}, rows = [], html = '';
    var isClient = S.targets && S.targets.my_role === 'client';
    if (T.group && S.targets && S.targets.can_group) {
      rows.push(rowHtml({ grp: true, title: T.group.title || 'جروب العمل', sub: 'الفريق كله',
        last: T.group.last, at: T.group.last_at, unread: T.group.unread }));
    }
    (T.threads || []).forEach(function (t) {
      rows.push(rowHtml({ title: t.name, sub: roleLabelOf(t) + (t.last ? ' · ' + t.last : ''),
        at: t.last_at, unread: t.unread, with: t.user_id }));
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
    var name = d.title || (S.conv && S.conv.grp ? 'جروب العمل' : '');
    var sub = S.conv && S.conv.grp ? 'الفريق كله' : roleLabelOf(d.peer || peerOf(S.conv && S.conv.with));
    var body = msgs.length ? msgs.map(function (m) {
      return '<div class="ac-m' + (m.mine ? ' mine' : '') + '">' +
        '<div class="ac-b">' + esc(m.body) + '</div>' +
        '<div class="ac-mt">' + (m.mine ? '' : '<span>' + esc(m.from_name || '') + '</span>') +
        '<span>' + fmtWhen(m.created_at) + '</span>' +
        (m.mine ? '<span class="' + (Number(m.readers) > 0 ? 'ac-seen' : '') + '">' +
          (Number(m.readers) > 0 ? 'تم الفتح ✓' : 'لم يُفتح بعد') + '</span>' : '') +
        '</div></div>';
    }).join('') : '<div class="ac-empty">مفيش رسايل لسه — ابدأ المحادثة.</div>';
    return '<div class="ac-card ac-thread"><div class="ac-msgs" id="ac-msgs">' + body + '</div>' +
      '<div class="ac-in"><input id="ac-input" placeholder="اكتب رسالة..." autocomplete="off" enterkeyhint="send">' +
      '<button class="ac-send" id="ac-send" data-act="send">إرسال</button></div></div>';
  }

  function headerHtml() {
    var back = '<button class="ac-back" data-act="back" aria-label="رجوع"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button>';
    if (S.view === 'thread') {
      var d = S.data || {};
      var nm = d.title || (S.conv && S.conv.grp ? 'جروب العمل' : '');
      var sub = S.conv && S.conv.grp ? 'الفريق كله' : roleLabelOf(d.peer || peerOf(S.conv && S.conv.with));
      return '<div class="ac-hd">' + back + '<div class="ac-grow"><b>' + esc(nm) + '</b><small>' + esc(sub) + '</small></div></div>';
    }
    if (S.view === 'pick') {
      return '<div class="ac-hd">' + back + '<div class="ac-grow"><b>محادثة جديدة</b><small>كل الفريق متاح — سيلز ومدير ومدير عام</small></div></div>';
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
    el.innerHTML = '<div class="ac"><div class="ac-loading">جاري التحميل…</div></div>';
    el.addEventListener('click', onClick);
    el.addEventListener('keydown', onKey);
    startPoll();
    return Promise.all([loadTargets(), loadThreads()])
      .catch(function (e) { setErr(e); })
      .then(function () { render(); });
  }

  function unmount() {
    S.alive = false; stopPoll();
    if (S.el) {
      S.el.removeEventListener('click', onClick);
      S.el.removeEventListener('keydown', onKey);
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
    if (S.el === el && S.alive) return true;
    if (S.alive) stopPoll();
    S.token = token || S.token;
    mount(el, { token: S.token, onBack: S.onBack });
    return true;
  }

  global.AmanChat = { BUILD: BUILD, mount: mount, attach: attach, openWith: openWith, unmount: unmount, unread: unread, css: ensureCss };
})(typeof window !== 'undefined' ? window : this);
