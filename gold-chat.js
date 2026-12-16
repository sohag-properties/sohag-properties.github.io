/* v513 — الدردشة الذهبية (ستيدج): دردشة بين المشتركين الذهبيين.
   السيرفر: prem_gold_send / prem_gold_list / prem_gold_del / prem_gold_report
             prem_gold_block / prem_gold_unblock / prem_gold_blocks_list
   المنع في السيرفر: التوكن لازم يبقى لمشترك ذهبي نشط، وإلا الدالة بترفض. */
(function () {
  var API = 'https://ddjdejmzuucdbsprigbz.supabase.co/rest/v1/rpc/';
  var KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var me = '', lastId = 0, timer = null, busy = false;

  function tok() { try { return sessionStorage.getItem('prem_tok') || localStorage.getItem('prem_tok') || ''; } catch (e) { return ''; } }
  function rpc(fn, b) {
    return fetch(API + fn, { method: 'POST', headers: { 'Content-Type': 'application/json', 'apikey': KEY, Authorization: 'Bearer ' + KEY }, body: JSON.stringify(b) })
      .then(function (r) {
        return r.text().then(function (t) {
          if (!r.ok) { var m = ''; try { m = (JSON.parse(t) || {}).message || ''; } catch (e) { } throw new Error(m || 'تعذر الاتصال'); }
          return t ? JSON.parse(t) : null;
        });
      });
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function tm(iso) {
    var d = new Date(iso), n = new Date(), h = d.getHours(), ap = h < 12 ? 'ص' : 'م', h12 = h % 12 || 12, mi = ('0' + d.getMinutes()).slice(-2);
    var day = d.toDateString() === n.toDateString() ? '' : ar(d.getDate()) + '/' + ar(d.getMonth() + 1) + ' ';
    return day + ar(h12) + ':' + ar(mi) + ' ' + ap;
  }
  function cnt(n) { n = +n || 0; if (n === 1) return 'رسالة واحدة'; if (n === 2) return 'رسالتين'; if (n <= 10) return ar(n) + ' رسائل'; return ar(n) + ' رسالة'; }
  function seenKey() { return 'gold_seen'; }
  function getSeen() { try { return parseInt(localStorage.getItem(seenKey()) || '0', 10) || 0; } catch (e) { return 0; } }
  function setSeen(v) { try { localStorage.setItem(seenKey(), String(v || 0)); } catch (e) { } }

  function css() {
    if (document.getElementById('gcCss')) return;
    var st = document.createElement('style'); st.id = 'gcCss';
    st.textContent = '#gcWrap{position:fixed;inset:0;z-index:100000;background:#0b1626;display:flex;flex-direction:column;direction:rtl;font-family:Cairo,system-ui,sans-serif;color:#fff}'
      + '#gcHead{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid #22314a;background:#0e1a2b;flex:0 0 auto}'
      + '#gcList{flex:1 1 auto;overflow-y:auto;padding:12px 12px 4px;display:flex;flex-direction:column}'
      + '#gcFoot{flex:0 0 auto;padding:10px 12px;border-top:1px solid #22314a;background:#0e1a2b;display:flex;gap:8px;align-items:flex-end}'
      + '#gcIn{flex:1;background:#0b1626;border:1px solid #2b3d5c;border-radius:12px;color:#fff;padding:10px;font:600 13px Cairo,sans-serif;resize:none;min-height:44px;max-height:110px;outline:none}'
      + '#gcSend{background:linear-gradient(180deg,#f0cd6d,#d8ab3f);color:#20180a;border:0;border-radius:12px;padding:11px 16px;font:900 13px Cairo,sans-serif;cursor:pointer;flex:0 0 auto}'
      + '.gcAct{background:transparent;border:1px solid #2b3d5c;color:#93a7c2;border-radius:8px;padding:2px 8px;font:800 10.5px Cairo,sans-serif;cursor:pointer;margin-left:5px}'
      + '.gcAct:hover{color:#fff;border-color:#4a648c}';
    document.head.appendChild(st);
  }

  function shell() {
    var w = document.getElementById('gcWrap');
    if (w) return w;
    css();
    w = document.createElement('div'); w.id = 'gcWrap';
    w.innerHTML =
      '<div id="gcHead">'
      + '<div style="flex:1;min-width:0"><div style="font-weight:900;font-size:14px">الدردشة الذهبية</div>'
      + '<div id="gcSub" style="font-size:11px;color:#93a7c2;margin-top:2px">بتوصل…</div></div>'
      + '<button type="button" id="gcBlocked" class="gcAct" style="margin:0">المحجوبين</button>'
      + '<button type="button" id="gcX" style="background:#22314a;border:0;color:#cbd5e1;border-radius:10px;padding:8px 11px;font:900 12px Cairo,sans-serif;cursor:pointer">إغلاق ✕</button>'
      + '</div>'
      + '<div id="gcList"></div>'
      + '<div id="gcErr" style="display:none;padding:6px 14px;font:800 11.5px Cairo,sans-serif;color:#f0cd6d;background:#241c08;border-top:1px solid #6b5220"></div>'
      + '<div id="gcFoot"><textarea id="gcIn" placeholder="اكتب رسالتك…" rows="1"></textarea><button type="button" id="gcSend">إرسال</button></div>';
    document.body.appendChild(w);
    document.getElementById('gcX').onclick = close;
    document.getElementById('gcSend').onclick = send;
    var inp = document.getElementById('gcIn');
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
    document.getElementById('gcBlocked').onclick = showBlocked;
    return w;
  }

  function err(t) { var e = document.getElementById('gcErr'); if (!e) return; e.textContent = t || ''; e.style.display = t ? 'block' : 'none'; }
  function listEl() { return document.getElementById('gcList'); }
  function atBottom() { var l = listEl(); return l ? (l.scrollHeight - l.scrollTop - l.clientHeight) < 60 : true; }
  function toBottom() { var l = listEl(); if (l) l.scrollTop = l.scrollHeight; }

  function card(r) {
    var mine = !!r.mine;
    var bg = mine ? '#17253a' : '#0e1a2b';
    var bd = mine ? '#c9a24a66' : '#22314a';
    var nm = mine ? 'أنا' : esc(r.name || 'مشترك');
    var acts = mine
      ? '<button type="button" class="gcAct" data-del="' + r.id + '">حذف</button>'
      : '<button type="button" class="gcAct" data-rep="' + r.id + '">بلاغ</button><button type="button" class="gcAct" data-blk="' + esc(r.sub) + '" data-nm="' + esc(r.name || '') + '">حجب</button>';
    return '<div style="display:flex;justify-content:' + (mine ? 'flex-end' : 'flex-start') + ';margin-bottom:9px">'
      + '<div style="max-width:84%;background:' + bg + ';border:1px solid ' + bd + ';border-radius:14px;padding:8px 11px">'
      + '<div style="font-size:11px;font-weight:900;color:' + (mine ? '#e8c658' : '#9fb3cc') + '">' + nm + ' <span style="color:#6b7f99;font-weight:700">' + tm(r.at) + '</span></div>'
      + '<div style="font-size:13px;line-height:1.75;margin-top:3px;white-space:pre-wrap;word-break:break-word">' + esc(r.body) + '</div>'
      + '<div style="margin-top:5px;text-align:' + (mine ? 'left' : 'right') + '">' + acts + '</div>'
      + '</div></div>';
  }

  function bind() {
    var l = listEl(); if (!l) return;
    Array.prototype.forEach.call(l.querySelectorAll('[data-del]'), function (b) {
      b.onclick = function () {
        if (!confirm('تحذف رسالتك؟')) return;
        rpc('prem_gold_del', { p_token: tok(), p_id: Number(b.getAttribute('data-del')) })
          .then(function () { load(true); }).catch(function (e) { err(e.message); });
      };
    });
    Array.prototype.forEach.call(l.querySelectorAll('[data-rep]'), function (b) {
      b.onclick = function () {
        var why = prompt('سبب البلاغ (اختياري):', '');
        if (why === null) return;
        rpc('prem_gold_report', { p_token: tok(), p_id: Number(b.getAttribute('data-rep')), p_reason: why || '' })
          .then(function () { b.textContent = 'اتبلّغ ✓'; b.disabled = true; }).catch(function (e) { err(e.message); });
      };
    });
    Array.prototype.forEach.call(l.querySelectorAll('[data-blk]'), function (b) {
      b.onclick = function () {
        var nm = b.getAttribute('data-nm') || 'المشترك';
        if (!confirm('تحجب ' + nm + '؟ مش هتشوف رسايله وهو مش هيشوف رسايلك.')) return;
        rpc('prem_gold_block', { p_token: tok(), p_sub: b.getAttribute('data-blk') })
          .then(function () { load(true); }).catch(function (e) { err(e.message); });
      };
    });
  }

  function paint(rows, append) {
    var l = listEl(); if (!l) return;
    var wasBottom = atBottom();
    if (!append) l.innerHTML = rows.length ? ('<div style="flex:1 1 auto"></div>' + rows.map(card).join('')) : '<div style="margin:auto;text-align:center;padding:20px 12px"><div style="font-size:38px;line-height:1">\u{1F4AC}</div><div style="font-weight:900;color:#e8c658;margin-top:10px;font-size:14px">الدردشة الذهبية</div><div style="color:#93a7c2;font-size:12.5px;line-height:1.9;margin-top:6px">لسه مفيش رسايل.<br>ابدأ انت الكلام مع المشتركين الذهبيين.</div></div>';
    else if (rows.length) l.insertAdjacentHTML('beforeend', rows.map(card).join(''));
    bind();
    var sub = document.getElementById('gcSub');
    if (sub && !append) sub.textContent = rows.length ? cnt(rows.length) + ' في آخر الصفحة' : 'مفيش رسايل لسه';
    if (wasBottom || append) toBottom();
  }

  function load(full) {
    if (!tok()) { err('سجّل دخولك الأول'); return; }
    rpc('prem_gold_list', { p_token: tok(), p_after: 0, p_limit: 30 })
      .then(function (j) {
        var rows = (j && j.rows) || [];
        me = (j && j.me) || '';
        if (rows.length) { lastId = rows[rows.length - 1].id; setSeen(lastId); }
        paint(rows, false);
        err('');
        if (full === true) return;
      }).catch(function (e) {
        if (/الذهبيين/.test(e.message || '')) { notGold(); return; }
        err(e.message);
        var s = document.getElementById('gcSub'); if (s) s.textContent = 'مش قادر أوصل دلوقتي';
      });
  }

  /* حساب مش عضوية ذهبية: حالة هادية بلون الهوية بدل شريط أحمر، ومفيش مربع كتابة */
  function notGold() {
    var f = document.getElementById('gcFoot'); if (f) f.style.display = 'none';
    var b = document.getElementById('gcBlocked'); if (b) b.style.display = 'none';
    var sub = document.getElementById('gcSub'); if (sub) sub.textContent = 'لمشتركي العضوية الذهبية';
    var l = listEl();
    if (l) l.innerHTML = '<div style="margin:auto;max-width:420px;background:linear-gradient(165deg,#122340,#0b1626);border:1px solid #c9a24a55;border-radius:16px;padding:18px 16px;text-align:center">'
      + '<div style="font-size:30px;line-height:1">\u{1F451}</div>'
      + '<div style="font-weight:900;color:#e8c658;margin-top:8px;font-size:14px">الدردشة الذهبية لمشتركي العضوية الذهبية</div>'
      + '<div style="color:#93a7c2;font-size:12px;line-height:1.8;margin-top:6px">حسابك الحالي مش عضوية ذهبية، فالدردشة مش متاحة عليه. لو عندك عضوية ذهبية وظهرت الرسالة دي، كلّم الإدارة على 01112303616.</div>'
      + '</div>';
    err('');
    if (timer) { clearInterval(timer); timer = null; }
  }

  function poll() {
    if (!tok() || !document.getElementById('gcWrap')) return;
    rpc('prem_gold_list', { p_token: tok(), p_after: lastId, p_limit: 50 })
      .then(function (j) {
        var rows = (j && j.rows) || [];
        if (!rows.length) return;
        lastId = rows[rows.length - 1].id; setSeen(lastId);
        paint(rows, true);
      }).catch(function () { });
  }

  function send() {
    var inp = document.getElementById('gcIn'); if (!inp || busy) return;
    var b = (inp.value || '').trim(); if (!b) return;
    busy = true; err('');
    rpc('prem_gold_send', { p_token: tok(), p_body: b })
      .then(function () { inp.value = ''; inp.style.height = ''; busy = false; poll(); })
      .catch(function (e) { busy = false; err(e.message); });
  }

  function showBlocked() {
    rpc('prem_gold_blocks_list', { p_token: tok() }).then(function (rows) {
      var l = listEl(); if (!l) return;
      if (!rows || !rows.length) { err('مفيش حد محجوب'); return; }
      l.innerHTML = '<div style="font-size:12px;font-weight:900;color:#e8c658;margin-bottom:8px">المحجوبين (' + ar(rows.length) + ')</div>'
        + rows.map(function (x) {
          return '<div style="display:flex;align-items:center;justify-content:space-between;background:#0e1a2b;border:1px solid #22314a;border-radius:12px;padding:9px 11px;margin-bottom:7px">'
            + '<span style="font-size:12.5px;font-weight:800">' + esc(x.name || '') + '</span>'
            + '<button type="button" class="gcAct" data-unb="' + esc(x.sub) + '" style="margin:0">إلغاء الحجب</button></div>';
        }).join('')
        + '<button type="button" id="gcBack" class="gcAct" style="margin-top:6px">رجوع للدردشة</button>';
      document.getElementById('gcBack').onclick = function () { load(true); };
      Array.prototype.forEach.call(l.querySelectorAll('[data-unb]'), function (b) {
        b.onclick = function () {
          rpc('prem_gold_unblock', { p_token: tok(), p_sub: b.getAttribute('data-unb') })
            .then(function () { load(true); }).catch(function (e) { err(e.message); });
        };
      });
      err('');
    }).catch(function (e) { err(e.message); });
  }

  var gcHist = false;
  window.addEventListener('popstate', function (ev) {
    if (ev && ev.__pmHandled) return;
    if (!gcHist) return;
    gcHist = false; close();
    if (ev) ev.__pmHandled = true;
  });
  function open() {
    if (!tok()) { alert('سجّل دخولك الأول'); return; }
    if (!gcHist) { gcHist = true; try { history.pushState({ gc: 1 }, ''); } catch (e) { gcHist = false; } }
    shell(); load(true);
    if (timer) clearInterval(timer);
    timer = setInterval(poll, 12000);
  }
  function close() {
    if (gcHist) { gcHist = false; try { history.back(); } catch (e) { } }
    if (timer) { clearInterval(timer); timer = null; }
    var w = document.getElementById('gcWrap'); if (w) w.parentNode.removeChild(w);
    try { window.dispatchEvent(new Event('goldchat-closed')); } catch (e) { }
  }

  window.goldChatOpen = open;
  window.goldChatClose = close;
  window.goldChatUnread = function (cb) {
    if (!tok()) { cb(0); return; }
    var since = getSeen();
    rpc('prem_gold_list', { p_token: tok(), p_after: since, p_limit: 100 })
      .then(function (j) {
        var rows = (j && j.rows) || [];
        cb(rows.filter(function (r) { return !r.mine; }).length);
      }).catch(function () { cb(0); });
  };
})();
