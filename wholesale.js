/* "سوق الجملة": محلات تجارية + تلاجات. staging فقط. البيانات من wholesale_public()، والإضافة من لوحة الإدارة (جلسة السحابة). */
(function () {
  'use strict';
  var URL_ = 'https://ddjdejmzuucdbsprigbz.supabase.co', KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE', PHONE = '01112303616';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(n) { var _x = Number(n); return (n === null || n === undefined || n === '' || !isFinite(_x)) ? '-' : _x.toLocaleString('en-US') + ' ج.م'; }
  var C = 'background:#13233b;border:1px solid #c9a24a55;border-radius:16px;padding:14px;margin:10px 0';
  var B = 'background:linear-gradient(90deg,#c9a24a,#e6c36a);color:#0b1626;font-weight:900;border:0;border-radius:12px;padding:10px 16px;cursor:pointer;font-size:14px;text-decoration:none;display:inline-block';
  var B2 = 'background:#1d3354;color:#e6c36a;font-weight:800;border:1px solid #c9a24a66;border-radius:12px;padding:9px 14px;cursor:pointer;font-size:13px;text-decoration:none;display:inline-block';
  var IN = 'width:100%;box-sizing:border-box;background:#0b1626;color:#fff;border:1px solid #c9a24a66;border-radius:10px;padding:10px;font-size:14px;margin:4px 0 8px';
  var D = [], M = [], mode = 'ws', curMall = null, TITLE = '🏪 سوق الجملة', tab = 'shop', admin = false, tok = null, edit = null;
  function root() { var m = document.getElementById('wsModal'); if (!m) { m = document.createElement('div'); m.id = 'wsModal'; m.style.cssText = 'position:fixed;inset:0;z-index:9985;background:#0b1626;overflow:auto;direction:rtl;color:#fff;display:none'; document.body.appendChild(m); } return m; }
  var hist = false, skipPop = false, gen = 0; /* v485: كل فتح بياخد رقم — أي رد متأخر لفتح قديم بيتجاهل */
  function layerOpen() { var m = document.getElementById('wsModal'); return !!m && m.style.display !== 'none' && m.style.display !== ''; }
  function setHash(h) { try { history.replaceState(history.state, '', location.pathname + location.search + (h || '')); } catch (e) { } }
  function pushLayer() { if (hist) { setHash('#' + (mode === 'mall' ? 'ml' : 'ws' + (tab === 'fridge' ? '-fridge' : ''))); return; } try { history.pushState({ ws: 1 }, '', location.pathname + location.search + '#' + (mode === 'mall' ? 'ml' : 'ws' + (tab === 'fridge' ? '-fridge' : ''))); hist = true; } catch (e) { } }
  var pageY = 0; /* v470: موضع الصفحة قبل فتح الطبقة — الرجوع لازم يرجع لنفس المكان */
  function hide() {
    gen++; /* v485: أي رد جايّ لفتح اتقفل خلاص مايعملش رسم تاني */
    root().style.display = 'none'; document.body.style.overflow = '';
    try { window.scrollTo(0, pageY || 0); sessionStorage.setItem('sohag_last_y', String(pageY || 0)); } catch (e) {}
  }
  window.wsClose = function () {
    hide();
    if (hist) {
      hist = false; skipPop = true;
      try { history.back(); } catch (e) { skipPop = false; }
      /* v472: لو الـpopstate ما وصلش (بيحصل لما replaceState يلغي الرجوع)، skipPop بيفضل true
         فياكل ضغطة الرجوع الجاية ويخلّي المستخدم يدوس مرتين. بنفكّه بعد ٦٠٠ms كضمان. */
      setTimeout(function () { skipPop = false; }, 600);
    }
    setHash('');
  };
  window.__wsBack = function () { if (skipPop) { skipPop = false; setHash(''); return true; } if (hist && layerOpen()) { hist = false; hide(); setHash(''); return true; } hist = false; return false; };
  /* v485: الهيدر وزرار الإغلاق بيتعملوا مرة واحدة ويفضلوا في الـDOM —
     قبل كده كل إعادة رسم كانت بتستبدل الزرار نفسه، فالضغطة اللي بتقع وقت
     وصول البيانات كانت بتضيع (mousedown على زرار اتمسح قبل mouseup). */
  function shell(h) {
    var m = root(); m.style.display = 'block'; document.body.style.overflow = 'hidden';
    var body = m.querySelector('#wsBody'), head = m.querySelector('#wsHead');
    if (!body || !head) {
      m.innerHTML = '<div style="max-width:560px;margin:0 auto;padding:14px">'
        + '<div id="wsHead" style="display:flex;justify-content:space-between;align-items:center">'
        + '<div id="wsTitle" style="font-weight:900;font-size:19px;color:#e6c36a"></div>'
        + '<button type="button" id="wsCloseBtn" style="' + B2 + '">إغلاق ✕</button></div>'
        + '<div id="wsBody"></div></div>';
      body = m.querySelector('#wsBody');
      var cb = m.querySelector('#wsCloseBtn');
      if (cb) cb.onclick = function () { try { window.wsClose(); } catch (e) { } };
    }
    var t = m.querySelector('#wsTitle'); if (t) t.textContent = TITLE;
    if (body) body.innerHTML = h;
  }
  function rpc(fn, body, t) { return fetch(URL_ + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + (t || KEY), 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  window.wsOpen = function (k) { pageY = Math.max(window.scrollY || 0, Number((function(){try{return sessionStorage.getItem('sohag_last_y')}catch(e){return 0}})()) || 0); mode = 'ws'; if (k === 'fridge' || k === 'shop') tab = k; TITLE = '🏪 سوق الجملة'; load(); pushLayer(); };
  window.mallOpen = function () { pageY = Math.max(window.scrollY || 0, Number((function(){try{return sessionStorage.getItem('sohag_last_y')}catch(e){return 0}})()) || 0); mode = 'mall'; curMall = null; TITLE = '🏬 المولات التجارية'; load(); pushLayer(); };
  function load() {
    var my = ++gen;
    shell('<div style="' + C + '">...</div>');
    Promise.resolve(window.cloudGetToken ? window.cloudGetToken() : null).catch(function () { return null; }).then(function (t) {
      if (my !== gen) return;
      tok = t; admin = !!t && (typeof isAdminMode !== 'undefined' && isAdminMode === true);
      return Promise.all([admin ? rpc('admin_wholesale_list', {}, tok) : rpc('wholesale_public'), admin ? rpc('admin_malls_list', {}, tok) : rpc('malls_public')]).then(function (r) {
        if (my !== gen) return; /* اتقفل قبل ما البيانات توصل — ما نفتحوش تاني */
        D = r[0]; M = r[1]; draw();
      });
    }).catch(function () { if (my === gen) shell('<div style="' + C + '">تعذر التحميل. حاول تاني</div>'); });
  }
  /* معادلة المتبقي: غيّرها هنا (للمعاينة في النموذج) وفي دالة _ws_remaining في قاعدة البيانات (للعرض) */
  function REMAIN(total, down, paid) { return Math.max(total - (down + paid), 0); }
  function PAIDTOTAL(down, paid, over) { return down + paid + over; }
  var FREQ = { quarterly: 'ربع سنوي', semiannual: 'نصف سنوي', annual: 'سنوي' };
  function YRS(n) { n = Number(n); return n === 1 ? 'سنة' : n === 2 ? 'سنتين' : n + ' سنين'; }
  var ED = []; /* صور التعديل الحالي */
  function shrink(file) { return new Promise(function (res) { var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () { var k = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.72).split(',')[1]); }; im.onerror = function () { res(null); }; im.src = r.result; }; r.onerror = function () { res(null); }; r.readAsDataURL(file); }); }
  function embed(u) { u = (u || '').trim(); if (!u) return ''; var m;
    if (/\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(u)) return '<video controls playsinline preload="metadata" style="width:100%;max-height:60vh;border-radius:12px;background:#000" src="' + esc(u) + '"></video>';
    if ((m = /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/.exec(u))) return '<iframe src="https://www.youtube.com/embed/' + m[1] + '" style="width:100%;aspect-ratio:16/9;border:0;border-radius:12px" allowfullscreen></iframe>';
    if ((m = /drive\.google\.com\/file\/d\/([\w-]+)/.exec(u))) return '<iframe src="https://drive.google.com/file/d/' + m[1] + '/preview" style="width:100%;aspect-ratio:16/9;border:0;border-radius:12px" allowfullscreen></iframe>';
    if ((m = /tiktok\.com\/(?:@[\w.\-]+\/video|embed\/v2)\/(\d{8,25})/.exec(u))) return '<div style="display:flex;justify-content:center"><iframe src="https://www.tiktok.com/embed/v2/' + m[1] + '" style="width:100%;max-width:340px;height:600px;border:0;border-radius:12px" allowfullscreen></iframe></div>';
    if (/facebook\.com|fb\.watch/i.test(u)) return '<iframe src="https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(u) + '&show_text=false" style="width:100%;aspect-ratio:16/9;border:0;border-radius:12px" allowfullscreen></iframe>';
    return '<a target="_blank" rel="noopener" href="' + esc(u) + '" style="' + B + '">▶ مشاهدة الفيديو</a>'; }
  window.wsVid = function (id) { var e = document.getElementById('wsv' + id); if (!e) return; if (e.dataset.on) { e.innerHTML = ''; e.dataset.on = ''; return; } var it = D.filter(function (x) { return x.id === id; })[0]; e.innerHTML = embed(it.video); e.dataset.on = '1'; };
  window.wsZoom = function (id, i) { var it = D.filter(function (x) { return x.id === id; })[0], z = document.createElement('div'); z.style.cssText = 'position:fixed;inset:0;z-index:9990;background:#000e;display:flex;align-items:center;justify-content:center'; z.onclick = function () { z.remove(); }; z.innerHTML = '<img src="data:image/jpeg;base64,' + it.images[i] + '" style="max-width:100%;max-height:100%">'; document.body.appendChild(z); };
  window.wsTab = function (k) { tab = k; edit = null; draw(); if (hist) setHash('#ws' + (k === 'fridge' ? '-fridge' : '')); };
  function wsProblems(o) {
    var m = [], shop = o.kind === 'shop', a = Number(o.area), p = Number(o.price), ins = o.pay === 'inst';
    if (!o.num || !String(o.num).trim()) m.push('رقم ' + (shop ? 'المحل' : 'التلاجة'));
    if (!(a > 0)) m.push('المساحة');
    if (!(p > 0)) m.push('السعر المطلوب'); else if (p < 10000) m.push('السعر غير منطقي (أقل من ١٠,٠٠٠ ج.م)');
    if (shop && !(o.activity && String(o.activity).trim())) m.push('النشاط');
    if (!o.description || String(o.description).trim().length < 10) m.push('الوصف (١٠ حروف على الأقل)');
    if (!o.images || !o.images.length) m.push('صورة واحدة على الأقل');
    if (o.negotiable !== true && o.negotiable !== false) m.push('قابل للتفاوض أو لا');
    if (ins) {
      if (!(Number(o.years) > 0)) m.push('مدة التقسيط (سنوات)');
      if (!o.freq) m.push('نظام القسط');
      if (Number(o.down || 0) + Number(o.paid || 0) > p && p > 0) m.push('المقدم + المدفوع أكبر من السعر');
    }
    return m;
  }
  window.wsProblems = wsProblems;
  function card(it) {
    var shop = it.kind === 'shop', rows = [];
    rows.push(['المساحة', Number(it.area) + ' م²']);
    if (shop) rows.push(['النشاط', it.activity || '-']); else rows.push(['التشطيب', it.finished ? 'متشطبة' : 'غير متشطبة']);
    if (shop && it.ppm) rows.push(['سعر المتر', money(it.ppm)]);
    var h = '<div style="' + C + '">' + ((it.images || []).length ? '<div style="display:flex;gap:6px;overflow-x:auto;margin-bottom:10px">' + it.images.map(function (b, i) { return '<img onclick="wsZoom(' + it.id + ',' + i + ')" src="data:image/jpeg;base64,' + b + '" style="height:150px;border-radius:10px;flex:none;cursor:pointer">'; }).join('') + '</div>' : '') + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><div style="font-weight:900;font-size:16px">' + (shop ? 'محل رقم ' : 'تلاجة رقم ') + esc(it.num) + '</div>' + (it.negotiable === true ? '<span style="background:#14532d;color:#bbf7d0;font-size:11px;font-weight:800;border-radius:8px;padding:3px 8px;margin-inline-end:6px">قابل للتفاوض</span>' : it.negotiable === false ? '<span style="background:#334155;color:#e2e8f0;font-size:11px;font-weight:800;border-radius:8px;padding:3px 8px;margin-inline-end:6px">غير قابل للتفاوض</span>' : '') + (it.sample ? '<span style="background:#7c2d12;color:#fed7aa;font-size:11px;font-weight:800;border-radius:8px;padding:3px 8px">نموذج تجريبي</span>' : '') + '</div>';
    rows.forEach(function (r) { h += '<div style="display:flex;justify-content:space-between;font-size:14px;padding:4px 0;border-bottom:1px solid #ffffff14"><span style="color:#94a3b8">' + r[0] + '</span><b>' + esc(r[1]) + '</b></div>'; });
    var descH = it.description ? '<div style="font-size:14px;line-height:1.7;color:#e2e8f0;padding:8px 0;white-space:pre-wrap">' + esc(it.description) + '</div>' : '';
    var inst = '', R = function (l, val) { return '<div style="display:flex;justify-content:space-between;padding:4px 0"><span style="color:#94a3b8">' + l + '</span><b>' + val + '</b></div>'; };
    if (shop && it.pay === 'inst') inst = '<div style="margin-top:8px;font-size:14px">' + R('المدفوع (مقدم + أقساط' + (admin && it.over ? ' + أوفر' : '') + ')', money(it.paid_total)) + R('المتبقي', money(it.remaining)) + (it.inst_amount ? R('قيمة القسط', money(it.inst_amount)) : '') + (it.freq ? R('نظام القسط', FREQ[it.freq]) : '') + (it.years ? R('مدة التقسيط الإجمالية', YRS(it.years)) : '') + (it.years_left != null ? R('المتبقي من المدة', YRS(it.years_left)) : '') + '</div>';
    var tag = shop && it.pay === 'full' ? ' <span style="font-size:12px;color:#86efac;font-weight:800">خالصة</span>' : (shop && it.pay === 'inst' ? ' <span style="font-size:12px;color:#cbd5e1;font-weight:700">إجمالي</span>' : '');
    h += descH + inst + '<div style="margin-top:10px;font-size:20px;font-weight:900;color:#e6c36a">' + money(it.price) + tag + '</div>';
    if (admin && it.status === 'pending') h += '<div style="margin-top:10px;background:#78350f;color:#fde68a;border-radius:10px;padding:8px;font-size:13px;font-weight:800">⏳ بانتظار الموافقة • من: ' + esc(it.sub_name || '') + ' • ' + esc(it.sub_phone || '') + '</div>';
    if (admin && it.status !== 'approved') { var pr = wsProblems(it); if (!(String(it.sub_phone || '').replace(/\D/g, '').length >= 10)) pr.push('رقم موبايل المالك'); if (pr.length) h += '<div style="margin-top:10px;background:#450a0a;border:1px solid #f87171;color:#fecaca;border-radius:10px;padding:8px;font-size:13px;font-weight:800">⚠ بيان ناقص: ' + pr.map(esc).join(' • ') + '</div>'; }
    if (admin && it.status === 'rejected') h += '<div style="margin-top:10px;background:#450a0a;color:#fecaca;border-radius:10px;padding:8px;font-size:13px;font-weight:800">مرفوض</div>';
    if (it.sold) h += '<div style="margin-top:10px;background:#7f1d1d;color:#fecaca;border-radius:10px;padding:8px;text-align:center;font-weight:900">تم البيع</div>';
    var wa = it.sold ? '<span style="' + B + ';opacity:.35;pointer-events:none">واتساب</span><span style="' + B2 + ';opacity:.35;pointer-events:none">اتصال</span>' : '<a href="https://wa.me/2' + PHONE + '?text=' + encodeURIComponent('أنا مهتم بـ' + (shop ? 'المحل رقم ' : 'التلاجة رقم ') + it.num + ' في سوق الجملة') + '" target="_blank" style="' + B + '">واتساب</a><a href="tel:' + PHONE + '" style="' + B2 + '">اتصال</a>';
    h += '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">' + wa;
    if (!it.sold && (!it.status || it.status === 'approved')) h += '<button onclick="wsFb(' + it.id + ')" style="' + B2 + ';background:#1d4ed8;color:#fff">شارك على فيسبوك</button><button onclick="wsWa(' + it.id + ')" style="' + B2 + ';background:#0f766e;color:#fff">شارك واتساب</button>';
    if (admin && it.status !== 'approved') h += '<button onclick="wsReview(' + it.id + ',\'approved\')" style="' + B + '">موافقة</button>' + (it.status === 'pending' ? '<button onclick="wsReview(' + it.id + ',\'rejected\')" style="' + B2 + ';color:#fca5a5">رفض</button>' : '');
    if (it.video) h += '<button onclick="wsVid(' + it.id + ')" style="' + B2 + '">▶ فيديو</button>';
    if (admin) h += '<button onclick="wsEdit(' + it.id + ')" style="' + B2 + '">تعديل</button><button onclick="wsDel(' + it.id + ')" style="' + B2 + ';color:#fca5a5">حذف</button>';
    return h + '</div><div id="wsv' + it.id + '" style="margin-top:10px"></div></div>';
  }
  function wsText(it) {
    var shop = it.kind === 'shop';
    return '🏢 *' + (shop ? 'محل رقم ' : 'تلاجة رقم ') + it.num + ' - سوق الجملة - سوهاج الجديدة*\n📐 المساحة: ' + Number(it.area) + ' م²\n' + (shop && it.activity ? '🏷️ النشاط: ' + it.activity + '\n' : '') + '💰 السعر: ' + money(it.price) + '\n📞 للتواصل: ' + PHONE;
  }
  function wsShare(id, via) {
    var it = (D || []).concat(window.__wsItems || []).filter(function (x) { return x.id === id; })[0]; if (!it || !window.shareAdCore) return;
    window.shareAdCore(wsText(it), (it.images || []).map(function (b) { return 'data:image/jpeg;base64,' + b; }), via);
  }
  window.wsFb = function (id) { wsShare(id, 'fb'); };
  window.wsWa = function (id) { wsShare(id, 'wa'); };
  function sortL(l) { return l.slice().sort(function (a, b) { return (a.status === 'pending' ? 0 : 1) - (b.status === 'pending' ? 0 : 1) || (a.sold ? 1 : 0) - (b.sold ? 1 : 0); }); }
  function refresh() { return Promise.all([admin ? rpc('admin_wholesale_list', {}, tok) : rpc('wholesale_public'), admin ? rpc('admin_malls_list', {}, tok) : rpc('malls_public')]).then(function (r) { D = r[0]; M = r[1]; }); }
  window.mallGo = function (id) { curMall = id; draw(); };
  function drawMalls() {
    var h = '';
    if (curMall == null) {
      if (admin) h += '<button onclick="mallEdit(0)" style="' + B + ';width:100%;margin:14px 0 6px">+ إضافة مول</button>';
      h += M.length ? M.map(function (m) { return '<button onclick="mallGo(' + m.id + ')" style="' + C + ';display:flex;align-items:center;gap:12px;width:100%;text-align:right;color:#fff;cursor:pointer"><div style="width:48px;height:48px;border-radius:12px;background:#1d3354;display:flex;align-items:center;justify-content:center;font-size:22px">🏬</div><div style="flex:1"><div style="font-weight:900;font-size:16px">' + esc(m.name) + (m.sample ? ' <span style="background:#7c2d12;color:#fed7aa;font-size:11px;border-radius:8px;padding:2px 7px">نموذج تجريبي</span>' : '') + '</div><div style="font-size:12px;color:#cbd5e1">' + (m.location ? esc(m.location) + ' • ' : '') + m.shops + ' محل</div></div><span style="color:#e6c36a">◀</span></button>'; }).join('') : '<div style="' + C + ';text-align:center;color:#cbd5e1;margin-top:14px">مفيش مولات متسجلة لسه</div>';
      return shell(h);
    }
    var m = M.filter(function (x) { return x.id === curMall; })[0] || { name: '' }, list = sortL(D.filter(function (x) { return x.mall_id === curMall; }));
    h += '<div style="display:flex;gap:8px;align-items:center;margin:14px 0"><button onclick="mallGo(null)" style="' + B2 + '">◀ كل المولات</button><div style="font-weight:900;font-size:16px;flex:1">' + esc(m.name) + '</div>' + (admin ? '<button onclick="mallEdit(' + curMall + ')" style="' + B2 + '">تعديل المول</button>' : '') + '</div>';
    if (m.location || m.area) h += '<div style="font-size:13px;color:#cbd5e1;margin-bottom:6px">' + (m.location ? '📍 ' + esc(m.location) : '') + (m.area ? ' • مساحة المول ' + Number(m.area) + ' م²' : '') + (m.lat && m.lng ? ' • <a target="_blank" style="color:#e6c36a" href="https://www.google.com/maps?q=' + m.lat + ',' + m.lng + '">الخريطة</a>' : '') + '</div>';
    h += '<button onclick="wsEdit(0)" style="' + B + ';width:100%;margin-bottom:6px">' + (admin ? '+ إضافة محل في المول (ريسيل)' : '+ إرسال محل للإدارة (ريسيل)') + '</button>';
    h += list.length ? list.map(card).join('') : '<div style="' + C + ';text-align:center;color:#cbd5e1">مفيش محلات في المول ده حالياً</div>';
    shell(h);
  }
  var MF = { id: 0 };
  window.mallEdit = function (id) {
    var m = id ? M.filter(function (x) { return x.id === id; })[0] : {}; MF = m;
    function f(l, i, v, t, ph) { return '<label style="font-size:13px;color:#cbd5e1">' + l + '</label><input id="' + i + '" type="' + (t || 'text') + '" value="' + esc(v == null ? '' : v) + '" placeholder="' + (ph || '') + '" style="' + IN + '">'; }
    shell('<div style="' + C + '"><div style="font-weight:900;margin-bottom:8px">' + (id ? 'تعديل مول' : 'إضافة مول') + '</div>' + f('اسم المول', 'mlName', m.name) + (id ? f('المكان (اختياري)', 'mlLoc', m.location, 'text', 'فين المول') + f('مساحة المول م² (اختياري)', 'mlArea', m.area, 'number') + f('ملاحظات للإدارة (اختياري)', 'mlNote', m.note) : '<div style="font-size:12px;color:#94a3b8;margin:-2px 0 8px">اكتب اسم المول بس. المكان والمساحة تتضافوا بعدين من تعديل المول.</div>') + '<div id="mlErr" style="color:#fca5a5;font-size:13px;min-height:16px"></div><div style="display:flex;gap:8px"><button onclick="mallSave()" style="' + B + ';flex:1">حفظ</button>' + (id ? '<button onclick="mallDel()" style="' + B2 + ';color:#fca5a5">حذف</button>' : '') + '<button onclick="draw_ws()" style="' + B2 + '">رجوع</button></div></div>');
  };
  function nn(i) { var e = document.getElementById(i), x = e ? parseFloat(e.value) : NaN; return isNaN(x) ? null : x; }
  function tv(i) { var e = document.getElementById(i); return e ? e.value.trim() : ''; }
  window.mallSave = function () {
    var n = tv('mlName'), err = document.getElementById('mlErr'); if (n.length < 2) { err.textContent = 'اكتب اسم المول'; return; }
    rpc('admin_mall_save', { p_id: MF.id || null, p_name: n, p_location: MF.id ? (tv('mlLoc') || null) : null, p_lat: MF.id ? (MF.lat == null ? null : MF.lat) : null, p_lng: MF.id ? (MF.lng == null ? null : MF.lng) : null, p_area: MF.id ? nn('mlArea') : null, p_note: MF.id ? (tv('mlNote') || null) : null }, tok)
      .then(function (r) { if (r && r.existing) { err.textContent = 'المول ده متسجل قبل كده، اختاره من القايمة'; curMall = r.id; return refresh().then(function () { setTimeout(draw, 1200); }); } return refresh().then(function () { curMall = r.id; draw(); }); })
      .catch(function () { err.textContent = 'تعذر الحفظ (اسم مكرر أو لازم تكون داخل بحساب الإدارة)'; });
  };
  window.mallDel = function () {
    if (!confirm('تحذف المول ده؟ (لازم يكون فاضي من المحلات)')) return;
    rpc('admin_mall_delete', { p_id: MF.id }, tok).then(function () { curMall = null; return refresh(); }).then(draw).catch(function () { alert('المول فيه محلات، احذفها أو انقلها الأول'); });
  };
  function draw() {
    if (mode === 'mall') return drawMalls();
    var list = sortL(D.filter(function (x) { return x.kind === tab && x.section !== 'mall'; }));
    var tb = function (k, t) { return '<button onclick="wsTab(\'' + k + '\')" style="flex:1;' + (tab === k ? B : B2) + '">' + t + '</button>'; };
    var h = '<div style="display:flex;gap:8px;margin:14px 0">' + tb('shop', 'المحلات التجارية') + tb('fridge', 'التلاجات') + '</div>';
    var pend = D.filter(function (x) { return x.status === 'pending'; }).length;
    if (admin && pend) h += '<div style="background:#78350f;color:#fde68a;border-radius:12px;padding:10px;font-weight:800;margin-bottom:8px">⏳ ' + pend + ' عرض بانتظار الموافقة</div>';
    h += '<button onclick="wsEdit(0)" style="' + B + ';width:100%;margin-bottom:6px">' + (admin ? '+ إضافة ' : '+ إرسال ' ) + (tab === 'shop' ? 'محل' : 'تلاجة') + (admin ? '' : ' للإدارة') + '</button>';
    h += list.length ? list.map(card).join('') : '<div style="' + C + ';text-align:center;color:#cbd5e1">مفيش عروض في القسم ده حالياً</div>';
    shell(h);
  }
  window.wsEdit = function (id) {
    var it = id ? D.filter(function (x) { return x.id === id; })[0] : { kind: mode === 'mall' ? 'shop' : tab, pay: 'cash', section: mode === 'mall' ? 'mall' : 'wholesale', mall_id: curMall }; edit = it; ED = (it.images || []).slice(); var shop = it.kind === 'shop', ins = shop && it.pay === 'inst';
    function f(l, i, v, t, ph) { return '<label style="font-size:13px;color:#cbd5e1">' + l + '</label><input id="' + i + '" type="' + (t === 'number' ? 'text' : (t || 'text')) + '" inputmode="' + (t === 'number' ? 'decimal' : 'text') + '" value="' + esc(v == null ? '' : (t === 'number' ? Number(v).toLocaleString('en-US') : v)) + '" placeholder="' + (ph || '') + '" style="' + IN + '">'; }
    function ta(l, i, v) { return '<label style="font-size:13px;color:#cbd5e1">' + l + '</label><textarea id="' + i + '" rows="7" style="' + IN + ';min-height:150px;resize:vertical;line-height:1.7">' + esc(v == null ? '' : v) + '</textarea>'; }
    var mallSel = mode === 'mall' ? '<label style="font-size:13px;color:#cbd5e1">المول</label><select id="wsMall" onchange="wsMallChg()" style="' + IN + '">' + M.map(function (m) { return '<option value="' + m.id + '"' + (m.id === it.mall_id ? ' selected' : '') + '>' + esc(m.name) + '</option>'; }).join('') + (admin ? '<option value="new">＋ مول جديد</option>' : '') + '</select><div id="wsMallNew" style="display:none"><input id="wsMallName" type="text" placeholder="اسم المول الجديد" style="' + IN + '"></div>' : '';
    var h = '<div style="' + C + '"><div style="font-weight:900;margin-bottom:8px">' + (id ? 'تعديل' : 'إضافة') + ' ' + (shop ? 'محل' : 'تلاجة') + (mode === 'mall' ? ' (ريسيل)' : '') + '</div>' + mallSel + f(shop ? 'رقم المحل' : 'رقم التلاجة', 'wsNum', it.num) + f('المساحة (م²)', 'wsArea', it.area, 'number');
    if (shop) h += f('النشاط', 'wsAct', it.activity, 'text', 'مثال: خضار وفاكهة') + ta('الوصف (مطلوب، ١٠ حروف على الأقل)', 'wsDesc', it.description);
    else h += ta('الوصف (مطلوب، ١٠ حروف على الأقل)', 'wsDesc', it.description) + '<label style="font-size:13px;color:#cbd5e1">التشطيب</label><select id="wsFin" style="' + IN + '"><option value="1"' + (it.finished !== false ? ' selected' : '') + '>متشطبة</option><option value="0"' + (it.finished === false ? ' selected' : '') + '>غير متشطبة</option></select>';
    h += f('المطلوب (إجمالي السعر بالجنيه)', 'wsPrice', it.price, 'number');
    if (shop) {
      h += '<div id="wsPpmBox" style="background:#0b1626;border:1px dashed #c9a24a66;border-radius:10px;padding:10px;font-size:14px;margin-bottom:8px">سعر المتر (محسوب): <b id="wsPpm" style="color:#e6c36a">-</b></div>';
      h += '<label style="font-size:13px;color:#cbd5e1">طريقة الدفع</label><select id="wsPay" onchange="wsPayChg()" style="' + IN + '"><option value="cash"' + (it.pay === 'cash' ? ' selected' : '') + '>كاش</option><option value="full"' + (it.pay === 'full' ? ' selected' : '') + '>خالصة (المبلغ هو الإجمالي كله)</option><option value="inst"' + (ins ? ' selected' : '') + '>تقسيط</option></select>';
      h += '<div id="wsInst" style="display:' + (ins ? 'block' : 'none') + '">' + f('المقدم المدفوع (ج.م)', 'wsDown', it.down, 'number') + f('الأقساط المدفوعة (ج.م)', 'wsPaid', it.paid, 'number') + f('الأوفر (اختياري، للإدارة فقط ومحسوب في المدفوع)', 'wsOver', it.over, 'number') + f('قيمة القسط (ج.م)', 'wsInstAmt', it.inst_amount, 'number') + '<label style="font-size:13px;color:#cbd5e1">نظام القسط</label><select id="wsFreq" style="' + IN + '"><option value="">اختار</option><option value="quarterly"' + (it.freq === 'quarterly' ? ' selected' : '') + '>ربع سنوي</option><option value="semiannual"' + (it.freq === 'semiannual' ? ' selected' : '') + '>نصف سنوي</option><option value="annual"' + (it.freq === 'annual' ? ' selected' : '') + '>سنوي</option></select>' + f('مدة التقسيط الإجمالية (سنوات)', 'wsYears', it.years, 'number') + f('المتبقي من المدة (سنوات)', 'wsYearsLeft', it.years_left, 'number') + '<div id="wsCalc" style="background:#0b1626;border-radius:10px;padding:10px;font-size:13px;margin-bottom:8px;color:#e6c36a"></div></div>';
    }
    h += '<label style="font-size:13px;color:#cbd5e1">التفاوض</label><select id="wsNeg" style="' + IN + '"><option value="">اختار</option><option value="1"' + (it.negotiable === true ? ' selected' : '') + '>قابل للتفاوض</option><option value="0"' + (it.negotiable === false ? ' selected' : '') + '>غير قابل للتفاوض</option></select>' + f('رابط فيديو (يوتيوب / تيك توك / فيسبوك / درايف / mp4)', 'wsVideo', it.video, 'url') + '<label style="font-size:13px;color:#cbd5e1">الصور (مطلوب صورة واحدة على الأقل، لحد 6)</label><div id="wsImgs" style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"></div><input id="wsFile" type="file" accept="image/*" multiple onchange="wsPick(this)" style="' + IN + '">' + (admin ? f('رقم موبايل المالك (مطلوب، للإدارة فقط)', 'wsOwnerPhone', it.sub_phone, 'tel') + '<label style="font-size:13px;color:#cbd5e1">الحالة</label><select id="wsSold" style="' + IN + '"><option value="0"' + (it.sold ? '' : ' selected') + '>متاح</option><option value="1"' + (it.sold ? ' selected' : '') + '>تم البيع</option></select>' : '<div style="background:#0b1626;border:1px dashed #c9a24a66;border-radius:10px;padding:10px;font-size:13px;margin:6px 0">العرض هيتبعت للإدارة للمراجعة قبل ما يظهر في التطبيق. اكتب اسمك ورقمك علشان نتواصل معاك.</div>' + f('اسمك', 'wsSubName', '') + f('رقم موبايلك', 'wsSubPhone', '', 'tel')) + '<div id="wsErr" style="color:#fca5a5;font-size:13px;min-height:16px"></div><div style="display:flex;gap:8px"><button onclick="wsSave()" style="' + B + ';flex:1">' + (admin ? 'حفظ' : 'إرسال للإدارة') + '</button><button onclick="draw_ws()" style="' + B2 + '">رجوع</button></div></div>';
    shell(h); imgs(); NUMIDS.forEach(function (i) { var e = document.getElementById(i); if (e) e.oninput = function () { group(e); calc(); }; }); calc(); ['wsArea', 'wsPrice', 'wsDown', 'wsPaid', 'wsOver', 'wsInstAmt'].forEach(function (i) { var e = document.getElementById(i); if (e && e.value) e.dispatchEvent(new Event('focusin', { bubbles: true })); });
  };
  function imgs() { var e = document.getElementById('wsImgs'); if (e) e.innerHTML = ED.map(function (b, i) { return '<div style="position:relative"><img src="data:image/jpeg;base64,' + b + '" style="width:72px;height:72px;object-fit:cover;border-radius:8px"><button onclick="wsRm(' + i + ')" style="position:absolute;top:-6px;left:-6px;background:#b91c1c;color:#fff;border:0;border-radius:50%;width:22px;height:22px">×</button></div>'; }).join(''); }
  window.wsRm = function (i) { ED.splice(i, 1); imgs(); };
  window.wsPick = function (inp) { var fs = Array.prototype.slice.call(inp.files || []).slice(0, 6 - ED.length); Promise.all(fs.map(shrink)).then(function (r) { r.forEach(function (b) { if (b) ED.push(b); }); imgs(); inp.value = ''; }); };
  function nv(i) { var x = parseFloat(v(i)); return x > 0 ? x : 0; }
  function calc() { var a = nv('wsArea'), t = nv('wsPrice'), p = document.getElementById('wsPpm'); if (p) p.textContent = a && t ? money(Math.round(t / a)) : '-'; var e = document.getElementById('wsCalc'); if (e) e.innerHTML = 'الإجمالي: ' + money(t) + '<br>المدفوع: ' + money(PAIDTOTAL(nv('wsDown'), nv('wsPaid'), nv('wsOver'))) + '<br>المتبقي: ' + money(REMAIN(t, nv('wsDown'), nv('wsPaid'))); }
  window.wsMallChg = function () { document.getElementById('wsMallNew').style.display = tv('wsMall') === 'new' ? 'block' : 'none'; };
  window.wsPayChg = function () { document.getElementById('wsInst').style.display = v('wsPay') === 'inst' ? 'block' : 'none'; calc(); };
  window.draw_ws = draw;
  var NUMIDS = ['wsArea', 'wsPrice', 'wsDown', 'wsPaid', 'wsOver', 'wsInstAmt', 'wsYears', 'wsYearsLeft'];
  function v(i) { var e = document.getElementById(i); if (!e) return ''; var x = e.value.trim(); return NUMIDS.indexOf(i) > -1 ? x.replace(/,/g, '') : x; }
  function group(e) { var raw = e.value.replace(/[^\d.]/g, ''), p = raw.split('.'), ip = p[0].replace(/^0+(?=\d)/, ''); e.value = (ip ? Number(ip).toLocaleString('en-US') : '') + (p.length > 1 ? '.' + p.slice(1).join('').slice(0, 2) : ''); }
  window.wsSave = function () {
    var shop = edit.kind === 'shop', n = v('wsNum'), a = parseFloat(v('wsArea')), p = parseFloat(v('wsPrice')), pay = shop ? v('wsPay') : 'cash', ins = pay === 'inst', err = document.getElementById('wsErr');
    var pr = wsProblems({ kind: edit.kind, num: n, area: a, price: p, activity: v('wsAct'), description: v('wsDesc'), images: ED, negotiable: v('wsNeg') === '' ? null : v('wsNeg') === '1', pay: pay, years: nv('wsYears'), freq: v('wsFreq'), down: nv('wsDown'), paid: nv('wsPaid') });
    if (admin && v('wsOwnerPhone').replace(/\D/g, '').length < 10) pr.push('رقم موبايل المالك (١٠ أرقام على الأقل)');
    if (pr.length) { err.textContent = 'مينفعش تبعت قبل ما تكمل: ' + pr.join('، '); return; }
    if (!admin) {
      var sn = v('wsSubName'), sp = v('wsSubPhone').replace(/\D/g, ''), msel = v('wsMall');
      if (sn.length < 2 || sp.length < 10) { err.textContent = 'اكتب اسمك ورقم موبايلك (١٠ أرقام على الأقل)'; return; }
      if (mode === 'mall' && !(Number(msel) > 0)) { err.textContent = 'اختار المول'; return; }
      rpc('wholesale_submit', { p_item: { kind: edit.kind, section: mode === 'mall' ? 'mall' : 'wholesale', mall_id: mode === 'mall' ? Number(msel) : null, num: n, area: a, price: p, activity: shop ? v('wsAct') : null, description: v('wsDesc') || null, finished: shop ? null : v('wsFin') === '1', images: ED, video: v('wsVideo') || null, pay: pay, down: ins ? nv('wsDown') : null, paid: ins ? nv('wsPaid') : null, over: ins && nv('wsOver') ? nv('wsOver') : null, inst: ins && nv('wsInstAmt') ? nv('wsInstAmt') : null, years: ins && nv('wsYears') ? nv('wsYears') : null, years_left: ins && v('wsYearsLeft') !== '' ? nv('wsYearsLeft') : null, freq: ins && v('wsFreq') ? v('wsFreq') : null, negotiable: v('wsNeg') === '1', name: sn, phone: sp } })
        .then(function (r) { if (r && r.ok) { edit = null; shell('<div style="' + C + ';text-align:center;margin-top:20px"><div style="font-size:34px">✅</div><div style="font-weight:900;font-size:17px;margin:8px 0">اتبعت للإدارة</div><div style="color:#cbd5e1;font-size:14px">هيتراجع وبعد الموافقة هيظهر في التطبيق.</div><button onclick="draw_ws()" style="' + B + ';margin-top:12px">رجوع</button></div>'); } else err.textContent = 'تعذر الإرسال، راجع البيانات'; })
        .catch(function () { err.textContent = 'تعذر الإرسال. حاول تاني'; });
      return;
    }
    var inMall = mode === 'mall', mp = Promise.resolve(null);
    if (inMall) { var ms = tv('wsMall'); if (ms === 'new') { var mn = tv('wsMallName'); if (mn.length < 2) { err.textContent = 'اكتب اسم المول الجديد'; return; } mp = rpc('admin_mall_save', { p_id: null, p_name: mn }, tok).then(function (r) { return r.id; }); } else mp = Promise.resolve(Number(ms)); }
    mp.then(function (mid) { return rpc('admin_wholesale_save', { p_id: edit.id || null, p_kind: edit.kind, p_num: n, p_area: a, p_activity: shop ? v('wsAct') : null, p_description: v('wsDesc') || null, p_finished: shop ? null : v('wsFin') === '1', p_price: p, p_images: ED, p_video: v('wsVideo') || null, p_pay: pay, p_down: ins ? nv('wsDown') : null, p_paid: ins ? nv('wsPaid') : null, p_over: ins && nv('wsOver') ? nv('wsOver') : null, p_inst: ins && nv('wsInstAmt') ? nv('wsInstAmt') : null, p_years: ins && nv('wsYears') ? nv('wsYears') : null, p_years_left: ins && v('wsYearsLeft') !== '' ? nv('wsYearsLeft') : null, p_freq: ins && v('wsFreq') ? v('wsFreq') : null, p_negotiable: v('wsNeg') === '1', p_section: inMall ? 'mall' : 'wholesale', p_mall: inMall ? mid : null, p_sold: v('wsSold') === '1', p_owner_phone: v('wsOwnerPhone').replace(/\D/g, '') }, tok).then(function () { return mid; }); })
      .then(function (mid) { return refresh().then(function () { if (inMall) curMall = mid; edit = null; draw(); }); })
      .catch(function () { err.textContent = 'تعذر الحفظ. اتأكد إنك داخل بحساب الإدارة'; });
  };
  window.wsReview = function (id, st) { rpc('admin_wholesale_review', { p_id: id, p_status: st }, tok).then(refresh).then(draw).catch(function () { alert('تعذر التنفيذ'); }); };
  window.wsDel = function (id) {
    if (!confirm('تحذف العرض ده؟')) return;
    rpc('admin_wholesale_delete', { p_id: id }, tok).then(refresh).then(draw).catch(function () { alert('تعذر الحذف'); });
  };
  (function btn() {
    var CLS = 'section-managed-el bg-navy-800 hover:bg-gold-500 hover:text-navy-950 text-white px-3 py-2.5 rounded-xl flex items-center gap-2 transition cursor-pointer';
    function add() {
      if (document.getElementById('wsBtn')) return true;
      var anchor = document.querySelector('#flexibleMenuDrawer button[onclick*="selectSectionFromDrawer(\'factories\')"]'); if (!anchor) return false;
      var b = document.createElement('button'); b.id = 'wsBtn'; b.type = 'button'; b.className = CLS.replace('section-managed-el ', '');
      b.onclick = function () { try { if (typeof toggleFlexibleMenuDrawer === 'function') toggleFlexibleMenuDrawer(); } catch (e) { } window.wsOpen(); };
      b.innerHTML = '<span>🏪</span> سوق الجملة'; anchor.insertAdjacentElement('afterend', b);
      var m = document.createElement('button'); m.id = 'mallBtn'; m.type = 'button'; m.className = CLS.replace('section-managed-el ', '') + ' admin-only-btn';
      m.onclick = function () { try { if (typeof toggleFlexibleMenuDrawer === 'function') toggleFlexibleMenuDrawer(); } catch (e) { } window.mallOpen(); };
      m.innerHTML = '<span>🏬</span> مولات الريسيل (إدارة)'; b.insertAdjacentElement('afterend', m);
      return true;
    }
    var n = 0, t = setInterval(function () { if (add() || ++n > 40) clearInterval(t); }, 250);
  })();
  /* بطاقة تلاجة/محل في قائمة أحدث العروض بالصفحة الرئيسية */
  (function home() {
    var items = null, busy = false;
    function cardHtml(it) {
      var fr = it.kind === 'fridge', img = (it.images || [])[0], t = (fr ? 'تلاجة رقم ' : 'محل رقم ') + esc(it.num) + (it.activity ? ' - ' + esc(it.activity) : fr ? ' - فاكهة' : '');
      return '<div id="wsHomeCard' + it.id + '" data-wshome="1" onclick="wsOpen(\'' + it.kind + '\')" class="bg-white rounded-2xl border-2 border-amber-300 shadow-md overflow-hidden cursor-pointer" style="direction:rtl">' +
        (img ? '<div style="position:relative"><img src="data:image/jpeg;base64,' + img + '" style="width:100%;height:190px;object-fit:cover;display:block"><span style="position:absolute;top:10px;right:10px;background:#0b1626;color:#e6c36a;font-weight:900;font-size:12px;border-radius:10px;padding:4px 10px">🏪 سوق الجملة</span></div>' : '') +
        '<div style="padding:12px"><div style="font-weight:900;font-size:16px;color:#0b1626">' + t + '</div><div style="font-size:12px;color:#475569;margin-top:4px">المساحة: ' + Number(it.area) + ' م²' + (it.negotiable === false ? ' • غير قابل للتفاوض' : it.negotiable ? ' • قابل للتفاوض' : '') + '</div>' +
        '<div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center"><span style="font-weight:900;color:#047857;font-size:17px">' + money(it.price) + '</span><span style="background:#e6c36a;color:#0b1626;font-weight:900;font-size:12px;border-radius:10px;padding:6px 12px">شوف التفاصيل ◀</span></div></div></div>';
    }
    function hbCard(it) {
      var fr = it.kind === 'fridge', im = (it.images || [])[0], t = (fr ? 'تلاجة رقم ' : 'محل رقم ') + esc(it.num) + (it.activity ? ' - ' + esc(it.activity) : fr ? ' - فاكهة' : '');
      return '<div class="hb-card bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-md overflow-hidden" style="position:relative" data-wshb="1" onclick="wsOpen(\'' + it.kind + '\')"><div class="hb-ph bg-slate-200">' + (im ? '<img src="data:image/jpeg;base64,' + im + '" decoding="async" alt="">' : '') + '<span class="hb-cat absolute top-2.5 right-2.5 bg-navy-900/90 text-gold-400 text-[10px] font-black px-2.5 py-1 rounded-full">🏪 سوق الجملة</span></div>' +
        '<div class="hb-bd p-3.5 space-y-2"><div class="flex flex-wrap gap-1.5"><span class="hb-pill bg-amber-100 text-amber-900 text-[10px] font-black px-2 py-0.5 rounded-lg">سوق الجملة - سوهاج الجديدة</span><span class="hb-pill bg-slate-100 text-slate-700 text-[10px] font-black px-2 py-0.5 rounded-lg">' + Number(it.area) + ' م²</span></div>' +
        '<div class="hb-t text-sm font-black text-navy-900 leading-snug">' + t + '</div><div class="hb-pr bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 flex items-center justify-between"><span class="text-[10px] font-bold text-slate-500">السعر المطلوب</span><span class="text-sm font-black text-emerald-700">' + money(it.price) + '</span></div></div><div class="hb-sh" style="padding:0 14px 12px;display:flex;gap:6px"><a href="https://wa.me/2' + PHONE + '?text=' + encodeURIComponent('أنا مهتم بـ ' + t + ' - سوق الجملة') + '" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()" class="bg-emerald-600 text-white text-[11px] font-black py-2 px-1 rounded-xl flex items-center justify-center gap-1 flex-1 cursor-pointer"><i class="fa-brands fa-whatsapp"></i> تواصل</a><button type="button" onclick="event.stopPropagation();wsFb(' + it.id + ')" class="bg-blue-600 text-white text-[11px] font-black py-2 px-1 rounded-xl flex items-center justify-center gap-1 flex-1 cursor-pointer"><i class="fa-brands fa-facebook"></i> فيسبوك</button><button type="button" onclick="event.stopPropagation();wsWa(' + it.id + ')" class="bg-teal-700 text-white text-[11px] font-black py-2 px-1 rounded-xl flex items-center justify-center gap-1 flex-1 cursor-pointer"><i class="fa-solid fa-share-nodes"></i> شارك واتساب</button></div></div>';
    }
    var __pos = {};
    function placeWs(box, list, mk) {
      /* بدون تثبيت: كل إعلان سوق جملة بيتحط في مكان مختلف بين الإعلانات، ويتغير مع كل فتح للتطبيق */
      var base = Array.prototype.filter.call(box.children, function (e) { return !e.hasAttribute('data-wshb') && !e.hasAttribute('data-wshome'); });
      list.forEach(function (it, i) {
        var k = 'k' + it.id; if (__pos[k] == null) __pos[k] = 1 + Math.floor(Math.random() * Math.max(2, Math.min(base.length, 12)));
        var ref = base[Math.min(__pos[k], base.length)] || null;
        var t = document.createElement('div'); t.innerHTML = mk(it); var el = t.firstElementChild;
        if (ref) box.insertBefore(el, ref); else box.appendChild(el);
      });
    }
    function injectHome() {
      /* v411 (قرار المالك ١٦ ديسمبر): الرئيسية = آخر المعروض بس — مفيش إعلانات أقسام تانية تتخلط في «أحدث العروض» */
      return;
      var row = document.querySelector('#homeBlocks .hb-row[data-k="latest"]'); if (!row || !items) return;
      if (row.querySelector('[data-wshb]')) return;
      placeWs(row, items, hbCard);
      var dots = document.querySelector('#homeBlocks .hb-dots[data-k="latest"]'); if (dots) items.forEach(function () { dots.insertAdjacentHTML('beforeend', '<b class="w-1.5 h-1.5 rounded-full bg-slate-300"></b>'); });
    }
    function inject() {
      /* v411: ممنوع حقن إعلانات سوق الجملة جوه شبكة «أحدث العروض» — كان بيخلط إعلان قديم فوق الأحدث وبيخلي العدد غلط */
      return;
      var g = document.getElementById('propertiesGrid'); if (!g || !items) return;
      var show = typeof currentTab !== 'undefined' && currentTab === 'latest';
      var have = g.querySelectorAll('[data-wshome]');
      if (!show) { have.forEach(function (e) { e.remove(); }); return; }
      if (have.length === items.length) return;
      have.forEach(function (e) { e.remove(); });
      placeWs(g, items, cardHtml);
    }
    function start() {
      fetch(URL_ + '/rest/v1/rpc/wholesale_public', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: '{}' }).then(function (r) { return r.json(); }).then(function (r) {
        items = (r || []).filter(function (x) { return !x.sold && x.section !== 'mall'; }).sort(function (a, b) { return b.id - a.id; }).slice(0, 3); window.__wsItems = items; inject(); injectHome();
        var hbx = document.getElementById('homeBlocks'); if (hbx) new MutationObserver(function () { injectHome(); }).observe(hbx, { childList: true });
        var g = document.getElementById('propertiesGrid'); if (g) new MutationObserver(function () { if (busy) return; busy = true; try { inject(); } finally { setTimeout(function () { busy = false; }, 0); } }).observe(g, { childList: true });
      }).catch(function () { });
    }
    if (document.readyState === 'complete') setTimeout(start, 300); else window.addEventListener('load', function () { setTimeout(start, 300); });
  })();
  /* الرجوع للصفحة المفتوحة بعد تحديث الصفحة */
  window.addEventListener('load', function () { setTimeout(function () { var h = location.hash; if (/^#ws/.test(h)) { setHash(''); window.wsOpen(/fridge/.test(h) ? 'fridge' : null); } else if (h === '#ml') { setHash(''); window.mallOpen(); } }, 900); });
})();
