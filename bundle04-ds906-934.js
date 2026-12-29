/* ==== maprpc.js?v=1000 ==== */
/* Map data loader: city-map vector data is served by a rate-limited database function, not by public files. */
(function(){
  var URL_='https://ddjdejmzuucdbsprigbz.supabase.co', KEY='sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE'; window.__SPK=KEY;
  /* staging v64: map_get_stage (limits higher, own hit log) + cache once per phone (memory + IndexedDB, 24h) + clear rate_limited flag. Live maprpc.js is untouched. */
  var MEM={}, TTL=86400000, IDB=null;
  function idb(){ if(IDB) return IDB; IDB=new Promise(function(res){ try{ var q=indexedDB.open('spmap_stage',1); q.onupgradeneeded=function(){q.result.createObjectStore('k');}; q.onsuccess=function(){res(q.result);}; q.onerror=function(){res(null);}; }catch(e){res(null);} }); return IDB; }
  function idbGet(k){ return idb().then(function(db){ if(!db) return undefined; return new Promise(function(res){ try{ var r=db.transaction('k').objectStore('k').get(k); r.onsuccess=function(){ var v=r.result; res(v&&Date.now()-v.t<TTL?v.d:undefined); }; r.onerror=function(){res(undefined);}; }catch(e){res(undefined);} }); }); }
  function idbPut(k,d){ idb().then(function(db){ if(!db) return; try{ db.transaction('k','readwrite').objectStore('k').put({t:Date.now(),d:d},k); }catch(e){} }); }
  function net(key){
    /* v450: مفيش مهلة كانت على الطلب — طلب معلّق كان بيقفل الشريحة للأبد من غير أي رسالة.
       بقى ١٥ ثانية وبعدها خطأ 'timeout' عشان الطبقة تعيد المحاولة. */
    var _ac = (typeof AbortController === 'function') ? new AbortController() : null;
    var _to = setTimeout(function(){ try { if (_ac) _ac.abort(); } catch(e){} }, 15000);
    return fetch(URL_+'/rest/v1/rpc/map_get_stage',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify({p_key:key}),signal:_ac?_ac.signal:undefined})
      .finally(function(){ clearTimeout(_to); })
      .then(function(r){ if(!r.ok) return r.text().then(function(t){ throw new Error(/rate_limited/.test(t)?'rate_limited':'map '+r.status); }); return r.json(); })
      .then(function(d){ if(d===null) throw new Error('nokey'); return d; });
  }
  window.SPMapGet=function(u){
    var m=/([^\/]+)\.json(\?.*)?$/.exec(String(u)); if(!m) return Promise.reject(new Error('bad key'));
    var key=m[1]; if(MEM[key]) return MEM[key];
    MEM[key]=idbGet(key).then(function(v){ if(v!==undefined) return v; return net(key).then(function(d){ idbPut(key,d); return d; }); })
      .catch(function(e){ delete MEM[key]; if(String(e&&e.message)==='rate_limited') window.__mapLimited=true; throw e; });
    return MEM[key];
  };
})();

/* Plot-level zone data (adz): served only to a signed-in admin (cloud login). Same-tab session is reused; otherwise a sign-in box appears. */
(function(){
  var URL_='https://ddjdejmzuucdbsprigbz.supabase.co', KEY=window.__SPK, SK='abuelhamd_cloud_auth', EMAIL='admin@sohag-new.app';
  if(window.__mgrOk!==1){try{sessionStorage.removeItem(SK);}catch(e){}} /* admin session never survives a page load: the password is asked again every time */
  function getA(){try{return JSON.parse(sessionStorage.getItem(SK)||'null');}catch(e){return null;}}
  function setA(a){try{sessionStorage.setItem(SK,JSON.stringify(a));}catch(e){}}
  function auth(grant,body){return fetch(URL_+'/auth/v1/token?grant_type='+grant,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){if(!r.ok)throw new Error('auth '+r.status);return r.json();}).then(function(d){var a={access_token:d.access_token,refresh_token:d.refresh_token,expires_at:Date.now()+(d.expires_in||3600)*1000};setA(a);return a;});}
  function ask(){return new Promise(function(res,rej){
    var d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:2147483647;background:rgba(5,10,20,.96);display:flex;align-items:center;justify-content:center;direction:rtl;font-family:Cairo,sans-serif;padding:20px';
    d.innerHTML='<div style="background:#0b1626;border:1px solid #c9a24a;border-radius:16px;padding:20px;max-width:340px;width:100%;color:#fff;text-align:center"><div style="font-weight:900;color:#e6c36a;font-size:18px;margin-bottom:6px">تسجيل دخول الإدارة</div><div style="font-size:13px;color:#cbd5e1;margin-bottom:10px">بيانات القطع للإدارة فقط. اكتب باسورد السحابة.</div><input id="spAdP" type="password" autocomplete="current-password" style="width:100%;padding:10px;border-radius:10px;border:1px solid #334;background:#10203a;color:#fff;margin-bottom:8px"><div id="spAdE" style="color:#f87171;font-size:12px;min-height:16px"></div><button id="spAdG" style="background:#e6c36a;color:#0b1626;font-weight:900;border:0;border-radius:12px;padding:10px 26px;margin:4px">دخول</button><button id="spAdX" style="background:transparent;color:#94a3b8;border:0;padding:10px">إلغاء</button></div>';
    document.body.appendChild(d);
    d.querySelector('#spAdX').onclick=function(){d.remove();rej(new Error('login cancelled'));};
    d.querySelector('#spAdG').onclick=function(){var p=d.querySelector('#spAdP').value;auth('password',{email:EMAIL,password:p}).then(function(a){d.remove();res(a.access_token);}).catch(function(){d.querySelector('#spAdE').textContent='الباسورد غلط';});};
  });}
  function tok(){var a=getA();
    if(a&&a.access_token&&a.expires_at-60000>Date.now())return Promise.resolve(a.access_token);
    if(a&&a.refresh_token)return auth('refresh_token',{refresh_token:a.refresh_token}).then(function(x){return x.access_token;}).catch(ask);
    return ask();}
  window.SPAdminToken=tok; window.SPAdminHas=function(){var a=getA();return !!(a&&a.refresh_token);};
  var P=null;
  window.SPAdz=function(){ if(P)return P; P=tok().then(function(t){return fetch(URL_+'/rest/v1/rpc/adz_get',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:'{}'});}).then(function(r){if(!r.ok)throw new Error('adz '+r.status);return r.json();}).catch(function(e){P=null;throw e;}); return P; };
})();
;
/* ==== adminin.js?v=411 ==== */
/* Hidden admin entry inside the regular app. Nothing is added to the page until the owner opens his private link (secret in the URL fragment) and signs in with the cloud password. */
(function(){
  var taps=0,t0=0,box=null;
  function css(){if(document.getElementById('spAdmCss'))return;var s=document.createElement('style');s.id='spAdmCss';s.textContent='#spAdmFab{position:fixed;left:10px;top:70px;z-index:99990;background:#059669;color:#fff;font-weight:900;font-size:13px;border:0;border-radius:999px;padding:9px 14px;box-shadow:0 4px 14px #0008;font-family:Cairo,sans-serif}#spAdmMenu{position:fixed;left:10px;top:112px;z-index:99991;background:#0b1626;border:1px solid #c9a24a;border-radius:14px;padding:8px;min-width:210px;direction:rtl;font-family:Cairo,sans-serif;box-shadow:0 8px 24px #000a}#spAdmMenu button,#spAdmMenu a{display:block;width:100%;text-align:right;color:#fff;background:#13233b;border:1px solid #c9a24a44;border-radius:10px;padding:11px 12px;margin:5px 0;font-weight:800;font-size:14px;text-decoration:none}#spAdmMenu .first{background:#059669;border-color:#059669}';document.head.appendChild(s);}
  function frameBox(){
    var o=document.getElementById('spAdmPanel');
    if(!o){o=document.createElement('div');o.id='spAdmPanel';o.style.cssText='position:fixed;inset:0;z-index:99995;background:#0b1626;display:flex;flex-direction:column';
      o.innerHTML='<div style="display:flex;align-items:center;gap:10px;padding:8px 12px;background:#0f1d33;border-bottom:1px solid #c9a24a55"><button type="button" id="spAdmBack" style="background:#1d3354;color:#e6c36a;font-weight:800;border:1px solid #c9a24a66;border-radius:10px;padding:7px 12px;font-family:Cairo,sans-serif">⬅ رجوع للتطبيق</button><b style="color:#e6c36a;font-family:Cairo,sans-serif">لوحة النشر</b></div><iframe id="spAdmFrame" style="flex:1;border:0;width:100%" src="../panel/index.html?embed=1"></iframe>';
      document.body.appendChild(o);o.querySelector('#spAdmBack').onclick=function(){o.style.display='none';};}
    o.style.display='flex';
  }
  function menu(){
    if(document.getElementById('spAdmMenu')){document.getElementById('spAdmMenu').remove();return;}
    var m=document.createElement('div');m.id='spAdmMenu';
    m.innerHTML='<button type="button" class="first" id="spM1">📢 لوحة النشر (صور وبوستات)</button><a href="mgr-k7d2/" target="_blank">⚙️ صفحة الإدارة الكاملة</a><button type="button" id="spM3">🚪 خروج الإدارة</button>';
    document.body.appendChild(m);
    m.querySelector('#spM1').onclick=function(){m.remove();frameBox();};
    m.querySelector('#spM3').onclick=function(){try{sessionStorage.removeItem('abuelhamd_cloud_auth');}catch(e){}window.__spAdminOk=false;m.remove();var f=document.getElementById('spAdmFab');if(f)f.remove();var p=document.getElementById('spAdmPanel');if(p)p.remove();};
  }
  function show(){window.__spAdminOk=true;css();if(document.getElementById('spAdmFab'))return;var b=document.createElement('button');b.id='spAdmFab';b.type='button';b.textContent='🛠 الإدارة';b.onclick=menu;document.body.appendChild(b);}
  function login(){ if(!window.SPAdminToken)return; try{sessionStorage.removeItem('abuelhamd_cloud_auth');}catch(e){} window.SPAdminToken().then(function(){show();menu();}).catch(function(){}); }
  var HASH='1aed439b1455365dde4940d0fdeb36aad3ba51a1a409663230defd619754b932';
  function sha(t){return crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)).then(function(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return ('0'+x.toString(16)).slice(-2);}).join('');});}
  function check(){
    var m=/[#&]adm=([A-Za-z0-9_\-]{16,64})/.exec(location.hash||''); if(!m)return;
    var v=m[1]; try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}
    sha(v).then(function(x){ if(x===HASH)login(); });
  }
  window.addEventListener('load',function(){check();if(window.SPAdminHas&&window.SPAdminHas())show();});
  window.addEventListener('hashchange',check);

  /* long press (5 s) on the logo: no visual hint; short taps and short presses do nothing extra */
  function bindLP(){
    var b=document.querySelector('button[onclick="handleAppLogoAdminTrigger()"]'); if(!b||b.__lp)return !!b; b.__lp=true;
    b.style.webkitTouchCallout='none'; b.style.webkitUserSelect='none'; b.style.userSelect='none'; b.style.touchAction='manipulation';
    var tm=null,sx=0,sy=0,fired=false;
    function stop(){if(tm){clearTimeout(tm);tm=null;}}
    b.addEventListener('pointerdown',function(e){fired=false;sx=e.clientX;sy=e.clientY;stop();tm=setTimeout(function(){tm=null;fired=true;login();},5000);});
    ['pointerup','pointercancel','pointerleave'].forEach(function(n){b.addEventListener(n,stop);});
    b.addEventListener('pointermove',function(e){if(Math.abs(e.clientX-sx)>12||Math.abs(e.clientY-sy)>12)stop();});
    b.addEventListener('contextmenu',function(e){e.preventDefault();});
    b.addEventListener('selectstart',function(e){e.preventDefault();});
    b.addEventListener('dragstart',function(e){e.preventDefault();});
    b.addEventListener('click',function(e){if(fired){fired=false;e.preventDefault();e.stopImmediatePropagation();}},true);
    return true;
  }
  window.addEventListener('load',function(){var k=0,iv=setInterval(function(){if(bindLP()||++k>20)clearInterval(iv);},400);});
})();
;
/* ==== citymap.js?v=415 ==== */
// عارض خريطة مدينة سوهاج الجديدة داخل التطبيق (Canvas) — بيانات متجهة محوّلة من ملف الـ DWG
(function () {
  var BASE = '/stage-mock1/citymap-gis/';
  var host, cv, ctx, meta, overview, chunks = {}, loading = {}, pal = [];
  var view = { x: 0, y: 0, s: 0.02 }; // x,y = مركز الشاشة بالمتر (نسبةً لنقطة الأصل)، s = بكسل لكل متر
  var minS = 0.01, maxS = 12, dpr = 1, raf = 0, ready = false, started = false, drag = null, pointers = {}, pinch = null;

  function fixColor(c) { var n = parseInt(c.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return (r + g + b < 120) ? '#d0d0d0' : c; }
  function decode(rec, start) { // [ci, dx,dy,...] بوحدة 0.1 متر
    var pts = [], x = 0, y = 0, minx = 1e12, miny = 1e12, maxx = -1e12, maxy = -1e12;
    for (var i = start; i < rec.length; i += 2) { x += rec[i]; y += rec[i + 1]; var mx = x / 10, my = y / 10; pts.push(mx, my); if (mx < minx) minx = mx; if (mx > maxx) maxx = mx; if (my < miny) miny = my; if (my > maxy) maxy = my; }
    return { c: pal[rec[0]], p: pts, b: [minx, miny, maxx, maxy] };
  }
  function prep(data) {
    var f = (data.f || []).map(function (r) { return decode(r, 1); });
    var t = (data.t || []).map(function (r) { return { s: r[0], x: r[1] / 10, y: r[2] / 10, h: r[3] / 10, r: r[4], c: pal[r[5]], al: r[6] }; });
    return { f: f, t: t };
  }
  function getJSON(u) { var v = u + (u.indexOf('?') < 0 ? '?v=9905' : '&v=9905'); function once() { return fetch(v, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }); } return once().catch(function () { return once(); }); }

  function resize() {
    if (!cv) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    var W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    cv.style.width = '100%'; cv.style.height = '100%';
    draw();
  }
  function w2sx(x) { return (x - view.x) * view.s + host.clientWidth / 2; }
  function w2sy(y) { return (view.y - y) * view.s + host.clientHeight / 2; }
  function visibleRect() {
    var w = host.clientWidth / view.s, h = host.clientHeight / view.s;
    return [view.x - w / 2, view.y - h / 2, view.x + w / 2, view.y + h / 2];
  }
  function request() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; draw(); }); }

  function needChunks(r) {
    if (view.s < 0.45 || !meta) return [];
    var C = meta.cell, out = [], x0 = Math.max(0, Math.floor(r[0] / C)), x1 = Math.min(meta.nx - 1, Math.floor(r[2] / C)), y0 = Math.max(0, Math.floor(r[1] / C)), y1 = Math.min(meta.ny - 1, Math.floor(r[3] / C));
    for (var i = x0; i <= x1; i++) for (var j = y0; j <= y1; j++) { var k = i + '_' + j; if (meta.cells.indexOf(k) !== -1) out.push(k); }
    return out;
  }
  function loadChunk(k) {
    if (chunks[k] || loading[k]) return;
    loading[k] = true;
    getJSON(BASE + 'c/' + k + '.json').then(function (d) { chunks[k] = prep(d); loading[k] = false; request(); }).catch(function () { loading[k] = false; });
  }

  function drawFeatures(list, r, lw) {
    var byColor = {};
    for (var i = 0; i < list.length; i++) {
      var f = list[i], b = f.b;
      if (b[2] < r[0] || b[0] > r[2] || b[3] < r[1] || b[1] > r[3]) continue;
      (byColor[f.c] = byColor[f.c] || []).push(f);
    }
    ctx.lineWidth = lw; ctx.lineJoin = 'round';
    for (var c in byColor) {
      ctx.beginPath(); ctx.strokeStyle = fixColor(c);
      var arr = byColor[c];
      for (var k = 0; k < arr.length; k++) {
        var p = arr[k].p;
        if ((arr[k].b[2] - arr[k].b[0]) * view.s < 0.6 && (arr[k].b[3] - arr[k].b[1]) * view.s < 0.6) continue;
        ctx.moveTo(w2sx(p[0]), w2sy(p[1]));
        for (var m = 2; m < p.length; m += 2) ctx.lineTo(w2sx(p[m]), w2sy(p[m + 1]));
      }
      ctx.stroke();
    }
  }
  function drawTexts(list, r) {
    ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    for (var i = 0; i < list.length; i++) {
      var t = list[i], px = t.h * view.s;
      if (px < 5 || t.x < r[0] - 20 || t.x > r[2] + 20 || t.y < r[1] - 20 || t.y > r[3] + 20) continue;
      /* v207: التسميات ممنوع تغطي أرقام القطع — سقف صغير + تصغير وتخفيت مع التقريب */
      var fade = 1;
      if (view.s >= 2.2) { px = Math.min(px, 15); fade = 0.55; }
      else if (px > 26) px = 26;
      if (px > 26) px = 26;
      ctx.save(); ctx.globalAlpha = fade; ctx.translate(w2sx(t.x), w2sy(t.y)); if (t.r) ctx.rotate(-t.r * Math.PI / 180);
      ctx.font = '600 ' + px + 'px Cairo, Tahoma, sans-serif'; ctx.fillStyle = fixColor(t.c);
      if (!t.al) ctx.textAlign = 'left'; else ctx.textAlign = 'center';
      ctx.fillText(t.s, 0, -px * 0.4 * (t.al ? 0 : -1));
      ctx.restore();
    }
  }
  function draw() {
    if (!ctx || !host.clientWidth) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#05080f'; ctx.fillRect(0, 0, host.clientWidth, host.clientHeight);
    if (!ready) return;
    var r = visibleRect();
    drawFeatures(overview.f, r, view.s > 1.5 ? 1.2 : 1);
    var keys = needChunks(r);
    var lw = view.s > 3 ? 1.1 : 0.8;
    for (var i = 0; i < keys.length; i++) {
      var ch = chunks[keys[i]];
      if (!ch) { loadChunk(keys[i]); continue; }
      drawFeatures(ch.f, r, lw);
      if (view.s >= 1.2) drawTexts(ch.t, r);
    }
    var z = document.getElementById('cityMapZoomInfo'); if (z) z.textContent = 'المقياس: ' + (view.s < 0.45 ? 'عام' : view.s < 1.2 ? 'متوسط (قطع الأراضي)' : 'تفصيلي (أرقام القطع)');
  }

  function clampView() {
    if (!meta) return;
    view.s = Math.max(minS, Math.min(maxS, view.s));
    view.x = Math.max(-500, Math.min(meta.w + 500, view.x));
    view.y = Math.max(-500, Math.min(meta.h + 500, view.y));
  }
  function fit() {
    if (!meta || !host.clientWidth) return;
    var fw = host.clientWidth / meta.w, fh = host.clientHeight / meta.h;
    /* 1102: على الديسكتوب الخريطة تاخد العرض المتاح (cover) مش شريط رفيع في فراغ أسود */
    view.s = (host.clientWidth >= 640 ? Math.max(fw, fh) : Math.min(fw, fh)) * 0.95;
    minS = Math.min(fw, fh) * 0.8;
    view.x = meta.w / 2; view.y = meta.h / 2;
    if (overview && overview.f && overview.f.length) {
      var sx = 0, sy = 0, n = 0;
      for (var i = 0; i < overview.f.length; i++) { var b = overview.f[i].b; if (!b) continue; sx += (b[0] + b[2]) / 2; sy += (b[1] + b[3]) / 2; n++; }
      if (n) { view.x = sx / n; view.y = sy / n; }
    }
    request();
  }
  function zoomAt(sx, sy, factor) {
    var wx = (sx - host.clientWidth / 2) / view.s + view.x, wy = view.y - (sy - host.clientHeight / 2) / view.s;
    view.s = Math.max(minS, Math.min(maxS, view.s * factor));
    view.x = wx - (sx - host.clientWidth / 2) / view.s; view.y = wy + (sy - host.clientHeight / 2) / view.s;
    clampView(); request();
  }
  function pos(e) { var b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; }

  function bind() {
    cv.style.touchAction = 'none';
    cv.addEventListener('pointerdown', function (e) { cv.setPointerCapture(e.pointerId); pointers[e.pointerId] = pos(e); if (Object.keys(pointers).length === 2) { var a = Object.values(pointers); pinch = { d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) }; } });
    cv.addEventListener('pointermove', function (e) {
      if (!pointers[e.pointerId]) return;
      var p = pos(e), old = pointers[e.pointerId]; pointers[e.pointerId] = p;
      var ids = Object.keys(pointers);
      if (ids.length >= 2 && pinch) {
        var a = Object.values(pointers), d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y);
        if (pinch.d > 0) zoomAt((a[0].x + a[1].x) / 2, (a[0].y + a[1].y) / 2, d / pinch.d);
        pinch.d = d;
      } else {
        view.x -= (p.x - old.x) / view.s; view.y += (p.y - old.y) / view.s; clampView(); request();
      }
    });
    function up(e) { delete pointers[e.pointerId]; if (Object.keys(pointers).length < 2) pinch = null; }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', function (e) { e.preventDefault(); var p = pos(e); zoomAt(p.x, p.y, e.deltaY < 0 ? 1.25 : 0.8); }, { passive: false });
    cv.addEventListener('dblclick', function (e) { var p = pos(e); zoomAt(p.x, p.y, 2); });
    window.addEventListener('resize', resize);
    if (window.ResizeObserver) { try { new ResizeObserver(function () { resize(); }).observe(host); } catch (e) { } }
  }

  window.cityMapInit = function () {
    host = document.getElementById('cityMapCanvasHost');
    if (!host) return;
    if (started) { resize(); return; }
    started = true;
    cv = document.createElement('canvas'); cv.style.display = 'block'; host.appendChild(cv); ctx = cv.getContext('2d');
    bind(); resize();
    var st = document.getElementById('cityMapStatus'); if (st) st.textContent = 'جاري تحميل الخريطة...';
    Promise.all([getJSON(BASE + 'meta.json'), getJSON(BASE + 'overview.json')]).then(function (res) {
      meta = res[0]; pal = meta.pal; overview = prep(res[1]); ready = true;
      if (st) st.style.display = 'none';
      fit(); resize();
    }).catch(function () { if (st) st.textContent = 'تعذر تحميل الخريطة. تأكد من الاتصال وأعد المحاولة.'; started = false; });
  };
  /* ١٥ ديسمبر: إعادة قياس صلبة — بتقيس بالمستطيل الفعلي، بتثبت مقاس الكانفس بالبكسل
     (مش نسبة مئوية)، وبتحافظ على نفس نقطة العالم في منتصف الشاشة بعد أي تغيير مقاس. */
  window.cityMapResizeHard = function () {
    if (!cv || !host) return;
    var r = host.getBoundingClientRect();
    var w = Math.round(r.width), h = Math.round(r.height);
    if (!w || !h) { setTimeout(function () { window.cityMapResizeHard(); }, 120); return; }
    var cx = view.x, cy = view.y;                 // نقطة العالم في المنتصف قبل التغيير
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    view.x = cx; view.y = cy;
    clampView(); draw();
  };
  window.cityMapZoom = function (f) { zoomAt(host.clientWidth / 2, host.clientHeight / 2, f); };
  window.cityMapReset = function () { fit(); };
  window.cityMapResize = function () { if (window.cityMapResizeHard) window.cityMapResizeHard(); else resize(); };
})();
;
/* ==== chat-ds487.js?v=42 ==== */
/* سوهاج: شات العملاء + عدادات الزوار والتحميلات (Supabase) */
(function () {
  'use strict';
  var SB_URL = 'https://ddjdejmzuucdbsprigbz.supabase.co';
  var SB_KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var LS = window.localStorage, SS = window.sessionStorage;
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
  }
  function lget(k, d) { try { var v = LS.getItem(k); return v === null ? d : v; } catch (_) { return d; } }
  function lset(k, v) { try { LS.setItem(k, v); } catch (_) {} }

  var visitorId = lget('sohag_vid', null) || (function () { var v = uuid(); lset('sohag_vid', v); return v; })();
  var sessionId = lget('sohag_chat_sid', null) || (function () { var v = uuid(); lset('sohag_chat_sid', v); return v; })();
  var sb = null;
  function client() {
    if (sb) return sb;
    if (typeof supabase === 'undefined' || !supabase.createClient) return null;
    sb = supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    return sb;
  }
  function rpc(name, args) {
    var c = client(); if (!c) return Promise.resolve({ error: 'no client' });
    return c.rpc(name, args).then(function (r) { if (r.error) console.warn('rpc', name, r.error); return r; }).catch(function (e) { console.warn('rpc fail', name, e); return { error: e }; });
  }

  /* ===== عدادات الزوار والتحميلات ===== */
  function appSource() {
    try {
      if (document.referrer && document.referrer.indexOf('android-app://') === 0) return 'apk';
      if (window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches) || navigator.standalone) return 'pwa';
    } catch (_) {}
    return 'web';
  }
  function trackAll() {
    var src = appSource();
    if (!SS.getItem('sohag_visit_tracked')) { SS.setItem('sohag_visit_tracked', '1'); rpc('track', { p_kind: 'visit', p_visitor: visitorId, p_source: src }); }
    if (!lget('sohag_first_open', null)) {
      rpc('track', { p_kind: 'first_open', p_visitor: visitorId, p_source: src }).then(function (r) { if (!r.error) lset('sohag_first_open', String(Date.now())); });
    }
    window.addEventListener('appinstalled', function () { rpc('track', { p_kind: 'install', p_visitor: visitorId, p_source: 'pwa' }); });
  }
  function fmt(n) { return Number(n || 0).toLocaleString('ar-EG'); }
  function refreshStats() {
    var strip = document.getElementById('adminStatsStrip'); if (!strip || strip.classList.contains('hidden')) return;
    rpc('app_stats', {}).then(function (r) {
      var d = r && r.data; if (!d) return;
      var set = function (id, v) { var e = document.getElementById(id); if (e) e.textContent = fmt(v); };
      set('statVisitors', d.visitors); set('statInstalls', d.installs); set('statOpens', d.page_opens);
      set('statFirstOpens', d.first_opens); set('statChats', d.chats); set('statRequests', d.requests); set('statToday', d.visitors_today);
    });
  }
  window.refreshAppStats = refreshStats;
  setInterval(refreshStats, 30000);
  var _apply = window.applyViewModeUI;
  if (typeof _apply === 'function') {
    window.applyViewModeUI = function () { var r = _apply.apply(this, arguments); setTimeout(refreshStats, 50); return r; };
  }

  /* ===== أدوات اللغة العربية ===== */
  function norm(s) {
    s = String(s || '').toLowerCase();
    s = s.replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
    s = s.replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); }).replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); });
    return s;
  }
  var CATS = [
    ['lands', 'الأراضي', /ارض|اراضي|قطعه|قطع/],
    ['compounds', 'وحدات الكمبوندات', /كمبوند|كمبواند|compound/],
    ['apartments', 'الوحدات السكنية', /شقه|شقق|وحده|وحدات|سكني|دور/],
    ['houses', 'المنازل والفيلات', /فيلا|فيلات|منزل|بيت|منازل|عماره/],
    ['malls', 'المولات والمحلات', /مول|محل|محلات|تجاري|مكتب|اداري/],
    ['factories', 'المصانع والمخازن', /مصنع|مصانع|مخزن|مخازن/]
  ];
  function detectCat(t) { for (var i = 0; i < CATS.length; i++) if (CATS[i][2].test(t)) return CATS[i]; return null; }
  function catLabel(id) { for (var i = 0; i < CATS.length; i++) if (CATS[i][0] === id) return CATS[i][1]; return null; }
  function parseBudget(t) {
    var m = t.match(/(\d+(?:[.,]\d+)?)\s*(مليون|م\b|الف|الاف|k)/);
    if (m) { var n = parseFloat(m[1].replace(',', '.')); return /مليون|^م$/.test(m[2]) ? n * 1e6 : n * 1e3; }
    if (/(\d+)\s*(?:ج|جنيه)/.test(t)) return parseFloat(RegExp.$1);
    if (/(?:ميزانيه|ميزانيتي|سعر|بحدود|حوالي|في حدود|اقصي|لحد|حد اقصي)\D{0,12}(\d{5,9})/.test(t)) return parseFloat(RegExp.$1);
    if (/\b(\d{6,9})\b/.test(t)) return parseFloat(RegExp.$1);
    return null;
  }
  function parseArea(t) {
    var m = t.match(/(\d{2,4})\s*(?:متر|م2|م²|م\b)/); if (m) return parseFloat(m[1]);
    return null;
  }
  function parseLoc(t) {
    var m = t.match(/مجاور[هة]?\s*(\d+)/); if (m) return 'مجاوره ' + m[1];
    return null;
  }
  function parsePhone(t) {
    var s = String(t || '')
      .replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); })
      .replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); })
      .replace(/[^\d+]/g, '');
    var m = s.match(/(?:\+?20|0020|0)?1[0125]\d{8}/);
    if (!m) return null;
    var d = m[0].replace(/^\+?20/, '').replace(/^0020/, '').replace(/^0/, '');
    return d.length === 10 ? '0' + d : null;
  }
  function money(n) { return fmt(n) + ' ج.م'; }

  /* ===== بيانات العروض (للعرض العام فقط، بدون الرقم السري ولا رقم المالك) ===== */
  function listings() {
    var arr = (typeof properties !== 'undefined' && Array.isArray(properties) && properties.length) ? properties : (Array.isArray(window.__props) ? window.__props : []);
    return arr.filter(function (p) { return p && !p.hidden; });
  }
  function pubText(p) { return norm([p.title, p.location, p.subcategory, p.notes, p.paymentStatus].join(' ')); }
  function search(q) {
    var t = norm(q);
    var cat = detectCat(t), budget = parseBudget(t), area = parseArea(t), loc = parseLoc(t);
    var all = listings().filter(function (p) { return !p.sold; });
    var res = all.filter(function (p) {
      if (cat && p.category !== cat[0]) return false;
      if (budget && p.totalPrice && Number(p.totalPrice) > budget * 1.1) return false;
      if (area && p.area && (Number(p.area) < area * 0.8 || Number(p.area) > area * 1.25)) return false;
      if (loc && pubText(p).indexOf(loc) < 0) return false;
      return true;
    });
    if (area && !res.length) {
      var pool2 = cat ? all.filter(function (p) { return p.category === cat[0]; }) : all;
      res = pool2.filter(function (p) { return Number(p.area) > 0; })
        .sort(function (a, b) { return Math.abs(Number(a.area) - area) - Math.abs(Number(b.area) - area); }).slice(0, 3);
      return { cat: cat, budget: budget, area: area, loc: loc, results: res, pool: all, nearArea: true };
    }
    return { cat: cat, budget: budget, area: area, loc: loc, results: res, pool: all };
  }
  function cardData(p) {
    var bits = [];
    if (p.paymentStatus) bits.push(p.paymentStatus);
    var c = p.compoundDetails || p.apartmentDetails;
    if (c && c.delivery) bits.push('الاستلام: ' + c.delivery);
    var rm = /(\d+)\s*(?:غرف|غرفة)/.exec(String(p.title || '') + ' ' + String(p.notes || ''));
    if (rm) bits.push('غرف: ' + rm[1]);
    if (p.installments4Info && typeof p.installments4Info === 'object' && p.installments4Info.years) bits.push('تقسيط ' + p.installments4Info.years + ' سنة');
    return { id: p.id, title: p.title, line: [p.location, p.area ? p.area + ' م²' : ''].filter(Boolean).join(' • '), price: (window.priceVisible && window.priceVisible()) ? (p.totalPrice ? money(p.totalPrice) : '') : 'السعر متاح للعملاء المسجلين — اضغط للتسجيل', extra: bits.join(' • '), notes: (p.notes || '').slice(0, 110) };
  }

  /* ===== واجهة الشات ===== */
  var CSS = '#sc-fab{position:fixed;bottom:7px;left:12px;z-index:9990;width:44px;height:44px;border-radius:50%;background:#0f766e;color:#fff;border:2px solid #eab308;box-shadow:0 4px 12px rgba(0,0,0,.35);font-size:19px;cursor:pointer;display:flex;align-items:center;justify-content:center}'
    + '#sc-fab .sc-dot{position:absolute;top:-4px;right:-4px;background:#dc2626;color:#fff;font:700 11px Cairo,sans-serif;min-width:20px;height:20px;border-radius:10px;display:none;align-items:center;justify-content:center;padding:0 4px}'
    + '#sc-tease{position:fixed;bottom:74px;left:12px;z-index:9990;max-width:230px;background:#fff;color:#0f1f35;border-radius:14px;padding:10px 12px;font:700 13px Cairo,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.25);display:none;cursor:pointer}'
    + '#sc-panel{position:fixed;bottom:74px;left:12px;z-index:9991;width:min(380px,calc(100vw - 24px));height:min(560px,calc(100vh - 110px));background:#f8fafc;border-radius:18px;box-shadow:0 12px 40px rgba(0,0,0,.45);display:none;flex-direction:column;overflow:hidden;font-family:Cairo,sans-serif;direction:rtl}'
    + '#sc-panel.open{display:flex}'
    + '#sc-head{background:#0f1f35;color:#fff;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;border-bottom:3px solid #eab308}'
    + '#sc-head b{font-size:14px}#sc-head small{display:block;font-size:11px;color:#facc15;font-weight:600}#sc-close{background:none;border:0;color:#fff;font-size:20px;cursor:pointer}'
    + '#sc-msgs{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px}'
    + '.sc-m{max-width:88%;padding:8px 11px;border-radius:14px;font-size:13.5px;line-height:1.7;white-space:pre-wrap;word-break:break-word}'
    + '.sc-bot{background:#fff;border:1px solid #e2e8f0;color:#0f1f35;align-self:flex-start;border-top-right-radius:4px}'
    + '.sc-agent{background:#ecfdf5;border:1px solid #6ee7b7;color:#064e3b;align-self:flex-start;border-top-right-radius:4px}'
    + '.sc-me{background:#0f766e;color:#fff;align-self:flex-end;border-top-left-radius:4px}'
    + '.sc-who{font-size:10px;font-weight:800;opacity:.7;display:block;margin-bottom:1px}'
    + '.sc-card{background:#fff;border:1px solid #cbd5e1;border-right:4px solid #eab308;border-radius:12px;padding:9px 11px;align-self:flex-start;max-width:92%;font-size:12.5px;line-height:1.6;color:#0f1f35}'
    + '.sc-card b{display:block;font-size:13px}.sc-card .pr{color:#0f766e;font-weight:800;font-size:14px}.sc-card button{margin-top:6px;background:#0f1f35;color:#fff;border:0;border-radius:8px;padding:5px 10px;font:700 12px Cairo,sans-serif;cursor:pointer}'
    + '#sc-chips{display:flex;gap:6px;flex-wrap:wrap;padding:0 12px 8px}.sc-chip{background:#fff;border:1px solid #0f766e;color:#0f766e;border-radius:999px;padding:4px 10px;font:700 12px Cairo,sans-serif;cursor:pointer}'
    + '#sc-form{display:flex;gap:6px;padding:10px;border-top:1px solid #e2e8f0;background:#fff}'
    + '#sc-input{flex:1;border:1.5px solid #cbd5e1;border-radius:12px;padding:8px 10px;font:600 13.5px Cairo,sans-serif;outline:none;direction:rtl}#sc-input:focus{border-color:#0f766e}'
    + '#sc-send{background:#eab308;color:#0f1f35;border:0;border-radius:12px;padding:0 14px;font:800 13px Cairo,sans-serif;cursor:pointer}';

  var state = { msgs: [], lastAgentId: Number(lget('sohag_chat_last_agent', '0')), started: false, asked: false, pendingReqId: null, unread: 0, reqSent: false, awaitName: false };
  try { state.msgs = JSON.parse(lget('sohag_chat_msgs', '[]')) || []; } catch (_) { state.msgs = []; }
  state.reqSent = (function () {
    /* علامة "الطلب اتسجل" تنتهي: تتصفّر مع أي جلسة جديدة أو بعد 24 ساعة، أيهما أقرب */
    var _raw = String(lget('sohag_chat_reqsent', '') || '');
    var _p = _raw.split('|');
    if (_p.length !== 2 || _p[0] !== String(sessionId)) return false;
    var _ts = Number(_p[1]) || 0;
    return _ts > 0 && (Date.now() - _ts) < 86400000;
  })();
  state.haveContact = lget('sohag_chat_contact', '') === '1';

  /* ===== ذاكرة الجلسة: اللي البوت عرفه عن الزائر وميسألش فيه تاني ===== */
  var known = { name: null, phone: null, need: null, needLabel: null, budget: null, area: null, loc: null, interest: null, claimed: false, clarified: null };
  try {
    var _k = JSON.parse(lget('sohag_chat_known', '{}')) || {};
    for (var _kk in known) if (_k[_kk] != null) known[_kk] = _k[_kk];
  } catch (_) {}
  function saveKnown() { lset('sohag_chat_known', JSON.stringify(known)); }
  /* #23 (قرار المالك ٢٧ ديسمبر): ممنوع يتسجل طلب في client_requests قبل ما نعرف الاسم والرقم.
     الطلبات المعلّقة قايمة (مش طلب واحد) وبتتحفظ في المتصفح عشان مايضيعش طلب لو الزائر سأل عن أكتر من عرض. */
  function hasReqContact() { return !!(known.name && known.phone); }
  function pendingList() {
    if (!Array.isArray(state.pendingCreate)) {
      try { state.pendingCreate = JSON.parse(lget('sohag_chat_pending', '[]')) || []; } catch (_) { state.pendingCreate = []; }
      if (!Array.isArray(state.pendingCreate)) state.pendingCreate = [];
    }
    return state.pendingCreate;
  }
  function savePending() { try { lset('sohag_chat_pending', JSON.stringify(pendingList())); } catch (_) {} }
  function sameReq(a, b) {
    var ai = (a && a.p_details && a.p_details.property_id) || '', bi = (b && b.p_details && b.p_details.property_id) || '';
    if (ai && bi) return ai === bi;
    return String((a && a.p_need) || '') === String((b && b.p_need) || '');
  }
  function sendCreate(payload) {
    payload.p_name = known.name || null; payload.p_phone = known.phone || null;
    rpc('request_create', payload).then(function (r) {
      var ok = r && !r.error && r.data;
      addMsg({ s: 'agent', b: ok ? ('تم تسجيل طلبك برقم ' + r.data + '  فريق الأستاذ محمد هيتواصل معاك على ' + (known.phone || 'رقمك') + '.') : 'معلش، حصلت مشكلة في تسجيل الطلب عندنا — هبلغ فريق الأستاذ محمد فوراً وهيتواصل معاك.' }, true);
      scroll();
    });
  }
  function createRequest(payload) {
    if (!hasReqContact()) {
      var L = pendingList();
      for (var i = 0; i < L.length; i++) if (sameReq(L[i], payload)) return false;
      L.push(payload); savePending(); return false;
    }
    sendCreate(payload); return true;
  }
  function flushPendingCreate() {
    if (!hasReqContact()) return;
    var L = pendingList(); if (!L.length) return;
    state.pendingCreate = []; savePending();
    L.forEach(function (pl) { sendCreate(pl); });
  }
  function hasContext() {
    return !!(known.name || known.phone || known.need || known.budget || known.area || known.interest || known.claimed || state.haveContact || state.reqSent);
  }
  /* يسأل بس عن اللي لسه ناقص، مش عن حاجة يعرفها */
  function askName() { return 'اتشرف بالاسم  ممكن أعرف اسم حضرتك؟'; }
  function askPhone() { return 'لو حابب أرد عليك على واتساب، ممكن تسجل رقم تليفونك.'; }
  function askContact() {
    if (!known.name) { state.awaitName = true; return askName(); }
    if (!known.phone && !state.haveContact) return askPhone();
    return '';
  }
  function askMissing() {
    var parts = [];
    if (!known.need) parts.push('إنت محتاج إيه بالظبط (أرض، شقة، كمبوند، فيلا، محل)');
    if (!known.budget) parts.push('ميزانيتك تقريباً كام');
    if (parts.length) return 'قولي ' + parts.join(' و') + ' وأنا أدورلك.';
    var c = askContact();
    if (c) return c;
    return 'أقدر أساعدك في حاجة تانية؟';
  }
  function detectName(raw) {
    var m = String(raw).match(/(?:اسمي|اسمى|انا|أنا)\s+([^\d،,.]{2,30}?)(?=\s+(?:و|رقم)|\s*[،,.\d]|$)/);
    if (m) { var n = m[1].trim(); if (n && !/^(مش|مهتم|عايز|عاوز|محتاج|بدور|ساكن|كنت|عندي|جاي|كلمت|بكلم)/.test(norm(n))) return n; }
    return null;
  }
  var HOLD = 'لحظة واحدة يا فندم، حد من فريق الأستاذ محمد هيرد عليك هنا في الشات في أقرب وقت ';
  /* العميل بيقول إن بياناته مسجلة عندنا */
  var REGD = /(مسجل|مسجله|مسجلين|متسجل|موجود عندك|موجودين عندك|بياناتي|اتعاملت معاكم|كلمتكم قبل|اتصلت بيكم|اشتريت منكم|حجزت معاكم|عندك رقمي|رقمي عندك)/;
  function regdClaim(t) {
    return REGD.test(t) && /(رقم|اسم|بيانات|مسجل|متسجل|معاكم|بيكم|منكم|عندك|عندكم)/.test(t) && !detectCat(t) && !parsePhone(t);
  }

  var el = {};
  function saveMsgs() { lset('sohag_chat_msgs', JSON.stringify(state.msgs.slice(-80))); }
  function mk(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  /* 933: أسعار خطط الاشتراك تفضل ظاهرة للزائر في الشات — بنعلّمها قبل بوابة الأسعار ونفكّها بعدها */
  var __PLANCTX933 = /الخدمات الذهبية|الاشتراك|الباقة|باقة|الباقات/;
  var __PLANPR933 = ['150', '١٥٠', '250', '٢٥٠'];
  function __markPlans933(t) {
    var map = [];
    try {
      if (typeof t !== 'string' || !__PLANCTX933.test(t)) return { t: t, m: map };
      var out = t;
      for (var i = 0; i < __PLANPR933.length; i++) {
        out = out.replace(new RegExp(__PLANPR933[i] + '\\s*(?:ج\\.?\\s*م|جنيه)', 'g'), function (hit) { map.push(hit); return '\uE000' + (map.length - 1) + '\uE001'; });
      }
      return { t: out, m: map };
    } catch (e) { return { t: t, m: [] }; }
  }
  function __restorePlans933(t, map) {
    try {
      if (!map || !map.length || typeof t !== 'string') return t;
      return t.replace(/\uE000(\d+)\uE001/g, function (_, i) { return map[+i] != null ? map[+i] : ''; });
    } catch (e) { return t; }
  }
  function gateTxt904(t){ try { if (window.priceVisible && window.priceVisible()) return t; return String(t == null ? '' : t).replace(/[\u0660-\u06690-9][\u0660-\u06690-9\u066c,.\s]{2,}\s*(?:\u062c\.?\s*\u0645|\u062c\u0646\u064a\u0647)/g, 'السعر متاح للعملاء المسجلين'); } catch (e) { return t; } }
  var __gt933 = gateTxt904;
  gateTxt904 = function (t) { var mk = __markPlans933(t); return __restorePlans933(__gt933(mk.t), mk.m); };
  window.__gateTxt933 = gateTxt904;

  function gateMsg904(m){ try { if (window.priceVisible && window.priceVisible()) return m; if (m && m.t === 'card' && m.d) { if (m.d.price && /[\u0660-\u06690-9]/.test(m.d.price) && !__PLANCTX933.test(String(m.d.title || '') + ' ' + String(m.d.line || '') + ' ' + String(m.d.notes || ''))) m.d.price = 'السعر متاح للعملاء المسجلين — اضغط للتسجيل'; if (m.d.notes) m.d.notes = gateTxt904(m.d.notes); } if (m && m.b) m.b = gateTxt904(m.b); } catch (e) {} return m; }
  function renderMsg(m) {
    m = gateMsg904(m);
    var box;
    if (m.t === 'card') {
      box = mk('div', 'sc-card');
      box.appendChild(mk('b', '', m.d.title));
      box.appendChild(mk('div', '', m.d.line));
      if (m.d.price) { var _pe = mk('div', 'pr', m.d.price); if (!(window.priceVisible && window.priceVisible())) { _pe.style.cursor = 'pointer'; _pe.style.textDecoration = 'underline'; _pe.onclick = function () { try { if (window.v3AccountsSheet) window.v3AccountsSheet('reg'); } catch (e) {} }; } box.appendChild(_pe); }
      if (m.d.extra) box.appendChild(mk('div', '', m.d.extra));
      if (m.d.notes) box.appendChild(mk('div', '', m.d.notes));
      var b = mk('button', '', 'أنا مهتم بالعرض ده');
      b.onclick = function () { userSay('أنا مهتم بالعرض ده: ' + m.d.title, true); };
      box.appendChild(b);
    } else {
      box = mk('div', 'sc-m ' + (m.s === 'visitor' ? 'sc-me' : m.s === 'agent' ? 'sc-agent' : 'sc-bot'));
      if (m.s === 'agent') box.appendChild(mk('span', 'sc-who', 'فريق الإدارة'));
      box.appendChild(document.createTextNode(m.b));
    }
    el.msgs.appendChild(box);
  }
  function scroll() { el.msgs.scrollTop = el.msgs.scrollHeight; }
  function addMsg(m, persist) {
    state.msgs.push(m); if (persist !== false) saveMsgs(); renderMsg(m); scroll();
  }
  /* 905: تاريخ الشات ما يفضلش فيه أسعار بعد الخروج */
  try { var _lo904 = window.custLogout; if (!_lo904 || !_lo904.__g905) { var _w = function () { try { window.localStorage.removeItem('sohag_chat_msgs'); } catch (e) {} try { state.msgs = []; var _mm = document.getElementById('sc-msgs'); if (_mm) _mm.innerHTML = ''; } catch (e) {} if (_lo904) return _lo904.apply(this, arguments); }; _w.__g905 = 1; window.custLogout = _w; } } catch (e) {}
  function botSay(text, log) { if (!(window.priceVisible && window.priceVisible())) { try { text = gateTxt904(text); /* 933: نفس البوابة، وبتعدّي أسعار خطط الاشتراك */ } catch (e) {} }
    addMsg({ s: 'assistant', b: text });
    if (log !== false) rpc('chat_send', { p_session: sessionId, p_sender: 'assistant', p_body: text, p_needs_agent: false });
  }
  function ensureSession() {
    if (state.started) return;
    state.started = true;
    rpc('chat_start', { p_session: sessionId, p_visitor: visitorId, p_name: null, p_phone: null });
  }

  var GREET = 'أهلاً بيك في عروض سوهاج الجديدة \nأنا المساعد الذكي بتاع الأستاذ محمد علي أبوالحمد. تقدر تسألني عن أي حاجة في التطبيق (الخريطة التفاعلية، الشركات، التقسيط، سوق الجملة، الخدمات الذهبية) أو عن عقار. إنت محتاج إيه؟';

  function openChat() {
    el.panel.classList.add('open'); el.tease.style.display = 'none';
    state.unread = 0; updateDot();
    flushPendingCreate();
    if (!state.msgs.length) { ensureSession(); botSay(GREET); }
    scroll(); setTimeout(function () { el.input.focus(); }, 50);
  }
  function closeChat() { el.panel.classList.remove('open'); }
  function updateDot() { el.dot.style.display = state.unread ? 'flex' : 'none'; el.dot.textContent = state.unread; }

  function userSay(text, forceAgent) {
    text = String(text || '').trim(); if (!text) return;
    ensureSession();
    addMsg({ s: 'visitor', b: text });
    el.chips.style.display = 'none';
    var phone = parsePhone(text);
    var prevName = known.name;
    var reply = respond(text, phone, forceAgent);
    rpc('chat_send', { p_session: sessionId, p_sender: 'visitor', p_body: text, p_needs_agent: !!reply.needsAgent });
    if (phone) { state.haveContact = true; lset('sohag_chat_contact', '1'); rpc('request_contact', { p_session: sessionId, p_name: reply.name || known.name || null, p_phone: phone }); }
    else if (known.name && known.name !== prevName) { rpc('request_contact', { p_session: sessionId, p_name: known.name, p_phone: known.phone || null }); }
    setTimeout(function () {
      (reply.cards || []).forEach(function (c) { addMsg({ t: 'card', d: c }); });
      if (reply.text) botSay(reply.text);
      startPolling();
    }, 450);
  }

  function getUnclear() { try { return Number(SS.getItem('sohag_unclear') || 0); } catch (_) { return 0; } }
  function setUnclear(n) { try { SS.setItem('sohag_unclear', String(n)); } catch (_) {} }
  /* مجاملات ورد بسيط بالمصري: شكراً، تحيات، وداع، تمام، أيوه/لأ */
  function smallTalk(t) {
    var c = t.replace(/[^\u0600-\u06FFa-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!c || c.length > 40 || /\d/.test(c) || detectCat(c)) return null;
    c = c.replace(/\s*(يا فندم|يا باشا|يا باش|يا هندسه|يا استاذ|يا معلم|يا غالي|جدا|اوي|كتير|ليك|لك|ليكم|لكم|بجد|والله|يارب|ي)(?=\s|$)/g, '').trim();
    var done = state.haveContact;
    var closing = 'العفو يا فندم  فريق الأستاذ محمد هيتواصل معاك قريب على رقمك. ولو احتجت أي حاجة تانية أنا موجود.';
    var nocontact = 'العفو يا فندم  ' + (askContact() || 'أي وقت تحتاج عقار تاني قولي.');
    if (/^(شكرا|شكرا ليك|شكرا جزيلا|الف شكر|الف شكرا|متشكر|متشكره|مشكور|تسلم|تسلمي|تسلم ايدك|يسلمو|يسلموا|ميرسي|thanks|thank you|thx)( .*)?$/.test(c) && c.split(' ').length <= 5) return done ? closing : (state.reqSent ? nocontact : 'العفو يا فندم  أنا في خدمتك. ' + askMissing());
    if (/^(مع السلامه|باي|bye|في امان الله|الي اللقاء|تصبح علي خير|سلام|سلامو عليكو|سلام عليكم ورحمه الله|مع السلامه يا فندم)$/.test(c)) {
      if (c === 'سلام' && !done) return 'أهلاً بيك! ' + askMissing();
      return done ? 'مع السلامة يا فندم  فريق الأستاذ محمد هيتواصل معاك قريب.' : 'مع السلامة يا فندم  أي وقت تحتاج عقار ابقى كلمني هنا.';
    }
    if (/^(ازيك|ازيكم|اهلا|اهلا بيك|اهلا وسهلا|اهلا بحضرتك|هلا|مرحبا|مرحبتين|هاي|هلو|hello|hi|صباح الخير|صباح النور|مساء الخير|مساء النور|السلام عليكم|السلام عليكم ورحمه الله|السلام عليكم ورحمه الله وبركاته|وعليكم السلام|وعليكم السلام ورحمه الله|ازيك عامل ايه|عامل ايه|اخبارك ايه|اخبارك)$/.test(c)) {
      if (/^(صباح الخير|صباح النور)$/.test(c)) return 'صباح النور يا فندم  ' + (done ? 'أقدر أساعدك في حاجة تانية؟' : askMissing());
      if (/^(مساء الخير|مساء النور)$/.test(c)) return 'مساء النور يا فندم  ' + (done ? 'أقدر أساعدك في حاجة تانية؟' : askMissing());
      if (/ازيك|عامل ايه|اخبار/.test(c)) return 'الحمد لله تمام، تسلم  ' + (done ? 'أقدر أساعدك في حاجة؟' : askMissing());
      return 'أهلاً بيك يا فندم  ' + (done ? 'أقدر أساعدك في حاجة تانية؟' : askMissing());
    }
    if (/^(تمام|تمام كده|تمام الحمد لله|ماشي|ماشي كده|اوكي|اوكيه|اوك|اوكي تمام|ok|okay|حاضر|طيب|حلو|جميل|كويس|ممتاز|الحمد لله)$/.test(c)) return done ? 'تمام يا فندم  فريق الأستاذ محمد هيتواصل معاك قريب.' : (state.reqSent ? 'تمام يا فندم  ' + (askContact() || 'فريقنا هيتواصل معاك.') : 'تمام يا فندم  ' + askMissing());
    if (/^(ايوه|ايوا|ايوه يا فندم|اه|ااه|اها|ايو|ايوة|نعم|اجل|اكيد|طبعا|يب|ايه ده|اه طبعا)$/.test(c)) return done ? 'تمام يا فندم  فريق الأستاذ محمد هيتواصل معاك قريب، وأقدر أساعدك في حاجة تانية؟' : 'تمام  ' + askMissing();
    if (/^(لا|لأ|لاء|لاا|لا شكرا|لا خلاص|لا تمام|مش دلوقتي|خلاص|كده تمام|لا كده تمام)$/.test(c)) return done ? 'ولا يهمك يا فندم  فريق الأستاذ محمد هيتواصل معاك على رقمك، وأي وقت تحتاج حاجة أنا موجود.' : 'ولا يهمك يا فندم  أي وقت تحتاج عقار قولي وأنا أدورلك.';
    return null;
  }

  function respond(raw, phone, forceAgent) {
    var t = norm(raw), out = { text: '', cards: [], needsAgent: !!forceAgent };
    /* رسالة زرار الاهتمام: تتعامل كاهتمام حتى لو العميل كتبها بنفسه */
    if (/^\s*(انا|أنا)\s+مهتم\s+بالعرض/.test(String(raw))) forceAgent = true;

    /* v13: أسئلة استخدام التطبيق — بتتجاوب الأول وقبل أي فلترة بيع، ومن غير ما نطلب بيانات */
    var APP_HELP = [
      { re: /(الخريطه التفاعليه|خريطه المدينه|الخريطه|خريطه|map)/,
        a: 'في التطبيق خريطتين مختلفتين: (١) تاب «خريطة المدينة» فوق في الشاشة الرئيسية — دي الخريطة العادية لكل المدينة بمناطقها وقطعها، ومفتوحة للكل. (٢) خريطة القطع والموقع بالرقم موجودة جوه قسم «الخدمات الذهبية» («الخريطة المتطورة» و«تحديد موقع أي قطعة بالرقم والمنطقة») ودي للمشتركين. لو قصدك الخريطة العادية: دوس تاب «خريطة المدينة» فوق.' },
      { re: /(الشركات داخل المدينه|الشركات|شركات|شركه)/,
        a: 'من زر « الشركات داخل المدينة» فوق، هتلاقي الشركات ومشروعاتها.' },
      { re: /(تقسيط|اقساط|بالاقساط|مقدم)/,
        a: 'قسم «الوحدات السكنية بالتقسيط» فيه الوحدات بمقدم وأقساط.' },
      { re: /(سوق الجمله|الجمله)/,
        a: 'قسم «سوق الجملة».' },
      { re: /(الخدمات الذهبيه|خدمات ذهبيه)/,
        a: 'قسم «الخدمات الذهبية» للوحدات والقطع المميزة.' },
      { re: /(اضف عقار|اضيف عقار|اعرض عقاري|عرض عقاري|ارفع عقار|اعرض وحدتي|اعرض ارضي)/,
        a: 'من زر «أضف عقارك» تقدر ترفع عقارك بالصور والسعر، وفريقنا بيراجعه قبل النشر.' },
      { re: /(ازاي استخدم|ازاى استخدم|ازاي اتعامل|مش عارف استخدم|مش فاهم التطبيق|طريقه الاستخدام|فين الاقي|فين اجيب|ازاي اجيب|ازاي اوصل|فين)/,
        a: 'تحت أمرك  التطبيق فيه: «خريطة المدينة» للخريطة التفاعلية، «الشركات داخل المدينة» للشركات ومشروعاتها، «الوحدات السكنية بالتقسيط»، «سوق الجملة»، «الخدمات الذهبية»، وزر «أضف عقارك» لو عايز تعرض عقارك. قولي إنت عايز توصل لإيه بالظبط وأنا أدلك.' }
    ];
    var _hasBuySignal = !!(detectCat(t) || parseBudget(t) || parseArea(t));
    for (var _hi = 0; _hi < APP_HELP.length; _hi++) {
      if (APP_HELP[_hi].re.test(t)) {
        if (_hasBuySignal) break;
        setUnclear(0); out.needsAgent = false; out.text = APP_HELP[_hi].a + (askContact() ? '\n' + askContact() : ''); return out;
      }
    }

    /* رقم موبايل في الرسالة: تسجيل وتأكيد */
    if (phone) {
      if (/(\d)\1{6,}/.test(phone)) {
        out.needsAgent = false;
        out.text = 'وصلني الرقم (' + phone + ') بس شكله غير صحيح أو فيه أرقام متكررة. ممكن تكتبهولي تاني؟ مثال: 01012345678';
        return out;
      }
      var nm = detectName(raw);
      if (nm) out.name = nm;
      known.phone = phone; if (out.name) known.name = out.name;
      saveKnown(); setUnclear(0);
      flushPendingCreate();
      out.needsAgent = true;
      out.text = known.claimed
        ? 'تمام يا فندم، وصلني الرقم (' + phone + ') للمطابقة مع اللي مسجل عندنا' + (known.name ? ' باسم ' + known.name : '') + '  فريق الأستاذ محمد هيتواصل معاك في أقرب وقت.'
        : 'تمام، سجلت رقمك (' + phone + '). هيتواصل معاك حد من فريق الأستاذ محمد في أقرب وقت.';
      known.claimed = false; saveKnown();
      if (!known.name) { state.awaitName = true; out.text += '\n' + askName(); }
      return out;
    }

    /* العميل بيرد باسمه بعد ما سألنا عليه */
    if (state.awaitName) {
      state.awaitName = false;
      var nmA = detectName(raw);
      if (!nmA) {
        var cand = String(raw).trim();
        if (/^[\u0600-\u06FF\s]{2,25}$/.test(cand) && cand.split(/\s+/).length <= 3 && !detectCat(t) && !/(ازاي|ازاى|فين|كام|عايز|عاوز|محتاج|ممكن|ليه|امتي|ايه|مش|لأ|لا|انسى|مسجل|متسجل|موجود|خريطه|شركات|تقسيط|تطبيق|خدمات|جمله)/.test(t)) nmA = cand;
      }
      if (nmA) {
        known.name = nmA; saveKnown(); setUnclear(0);
        flushPendingCreate();
        out.needsAgent = false;
        out.text = 'تشرفنا يا فندم ' + nmA + '  ' + (known.need ? 'أقدر أساعدك في حاجة تانية؟' : 'إنت محتاج إيه بالظبط (أرض، شقة، كمبوند، محل)؟') + (known.phone ? '' : '\n' + askPhone());
        return out;
      }
    }

    /* اهتمام بعرض معين: الاهتمام نفسه هو السياق، ممنوع نسأل عن نوع العقار تاني */
    if (forceAgent) {
      var im = String(raw).match(/مهتم بالعرض ده[:：]?\s*(.+)$/);
      if (im) known.interest = im[1].trim().slice(0, 120);
      var ip = null;
      if (known.interest) {
        ip = listings().filter(function (p) { return norm(p.title) === norm(known.interest); })[0] || null;
        if (!ip) ip = listings().filter(function (p) { var a = norm(p.title), b = norm(known.interest); return a.indexOf(b) >= 0 || b.indexOf(a) >= 0; })[0] || null;
      }
      if (ip) {
        if (!known.need) { known.need = ip.category; known.needLabel = catLabel(ip.category); }
        if (!known.area && ip.area) known.area = Number(ip.area);
      }
      saveKnown(); setUnclear(0);
      out.needsAgent = true;
      var dt = [];
      if (ip) {
        if (ip.area) dt.push('• المساحة: ' + ip.area + ' م²');
        if (ip.totalPrice) dt.push((window.priceVisible && window.priceVisible()) ? ('• السعر الإجمالي: ' + fmt(ip.totalPrice) + ' ج.م') : '• السعر: متاح للعملاء المسجلين — أقدر أسجلك دلوقتي وتشوفه.');
        if (ip.paymentStatus) dt.push('• طريقة الدفع: ' + ip.paymentStatus);
        if (ip.installments4Info) { var _i4 = ip.installments4Info, _s4 = ''; if (_i4 && typeof _i4 === 'object') { var _pd = Number(_i4.paid), _rm = Number(_i4.remaining); if (!isNaN(_pd) && !isNaN(_rm) && (_pd + _rm) > 0) { _s4 = 'مدفوع ' + _pd + ' من ' + (_pd + _rm) + ' أقساط سنوية — فاضل ' + _rm; } else { _s4 = Object.keys(_i4).map(function (k) { return k + ': ' + _i4[k]; }).join(' • '); } } else { _s4 = String(_i4); } if (_s4) dt.push('• التقسيط: ' + _s4.slice(0, 120)); }
        if (ip.location) dt.push('• الموقع: ' + ip.location);
        var rm = /(\d+)\s*(?:غرف|غرفة)/.exec(String(ip.title || '') + ' ' + String(ip.notes || ''));
        if (rm) dt.push('• عدد الغرف: ' + rm[1]);
        out.cards = [cardData(ip)];
      }
      var _needC = !hasReqContact();
      out.text = (ip ? 'ده تفاصيل العرض اللي حضرتك مهتم بيه:\n' + dt.join('\n') + '\n\n' : '')
        + (_needC
          ? 'محتاج بس اسمك ورقمك عشان أسجّل الطلب، وفريق الأستاذ محمد هيتواصل معاك لتأكيد التفاصيل وترتيب المعاينة.'
          : 'بسجل طلبك دلوقتي، وفريق الأستاذ محمد هيتواصل معاك لتأكيد التفاصيل وترتيب المعاينة. تحب نظبط معاينة في أقرب وقت؟')
        + (_needC ? (askContact() ? '\n' + askContact() : '') : '');
      createRequest({
        p_session: sessionId,
        p_need: ip ? ip.title : (known.interest || raw),
        p_category: (ip && ip.category) || known.need || null,
        p_location: (ip && ip.location) || known.loc || null,
        p_budget_max: (ip && ip.totalPrice) || known.budget || null,
        p_area_min: (ip && ip.area) || known.area || null,
        p_name: known.name || null,
        p_phone: known.phone || null,
        p_details: { source: 'chat_interest', property_id: ip ? ip.id : null, interest: known.interest || null }
      });
      return out;
    }

    /* أسئلة تحميل التطبيق */
    if (/(حمل|تحميل|نزل|تنزيل|انزل|ثبت|تثبيت|download|install|اب ستور|بلاي ستور|play store|app store|appstore)/.test(t) && /(تطبيق|ابلكيش|برنامج|app|ستور|store|ايفون|iphone|اندرويد|android|ابل)/.test(t) || /(تطبيق|ابلكيش)/.test(t)) {
      setUnclear(0); out.needsAgent = false;
      var ios = /(ايفون|iphone|ابل|ios|ايباد|ipad)/.test(t), andr = /(اندرويد|android|سامسونج|اوبو|شاومي)/.test(t);
      var LINK = 'https://sohag-properties.github.io/download/';
      var head = 'الخدمة شغالة من الموقع على المتصفح، ولسه مفيش تطبيق منفصل على متجر آيفون أو أندرويد  بس تقدر تثبته على موبايلك زي أي تطبيق وبيفتح بأيقونة.\n';
      var IOS = 'على الآيفون: افتح الرابط في Safari ← دوس زرار المشاركة (Share) ← "إضافة إلى الشاشة الرئيسية" (Add to Home Screen).';
      var AND = 'على الأندرويد: افتح الرابط في Chrome ← قايمة المتصفح (النقط التلاتة) ← "إضافة إلى الشاشة الرئيسية" أو "تثبيت التطبيق" (Install).';
      out.text = head + (ios && !andr ? IOS : andr && !ios ? AND : IOS + '\n' + AND) + '\nالرابط: ' + LINK + (askContact() ? '\n' + askContact() : '');
      return out;
    }

    var st = smallTalk(t);
    if (st) { setUnclear(0); out.text = st; return out; }

    /* العميل بيقول إن اسمه أو رقمه مسجل عندنا */
    if (regdClaim(t)) {
      setUnclear(0);
      if (state.haveContact || known.phone || known.name) {
        out.text = 'موجودين يا فندم  ' + (known.name ? 'اسمك (' + known.name + ') ' : '') + (known.phone ? 'ورقمك (' + known.phone + ') ' : '') + 'مسجلين عندنا وهنكمل بيهم. فريق الأستاذ محمد هيتواصل معاك قريب.';
      } else {
        known.claimed = true; saveKnown();
        out.text = 'تمام يا فندم. علشان نتأكد من تسجيلك، ابعتلي رقم الموبايل اللي اتسجلت بيه وهطابقه عندنا فوراً.';
      }
      return out;
    }

    if (/^(سلام|السلام|اهلا|مرحبا|هاي|صباح|مساء|هلو|ازيك|يا معلم)/.test(t) && t.length < 30 && !detectCat(t)) {
      out.text = 'أهلاً بيك! ' + askMissing();
      return out;
    }

    if (/(اكلم|كلمني|اتصال|رقم الاستاذ|رقم المالك|تواصل|معاينه|اعاين|اشوف الوحده|حجز|اتفاق|تفاوض|خصم|اخر سعر|اقل سعر|اسيب رقمي)/.test(t)) {
      out.needsAgent = true;
      if (state.haveContact || known.phone) out.text = 'تمام يا فندم، بلغت فريق الأستاذ محمد وهيتواصلوا معاك على رقمك المسجل (' + (known.phone || '') + ') في أقرب وقت.';
      else out.text = 'تمام، هبلغ فريق الأستاذ محمد. ' + (askContact() || 'هيتواصلوا معاك في أقرب وقت.') + (known.interest ? ' وسجلت إن العرض اللي يهمك هو "' + known.interest + '".' : (known.need ? ' وسجلت إنك مهتم بـ' + (known.needLabel || '') + '.' : ''));
      return out;
    }

    /* لو العروض لسه ما اتحملتش من السيرفر (أول زيارة أو نت ضعيف) منقولش "مفيش عروض" — نعيد التحميل ونطلب لحظة (إصلاح بلاغ ٣ ديسمبر: الشات قال لزائر "مفيش أراضي" والعروض موجودة) */
    if ((typeof properties === 'undefined' || !Array.isArray(properties) || properties.length === 0)) {
      if (typeof cloudPullAll === 'function') { try { cloudPullAll(); } catch (_) { } }
      if (typeof initCloudSync === 'function' && !window.__cloudInitKick) { window.__cloudInitKick = 1; try { initCloudSync(); } catch (_) { } }
      setUnclear(0);
      out.needsAgent = false;
      out.text = 'ثانية واحدة يا فندم ⏳ بجيب العروض من السيرفر…';
      var _r0 = raw, _p0 = phone, _fa0 = forceAgent, _tries0 = 0;
      var _retry0 = function () {
        _tries0++;
        if (listings().length) { var r2 = respond(_r0, _p0, _fa0); addMsg({ s: 'agent', b: r2.text }, true); scroll(); return; }
        if (_tries0 < 5) { setTimeout(_retry0, 700); return; }
        addMsg({ s: 'agent', b: 'العروض لسه بتتحمل عندي — ابعتلي طلبك تاني بعد لحظات وأنا هعرضلك المتاح فوراً ' }, true); scroll();
      };
      setTimeout(_retry0, 700);
      return out;
    }

    if (/(كل العروض|المتاح|ايه المتاح|عندكم ايه|عندك ايه|ايه اللي عندكم|الاقسام)/.test(t)) {
      var counts = {}; listings().filter(function (p) { return !p.sold; }).forEach(function (p) { counts[p.category] = (counts[p.category] || 0) + 1; });
      var lines = CATS.filter(function (c) { return counts[c[0]]; }).map(function (c) { return '• ' + c[1] + ': ' + counts[c[0]] + ' عرض'; });
      out.text = lines.length ? 'المتاح عندنا حالياً:\n' + lines.join('\n') + '\n' + askMissing() : 'مفيش عروض معروضة دلوقتي، قولي طلبك وأنا أسجله وهندور لك عليه.';
      return out;
    }

    var KW = { lands: 'ارض', compounds: 'كمبوند', apartments: 'شقه', houses: 'فيلا', malls: 'محل', factories: 'مصنع' };
    var q = search(raw);
    if (!q.cat && known.need && known.clarified === known.need && KW[known.need]) q = search(raw + ' ' + KW[known.need]);
    /* نحدث ذاكرة الجلسة بأي معلومة جديدة */
    var nm2 = detectName(raw);
    if (nm2 && !known.name) known.name = nm2;
    if (q.cat && !known.need) { known.need = q.cat[0]; known.needLabel = q.cat[1]; }
    if (q.budget && !known.budget) known.budget = q.budget;
    if (q.area && !known.area) known.area = q.area;
    if (q.loc && !known.loc) known.loc = q.loc;
    saveKnown();

    /* طلب مختصر (نوع العقار بس): نسأل الأول عن المنطقة والمساحة/الغرف والميزانية ونعرض المتاح، ومنطلبش الاسم والرقم دلوقتي */
    var raw1 = norm(raw);
    if (q.cat && !parseBudget(raw1) && !parseArea(raw1) && !parseLoc(raw1) && known.clarified !== q.cat[0] && !/(غرف|اوض|اوضه)/.test(raw1)) {
      var QS = {
        apartments: 'تحب الشقة في أنهي مجاورة أو منطقة؟ وكام غرفة والمساحة تقريباً؟ وميزانيتك تقريباً كام؟',
        malls: 'المحل في أنهي منطقة؟ والمساحة تقريباً كام؟ وميزانيتك تقريباً كام؟',
        lands: 'الأرض في أنهي مجاورة؟ والمساحة اللي عايزها كام؟ وميزانيتك تقريباً كام؟',
        compounds: 'تحب الوحدة في أنهي كمبوند أو منطقة؟ وكام غرفة؟ وميزانيتك تقريباً كام؟',
        houses: 'تحب المنزل أو الفيلا في أنهي منطقة؟ والمساحة وعدد الغرف تقريباً؟ وميزانيتك كام؟',
        factories: 'المصنع أو المخزن في أنهي منطقة؟ والمساحة تقريباً؟ وميزانيتك تقريباً كام؟'
      };
      known.clarified = q.cat[0]; saveKnown(); setUnclear(0);
      out.needsAgent = false;
      if (q.results.length) {
        out.cards = q.results.slice(0, 3).map(cardData);
        out.text = 'أهلاً بيك يا فندم  دي ' + (q.results.length > 1 ? 'أول عروض' : 'العرض') + ' ' + q.cat[1] + ' المتاحة عندنا حالياً' + (q.results.length > 3 ? ' (' + q.results.length + ' عرض، دي أول ٣)' : '') + '.\nعلشان أرشحلك الأنسب: ' + (QS[q.cat[0]] || 'قولي المنطقة والمساحة وميزانيتك تقريباً.');
      } else {
        out.text = 'أهلاً بيك يا فندم  ' + 'علشان أدورلك على الأنسب: ' + (QS[q.cat[0]] || 'قولي المنطقة والمساحة وميزانيتك تقريباً.') + '\n(مفيش عرض ' + q.cat[1] + ' متاح دلوقتي، بس قولي طلبك وأنا أسجله وهندور لك عليه.)';
      }
      return out;
    }

    var intent = q.cat || q.budget || q.area || q.loc || /(غرف|اوض|اوضه)/.test(t) || /(ابحث|عايز|عاوز|محتاج|ابغي|اريد|اشتري|للبيع|ايجار|مطلوب)/.test(t);
    if (!intent) {
      out.needsAgent = true;
      /* أي رسالة مش واضحة والجلسة ليها سياق: تحويل للفريق من غير ما نرجع نسأل من الأول */
      out.needsAgent = false;
      var cc = askContact();
      out.text = 'تحت أمرك  ' + (known.need ? 'تحب أدورلك على ' + known.need + ' ولا في حاجة تانية في التطبيق؟' : 'قولي إنت عايز إيه بالظبط: عقار معين (أرض، شقة، كمبوند، محل) ولا حاجة في التطبيق (الخريطة، الشركات، التقسيط، سوق الجملة، الخدمات الذهبية)؟') + (cc ? '\n' + cc : '');
      return out;
      var n = getUnclear() + 1; setUnclear(n);
      if (n === 1) { out.needsAgent = false; out.text = 'تحت أمرك  قولي إنت عايز تعرف إيه بالظبط: عقار معين، ولا حاجة في التطبيق (الخريطة، الشركات، التقسيط، سوق الجملة، الخدمات الذهبية)؟' + (askContact() ? '\n' + askContact() : ''); }
      else if (n === 2) out.text = 'أنا معاك  قولي بالظبط عايز تعرف إيه وأنا أجاوبك على طول.';
      else out.text = 'رسالتك وصلت لفريق الأستاذ محمد وهيرد عليك هنا قريب ';
      return out;
    }
    setUnclear(0);
    if (q.results.length) {
      out.cards = q.results.slice(0, 3).map(cardData);
      out.text = 'لقيتلك ' + q.results.length + ' ' + (q.results.length > 1 ? 'عروض مناسبة' : 'عرض مناسب') + (q.results.length > 3 ? ' (دي أول ٣)' : '') + '. دي البيانات من عروضنا الفعلية.'
        + (state.haveContact ? ' لو عجبك واحد دوس "أنا مهتم" وهنكمل ببياناتك المسجلة.' : ' لو عجبك واحد دوس "أنا مهتم"، أو ابعتلي رقمك وهنكلمك.');
      return out;
    }
    // لا يوجد في العروض: نسجل الطلب للبحث الخارجي
    out.needsAgent = true;
    var near = q.pool.filter(function (p) { return !q.cat || p.category === q.cat[0]; }).slice(0, 2);
    out.cards = near.map(cardData);
    var desc = [q.cat ? q.cat[1] : '', q.loc || known.loc || '', q.area || known.area ? 'حوالي ' + (q.area || known.area) + ' م²' : '', q.budget || known.budget ? 'ميزانية ' + money(q.budget || known.budget) : ''].filter(Boolean).join(' - ');
    var _hasC = hasReqContact();
    out.text = 'الطلب ده (' + (desc || raw.slice(0, 60)) + ') مش متوفر في عروضنا حالياً بالمواصفات دي بالظبط.' + (near.length ? ' دي أقرب عروض عندنا للمقارنة.' : '')
      + (_hasC ? '\nسجلت طلبك وهندور لك عليه من برّه ونرجعلك بالمتاح.' : '\nمحتاج اسمك ورقمك عشان أسجّل الطلب وأدور لك عليه من برّه.')
      + (_hasC ? ' وهنبلغك على رقمك المسجل أول ما نلاقي.' : (askContact() ? ' ' + askContact() : ''));
    if (!state.reqSent) {
      var _made = createRequest({ p_session: sessionId, p_need: raw, p_category: q.cat ? q.cat[0] : known.need, p_location: q.loc || known.loc || null, p_budget_max: q.budget || known.budget || null, p_area_min: q.area || known.area || null, p_name: known.name || null, p_phone: known.phone || null, p_details: { source: 'app_chat', matched_in_listings: 0 } });
      if (_made) { state.reqSent = true; lset('sohag_chat_reqsent', sessionId + '|' + Date.now()); }
    }
    return out;
  }

/* bundle04-ds1204.js — replaces lines 849-861 */
var pollTimer = null;
var pollActive = false;
function getPollDelay() {
  return (el.panel && el.panel.classList.contains('open')) ? 6000 : 60000;
}
function schedulePoll() {
  if (pollTimer) { clearTimeout(pollTimer); pollTimer = null; }
  if (!pollActive || document.hidden) return;
  pollTimer = setTimeout(function () {
    pollTimer = null;
    poll();
    schedulePoll();
  }, getPollDelay());
}
function startPolling() {
  if (pollActive) return;
  pollActive = true;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (pollTimer) { clearTimeout(pollTimer); pollTimer = null; }
    } else if (pollActive) {
      poll();
      schedulePoll();
    }
  });
if (!document.hidden) {
  poll();
  schedulePoll();
}
}
function poll() {
  if (document.hidden) return;
  if (!state.started && !state.msgs.length) return;
  rpc('chat_poll', { p_session: sessionId, p_after: state.lastAgentId }).then(function (r) {
    var rows = (r && r.data) || [];
    rows.forEach(function (row) {
      state.lastAgentId = Math.max(state.lastAgentId, row.id); lset('sohag_chat_last_agent', String(state.lastAgentId));
      addMsg({ s: 'agent', b: row.body });
      if (!el.panel.classList.contains('open')) { state.unread++; updateDot(); }
    });
  });
}

  function build() {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    el.fab = mk('button', '', ''); el.fab.id = 'sc-fab'; el.fab.setAttribute('aria-label', 'محادثة مع المساعد');
    el.fab.innerHTML = '<i class="fa-solid fa-comments"></i><span class="sc-dot"></span>';
    el.dot = el.fab.querySelector('.sc-dot');
    el.tease = mk('div', '', 'أهلاً بيك! إنت محتاج إيه؟ أنا أقدر أساعدك '); el.tease.id = 'sc-tease';
    el.panel = mk('div', ''); el.panel.id = 'sc-panel';
    el.panel.innerHTML = '<div id="sc-head"><div><b>المساعد الذكي - عروض سوهاج الجديدة</b><small>بيرد من العروض المتاحة فعلاً</small></div><button id="sc-close" aria-label="إغلاق">×</button></div><div id="sc-msgs"></div><div id="sc-chips"></div><form id="sc-form"><input id="sc-input" placeholder="اكتب طلبك هنا..." autocomplete="off"><button id="sc-send" type="submit">إرسال</button></form>';
    document.body.appendChild(el.panel); document.body.appendChild(el.tease); document.body.appendChild(el.fab);
    el.msgs = el.panel.querySelector('#sc-msgs'); el.input = el.panel.querySelector('#sc-input'); el.chips = el.panel.querySelector('#sc-chips');
    ['شقة', 'أرض', 'كمبوند', 'إيه المتاح عندكم؟'].forEach(function (c) {
      var b = mk('button', 'sc-chip', c); b.type = 'button';
      b.onclick = function () { userSay(c === 'إيه المتاح عندكم؟' ? c : 'عايز ' + c); }; el.chips.appendChild(b);
    });
    el.fab.onclick = function () { el.panel.classList.contains('open') ? closeChat() : openChat(); };
    el.tease.onclick = openChat;
    el.panel.querySelector('#sc-close').onclick = closeChat;
    el.panel.querySelector('#sc-form').onsubmit = function (e) { e.preventDefault(); var v = el.input.value; el.input.value = ''; userSay(v); };
    state.msgs.forEach(renderMsg); scroll();
    if (state.msgs.length) { el.chips.style.display = 'none'; ensureSession(); startPolling(); }
  }

  function proactive() {
    if (typeof isAdminMode !== 'undefined' && isAdminMode) return;
    if (SS.getItem('sohag_greeted')) return;
    SS.setItem('sohag_greeted', '1');
    setTimeout(function () {
      if (typeof isAdminMode !== 'undefined' && isAdminMode) return;
      if (el.panel.classList.contains('open')) return;
      /* أول زيارة: بابل ترحيب صغيرة بس جنب الزر — من غير فتح (طلب المالك 2026-12-03) */
      el.tease.style.display = 'block'; setTimeout(function () { el.tease.style.display = 'none'; }, 9000);
    }, 2500);
  }

  function init() { build(); trackAll(); proactive(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
;
/* ==== assist-ds688.js?v=42 ==== */
/* 688: المساعد الذكي — زرار عايم ظاهر فوق الشريط السفلي، بانل مايغطيش الشريط ولا الهيدر،
   تصغير يرجع الزرار، وإخفاء (×) بيسيب زرار صغير يرجّعه. الكلام والردود زي ما هي — مفيش أي تغيير في النص. */
(function () {
  'use strict';
  if (window.__dsAssist688) return; window.__dsAssist688 = 1;
  var navH = 62, fab = null, panel = null, restore = null, hidden = false;

  function bottomNav() {
    var cands = ['#dsBottomNav', '#bottomBar', '#bottomNav', '.bottom-nav', 'nav.bottom'];
    for (var i = 0; i < cands.length; i++) { var e = document.querySelector(cands[i]); if (e) { var r = e.getBoundingClientRect(); if (r.height > 20 && r.y > window.innerHeight * 0.6) return e; } }
    /* آخر عنصر ثابت تحت */
    var best = null;
    document.querySelectorAll('body *').forEach(function (e) {
      var cs = getComputedStyle(e); if (cs.position !== 'fixed') return;
      var r = e.getBoundingClientRect(); if (r.height < 30 || r.height > 120 || r.width < window.innerWidth * 0.7) return;
      if (r.y + r.height < window.innerHeight - 4) return;
      if (!best || r.height > best.getBoundingClientRect().height) best = e;
    });
    return best;
  }

  function css() {
    var st = document.getElementById('ds688css');
    if (st) return;
    st = document.createElement('style'); st.id = 'ds688css';
    st.textContent = [
      /* الزرار العايم: ظاهر دايماً وفوق الشريط السفلي */
      'html.icons-b #sc-fab, html.icons-a #sc-fab, #sc-fab{display:flex!important;bottom:var(--ds-fab-b,74px)!important;left:12px!important;z-index:9990!important}',
      'html.icons-b #sc-tease, #sc-tease{display:none}',
      /* البانل: من فوق الشريط السفلي، وارتفاعه محسوب في JS عشان ما يغطيش الهيدر */
      '#sc-panel{bottom:var(--ds-fab-b,74px)!important;z-index:9991!important}',
      '#ds688-min{background:none;border:0;color:#fff;font-size:20px;cursor:pointer;line-height:1;padding:0 6px}',
      '#ds688-restore{position:fixed;left:12px;width:34px;height:34px;border-radius:50%;background:#0f766e;color:#fff;border:2px solid #eab308;z-index:9989;display:none;align-items:center;justify-content:center;font-size:15px;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.3)}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function place() {
    var nb = bottomNav(); navH = nb ? Math.round(nb.getBoundingClientRect().height) : 62;
    var b = navH + 12;
    document.documentElement.style.setProperty('--ds-fab-b', b + 'px');
    try { if (fab) fab.style.setProperty('bottom', b + 'px', 'important'); } catch (e) {}
    try { if (panel) panel.style.setProperty('bottom', b + 'px', 'important'); } catch (e) {}
    if (restore) restore.style.bottom = b + 'px';
  }

  function fitPanel() {
    if (!panel) return;
    var hdr = document.querySelector('header');
    var hb = hdr ? hdr.getBoundingClientRect().bottom : 0;
    var topLimit = Math.max(0, hb) + 8;
    var navTop = window.innerHeight - (navH + 12);
    var avail = navTop - topLimit;
    if (avail < 260) avail = Math.max(220, window.innerHeight - (navH + 12) - 16); /* شاشة قصيرة: الأولوية إن الشريط يفضل ظاهر */
    avail = Math.round(avail);
    panel.style.setProperty('height', avail + 'px', 'important');
    panel.style.setProperty('max-height', avail + 'px', 'important');
  }

  function hook() {
    fab = document.getElementById('sc-fab'); panel = document.getElementById('sc-panel');
    if (!fab || !panel) return false;
    css(); place();
    try { fab.style.setProperty('display', 'flex', 'important'); } catch (e) {}
    /* زر تصغير جوه الهيدر (يرجّع الزرار في مكانه) */
    var head = panel.querySelector('#sc-head');
    if (head && !head.querySelector('#ds688-min')) {
      var m = document.createElement('button'); m.id = 'ds688-min'; m.type = 'button';
      m.setAttribute('aria-label', 'تصغير المحادثة'); m.textContent = '—';
      m.onclick = function (e) { e.preventDefault(); e.stopPropagation(); panel.classList.remove('open'); if (hidden) showFab(); };
      head.insertBefore(m, head.querySelector('#sc-close'));
    }
    /* زر إخفاء كامل + زرار صغير يرجّعه */
    if (!restore) {
      restore = document.createElement('button'); restore.id = 'ds688-restore'; restore.type = 'button';
      restore.setAttribute('aria-label', 'رجوع المساعد'); restore.innerHTML = '<i class="fa-solid fa-comments"></i>';
      restore.onclick = function () { showFab(); openPanel(); };
      document.body.appendChild(restore); place();
    }
    var cl = panel.querySelector('#sc-close');
    if (cl && !cl.__ds688) { cl.__ds688 = 1; cl.addEventListener('click', function () { hideFab(); }, true); }
    /* متابعة الفتح/الإغلاق لضبط المقاس */
    var mo = new MutationObserver(function () { if (panel.classList.contains('open')) fitPanel(); });
    mo.observe(panel, { attributes: true, attributeFilter: ['class'] });
    fab.addEventListener('click', function () { setTimeout(function () { if (panel.classList.contains('open')) fitPanel(); }, 30); }, true);
    setInterval(function () { if (panel && panel.classList.contains('open')) fitPanel(); }, 800);
    return true;
  }

  function showFab() { hidden = false; if (fab) fab.style.setProperty('display', 'flex', 'important'); if (restore) restore.style.display = 'none'; }
  function hideFab() { hidden = true; if (fab) fab.style.setProperty('display', 'none', 'important'); if (panel) panel.classList.remove('open'); if (restore) restore.style.display = 'flex'; }
  function openPanel() { if (!fab) return; if (typeof window.openChat === 'function') { try { window.openChat(); } catch (e) {} } else { fab.click(); } fitPanel(); }

  function boot() { if (!hook()) setTimeout(boot, 600); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  [400, 1200, 2500, 5000, 9000].forEach(function (t) { setTimeout(function () { if (fab) { place(); if (panel && panel.classList.contains('open')) fitPanel(); } else hook(); }, t); });
  window.addEventListener('resize', function () { place(); if (panel && panel.classList.contains('open')) fitPanel(); });
})();
;
/* ==== palfix-ds702.js?v=42 ==== */
/* 702: إصلاح نافذة «اختر لون ومظهر التطبيق».
   السبب: قاعدة icons-ds499.css بتخفي أي span جوه أزرار الهيدر، والنافذة جوه الهيدر، فالدواير والنصوص اختفت.
   الحل: أنماط inline بـimportant على عناصر النافذة نفسها (أقوى من أي stylesheet) — مفيش تغيير في المنطق.
   ٧٠٥: البانل بيبدأ مقفول (مفيش فرض display وهو عليه hidden)، وبيفتح متمركز في نص الشاشة،
   وبيتقفل بـ✕ / دوس بره / Escape / لمس. */
(function () {
  'use strict';
  if (window.__dsPal702) return; window.__dsPal702 = 1;
  function css() {
    if (document.getElementById('dsPal702css')) return;
    var st = document.createElement('style'); st.id = 'dsPal702css';
    st.textContent = [
      'html body #themePaletteDropdown{position:fixed!important;left:50%!important;right:auto!important;top:50%!important;bottom:auto!important;',
      'transform:translate(-50%,-50%)!important;margin:0!important;flex-direction:column!important;gap:6px!important;padding:10px!important;',
      /* ٧٠٥: ممنوع فرض display وهو مقفول — كان بيمنع الإغلاق ويخلي البانل مفتوح على طول */
      'html body #themePaletteDropdown:not(.hidden){display:flex!important}',
      'html body #themePaletteDropdown.hidden{display:none!important}',
      'background:#0b1626!important;color:#e5e7eb!important;border:1px solid #c9a24a66!important;border-radius:16px!important;',
      'width:250px!important;max-height:78vh!important;overflow:auto!important;z-index:99999!important}',
      /* ٧٠٦: عنوان البانل سطر واحد كامل، ومساحة لل✕ على الشمال عشان مايتغطاش */
      'html body #themePaletteDropdown > div:not(.ds-swatch-row){order:0!important;color:#facc15!important;border-bottom:1px solid #ffffff22!important;padding:0 0 4px 30px!important;white-space:nowrap!important;text-align:right!important;font-size:11.5px!important;line-height:1.6!important}',
      'html body #themePaletteDropdown > .ds-swatch-row{order:1!important;border-bottom:1px solid #ffffff22!important}',
      'html body #themePaletteDropdown > button:not(.ds528-x):not([data-pal]){order:2!important;display:flex!important;align-items:center!important;',
      'justify-content:space-between!important;width:100%!important;background:#12233d!important;border:1px solid #ffffff1f!important;',
      'border-radius:10px!important;padding:8px 10px!important;cursor:pointer!important}',
      /* ٧٠٦: ال✕ في الركن الشمال فوق، 26×26، مش فوق العنوان */
      'html body #themePaletteDropdown > .ds528-x{position:absolute!important;top:4px!important;left:4px!important;right:auto!important;order:-1!important;',
      'display:flex!important;align-items:center!important;justify-content:center!important;padding:0!important;border-radius:8px!important;',
      'color:#facc15!important;background:transparent!important;border:0!important;font-size:19px!important;line-height:1!important;width:26px!important;height:26px!important;cursor:pointer!important;z-index:2!important}'
    ].join('');
    document.head.appendChild(st);
  }
  function paint(d) {
    /* النصوص والدواير: inline مهم عشان نغلب قواعد الهيدر */
    d.querySelectorAll('button').forEach(function (b) {
      if (b.classList.contains('ds528-x')) return;
      if (b.dataset && b.dataset.pal) return;
      b.querySelectorAll('span').forEach(function (sp) {
        sp.style.setProperty('display', 'inline-flex', 'important');
        sp.style.setProperty('visibility', 'visible', 'important');
        sp.style.setProperty('align-items', 'center', 'important');
        sp.style.setProperty('gap', '8px', 'important');
        sp.style.setProperty('color', '#e5e7eb', 'important');
        sp.style.setProperty('font-size', '12px', 'important');
        sp.style.setProperty('font-weight', '900', 'important');
        if (sp.classList.contains('w-4')) {
          sp.style.setProperty('width', '16px', 'important');
          sp.style.setProperty('height', '16px', 'important');
          sp.style.setProperty('border-radius', '9999px', 'important');
          sp.style.setProperty('flex', '0 0 16px', 'important');
        }
      });
      var i = b.querySelector('i');
      if (i) { i.style.setProperty('color', '#facc15', 'important'); i.style.setProperty('font-size', '13px', 'important'); }
    });
  }
  /* ٧٠٥: pal-ds528 بيحط left/top تحت الأيقونة — بنغلبها وبنمركز البانل في نص الشاشة */
  var CENTER = [['position', 'fixed'], ['left', '50%'], ['right', 'auto'], ['top', '50%'], ['bottom', 'auto'],
    ['transform', 'translate(-50%,-50%)'], ['margin', '0'], ['width', '250px'], ['max-height', '78vh'], ['display', 'flex']];
  function center(d) {
    try {
      if (d.classList.contains('hidden')) return;
      CENTER.forEach(function (kv) {
        if (d.style.getPropertyValue(kv[0]) !== kv[1]) d.style.setProperty(kv[0], kv[1], 'important');
      });
    } catch (e) {}
  }
  function closePanel() {
    var d = document.getElementById('themePaletteDropdown');
    if (!d) return;
    d.classList.add('hidden');
    d.style.setProperty('display', 'none', 'important');
    try { document.documentElement.classList.remove('ds528-open'); } catch (e) {}
  }
  /* ٧٠٦: الدواير الفاضية اللي كانت تحت العنوان مالهاش لازمة — بتتشال */
  function dropSwatches(d) {
    try {
      d.querySelectorAll('.ds-swatch-row').forEach(function (sw) { sw.remove(); });
    } catch (e) {}
  }
  /* ٧٠٧: ✕ بحجم 26×26 بأنماط inline — قاعدة تانية في الستايلشيت بتفرض 44×44 وبتغلب الورقة */
  function styleX(d) {
    try {
      var x = d.querySelector('.ds528-x');
      if (!x) return;
      [['position', 'absolute'], ['top', '4px'], ['left', '4px'], ['right', 'auto'],
        ['width', '26px'], ['height', '26px'], ['min-width', '0'], ['max-width', '26px'],
        ['font-size', '19px'], ['line-height', '1'], ['padding', '0'], ['border-radius', '8px'],
        ['display', 'flex'], ['align-items', 'center'], ['justify-content', 'center'],
        ['z-index', '2'], ['color', '#facc15'], ['background', 'transparent'], ['border', '0']].forEach(function (kv) {
        if (x.style.getPropertyValue(kv[0]) !== kv[1]) x.style.setProperty(kv[0], kv[1], 'important');
      });
    } catch (e) {}
  }
  function go() {
    var d = document.getElementById('themePaletteDropdown');
    if (!d) return;
    css(); dropSwatches(d); paint(d); center(d); styleX(d);
    if (!d.__dsPal702mo) {
      d.__dsPal702mo = 1;
      new MutationObserver(function () {
        if (d.classList.contains('hidden')) return;
        dropSwatches(d); paint(d); center(d); styleX(d);
      }).observe(d, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
    }
    if (!window.__dsPal702esc) {
      window.__dsPal702esc = 1;
      document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape' && e.key !== 'Esc') return;
        var p = document.getElementById('themePaletteDropdown');
        if (!p || p.classList.contains('hidden')) return;
        closePanel();
      }, true);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  [400, 1200, 3000, 6000, 10000].forEach(function (t) { setTimeout(go, t); });
})();
;
/* ==== admin-chats.js?v=412 ==== */
/* سوهاج: لوحة المحادثات للإدارة — قراءة فقط من Supabase عبر RPCs محمية */
(function () {
  'use strict';
  var SB_URL = 'https://ddjdejmzuucdbsprigbz.supabase.co';
  var SB_KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var TEST_SESSIONS = {
    'f51eb4ff-fc07-478e-878b-0f8b087c7fd5': true,
    'b1cb9c8c-96c1-4f83-bba6-ec2382291e49': true
  };
  var sb = null;
  function client() {
    if (sb) return sb;
    if (typeof supabase === 'undefined' || !supabase.createClient) return null;
    sb = supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    return sb;
  }
  function rpc(name, args) {
    var c = client(); if (!c) return Promise.resolve({ error: 'no client' });
    args = args || {};
    var getTok = window.cloudGetToken ? window.cloudGetToken() : Promise.resolve(null);
    return getTok.then(function (tok) {
      if (tok) {
        args.p_token = '';
        return fetch(SB_URL + '/rest/v1/rpc/' + name, { method: 'POST', headers: { apikey: SB_KEY, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: JSON.stringify(args) })
          .then(function (r) { return r.json().then(function (d) { return r.ok ? { data: d } : { error: d }; }); });
      }
      return { error: 'سجّل دخول السحابة من بوابة الإدارة' };
    }).then(function (r) { if (r.error) console.warn('admin rpc', name, r.error); return r; }).catch(function (e) { return { error: e }; });
  }

  var view = 'sessions';        /* sessions | requests | transcript */
  var openSession = null;       /* session object being read */
  var lastData = { sessions: [], requests: [] };
  var pollTimer = null;

  function mk(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function fmtTime(ts) {
    if (!ts) return '';
    try { return new Date(ts).toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }
    catch (_) { return String(ts).slice(0, 16); }
  }
  var STATUS = { open: 'مفتوحة', closed: 'مغلقة', handed_off: 'مع الفريق', needs_sourcing: 'بندور على طلبه' };
  var REQ_STATUS = { new: 'جديد', sourcing: 'جاري التوفير', closed: 'مغلق', done: 'تم', contacted: 'تم التواصل' };
  function statusLabel(s) { return STATUS[s] || s || 'مفتوحة'; }
  function reqStatusLabel(s) { return REQ_STATUS[s] || s || 'جديد'; }
  function money(n) { return n ? Number(n).toLocaleString('ar-EG') + ' ج.م' : ''; }
  function content() { return document.getElementById('chatsContent'); }
  function showClosed() { var c = document.getElementById('chatsShowClosed'); return c && c.checked; }

  /* ===== قائمة المحادثات ===== */
  function renderSessions(rows) {
    var box = content(); box.innerHTML = '';
    if (!rows.length) { box.appendChild(mk('div', 'bg-white border border-slate-200 rounded-2xl p-6 text-center text-slate-500 text-sm font-bold', 'مفيش محادثات لسه. لو في محادثات مغلقة أو اختبارات، فعّل "إظهار المغلقة والاختبارات".')); return; }
    rows.forEach(function (s) {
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
      card.appendChild(mk('div', 'text-[11px] text-slate-400 font-bold', fmtTime(s.last_message_at || s.created_at) + ' • ' + (s.msg_count || 0) + ' رسالة'));
      card.onclick = function () { openTranscript(s); };
      box.appendChild(card);
    });
  }

  /* ===== عرض المحادثة الكاملة ===== */
  function renderTranscript(msgs) {
    var box = content(); box.innerHTML = '';
    var s = openSession || {};
    var head = mk('div', 'bg-navy-900 text-white rounded-2xl p-3.5 flex items-center gap-3');
    var back = mk('button', 'bg-white/15 hover:bg-white/25 text-white font-black text-xs px-3 py-2 rounded-xl cursor-pointer shrink-0', '‹ رجوع');
    back.type = 'button'; back.onclick = function () { view = 'sessions'; openSession = null; refresh(); };
    head.appendChild(back);
    var info = mk('div', 'min-w-0');
    info.appendChild(mk('div', 'font-black text-sm', (s.name || 'زائر بدون اسم') + (s.phone ? ' • ' + s.phone : '')));
    info.appendChild(mk('div', 'text-[11px] text-slate-300 font-bold', statusLabel(s.status) + (TEST_SESSIONS[s.id] ? ' • اختبار' : '') + ' • ' + fmtTime(s.last_message_at || s.created_at)));
    head.appendChild(info);
    box.appendChild(head);

    var thread = mk('div', 'bg-[#e5ddd5] rounded-2xl p-3 flex flex-col gap-2');
    if (!msgs.length) thread.appendChild(mk('div', 'text-center text-slate-500 text-xs font-bold py-6', 'مفيش رسائل في المحادثة دي'));
    msgs.forEach(function (m) {
      var rowCls, bubCls, who = null;
      if (m.sender === 'visitor') { rowCls = 'self-end'; bubCls = 'bg-teal-700 text-white rounded-2xl rounded-tl-md'; }
      else if (m.sender === 'agent') { rowCls = 'self-start'; bubCls = 'bg-emerald-50 border border-emerald-300 text-emerald-950 rounded-2xl rounded-tr-md'; who = 'فريق الإدارة'; }
      else { rowCls = 'self-start'; bubCls = 'bg-white border border-slate-200 text-navy-900 rounded-2xl rounded-tr-md'; who = 'المساعد الذكي'; }
      var bub = mk('div', 'max-w-[85%] px-3 py-2 ' + rowCls + ' ' + bubCls);
      if (who) bub.appendChild(mk('span', 'block text-[10px] font-black opacity-70 mb-0.5', who));
      var body = mk('div', 'text-[13.5px] leading-relaxed font-semibold whitespace-pre-wrap break-words'); body.textContent = m.body || '';
      bub.appendChild(body);
      var meta = mk('div', 'text-[10px] font-bold mt-1 ' + (m.sender === 'visitor' ? 'text-teal-100/80' : 'text-slate-400'), fmtTime(m.created_at) + (m.needs_agent ? ' • طلب تدخل' : ''));
      bub.appendChild(meta);
      thread.appendChild(bub);
    });
    box.appendChild(thread);
  }

  function openTranscript(s) {
    view = 'transcript'; openSession = s;
    var box = content(); box.innerHTML = '';
    box.appendChild(mk('div', 'text-center text-slate-500 text-sm font-bold py-8', 'بنحمل المحادثة...'));
    rpc('admin_chat_messages', { p_session: s.id }).then(function (r) {
      if (view !== 'transcript' || !openSession || openSession.id !== s.id) return;
      renderTranscript((r && r.data) || []);
    });
  }

  /* ===== طلبات العملاء من الشات ===== */
  function renderRequests(rows) {
    var box = content(); box.innerHTML = '';
    if (!rows.length) { box.appendChild(mk('div', 'bg-white border border-slate-200 rounded-2xl p-6 text-center text-slate-500 text-sm font-bold', 'مفيش طلبات مسجلة من الشات لسه.')); return; }
    rows.forEach(function (r) {
      var isClosed = r.status === 'closed';
      var card = mk('div', 'bg-white border rounded-2xl p-4 space-y-1.5 ' + (isClosed ? 'border-slate-200 opacity-75' : 'border-amber-300'));
      var top = mk('div', 'flex items-center justify-between gap-2 flex-wrap');
      top.appendChild(mk('span', 'font-black text-navy-900 text-sm', r.client_name || 'بدون اسم'));
      var stCls = isClosed ? 'bg-slate-200 text-slate-600' : r.status === 'new' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800';
      top.appendChild(mk('span', stCls + ' text-[11px] font-black px-2 py-0.5 rounded-full', reqStatusLabel(r.status)));
      card.appendChild(top);
      if (r.need) card.appendChild(mk('div', 'text-[13px] text-slate-800 font-bold whitespace-pre-wrap break-words', r.need));
      var bits = [];
      if (r.client_phone) bits.push('<i class="fa-solid fa-phone" aria-hidden="true"></i> ' + r.client_phone);
      if (r.location) bits.push('<i class="fa-solid fa-location-dot" aria-hidden="true"></i> ' + r.location);
      if (r.budget_max) bits.push('ميزانية ' + money(r.budget_max));
      if (r.area_min) bits.push('من ' + Number(r.area_min).toLocaleString('ar-EG') + ' م²');
      if (bits.length) card.appendChild(mk('div', 'text-xs text-slate-500 font-bold', bits.join(' • ')));
      if (r.agent_notes) card.appendChild(mk('div', 'text-[11px] text-slate-400 font-semibold', 'ملاحظات الفريق: ' + r.agent_notes));
      card.appendChild(mk('div', 'text-[11px] text-slate-400 font-bold', fmtTime(r.created_at)));
      box.appendChild(card);
    });
  }

  /* ===== تحميل وتحديث ===== */
  function refresh(manual) {
    var box = content(); if (!box) return;
    if (view === 'transcript' && openSession) {
      rpc('admin_chat_messages', { p_session: openSession.id }).then(function (r) {
        if (view !== 'transcript') return;
        renderTranscript((r && r.data) || []);
      });
      return;
    }
    if (view === 'requests') {
      rpc('admin_client_requests', {}).then(function (r) {
        if (view !== 'requests') return;
        lastData.requests = (r && r.data) || [];
        renderRequests(lastData.requests);
      });
      return;
    }
    if (manual) { box.innerHTML = ''; box.appendChild(mk('div', 'text-center text-slate-500 text-sm font-bold py-8', 'بنحمل المحادثات...')); }
    rpc('admin_chat_sessions', { p_include_closed: showClosed() }).then(function (r) {
      if (view !== 'sessions') return;
      lastData.sessions = (r && r.data) || [];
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
      var sec = document.getElementById('chatsSection');
      if (sec && !sec.classList.contains('hidden')) refresh(false);
    }, 15000);
  }

  window.renderChatsAdmin = function (manual) { start(); refresh(!!manual); };
  window.chatsSetView = setView;
})();
