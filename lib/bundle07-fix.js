/* ==== views.js?v=416 ==== */
/* real view counter: a card counts once per device per post per day, after it was on screen (half visible) for 1 second. Counted server-side. No seeded numbers. */
(function () {
  'use strict';
  var URL_ = 'https://ddjdejmzuucdbsprigbz.supabase.co', KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE', MIN_VISITORS = 100;
  if (/bot|crawl|spider|headlesschrome/i.test(navigator.userAgent) && !/[?&]vtest=1/.test(location.search)) return;
  function rpc(fn, body) { return fetch(URL_ + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  var dev = localStorage.getItem('sp_dev'); if (!dev || dev.length < 16) { dev = Array.from(crypto.getRandomValues(new Uint8Array(16))).map(function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); localStorage.setItem('sp_dev', dev); }
  var day = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }), done = {}, counts = {};
  try { done = JSON.parse(localStorage.getItem('sp_vd') || '{}'); if (done._d !== day) done = { _d: day }; } catch (e) { done = { _d: day }; }
  function fmt(n) { return Number(n).toLocaleString('ar-EG'); }
  function paint() {
    document.querySelectorAll('[data-pv]').forEach(function (e) { var n = counts[e.getAttribute('data-pv')]; if (n > 0) { e.innerHTML = '<i class="fa-solid fa-eye" aria-hidden="true"></i> ' + fmt(n) + ' مشاهدة'; e.style.display = 'block'; } });
  }
  function load() { rpc('views_public').then(function (d) { if (!d) return; counts = d.posts || {}; paint(); var c = document.getElementById('pvTotal'); if (d.visitors >= MIN_VISITORS) { if (!c) { c = document.createElement('div'); c.id = 'pvTotal'; c.style.cssText = 'background:#0b1626cc;color:#e6c36a;font-size:11px;font-weight:800;border-radius:12px;padding:5px 10px;pointer-events:none;display:inline-block'; var _w = document.createElement('div'); _w.id = 'pvWrap'; _w.style.cssText = 'text-align:center;margin:16px 0 6px'; _w.appendChild(c); document.body.appendChild(_w); } c.innerHTML = '<i class="fa-solid fa-users" aria-hidden="true"></i> ' + fmt(d.visitors) + ' زائر'; } else if (c) c.remove(); }); }
  var timers = {}, io = new IntersectionObserver(function (es) {
    es.forEach(function (en) { var id = en.target.getAttribute('data-pid'); if (!id) return;
      if (en.isIntersecting && !done[id] && !timers[id]) timers[id] = setTimeout(function () { delete timers[id]; if (done[id]) return; done[id] = 1; localStorage.setItem('sp_vd', JSON.stringify(done)); rpc('track_view', { p_post: String(id), p_device: dev }).then(function () { setTimeout(load, 600); }); }, 1000);
      else if (!en.isIntersecting && timers[id]) { clearTimeout(timers[id]); delete timers[id]; } });
  }, { threshold: 0.5 });
  var seen = new WeakSet();
  function scan() { document.querySelectorAll('[data-pid]').forEach(function (e) { if (!seen.has(e)) { seen.add(e); io.observe(e); } }); paint(); }
  var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(scan, 300); }).observe(document.body, { childList: true, subtree: true });
  scan(); setTimeout(function () { rpc('track_visit', { p_device: dev }); load(); }, 1500); /* v362: نداءات الشبكة بعد ما الصفحة تبقى قابلة للاستخدام */
})();
;
/* ==== stage-diyar.js?v=412 ==== */
window.STAGE_CO=[{"id":"diyar-stage","name":"ديار سوهاج (DIYAR SOHAG)","logo":null,"about":"المطور العقاري لمشروع أيكون مول (ICON MALL). باقي بيانات الشركة بانتظار المطور.","phone":null,"whatsapp":null,"website":null,"video":null,"extra":{"tagline":"مشروع أيكون مول"},"projects":[{"id":"iconic-stage","name":"أيكون مول (ICON MALL)","kind":"مول تجاري (محلات وصيدليات)","location":null,"status":"بيانات التسليم والمراحل بانتظار المطور","details":null,"photo":null,"video":null,"extra":{"gone":[],"offer":"مقدم 5% وتقسيط حتى 5 سنوات","plain":true,"units":[{"no":1,"img":null,"net":19.57,"down":159000,"open":18,"type":"shop","front":"ناصية","inner":25,"total":3173000},{"no":2,"img":"co/diyar/s2.jpg","net":21.78,"down":167000,"open":17,"type":"pharm","front":"رئيسي قبلي","inner":28,"total":3336000},{"no":3,"img":"co/diyar/s3.jpg","net":24.46,"down":183000,"open":17,"type":"shop","front":"رئيسي قبلي","inner":31,"total":3648000},{"no":4,"img":"co/diyar/s4.jpg","net":27.86,"down":205000,"open":18,"type":"shop","front":"رئيسي قبلي","inner":35,"total":4089000},{"no":5,"img":"co/diyar/s5.jpg","net":20,"down":153000,"open":18,"type":"shop","front":"رئيسي قبلي","inner":25,"total":3049000},{"no":6,"img":null,"net":22.18,"down":214000,"open":49,"type":"shop","front":"ناصية","inner":28,"total":4275000},{"no":7,"img":"co/diyar/s7.jpg","net":20.31,"down":146000,"open":8,"type":"shop","front":"رئيسي شرقي","inner":26,"total":2903000},{"no":8,"img":"co/diyar/s8.jpg","net":30.72,"down":213000,"open":8,"type":"shop","front":"رئيسي شرقي","inner":39,"total":4255000},{"no":9,"img":"co/diyar/s9.jpg","net":30.74,"down":213000,"open":8,"type":"shop","front":"رئيسي شرقي","inner":39,"total":4255000},{"no":10,"img":"co/diyar/s10.jpg","net":30.76,"down":213000,"open":8,"type":"shop","front":"رئيسي شرقي","inner":39,"total":4255000},{"no":11,"img":"co/diyar/s11.jpg","net":30.77,"down":213000,"open":8,"type":"shop","front":"رئيسي شرقي","inner":39,"total":4255000},{"no":12,"img":"co/diyar/s12.jpg","net":30.79,"down":213000,"open":8,"type":"shop","front":"رئيسي شرقي","inner":39,"total":4255000},{"no":13,"img":"co/diyar/p13.jpg","net":35.49,"down":233000,"open":8,"type":"shop","front":"رئيسي شرقي","inner":45,"total":4655000},{"no":14,"img":"co/diyar/s14.jpg","net":30.83,"down":213000,"open":8,"type":"shop","front":"رئيسي شرقي","inner":39,"total":4255000},{"no":15,"img":"co/diyar/p15.jpg","net":20.45,"down":139000,"open":8,"type":"shop","front":"رئيسي شرقي","inner":26,"total":2774000},{"no":16,"img":"co/diyar/s16.jpg","net":15.07,"down":134000,"open":24,"type":"shop","front":"ناصية","inner":19,"total":2670000},{"no":17,"img":"co/diyar/p17.jpg","net":20.86,"down":145000,"open":9,"type":"shop","front":"بحري","inner":27,"total":2898000},{"no":18,"img":"co/diyar/s18.jpg","net":20.37,"down":140000,"open":9,"type":"shop","front":"بحري","inner":26,"total":2799000},{"no":19,"img":"co/diyar/s19.jpg","net":20.4,"down":140000,"open":9,"type":"shop","front":"بحري","inner":26,"total":2799000},{"no":20,"img":"co/diyar/s20.jpg","net":21.3,"down":145000,"open":9,"type":"shop","front":"ناصية","inner":27,"total":2898000},{"no":21,"img":"co/diyar/s21.jpg","net":30.79,"down":194000,"open":0,"type":"shop","front":"غربي على البهو","inner":39,"total":3861000},{"no":22,"img":"co/diyar/s22.jpg","net":19.57,"down":124000,"open":0,"type":"shop","front":"غربي على البهو","inner":25,"total":2475000},{"no":23,"img":"co/diyar/s23.jpg","net":30.74,"down":194000,"open":0,"type":"shop","front":"غربي على البهو","inner":39,"total":3861000},{"no":24,"img":"co/diyar/s24.jpg","net":30.65,"down":194000,"open":0,"type":"shop","front":"غربي على البهو","inner":39,"total":3861000},{"no":25,"img":"co/diyar/s25.jpg","net":30.65,"down":194000,"open":0,"type":"shop","front":"غربي على البهو","inner":39,"total":3861000},{"no":26,"img":"co/diyar/s26.jpg","net":23.57,"down":168000,"open":15,"type":"shop","front":"3 نواصي","inner":30,"total":3345000},{"no":27,"img":"co/diyar/s27.jpg","net":24.84,"down":179000,"open":16,"type":"shop","front":"دبل فيس","inner":32,"total":3568000},{"no":28,"img":"co/diyar/s28.jpg","net":24.75,"down":174000,"open":16,"type":"shop","front":"دبل فيس","inner":31,"total":3469000},{"no":29,"img":"co/diyar/s29.jpg","net":24.65,"down":174000,"open":16,"type":"shop","front":"دبل فيس","inner":31,"total":3469000},{"no":30,"img":"co/diyar/s30.jpg","net":24.56,"down":174000,"open":16,"type":"shop","front":"دبل فيس","inner":31,"total":3469000},{"no":31,"img":"co/diyar/s31.jpg","net":24.46,"down":174000,"open":16,"type":"shop","front":"دبل فيس","inner":31,"total":3469000},{"no":32,"img":"co/diyar/s32.jpg","net":24.37,"down":174000,"open":16,"type":"shop","front":"دبل فيس","inner":31,"total":3469000},{"no":33,"img":"co/diyar/s33.jpg","net":24.27,"down":174000,"open":16,"type":"shop","front":"دبل فيس","inner":31,"total":3469000},{"no":34,"img":"co/diyar/s34.jpg","net":24.18,"down":174000,"open":16,"type":"shop","front":"دبل فيس","inner":31,"total":3469000},{"no":35,"img":"co/diyar/s35.jpg","net":24.51,"down":174000,"open":16,"type":"shop","front":"دبل فيس","inner":31,"total":3469000},{"no":36,"img":"co/diyar/s36.jpg","net":32.8,"down":223000,"open":16,"type":"shop","front":"دبل فيس","inner":41,"total":4459000},{"no":37,"img":"co/diyar/s37.jpg","net":39.32,"down":269000,"open":17,"type":"shop","front":"بحرية","inner":50,"total":5375000},{"no":38,"img":"co/diyar/s38.jpg","net":35.4,"down":244000,"open":17,"type":"shop","front":"بحرية","inner":45,"total":4880000},{"no":39,"img":"co/diyar/s39.jpg","net":31.48,"down":220000,"open":17,"type":"shop","front":"بحرية","inner":40,"total":4385000},{"no":40,"img":"co/diyar/s40.jpg","net":31.49,"down":220000,"open":17,"type":"shop","front":"بحرية","inner":40,"total":4385000},{"no":41,"img":"co/diyar/s41.jpg","net":27.58,"down":195000,"open":17,"type":"shop","front":"بحرية","inner":35,"total":3890000},{"no":42,"img":"co/diyar/s42.jpg","net":23.66,"down":170000,"open":17,"type":"shop","front":"بحرية","inner":30,"total":3395000},{"no":43,"img":"co/diyar/s43.jpg","net":19.74,"down":145000,"open":17,"type":"shop","front":"بحرية","inner":25,"total":2900000},{"no":44,"img":"co/diyar/s44.jpg","net":15.82,"down":121000,"open":17,"type":"shop","front":"بحرية","inner":20,"total":2405000},{"no":45,"img":null,"down":121000,"open":17,"type":"shop","front":"بحرية","inner":20,"total":2405000},{"no":46,"img":"co/diyar/s46.jpg","net":19.51,"down":145000,"open":17,"type":"shop","front":"بحرية","inner":25,"total":2900000},{"no":47,"img":"co/diyar/s47.jpg","net":15.59,"down":121000,"open":17,"type":"shop","front":"بحرية","inner":20,"total":2405000},{"no":48,"img":"co/diyar/s48.jpg","net":32.47,"down":250000,"open":37,"type":"shop","front":null,"inner":41,"total":4984000},{"no":49,"img":"co/diyar/s49.jpg","net":28.55,"down":225000,"open":37,"type":"shop","front":null,"inner":36,"total":4489000},{"no":50,"img":"co/diyar/s50.jpg","net":24.57,"down":200000,"open":37,"type":"shop","front":null,"inner":31,"total":3994000},{"no":51,"img":"co/diyar/s51.jpg","net":21.68,"down":285000,"open":106,"type":"shop","front":null,"inner":28,"total":5700000},{"no":52,"img":"co/diyar/s52.jpg","net":20.8,"down":161000,"open":20,"type":"shop","front":null,"inner":26,"total":3203000},{"no":53,"img":"co/diyar/s53.jpg","net":20.8,"down":161000,"open":20,"type":"shop","front":null,"inner":26,"total":3203000},{"no":54,"img":"co/diyar/p2.jpg","net":41.18,"down":410000,"open":20,"type":"pharm","front":null,"inner":52,"total":8200000},{"no":55,"img":"co/diyar/s55.jpg","net":39.1,"down":285000,"open":24,"type":"shop","front":null,"inner":49,"total":5694000},{"no":56,"img":null,"net":37,"down":270000,"open":20,"type":"shop","front":"رئيسي قبلي","inner":47,"total":5386000},{"no":57,"img":"co/diyar/s57.jpg","net":37,"down":270000,"open":20,"type":"shop","front":null,"inner":47,"total":5386000},{"no":58,"img":"co/diyar/s58.jpg","net":37,"down":270000,"open":20,"type":"shop","front":null,"inner":47,"total":5386000},{"no":59,"img":"co/diyar/s59.jpg","net":37,"down":270000,"open":20,"type":"shop","front":null,"inner":47,"total":5386000},{"no":60,"img":"co/diyar/s60.jpg","net":37,"down":270000,"open":20,"type":"shop","front":null,"inner":47,"total":5386000},{"no":61,"img":"co/diyar/s61.jpg","net":40.94,"down":296000,"open":20,"type":"shop","front":null,"inner":52,"total":5906000},{"no":62,"img":"co/diyar/s62.jpg","net":40.94,"down":296000,"open":20,"type":"shop","front":null,"inner":52,"total":5906000},{"no":63,"img":"co/diyar/s63.jpg","net":40.94,"down":296000,"open":20,"type":"shop","front":null,"inner":52,"total":5906000},{"no":64,"img":"co/diyar/s64.jpg","net":27.24,"down":207000,"open":20,"type":"shop","front":null,"inner":35,"total":4139000},{"no":65,"img":"co/diyar/s65.jpg","net":27.18,"down":202000,"open":20,"type":"shop","front":null,"inner":34,"total":4035000},{"no":66,"img":"co/diyar/s66.jpg","net":27.33,"down":207000,"open":20,"type":"shop","front":null,"inner":35,"total":4139000},{"no":67,"img":"co/diyar/s67.jpg","net":27.3,"down":207000,"open":20,"type":"shop","front":null,"inner":35,"total":4139000},{"no":68,"img":"co/diyar/s68.jpg","net":27.34,"down":207000,"open":20,"type":"shop","front":null,"inner":35,"total":4139000},{"no":69,"img":"co/diyar/s69.jpg","net":27.38,"down":207000,"open":20,"type":"shop","front":null,"inner":35,"total":4139000},{"no":70,"img":"co/diyar/s70.jpg","net":21.85,"down":166000,"open":16,"type":"shop","front":null,"inner":28,"total":3311000},{"no":71,"img":"co/diyar/s71.jpg","net":11.42,"down":108000,"open":24,"type":"shop","front":null,"inner":15,"total":2160000},{"no":72,"img":"co/diyar/s72.jpg","net":27.5,"down":207000,"open":20,"type":"shop","front":null,"inner":35,"total":4139000},{"no":73,"img":"co/diyar/s73.jpg","net":27.53,"down":207000,"open":20,"type":"shop","front":null,"inner":35,"total":4139000},{"no":74,"img":"co/diyar/s74.jpg","net":27.6,"down":207000,"open":20,"type":"shop","front":null,"inner":35,"total":4139000},{"no":75,"img":null,"net":23.95,"down":190000,"open":21,"type":"shop","front":"3 نواصي","inner":30,"total":3792000},{"no":76,"img":"co/diyar/s76.jpg","net":21.85,"down":139000,"open":0,"type":"shop","front":null,"inner":28,"total":2772000},{"no":77,"img":"co/diyar/s77.jpg","net":21.85,"down":139000,"open":0,"type":"shop","front":null,"inner":28,"total":2772000}]}}]}];
;
/* ==== companies-ds487.js?v=42 ==== */
/* "الشركات داخل المدينة": public section. Data comes from the companies_public() function. */
(function () {
  'use strict';
  var URL_ = 'https://ddjdejmzuucdbsprigbz.supabase.co', KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var C = 'background:#13233b;border:1px solid #c9a24a55;border-radius:16px;padding:14px;margin:10px 0';
  var B = 'background:linear-gradient(90deg,#c9a24a,#e6c36a);color:#0b1626;font-weight:900;border:0;border-radius:12px;padding:10px 16px;cursor:pointer;font-size:14px;text-decoration:none;display:inline-block';
  var B2 = 'background:#1d3354;color:#e6c36a;font-weight:800;border:1px solid #c9a24a66;border-radius:12px;padding:9px 14px;cursor:pointer;font-size:13px;text-decoration:none;display:inline-block';
  var D = null, cur = null;
  function root() { var m = document.getElementById('coModal'); if (!m) { m = document.createElement('div'); m.id = 'coModal'; m.style.cssText = 'position:fixed;inset:0;z-index:9980;background:#0b1626;overflow:auto;direction:rtl;color:#fff;display:none'; document.body.appendChild(m); var st = document.createElement('style'); st.textContent = '@keyframes coIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}#coModal>div{animation:coIn .28s ease both}#coModal{scroll-behavior:smooth}#coTrack::-webkit-scrollbar{display:none}'; document.head.appendChild(st); } return m; }
  /* history layers: each screen inside the companies modal is one back step */
  var coDepth = 0, coStack = [], coSkip = 0, coNP = false;
  function coHide() { root().style.display = 'none'; document.body.style.overflow = ''; }
  window.coClose = function () { var n = coDepth; coDepth = 0; coStack = []; coHide(); if (n) { coSkip = n; try { history.go(-n); } catch (e) { coSkip = 0; } } };
  window.__coBack = function () {
    if (coSkip > 0) { coSkip--; return true; }
    var m = document.getElementById('coModal');
    if (!m || m.style.display === 'none' || !coDepth) return false;
    coDepth--;
    if (coDepth <= 0 || !coStack.length) { coDepth = 0; coStack = []; coHide(); }
    else { m.innerHTML = coStack.pop(); m.scrollTop = 0; }
    return true;
  };
  function shell(h) { var m = root(); if (m.style.display !== 'none' && m.innerHTML) { if (!coNP) { coStack.push(m.innerHTML); coDepth++; try { history.pushState({ co: coDepth }, ''); } catch (e) { } } } else { coStack = []; coDepth = 1; try { history.pushState({ co: 1 }, ''); } catch (e) { } } m.style.display = 'block'; document.body.style.overflow = 'hidden'; m.innerHTML = '<div style="max-width:560px;margin:0 auto;padding:14px"><div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:900;font-size:19px;color:#e6c36a">الشركات داخل المدينة</div><button onclick="coClose()" style="' + B2 + '">إغلاق </button></div>' + h + '</div>'; }
  function img(b, w, r) { if (!b) return ''; var t = b.charAt(0) === 'i' ? 'image/png' : 'image/jpeg'; return '<img src="data:' + t + ';base64,' + b + '" style="width:' + w + 'px;height:' + w + 'px;object-fit:contain;border-radius:' + r + 'px;background:#fff">'; }
  /* v411: قرار المالك — القسم على اللايف «قريباً» بس. القسم الكامل على الستيدج (stage-goldbiz). */
  window.CO_SOON = false;
  window.coSoon = function () {
    var m = root();
    coStack = []; coDepth = 1; try { history.pushState({ co: 1 }, ''); } catch (e) { }
    m.style.display = 'block'; document.body.style.overflow = 'hidden';
    m.innerHTML = '<div style="max-width:560px;margin:0 auto;padding:14px"><div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:900;font-size:19px;color:#e6c36a">الشركات داخل المدينة</div><button onclick="coClose()" style="' + B2 + '">إغلاق </button></div>'
      + '<div style="' + C + ';margin-top:26px;text-align:center;padding:26px 16px">'
      + '<div style="font-size:38px;line-height:1"></div>'
      + '<div style="font-weight:900;font-size:20px;color:#e6c36a;margin-top:10px">قريباً</div>'
      + '<div style="font-size:13px;color:#cbd5e1;margin-top:8px;line-height:1.9">قسم الشركات داخل المدينة هيفتح قريب — الشركات ومشروعاتها ووحداتها في مكان واحد.</div>'
      + '</div></div>';
  };
  /* v412: زر الرجوع في الأندرويد/السحب كان بيقفل القسم ويطلّع للرئيسية — بقى خطوة واحدة */
  window.addEventListener('popstate', function (ev) {
    if (ev && ev.__pmHandled) return;
    try { if (window.__coBack && window.__coBack()) { if (ev) ev.__pmHandled = true; } } catch (e) { }
  });
  window.coOpen = function () {
    if (window.CO_SOON) { window.coSoon(); return; }
    shell('<div style="' + C + '">...</div>');
    fetch(URL_ + '/rest/v1/rpc/companies_public_stage', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: '{}' }).then(function (r) { return r.json(); }).then(function (l) { D = (Array.isArray(l) ? l : []).concat(window.STAGE_CO || []); /* v18: منع تكرار نفس الشركة بالاسم (رد السيرفر + STAGE_CO) — بنسيب أول ظهور */ var _seen = {}; D = D.filter(function (c) { var n = String((c && c.name) || '').replace(/\s+/g, ' ').trim(); if (_seen[n]) return false; _seen[n] = 1; return true; }); try { window.CO_LIST = D; } catch (e) {} coNP = true; try { list(); } finally { coNP = false; } }).catch(function () { coNP = true; shell('<div style="' + C + '">تعذر التحميل. حاول تاني</div>'); coNP = false; });
  };
  function list() {
    shell(D.length ? '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:10px;margin-top:30px">' + D.map(function (c, i) { return '<div style="display:flex;flex-direction:column;align-items:center">' +
      '<div style="width:116px;height:116px;border-radius:50%;border:3px solid #c9a24a;box-shadow:0 6px 18px #0008;overflow:hidden;background:' + (c.logo ? '#fff' : 'linear-gradient(135deg,#0b1626,#1d3354)') + ';display:flex;align-items:center;justify-content:center;font-size:44px;position:relative;z-index:1;margin-bottom:-26px">' + (c.logo ? '<img src="data:image/jpeg;base64,' + c.logo + '" style="width:84%;height:84%;object-fit:contain">' : '') + '</div>' +
      '<div style="width:100%;background:#13233b;border:1px solid #c9a24a55;border-radius:16px;overflow:hidden">' +
      '<button onclick="coIntro(' + i + ')" style="background:none;border:0;padding:32px 10px 10px;color:#fff;width:100%;text-align:center;cursor:pointer;font-family:inherit"><div style="font-weight:900;font-size:14px;line-height:1.5">' + esc(c.name) + '</div><div style="font-size:12px;color:#cbd5e1;margin-top:3px">' + (c.projects.length ? c.projects.length + ' مشروع' : '') + '</div><div style="margin-top:6px;color:#4ade80;font-size:12px;font-weight:800">اضغط للدخول ◀</div></button>' +
      '</div></div>'; }).join('') + '</div>' : '<div style="' + C + ';text-align:center;color:#cbd5e1">قريبًا: الشركات العاملة داخل مدينة سوهاج الجديدة ومشروعاتها</div>');
  }
  var WA = '201112303616'; function waNum() { var w = D && D[cur] && D[cur].whatsapp; return w ? String(w).replace(/\D/g, '') : WA; }
  function fm(n) { var _x = Number(n); return isFinite(_x) ? _x.toLocaleString('en-US') : '—'; }
  function has(n) { return n !== null && n !== undefined && n !== '' && isFinite(Number(n)); }
  function rowIf(k, v, hl) { return (v === '' || v === null || v === undefined) ? '' : row(k, v, hl); }
  function soon() { return '<div style="margin:8px;padding:26px 10px;text-align:center;background:#0f1f35;border:1px dashed #c9a24a66;border-radius:12px;color:#cbd5e1;font-weight:800;font-size:13px"> الصور قريباً</div>'; }
  /* v22: حالة الوحدة (مباع/محجوز) بتيجي من لوحة الإدارة وتظهر شارة على كارت الوحدة */
  function ustat(u) { return u && u.status === 'sold' ? ' <span style="background:#b91c1c;color:#fff;border-radius:8px;padding:2px 8px;font-size:12px">مباع</span>' : u && u.status === 'reserved' ? ' <span style="background:#b45309;color:#fff;border-radius:8px;padding:2px 8px;font-size:12px">محجوز</span>' : ''; }
  window.coImgFall = function (el) { if (!el || el.__fb) return; el.__fb = 1; el.onerror = null; var d = document.createElement('div'); d.style.cssText = 'margin:8px;padding:26px 10px;text-align:center;background:#0f1f35;border:1px dashed #c9a24a66;border-radius:12px;color:#cbd5e1;font-weight:800;font-size:13px'; d.textContent = ' الصور قريباً'; if (el.parentNode) el.parentNode.replaceChild(d, el); };
  /* v25: خطة التقسيط بيانات لكل مشروع (extra.installment): نسبة المقدم + عدد السنوات + دورية القسط */
  var COFREQ = { monthly: { per: 12, lbl: 'القسط الشهري', short: 'شهري', one: 'شهر' }, quarterly: { per: 4, lbl: 'القسط الربع سنوي', short: 'ربع سنوي', one: 'قسط' }, semi: { per: 2, lbl: 'القسط النصف سنوي', short: 'نصف سنوي', one: 'قسط' }, annual: { per: 1, lbl: 'القسط السنوي', short: 'سنوي', one: 'قسط' } };
  function coYears(y) { return y === 1 ? 'سنة' : y === 2 ? 'سنتين' : y + ' سنوات'; }
  function coPlan(e) { var q = e && e.installment; if (!q || q.years == null || q.down_pct == null || !COFREQ[q.freq]) return null; var y = Number(q.years), pc = Number(q.down_pct); if (!(y > 0) || isNaN(pc)) return null; var f = COFREQ[q.freq], n = Math.round(y * f.per); if (!(n > 0)) return null; return { pc: pc, years: y, f: f, n: n, note: q.note || '' }; }
  function coInst(u, e) {
    var pl = coPlan(e);
    if (!pl) return row('التقسيط', 'التقسيط عند الاستفسار');
    var head = row('نظام التقسيط', pl.pc + '% مقدم — ' + coYears(pl.years) + ' — ' + pl.f.short + ' (' + pl.n + ' ' + pl.f.one + ')') + (pl.note ? row('ملاحظة الخطة', esc(pl.note)) : '');
    if (u.review || !has(u.total)) return head;
    var tot = Number(u.total), dn = Math.ceil(tot * pl.pc / 100 / 1000) * 1000, inst = Math.round((tot - dn) / pl.n);
    if (!isFinite(tot) || tot <= 0 || !isFinite(dn) || !isFinite(inst) || inst <= 0) return row('التقسيط', 'التقسط عند الاستفسار') + head;
    return row('المقدم (' + pl.pc + '%)', fm(dn) + ' ج') + row(pl.f.lbl + ' (' + pl.n + ' ' + pl.f.one + ')', fm(inst) + ' ج') + head;
  }
  function sec(t) { return '<div style="font-weight:900;margin:16px 0 6px;color:#e6c36a;font-size:15px">' + t + '</div>'; }
  function pimg(p, r) { if (!p) return soon(); return '<img loading="lazy" onerror="coImgFall(this)" src="' + esc(p) + '" style="width:100%;border-radius:' + (r || 12) + 'px;display:block">'; }
  window.coShow = function (i) {
    var c = D[i], x = c.extra || {}; cur = i;
    var works = (x.works || []).map(function (w) { return '<div style="display:flex;gap:10px;margin:8px 0"><div style="min-width:48px;height:48px;border-radius:50%;border:2px solid #c9a24a;color:#e6c36a;font-weight:900;font-size:13px;display:flex;align-items:center;justify-content:center">' + esc(w.year) + '</div><div style="flex:1;font-size:13px;line-height:1.7">' + esc(w.text) + (w.img ? '<div style="display:flex;gap:6px;margin-top:6px">' + w.img.map(function (u) { return '<div style="flex:1">' + pimg(u, 10) + '</div>'; }).join('') + '</div>' : '') + '</div></div>'; }).join('');
    shell('<button onclick="coList()" style="' + B2 + ';margin-top:8px">◀ كل الشركات</button>' +
      '<div style="display:flex;flex-direction:column;align-items:center;margin:14px 0 14px"><div style="width:110px;height:110px;border-radius:50%;background:' + (c.logo ? '#fff' : 'radial-gradient(circle at 30% 28%,#f3d98a,#a8801f)') + ';box-shadow:0 0 0 4px #0b1626,0 0 0 7px #c9a24a,0 10px 30px #c9a24a55;display:flex;align-items:center;justify-content:center;overflow:hidden;font-size:50px">' + (c.logo ? '<img src="data:image/jpeg;base64,' + c.logo + '" style="width:84%;height:84%;object-fit:contain">' : '') + '</div><div style="font-weight:900;font-size:21px;color:#e6c36a;margin-top:14px;text-align:center">' + esc(c.name) + '</div>' + (x.tagline ? '<div style="color:#cbd5e1;font-size:12px;margin-top:4px;text-align:center">' + esc(x.tagline) + '</div>' : '') + (x.since ? '<div style="color:#cbd5e1;font-size:12px;text-align:center">منذ ' + x.since + '</div>' : '') + '</div>' +
      (x.cover ? '<div style="margin-top:4px">' + pimg(x.cover, 16) + '</div>' : '') +
      '<div style="' + C + '">' + (c.about ? '<div style="margin-top:10px;font-size:13px;color:#e2e8f0;line-height:1.8;white-space:pre-wrap">' + esc(c.about) + '</div>' : '') +
      '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">' + (c.phone ? '<a href="tel:' + esc(c.phone) + '" style="' + B + '">اتصال</a>' : '') + '<a href="tel:01112303616" style="' + B2 + '">01112303616</a>' + (c.whatsapp ? '<a target="_blank" rel="noopener" href="https://wa.me/' + String(c.whatsapp).replace(/\D/g, '') + '" style="' + B2 + '">واتساب</a>' : '') + (c.website ? '<a target="_blank" rel="noopener" href="' + esc(/^https?:/.test(c.website) ? c.website : 'https://' + c.website) + '" style="' + B2 + '">الموقع</a>' : '') + '</div></div>' +
      (c.video ? sec('فيديو من أعمال الشركة') + vid(c.video) : '') + (x.features ? sec('ما يميزنا') + '<div style="display:flex;gap:6px;flex-wrap:wrap">' + x.features.map(function (f) { return '<span style="background:#1d3354;border:1px solid #c9a24a66;border-radius:10px;padding:6px 10px;font-size:12px">' + esc(f) + '</span>' }).join('') + '</div>' : '') +
      (x.vision ? sec('رؤيتنا') + '<div style="font-size:13px;line-height:1.8">' + esc(x.vision) + '</div>' : '') + (x.mission ? sec('رسالتنا') + '<div style="font-size:13px;line-height:1.8">' + esc(x.mission) + '</div>' : '') +
      (x.values ? sec('قيمنا') + '<div style="font-size:13px">' + x.values.map(esc).join(' • ') + '</div>' : '') +
      (works ? sec('أعمالنا السابقة') + '<div style="' + C + '">' + works + '</div>' : '') +
      sec('المشروعات') +
      (c.projects.length ? c.projects.map(function (p, j) { var e = p.extra || {}; return '<button onclick="coProj(' + i + ',' + j + ')" style="' + C + ';width:100%;text-align:right;color:#fff;cursor:pointer;display:block">' + (e.hero ? pimg(e.hero, 12) : (p.photo ? '<img src="data:image/jpeg;base64,' + p.photo + '" style="width:100%;border-radius:12px">' : '')) + '<div style="font-weight:900;margin-top:8px;font-size:16px">' + esc(p.name) + '</div><div style="font-size:12px;color:#e6c36a">' + esc([p.kind, p.status].filter(Boolean).join(' - ')) + '</div><div style="margin-top:8px;color:#e6c36a;font-size:13px;font-weight:800">عرض المشروع ◀</div></button>'; }).join('') : '<div style="' + C + ';color:#cbd5e1;font-size:13px">لا توجد مشروعات مضافة بعد</div>'));
  };
  function vid(u) { var t = /tiktok\.com\/(?:@[\w.\-]+\/video|embed\/v2)\/(\d{8,25})/.exec(u || ''); if (t) return '<div style="display:flex;justify-content:center"><iframe src="https://www.tiktok.com/embed/v2/' + t[1] + '" style="width:100%;max-width:340px;height:600px;border:0;border-radius:12px" allowfullscreen loading="lazy"></iframe></div><div style="text-align:center;margin-top:8px"><a target="_blank" rel="noopener" href="' + esc(u) + '" style="' + B2 + '">افتح الفيديو على تيك توك</a></div>'; if (/tiktok\.com/.test(u || '')) return '<a target="_blank" rel="noopener" href="' + esc(u) + '" style="' + B + '">▶ شاهد الفيديو على تيك توك</a>'; return vid0(u); }
  function vid0(u) { if (/\.(mp4|webm|mov)(\?|$)/i.test(u || '') || /^co\//.test(u || '')) return '<video controls playsinline preload="metadata" poster="co/aman/mall-poster.jpg" style="width:100%;max-height:70vh;border-radius:12px;background:#000" src="' + esc(u) + '"></video>'; var m = /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/.exec(u || ''); if (m) return '<iframe src="https://www.youtube.com/embed/' + m[1] + '" style="width:100%;aspect-ratio:16/9;border:0;border-radius:12px" allowfullscreen></iframe>'; return u ? '<a target="_blank" rel="noopener" href="' + esc(u) + '" style="' + B + '">▶ مشاهدة الفيديو</a>' : ''; }
  function bookUrl(p, u) { var a = u ? (has(u.inner) ? u.inner : (has(u.open) ? u.open : '')) : ''; var t = 'السلام عليكم، عايز أحجز ' + (u ? (u.type === 'shop' ? 'محل رقم ' : 'مكتب رقم ') + u.no + ' في ' : '') + p.name + ' (' + D[cur].name + ')' + (a ? ' — مساحة ' + a + ' م²' : ''); return 'https://wa.me/' + waNum() + '?text=' + encodeURIComponent(t); }
  function row(k, v, hl) { return '<div style="display:flex;justify-content:space-between;gap:8px;padding:7px 10px;border-top:1px solid #ffffff14;font-size:13px' + (hl ? ';background:#c9a24a22;font-weight:900;color:#e6c36a' : '') + '"><span style="color:#cbd5e1' + (hl ? ';color:#e6c36a' : '') + '">' + k + '</span><span>' + v + '</span></div>'; }

  window.coCalc = function (i, j, type, no) {
    var p = D[i].projects[j], u = (p.extra.units || []).filter(function (x) { return x.type === type && x.no === no; })[0], k = type + no;
    var el = document.getElementById('cc-' + k), sel = document.getElementById('ccm-' + k), mode = sel ? sel.value : 'q';
    if (!u || !has(u.total) || !has(u.qsT)) { if (el) el.innerHTML = '<div style="font-size:12px;color:#cbd5e1">حاسبة الأقساط مش متاحة للوحدة دي.</div>'; return; }
    var down = Math.round(u.total * 0.05), rest = u.total - down, n = (mode === 's') ? 10 : Math.round(rest / u.qsT), per = Math.round(rest / n);
    var rows = '', left = rest;
    for (var a = 1; a <= n; a++) { var amt = (a === n) ? left : per; left -= amt; rows += '<tr style="border-top:1px solid #ffffff14"><td style="padding:5px">' + a + '</td><td>' + fm(amt) + '</td><td>' + fm(left) + '</td></tr>'; }
    el.innerHTML = '<div style="display:flex;gap:8px;flex-wrap:wrap;font-size:12px;margin-bottom:8px"><div style="flex:1;min-width:110px;background:#1d3354;border-radius:10px;padding:8px">المقدم (5%)<br><b style="color:#e6c36a;font-size:15px">' + fm(down) + ' ج</b></div><div style="flex:1;min-width:110px;background:#1d3354;border-radius:10px;padding:8px">قيمة القسط ' + (mode === 's' ? '(كل 6 شهور)' : '(كل 3 شهور)') + '<br><b style="color:#e6c36a;font-size:15px">' + fm(per) + ' ج</b></div><div style="flex:1;min-width:110px;background:#1d3354;border-radius:10px;padding:8px">عدد الأقساط<br><b style="color:#e6c36a;font-size:15px">' + n + '</b></div></div>' +
      '<div style="max-height:260px;overflow:auto;border-radius:10px"><table style="width:100%;font-size:12px;text-align:center;border-collapse:collapse"><tr style="background:#1d3354;color:#e6c36a;position:sticky;top:0"><td style="padding:6px">رقم القسط</td><td>القسط</td><td>المتبقي</td></tr>' + rows + '</table></div>' +
      '<div style="font-size:12px;color:#94a3b8;margin-top:6px">جدول استرشادي لتوضيح المبالغ فقط، غير مرتبط بتواريخ. المقدم 5% من السعر والباقي يتقسم على الأقساط.</div>';
  };
  function calcBox(i, j, u) {
    var k = u.type + u.no, f = 'coCalc(' + i + ',' + j + ',\'' + u.type + '\',' + u.no + ')';
    return '<details ontoggle="if(this.open)' + f + '" style="margin:0 10px 10px;background:#0f1f35;border:1px solid #c9a24a55;border-radius:12px;padding:8px"><summary style="cursor:pointer;font-weight:900;color:#e6c36a;font-size:13px"> حاسبة الأقساط</summary><div style="margin-top:8px;font-size:12px"><label>اختار نظام القسط<select id="ccm-' + k + '" onchange="' + f + '" style="width:100%;padding:7px;border-radius:8px;color:#000;margin-top:3px"><option value="q">ربع سنوي (كل 3 شهور)</option><option value="s">نصف سنوي (كل 6 شهور)</option></select></label></div><div id="cc-' + k + '" style="margin-top:8px"></div></details>';
  }
  var coIdx = 0;
  function coCur() { var t = document.getElementById('coTrack'); if (!t) return -1; var c = t.children, m = t.getBoundingClientRect(), mid = m.left + m.width / 2, b = 0, bd = 1e9; for (var k = 0; k < c.length; k++) { var r = c[k].getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid); if (d < bd) { bd = d; b = k; } } return b; }
  var syncT = 0;
  window.coSync = function () { if (syncT) return; syncT = requestAnimationFrame(function () { syncT = 0; var t = document.getElementById('coTrack'), n = document.getElementById('coCnt'); if (!t || !n) return; n.textContent = (coCur() + 1) + ' / ' + t.children.length; }); };
  window.coGo = function (d) { var t = document.getElementById('coTrack'); if (!t) return; var k = Math.max(0, Math.min(t.children.length - 1, coCur() + d)); t.children[k].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); };
  var TAB = 'shop';
  window.coTab = function (i, j, t) { TAB = t; coNP = true; try { coProj(i, j, true); } finally { coNP = false; } };
  /* جدول أقساط ربع سنوي: 20 قسط على 5 سنين، الباقي بعد المقدم ÷ 20، مبالغ بدون تواريخ */
  function instTable(u) {
    if (!has(u.total) || !has(u.down)) return '';
    var rest = Number(u.total) - Number(u.down), n = 20;
    if (!(rest > 0)) return '';
    var per = Math.round(rest / n), rows = '', left = rest;
    for (var i = 1; i <= n; i++) { var amt = (i === n) ? left : per; left -= amt; rows += '<tr style="border-top:1px solid #ffffff14"><td style="padding:5px">' + i + '</td><td>' + fm(amt) + '</td><td>' + fm(left) + '</td></tr>'; }
    return '<div style="margin:0 10px 10px;background:#0f1f35;border:1px solid #c9a24a55;border-radius:12px;padding:8px">' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;font-size:12px;margin-bottom:6px">' +
      '<div style="flex:1;min-width:100px;background:#1d3354;border-radius:10px;padding:8px">المقدم<br><b style="color:#e6c36a;font-size:14px">' + fm(u.down) + ' ج</b></div>' +
      '<div style="flex:1;min-width:100px;background:#1d3354;border-radius:10px;padding:8px">القسط الربع سنوي<br><b style="color:#e6c36a;font-size:14px">' + fm(per) + ' ج</b></div>' +
      '<div style="flex:1;min-width:100px;background:#1d3354;border-radius:10px;padding:8px">عدد الأقساط<br><b style="color:#e6c36a;font-size:14px">' + n + ' (5 سنين)</b></div></div>' +
      '<details style="background:#0b1626;border:1px solid #c9a24a33;border-radius:10px;padding:6px"><summary style="cursor:pointer;font-weight:900;color:#e6c36a;font-size:13px"> جدول الأقساط (20 قسط ربع سنوي)</summary>' +
      '<div style="max-height:240px;overflow:auto;border-radius:8px;margin-top:6px"><table style="width:100%;font-size:12px;text-align:center;border-collapse:collapse"><tr style="background:#1d3354;color:#e6c36a;position:sticky;top:0"><td style="padding:6px">القسط</td><td>المبلغ</td><td>المتبقي</td></tr>' + rows + '</table></div>' +
      '<div style="font-size:12px;color:#94a3b8;margin-top:6px">جدول استرشادي للمبالغ فقط بدون تواريخ. الباقي بعد المقدم مقسوم على 20 قسط ربع سنوي (5 سنين).</div></details></div>';
  }
  /* staging: plain project (no plan images, no installment row). Used by Diyar / Iconic Mall. */
  function coProjPlain(i, j, keep, c, p, e, us) {
    var nS = us.filter(function (u) { return u.type === 'shop'; }).length, nP = us.length - nS, gone = e.gone || [];
    var cards = us.filter(function (u) { return u.type === TAB; }).map(function (u) {
      var nm = (u.type === 'shop' ? 'محل رقم ' : 'صيدلية رقم ') + u.no;
      return '<div class="co-slide" style="' + C + ';padding:0;overflow:hidden;flex:0 0 88%;scroll-snap-align:center;margin:0;align-self:flex-start">' +
        '<div class="cocard" id="card-' + u.no + '" style="padding:8px;background:#fff"><img loading="lazy" onclick="coZoom(this.src)" onload="coCardOk(this)" onerror="coCardFall(this)" src="cards/icon-' + u.no + '.jpg?v=7" alt="كرت الوحدة ' + u.no + '" style="width:100%;display:block;border-radius:8px;cursor:zoom-in"><div class="cardcap" style="display:none;font-size:12px;color:#475569;text-align:center;margin-top:4px">كرت الوحدة — اضغط للتكبير</div></div>' +
        (u.img ? '<div class="coplan" style="padding:8px;background:#fff"><img loading="lazy" onclick="coZoom(this.src)" onerror="coImgFall(this)" src="' + esc(u.img) + '" style="width:100%;display:block"><div style="font-size:12px;color:#475569;text-align:center">مخطط المول كما في ملف المطور: موقع ' + (u.type === 'shop' ? 'المحل' : 'الصيدلية') + ' موضّح في المخطط (اضغط للتكبير)</div></div>' : '') +
        (has(u.inner) ? row('المساحة الداخلية', u.inner + ' م') : '') + (has(u.open) ? row('الأوبن إيريا', u.open + ' م') : '') + row('الواجهة', u.front ? esc(u.front) : 'غير مذكورة') + (has(u.down) ? row('المقدم 5%', fm(u.down) + ' ج') : '') + row('التقسيط', 'حتى 5 سنوات') + (has(u.total) ? row('إجمالي السعر', fm(u.total) + ' ج', 1) : '') +
        instTable(u) +
        '<div style="padding:10px"><a target="_blank" rel="noopener" href="' + 'https://wa.me/' + waNum() + '?text=' + encodeURIComponent('السلام عليكم، عايز أحجز ' + nm + ' في ' + p.name + ' (' + c.name + ')' + (has(u.inner) || has(u.open) ? ' — مساحة ' + (has(u.inner) ? u.inner : u.open) + ' م²' : '')) + '" style="' + B + ';width:100%;text-align:center;box-sizing:border-box">احجز الان</a></div></div>';
    }).join('');
    var n = TAB === 'shop' ? nS : nP;
    var tb = function (t, k, l) { return '<button onclick="coTab(' + i + ',' + j + ',\'' + t + '\')" style="' + (TAB === t ? B : B2) + ';flex:1">' + l + ' (' + k + ')</button>'; };
    shell('<button onclick="coShow(' + i + ')" style="' + B2 + ';margin-top:8px">◀ ' + esc(c.name) + '</button>' +
      (e.hero ? '<div style="margin-top:10px">' + pimg(e.hero, 16) + '</div>' : '') +
      '<div style="' + C + '"><div style="font-weight:900;font-size:19px">' + esc(p.name) + '</div><div style="font-size:12px;color:#cbd5e1;margin-top:4px">' + esc(p.kind) + '</div>' +
      (e.offer ? '<div style="margin-top:8px;background:#c9a24a22;border:1px solid #c9a24a66;border-radius:10px;padding:8px;font-size:13px;font-weight:800">' + esc(e.offer) + '</div>' : '') +
      '<div style="font-size:13px;margin-top:8px;color:#cbd5e1">' + esc(p.status) + '</div></div>' +
      sec('الوحدات') + '<div style="display:flex;gap:8px">' + tb('shop', nS, 'المحلات') + tb('pharm', nP, 'الصيدليات') + '</div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;margin:10px 2px 6px"><button onclick="coGo(-1)" style="' + B2 + '">السابق ▶</button><span id="coCnt" style="font-weight:900;color:#e6c36a;font-size:13px">1 / ' + n + '</span><button onclick="coGo(1)" style="' + B2 + '">◀ التالي</button></div><div id="coTrack" onscroll="coSync()" style="display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;-webkit-overflow-scrolling:touch;padding:2px 6% 10px;margin:0 -14px;scrollbar-width:none;overscroll-behavior-x:contain">' + cards + '</div><div style="text-align:center;font-size:12px;color:#94a3b8">اسحب يمين وشمال للتنقل بين الوحدات</div>' +
      (gone.length ? sec('وحدات غير متاحة') + '<div style="display:flex;gap:6px;flex-wrap:wrap">' + gone.map(function (g) { return '<span style="background:#1d3354;border:1px solid #c9a24a66;border-radius:10px;padding:7px 10px;font-size:12px">محل رقم ' + g + ' — تم الحجز أو تم البيع</span>'; }).join('') + '</div>' : '') +
      '<div style="position:sticky;bottom:0;padding:10px 0;background:linear-gradient(transparent,#0b1626 40%)"><a target="_blank" rel="noopener" href="https://wa.me/' + waNum() + '?text=' + encodeURIComponent('السلام عليكم، عايز أستفسر عن ' + p.name + ' (' + c.name + ')') + '" style="' + B + ';width:100%;text-align:center;box-sizing:border-box;font-size:17px;padding:14px">احجز الان</a></div>');
  }
  window.coProj = function (i, j, keep) {
    var c = D[i], p = c.projects[j], e = p.extra || {}, us = e.units || []; cur = i; if (!keep) TAB = 'shop';
    if (e.plain) return coProjPlain(i, j, keep, c, p, e, us);
    var nS = us.filter(function (u) { return u.type === 'shop'; }).length, nO = us.length - nS;
    var cards = us.filter(function (u) { return u.type === TAB; }).map(function (u) {
      var area = (has(u.inner) ? u.inner + ' م داخلي' : '') + (has(u.open) ? (has(u.inner) ? ' + ' : '') + u.open + ' م أوبن إيريا' : '');
      var down = (u.type === 'shop' && u.no === 3) ? 'يُؤكد عند الحجز' : (has(u.down) ? fm(u.down) + ' ج' : '');
      return '<div class="co-slide" style="' + C + ';padding:0;overflow:hidden;flex:0 0 88%;scroll-snap-align:center;margin:0;align-self:flex-start"><div style="background:linear-gradient(90deg,#c9a24a,#e6c36a);color:#0b1626;font-weight:900;padding:9px 12px;font-size:15px">' + (u.type === 'shop' ? 'محل رقم ' : 'مكتب رقم ') + u.no + (u.desc ? ' <span style="font-size:12px;font-weight:700">(' + esc(u.desc) + ')</span>' : '') + ustat(u) + '</div>' +
        (u.img ? '<div style="padding:8px;background:#fff"><img loading="lazy" onclick="coZoom(this.src)" onerror="coImgFall(this)" src="' + esc(u.img) + '" style="width:100%;display:block"><div style="font-size:12px;color:#475569;text-align:center">' + (u.type === 'shop' ? 'المربع المظلل في المخطط = موقع المحل داخل المول' : 'المربع المظلل = موقع المكتب داخل الدور') + ' (اضغط للتكبير)</div></div>' : soon()) +
        rowIf('المساحة', area) + rowIf('المقدم 5%', down) + (has(u.qsT) ? row('القسط ربع السنوي', fm(u.qsT) + ' ج') : '') + (u.type === 'shop' ? row('التقسيط حتى', '5 سنوات') : (has(u.qsT) ? row('وديعة الصيانة', fm(u.qsT) + ' ج') : '')) + (has(u.total) ? row('إجمالي السعر', fm(u.total) + ' ج', 1) : '') +
        ((has(u.qsT) && has(u.total)) ? calcBox(i, j, u) : '') + '<div style="padding:10px"><a target="_blank" rel="noopener" href="' + bookUrl(p, u) + '" style="' + B + ';width:100%;text-align:center;box-sizing:border-box">احجز الان</a></div></div>';
    }).join('');
    var tb = function (t, n, l) { return '<button onclick="coTab(' + i + ',' + j + ',\'' + t + '\')" style="' + (TAB === t ? B : B2) + ';flex:1">' + l + ' (' + n + ')</button>'; };
    shell('<button onclick="coShow(' + i + ')" style="' + B2 + ';margin-top:8px">◀ ' + esc(c.name) + '</button>' + (e.hero ? '<div style="margin-top:10px">' + pimg(e.hero, 16) + '</div>' : '') +
      '<div style="' + C + '"><div style="font-weight:900;font-size:19px">' + esc(p.name) + '</div>' + (e.tagline ? '<div style="color:#e6c36a;font-size:13px">' + esc(e.tagline) + '</div>' : '') + '<div style="font-size:12px;color:#cbd5e1;margin-top:4px">' + esc([p.kind, p.status].filter(Boolean).join(' - ')) + '</div>' + (p.location ? '<div style="font-size:13px;margin-top:6px"> ' + esc(p.location) + '</div>' : '') + (e.offer ? '<div style="margin-top:8px;background:#c9a24a22;border:1px solid #c9a24a66;border-radius:10px;padding:8px;font-size:13px;font-weight:800">' + esc(e.offer) + '</div>' : '') + (p.details ? '<div style="font-size:13px;margin-top:8px;white-space:pre-wrap">' + esc(p.details) + '</div>' : '') + (e.amenities ? '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">' + e.amenities.map(function (f) { return '<span style="background:#1d3354;border-radius:8px;padding:5px 9px;font-size:12px">' + esc(f) + '</span>' }).join('') + '</div>' : '') + '</div>' +
      (p.video ? sec('فيديو المشروع') + vid(p.video) : '') +
      (us.length ? sec('الوحدات المتاحة') + '<div style="display:flex;gap:8px">' + tb('shop', nS, 'المحلات') + tb('office', nO, 'المكاتب (الدور الأول)') + '</div>' + '<div style="display:flex;align-items:center;justify-content:space-between;margin:10px 2px 6px"><button onclick="coGo(-1)" style="' + B2 + '">السابق ▶</button><span id="coCnt" style="font-weight:900;color:#e6c36a;font-size:13px">1 / ' + (TAB === 'shop' ? nS : nO) + '</span><button onclick="coGo(1)" style="' + B2 + '">◀ التالي</button></div><div id="coTrack" onscroll="coSync()" style="display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;-webkit-overflow-scrolling:touch;padding:2px 6% 10px;margin:0 -14px;scrollbar-width:none;overscroll-behavior-x:contain">' + cards + '</div><div style="text-align:center;font-size:12px;color:#94a3b8">اسحب يمين وشمال للتنقل بين الوحدات</div>' : '') +
      '<div style="position:sticky;bottom:0;padding:10px 0;background:linear-gradient(transparent,#0b1626 40%)"><a target="_blank" rel="noopener" href="' + bookUrl(p) + '" style="' + B + ';width:100%;text-align:center;box-sizing:border-box;font-size:17px;padding:14px">احجز الان</a></div>');
  };
  /* card slot: cards/icon-<n>.jpg — لو الصورة موجودة نخفي المخطط القديم، ولو مش موجودة نشيل البلوك */
  window.coCardOk = function (im) { try { var w = im.closest('.cocard'), cp = w && w.querySelector('.cardcap'); if (cp) cp.style.display = 'block'; var s = im.closest('.co-slide'), p = s && s.querySelector('.coplan'); if (p) p.style.display = 'none'; } catch (e) {} };
  window.coCardFall = function (im) { try { var w = im.closest('.cocard'); if (w && w.parentNode) w.parentNode.removeChild(w); } catch (e) {} };
  window.coZoom = function (src) { var z = document.createElement('div'); z.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#000e;display:flex;align-items:center;justify-content:center;padding:8px'; z.onclick = function () { z.remove(); }; z.innerHTML = '<img src="' + src + '" style="max-width:100%;max-height:100%;background:#fff">'; document.body.appendChild(z); };
  window.coIntro = function (i) {
    var c = D[i]; coShow(i);
    if (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    var o = document.createElement('div'); o.id = 'coIntro';
    o.style.cssText = 'position:fixed;inset:0;z-index:9985;background:radial-gradient(circle at 50% 42%,#1b3a6b 0%,#0b1626 55%,#050b14 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;direction:rtl;overflow:hidden;animation:coOut .45s ease 1.7s forwards';
    var st = document.getElementById('coIntroCss'); if (!st) { st = document.createElement('style'); st.id = 'coIntroCss'; st.textContent = '@keyframes coOut{to{opacity:0;visibility:hidden}}@keyframes coZoom{0%{transform:scale(.4) rotate(-6deg);opacity:0;filter:blur(8px)}55%{transform:scale(1.08);opacity:1;filter:blur(0)}100%{transform:scale(1)}}@keyframes coGlow{0%,100%{box-shadow:0 0 18px 2px #c9a24a66}50%{box-shadow:0 0 52px 12px #e6c36acc}}@keyframes coRing{0%{transform:scale(.6);opacity:.9}100%{transform:scale(2.4);opacity:0}}@keyframes coTxt{from{opacity:0;transform:translateY(14px);letter-spacing:6px}to{opacity:1;transform:none;letter-spacing:0}}@keyframes coLine{from{width:0}to{width:150px}}@keyframes coSheen{from{transform:translateX(-160%) skewX(-20deg)}to{transform:translateX(260%) skewX(-20deg)}}'; document.head.appendChild(st); }
    var lg = c.logo ? 'data:image/jpeg;base64,' + c.logo : '';
    o.innerHTML = '<div style="position:relative;width:210px;height:210px;display:flex;align-items:center;justify-content:center"><i style="position:absolute;inset:0;border:2px solid #e6c36a;border-radius:50%;animation:coRing 1.5s ease-out .25s both"></i><i style="position:absolute;inset:0;border:2px solid #c9a24a;border-radius:50%;animation:coRing 1.5s ease-out .65s both"></i>' + (lg ? '<div style="position:relative;width:190px;border-radius:22px;overflow:hidden;border:2px solid #c9a24a;animation:coZoom .9s cubic-bezier(.2,1.2,.3,1) both,coGlow 1.6s ease-in-out .5s 1"><img src="' + lg + '" style="width:100%;display:block"><b style="position:absolute;top:0;bottom:0;width:40%;background:linear-gradient(90deg,transparent,#ffffff66,transparent);animation:coSheen 1s ease .7s both"></b></div>' : '<div style="font-size:70px;animation:coZoom .9s both"></div>') + '</div>' +
      '<div style="margin-top:26px;font-weight:900;font-size:21px;color:#e6c36a;text-align:center;padding:0 20px;animation:coTxt .8s ease .55s both">' + esc(c.name) + '</div><div style="height:2px;margin-top:12px;background:linear-gradient(90deg,transparent,#e6c36a,transparent);animation:coLine .8s ease .8s both"></div>' + ((c.extra && c.extra.tagline) ? '<div style="margin-top:12px;font-size:13px;color:#cbd5e1;animation:coTxt .8s ease .95s both">' + esc(c.extra.tagline) + '</div>' : '') + '<div style="position:absolute;bottom:22px;font-size:12px;color:#94a3b8">اضغط للتخطي</div>';
    function done() { if (o.parentNode) o.remove(); }
    o.onclick = done; o.addEventListener('animationend', function (e) { if (e.animationName === 'coOut') done(); });
    document.body.appendChild(o); setTimeout(done, 2400);
  };
  window.coList = list;
  (function btn() { function add() { if (document.getElementById('coBtn')) return; var h = document.querySelector('header .flex.flex-wrap.items-center.gap-1\\.5'); if (!h) return; var b = document.createElement('button'); b.id = 'coBtn'; b.type = 'button'; b.onclick = window.coOpen; b.style.cssText = 'background:#1d3354;color:#e6c36a;border:1px solid #c9a24a99;font-weight:900;font-size:12px;border-radius:12px;padding:8px 12px;cursor:pointer'; b.textContent = 'الشركات'; h.insertBefore(b, h.firstChild); } if (document.readyState !== 'loading') add(); else document.addEventListener('DOMContentLoaded', add); })();
})();
;
/* ==== installments-ds487.js?v=42 ==== */
/* "وحدات سكنية بالتقسيط": نظام حجز تديره الإدارة (دخول الإدارة فقط للإضافة). staging فقط. */
(function () {
  'use strict';
  var URL_ = 'https://ddjdejmzuucdbsprigbz.supabase.co', KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE', PHONE = '201112303616';
  var TITLE = ' وحدات سكنية بالتقسيط';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(n) { return (n == null || n === '' || isNaN(n)) ? '-' : Number(n).toLocaleString('en-US'); }
  function num(v) { v = String(v == null ? '' : v).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[,\s]/g, ''); return v === '' || isNaN(v) ? null : Number(v); }
  var C = 'background:#13233b;border:1px solid #c9a24a55;border-radius:16px;padding:14px;margin:10px 0';
  var B = 'background:linear-gradient(90deg,#c9a24a,#e6c36a);color:#0b1626;font-weight:900;border:0;border-radius:12px;padding:10px 16px;cursor:pointer;font-size:14px;text-decoration:none;display:inline-block';
  var B2 = 'background:#1d3354;color:#e6c36a;font-weight:800;border:1px solid #c9a24a66;border-radius:12px;padding:9px 14px;cursor:pointer;font-size:13px;text-decoration:none;display:inline-block';
  var IN = 'width:100%;box-sizing:border-box;background:#0b1626;color:#fff;border:1px solid #c9a24a66;border-radius:10px;padding:10px;font-size:14px;margin:4px 0 8px';
  var ZS = [], lastVK = null, lastNav = false, PV = /[?&]instpreview=1/.test(location.search), PVW = 0;
  if (PV) setTimeout(function () { try { window.instOpen(); } catch (e) {} }, 2500);
  function zref(s) { ZS.push(s); return ZS.length - 1; }
  window.instZ = function (i) { var s = ZS[i]; if (!s) return; var z = document.createElement('div'); z.id = 'instZoom'; try { history.pushState({ inst: 1, d: dep() + 1, g: gid, p: pid, f: 'z' }, '', location.href); } catch (e) { } z.style.cssText = 'position:fixed;inset:0;z-index:9990;background:#000e;display:flex;align-items:center;justify-content:center'; z.onclick = function () { try { history.back(); } catch (e) { z.remove(); } }; z.innerHTML = '<div style="position:absolute;top:12px;left:12px;background:#0b1626;color:#e6c36a;border:1px solid #c9a24a;border-radius:10px;padding:6px 12px;font-weight:900"> رجوع</div><img src="' + esc(s) + '" style="max-width:100%;max-height:100%;background:#fff">'; document.body.appendChild(z); };
  (function css() { var st = document.createElement('style'); st.textContent = '@keyframes instUp{from{opacity:0;transform:translateY(38px) scale(.96)}to{opacity:1;transform:none}}@keyframes instPop{from{opacity:0;transform:scale(.4)}60%{transform:scale(1.12)}to{opacity:1;transform:none}}@keyframes instSlide{from{opacity:0;transform:translateX(-40px)}to{opacity:1;transform:none}}@keyframes instGlow{0%,100%{box-shadow:0 0 0 0 #c9a24a00}50%{box-shadow:0 0 14px 2px #c9a24a66}}.ia{opacity:0;animation:instUp .95s cubic-bezier(.2,.8,.2,1) forwards;animation-delay:calc(var(--i,0)*110ms)}.iap{opacity:0;animation:instPop .7s ease-out forwards;animation-delay:calc(var(--i,0)*35ms + 250ms)}.ias{opacity:0;animation:instSlide .9s ease-out forwards;animation-delay:calc(var(--i,0)*90ms)}.iar{opacity:0;transform:translateY(30px);transition:opacity .95s ease,transform .95s cubic-bezier(.22,.8,.2,1)}.iar.in{opacity:1;transform:none}.iag{animation:instGlow 2.6s ease-in-out infinite}@keyframes instEnter{0%{opacity:0;transform:scale(.45) translateY(30px) rotate(-8deg)}60%{opacity:1;transform:scale(1.07) rotate(2deg)}100%{opacity:1;transform:none}}@keyframes instRing{0%{box-shadow:0 0 0 0 #e6c36a99}100%{box-shadow:0 0 0 26px #e6c36a00}}.ien{animation:instEnter 1.1s cubic-bezier(.2,.8,.25,1) both,instRing 1.6s ease-out .9s 1}@media (prefers-reduced-motion:reduce){.ien{animation:none}.ia,.iap,.ias{animation:none;opacity:1}.iar{opacity:1;transform:none;transition:none}.iag{animation:none}}'; document.head.appendChild(st); })();
  function reveal() {
    var m = root(), els = [].slice.call(m.querySelectorAll('.iar'));
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var k = 0, io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { var e = x.target; e.style.transitionDelay = (Math.min(k++, 5) * 110) + 'ms'; e.classList.add('in'); io.unobserve(e); setTimeout(function () { e.style.transitionDelay = ''; }, 1600); } }); setTimeout(function () { k = 0; }, 700); }, { root: m, threshold: 0, rootMargin: '0px 0px -3% 0px' });
    requestAnimationFrame(function () { requestAnimationFrame(function () { els.forEach(function (e) { io.observe(e); }); }); });
    setTimeout(function () { els.forEach(function (e) { if (!e.classList.contains('in')) { var r = e.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) e.classList.add('in'); } }); }, 2500);
  }
  function AI(i, c) { return ' class="' + (c || 'ia') + '" style="--i:' + Math.min(i, 14) + ';'; }
  var N = [], admin = false, tok = null, gid = null, pid = null, uid = null, E = null;
  function root() { var m = document.getElementById('instModal'); if (!m) { m = document.createElement('div'); m.id = 'instModal'; m.style.cssText = 'position:fixed;inset:0;z-index:9986;background:#0b1626;overflow:auto;direction:rtl;color:#fff;display:none'; document.body.appendChild(m); } return m; }
  function shell(h, o) { o = o || {}; var m = root(); var top = m.scrollTop; m.style.display = 'block'; document.body.style.overflow = 'hidden'; var vk = [gid, pid, uid, E ? 'e' : '', RQ ? 'r' : ''].join('/'), nav = vk !== lastVK; lastVK = vk; lastNav = nav; m.innerHTML = '<div' + (nav ? ' class="ia" style="--i:0;max-width:1000px;margin:0 auto;padding:14px 14px 60px"' : ' style="max-width:1000px;margin:0 auto;padding:14px 14px 60px"') + '><div style="display:flex;justify-content:' + (o.notitle ? 'flex-end' : 'space-between') + ';align-items:center;gap:8px">' + (o.notitle ? '' : '<div style="font-weight:900;font-size:19px;color:#e6c36a">' + TITLE + '</div>') + '<button onclick="instClose()" style="' + B2 + '">إغلاق </button></div>' + (o.wide ? h : '<div style="max-width:620px;margin:0 auto">' + h + '</div>') + '</div>'; m.scrollTop = top; reveal(); }
  function rpc(fn, body, t) { return fetch(URL_ + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + (t || KEY), 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }); }
  function base() { return location.pathname + location.search; }
  function modalOpen() { var m = document.getElementById('instModal'); return !!m && m.style.display !== 'none' && m.style.display !== ''; }
  function dep() { return history.state && history.state.inst ? (history.state.d || 1) : 0; }
  function push(f) { try { history.pushState({ inst: 1, d: dep() + 1, g: gid, p: pid, u: uid, f: f || null }, '', base() + '#inst/' + (gid || 0) + '/' + (pid || 0) + (f ? '/' + f : '')); } catch (e) { } }
  function hideModal() { var m = root(); m.style.display = 'none'; document.body.style.overflow = ''; gid = pid = uid = E = RQ = null; var z = document.getElementById('instZoom'); if (z) z.remove(); try { if (/#inst/.test(location.hash)) history.replaceState(history.state, '', base()); } catch (e) { } }
  var closing = false;
  window.instClose = function () { if (!modalOpen()) return; var d = dep(); hideModal(); if (d) { closing = true; try { history.go(-d); } catch (e) { closing = false; } } };
  window.instOpen = function () { gid = pid = uid = E = RQ = null; load(); push(); };
  window.__instBack = function () {
    if (closing) { closing = false; return true; }
    var z = document.getElementById('instZoom'); if (z) { z.remove(); return true; }
    var st = history.state, open = modalOpen();
    if (st && st.inst) {
      gid = st.g || null; pid = st.p || null; uid = st.u == null ? null : st.u; RQ = null;
      if (!open) { load(); return true; }
      if (st.f === 'e' && E) { draw(); return true; }
      if (st.f === 'q') { renderReqs(); return true; }
      E = null; draw(); root().scrollTop = 0; return true;
    }
    if (open) { hideModal(); return true; }
    return false;
  };
  function load() {
    shell('<div style="' + C + '">...</div>');
    Promise.resolve(window.cloudGetToken ? window.cloudGetToken() : null).catch(function () { return null; }).then(function (t) {
      tok = t; admin = !!t && (typeof isAdminMode !== 'undefined' && isAdminMode === true);
      if (PV) {
        admin = false;
        if (!t) { PVW = 1; shell('<div style="' + C + ';text-align:center;margin-top:30px"><div style="font-weight:900;margin-bottom:8px">معاينة الإدارة (شكل الزبون)</div><div style="font-size:13px;color:#cbd5e1;margin-bottom:12px">اكتب كلمة سر الإدارة لعرض المشروع المخفي كما يراه الزبون. المشروع يفضل مخفي عن الجمهور.</div><button onclick="instPvLogin()" style="' + B + '">دخول المعاينة</button></div>'); return 'stop'; }
        return rpc('admin_inst_list', {}, tok).then(function (r) { return (r || []).filter(function (x) { return !x.sample; }).map(function (x) { x.active = true; return x; }); });
      }
      return rpc(admin ? 'admin_inst_list' : 'inst_public', {}, admin ? tok : null);
    }).then(function (r) { if (r === 'stop') return 'stop'; N = r || []; if (PV && !pid) { var q19 = byId(19); if (q19) { gid = q19.parent; pid = 19; } } return loadReqs(); }).then(function (z) { if (z === 'stop') return; return z; }).then(function () { if (!PVW) draw(); PVW = 0; }).catch(function () { shell('<div style="' + C + '">تعذر التحميل، جرّب تاني</div>'); });
  }
  window.instPvLogin = function () { try { window.showCloudLogin(); var f = setInterval(function () { var ok = false; try { ok = cloudHasSession(); } catch (e) {} if (ok) { clearInterval(f); load(); } }, 700); setTimeout(function () { clearInterval(f); }, 120000); } catch (e) { alert('تعذر فتح تسجيل الدخول'); } };
  function kids(p, k) { return N.filter(function (x) { return x.parent === p && (!k || x.kind === k); }); }
  function byId(i) { return N.filter(function (x) { return x.id === i; })[0]; }
  function draw() { if (E) return drawForm(); if (pid && uid != null) return drawUnit(); if (pid) return drawProject(); drawBrowse(); }
  function sampleBadge(n) { return n && n.sample ? '<span style="background:#7f1d1d;color:#fff;border-radius:8px;padding:2px 8px;font-size:11px;font-weight:900;margin-inline-start:6px">نموذج تجريبي - أرقام وهمية</span>' : ''; }
  function refresh() { return rpc(admin ? 'admin_inst_list' : 'inst_public', {}, admin ? tok : null).then(function (r) { N = r || []; }); }
  function save(id, parent, kind, name, data, active, sort) { return rpc('admin_inst_save', { p_id: id, p_parent: parent, p_kind: kind, p_name: name, p_data: data, p_active: active, p_sort: sort }, tok); }

  /* ---------- الرئيسية: الأقسام الفرعية ---------- */
  var S1 = 'padding:5px 9px;font-size:12px';
  function bdg(t, c) { return '<span style="background:' + c + ';color:#fff;border-radius:8px;padding:2px 7px;font-size:10px;font-weight:900;margin-inline-end:4px;display:inline-block;margin-top:3px">' + t + '</span>'; }
  function projCard(p, i) {
    var d = p.data || {}, im = (d.facade || [])[0] || '', from = minPrice(d.units) || d.price_from, c = cnt(d.units), nu = (d.units || []).length, g = byId(p.parent), bd = '';
    if (d.frozen) bd += bdg(' مجمّد', '#0284c7'); if (p.active === false) bd += bdg('مخفي', '#d97706'); if (p.sample) bd += bdg('نموذج تجريبي - أرقام وهمية', '#7f1d1d');
    return '<div class="iar" style="display:flex;flex-direction:column;align-items:center;' + (p.active === false ? 'opacity:.7;' : '') + '">' +
      '<div style="width:116px;height:116px;border-radius:50%;border:3px solid #c9a24a;box-shadow:0 6px 18px #0008;overflow:hidden;background:linear-gradient(135deg,#0b1626,#1d3354);display:flex;align-items:center;justify-content:center;font-size:44px;position:relative;z-index:1;margin-bottom:-26px">' + (im ? '<img src="' + esc(im) + '" style="width:100%;height:100%;object-fit:cover">' : '') + (d.frozen ? '<div style="position:absolute;inset:0;background:#0c4a6e77;display:flex;align-items:center;justify-content:center;font-size:30px"></div>' : '') + '</div>' +
      '<div style="width:100%;background:#13233b;border:1px solid #c9a24a55;border-radius:16px;overflow:hidden">' +
      '<button onclick="instProj(' + p.id + ')" style="background:none;border:0;padding:32px 10px 10px;color:#fff;width:100%;text-align:center;cursor:pointer;font-family:inherit"><div style="font-weight:900;font-size:14px;line-height:1.5">' + esc(p.name) + '</div><div style="font-size:11px;color:#cbd5e1;margin-top:3px">' + (g ? esc(g.name) + ' • ' : '') + (nu ? nu + ' وحدة (متاح ' + c.available + ')' : 'قريباً') + '</div>' + (from ? '<div style="color:#e6c36a;font-weight:900;font-size:13px;margin-top:4px">يبدأ من ' + money(from) + ' ج.م</div>' : '') + (bd ? '<div>' + bd + '</div>' : '') + '<div style="margin-top:6px;color:#4ade80;font-size:11px;font-weight:800">اضغط للدخول ◀</div></button>' +
      (admin ? '<div style="display:flex;gap:4px;padding:0 8px 8px;flex-wrap:wrap;justify-content:center"><button onclick="instCardAct(' + p.id + ',\'edit\')" style="' + B2 + ';' + S1 + '"> تعديل</button><button onclick="instCardAct(' + p.id + ',\'freeze\')" style="' + B2 + ';' + S1 + '">' + (d.frozen ? ' فك التجميد' : ' تجميد') + '</button><button onclick="instCardAct(' + p.id + ',\'hide\')" style="' + B2 + ';' + S1 + '">' + (p.active === false ? ' إظهار' : ' إخفاء') + '</button><button onclick="instCardAct(' + p.id + ',\'del\')" style="' + B2 + ';' + S1 + ';color:#fca5a5"> حذف</button></div>' : '') + '</div></div>';
  }
  window.instCardAct = function (id, a) {
    var p = byId(id); if (!p) return;
    if (a === 'edit') return instProjEdit(id);
    if (a === 'freeze') { var d = JSON.parse(JSON.stringify(p.data || {})); d.frozen = !d.frozen; return upd(p, d, null); }
    if (a === 'hide') return save(p.id, null, 'project', p.name, null, p.active === false, null).then(refresh).then(draw).catch(function () { alert('تعذر التنفيذ'); });
    if (a === 'del') { if (!confirm('حذف المشروع "' + p.name + '" بكل وحداته نهائياً؟')) return; rpc('admin_inst_delete', { p_id: p.id }, tok).then(refresh).then(draw).catch(function () { alert('تعذر الحذف'); }); }
  };
  function drawBrowse() {
    var gs = kids(null, 'group'), ps = gid ? kids(gid, 'project') : N.filter(function (x) { return x.kind === 'project';
    }), g = gid ? byId(gid) : null, h = '';
    if (!admin) gs = gs.filter(function (x) { return kids(x.id, 'project').length > 0 || kids(x.id, 'group').some(function (g) { return kids(g.id, 'project').length > 0; }); });
    h += '<div style="display:flex;flex-direction:column;align-items:center;margin:6px 0 14px"><div class="iap" style="--i:0;width:96px;height:96px;border-radius:50%;background:radial-gradient(circle at 30% 28%,#f3d98a,#a8801f);box-shadow:0 0 0 4px #0b1626,0 0 0 7px #c9a24a,0 10px 30px #c9a24a55;display:flex;align-items:center;justify-content:center;font-size:50px"></div><div style="font-weight:900;font-size:21px;color:#e6c36a;margin-top:14px;text-align:center">وحدات سكنية بالتقسيط</div><div style="color:#cbd5e1;font-size:12px;margin-top:4px;text-align:center">اختار المشروع وشوف الوحدات والأقساط. الحجز بيتم عن طريق الإدارة.</div></div>';
    h += '<div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;margin-bottom:6px"><button onclick="instGo(0)" style="' + (gid ? B2 : B) + ';flex:none">الكل</button>' + gs.map(function (x) { return '<button onclick="instGo(' + x.id + ')" style="' + (x.id === gid ? B : B2) + ';flex:none;' + (x.active === false ? 'opacity:.55' : '') + '"> ' + esc(x.name) + '</button>'; }).join('') + '</div>';
    if (admin) {
      var nw = REQS.filter(function (r) { return r.status === 'new'; }).length;
      h += '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px"><button onclick="instReqs()" style="' + (nw ? B : B2) + '"> طلبات الحجز' + (nw ? ' (' + nw + ' جديد)' : '') + '</button><button onclick="instProjEdit(0)" style="' + B + '">+ مشروع / عمارة / فيلا</button><button onclick="instGrpEdit(0)" style="' + B2 + '">+ منطقة</button>' + (g ? '<button onclick="instMove(' + g.id + ',-1)" style="' + B2 + '">↑</button><button onclick="instMove(' + g.id + ',1)" style="' + B2 + '">↓</button><button onclick="instGrpEdit(' + g.id + ')" style="' + B2 + '"> المنطقة: ' + esc(g.name) + '</button>' : '') + '</div>';
    }
    h += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:10px">' + (ps.map(projCard).join('') || '<div style="' + C + ';grid-column:1/-1;text-align:center">قريباً، مفيش مشاريع هنا لسه</div>') + '</div>';
    shell(h, { wide: true, notitle: true });
  }
  window.instGo = function (g) { gid = g || null; pid = null; uid = null; push(); draw(); root().scrollTop = 0; };
  window.instBack = function () { try { history.back(); } catch (e) { if (pid) pid = null; else gid = null; draw(); } };
  window.instGrpEdit = function (id) {
    var g = id ? byId(id) : null, a = g ? prompt('اسم القسم (سيب فاضي واضغط موافق للإلغاء):', g.name) : prompt('اسم المنطقة / القسم الجديد:', '');
    if (a == null) return; a = a.trim(); if (a.length < 2) return;
    var act = g ? g.active : true;
    if (g) { var s = prompt('الإجراء: اكتب 1 للحفظ بالاسم، 2 لإخفاء/إظهار القسم، 3 للحذف نهائي (مع مشاريعه)', '1'); if (s === '2') act = g.active === false; else if (s === '3') { if (!confirm('حذف "' + g.name + '" وكل مشاريعه؟')) return; return rpc('admin_inst_delete', { p_id: g.id }, tok).then(refresh).then(draw).catch(function () { alert('تعذر الحذف'); }); } else if (s !== '1') return; }
    save(g ? g.id : null, null, 'group', a, g ? null : {}, act, g ? g.sort : (N.reduce(function (m, x) { return Math.max(m, x.sort || 0); }, 0) + 1)).then(refresh).then(draw).catch(function () { alert('تعذر الحفظ'); });
  };
  window.instMove = function (id, d) {
    var gs = kids(null, 'group'), i = gs.map(function (x) { return x.id; }).indexOf(id), j = i + d; if (j < 0 || j >= gs.length) return;
    var a = gs[i], b = gs[j], sa = a.sort, sb = b.sort; if (sa === sb) { sa = j; sb = i; }
    Promise.all([save(a.id, null, 'group', a.name, null, null, sb), save(b.id, null, 'group', b.name, null, null, sa)]).then(refresh).then(draw).catch(function () { alert('تعذر الترتيب'); });
  };

  /* ---------- حسابات الوحدة ---------- */
  var ST = { available: ['متاح', '#16a34a'], reserved: ['تم الحجز', '#d97706'], sold: ['تم البيع', '#dc2626'], unavailable: ['غير متاح', '#64748b'], frozen: ['مجمّد', '#38bdf8'] };
  var DST = ['على الطوب', 'متشطب', 'نص تشطيب'];
  function stOf(u) { return ST[u.status] ? u.status : 'available'; }
  function tag(u) { var s = ST[stOf(u)]; return '<span style="background:' + s[1] + ';color:#fff;border-radius:8px;padding:2px 9px;font-size:12px;font-weight:900">' + s[0] + '</span>'; }
  function floorLbl(f) { return f === '0' || f === 0 ? 'الدور الأرضي' : (f == null || f === '' ? '' : 'الدور ' + f); }
  function calc(u) {
    var area = u.area || 0, ppm = u.ppm || (u.price && area ? u.price / area : 0), base = Math.round(area * ppm), ga = 0, gp = 0, g = 0;
    if (String(u.floor) === '0' && u.garden_area) { ga = u.garden_area; gp = u.garden_ppm || Math.round(ppm / 4); g = Math.round(ga * gp); }
    var ra = u.roof_area || 0, rp = ra ? (u.roof_ppm || 0) : 0, rf = Math.round(ra * rp);
    var total = base + g + rf, pct = u.down_pct, da = u.down_amt;
    if (pct != null && pct !== '' && total) da = Math.round(total * pct / 100); else if (da && total) pct = Math.round(da / total * 1000) / 10;
    return { ppm: ppm, area: area, base: base, ga: ga, gp: gp, g: g, ra: ra, rp: rp, rf: rf, total: total, pct: pct, da: da || 0, rest: total - (da || 0) };
  }
  var PER = { 'شهري': 12, 'ربع سنوي': 4, 'نصف سنوي': 2, 'سنوي': 1 };
  function yrLbl(y) { return y === 2 ? 'سنتين' : y + ' سنوات'; }
  function planCalc(u, pl, fq) {
    var u2 = {}; for (var k in u) u2[k] = u[k];
    if (pl.ppm) u2.ppm = pl.ppm; if (pl.gp) u2.garden_ppm = pl.gp; if (pl.rp) u2.roof_ppm = pl.rp;
    var c = calc(u2), per = PER[fq] || 12, n = pl.y * per; c.y = pl.y; c.n = n; c.v = n ? Math.round(c.rest / n) : 0; c.last = c.rest - c.v * (n - 1); return c;
  }
  function planTable(c, fq) {
    var T = 'border-bottom:1px solid #1e3a5f;padding:4px', rows = [['الوحدة', c.area, c.ppm, c.base]];
    if (c.g) rows.push(['الحديقة', c.ga, c.gp, c.g]); if (c.rf) rows.push(['الروف', c.ra, c.rp, c.rf]);
    var h = '<table style="width:100%;border-collapse:collapse;font-size:12px"><tr style="color:#94a3b8"><td style="' + T + '">البند</td><td style="' + T + '">المساحة م²</td><td style="' + T + '">سعر المتر</td><td style="' + T + '">المبلغ</td></tr>' + rows.map(function (r) { return '<tr><td style="' + T + '">' + r[0] + '</td><td style="' + T + '">' + r[1] + '</td><td style="' + T + '">' + money(Math.round(r[2])) + '</td><td style="' + T + ';font-weight:800">' + money(r[3]) + '</td></tr>'; }).join('') + '</table>';
    h += '<div style="line-height:1.9;margin-top:4px">الإجمالي = <b>' + money(c.total) + '</b>' + (c.da ? '<br>المقدم' + (c.pct ? ' (' + c.pct + '%)' : '') + ' = <b>' + money(c.da) + '</b><br>المتبقي للتقسيط = ' + money(c.total) + ' − ' + money(c.da) + ' = <b>' + money(c.rest) + '</b>' : '') + '<br>عدد الأقساط = ' + yrLbl(c.y) + ' × ' + (PER[fq] || 12) + ' = <b>' + c.n + ' قسط ' + esc(fq) + '</b>' + '<br>قيمة القسط = ' + money(c.rest) + ' ÷ ' + c.n + ' = <b style="color:#e6c36a">' + money(c.v) + ' ج.م</b></div>';
    var cells = ''; for (var k = 1; k <= c.n; k++) cells += '<div style="background:#0b1626;border:1px solid #1e3a5f;border-radius:8px;padding:3px 6px;display:flex;justify-content:space-between"><span style="color:#94a3b8">القسط ' + k + '</span><b>' + money(k === c.n ? c.last : c.v) + '</b></div>';
    h += '<div style="margin-top:6px;font-weight:800;color:#e6c36a">جدول الأقساط</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-top:4px;font-size:12px">' + cells + '</div>' + (c.last !== c.v ? '<div style="font-size:11px;color:#94a3b8;margin-top:3px">القسط الأخير ' + money(c.last) + ' بسبب تقريب الكسور.</div>' : '');
    return h;
  }
  function minPrice(us) { var m = null; (us || []).forEach(function (u) { var t = calc(u).total; if (t && stOf(u) === 'available' && (m == null || t < m)) m = t; }); return m; }
  function cnt(us) { var c = { available: 0, reserved: 0, sold: 0, unavailable: 0, frozen: 0 }; (us || []).forEach(function (u) { c[stOf(u)]++; }); return c; }

  window.instProj = function (id) { pid = id; uid = null; push(); draw(); root().scrollTop = 0; };

  /* ---------- صفحة المشروع ---------- */
  function table(rows) { rows = (rows || []).filter(function (r) { return r && (r[0] || r[1]); }); if (!rows.length) return ''; return '<table style="width:100%;border-collapse:collapse;font-size:13px">' + rows.map(function (r, i) { return '<tr style="background:' + (i % 2 ? '#0f1d33' : '#162a47') + '"><td style="padding:8px 10px;color:#cbd5e1;width:42%">' + esc(r[0]) + '</td><td style="padding:8px 10px;font-weight:800">' + esc(r[1]) + '</td></tr>'; }).join('') + '</table>'; }
  function video(v) {
    var u = String(v.u || '').trim(); if (!u) return '<div style="color:#94a3b8;font-size:12px">(الفيديو هيتضاف هنا)</div>'; var m;
    if ((m = /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/.exec(u))) return '<iframe src="https://www.youtube.com/embed/' + m[1] + '" allowfullscreen style="width:100%;aspect-ratio:16/9;border:0;border-radius:12px"></iframe>';
    if ((m = /tiktok\.com\/(?:@[\w.\-]+\/video|embed\/v2)\/(\d{8,25})/.exec(u))) return '<div style="display:flex;justify-content:center"><iframe src="https://www.tiktok.com/embed/v2/' + m[1] + '" allowfullscreen style="width:100%;max-width:340px;height:600px;border:0;border-radius:12px"></iframe></div><div style="text-align:center;margin-top:6px"><a href="' + esc(u) + '" target="_blank" rel="noopener" style="' + B2 + '">فتح على تيك توك</a></div>';
    if (/^https?:\/\//i.test(u)) return '<a href="' + esc(u) + '" target="_blank" rel="noopener" style="' + B2 + '">▶ افتح الفيديو' + (/tiktok\.com/i.test(u) ? ' على تيك توك' : '') + '</a>';
    return '';
  }
  function layoutOf(p, u) { var L = (p.data || {}).layouts || []; if (u.layout_url) return { img: u.layout_url, t: '' }; var l = L.filter(function (x) { return x.k === u.layout; })[0]; return l && l.img ? l : null; }
  function unitHtml(p, u, i) {
    var d = p.data || {}, c = calc(u), fq = d.freq || 'شهري', st = stOf(u), dd = u.delivery_date || d.delivery_date, ds = u.delivery_status || d.delivery_status;
    var h = '<div id="iuc' + i + '" class="iar" style="' + C + ';' + (st === 'available' ? '' : 'border-color:' + ST[st][1] + ';') + (u.hidden ? 'opacity:.6;border-style:dashed;' : '') + '">' + (admin ? '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px"><button onclick="instUnitEdit(' + i + ')" style="' + B2 + '"> تعديل</button><button onclick="instUnitHide(' + i + ')" style="' + B2 + '">' + (u.hidden ? ' إظهار' : ' إخفاء') + '</button><button onclick="instUnitDel(' + i + ')" style="' + B2 + ';color:#fca5a5"> حذف</button>' + (u.hidden ? '<span style="color:#fbbf24;font-size:12px;align-self:center">مخفية عن الزبائن</span>' : '') + '</div>' : '') + '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div style="font-weight:900;font-size:16px">وحدة رقم ' + esc(u.no || (i + 1)) + '</div>' + tag(u) + '</div>';
    h += '<div style="color:#e6c36a;font-weight:900;font-size:17px;margin:6px 0">' + money(c.total) + ' ج.م <span style="font-size:11px;color:#cbd5e1;font-weight:400">' + (c.g && c.rf ? 'الإجمالي (شامل الحديقة والروف)' : (c.g ? 'الإجمالي (شامل الحديقة)' : (c.rf ? 'الإجمالي (شامل الروف)' : 'الإجمالي'))) + '</span></div>';
    var ly = layoutOf(p, u); if (ly) h += '<div style="margin:6px 0"><div style="font-size:12px;color:#cbd5e1;margin-bottom:4px"> تقسيمة الوحدة' + (ly.t ? ' (' + esc(ly.t) + ')' : '') + ' <span style="color:#94a3b8">- اضغط للتكبير</span></div><img src="' + esc(ly.img) + '" onclick="instZ(' + zref(ly.img) + ')" style="width:100%;max-height:220px;object-fit:contain;background:#fff;border-radius:10px;cursor:pointer"></div>';
    h += table([['الدور', floorLbl(u.floor)], ['المساحة', c.area ? c.area + ' م²' + (String(u.floor) === '0' && c.ga ? ' + حديقة ' + c.ga + ' م²' : '') + (c.ra ? ' + روف ' + c.ra + ' م²' : '') : ''], ['موعد الاستلام', dd], ['حالة التشطيب', ds], ['المميزات', u.features], ['ملاحظات', u.notes]]);
    h += '<div style="margin-top:8px;background:#0b1626;border-radius:12px;padding:8px 10px;font-size:13px;line-height:1.9"><div style="font-weight:900;color:#e6c36a"> الحساب</div>' +
      '<div>' + c.area + ' م² × ' + money(Math.round(c.ppm)) + ' (سعر المتر) = <b>' + money(c.base) + '</b></div>' +
      (c.g ? '<div>حديقة ' + c.ga + ' م² × ' + money(c.gp) + ' (سعر متر الحديقة) = <b>' + money(c.g) + '</b></div>' : '') + (c.rf ? '<div>روف ' + c.ra + ' م² × ' + money(c.rp) + ' (سعر متر الروف) = <b>' + money(c.rf) + '</b></div>' : '') + ((c.g || c.rf) ? '<div>الإجمالي = ' + money(c.base) + (c.g ? ' + ' + money(c.g) : '') + (c.rf ? ' + ' + money(c.rf) : '') + ' = <b>' + money(c.total) + '</b></div>' : '') +
      (c.da ? '<div>المقدم' + (c.pct ? ' (' + c.pct + '%)' : '') + ' = <b>' + money(c.da) + '</b></div><div>المتبقي للتقسيط = ' + money(c.total) + ' − ' + money(c.da) + ' = <b>' + money(c.rest) + '</b></div>' : '') + '</div>';
    if ((u.plans || []).length) h += '<div style="margin-top:8px;font-weight:900;font-size:13px;color:#e6c36a">خطط التقسيط (القسط ' + esc(fq) + ')</div>' + u.plans.map(function (x) { var pc = planCalc(u, x, fq); return '<details open style="background:#0b1626;border:1px solid #c9a24a66;border-radius:12px;padding:8px 10px;margin-top:6px"><summary style="cursor:pointer;font-weight:900;font-size:13px">' + yrLbl(x.y) + ' ← ' + pc.n + ' قسط ' + esc(fq) + ' × ' + money(pc.v) + ' ج.م</summary><div style="font-size:12px;margin-top:6px">' + planTable(pc, fq) + '</div></details>'; }).join('');
    h += (st === 'available' && !d.frozen) ? '<button onclick="instReserve(' + p.id + ',' + i + ')" style="' + B + ';width:100%;margin-top:10px"> احجز الآن</button>' : '<div style="margin-top:10px;text-align:center;font-weight:900;color:' + (d.frozen && st === 'available' ? ST.frozen[1] : ST[st][1]) + '">' + (d.frozen && st === 'available' ? 'المشروع مجمّد مؤقتاً' : ST[st][0]) + ' - الحجز غير متاح حالياً</div>';
    return h + '</div>';
  }
  function drawProject() {
    var p = byId(pid), g = p && byId(p.parent); if (!p) { pid = null; return draw(); }
    var d = p.data || {}, us = d.units || [], h = '<div style="display:flex;gap:8px;align-items:center;margin:14px 0"><button onclick="instBack()" style="' + B2 + '">◀ ' + esc(g ? g.name : 'رجوع') + '</button>' + (admin ? '<button onclick="instProjEdit(' + p.id + ')" style="' + B2 + '"> تعديل</button><button onclick="instCardAct(' + p.id + ',\'freeze\')" style="' + B2 + '">' + (d.frozen ? ' فك التجميد' : ' تجميد') + '</button><button onclick="instProjToggle()" style="' + B2 + '">' + (p.active === false ? ' إظهار للزبائن' : ' إخفاء عن الزبائن') + '</button><button onclick="instProjDel2()" style="' + B2 + ';color:#fca5a5"> حذف</button>' : '') + '</div>' + (admin && p.active === false ? '<div style="background:#78350f55;border:1px solid #d97706;border-radius:12px;padding:6px 10px;font-size:12px;margin-bottom:6px">المشروع ده مخفي، الزبائن مش شايفينه. انت بس اللي شايفه.</div>' : '');
    var fim = (d.facade || [])[0] || '';
    h += '<div class="iar" style="display:flex;flex-direction:column;align-items:center;margin-top:8px"><div class="' + (lastNav ? 'ien' : '') + '" style="width:150px;height:150px;border-radius:50%;border:3px solid #c9a24a;box-shadow:0 8px 22px #0009;overflow:hidden;background:linear-gradient(135deg,#0b1626,#1d3354);display:flex;align-items:center;justify-content:center;font-size:56px;margin-bottom:-30px;position:relative;z-index:1">' + (fim ? '<img onclick="instZ(' + zref(fim) + ')" src="' + esc(fim) + '" style="width:100%;height:100%;object-fit:cover">' : '') + '</div><div style="width:100%;background:#13233b;border:1px solid #c9a24a55;border-radius:16px;padding:38px 12px 12px;text-align:center"><div style="font-weight:900;font-size:18px;line-height:1.5">' + esc(p.name) + '</div><div style="font-size:12px;color:#cbd5e1;margin-top:3px">' + (g ? esc(g.name) : '') + '</div><div style="margin:4px 0">' + sampleBadge(p) + '</div></div></div>';
    if (p.sample) h += '<div style="background:#7f1d1d33;border:1px solid #ef4444;border-radius:12px;padding:8px 10px;font-size:12px;margin:8px 0">ده نموذج للمراجعة بس. كل الأسعار والمساحات والأرقام وهمية.</div>';
    function gal(t, arr, ic) { return (arr || []).length ? '<div class="ias" style="--i:' + (gi++) + ';margin:10px 0"><div style="font-weight:900;margin-bottom:4px">' + ic + ' ' + t + '</div><div style="display:flex;gap:8px;overflow-x:auto">' + arr.map(function (s) { return '<img onclick="instZ(' + zref(s) + ')" src="' + esc(s) + '" style="height:190px;border-radius:12px;flex:none;cursor:pointer;background:#fff">'; }).join('') + '</div></div>' : ''; }
    var gi = 1; h += gal('الماكيت', d.maquette, '') + gal('صور المشروع', d.photos, '');
    if (d.summary) h += '<div style="color:#e2e8f0;font-size:14px;margin:8px 0;line-height:1.7">' + esc(d.summary) + '</div>';
    var from = minPrice(us) || d.price_from; if (from) h += '<div class="ias" style="--i:3;' + C + ';display:flex;justify-content:space-between"><span>أقل إجمالي متاح يبدأ من</span><b style="color:#e6c36a;font-size:17px">' + money(from) + ' ج.م</b></div>';
    var rows = [['موعد الاستلام', d.delivery_date], ['حالة التشطيب', d.delivery_status]].concat(d.rows || []);
    if (table(rows)) h += '<div class="iar" style="' + C + '"><div style="font-weight:900;margin-bottom:6px"> تفاصيل المشروع</div>' + table(rows) + '</div>';
    if (table(d.plot) || d.plan) h += '<div class="iar" style="' + C + '"><div style="font-weight:900;margin-bottom:6px"> تفاصيل القطعة والمخطط</div>' + table(d.plot) + (d.plan ? '<img onclick="instZ(' + zref(d.plan) + ')" src="' + esc(d.plan) + '" style="width:100%;border-radius:12px;margin-top:8px;cursor:pointer">' : '') + '</div>';
    (d.videos || []).forEach(function (v) { if (v.u || admin || p.sample) h += '<div class="iar" style="' + C + '"><div style="font-weight:900;margin-bottom:6px"> ' + esc(v.t || 'فيديو القطعة') + '</div>' + video(v) + '</div>'; });
    var c = cnt(us), fq = d.freq || 'شهري';
    if (d.frozen) h += '<div style="background:#0c4a6e55;border:1px solid #38bdf8;border-radius:12px;padding:8px 10px;font-size:13px;margin:8px 0"> المشروع مجمّد مؤقتاً، الحجز متوقف لحد ما الإدارة تفعّله.</div>';
    h = '<div style="max-width:620px;margin:0 auto">' + h + '</div>';
    h += '<div style="font-weight:900;font-size:17px;margin:18px 0 4px;text-align:center"> وحدات المبنى (' + us.length + ')</div><div style="font-size:12px;color:#cbd5e1;margin-bottom:8px;text-align:center"><span style="color:#4ade80">● متاح ' + c.available + '</span> &nbsp; <span style="color:#fbbf24">● تم الحجز ' + c.reserved + '</span> &nbsp; <span style="color:#f87171">● تم البيع ' + c.sold + '</span>' + (c.unavailable + c.frozen ? ' &nbsp; <span style="color:#94a3b8">● غير متاح/مجمّد ' + (c.unavailable + c.frozen) + '</span>' : '') + '</div>';
    var last = null, cards = '';
    us.forEach(function (u, i) {
      if (String(u.floor) !== last) { last = String(u.floor); cards += '<div class="iar" style="grid-column:1/-1;margin:10px 0 0;font-weight:900;color:#e6c36a;border-bottom:1px solid #c9a24a55;padding-bottom:4px">' + esc(floorLbl(u.floor) || 'وحدات') + (String(u.floor) === '0' ? ' (حديقة / دوبلكس)' : '') + '</div>'; }
      cards += unitCard(p, u, i, fq);
    });
    h += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px">' + (cards || '<div style="' + C + ';grid-column:1/-1">هتتضاف قريباً</div>') + '</div>';
    h += '<div style="font-size:11px;color:#94a3b8;margin-top:12px;text-align:center">الأسعار والأقساط استرشادية وتخضع لتأكيد الإدارة وقت الحجز.</div>';
    shell(h, { wide: true });
  }
  function unitCard(p, u, i, fq) {
    var c = calc(u), st = stOf(u), s = ST[st], mv = null, d = p.data || {};
    (u.plans || []).forEach(function (x) { var v = planCalc(u, x, fq).v; if (v && (mv == null || v < mv)) mv = v; });
    var off = st !== 'available';
    return '<div class="ia" style="--i:' + Math.min(i % 12, 12) + ';background:#13233b;border:1px solid ' + s[1] + (off ? '' : '88') + ';border-radius:16px;overflow:hidden;display:flex;flex-direction:column;' + (u.hidden ? 'opacity:.6;border-style:dashed;' : '') + '">' +
      '<button onclick="instUnit(' + i + ')" style="background:none;border:0;padding:10px;color:#fff;width:100%;text-align:right;cursor:pointer;font-family:inherit;flex:1"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><b style="font-size:15px">وحدة ' + esc(u.no || (i + 1)) + '</b>' + tag(u) + '</div>' +
      '<div style="font-size:12px;color:#cbd5e1;margin-top:6px">' + esc(floorLbl(u.floor)) + ' • ' + (c.area || '؟') + ' م²' + (c.ga ? ' + حديقة ' + c.ga : '') + (c.ra ? ' + روف ' + c.ra : '') + '</div>' +
      '<div style="color:' + (off ? '#94a3b8' : '#e6c36a') + ';font-weight:900;font-size:15px;margin-top:6px">' + money(c.total) + ' ج.م</div>' +
      (mv ? '<div style="font-size:11px;color:#cbd5e1;margin-top:2px">قسط من ' + money(mv) + ' ج.م (' + esc(fq) + ')</div>' : '') +
      '<div style="margin-top:8px;font-size:12px;font-weight:900;color:' + (off ? s[1] : '#4ade80') + '">' + (off ? s[0] : (d.frozen ? ' الحجز متوقف' : 'اضغط للتفاصيل والحجز ◀')) + '</div></button>' +
      (admin ? '<div style="display:flex;gap:4px;padding:0 8px 8px;flex-wrap:wrap"><select onchange="instUnitStatus(' + i + ',this.value)" style="' + IN + ';margin:0;padding:5px;font-size:12px;flex:1;min-width:90px">' + Object.keys(ST).map(function (k) { return '<option value="' + k + '"' + (k === st ? ' selected' : '') + '>' + ST[k][0] + '</option>'; }).join('') + '</select><button onclick="instUnitEdit(' + i + ')" style="' + B2 + ';' + S1 + '"></button><button onclick="instUnitHide(' + i + ')" style="' + B2 + ';' + S1 + '">' + (u.hidden ? '' : '') + '</button></div>' : '') + '</div>';
  }
  window.instUnit = function (i) { uid = i; push('u'); draw(); root().scrollTop = 0; };
  window.instUnitStatus = function (i, v) { var p = byId(pid); if (!p || !ST[v]) return; var d = JSON.parse(JSON.stringify(p.data)); d.units[i].status = v; upd(p, d, null); };
  function drawUnit() {
    var p = byId(pid), d = p && p.data || {}, u = (d.units || [])[uid]; if (!p || !u) { uid = null; return draw(); }
    var st = stOf(u), h = '<div style="display:flex;gap:8px;align-items:center;margin:14px 0"><button onclick="instBack()" style="' + B2 + '">◀ ' + esc(p.name) + '</button></div>';
    if (d.frozen) h += '<div style="background:#0c4a6e55;border:1px solid #38bdf8;border-radius:12px;padding:8px 10px;font-size:13px;margin-bottom:8px"> المشروع مجمّد مؤقتاً، الحجز متوقف.</div>';
    if (admin) h += '<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px">حالة الوحدة (بتظهر للزبائن فوراً)</div><div style="display:flex;gap:6px;flex-wrap:wrap">' + Object.keys(ST).map(function (k) { return '<button onclick="instUnitStatus(' + uid + ',\'' + k + '\')" style="' + (k === st ? B : B2) + '">' + ST[k][0] + '</button>'; }).join('') + '</div></div>';
    h += unitHtml(p, u, uid);
    h += '<div style="font-size:11px;color:#94a3b8;margin-top:10px">الأسعار والأقساط استرشادية وتخضع لتأكيد الإدارة وقت الحجز.</div>';
    shell(h);
  }
  function upd(p, d, act) { return save(p.id, null, 'project', p.name, d, act, null).then(refresh).then(draw).catch(function () { alert('تعذر الحفظ (تأكد إنك داخل أدمن)'); }); }
  window.instProjToggle = function () { var p = byId(pid); if (!p) return; save(p.id, null, 'project', p.name, null, p.active === false, null).then(refresh).then(draw).catch(function () { alert('تعذر التنفيذ'); }); };
  window.instProjDel2 = function () { var p = byId(pid); if (!p || !confirm('حذف المشروع "' + p.name + '" بكل وحداته نهائياً؟')) return; rpc('admin_inst_delete', { p_id: p.id }, tok).then(function () { return refresh(); }).then(function () { try { history.back(); } catch (e) { pid = null; draw(); } }).catch(function () { alert('تعذر الحذف'); }); };
  window.instUnitHide = function (i) { var p = byId(pid), d = JSON.parse(JSON.stringify(p.data)); d.units[i].hidden = !d.units[i].hidden; upd(p, d, null); };
  window.instUnitDel = function (i) { var p = byId(pid), d = JSON.parse(JSON.stringify(p.data)), u = d.units[i]; if (!confirm('حذف الوحدة رقم ' + (u.no || (i + 1)) + ' نهائياً؟')) return; d.units.splice(i, 1); uid = null; upd(p, d, null); };
  window.instUnitEdit = function (i) { instProjEdit(pid); E.data.units.forEach(function (u) { u._open = false; }); if (E.data.units[i]) E.data.units[i]._open = true; draw(); var e = document.getElementById('iu' + i + 'no'); if (e) e.scrollIntoView(); };
  window.instUnitGo = function (i) { var e = document.getElementById('iuc' + i); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  window.instZoom = function (id, i) { var p = byId(id), s = i < 0 ? (p.data || {}).plan : ((p.data || {}).photos || [])[i]; if (!s) return; var z = document.createElement('div'); z.style.cssText = 'position:fixed;inset:0;z-index:9990;background:#000e;display:flex;align-items:center;justify-content:center'; z.onclick = function () { z.remove(); }; z.innerHTML = '<img src="' + esc(s) + '" style="max-width:100%;max-height:100%">'; document.body.appendChild(z); };

  /* ---------- طلب الحجز ---------- */
  var RQ = null;
  window.instReserve = function (id, i) {
    var p = byId(id), u = (p.data.units || [])[i] || {}; RQ = { pid: id, i: i };
    var c = calc(u); push('r');
    shell('<div style="' + C + '"><div style="font-weight:900;font-size:16px"> طلب حجز وحدة رقم ' + esc(u.no || (i + 1)) + '</div><div style="font-size:13px;color:#cbd5e1;margin:6px 0">' + esc(p.name) + ' • ' + floorLbl(u.floor) + ' • ' + c.area + ' م² • ' + money(c.total) + ' ج.م</div>' +
      '<label style="font-size:12px;color:#cbd5e1">الاسم *</label><input id="rqName" style="' + IN + '"><label style="font-size:12px;color:#cbd5e1">رقم التليفون *</label><input id="rqPhone" inputmode="tel" style="' + IN + ';direction:ltr;text-align:right"><label style="font-size:12px;color:#cbd5e1">ملاحظة (اختياري، مثلاً خطة التقسيط اللي تناسبك)</label><textarea id="rqNote" rows="2" style="' + IN + '"></textarea><div id="rqErr" style="color:#fca5a5;font-size:13px"></div>' +
      '<div style="display:flex;gap:8px;margin-top:8px"><button onclick="instReqSend()" style="' + B + ';flex:1">إرسال الطلب</button><button onclick="instReqBack()" style="' + B2 + '">رجوع</button></div><div style="font-size:11px;color:#94a3b8;margin-top:8px">الطلب بيوصل للإدارة وهنتواصل معاك. الحجز مش مؤكد غير بعد رد الإدارة.</div></div>');
  };
  window.instReqBack = function () { try { history.back(); } catch (e) { RQ = null; draw(); } };
  window.instReqSend = function () {
    var n = ev('rqName').trim(), ph = ev('rqPhone').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[^\d+]/g, ''), er = document.getElementById('rqErr');
    if (n.length < 2) { er.textContent = 'اكتب اسمك'; return; } if (ph.replace(/\D/g, '').length < 10) { er.textContent = 'اكتب رقم تليفون صحيح'; return; }
    var p = byId(RQ.pid), g = byId(p.parent), u = p.data.units[RQ.i], c = calc(u);
    rpc('inst_request', { p_project: p.id, p_unit_no: String(u.no || (RQ.i + 1)), p_name: n, p_phone: ph, p_note: ev('rqNote') || null }).then(function (r) {
      var t = 'طلب حجز وحدة بالتقسيط\nالمنطقة: ' + (g ? g.name : '') + '\nالمشروع: ' + p.name + '\nالوحدة رقم: ' + (u.no || '') + ' (' + c.area + ' م²)\nالاسم: ' + n + '\nالتليفون: ' + ph;
      shell('<div style="' + C + ';text-align:center;margin-top:20px"><div style="font-size:34px"></div><div style="font-weight:900;font-size:17px;margin:8px 0">طلبك وصل للإدارة</div><div style="font-size:13px;color:#cbd5e1">هنتواصل معاك على ' + esc(ph) + ' قريباً.</div><div style="margin-top:12px"><a href="https://wa.me/' + PHONE + '?text=' + encodeURIComponent(t) + '" target="_blank" rel="noopener" style="' + B2 + '">تواصل معانا على واتساب كمان</a></div><div style="margin-top:12px"><button onclick="instReqBack()" style="' + B + '">رجوع للمشروع</button></div></div>');
    }).catch(function () { er.textContent = 'تعذر الإرسال، جرّب تاني أو كلمنا واتساب'; });
  };

  /* ---------- طلبات الحجز (للإدارة) ---------- */
  var REQS = [];
  function loadReqs() { return admin ? rpc('admin_inst_requests', {}, tok).then(function (r) { REQS = r || []; }).catch(function () { REQS = []; }) : Promise.resolve(); }
  function renderReqs() { loadReqs().then(function () { var h = '<div style="display:flex;gap:8px;align-items:center;margin:14px 0"><button onclick="instBack()" style="' + B2 + '">◀ رجوع</button><div style="font-weight:900;font-size:16px"> طلبات الحجز</div></div>';
    h += REQS.map(function (r) { var d = new Date(r.created_at), stl = { new: ['جديد', '#dc2626'], seen: ['اتشاف', '#d97706'], done: ['تم الرد', '#16a34a'] }[r.status] || ['', '#555'];
      return '<div style="' + C + '"><div style="display:flex;justify-content:space-between"><b>' + esc(r.client_name) + '</b><span style="background:' + stl[1] + ';border-radius:8px;padding:2px 8px;font-size:12px;font-weight:900">' + stl[0] + '</span></div><div style="font-size:13px;margin:4px 0">' + esc(r.group_name) + ' • ' + esc(r.project_name) + ' • وحدة ' + esc(r.unit_no) + '</div>' + (r.note ? '<div style="font-size:12px;color:#cbd5e1">' + esc(r.note) + '</div>' : '') + '<div style="font-size:12px;color:#94a3b8">' + d.toLocaleString('ar-EG') + '</div><div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap"><a href="tel:' + esc(r.client_phone) + '" style="' + B2 + '"> ' + esc(r.client_phone) + '</a><button onclick="instReqSet(' + r.id + ',\'seen\')" style="' + B2 + '">اتشاف</button><button onclick="instReqSet(' + r.id + ',\'done\')" style="' + B2 + '">تم الرد</button></div></div>'; }).join('') || '<div style="' + C + '">مفيش طلبات</div>'; shell(h); }); }
  window.instReqs = function () { push('q'); renderReqs(); };
  window.instReqSet = function (id, st) { rpc('admin_inst_request_set', { p_id: id, p_status: st }, tok).then(function () { return renderReqs(); }); };

  /* ---------- نموذج الإدارة ---------- */
  function ev(i) { var e = document.getElementById(i); return e ? e.value : ''; }
  function chk(i) { var e = document.getElementById(i); return !!(e && e.checked); }
  function collect() {
    if (!E) return; var d = E.data; if (!document.getElementById('ipName')) return;
    E.name = ev('ipName'); E.parent = Number(ev('ipGrp')) || E.parent; d.type = ev('ipType'); d.freq = ev('ipFreq'); d.delivery_date = ev('ipDD'); d.delivery_status = ev('ipDS'); d.summary = ev('ipSum'); d.frozen = ev('ipFrz') === '1'; E.active = ev('ipAct') !== '0';
    d.rows = d.rows.map(function (r, i) { return [ev('ipR' + i + 'a'), ev('ipR' + i + 'b')]; });
    d.plot = d.plot.map(function (r, i) { return [ev('ipP' + i + 'a'), ev('ipP' + i + 'b')]; });
    d.videos = d.videos.map(function (v, i) { return { t: ev('ipV' + i + 't'), u: ev('ipV' + i + 'u') }; });
    d.layouts = (d.layouts || []).map(function (l, i) { return { k: l.k, t: ev('ipL' + i + 't'), area: num(ev('ipL' + i + 'a')), img: l.img }; });
    d.units = d.units.map(function (u, i) {
      if (!document.getElementById('iu' + i + 'no')) return u;
      var o = { no: ev('iu' + i + 'no'), floor: ev('iu' + i + 'fl'), status: ev('iu' + i + 'st') || 'available', area: num(ev('iu' + i + 'ar')), ppm: num(ev('iu' + i + 'pm')), garden_area: num(ev('iu' + i + 'ga')), garden_ppm: num(ev('iu' + i + 'gp')), features: ev('iu' + i + 'ft'), notes: ev('iu' + i + 'nt'), delivery_date: ev('iu' + i + 'dd'), delivery_status: ev('iu' + i + 'ds'), layout: ev('iu' + i + 'ly'), hidden: ev('iu' + i + 'hd') === '1', layout_url: ev('iu' + i + 'lu').trim(), plans: [], _open: u._open, roof_area: document.getElementById('iu' + i + 'ra') ? num(ev('iu' + i + 'ra')) : u.roof_area, roof_ppm: document.getElementById('iu' + i + 'rp') ? num(ev('iu' + i + 'rp')) : u.roof_ppm };
      var np = num(ev('iu' + i + 'dp')), na = num(ev('iu' + i + 'da'));
      if (na !== (u.down_amt == null ? null : u.down_amt) && np === (u.down_pct == null ? null : u.down_pct)) { o.down_amt = na; o.down_pct = null; } else { o.down_pct = np; o.down_amt = na; }
      var fqc = d.freq || 'شهري'; [2, 3, 4].forEach(function (y) { if (chk('iu' + i + 'c' + y)) { var pl = { y: y, ppm: num(ev('iu' + i + 'p' + y)), gp: num(ev('iu' + i + 'g' + y)), rp: num(ev('iu' + i + 'r' + y)) }; var pn = { down_pct: num(ev('iu' + i + 'dp')), down_amt: num(ev('iu' + i + 'da')) }; var uu = {}; for (var kk in o) uu[kk] = o[kk]; uu.down_pct = o.down_pct; uu.down_amt = o.down_amt; pl.v = planCalc(uu, pl, fqc).v; o.plans.push(pl); } });
      return o;
    });
  }
  window.instProjEdit = function (id) {
    var p = id ? byId(id) : null;
    E = p ? JSON.parse(JSON.stringify(p)) : { id: null, parent: gid, kind: 'project', name: '', active: true, data: { type: 'عمارة', freq: 'شهري', rows: [['', '']], plot: [['', '']], videos: [{ t: 'فيديو القطعة', u: '' }], photos: [], plan: '', units: [] } };
    var d = E.data; d.rows = d.rows || [['', '']]; d.plot = d.plot || [['', '']]; d.videos = d.videos || []; d.photos = d.photos || []; d.units = d.units || []; d.layouts = d.layouts || []; d.facade = d.facade || []; d.maquette = d.maquette || []; push('e'); draw(); root().scrollTop = 0;
  };
  function f(label, id, val, ph, type, ex) { return '<label style="font-size:12px;color:#cbd5e1">' + label + '</label><input id="' + id + '" value="' + esc(val == null ? '' : val) + '" placeholder="' + esc(ph || '') + '" inputmode="' + (type || 'text') + '" ' + (ex || '') + ' style="' + IN + '">'; }
  function sel(label, id, opts, cur, ex) { return '<label style="font-size:12px;color:#cbd5e1">' + label + '</label><select id="' + id + '" ' + (ex || '') + ' style="' + IN + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(cur) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; }
  var FL = [['', '— اختار الدور —'], ['0', 'الدور الأرضي (حديقة / دوبلكس)']].concat([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (n) { return [String(n), 'الدور ' + n]; }));
  function unitForm(u, i) {
    var c = calc(u), gr = String(u.floor) === '0', pl = {}; (u.plans || []).forEach(function (x) { pl[x.y] = x.v; });
    var sm = (u.layout || u.layout_url ? '' : ' ') + (u.no || ('#' + (i + 1))) + ' • ' + (floorLbl(u.floor) || 'بدون دور') + ' • ' + (u.area || '؟') + ' م² • ' + ST[stOf(u)][0];
    var h = '<details ' + (u._open ? 'open' : '') + ' style="' + C + ';padding:10px"><summary style="cursor:pointer;font-weight:900">وحدة ' + esc(sm) + '</summary>';
    h += '<div style="display:flex;gap:6px"><div style="flex:1">' + f('رقم الوحدة *', 'iu' + i + 'no', u.no) + '</div><div style="flex:1">' + sel('الحالة', 'iu' + i + 'st', Object.keys(ST).map(function (k) { return [k, ST[k][0]]; }), stOf(u)) + '</div></div>';
    h += sel('الدور *', 'iu' + i + 'fl', FL, u.floor == null ? '' : u.floor, 'onchange="instFloor(' + i + ')"');
    h += '<div style="display:flex;gap:6px"><div style="flex:1">' + f('مساحة الوحدة م² *', 'iu' + i + 'ar', u.area, '', 'decimal', 'oninput="instPrev(' + i + ')"') + '</div><div style="flex:1">' + f('سعر المتر *', 'iu' + i + 'pm', u.ppm || (c.ppm ? Math.round(c.ppm) : ''), '', 'numeric', 'oninput="instPrev(' + i + ')"') + '</div></div>';
    if (gr) h += '<div style="background:#0b1626;border-radius:10px;padding:8px;margin-bottom:6px"><div style="font-weight:800;font-size:13px"> الحديقة (دور أرضي)</div><div style="display:flex;gap:6px"><div style="flex:1">' + f('مساحة الحديقة م² *', 'iu' + i + 'ga', u.garden_area, '', 'decimal', 'oninput="instPrev(' + i + ')"') + '</div><div style="flex:1">' + f('سعر متر الحديقة', 'iu' + i + 'gp', u.garden_ppm, 'الافتراضي ربع سعر المتر = ' + money(Math.round((c.ppm || 0) / 4)), 'numeric', 'oninput="instPrev(' + i + ')"') + '</div></div><div style="font-size:11px;color:#94a3b8">سيب سعر الحديقة فاضي = ربع سعر متر الوحدة. تقدر تغيره لكل عميل.</div></div>';
    if (!gr && u.floor != null && u.floor !== '') h += '<div style="background:#0b1626;border-radius:10px;padding:8px;margin-bottom:6px"><div style="font-weight:800;font-size:13px"> الروف (اختياري، للدور الأخير)</div><div style="display:flex;gap:6px"><div style="flex:1">' + f('مساحة الروف م²', 'iu' + i + 'ra', u.roof_area, '', 'decimal', 'oninput="instPrev(' + i + ')"') + '</div><div style="flex:1">' + f('سعر متر الروف', 'iu' + i + 'rp', u.roof_ppm, '', 'numeric', 'oninput="instPrev(' + i + ')"') + '</div></div><div style="font-size:11px;color:#94a3b8">سيب المساحة فاضية لو الوحدة مفيهاش روف.</div></div>';
    h += '<div style="display:flex;gap:6px"><div style="flex:1">' + f('المقدم %', 'iu' + i + 'dp', u.down_pct, '', 'decimal', 'oninput="instPrev(' + i + ')"') + '</div><div style="flex:1">' + f('أو المقدم بالمبلغ', 'iu' + i + 'da', u.down_amt, '', 'numeric', 'oninput="instPrev(' + i + ')"') + '</div></div>';
    h += '<div id="iu' + i + 'pv" style="background:#0b1626;border-radius:10px;padding:8px;font-size:12px;line-height:1.8;margin-bottom:8px">' + prevHtml(c, gr) + '</div>';
    var rfq = (E && E.data && E.data.freq) || 'شهري', hasRoof = !gr && u.floor != null && u.floor !== '';
    h += '<div style="font-weight:800;font-size:13px;margin-top:4px">خطط التقسيط (اختار المدة، ولكل مدة سعر متر خاص لو عايز)</div><div style="font-size:11px;color:#94a3b8;margin-bottom:4px">سيب سعر المتر فاضي لخطة = نفس سعر المتر فوق. الإجمالي والمقدم والمتبقي والأقساط بتتحسب لكل خطة لوحدها.</div>';
    h += [2, 3, 4].map(function (y) { var x = (u.plans || []).filter(function (q) { return q.y === y; })[0]; var on = !!x; x = x || {};
      return '<div style="border:1px solid #c9a24a33;border-radius:12px;padding:8px;margin:6px 0"><label style="display:flex;gap:6px;align-items:center;font-weight:900"><input type="checkbox" id="iu' + i + 'c' + y + '"' + (on ? ' checked' : '') + ' onchange="instPrev(' + i + ')"> ' + yrLbl(y) + '</label><div style="display:flex;gap:6px"><div style="flex:1">' + f('سعر المتر لهذه الخطة', 'iu' + i + 'p' + y, x.ppm, 'نفس السعر: ' + money(Math.round(c.ppm || 0)), 'numeric', 'oninput="instPrev(' + i + ')"') + '</div>' + (gr ? '<div style="flex:1">' + f('سعر متر الحديقة', 'iu' + i + 'g' + y, x.gp, c.gp ? 'نفس السعر: ' + money(c.gp) : '', 'numeric', 'oninput="instPrev(' + i + ')"') + '</div>' : '') + (hasRoof ? '<div style="flex:1">' + f('سعر متر الروف', 'iu' + i + 'r' + y, x.rp, c.rp ? 'نفس السعر: ' + money(c.rp) : '', 'numeric', 'oninput="instPrev(' + i + ')"') + '</div>' : '') + '</div><div id="iu' + i + 't' + y + '" style="background:#0b1626;border-radius:10px;padding:8px;font-size:12px">' + (on ? planTable(planCalc(u, x, rfq), rfq) : '') + '</div></div>'; }).join('');
    h += sel('الظهور للزبائن', 'iu' + i + 'hd', [['0', 'ظاهرة'], ['1', 'مخفية']], u.hidden ? '1' : '0');
    h += sel(' تقسيمة الوحدة (من التقسيمات المضافة فوق)', 'iu' + i + 'ly', [['', '— من غير —']].concat((E.data.layouts || []).map(function (l) { return [l.k, (l.t || l.k) + (l.area ? ' - ' + l.area + ' م²' : '')]; })), u.layout || '') + f('أو لينك صورة تقسيمة لهذه الوحدة فقط', 'iu' + i + 'lu', u.layout_url, 'https://...', 'url', 'dir="ltr"');
    h += f('المميزات', 'iu' + i + 'ft', u.features) + f('ملاحظات (صيانة / دفعات إضافية / أي حاجة)', 'iu' + i + 'nt', u.notes);
    h += '<div style="display:flex;gap:6px"><div style="flex:1">' + f('موعد استلام مختلف (اختياري)', 'iu' + i + 'dd', u.delivery_date) + '</div><div style="flex:1">' + sel('تشطيب مختلف', 'iu' + i + 'ds', [['', 'زي المشروع']].concat(DST.map(function (x) { return [x, x]; })), u.delivery_status || '') + '</div></div>';
    h += '<div style="display:flex;gap:6px"><button onclick="instDup(' + i + ')" style="' + B2 + '">⧉ تكرار</button><button onclick="instDel(\'units\',' + i + ')" style="' + B2 + ';color:#fca5a5">حذف الوحدة</button></div></details>';
    return h;
  }
  function prevHtml(c, gr) {
    if (!c.total) return 'اكتب المساحة وسعر المتر عشان الحساب يظهر';
    var T = 'border-bottom:1px solid #1e3a5f;padding:3px 4px', rows = [['الوحدة', c.area, money(Math.round(c.ppm)), money(c.base)]];
    if (c.g) rows.push(['الحديقة', c.ga, money(c.gp), money(c.g)]);
    if (c.rf) rows.push(['الروف', c.ra, money(c.rp), money(c.rf)]);
    return '<table style="width:100%;border-collapse:collapse;font-size:12px"><tr style="color:#94a3b8"><td style="' + T + '">البند</td><td style="' + T + '">المساحة م²</td><td style="' + T + '">سعر المتر</td><td style="' + T + '">المبلغ</td></tr>' + rows.map(function (r) { return '<tr><td style="' + T + '">' + r[0] + '</td><td style="' + T + '">' + r[1] + '</td><td style="' + T + '">' + r[2] + '</td><td style="' + T + ';font-weight:800">' + r[3] + '</td></tr>'; }).join('') + '</table><b>الإجمالي ' + money(c.total) + '</b>' + (c.da ? '<br>المقدم ' + money(c.da) + (c.pct ? ' (' + c.pct + '%)' : '') + ' • المتبقي للتقسيط ' + money(c.rest) : ''); }
  function formUnit(i) { return { floor: ev('iu' + i + 'fl'), area: num(ev('iu' + i + 'ar')), ppm: num(ev('iu' + i + 'pm')), garden_area: num(ev('iu' + i + 'ga')), garden_ppm: num(ev('iu' + i + 'gp')), roof_area: num(ev('iu' + i + 'ra')), roof_ppm: num(ev('iu' + i + 'rp')), down_pct: num(ev('iu' + i + 'dp')), down_amt: num(ev('iu' + i + 'da')) }; }
  window.instPrev = function (i) {
    var u = formUnit(i), e = document.getElementById('iu' + i + 'pv'); if (e) e.innerHTML = prevHtml(calc(u));
    var fq = ev('ipFreq') || (E && E.data && E.data.freq) || 'شهري';
    [2, 3, 4].forEach(function (y) { var t = document.getElementById('iu' + i + 't' + y); if (!t) return; if (!chk('iu' + i + 'c' + y)) { t.innerHTML = ''; return; } var c = planCalc(u, { y: y, ppm: num(ev('iu' + i + 'p' + y)), gp: num(ev('iu' + i + 'g' + y)), rp: num(ev('iu' + i + 'r' + y)) }, fq); t.innerHTML = c.total ? planTable(c, fq) : 'اكتب المساحة وسعر المتر'; });
  };
  window.instFloor = function (i) { collect(); E.data.units[i]._open = true; draw(); };
  window.instDup = function (i) { collect(); var u = JSON.parse(JSON.stringify(E.data.units[i])); var n = parseInt(u.no, 10); u.no = isNaN(n) ? '' : String(n + 1); u._open = true; E.data.units[i]._open = false; E.data.units.splice(i + 1, 0, u); draw(); };
  function drawForm() {
    var d = E.data, gs = kids(null, 'group'), h = '<div style="display:flex;gap:8px;align-items:center;margin:14px 0"><div style="font-weight:900;font-size:16px;flex:1">' + (E.id ? 'تعديل مشروع' : 'إضافة مشروع') + '</div></div><div style="' + C + '">';
    h += f('اسم المشروع / العمارة *', 'ipName', E.name, 'مثال: عمارة ...');
    h += '<label style="font-size:12px;color:#cbd5e1">القسم (المنطقة)</label><select id="ipGrp" style="' + IN + '">' + gs.map(function (g) { return '<option value="' + g.id + '"' + (g.id === E.parent ? ' selected' : '') + '>' + esc(g.name) + '</option>'; }).join('') + '</select>';
    h += sel('النوع', 'ipType', ['عمارة', 'فيلا', 'مجموعة فيلات'].map(function (x) { return [x, x]; }), d.type) + sel('نظام القسط', 'ipFreq', ['شهري', 'ربع سنوي', 'نصف سنوي', 'سنوي'].map(function (x) { return [x, x]; }), d.freq, 'onchange="E.data.freq=this.value;Array.prototype.forEach.call(document.querySelectorAll(\'[id^=iu][id$=pv]\'),function(e){instPrev(e.id.slice(2,-2))})"');
    h += f('موعد الاستلام *', 'ipDD', d.delivery_date, 'مثال: ديسمبر 2028') + sel('حالة التشطيب *', 'ipDS', [['', '— اختار —']].concat(DST.map(function (x) { return [x, x]; })), d.delivery_status || '');
    h += '<label style="font-size:12px;color:#cbd5e1">نبذة</label><textarea id="ipSum" rows="3" style="' + IN + '">' + esc(d.summary || '') + '</textarea>';
    h += sel('الحالة', 'ipAct', [['1', 'ظاهر للجمهور'], ['0', 'مخفي']], E.active === false ? '0' : '1') + sel('التجميد (الحجز يقف والمشروع يفضل ظاهر)', 'ipFrz', [['0', 'شغال'], ['1', 'مجمّد']], d.frozen ? '1' : '0') + '</div>';
    h += '<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px"> جدول تفاصيل المشروع</div>' + d.rows.map(function (r, i) { return '<div style="display:flex;gap:6px"><input id="ipR' + i + 'a" value="' + esc(r[0]) + '" placeholder="البند" style="' + IN + '"><input id="ipR' + i + 'b" value="' + esc(r[1]) + '" placeholder="القيمة" style="' + IN + '"><button onclick="instDel(\'rows\',' + i + ')" style="' + B2 + ';height:42px;margin-top:4px"></button></div>'; }).join('') + '<button onclick="instAdd(\'rows\')" style="' + B2 + '">+ بند</button></div>';
    h += '<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px"> تفاصيل القطعة</div>' + d.plot.map(function (r, i) { return '<div style="display:flex;gap:6px"><input id="ipP' + i + 'a" value="' + esc(r[0]) + '" placeholder="البند" style="' + IN + '"><input id="ipP' + i + 'b" value="' + esc(r[1]) + '" placeholder="القيمة" style="' + IN + '"><button onclick="instDel(\'plot\',' + i + ')" style="' + B2 + ';height:42px;margin-top:4px"></button></div>'; }).join('') + '<button onclick="instAdd(\'plot\')" style="' + B2 + '">+ بند</button>' +
      '<div style="margin-top:10px;font-weight:800;font-size:13px">صورة المخطط / النموذج</div>' + (d.plan ? '<img src="' + esc(d.plan) + '" style="width:100%;border-radius:10px;margin:6px 0"><button onclick="instPlanDel()" style="' + B2 + '">حذف الصورة</button>' : '<input type="file" accept="image/*" onchange="instPic(this,\'plan\')" style="color:#cbd5e1;margin:6px 0">') + '</div>';
    h += imgSec(' واجهة المبنى', 'facade', d.facade) + imgSec(' الماكيت', 'maquette', d.maquette) + imgSec(' صور المشروع', 'photos', d.photos);
    h += '<div style="' + C + '"><div style="font-weight:900;margin-bottom:4px"> تقسيمات الشقق (صورة لكل مساحة، وبعدين تربطها بالوحدات)</div><div style="font-size:11px;color:#94a3b8;margin-bottom:6px">الصورة بتتخزن مرة واحدة وتتربط بأكتر من وحدة، عشان التخزين يفضل خفيف. تقدر ترفع صورة (بتتصغّر لوحدها) أو تحط لينك صورة.</div>' + (d.layouts || []).map(function (l, i) { return '<div style="border:1px solid #c9a24a33;border-radius:12px;padding:8px;margin-bottom:8px"><div style="display:flex;gap:6px"><input id="ipL' + i + 't" value="' + esc(l.t) + '" placeholder="اسم التقسيمة مثلاً: 110 م² نموذج أ" style="' + IN + '"><input id="ipL' + i + 'a" value="' + esc(l.area == null ? '' : l.area) + '" placeholder="المساحة" inputmode="decimal" style="' + IN + ';max-width:90px"><button onclick="instLDel(' + i + ')" style="' + B2 + ';height:42px;margin-top:4px"></button></div>' + (l.img ? '<img src="' + esc(l.img) + '" style="width:100%;max-height:160px;object-fit:contain;background:#fff;border-radius:8px">' : '<input type="file" accept="image/*" onchange="instPic(this,\'L' + i + '\')" style="color:#cbd5e1"><div style="display:flex;gap:6px"><input id="ipL' + i + 'u" placeholder="أو لينك صورة https://..." dir="ltr" style="' + IN + '"><button onclick="instLLink(' + i + ')" style="' + B2 + ';height:42px;margin-top:4px">إضافة</button></div>') + '</div>'; }).join('') + '<button onclick="instLAdd()" style="' + B2 + '">+ تقسيمة</button></div>';
    h += '<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px"> فيديو لكل قطعة (لينك يوتيوب أو تيك توك فقط)</div>' + d.videos.map(function (v, i) { return '<div style="display:flex;gap:6px"><input id="ipV' + i + 't" value="' + esc(v.t) + '" placeholder="اسم الفيديو / رقم القطعة" style="' + IN + '"><input id="ipV' + i + 'u" value="' + esc(v.u) + '" placeholder="لينك يوتيوب أو تيك توك" style="' + IN + ';direction:ltr"><button onclick="instDel(\'videos\',' + i + ')" style="' + B2 + ';height:42px;margin-top:4px"></button></div>'; }).join('') + '<button onclick="instAdd(\'videos\')" style="' + B2 + '">+ فيديو</button></div>';
    h += '<div style="font-weight:900;font-size:16px;margin:14px 0 4px"> الوحدات (' + d.units.length + ')</div>';
    h += '<details style="' + C + ';padding:10px"><summary style="cursor:pointer;font-weight:900"> إنشاء وحدات بسرعة</summary><div style="font-size:12px;color:#cbd5e1;margin:6px 0">مثال: 6 أدوار × 4 شقق = 24 وحدة. تتضاف بأرقام متتالية وبعدين تعدّل مساحة كل وحدة.</div>' +
      '<div style="display:flex;gap:6px"><div style="flex:1">' + f('عدد الأدوار', 'gF', '6', '', 'numeric') + '</div><div style="flex:1">' + f('شقق في الدور', 'gP', '4', '', 'numeric') + '</div></div><div style="display:flex;gap:6px"><div style="flex:1">' + f('أول دور (0 = أرضي)', 'gS', '1', '', 'numeric') + '</div><div style="flex:1">' + f('أول رقم وحدة', 'gN', '1', '', 'numeric') + '</div></div><div style="display:flex;gap:6px"><div style="flex:1">' + f('مساحة افتراضية م²', 'gA', '', '', 'decimal') + '</div><div style="flex:1">' + f('سعر المتر', 'gM', '', '', 'numeric') + '</div></div><button onclick="instGen()" style="' + B + ';width:100%">إنشاء</button></details>';
    h += '<details style="' + C + ';padding:10px"><summary style="cursor:pointer;font-weight:900"> تطبيق على كل الوحدات</summary><div style="display:flex;gap:6px;margin-top:6px"><div style="flex:1">' + f('سعر المتر', 'bM', '', '', 'numeric') + '</div><div style="flex:1">' + f('المقدم %', 'bD', '', '', 'decimal') + '</div></div>' + sel('الحالة', 'bS', [['', '— من غير تغيير —']].concat(Object.keys(ST).map(function (k) { return [k, ST[k][0]]; })), '') +
      '<div style="font-size:11px;color:#94a3b8">التطبيق كمان بيربط التقسيمة بالوحدات اللي ليها نفس المساحة.</div><div style="font-weight:800;font-size:13px">حساب الأقساط تلقائياً = (الإجمالي − المقدم) ÷ عدد الشهور، بدون فوائد. عدّل بعدها لو فيه زيادة.</div><div style="display:flex;gap:10px;margin:6px 0">' + [2, 3, 4].map(function (y) { return '<label><input type="checkbox" id="bC' + y + '" checked> ' + y + ' سنين</label>'; }).join('') + '</div><button onclick="instBulk()" style="' + B + ';width:100%">طبّق</button></details>';
    h += d.units.map(unitForm).join('') + '<button onclick="instAdd(\'units\')" style="' + B2 + ';width:100%">+ إضافة وحدة</button>';
    h += '<div id="ipErr" style="color:#fca5a5;font-size:13px;margin-top:8px"></div><div style="display:flex;gap:8px;margin-top:12px"><button onclick="instSave()" style="' + B + ';flex:1">حفظ</button><button onclick="instCancel()" style="' + B2 + '">إلغاء</button>' + (E.id ? '<button onclick="instProjDel()" style="' + B2 + ';color:#fca5a5">حذف</button>' : '') + '</div>';
    shell(h);
  }
  function closeAll() { E.data.units.forEach(function (u) { u._open = false; }); }
  window.instAdd = function (k) { collect(); var d = E.data; if (k === 'rows' || k === 'plot') d[k].push(['', '']); else if (k === 'videos') d.videos.push({ t: '', u: '' }); else if (k === 'units') { closeAll(); var last = d.units[d.units.length - 1] || {}; d.units.push({ no: '', floor: last.floor == null ? '' : last.floor, status: 'available', ppm: last.ppm || null, plans: [], _open: true }); } draw(); };
  window.instDel = function (k, i) { collect(); E.data[k].splice(i, 1); draw(); };
  window.instGen = function () {
    collect(); var F = num(ev('gF')) || 0, P = num(ev('gP')) || 0, S = num(ev('gS')), N0 = num(ev('gN')) || 1, A = num(ev('gA')), M = num(ev('gM')); if (!F || !P || F * P > 120) { alert('اكتب عدد أدوار وشقق صحيح'); return; } closeAll();
    for (var fl = 0; fl < F; fl++) for (var k = 0; k < P; k++) E.data.units.push({ no: String(N0++), floor: String((S == null ? 1 : S) + fl), status: 'available', area: A, ppm: M, plans: [] });
    draw(); };
  window.instBulk = function () {
    collect(); var M = num(ev('bM')), D = num(ev('bD')), S = ev('bS'), ys = [2, 3, 4].filter(function (y) { return chk('bC' + y); });
    E.data.units.forEach(function (u) { if (M) u.ppm = M; if (D != null) { u.down_pct = D; u.down_amt = null; } if (S) u.status = S; if (!u.layout) { var ml = (E.data.layouts || []).filter(function (l) { return l.area && u.area && Math.abs(l.area - u.area) < 0.5; })[0]; if (ml) u.layout = ml.k; } var c = calc(u); if (c.total && ys.length) u.plans = ys.map(function (y) { return { y: y, v: planCalc(u, { y: y }, E.data.freq || 'شهري').v }; }); });
    draw(); };
  window.instPlanDel = function () { collect(); E.data.plan = ''; draw(); };
  function shrink(file) { return new Promise(function (ok) { var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () { var s = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.66)); }; im.onerror = function () { ok(null); }; im.src = r.result; }; r.readAsDataURL(file); }); }
  function imgSec(t, k, arr) { return '<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px">' + t + '</div><div style="display:flex;gap:6px;flex-wrap:wrap">' + (arr || []).map(function (x, i) { return '<div style="position:relative"><img src="' + esc(x) + '" style="width:80px;height:80px;object-fit:cover;border-radius:8px"><button onclick="instDel(\'' + k + '\',' + i + ')" style="position:absolute;top:2px;left:2px;background:#000a;color:#fff;border:0;border-radius:6px"></button></div>'; }).join('') + '</div><input type="file" accept="image/*" multiple onchange="instPic(this,\'' + k + '\')" style="color:#cbd5e1;margin-top:8px"><div style="display:flex;gap:6px"><input id="lk_' + k + '" placeholder="أو لينك صورة https://..." dir="ltr" style="' + IN + '"><button onclick="instLink(\'' + k + '\')" style="' + B2 + ';height:42px;margin-top:4px">إضافة</button></div></div>'; }
  function okUrl(u) { return /^https:\/\/[^\s]+$/i.test((u || '').trim()); }
  window.instLink = function (k) { collect(); var u = ev('lk_' + k).trim(); if (!okUrl(u)) { alert('اكتب لينك صورة يبدأ بـ https://'); return; } E.data[k].push(u); draw(); };
  window.instLAdd = function () { collect(); var L = E.data.layouts; L.push({ k: 'L' + Date.now().toString(36), t: '', area: null, img: '' }); draw(); };
  window.instLDel = function (i) { collect(); var k = E.data.layouts[i].k; E.data.layouts.splice(i, 1); E.data.units.forEach(function (u) { if (u.layout === k) u.layout = ''; }); draw(); };
  window.instLLink = function (i) { collect(); var u = ev('ipL' + i + 'u').trim(); if (!okUrl(u)) { alert('اكتب لينك صورة يبدأ بـ https://'); return; } E.data.layouts[i].img = u; draw(); };
  window.instPic = function (inp, k) { collect(); var fs = Array.prototype.slice.call(inp.files || []).slice(0, 8); Promise.all(fs.map(shrink)).then(function (a) { a = a.filter(Boolean); if (k === 'plan') E.data.plan = a[0] || ''; else if (/^L/.test(k)) E.data.layouts[Number(k.slice(1))].img = a[0] || ''; else E.data[k] = (E.data[k] || []).concat(a).slice(0, 12); draw(); }); };
  window.instCancel = function () { try { history.back(); } catch (e) { E = null; draw(); } };
  window.instSave = function () {
    collect(); var d = E.data, err = document.getElementById('ipErr');
    if ((E.name || '').trim().length < 2) { err.textContent = 'اكتب اسم المشروع'; return; }
    if (!d.delivery_date || !d.delivery_status) { err.textContent = 'موعد الاستلام وحالة التشطيب مطلوبين'; return; }
    d.rows = d.rows.filter(function (r) { return r[0] || r[1]; }); d.plot = d.plot.filter(function (r) { return r[0] || r[1]; }); d.videos = d.videos.filter(function (v) { return v.u || v.t; }); for (var vi = 0; vi < d.videos.length; vi++) { var vu = (d.videos[vi].u || '').trim(); if (vu && !/^https?:\/\/(www\.|m\.|vm\.|vt\.)?(youtube\.com|youtu\.be|tiktok\.com)\//i.test(vu)) { err.textContent = 'الفيديو لازم لينك يوتيوب أو تيك توك'; return; } d.videos[vi].u = vu; }
    d.units = d.units.filter(function (u) { return u.no || u.area || u.ppm; });
    for (var i = 0; i < d.units.length; i++) { var u = d.units[i], t = 'وحدة ' + (i + 1) + ': ';
      if (!u.no) { err.textContent = t + 'اكتب رقم الوحدة'; return; } if (u.floor == null || u.floor === '') { err.textContent = t + 'اختار الدور'; return; } if (!u.area || !u.ppm) { err.textContent = t + 'اكتب المساحة وسعر المتر'; return; }
      if (String(u.floor) === '0' && !u.garden_area) { err.textContent = t + 'الدور الأرضي: اكتب مساحة الحديقة'; return; }
      if (!u.roof_area || String(u.floor) === '0') { delete u.roof_area; delete u.roof_ppm; } else if (!u.roof_ppm) { err.textContent = t + 'اكتب سعر متر الروف'; return; }
      if (String(u.floor) !== '0') { delete u.garden_area; delete u.garden_ppm; } else if (!u.garden_ppm) u.garden_ppm = Math.round(u.ppm / 4);
      var c = calc(u); u.down_pct = c.pct == null ? null : c.pct; u.down_amt = c.da || null; u.total = c.total;
      u.plans = (u.plans || []).filter(function (x) { return x.y && x.v; }); delete u._open; delete u.price;
    }
    var bad = (d.facade || []).concat(d.maquette || [], d.photos || []).concat((d.layouts || []).map(function (l) { return l.img; }), d.units.map(function (u) { return u.layout_url; })).filter(function (x) { return x && !/^(data:image\/|https:\/\/)/i.test(x); }); if (bad.length) { err.textContent = 'في لينك صورة مش https'; return; }
    d.layouts = (d.layouts || []).filter(function (l) { return l.img; });
    var nol = d.units.filter(function (u) { return !(u.layout || u.layout_url); }).length; if (nol && !confirm(nol + ' وحدة من غير تقسيمة. تحفظ كده؟')) return;
    save(E.id, E.parent, 'project', E.name, d, E.active, E.id ? (byId(E.id) || {}).sort : (N.length + 1)).then(function (r) { var was = E.id; gid = E.parent; pid = was || (r && r.id) || null; return refresh().then(function () { E = null; if (was) { try { history.back(); } catch (e) { draw(); } } else { try { history.replaceState({ inst: 1, d: dep(), g: gid, p: pid, f: null }, '', base() + '#inst/' + (gid || 0) + '/' + (pid || 0)); } catch (e) { } draw(); } }); }).catch(function () { err.textContent = 'تعذر الحفظ (تأكد إنك داخل أدمن)'; });
  };
  window.instProjDel = function () { if (!confirm('حذف المشروع نهائياً؟')) return; var i = E.id; rpc('admin_inst_delete', { p_id: i }, tok).then(function () { E = null; return refresh(); }).then(function () { try { history.go(-2); } catch (e) { pid = null; draw(); } }).catch(function () { alert('تعذر الحذف'); }); };

  /* ---------- إشعار الأدمن بطلبات الحجز الجديدة (فحص دوري والصفحة مفتوحة) ---------- */
  function badge(n) { var b = document.getElementById('instBtn'); if (!b) return; var e = document.getElementById('instBadge'); if (!n) { if (e) e.remove(); return; } if (!e) { e = document.createElement('span'); e.id = 'instBadge'; e.style.cssText = 'background:#dc2626;color:#fff;border-radius:999px;padding:0 7px;font-size:11px;font-weight:900;margin-inline-start:6px'; b.appendChild(e); } e.textContent = n; }
  function watch() {
    if (typeof isAdminMode === 'undefined' || isAdminMode !== true) return;
    Promise.resolve(window.cloudGetToken ? window.cloudGetToken() : null).then(function (t) { return t ? rpc('admin_inst_requests', {}, t) : null; }).then(function (r) {
      if (!r) return; REQS = r; var nw = r.filter(function (x) { return x.status === 'new'; }); badge(nw.length);
      var seen = 0; try { seen = Number(localStorage.getItem('inst_req_notified') || 0); } catch (e) { }
      var fresh = nw.filter(function (x) { return x.id > seen; }), mx = r.reduce(function (m, x) { return Math.max(m, x.id); }, seen);
      try { localStorage.setItem('inst_req_notified', String(mx)); } catch (e) { }
      if (fresh.length) { var x = fresh[0]; try { showToast(' طلب حجز جديد: ' + x.group_name + ' - وحدة ' + x.unit_no + ' (' + x.client_name + ')' + (fresh.length > 1 ? ' +' + (fresh.length - 1) : '')); } catch (e) { } try { playListingChime(); } catch (e) { } if (document.getElementById('instModal') && root().style.display !== 'none' && !gid && !pid && !E) draw(); }
    }).catch(function () { });
  }
  setTimeout(watch, 6000); setInterval(watch, 45000);
  /* ---------- زر في القائمة الجانبية ---------- */
  (function btn() {
    function add() {
      if (document.getElementById('instBtn')) return true;
      var anchor = document.getElementById('wsBtn') || document.querySelector('#flexibleMenuDrawer button[onclick*="selectSectionFromDrawer(\'factories\')"]'); if (!anchor) return false;
      var b = document.createElement('button'); b.id = 'instBtn'; b.type = 'button'; b.className = 'bg-navy-800 hover:bg-gold-500 hover:text-navy-950 text-white px-3 py-2.5 rounded-xl flex items-center gap-2 transition cursor-pointer';
      b.onclick = function () { try { if (typeof toggleFlexibleMenuDrawer === 'function') toggleFlexibleMenuDrawer(); } catch (e) { } window.instOpen(); };
      b.innerHTML = '<span></span> وحدات سكنية بالتقسيط'; anchor.insertAdjacentElement('afterend', b); return true;
    }
    var n = 0, t = setInterval(function () { if (add() || ++n > 40) clearInterval(t); }, 300);
  })();
  /* زر في الصف العلوي للصفحة الرئيسية (جنب الشركات) */
  (function topBtn() {
    function add() {
      if (document.getElementById('instTopBtn')) return true;
      var h = document.querySelector('header .flex.flex-wrap.items-center.gap-1\\.5'); if (!h) return false;
      var co = document.getElementById('coBtn'); if (!co) return false;
      var trio = document.getElementById('hdrTrio');
      if (!trio) { trio = document.createElement('div'); trio.id = 'hdrTrio'; trio.style.cssText = 'display:flex;align-items:stretch;gap:8px;width:100%;box-sizing:border-box'; h.insertBefore(trio, h.firstChild); }
      co.style.cssText = 'background:#1d3354;color:#e6c36a;border:1px solid #c9a24a99;font-weight:900;cursor:pointer';
      trio.appendChild(co);
      var opp = document.getElementById('tab-opportunity');
      if (opp) { opp.className = 'opp-blink'; opp.style.cssText = 'background:#dc2626;color:#fff;border:0;cursor:pointer'; trio.appendChild(opp); }
      var b = document.createElement('button'); b.id = 'instTopBtn'; b.type = 'button'; b.onclick = function () { window.instOpen(); };
      b.style.cssText = 'background:#1d3354;color:#e6c36a;border:1px solid #c9a24a99;font-weight:900;cursor:pointer';
      b.textContent = ' وحدات سكنية بالتقسيط';
      trio.appendChild(b); return true;
    }
    var n = 0, t = setInterval(function () { if (add() || ++n > 40) clearInterval(t); }, 300);
  })();
  /* استرجاع الشاشة بعد إعادة تحميل التطبيق (الحالة في الـ hash) */
  window.addEventListener('load', function () { setTimeout(function () {
    var m = /^#inst\/(\d+)\/(\d+)/.exec(location.hash); if (!m || modalOpen()) return; var g = Number(m[1]) || null, p = Number(m[2]) || null;
    try { history.replaceState(history.state, '', base()); } catch (e) { }
    gid = pid = E = RQ = null; push(); if (g) { gid = g; push(); } if (p) { pid = p; push(); } load();
  }, 1200); });
})();
;
/* ==== imgreview.js?v=412 ==== */
/* imgreview.js: أداة مراجعة الصور في لوحة الطلبات الواردة (staging).
   - تظهر صور كل طلب وارد داخل لوحة المراجعة.
   - تغطية أي بيانات تخص طرفاً ثالثاً بشريط لونه وعليه بياناتنا (اسم الموقع + 01112303616)، أو قص الصورة.
   - الصورة النظيفة تُرفع كنسخة جديدة وتحل محل الأصل في الإعلان، والأصل يتسجل بس للإدارة.
   - الموافقة والنشر ما تشتغلش لو في صورة لسه ما اتراجعتش. */
(function () {
  'use strict';
  var OWN = '01112303616';
  var BRAND = 'سوهاج الجديدة';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(t) { try { showToast(t); } catch (e) { alert(t); } }
  function subById(id) { try { return pendingSubmissions.find(function (s) { return s.id === id; }); } catch (e) { return null; } }
  function persist() { try { safeSaveStorage('abuelhamd_pending', pendingSubmissions); } catch (e) {} }
  function isOk(sub, u) { return (sub.imgOk || []).indexOf(u) > -1; }
  function unchecked(sub) { return (sub.images || []).filter(function (u) { return !isOk(sub, u); }); }

  /* ---------- عرض الصور داخل بطاقة الطلب ---------- */
  function decorate() {
    var grid = document.getElementById('pendingGrid'); if (!grid) return;
    var subs; try { subs = pendingSubmissions; } catch (e) { return; }
    subs.forEach(function (sub) {
      var btn = [].slice.call(grid.querySelectorAll('button[onclick]')).filter(function (b) { return (b.getAttribute('onclick') || '').indexOf("'" + sub.id + "'") > -1; })[0];
      if (!btn) return;
      var bar = btn.parentElement, card = bar.parentElement;
      if (card.querySelector('.imr-box')) return;
      var imgs = sub.images || [];
      var h = '<div class="imr-box" style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:12px;padding:8px">';
      h += '<div style="font-weight:900;font-size:12px;color:#0f172a;margin-bottom:6px"><i class="fa-solid fa-camera" aria-hidden="true"></i> صور الطلب (' + imgs.length + ')' + (imgs.length ? ' • لازم كل صورة تتراجع قبل النشر' : '') + '</div>';
      if (!imgs.length) h += '<div style="font-size:11px;color:#64748b">مفيش صور في الطلب ده.</div>';
      h += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px">';
      imgs.forEach(function (u, i) {
        var ok = isOk(sub, u), cleaned = !!(sub.imgOrig && sub.imgOrig[u]);
        h += '<div style="border:2px solid ' + (ok ? '#16a34a' : '#f59e0b') + ';border-radius:10px;overflow:hidden;background:#fff"><img src="' + esc(u) + '" loading="lazy" style="width:100%;height:84px;object-fit:cover;display:block">' +
          '<div style="padding:4px;font-size:10px;font-weight:900;text-align:center;color:' + (ok ? '#166534' : '#92400e') + '">' + (ok ? (cleaned ? '✓ نظيفة (متعدلة)' : '✓ تمت المراجعة') : 'لسه ما اتراجعتش') + '</div>' +
          '<div style="display:flex;gap:3px;padding:0 4px 4px"><button type="button" onclick="imrOpen(\'' + esc(sub.id) + '\',' + i + ')" style="flex:1;background:#1e293b;color:#fff;border:0;border-radius:6px;font-size:10px;font-weight:900;padding:5px 2px;cursor:pointer">✂ تنظيف</button>' +
          (ok ? '' : '<button type="button" onclick="imrMark(\'' + esc(sub.id) + '\',' + i + ')" style="flex:1;background:#16a34a;color:#fff;border:0;border-radius:6px;font-size:10px;font-weight:900;padding:5px 2px;cursor:pointer">✓ نظيفة</button>') + '</div></div>';
      });
      h += '</div></div>';
      bar.insertAdjacentHTML('beforebegin', h);
    });
  }
  window.imrMark = function (id, i) {
    var sub = subById(id); if (!sub) return; var u = (sub.images || [])[i]; if (!u) return;
    if (!confirm('تأكيد: الصورة دي مفيهاش رقم تليفون أو بيانات تخص حد تاني؟')) return;
    sub.imgOk = sub.imgOk || []; if (sub.imgOk.indexOf(u) < 0) sub.imgOk.push(u); persist(); rerender();
  };
  function rerender() { try { renderPendingSubmissions(); } catch (e) {} }

  /* ---------- منع النشر قبل مراجعة كل الصور ---------- */
  function wrapApprove() {
    if (typeof window.approvePending !== 'function' || window.approvePending.__imr) return;
    var o = window.approvePending;
    var w = function (id) {
      var sub = subById(id);
      if (sub && !sub.hold) { var n = unchecked(sub).length; if (n) { toast('⚠ في ' + n + ' صورة لسه ما اتراجعتش. نظّف الصورة أو اضغط "✓ نظيفة" بعد ما تتأكد إنها بدون بيانات حد تاني'); return; } }
      return o.apply(this, arguments);
    };
    w.__imr = 1; window.approvePending = w;
  }
  function wrapRender() {
    if (typeof window.renderPendingSubmissions !== 'function' || window.renderPendingSubmissions.__imr) return;
    var o = window.renderPendingSubmissions;
    var w = function () { var r = o.apply(this, arguments); try { decorate(); } catch (e) {} return r; };
    w.__imr = 1; window.renderPendingSubmissions = w;
  }

  /* ---------- محرر الصورة ---------- */
  var S = null;
  function css() {
    if (document.getElementById('imrCss')) return;
    var st = document.createElement('style'); st.id = 'imrCss';
    st.textContent = '#imrM{position:fixed;inset:0;z-index:2147483200;background:#0a1220f2;display:flex;flex-direction:column;align-items:center;overflow:auto;padding:10px;direction:rtl;font-family:inherit;color:#fff}#imrM button,#imrM select{font-family:inherit}.imrB{background:#1e3a5f;color:#fff;border:1px solid #c9a24a88;border-radius:10px;font-weight:900;font-size:12px;padding:8px 11px;cursor:pointer}.imrB.on{background:#c9a24a;color:#10243d}.imrB.g{background:#16a34a;border-color:#16a34a}.imrB.r{background:#7f1d1d}';
    document.head.appendChild(st);
  }
  window.imrOpen = function (id, i) {
    var sub = subById(id); if (!sub) return; var u = (sub.images || [])[i]; if (!u) return;
    css(); closeEd();
    var m = document.createElement('div'); m.id = 'imrM';
    m.innerHTML = '<div style="width:100%;max-width:760px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font-size:15px">✂ تنظيف الصورة</b><button class="imrB r" onclick="imrClose()">إلغاء ✕</button></div>' +
      '<div style="font-size:12px;color:#cbd5e1;margin-bottom:8px;line-height:1.7">اسحب على الصورة لتحديد مربع. <b>تغطية</b>: بيتحط شريط عليه بياناتنا (' + esc(BRAND) + ' • ' + OWN + ') مكان أي رقم أو بيانات تخص حد تاني. <b>قص</b>: بيقص الصورة على المربع.</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px"><button id="imrBc" class="imrB on" onclick="imrMode(\'cover\')">▭ تغطية</button><button id="imrBk" class="imrB" onclick="imrMode(\'crop\')">⛶ قص</button><select id="imrCol" class="imrB"><option value="#10243d">لون كحلي</option><option value="#c9a24a">لون ذهبي</option><option value="#ffffff">لون أبيض</option></select><button class="imrB" onclick="imrUndo()">↶ تراجع</button><button class="imrB" onclick="imrReset()">⟲ الأصل</button></div>' +
      '<div id="imrWrap" style="position:relative;width:100%;touch-action:none;background:#000;border-radius:10px;overflow:hidden"><canvas id="imrC" style="width:100%;display:block"></canvas><div id="imrSel" style="position:absolute;border:2px dashed #ffd166;background:#ffd16633;display:none;pointer-events:none"></div><div id="imrLoad" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:900">جاري تحميل الصورة...</div></div>' +
      '<div style="display:flex;gap:8px;margin-top:10px"><button id="imrSave" class="imrB g" style="flex:1;padding:12px" onclick="imrSave()">💾 حفظ الصورة النظيفة</button></div><div id="imrMsg" style="margin-top:8px;font-size:12px;color:#fde68a;min-height:18px"></div></div>';
    document.body.appendChild(m);
    S = { id: id, i: i, url: u, mode: 'cover', hist: [], orig: null, drag: null, changed: false };
    var img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = function () {
      var w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, 1600 / Math.max(w, h));
      var c = document.getElementById('imrC'); if (!c) return; c.width = Math.round(w * k); c.height = Math.round(h * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      S.orig = snap(c); document.getElementById('imrLoad').style.display = 'none'; bind(c);
    };
    img.onerror = function () { var l = document.getElementById('imrLoad'); if (l) l.textContent = 'تعذر تحميل الصورة للتعديل (الصورة محمية أو الرابط مش شغال). نزّلها وارفعها من جديد.'; };
    img.src = u;
  };
  function snap(c) { var t = document.createElement('canvas'); t.width = c.width; t.height = c.height; t.getContext('2d').drawImage(c, 0, 0); return t; }
  function restore(t) { var c = document.getElementById('imrC'); c.width = t.width; c.height = t.height; c.getContext('2d').drawImage(t, 0, 0); }
  function closeEd() { var m = document.getElementById('imrM'); if (m) m.remove(); S = null; }
  window.imrClose = closeEd;
  window.imrMode = function (md) { if (!S) return; S.mode = md; document.getElementById('imrBc').classList.toggle('on', md === 'cover'); document.getElementById('imrBk').classList.toggle('on', md === 'crop'); };
  window.imrUndo = function () { if (!S || !S.hist.length) return; restore(S.hist.pop()); };
  window.imrReset = function () { if (!S || !S.orig) return; S.hist = []; restore(S.orig); S.changed = false; };
  function bind(c) {
    var wrap = document.getElementById('imrWrap'), sel = document.getElementById('imrSel');
    function pt(e) { var r = c.getBoundingClientRect(); return { x: Math.max(0, Math.min(r.width, e.clientX - r.left)), y: Math.max(0, Math.min(r.height, e.clientY - r.top)), r: r }; }
    wrap.addEventListener('pointerdown', function (e) { if (!S || !S.orig) return; var p = pt(e); S.drag = { x0: p.x, y0: p.y, x1: p.x, y1: p.y }; try { wrap.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); });
    wrap.addEventListener('pointermove', function (e) { if (!S || !S.drag) return; var p = pt(e); S.drag.x1 = p.x; S.drag.y1 = p.y; var d = S.drag, wr = wrap.getBoundingClientRect(), cr = c.getBoundingClientRect(); sel.style.display = 'block'; sel.style.left = (Math.min(d.x0, d.x1) + cr.left - wr.left) + 'px'; sel.style.top = (Math.min(d.y0, d.y1) + cr.top - wr.top) + 'px'; sel.style.width = Math.abs(d.x1 - d.x0) + 'px'; sel.style.height = Math.abs(d.y1 - d.y0) + 'px'; });
    function up(e) {
      if (!S || !S.drag) return; var d = S.drag; S.drag = null; sel.style.display = 'none';
      var r = c.getBoundingClientRect(), sx = c.width / r.width, sy = c.height / r.height;
      var x = Math.round(Math.min(d.x0, d.x1) * sx), y = Math.round(Math.min(d.y0, d.y1) * sy), w = Math.round(Math.abs(d.x1 - d.x0) * sx), h = Math.round(Math.abs(d.y1 - d.y0) * sy);
      if (w < 12 || h < 12) return;
      S.hist.push(snap(c)); if (S.hist.length > 20) S.hist.shift(); S.changed = true;
      if (S.mode === 'crop') { var t = document.createElement('canvas'); t.width = w; t.height = h; t.getContext('2d').drawImage(c, x, y, w, h, 0, 0, w, h); restore(t); }
      else cover(c.getContext('2d'), x, y, w, h);
    }
    wrap.addEventListener('pointerup', up); wrap.addEventListener('pointercancel', up);
  }
  function cover(g, x, y, w, h) {
    var col = document.getElementById('imrCol').value; g.fillStyle = col; g.fillRect(x, y, w, h);
    var tc = col === '#10243d' ? '#ffd166' : (col === '#c9a24a' ? '#10243d' : '#10243d');
    g.fillStyle = tc; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
    var two = h >= w * 0.18 && h > 40;
    var fs = Math.max(8, Math.min(h * (two ? 0.34 : 0.62), w / 11));
    g.font = '900 ' + fs + 'px Cairo,Tahoma,sans-serif';
    if (two) { g.fillText(BRAND, x + w / 2, y + h * 0.32, w * 0.94); g.fillText(OWN, x + w / 2, y + h * 0.7, w * 0.94); }
    else g.fillText(BRAND + ' • ' + OWN, x + w / 2, y + h / 2, w * 0.96);
  }
  async function imrUpload(blob) {
    var tok = await cloudToken(); if (!tok || !blob) return null;
    var name = 'clean-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.jpg';
    var r = await fetch(SUPABASE_URL + '/storage/v1/object/photos/' + name, { method: 'POST', headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + tok, 'Content-Type': 'image/jpeg' }, body: blob });
    if (!r.ok) return null;
    return SUPABASE_URL + '/storage/v1/object/public/photos/' + name;
  }
  window.imrSave = async function () {
    if (!S) return; var c = document.getElementById('imrC'), msg = document.getElementById('imrMsg'), btn = document.getElementById('imrSave');
    if (!S.changed) { msg.textContent = 'ما عملتش أي تعديل. لو الصورة نظيفة اقفل المحرر واضغط "✓ نظيفة".'; return; }
    btn.disabled = true; msg.textContent = 'جاري رفع الصورة النظيفة...';
    try {
      var blob = await new Promise(function (res) { c.toBlob(res, 'image/jpeg', 0.88); });
      var url = await imrUpload(blob);
      if (!url) { msg.textContent = 'تعذر الرفع. ادخل بباسورد السحابة الأول وجرّب تاني.'; btn.disabled = false; return; }
      var sub = subById(S.id); if (!sub) { closeEd(); return; }
      var old = sub.images[S.i]; sub.images[S.i] = url;
      sub.imgOrig = sub.imgOrig || {}; sub.imgOrig[url] = sub.imgOrig[old] || old;
      sub.imgOk = (sub.imgOk || []).filter(function (x) { return x !== old; }); sub.imgOk.push(url);
      persist(); closeEd(); rerender(); toast('تم حفظ الصورة النظيفة وبقت بدل الأصل في الإعلان');
    } catch (e) { msg.textContent = 'حصل خطأ أثناء الحفظ، جرّب تاني.'; btn.disabled = false; }
  };

  function init() { wrapRender(); wrapApprove(); try { if (document.getElementById('pendingGrid')) renderPendingSubmissions(); } catch (e) {} }
  if (document.readyState === 'complete') setTimeout(init, 300); else window.addEventListener('load', function () { setTimeout(init, 300); });
})();
;
/* ==== adminar.js?v=411 ==== */
/* تفاصيل الطلبات الواردة بالعربي (بدل مفاتيح إنجليزي) + تنبيه لو الأرقام مش منطقية. عرض فقط، مفيش تغيير في البيانات المخزنة. */
(function () {
  'use strict';
  var L = { freq: 'نظام القسط', floor: 'الدور', years: 'مدة التقسيط', building: 'العمارة', delivery: 'الاستلام', deliveryTime: 'الاستلام', finishStatus: 'التشطيب', payMode: 'طريقة الدفع', saleType: 'نوع البيع', instCount: 'عدد الأقساط', instValue: 'قيمة القسط', singleInstallmentVal: 'قيمة القسط', paidCount: 'الأقساط المدفوعة (عدد)', paidAmount: 'المدفوع', downPayment: 'المقدم', lastInstValue: 'قيمة القسط الأخير', lastInstallmentVal: 'قيمة القسط الأخير', pricePerMeter: 'سعر المتر', remainingCount: 'الأقساط المتبقية (عدد)', remainingYears: 'المدة المتبقية', remainingAmount: 'المتبقي', paid: 'المدفوع (أقساط)', remaining: 'المتبقي (أقساط)' };
  var MONEY = { paidAmount: 1, downPayment: 1, instValue: 1, lastInstValue: 1, singleInstallmentVal: 1, lastInstallmentVal: 1, pricePerMeter: 1, remainingAmount: 1 };
  var YEARS = { years: 1, remainingYears: 1 };
  var VAL = { saleType: { resale: 'إعادة بيع (ريسيل)', new: 'جديد من الشركة' }, payMode: { installments: 'تقسيط', cash: 'كاش' } };
  function n(x) { return Number(x).toLocaleString('en-US'); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pair(k, v) {
    var lab = L[k] || 'بند إضافي', val = v;
    if (VAL[k] && VAL[k][v]) val = VAL[k][v];
    else if (MONEY[k] && !isNaN(Number(v))) val = n(v) + ' ج.م';
    else if (YEARS[k] && !isNaN(Number(v))) { var y = Number(v); val = (y === 1 ? 'سنة' : y === 2 ? 'سنتين' : n(y) + ' سنين'); }
    else if (!isNaN(Number(v)) && String(v).trim() !== '') val = n(v);
    return '<div style="display:flex;justify-content:space-between;gap:8px;padding:2px 0"><span style="color:#64748b">' + esc(lab) + '</span><b>' + esc(val) + '</b></div>';
  }
  function pendProblems(sub) {
    var m = [], cd = (sub && (sub.compoundDetails || sub.apartmentPaymentDelivery)) || {}, tp = Number(sub && sub.totalPrice), dp = Number(cd.downPayment) || 0;
    if (!sub.category || !sub.subcategory) m.push('القسم');
    if (!sub.location || !String(sub.location).trim()) m.push('المنطقة / المجاورة');
    if (!(Number(sub.area) > 0)) m.push('المساحة');
    if (!(tp > 0)) m.push('السعر'); else if (tp < 10000) m.push('السعر غير منطقي (' + n(tp) + ' ج.م، أقل من ١٠,٠٠٠)');
    if (tp > 0 && dp > tp) m.push('السعر أقل من المقدم المدفوع');
    if (!Array.isArray(sub.images) || !sub.images.length) m.push('صورة واحدة على الأقل');
    var ph = String(sub.ownerPhone || '').replace(/\D/g, ''); if (ph.length < 10) m.push('رقم الموبايل');
    if (String(sub.notes || '').trim().length < 10) m.push('وصف العقار (١٠ حروف على الأقل)');
    var ap = sub.apartmentPaymentDelivery; if (ap && ap.payMode === 'installments' && !(Number(ap.years) > 0)) m.push('مدة التقسيط');
    if ((cd.paidCount || 0) > (cd.instCount || 0)) m.push('عدد الأقساط المدفوعة أكبر من الإجمالي');
    return m;
  }
  window.pendProblems = pendProblems;
  window.pendDetailsAr = function (sub) {
    var pp = pendProblems(sub || {}), out = pp.length ? '<div class="text-xs font-black text-red-800 bg-red-50 border-2 border-red-400 rounded-xl p-2">⚠ بيان ناقص: ' + pp.map(esc).join(' • ') + '<br><span class="font-bold">متقبلهوش قبل ما تستكمل البيانات دي</span></div>' : '';
    ['compoundDetails', 'apartmentPaymentDelivery', 'installments4Info'].forEach(function (g) {
      var o = sub && sub[g]; if (!o || typeof o !== 'object') return;
      var rows = Object.keys(o).filter(function (k) { return o[k] !== '' && o[k] !== null && o[k] !== undefined && o[k] !== 0 && o[k] !== false; }).map(function (k) { return pair(k, o[k]); }).join('');
      if (rows) out += '<div class="text-xs text-slate-700 bg-slate-50 rounded-xl p-2 border border-slate-200">' + rows + '</div>';
    });
    var cd = (sub && (sub.compoundDetails || sub.apartmentPaymentDelivery)) || {}, tp = Number(sub && sub.totalPrice), dp = Number(cd.downPayment) + (Number(cd.paidAmount) && Number(cd.paidAmount) !== Number(cd.downPayment) ? Number(cd.paidAmount) : 0);
    if (false) out += '<div class="text-xs font-black text-red-700 bg-red-50 border border-red-300 rounded-xl p-2">⚠ السعر المطلوب (' + n(tp) + ' ج.م) أقل من المقدم المدفوع (' + n(Number(cd.downPayment) || dp) + ' ج.م). راجع الأرقام مع صاحب الطلب قبل الموافقة.</div>';
    return out;
  };
})();
;
/* ==== numhint.js?v=411 ==== */
/* تجميع الأرقام + كتابة المبلغ بالحروف تحت خانات الأرقام (staging). لا يغيّر القيمة المخزنة: بيضيف سطر توضيح تحت الخانة بس. */
(function () {
  'use strict';
  var ONES = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];
  var TENS = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  var HUND = ['', 'مائة', 'مائتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة'];
  function below1000(n) {
    var p = [], h = Math.floor(n / 100), r = n % 100;
    if (h) p.push(HUND[h]);
    if (r) { if (r < 20) p.push(ONES[r]); else { var u = r % 10, t = Math.floor(r / 10); p.push(u ? ONES[u] + ' و' + TENS[t] : TENS[t]); } }
    return p.join(' و');
  }
  var UN = [['', '', '', ''], ['ألف', 'ألفان', 'آلاف', 'ألف'], ['مليون', 'مليونان', 'ملايين', 'مليون'], ['مليار', 'ملياران', 'مليارات', 'مليار']];
  function words(n) {
    n = Math.floor(Number(n));
    if (!(n > 0) || n >= 1e12) return '';
    var g = [], i = 0, parts = [];
    while (n > 0) { g.push(n % 1000); n = Math.floor(n / 1000); }
    for (i = g.length - 1; i >= 0; i--) {
      var x = g[i]; if (!x) continue;
      if (i === 0) parts.push(below1000(x));
      else if (x === 1) parts.push(UN[i][0]);
      else if (x === 2) parts.push(UN[i][1]);
      else if (x === 200) parts.push('مائتا ' + UN[i][0]);
      else if (x <= 10) parts.push(below1000(x) + ' ' + UN[i][2]);
      else parts.push(below1000(x) + ' ' + UN[i][3]);
    }
    return parts.join(' و');
  }
  function fmt(n) { return Number(n).toLocaleString('en-US'); }
  window.__numWords = words; window.__numFmt = fmt;
  var AREA = ['propArea', 'adminAptAreaInput', 'clientAptAreaInput', 'clientArea', 'adminFactoryBuiltArea', 'clientFactoryBuiltArea', 'wsArea'];
  var MONEY = ['calcBudget', 'calcDown', 'adminAptPricePerMeter', 'adminAptDownPayment', 'adminAptOver', 'adminAptTotalPriceMirror', 'adminCompPricePerMeter', 'adminCompDownPayment', 'adminCompOver', 'adminMallPricePerMeter', 'adminMallDown', 'adminMallOver', 'adminMallInstTotal', 'adminMallInstPaid', 'propTotalPrice', 'clientAptPricePerMeter', 'clientAptDownPayment', 'clientAptTotalPriceMirror', 'clientTotalPrice', 'clientCompDownPayment', 'clientMallPricePerMeter', 'clientMallDown', 'clientMallOver', 'clientMallInstTotal', 'clientMallInstPaid', 'alertBudget', 'wsPrice', 'wsDown', 'wsPaid', 'wsOver', 'wsInstAmt'];
  function upd(el) {
    var id = el.id, isA = AREA.indexOf(id) > -1;
    if (!isA && MONEY.indexOf(id) === -1) return;
    var lb = document.getElementById('nh_' + id);
    if (!lb) { lb = document.createElement('div'); lb.id = 'nh_' + id; lb.setAttribute('data-numhint', '1'); lb.style.cssText = 'font-size:12px;font-weight:700;color:#b45309;margin:2px 0 6px;min-height:0;direction:rtl;line-height:1.5'; el.insertAdjacentElement('afterend', lb); }
    var v = parseFloat(String(el.value).replace(/,/g, ''));
    if (!(v > 0)) { lb.textContent = ''; return; }
    var w = words(v);
    lb.textContent = fmt(v) + (w ? ' = ' + w + (isA ? ' متر مربع' : ' جنيه') : '');
  }
  document.addEventListener('input', function (e) { if (e.target && e.target.id) upd(e.target); }, true);
  document.addEventListener('focusin', function (e) { if (e.target && e.target.id) upd(e.target); }, true);
  document.addEventListener('change', function (e) { if (e.target && e.target.id) upd(e.target); }, true);
})();
;
/* ==== wholesale.js?v=421 ==== */
/* "سوق الجملة": محلات تجارية + تلاجات. staging فقط. البيانات من wholesale_public()، والإضافة من لوحة الإدارة (جلسة السحابة). */
(function () {
  'use strict';
  var URL_ = 'https://ddjdejmzuucdbsprigbz.supabase.co', KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE', PHONE = '01112303616';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(n) { if (window.priceVisible && !window.priceVisible()) return (window.PRICE_GATE_TEXT || 'السعر للعملاء المسجلين'); var _x = Number(n); return (n === null || n === undefined || n === '' || !isFinite(_x)) ? '-' : _x.toLocaleString('en-US') + ' ج.م'; }
  var C = 'background:#13233b;border:1px solid #c9a24a55;border-radius:16px;padding:14px;margin:10px 0';
  var B = 'background:linear-gradient(90deg,#c9a24a,#e6c36a);color:#0b1626;font-weight:900;border:0;border-radius:12px;padding:10px 16px;cursor:pointer;font-size:14px;text-decoration:none;display:inline-block';
  var B2 = 'background:#1d3354;color:#e6c36a;font-weight:800;border:1px solid #c9a24a66;border-radius:12px;padding:9px 14px;cursor:pointer;font-size:13px;text-decoration:none;display:inline-block';
  var IN = 'width:100%;box-sizing:border-box;background:#0b1626;color:#fff;border:1px solid #c9a24a66;border-radius:10px;padding:10px;font-size:14px;margin:4px 0 8px';
  var D = [], M = [], mode = 'ws', curMall = null, TITLE = '🏪 سوق الجملة', tab = 'shop', admin = false, tok = null, edit = null;
  function root() { var m = document.getElementById('wsModal'); if (!m) { m = document.createElement('div'); m.id = 'wsModal'; m.style.cssText = 'position:fixed;inset:0;z-index:9985;background:#0b1626;overflow:auto;direction:rtl;color:#fff;display:none'; document.body.appendChild(m); } return m; }
  var hist = false, skipPop = false;
  function layerOpen() { var m = document.getElementById('wsModal'); return !!m && m.style.display !== 'none' && m.style.display !== ''; }
  function setHash(h) { try { history.replaceState(history.state, '', location.pathname + location.search + (h || '')); } catch (e) { } }
  function pushLayer() { if (hist) { setHash('#' + (mode === 'mall' ? 'ml' : 'ws' + (tab === 'fridge' ? '-fridge' : ''))); return; } try { history.pushState({ ws: 1 }, '', location.pathname + location.search + '#' + (mode === 'mall' ? 'ml' : 'ws' + (tab === 'fridge' ? '-fridge' : ''))); hist = true; } catch (e) { } }
  function hide() { root().style.display = 'none'; document.body.style.overflow = ''; }
  window.wsClose = function () { hide(); if (hist) { hist = false; skipPop = true; try { history.back(); } catch (e) { skipPop = false; } } setHash(''); };
  window.__wsBack = function () { if (skipPop) { skipPop = false; setHash(''); return true; } if (hist && layerOpen()) { hist = false; hide(); setHash(''); return true; } hist = false; return false; };
  function shell(h) { var m = root(); m.style.display = 'block'; document.body.style.overflow = 'hidden'; m.innerHTML = '<div style="max-width:560px;margin:0 auto;padding:14px"><div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:900;font-size:19px;color:#e6c36a">' + TITLE + '</div><button onclick="wsClose()" style="' + B2 + '">إغلاق ✕</button></div>' + h + '</div>'; }
  function rpc(fn, body, t) { return fetch(URL_ + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + (t || KEY), 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  window.wsOpen = function (k) { mode = 'ws'; if (k === 'fridge' || k === 'shop') tab = k; TITLE = '🏪 سوق الجملة'; load(); pushLayer(); };
  window.mallOpen = function () { mode = 'mall'; curMall = null; TITLE = '<i class="fa-solid fa-store" aria-hidden="true"></i> المولات التجارية'; load(); pushLayer(); };
  function load() {
    shell('<div style="' + C + '">...</div>');
    Promise.resolve(window.cloudGetToken ? window.cloudGetToken() : null).catch(function () { return null; }).then(function (t) {
      tok = t; admin = !!t && (typeof isAdminMode !== 'undefined' && isAdminMode === true);
      return Promise.all([admin ? rpc('admin_wholesale_list', {}, tok) : rpc('wholesale_public'), admin ? rpc('admin_malls_list', {}, tok) : rpc('malls_public')]).then(function (r) { D = r[0]; M = r[1]; draw(); });
    }).catch(function () { shell('<div style="' + C + '">تعذر التحميل. حاول تاني</div>'); });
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
    return '<i class="fa-solid fa-building" aria-hidden="true"></i> *' + (shop ? 'محل رقم ' : 'تلاجة رقم ') + it.num + ' - سوق الجملة - سوهاج الجديدة*\n📐 المساحة: ' + Number(it.area) + ' م²\n' + (shop && it.activity ? '🏷️ النشاط: ' + it.activity + '\n' : '') + '<i class="fa-solid fa-coins" aria-hidden="true"></i> السعر: ' + money(it.price) + '\n<i class="fa-solid fa-phone" aria-hidden="true"></i> للتواصل: ' + PHONE;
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
      h += M.length ? M.map(function (m) { return '<button onclick="mallGo(' + m.id + ')" style="' + C + ';display:flex;align-items:center;gap:12px;width:100%;text-align:right;color:#fff;cursor:pointer"><div style="width:48px;height:48px;border-radius:12px;background:#1d3354;display:flex;align-items:center;justify-content:center;font-size:22px"><i class="fa-solid fa-store" aria-hidden="true"></i></div><div style="flex:1"><div style="font-weight:900;font-size:16px">' + esc(m.name) + (m.sample ? ' <span style="background:#7c2d12;color:#fed7aa;font-size:11px;border-radius:8px;padding:2px 7px">نموذج تجريبي</span>' : '') + '</div><div style="font-size:12px;color:#cbd5e1">' + (m.location ? esc(m.location) + ' • ' : '') + m.shops + ' محل</div></div><span style="color:#e6c36a">◀</span></button>'; }).join('') : '<div style="' + C + ';text-align:center;color:#cbd5e1;margin-top:14px">مفيش مولات متسجلة لسه</div>';
      return shell(h);
    }
    var m = M.filter(function (x) { return x.id === curMall; })[0] || { name: '' }, list = sortL(D.filter(function (x) { return x.mall_id === curMall; }));
    h += '<div style="display:flex;gap:8px;align-items:center;margin:14px 0"><button onclick="mallGo(null)" style="' + B2 + '">◀ كل المولات</button><div style="font-weight:900;font-size:16px;flex:1">' + esc(m.name) + '</div>' + (admin ? '<button onclick="mallEdit(' + curMall + ')" style="' + B2 + '">تعديل المول</button>' : '') + '</div>';
    if (m.location || m.area) h += '<div style="font-size:13px;color:#cbd5e1;margin-bottom:6px">' + (m.location ? '<i class="fa-solid fa-location-dot" aria-hidden="true"></i> ' + esc(m.location) : '') + (m.area ? ' • مساحة المول ' + Number(m.area) + ' م²' : '') + (m.lat && m.lng ? ' • <a target="_blank" style="color:#e6c36a" href="https://www.google.com/maps?q=' + m.lat + ',' + m.lng + '">الخريطة</a>' : '') + '</div>';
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
      m.innerHTML = '<span><i class="fa-solid fa-store" aria-hidden="true"></i></span> مولات الريسيل (إدارة)'; b.insertAdjacentElement('afterend', m);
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
      var row = document.querySelector('#homeBlocks .hb-row[data-k="latest"]'); if (!row || !items) return;
      if (row.querySelector('[data-wshb]')) return;
      placeWs(row, items, hbCard);
      var dots = document.querySelector('#homeBlocks .hb-dots[data-k="latest"]'); if (dots) items.forEach(function () { dots.insertAdjacentHTML('beforeend', '<b class="w-1.5 h-1.5 rounded-full bg-slate-300"></b>'); });
    }
    function inject() {
      var g = document.getElementById('propertiesGrid'); if (!g || !items) return;
      var show = typeof currentTab !== 'undefined' && currentTab === 'latest';
      var filtered = !!window.__activeResultFilter;
      var have = g.querySelectorAll('[data-wshome]');
      if (!show) { have.forEach(function (e) { e.remove(); }); return; }
      if (filtered) { have.forEach(function (e) { e.style.display = 'none'; }); return; }
      have.forEach(function (e) { e.style.display = ''; });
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
;
/* ==== layout-ds487.js?v=43 ==== */
/* ترتيب الشريط العلوي (staging): أضف عقارك كبير، بريميوم/نبّهني/الألوان متساويين، الشركات في شريط التبويبات، حاسبة الميزانية مخفية. */
(function () {
  'use strict';
  function txt(el) { return (el.textContent || '').replace(/\s+/g, ' ').trim(); }
  function find(kids, re) { return kids.filter(function (c) { return re.test(txt(c)); })[0]; }
  var BTN = 'display:flex;align-items:center;justify-content:center;gap:6px;width:100%;box-sizing:border-box;height:44px;border-radius:12px;font-size:13px;font-weight:900;cursor:pointer;white-space:nowrap;padding:0 6px;margin:0';
  function run() {
    var hdr = document.querySelector('header .flex.flex-wrap.items-center.gap-1\\.5'); if (!hdr || hdr.getAttribute('data-lay')) return !!(hdr && hdr.getAttribute('data-lay'));
    var kids = Array.prototype.slice.call(hdr.children);
    var ent = find(kids, /أضف عقارك/), prem = find(kids, /بريميوم/), comp = find(kids, /الشركات/), alertB = find(kids, /نبّهني/), pal = kids.filter(function (c) { return c.querySelector && c.querySelector('#themePaletteDropdown'); })[0];
    if (!ent || !prem || !comp || !alertB || !pal) return false;
    hdr.setAttribute('data-lay', '1'); hdr.style.cssText += ';width:100%;flex-direction:column;align-items:stretch;gap:8px';
    var wrap = document.createElement('div'); wrap.style.cssText = 'width:100%;display:flex;flex-direction:column;gap:8px'; wrap.id = 'hdrMain';
    ent.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:8px;width:100%;box-sizing:border-box;height:54px;border-radius:14px;font-size:17px;font-weight:900;cursor:pointer;margin:0;background:linear-gradient(90deg,#c9a24a,#f0d27a);color:#0b1626;box-shadow:0 4px 14px #0006';
    var row = document.createElement('div'); row.style.cssText = 'display:grid;grid-template-columns:1fr 1fr 46px 46px;gap:8px;width:100%';
    var STY = BTN + ';background:#1d3354;color:#e6c36a;border:1px solid #c9a24a99';
    prem.style.cssText = BTN + ';background:linear-gradient(90deg,#c9a24a,#e6c36a);color:#0b1626;border:0'; prem.className = '';
    alertB.style.cssText = STY + ';padding:0'; alertB.className = ''; alertB.title = 'نبّهني'; Array.prototype.forEach.call(alertB.querySelectorAll('span'), function (x) { x.style.display = 'none'; });
    var pb = pal.querySelector('button'); pb.style.cssText = STY; pb.className = ''; pb.style.padding = '0'; pb.title = 'الألوان'; Array.prototype.forEach.call(pb.querySelectorAll('span'), function (x) { x.style.display = 'none'; });
    pal.style.cssText = 'position:relative;width:100%';
    var opp = document.getElementById('tab-opportunity');
    row.appendChild(prem); if (opp) { opp.className = 'opp-blink'; opp.style.cssText = BTN + ';background:#dc2626;color:#fff;border:0'; row.appendChild(opp); } row.appendChild(alertB); row.appendChild(pal);
    wrap.appendChild(ent); wrap.appendChild(row); hdr.insertBefore(wrap, hdr.firstChild);
    // الشركات تروح شريط التبويبات مكان فرصة
    var tabs = document.getElementById('tab-latest'); tabs = tabs && tabs.parentNode;
    if (tabs) {
      comp.style.cssText = 'background:linear-gradient(90deg,#c9a24a,#e6c36a);color:#0b1626;font-weight:900;border:0;border-radius:12px;padding:6px 12px;font-size:13px;cursor:pointer;white-space:nowrap;flex:none;margin:0';
      comp.className = ''; comp.innerHTML = '<i class="fa-solid fa-building" style="margin-inline-end:6px"></i>الشركات · قريباً';
      tabs.insertBefore(comp, tabs.firstChild);
    }
    var calc = document.getElementById('tab-calculator'); if (calc) calc.style.display = 'none';
    return true;
  }
  var n = 0, t = setInterval(function () { if (run() || ++n > 60) clearInterval(t); }, 250);
})();

/* v3: بديل موحّد لأي صورة مكسورة في أي مكان في التطبيق — بلوك «الصور قريباً» بدون تكرار المحاولة */
(function () {
  'use strict';
  window.coImgFall = window.coImgFall || function (el) {
    /* ١٢٠٥ (١٠:٤٨م): صورة من غير src مش «باينة» — دي لسه مجاتش. ممنوع نستبدلها بـ«الصور قريباً»
       وإلا الكارت بيفضل من غير صورة للأبد حتى بعد ما الصور توصل. */
    if (!el) return;
    var _s = el.getAttribute ? (el.getAttribute('src') || '') : '';
    if (!String(_s).trim()) { try { el.style.visibility = 'hidden'; } catch (e) {} return; }
    if (el.__fb) return; el.__fb = 1; try { el.onerror = null; } catch (e) {}
    var d = document.createElement('div');
    d.style.cssText = 'margin:8px;padding:26px 10px;text-align:center;background:#0f1f35;border:1px dashed #c9a24a66;border-radius:12px;color:#cbd5e1;font-weight:800;font-size:13px';
    d.textContent = ' الصور قريباً';
    if (el.parentNode) el.parentNode.replaceChild(d, el);
  };
  document.addEventListener('error', function (e) { var t = e.target; if (t && t.tagName === 'IMG') window.coImgFall(t); }, true);
})();
;
/* ==== storage-fix.js?v=411 ==== */
/* storage-fix.js — staging only (v366).
   Problem: the owner's browser keeps abuelhamd_properties in localStorage with inline
   base64 images (~6.8 MB). Saving fails on quota, and every push re-sends those base64
   images to the cloud even after they were uploaded.
   What this does, once, on load, for a signed-in admin session:
   1. reads the cloud copy (public_kv) and collects every storage URL it already has;
   2. for each local base64 image, decodes it, hashes it, and finds the cloud URL whose
      bytes hash the same — so a photo is only ever replaced by its own uploaded copy;
   3. replaces one image at a time and saves after each one (resumable: a cut connection
      picks up where it stopped; a second run finds nothing to do);
   4. never touches an image with no verified cloud match, and never deletes an ad;
   5. removes two local keys only when the cloud holds a byte-identical copy of them.
   Counters: window.__storageFix. */
(function () {
  var URL_ = (typeof SUPABASE_URL !== 'undefined') ? SUPABASE_URL : 'https://ddjdejmzuucdbsprigbz.supabase.co';
  var KEY = (typeof SUPABASE_ANON_KEY !== 'undefined') ? SUPABASE_ANON_KEY : 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var PROPS = 'abuelhamd_properties';
  var DUPES = ['abuelhamd_pending_archive_20261206', 'abuelhamd_image_backups'];
  var CAP = 40;            // images per run
  var BUSY = false;

  function bytes() {
    var n = 0;
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); n += k.length + (localStorage.getItem(k) || '').length; } } catch (_) {}
    return n;
  }
  function isB64(s) { return typeof s === 'string' && s.indexOf('data:image') === 0; }
  async function sha(buf) {
    var d = await crypto.subtle.digest('SHA-256', buf);
    return Array.prototype.map.call(new Uint8Array(d), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  function b64ToBuf(s) {
    var b = atob(s.slice(s.indexOf(',') + 1)), u = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return u.buffer;
  }
  async function getJson(url) {
    var r = await fetch(url, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY }, cache: 'no-store' });
    if (!r.ok) throw new Error('kv ' + r.status);
    return r.json();
  }
  function save(list) {
    try { localStorage.setItem(PROPS, JSON.stringify(list)); } catch (e) { return false; }
    try { if (typeof cloudDirtyAdd === 'function') cloudDirtyAdd(PROPS); } catch (_) {}
    try { if (typeof cloudFlushAll === 'function') cloudFlushAll(); } catch (_) {}
    return true;
  }


  async function uploadLocal(dataUrl) {
    var blob = await (await fetch(dataUrl)).blob();
    if (!blob || !blob.size) throw new Error('empty');
    var ext = /png/.test(blob.type) ? 'png' : (/webp/.test(blob.type) ? 'webp' : 'jpg');
    var name = 'mig-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
    var r = await fetch(URL_ + '/storage/v1/object/listing-photos/' + name, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': blob.type || 'image/jpeg', 'x-upsert': 'true' },
      body: blob
    });
    if (!r.ok) throw new Error('upload ' + r.status);
    var pub = URL_ + '/storage/v1/object/public/listing-photos/' + name;
    var g = await fetch(pub, { cache: 'no-store' });
    if (!g.ok) throw new Error('verify ' + g.status);
    var back = await g.arrayBuffer();
    if (back.byteLength !== blob.size) throw new Error('size ' + back.byteLength + '/' + blob.size);
    st.uploaded = (st.uploaded || 0) + 1;
    return pub;
  }
  async function run() {
    if (BUSY) return window.__storageFix;
    BUSY = true;
    var st = window.__storageFix = { before: bytes(), replaced: 0, kept: 0, failed: 0, dupesRemoved: 0, done: false, cloudUrls: 0 };
    try {
      var rows = await getJson(URL_ + '/rest/v1/public_kv?select=value&key=eq.' + PROPS);
      var cloud = (rows && rows[0] && rows[0].value) || [];
      var urls = [];
      cloud.forEach(function (a) {
        ['images', 'imgOrig', 'imgOk'].forEach(function (f) {
          (a[f] || []).forEach(function (x) { if (typeof x === 'string' && x.indexOf('/storage/v1/object/public/') > -1 && urls.indexOf(x) < 0) urls.push(x); });
        });
      });
      st.cloudUrls = urls.length;
      var hashMap = {};                    // sha256 -> url, filled lazily
      async function urlHash(u) {
        if (hashMap[u]) return hashMap[u];
        try {
          var g = await fetch(u, { cache: 'no-store' });
          if (!g.ok) return (hashMap[u] = null);
          return (hashMap[u] = await sha(await g.arrayBuffer()));
        } catch (_) { return (hashMap[u] = null); }
      }
      var list = null;
      try { list = JSON.parse(localStorage.getItem(PROPS) || 'null'); } catch (_) { list = null; }
      if (!Array.isArray(list)) { st.done = 'no-local-copy'; return st; }
      var work = 0;
      for (var i = 0; i < list.length; i++) {
        var ad = list[i]; if (!ad) continue;
        for (var fi = 0; fi < 3; fi++) {
          var fld = fi === 0 ? 'images' : (fi === 1 ? 'imgOrig' : 'imgOk');
          var arr = ad[fld]; if (!Array.isArray(arr)) continue;
          for (var j = 0; j < arr.length; j++) {
            if (!isB64(arr[j])) continue;
            if (work >= CAP) { st.done = 'cap'; return st; }
            work++;
            var mine;
            try { mine = await sha(b64ToBuf(arr[j])); } catch (e) { st.failed++; continue; }
            var hit = null;
            for (var u = 0; u < urls.length; u++) {
              if ((await urlHash(urls[u])) === mine) { hit = urls[u]; break; }
            }
            if (!hit) {
              // no cloud copy yet: upload it ourselves, verify, then replace
              try {
                hit = await uploadLocal(arr[j]);
                if (!hit) { st.kept++; continue; }
              } catch (e) { st.failed++; continue; }
            }
            arr[j] = hit;
            if (save(list)) st.replaced++; else { arr[j] = null; st.failed++; }
          }
        }
      }
      // legacy keys: remove only a byte-identical cloud copy
      for (var d = 0; d < DUPES.length; d++) {
        var k = DUPES[d], loc = null;
        try { loc = localStorage.getItem(k); } catch (_) {}
        if (!loc) continue;
        try {
          var rr = await getJson(URL_ + '/rest/v1/public_kv?select=value&key=eq.' + encodeURIComponent(k));
          if (!rr || !rr[0]) continue;
          if (JSON.stringify(rr[0].value) === loc) { localStorage.removeItem(k); st.dupesRemoved++; }
        } catch (_) {}
      }
      st.after = bytes();
      st.savedMB = Math.round((st.before - st.after) / 104857.6) / 10;
      st.done = true;
      return st;
    } catch (e) {
      st.error = String(e && e.message).slice(0, 120);
      return st;
    } finally { BUSY = false; }
  }

  window.__storageFixRun = run;
  setTimeout(function () {
    try {
      var t = (typeof cloudToken === 'function') ? cloudToken() : (window.cloudGetToken ? window.cloudGetToken() : null);
      if (!t || typeof t.then !== 'function') return;
      t.then(function (tok) { if (tok) run(); });
    } catch (_) {}
  }, 5000);
})();
