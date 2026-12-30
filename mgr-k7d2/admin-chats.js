/* سوهاج: لوحة المحادثات للإدارة — قراءة فقط من Supabase عبر RPCs محمية
   v2: قائمة بصفحات + بحث + فلتر للمحادثات اللي فيها كلام + أخطاء واضحة + مفيش إعادة رسم كل ١٥ ثانية */
(function () {
  'use strict';
  var SB_URL = 'https://ddjdejmzuucdbsprigbz.supabase.co';
  var SB_KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var TEST_SESSIONS = {
    'f51eb4ff-fc07-478e-878b-0f8b087c7fd5': true,
    'b1cb9c8c-96c1-4f83-bba6-ec2382291e49': true
  };
  var PAGE = 25;            /* كام كارت في المرة */
  var POLL_MS = 60000;      /* تحديث تلقائي كل دقيقة بدل ١٥ ثانية */
  var RPC_TIMEOUT = 25000;  /* بعد كده بنقول للمستخدم إن السيرفر اتأخر */
  var sb = null;
  function client() {
    if (sb) return sb;
    if (typeof supabase === 'undefined' || !supabase.createClient) return null;
    sb = supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    return sb;
  }
  function rpc(name, args, timeoutMs) {
    var c = client(); if (!c) return Promise.resolve({ error: { message: 'مكتبة السحابة مش محمّلة' } });
    args = args || {};
    var to = timeoutMs || RPC_TIMEOUT;
    var getTok = window.cloudGetToken ? window.cloudGetToken() : Promise.resolve(null);
    return getTok.then(function (tok) {
      if (!tok) return { error: { message: 'الجلسة انتهت — سجّل دخول السحابة تاني' } };
      args.p_token = '';
      var ac = (typeof AbortController !== 'undefined') ? new AbortController() : null;
      var timer = ac ? setTimeout(function () { try { ac.abort(); } catch (_) {} }, to) : null;
      var opts = {
        method: 'POST',
        headers: { apikey: SB_KEY, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' },
        body: JSON.stringify(args)
      };
      if (ac) opts.signal = ac.signal;
      return fetch(SB_URL + '/rest/v1/rpc/' + name, opts).then(function (r) {
        return r.json().catch(function () { return null; }).then(function (d) {
          if (timer) clearTimeout(timer);
          if (!r.ok) return { error: { message: (d && (d.message || d.hint)) || ('HTTP ' + r.status), status: r.status } };
          return { data: d };
        });
      }).catch(function (e) {
        if (timer) clearTimeout(timer);
        var msg = (e && e.name === 'AbortError')
          ? 'السيرفر اتأخر في الرد أكتر من ' + Math.round(to / 1000) + ' ثانية'
          : String((e && e.message) || e);
        return { error: { message: msg } };
      });
    }).catch(function (e) { return { error: { message: String((e && e.message) || e) } }; });
  }

  var view = 'sessions';        /* sessions | requests | transcript */
  var openSession = null;
  var lastData = { sessions: [], requests: [], at: 0 };
  var sig = '';
  var reqSeq = 0;
  var pollTimer = null;
  var state = { q: '', filter: 'real', shown: PAGE };

  function mk(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function fmtTime(ts) {
    if (!ts) return '';
    try { return new Date(ts).toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }
    catch (_) { return String(ts).slice(0, 16); }
  }
  function num(n) { try { return Number(n || 0).toLocaleString('ar-EG'); } catch (_) { return String(n || 0); } }
  var STATUS = { open: 'مفتوحة', closed: 'مغلقة', handed_off: 'مع الفريق', needs_sourcing: 'بندور على طلبه' };
  var REQ_STATUS = { in_progress: 'قيد المتابعة', new: 'جديد', sourcing: 'جاري التوفير', closed: 'مغلق', done: 'تم', contacted: 'تم التواصل' };
  function statusLabel(s) { return STATUS[s] || s || 'مفتوحة'; }
  function reqStatusLabel(s) { return REQ_STATUS[s] || s || 'جديد'; }
  function money(n) { return n ? Number(n).toLocaleString('ar-EG') + ' ج.م' : ''; }
  function content() { return document.getElementById('chatsContent'); }
  function showClosed() { var c = document.getElementById('chatsShowClosed'); return c && c.checked; }
  function isReal(s) { return (s.msg_count || 0) > 1 || !!s.waiting || !!s.phone || !!s.name; }
  function loadingBox(t) { return mk('div', 'text-center text-slate-500 text-sm font-bold py-8', t); }

  /* ألوان المحادثة ثابتة مهما كان الثيم — عشان النص ما يطلعش بلون الخلفية */
  function ensureCss() {
    if (document.getElementById('chatsTranscriptCss')) return;
    var st = document.createElement('style');
    st.id = 'chatsTranscriptCss';
    st.textContent = [
      '#chatsContent .chat-thread{background:#e5ddd5!important}',
      '#chatsContent .chat-bub{max-width:85%;padding:8px 12px;border-radius:16px}',
      '#chatsContent .chat-bub-assistant{background:#ffffff!important;color:#0f1f35!important;border:1px solid #e2e8f0!important}',
      '#chatsContent .chat-bub-agent{background:#ecfdf5!important;color:#064e3b!important;border:1px solid #6ee7b7!important}',
      '#chatsContent .chat-bub-visitor{background:#0f766e!important;color:#ffffff!important;border:0!important}',
      '#chatsContent .chat-body{color:inherit!important;font-size:13.5px;line-height:1.6;font-weight:600;white-space:pre-wrap;word-break:break-word}',
      '#chatsContent .chat-meta{font-size:10px;font-weight:700;margin-top:4px;opacity:.85}',
      '#chatsContent .chat-who{display:block;font-size:10px;font-weight:900;opacity:.7;margin-bottom:2px}',
      'body.dark-mode #chatsContent .chat-thread{background:#0b1220!important}',
      'body.dark-mode #chatsContent .chat-bub-assistant{background:#101b2e!important;color:#f1f5f9!important;border-color:#243146!important}',
      'body.dark-mode #chatsContent .chat-bub-agent{background:#0b2b23!important;color:#d1fae5!important;border-color:#0f766e!important}',
      'body.dark-mode #chatsContent .chat-bub-visitor{background:#0f766e!important;color:#ffffff!important}',
      'body.dark-mode #chatsContent .chat-meta{color:#94a3b8!important}',
      'body.dark-mode #chatsContent .chat-bub-visitor .chat-meta{color:#ccfbf1!important}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ===== شريط العدادات والبحث (بيتبني مرة واحدة) ===== */
  function bar() {
    var b = document.getElementById('chatsBar');
    if (b) return b;
    var box = content(); if (!box || !box.parentNode) return null;
    b = mk('div', 'bg-white border border-slate-200 rounded-2xl p-3 flex flex-col gap-2');
    b.id = 'chatsBar';
    var line1 = mk('div', 'text-xs font-black text-navy-900');
    line1.id = 'chatsBarCounts';
    b.appendChild(line1);
    var line2 = mk('div', 'flex flex-wrap items-center gap-1.5');
    [['real', 'فيها كلام'], ['waiting', 'مستنية رد'], ['all', 'الكل']].forEach(function (f) {
      var btn = mk('button', 'chats-filter text-[11px] font-black px-3 py-1.5 rounded-lg cursor-pointer border border-slate-300 bg-white text-teal-800', f[1]);
      btn.type = 'button'; btn.setAttribute('data-filter', f[0]);
      btn.onclick = function () { state.filter = f[0]; state.shown = PAGE; paintBar(); renderSessions(lastData.sessions); };
      line2.appendChild(btn);
    });
    var inp = mk('input', 'flex-1 min-w-[140px] border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-bold');
    inp.type = 'search'; inp.placeholder = 'دوّر باسم أو رقم أو كلام';
    inp.id = 'chatsBarSearch';
    inp.value = state.q;
    inp.oninput = function () { state.q = inp.value; state.shown = PAGE; renderSessions(lastData.sessions); };
    line2.appendChild(inp);
    b.appendChild(line2);
    box.parentNode.insertBefore(b, box);
    return b;
  }
  function paintBar() {
    var b = bar(); if (!b) return;
    var rows = lastData.sessions || [];
    var real = rows.filter(isReal).length, wait = rows.filter(function (s) { return s.waiting; }).length;
    var c = document.getElementById('chatsBarCounts');
    if (c) c.textContent = num(real) + ' محادثة فيها كلام • ' + num(wait) + ' مستنية رد • ' + num(rows.length) + ' جلسة إجمالي';
    b.querySelectorAll('.chats-filter').forEach(function (x) {
      var on = x.getAttribute('data-filter') === state.filter;
      x.classList.toggle('bg-teal-700', on); x.classList.toggle('text-white', on);
      x.classList.toggle('bg-white', !on); x.classList.toggle('text-teal-800', !on);
    });
  }

  /* ===== قائمة المحادثات ===== */
  function renderSessions(rows) {
    var box = content(); if (!box) return;
    box.innerHTML = '';
    rows = rows || [];
    paintBar();
    if (!rows.length) {
      box.appendChild(mk('div', 'bg-white border border-slate-200 rounded-2xl p-6 text-center text-slate-500 text-sm font-bold', 'مفيش محادثات لسه. لو في محادثات مغلقة أو اختبارات، فعّل "إظهار المغلقة والاختبارات".'));
      return;
    }
    var list = rows;
    if (state.filter === 'real') list = rows.filter(isReal);
    else if (state.filter === 'waiting') list = rows.filter(function (s) { return s.waiting; });
    var q = String(state.q || '').trim();
    if (q) {
      list = list.filter(function (s) {
        return String(s.name || '').indexOf(q) >= 0 || String(s.phone || '').indexOf(q) >= 0 || String(s.last_body || '').indexOf(q) >= 0;
      });
    }
    if (!list.length) {
      box.appendChild(mk('div', 'bg-white border border-slate-200 rounded-2xl p-6 text-center text-slate-500 text-sm font-bold',
        q ? 'مفيش محادثة فيها «' + q + '» في الفلتر ده.' : 'مفيش محادثات في الفلتر ده — جرّب «الكل».'));
      return;
    }
    var shown = list.slice(0, state.shown);
    shown.forEach(function (s) {
      var isTest = !!TEST_SESSIONS[s.id];
      var card = mk('button', 'w-full text-right bg-white border rounded-2xl p-4 flex flex-col gap-1.5 transition hover:border-teal-500 cursor-pointer ' + (s.waiting ? 'border-red-300 bg-red-50/40' : 'border-slate-200'));
      card.type = 'button';
      var top = mk('div', 'flex items-center justify-between gap-2 flex-wrap');
      var who = mk('div', 'flex items-center gap-2 flex-wrap');
      who.appendChild(mk('span', 'font-black text-navy-900 text-sm', s.name || 'زائر بدون اسم'));
      if (s.phone) who.appendChild(mk('span', 'text-teal-700 font-bold text-xs dir-ltr', s.phone));
      top.appendChild(who);
      var badges = mk('div', 'flex items-center gap-1.5 flex-wrap');
      if (s.waiting) badges.appendChild(mk('span', 'bg-red-600 text-white text-[11px] font-black px-2 py-0.5 rounded-full', 'بيستنى رد'));
      if (isTest) badges.appendChild(mk('span', 'bg-slate-500 text-white text-[11px] font-black px-2 py-0.5 rounded-full', 'اختبار'));
      var stCls = s.status === 'closed' ? 'bg-slate-200 text-slate-600' : 'bg-emerald-100 text-emerald-800';
      badges.appendChild(mk('span', stCls + ' text-[11px] font-black px-2 py-0.5 rounded-full', statusLabel(s.status)));
      top.appendChild(badges);
      card.appendChild(top);
      if (s.last_body) {
        var prev = mk('div', 'text-xs text-slate-600 font-semibold truncate', (s.last_sender === 'visitor' ? 'العميل: ' : s.last_sender === 'agent' ? 'الفريق: ' : 'البوت: ') + s.last_body);
        card.appendChild(prev);
      }
      card.appendChild(mk('div', 'text-[11px] text-slate-400 font-bold', fmtTime(s.last_message_at || s.created_at) + ' • ' + num(s.msg_count || 0) + ' رسالة'));
      card.onclick = function () { openTranscript(s); };
      box.appendChild(card);
    });
    if (list.length > shown.length) {
      var more = mk('button', 'w-full bg-teal-700 hover:bg-teal-600 text-white font-black text-sm py-3 rounded-2xl cursor-pointer', 'عرض المزيد (' + num(list.length - shown.length) + ' باقي)');
      more.type = 'button';
      more.onclick = function () { state.shown += PAGE * 2; renderSessions(lastData.sessions); };
      box.appendChild(more);
    }
  }

  function renderListError(err) {
    var box = content(); if (!box) return;
    box.innerHTML = '';
    paintBar();
    var card = mk('div', 'bg-red-50 border border-red-300 rounded-2xl p-4 text-center flex flex-col gap-2');
    card.appendChild(mk('div', 'text-red-800 font-black text-sm', 'تعذر تحميل المحادثات'));
    card.appendChild(mk('div', 'text-red-700 text-xs font-bold', String((err && err.message) || 'خطأ غير معروف')));
    var b = mk('button', 'bg-red-700 text-white font-black text-xs py-2 px-4 rounded-xl cursor-pointer', 'حاول تاني');
    b.type = 'button'; b.onclick = function () { refresh(true); };
    card.appendChild(b);
    box.appendChild(card);
  }

  /* ===== عرض المحادثة الكاملة ===== */
  function transcriptHead(s) {
    var head = mk('div', 'bg-navy-900 text-white rounded-2xl p-3.5 flex items-center gap-2');
    var back = mk('button', 'bg-white/15 hover:bg-white/25 text-white font-black text-xs px-3 py-2 rounded-xl cursor-pointer shrink-0', '‹ رجوع');
    back.type = 'button'; back.onclick = function () { view = 'sessions'; openSession = null; refresh(false); };
    head.appendChild(back);
    var info = mk('div', 'min-w-0 flex-1');
    info.appendChild(mk('div', 'font-black text-sm', (s.name || 'زائر بدون اسم') + (s.phone ? ' • ' + s.phone : '')));
    info.appendChild(mk('div', 'text-[11px] text-slate-300 font-bold', statusLabel(s.status) + (TEST_SESSIONS[s.id] ? ' • اختبار' : '') + ' • ' + fmtTime(s.last_message_at || s.created_at)));
    head.appendChild(info);
    var ref = mk('button', 'bg-white/15 hover:bg-white/25 text-white font-black text-xs px-3 py-2 rounded-xl cursor-pointer shrink-0', 'تحديث');
    ref.type = 'button'; ref.onclick = function () { loadTranscript(s, true); };
    head.appendChild(ref);
    return head;
  }
  function renderTranscript(msgs) {
    var box = content(); if (!box) return;
    var s = openSession || {};
    ensureCss();
    box.innerHTML = '';
    box.appendChild(transcriptHead(s));
    var thread = mk('div', 'chat-thread rounded-2xl p-3 flex flex-col gap-2');
    if (!msgs.length) thread.appendChild(mk('div', 'text-center text-slate-500 text-xs font-bold py-6', 'مفيش رسائل في المحادثة دي'));
    msgs.forEach(function (m) {
      var cls, who = null;
      if (m.sender === 'visitor') { cls = 'chat-bub chat-bub-visitor self-end'; }
      else if (m.sender === 'agent') { cls = 'chat-bub chat-bub-agent self-start'; who = 'فريق الإدارة'; }
      else { cls = 'chat-bub chat-bub-assistant self-start'; who = 'المساعد الذكي'; }
      var bub = mk('div', cls);
      if (who) bub.appendChild(mk('span', 'chat-who', who));
      var txt = (m.body == null ? '' : String(m.body));
      var body = mk('div', 'chat-body');
      body.textContent = txt.trim() ? txt : '(رسالة فاضية)';
      bub.appendChild(body);
      bub.appendChild(mk('div', 'chat-meta', fmtTime(m.created_at) + (m.needs_agent ? ' • طلب تدخل' : '')));
      thread.appendChild(bub);
    });
    box.appendChild(thread);
    box.appendChild(mk('div', 'text-center text-[11px] text-slate-400 font-bold', num(msgs.length) + ' رسالة في المحادثة دي'));
  }
  function renderTranscriptError(s, err) {
    var box = content(); if (!box) return;
    box.innerHTML = '';
    box.appendChild(transcriptHead(s));
    var card = mk('div', 'bg-red-50 border border-red-300 rounded-2xl p-4 text-center flex flex-col gap-2');
    card.appendChild(mk('div', 'text-red-800 font-black text-sm', 'تعذر تحميل المحادثة'));
    card.appendChild(mk('div', 'text-red-700 text-xs font-bold', String((err && err.message) || 'خطأ غير معروف')));
    card.appendChild(mk('div', 'text-[11px] text-red-600 font-bold', 'الرسائل موجودة على السيرفر — المشكلة في التحميل بس. دوس "حاول تاني".'));
    var b = mk('button', 'bg-red-700 text-white font-black text-xs py-2 px-4 rounded-xl cursor-pointer', 'حاول تاني');
    b.type = 'button'; b.onclick = function () { loadTranscript(s, true); };
    card.appendChild(b);
    box.appendChild(card);
  }
  function loadTranscript(s, showLoading) {
    var box = content(); if (!box) return;
    var my = ++reqSeq;
    view = 'transcript'; openSession = s;
    if (showLoading) { box.innerHTML = ''; box.appendChild(loadingBox('بنحمل المحادثة...')); }
    return rpc('admin_chat_messages', { p_session: s.id }, 30000).then(function (r) {
      if (my !== reqSeq || view !== 'transcript' || !openSession || openSession.id !== s.id) return;
      if (r.error) { if (showLoading) renderTranscriptError(s, r.error); return; }
      var msgs = Array.isArray(r.data) ? r.data : [];
      if (!Array.isArray(r.data) && r.data) { renderTranscriptError(s, { message: 'رد غير متوقع من السيرفر' }); return; }
      renderTranscript(msgs);
    });
  }
  function openTranscript(s) { loadTranscript(s, true); }

  /* ===== طلبات العملاء من الشات ===== */
  function renderRequests(rows) {
    var box = content(); box.innerHTML = '';
    if (!rows.length) { box.appendChild(mk('div', 'bg-white border border-slate-200 rounded-2xl p-6 text-center text-slate-500 text-sm font-bold', 'مفيش طلبات مسجلة من الشات لسه.')); return; }
    rows.forEach(function (r) {
      var isClosed = r.status === 'closed' || r.status === 'done';
      var card = mk('div', 'bg-white border rounded-2xl p-4 space-y-1.5 ' + (isClosed ? 'border-slate-200 opacity-75' : 'border-amber-300'));
      var top = mk('div', 'flex items-center justify-between gap-2 flex-wrap');
      top.appendChild(mk('span', 'font-black text-navy-900 text-sm', r.client_name || 'بدون اسم'));
      var stCls = isClosed ? 'bg-slate-200 text-slate-600' : r.status === 'new' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800';
      top.appendChild(mk('span', stCls + ' text-[11px] font-black px-2 py-0.5 rounded-full', reqStatusLabel(r.status)));
      card.appendChild(top);
      if (r.need) card.appendChild(mk('div', 'text-[13px] text-slate-800 font-bold whitespace-pre-wrap break-words', r.need));
      var bits = [];
      if (r.client_phone) bits.push('📞 ' + r.client_phone);
      if (r.location) bits.push('📍 ' + r.location);
      if (r.budget_max) bits.push('ميزانية ' + money(r.budget_max));
      if (r.area_min) bits.push('من ' + Number(r.area_min).toLocaleString('ar-EG') + ' م²');
      if (bits.length) card.appendChild(mk('div', 'text-xs text-slate-500 font-bold', bits.join(' • ')));
      if (r.agent_notes) card.appendChild(mk('div', 'text-[11px] text-slate-400 font-semibold', 'ملاحظات الفريق: ' + r.agent_notes));
      card.appendChild(mk('div', 'text-[11px] text-slate-400 font-bold', fmtTime(r.created_at)));
      var acts = mk('div', 'flex flex-wrap gap-2 pt-1');
      function act(label, cls, st) {
        var b = mk('button', cls + ' text-[11px] font-black px-3 py-1.5 rounded-lg cursor-pointer', label); b.type = 'button';
        b.onclick = function () {
          b.disabled = true; b.textContent = '...';
          rpc('admin_set_request_status', { p_id: r.id, p_status: st }).then(function (x) {
            if (x && !x.error) { if (window.showToast) showToast('تم الحفظ ✓'); refresh(false); countOpen(); }
            else { b.disabled = false; b.textContent = label; if (window.showToast) showToast('لم يُحفظ — حاول تاني'); }
          });
        };
        acts.appendChild(b);
      }
      if (r.client_phone) { var a = mk('a', 'bg-emerald-600 text-white text-[11px] font-black px-3 py-1.5 rounded-lg', 'اتصال'); a.href = 'tel:' + String(r.client_phone).replace(/[^0-9+]/g, ''); acts.appendChild(a); }
      if (!isClosed) { if (r.status !== 'contacted') act('تم التواصل', 'bg-sky-600 text-white', 'contacted'); act('تم الحل ✓', 'bg-slate-700 text-white', 'closed'); }
      else act('إعادة فتح', 'bg-amber-600 text-white', 'in_progress');
      card.appendChild(acts);
      box.appendChild(card);
    });
  }

  /* ===== تحميل وتحديث ===== */
  function signature(rows) {
    var r0 = rows[0] || {}, w = 0;
    for (var i = 0; i < rows.length; i++) if (rows[i].waiting) w++;
    return rows.length + '|' + (r0.id || '') + '|' + (r0.last_message_at || '') + '|' + w;
  }
  function refresh(manual) {
    var box = content(); if (!box) return Promise.resolve();
    if (view === 'transcript' && openSession) { loadTranscript(openSession, false); return Promise.resolve(); }
    if (view === 'requests') {
      return rpc('admin_client_requests', {}).then(function (r) {
        if (view !== 'requests') return;
        if (r.error) { box.innerHTML = ''; box.appendChild(mk('div', 'bg-red-50 border border-red-300 rounded-2xl p-4 text-center text-red-800 text-sm font-black', 'تعذر تحميل الطلبات: ' + String(r.error.message || ''))); return; }
        lastData.requests = (r.data || []);
        renderRequests(lastData.requests);
      });
    }
    if (manual) { box.innerHTML = ''; box.appendChild(loadingBox('بنحمل المحادثات...')); }
    return rpc('admin_chat_sessions', { p_include_closed: showClosed() }).then(function (r) {
      if (view !== 'sessions') return;
      if (r.error) { renderListError(r.error); return; }
      lastData.sessions = (r.data || []);
      lastData.at = Date.now();
      var s = signature(lastData.sessions);
      if (!manual && s === sig) { paintBar(); return; }   /* نفس البيانات: مفيش إعادة رسم */
      sig = s;
      renderSessions(lastData.sessions);
    });
  }

  function setView(v) {
    view = v;
    document.querySelectorAll('.chats-subtab').forEach(function (b) {
      var on = b.getAttribute('data-view') === v;
      b.classList.toggle('bg-teal-700', on); b.classList.toggle('text-white', on);
      b.classList.toggle('bg-white', !on); b.classList.toggle('text-teal-800', !on);
    });
    refresh(true);
  }

  function start() {
    if (pollTimer) return;
    pollTimer = setInterval(function () {
      try {
        if (document.visibilityState && document.visibilityState !== 'visible') return;
        var sec = document.getElementById('chatsSection');
        if (!sec || sec.classList.contains('hidden')) return;
        if (view !== 'sessions') return;          /* مفيش سحب من تحت إيد اللي بيقرا محادثة */
        refresh(false);
      } catch (_) {}
    }, POLL_MS);
  }

  function countOpen() {
    return Promise.all([rpc('admin_client_requests', {}, 20000), rpc('admin_chat_sessions', { p_include_closed: false }, 20000)]).then(function (a) {
      var reqs = (a[0] && a[0].data) || [], ses = (a[1] && a[1].data) || [];
      var ok = !(a[0] && a[0].error) && !(a[1] && a[1].error);
      var out = { ok: ok, openRequests: reqs.filter(function (r) { return r.status !== 'closed' && r.status !== 'done'; }).length, waitingChats: ses.filter(function (x) { return x.waiting; }).length };
      window.__adminCounts = out; if (window.panelRender) window.panelRender();
      return out;
    });
  }
  window.adminCountOpen = countOpen;
  window.renderChatsAdmin = function (manual) { start(); refresh(!!manual); };
  window.chatsSetView = setView;
})();
