/* ==== appstate-ds575.js?v=42 ==== */
/* appstate.js — يرجع التطبيق لنفس الشاشة بعد الخروج والرجوع (v1)
   بيفضل مقفول لحد ما يتحط ?state=1 أو localStorage.sohag_state='on' */
(function(){
  var KEY='sohag_nav_state_v1', MAX_AGE=2*60*60*1000; // ساعتين
  /* v479: طول الهيستوري وقت تحميل الصفحة — قبل أي pushState من التطبيق */
  var HL0 = (history.length || 0);
  /* v482: مدخل حارس واحد من نفس المستند — عشان الرجوع ما يخرجش من التطبيق
     لما اللي ورا الصفحة يكون مستند تاني (المتصفح بينفّذ الخروج وما بيبعتش popstate) */
  var _ps0 = history.pushState, _rs0 = history.replaceState;
  var _navType = '';
  try { _navType = ((performance.getEntriesByType('navigation') || [])[0] || {}).type || ''; } catch (e) { }
  try {
    /* v482: مصيدة رجوع واحدة عند الإقلاع (مش ٢ ولا ٦)، وأي pushState وقت الإقلاع
       بيتحوّل لـreplaceState عشان مايبقاش فيه entries زيادة */
    if (!(history.state && (history.state.__navGuard || history.state.__trap)) && _navType !== 'reload') {
      _ps0.call(history, { __navGuard: 1 }, '', location.href);
      HL0 = (history.length || HL0);
    }
    history.pushState = function (st, ti, u) { try { return _rs0.call(history, st, ti, u); } catch (e) { } };
    setTimeout(function () { try { history.pushState = _ps0; } catch (e) { } }, 2500);
  } catch (e) { }
  function on(){
    try{
      if(/[?&]state=1/.test(location.search)) return true;
      if(localStorage.getItem('sohag_state')==='on') return true;
    }catch(e){}
    return false;
  }
  /* v2: اتفتح دايمًا (طلب المالك ٣:٠٩ ص) — التطبيق يرجع لنفس الشاشة والموضع بعد الخروج */
  window.__appstateOn=true;
  function val(id){var e=document.getElementById(id);return e?e.value:'';}
  function snap(){
    try{
      var act=document.querySelector('.tab-btn.bg-gold-500');var cur=(act&&act.id&&act.id.indexOf('tab-')===0)?act.id.slice(4):'latest';
      var s={t:cur,q:'',sub:'',st:'',so:val('sortSelect'),y:(window.scrollY||0),hl:(history.length||0),ts:Date.now()};
      try{ s.prem = !!(document.getElementById('premShell') && !document.getElementById('premShell').classList.contains('hidden')); }catch(e){}
      localStorage.setItem(KEY,JSON.stringify(s));
    }catch(e){}
  }
  var tmr=null;
  function snapSoon(){ if(tmr) return; tmr=setTimeout(function(){tmr=null;snap();},350); }
  window.appStateClear=function(){ try{localStorage.removeItem(KEY);}catch(e){} };
  window.appStateSave=snap;

  function read(){
    try{
      var raw=localStorage.getItem(KEY); if(!raw) return null;
      var s=JSON.parse(raw); if(!s||!s.ts) return null;
      if(Date.now()-s.ts>MAX_AGE){ localStorage.removeItem(KEY); return null; }
      return s;
    }catch(e){ return null; }
  }
  /* v479: مسار الاسترجاع كان بيضيف entries زيادة (switchTab الملفوف + pushState بتاعنا)
     ودي كانت بتاكل ضغطات الرجوع. بنقفل pushState طول فترة الاسترجاع بس. */
  function apply(){
    var s=read(); if(!s) return;
    /* v482: ضجيج الاسترجاع بيتحوّل لـreplaceState — مفيش entry جديدة، والـURL بيفضل مظبوط */
    var _ps = history.pushState, _rs = history.replaceState;
    try { history.pushState = function (st, ti, u) { try { return _rs.call(history, st, ti, u); } catch (e) { } }; } catch (e) { }
    setTimeout(function () { try { history.pushState = _ps; } catch (e) { } }, 2200);
    var tries=0;
    (function go(){
      tries++;
      var ready=(document.querySelectorAll('#propertiesGrid > *').length>0) || tries>14;
      if(!ready){ setTimeout(go,150); return; }
      var hlDiff = !!(s.hl && HL0 !== s.hl);
      try{
        if(typeof switchTab==='function' && s.t){ switchTab(s.t); }
        var set=function(id,v){var e=document.getElementById(id); if(e&&v!=null&&v!==''){e.value=v;}};
        set('searchInput',s.q); set('filterSubcat',s.sub); set('filterStatus',s.st); set('sortSelect',s.so);
        if((s.q||s.sub||s.st||s.so) && typeof handleSearchFilter==='function'){ try{handleSearchFilter();}catch(e){} }
        setTimeout(function(){
          try{
            var n=document.querySelectorAll('#propertiesGrid > *').length;
            if(n===0 && (s.q||s.sub||s.st)){
              var cl=function(id){var e=document.getElementById(id); if(e){ if(e.tagName==='SELECT') e.value=''; else e.value=''; }};
              cl('searchInput'); cl('filterSubcat'); cl('filterStatus');
              if(typeof handleSearchFilter==='function') handleSearchFilter();
              var w=document.createElement('div');
              w.style.cssText='position:fixed;bottom:14px;left:50%;transform:translateX(-50%);background:#1e293b;color:#f0c46a;border:1px solid #6b5220;border-radius:12px;padding:8px 14px;font-size:12px;font-weight:800;z-index:9999;box-shadow:0 8px 20px -8px #000';
              w.textContent='بحثك السابق مالوش نتايج — عرضنا كل العروض';
              document.body.appendChild(w);
              setTimeout(function(){try{w.remove();}catch(e){}},4000);
            }
          }catch(e){}
        },600);
        if(s.prem && typeof window.premOpen==='function'){ try{window.premOpen();}catch(e){} }
        if(!hlDiff) setTimeout(function(){ try{ window.scrollTo(0, s.y||0); }catch(e){} },180);
      }catch(e){}
    })();
  }
  document.addEventListener('DOMContentLoaded',function(){
    var _st=window.switchTab;
    if(typeof _st==='function' && !_st.__stWrapped){
      var w=function(tab){ var r=_st.apply(this,arguments); snapSoon(); return r; };
      w.__stWrapped=true; window.switchTab=w;
    }
    var _hf=window.handleSearchFilter;
    if(typeof _hf==='function' && !_hf.__stWrapped){
      var w2=function(){ var r=_hf.apply(this,arguments); snapSoon(); return r; };
      w2.__stWrapped=true; window.handleSearchFilter=w2;
    }
    window.addEventListener('scroll',snapSoon,{passive:true});
    window.addEventListener('pagehide',snap);
    document.addEventListener('visibilitychange',function(){ if(document.hidden) snap(); });
    apply();
  });

  document.addEventListener('DOMContentLoaded',function(){
    var _ha=window.handleAdminAccess;
    if(typeof _ha==='function' && !_ha.__stClear){
      var w=function(){
        var r=_ha.apply(this,arguments);
        try{
          var still=document.documentElement.classList.contains('adm-on')||document.body.classList.contains('adm-on');
          if(!still) window.appStateClear();
        }catch(e){}
        return r;
      };
      w.__stClear=true; window.handleAdminAccess=w;
    }
  });
  ['logout','adminLogout','doLogout','signOut'].forEach(function(n){
    try{
      if(typeof window[n]==='function' && !window[n].__stClear){
        var o=window[n];
        var w3=function(){ window.appStateClear(); return o.apply(this,arguments); };
        w3.__stClear=true; window[n]=w3;
      }
    }catch(e){}
  });
})();
;
/* ==== grid-ds578.js?v=42 ==== */
/* 542: تنظيف شبكة الأقسام — شيل خريطة المدينة والأخبار والمدن (موجودين في الشريط السفلي/صفحة الدخول)، وفيديوهات تهمك آخر واحدة */
(function () {
  'use strict';
  /* 578: القايمة دي هي صاحبة قرار الإخفاء — applySections بيقراها ومش بيمسح الإخفاء بعد أي تعديل إداري */
  var HIDE = ['tab-citymap', 'tab-news', 'tab-gate'];
  window.__dsHiddenTabs = HIDE.slice();
  function go() {
    try {
      (window.__dsHiddenTabs || HIDE).forEach(function (id) {
        var e = document.getElementById(id);
        if (e) e.style.setProperty('display', 'none', 'important');
      });
      var vids = document.getElementById('tab-videos');
      if (vids && vids.parentElement) {
        var host = vids.parentElement;
        var last = host.querySelector('#tab-chats') || host.lastElementChild;
        if (last && last !== vids && vids.nextElementSibling !== last) host.appendChild(vids);
      }
      /* حالة فراغ لقسم الأخبار */
      var sec = document.getElementById('newsSection');
      if (sec) {
        var list = sec.querySelector('#newsList, .news-list, #newsGrid') || sec;
        var empty = sec.querySelector('.ds-news-empty');
        var items = sec.querySelectorAll('[data-news-id], .news-card, .news-item');
        if (empty && items.length) { empty.remove(); empty = null; }
        if (!empty && items.length === 0) {
          var d = document.createElement('div');
          d.className = 'ds-news-empty';
          d.style.cssText = 'padding:28px 16px;text-align:center;color:#94a3b8;font-weight:800;font-size:13px';
          d.innerHTML = '<i class="fa-solid fa-newspaper" style="font-size:22px;color:#D4AF37;display:block;margin-bottom:8px"></i>لا توجد أخبار';
          list.appendChild(d);
        }
      }
      return true;
    } catch (e) { return false; }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  [600, 1800, 3500, 6000].forEach(function (t) { setTimeout(go, t); });
})();
;
/* ==== news-img-ds544.js?v=42 ==== */
/* 615: صور الخبر — جاليري جوه الكارت (شريط أفقي + عدّاد) والدوسة تفتح الصورة بحجم الشاشة.
   بيترسم لو الخبر فيه images[]، ومابيكسرش الأخبار القديمة اللي بلا صور. */
(function () {
  'use strict';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function urlOf(x) {
    var u = typeof x === 'string' ? x : (x && x.url) || '';
    if (!u) return '';
    if (/^https?:/i.test(u) || u.charAt(0) === '/') return u;
    /* الستيدج عايش تحت /stage-mock1/ والصور مرفوعة على جذر الأصل — نرفع المسار للجذر */
    return (location.pathname.indexOf('/stage-mock1/') === 0 ? '/' : '') + u;
  }

  function viewer(list, start) {
    var i = start || 0;
    var v = document.createElement('div');
    v.id = 'dsNewsViewer';
    v.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000;display:flex;align-items:center;justify-content:center';
    function paint() {
      v.innerHTML = ''
        + '<img src="' + list[i] + '" style="max-width:100%;max-height:100%;object-fit:contain">'
        + '<div style="position:absolute;top:14px;left:14px;background:#000a;color:#fff;border-radius:12px;padding:6px 10px;font:800 12px Cairo,sans-serif;direction:ltr;unicode-bidi:isolate">' + (i + 1) + ' / ' + list.length + '</div>'
        + '<button id="dsNvClose" style="position:absolute;top:10px;right:10px;background:#000a;color:#fff;border:0;border-radius:12px;width:38px;height:38px;font-size:18px;cursor:pointer">✕</button>'
        + (list.length > 1 ? '<button id="dsNvPrev" style="position:absolute;right:8px;bottom:50%;transform:translateY(50%);background:#000a;color:#fff;border:0;border-radius:50%;width:40px;height:40px;font-size:18px;cursor:pointer">›</button>' : '')
        + (list.length > 1 ? '<button id="dsNvNext" style="position:absolute;left:8px;bottom:50%;transform:translateY(50%);background:#000a;color:#fff;border:0;border-radius:50%;width:40px;height:40px;font-size:18px;cursor:pointer">‹</button>' : '');
      document.getElementById('dsNvClose').onclick = function () { v.remove(); };
      if (list.length > 1) {
        document.getElementById('dsNvPrev').onclick = function () { i = (i - 1 + list.length) % list.length; paint(); };
        document.getElementById('dsNvNext').onclick = function () { i = (i + 1) % list.length; paint(); };
      }
    }
    document.body.appendChild(v);   /* ٦١٨: لازم يتضاف للصفحة قبل الرسم، وإلا getElementById بيرجع null */
    paint();
  }

  function build(card, list, title) {
    var gal = document.createElement('div');
    gal.className = 'ds-news-gal';
    gal.style.cssText = 'position:relative;margin-bottom:8px';
    var strip = document.createElement('div');
    strip.style.cssText = 'display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none';
    list.forEach(function (src, idx) {
      var im = document.createElement('img');
      im.className = 'ds-news-img';
      im.src = src;
      im.alt = (title || '').slice(0, 60);
      im.style.cssText = 'flex:0 0 100%;scroll-snap-align:start;width:100%;height:170px;object-fit:cover;border-radius:14px;display:block';
      im.onclick = function () { viewer(list, idx); };
      strip.appendChild(im);
    });
    var badge = document.createElement('div');
    badge.className = 'ds-news-count';
    badge.style.cssText = 'position:absolute;bottom:10px;left:10px;background:#000a;color:#fff;border-radius:10px;padding:3px 8px;font:800 11px Cairo,sans-serif;direction:ltr;unicode-bidi:isolate';
    badge.textContent = '1 / ' + list.length;
    strip.addEventListener('scroll', function () {
      var w = strip.clientWidth + 8;
      var k = Math.min(list.length, Math.max(1, Math.round(strip.scrollLeft / w) + 1));
      badge.textContent = k + ' / ' + list.length;
    }, { passive: true });
    gal.appendChild(strip);
    if (list.length > 1) gal.appendChild(badge);
    return gal;
  }

  /* ٦٠٠: تفاصيل الخبر — نقاط مختصرة + صور الخبر، والدوسة على أي صورة تفتحها بحجم الشاشة */
  function bulletsOf(txt) {
    var t = String(txt || '').replace(/\s+/g, ' ').trim();
    if (!t) return [];
    var parts = t.split(/(?<=[.!؟])\s+|\s+•\s+/).filter(function (x) { return x.trim().length > 12; });
    if (parts.length < 2) parts = t.split(/[،,]\s+/).filter(function (x) { return x.trim().length > 12; });
    if (!parts.length) parts = [t];
    return parts.slice(0, 5);
  }
  function openDetails(it, list) {
    try {
      var old = document.getElementById('dsNewsDetail'); if (old) old.remove();
      var m = document.createElement('div');
      m.id = 'dsNewsDetail';
      m.dir = 'rtl';
      m.style.cssText = 'position:fixed;inset:0;z-index:2147482900;background:rgba(3,8,16,.9);display:flex;align-items:flex-end';
      var bl = bulletsOf(it.body || '');
      var bulletsHtml = bl.length ? '<ul style="margin:6px 0 10px;padding-inline-start:18px;color:#dbe4f0;font:700 12.5px Cairo,sans-serif;line-height:1.95">' + bl.map(function (b) { return '<li style="margin-bottom:6px">' + b.replace(/</g, '&lt;') + '</li>'; }).join('') + '</ul>' : '';
      var strip = '<div style="display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:4px">' + list.slice(0, 8).map(function (src, i) {
        return '<img data-i="' + i + '" src="' + src + '" style="flex:0 0 62%;scroll-snap-align:start;height:150px;object-fit:cover;border-radius:12px">';
      }).join('') + '</div>';
      m.innerHTML = '<div style="background:#0b1626;color:#e8eefc;width:100%;max-height:88vh;overflow:auto;border-radius:18px 18px 0 0;padding:16px;font-family:Cairo,sans-serif">'
        + '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:6px">'
        + '<div style="font:900 15px Cairo,sans-serif;line-height:1.7">' + String(it.title || '').replace(/</g, '&lt;') + '</div>'
        + '<button id="dsNdClose" style="background:#16273f;color:#e6c36a;border:1px solid #c9a24a66;border-radius:10px;width:32px;height:32px;font-size:16px;cursor:pointer">✕</button></div>'
        + '<div style="color:#93a7c2;font:800 11.5px Cairo,sans-serif;margin-bottom:8px">' + String(it.date || '') + (it.time_ar ? ' • ' + it.time_ar : '') + '</div>'
        /* ٦١٤: النص الكامل مرة واحدة بس — النقاط كانت مقتطعة من نفس الـbody فكانت بتتكرر */
        + (it.body ? '<div style="color:#c8d3e2;font:700 12.5px Cairo,sans-serif;line-height:1.95;margin-bottom:10px">' + String(it.body).replace(/</g, '&lt;') + '</div>' : '')
        + strip + '</div>';
      document.body.appendChild(m);
      document.getElementById('dsNdClose').onclick = function () { m.remove(); };
      m.addEventListener('click', function (e) { if (e.target === m) m.remove(); });
      m.querySelectorAll('img[data-i]').forEach(function (im) {
        im.onclick = function () { viewer(list, Number(im.getAttribute('data-i')) || 0); };
      });
    } catch (e) {}
  }
  /* ٦١٠: فتح تفاصيل الخبر من بره (شريط آخر الأخبار) */
  window.dsNewsOpen = function (title) {
    try {
      var items = (typeof newsItems !== 'undefined' && Array.isArray(newsItems)) ? newsItems : (window.newsItems || []);
      var t = String(title || '').trim();
      var it = null;
      for (var i = 0; i < items.length; i++) { if (String(items[i].title || '').trim() === t) { it = items[i]; break; } }
      if (!it) { for (var j = 0; j < items.length; j++) { if (t && String(items[j].title || '').indexOf(t.slice(0, 20)) === 0) { it = items[j]; break; } } }
      if (!it) return false;
      var list = (it.images || (it.img ? [it.img] : [])).map(urlOf).filter(Boolean);
      openDetails(it, list);
      return true;
    } catch (e) { return false; }
  };
  function run() {
    try {
      var grid = document.getElementById('newsGrid');
      if (!grid) return;
      var items = (typeof newsItems !== 'undefined' && Array.isArray(newsItems)) ? newsItems : (window.newsItems || []);
      if (!items.length) return;
      var cards = grid.children;
      for (var i = 0; i < cards.length && i < items.length; i++) {
        (function (i) {
        var it = items[i], card = cards[i];
        var imgs = it && (it.images || (it.img ? [it.img] : null));
        if (!it || !imgs || !imgs.length) return;
        if (card.querySelector('.ds-news-gal')) return;
        var list = imgs.map(urlOf).filter(Boolean);
        if (!list.length) return;
        var old = card.querySelector('.ds-news-img');
        if (old) old.remove();
        var host = card.querySelector('div');
        if (host) {
          host.insertBefore(build(card, list, it.title), host.firstChild);
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'ds-news-detail-btn';
          btn.textContent = 'تفاصيل الخبر';
          btn.style.cssText = 'margin-top:8px;background:#16273f;color:#e6c36a;border:1px solid #c9a24a66;border-radius:12px;padding:9px 14px;font:900 12px Cairo,sans-serif;cursor:pointer';
          btn.onclick = function () { openDetails(it, list); };
          host.appendChild(btn);
        }
        })(i);
      }
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  [800, 2000, 4000].forEach(function (t) { setTimeout(run, t); });
  /* ٦١٧: كروت الأخبار بتترسم لما تاب الأخبار يتفتح — لازم نبني الجاليري ساعتها كمان */
  function watch() {
    try {
      var grid = document.getElementById('newsGrid');
      if (!grid) return setTimeout(watch, 1200);
      new MutationObserver(function () { run(); }).observe(grid, { childList: true });
      var n = 0, iv = setInterval(function () { run(); if (++n > 20) clearInterval(iv); }, 1500);
    } catch (e) {}
  }
  watch();
})();
;
/* ==== tileicons-ds546.js?v=42 ==== */
/* 546: أيقونات بلاطات الأقسام — الشركات ووحدات سكنية بالتقسيط، بنفس وزن ولون البرق في «فرصة» */
(function () {
  'use strict';
  var MAP = [
    { id: 'coBtn', cls: 'fa-solid fa-building' },
    { id: 'instTopBtn', cls: 'fa-solid fa-house-chimney-window' }
  ];
  function go() {
    MAP.forEach(function (m) {
      var el = document.getElementById(m.id);
      if (!el || el.querySelector('i.tile-ic')) return;
      var i = document.createElement('i');
      i.className = m.cls + ' tile-ic';
      i.style.cssText = 'font-size:13px;color:#E6C36A;display:block;margin-bottom:2px';
      el.insertBefore(i, el.firstChild);
      el.style.setProperty('flex-direction', 'column', 'important');
      el.style.setProperty('align-items', 'center', 'important');
      el.style.setProperty('justify-content', 'center', 'important');
      el.style.setProperty('gap', '2px', 'important');
      el.style.setProperty('text-align', 'center', 'important');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  [500, 1500, 3000, 6000].forEach(function (t) { setTimeout(go, t); });
})();
;
/* ==== locnews-ds556.js?v=42 ==== */
/* 556: صور الخبر في شاشة الخبر + حقل اللوكيشن لكل كارت معروض */
(function () {
  'use strict';
  function props() { try { return window.__props || []; } catch (e) { return []; } }

  function mapUrl(it) {
    var lat = it.lat || it.latitude, lng = it.lng || it.longitude || it.lon;
    if (lat && lng) return 'https://www.google.com/maps/search/?api=1&query=' + lat + ',' + lng;
    if (it.location) return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(it.location + ' سوهاج الجديدة');
    return null;
  }

  function addLocation() {
    var cards = document.querySelectorAll('.hb-card');
    var list = props();
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (card.querySelector('.ds-loc')) continue;
      var it = null;
      for (var j = 0; j < list.length; j++) {
        var t = (list[j].title || '').trim();
        if (t && (card.textContent || '').indexOf(t.slice(0, 18)) !== -1) { it = list[j]; break; }
      }
      var box = document.createElement('div');
      box.className = 'ds-loc';
      box.style.cssText = 'display:flex;align-items:center;gap:6px;margin:6px 0 0;font-size:11px;font-weight:800';
      if (!it || !it.location) {
        box.innerHTML = '<i class="fa-solid fa-location-slash" style="color:#94a3b8"></i><span style="color:#94a3b8">الموقع غير محدد</span>';
      } else {
        var u = mapUrl(it);
        box.innerHTML = '<i class="fa-solid fa-location-dot" style="color:#D4AF37"></i>' +
          '<span style="color:#cbd5e1">' + it.location + '</span>' +
          (u ? '<a href="' + u + '" target="_blank" rel="noopener noreferrer" style="margin-inline-start:6px;background:#D4AF37;color:#0b1626;border-radius:8px;padding:2px 8px;text-decoration:none">الخريطة</a>' : '');
      }
      var host = card.querySelector('div') || card;
      host.appendChild(box);
    }
  }

  function newsImages() {
    try {
      var modal = document.getElementById('newsModal');
      if (!modal || modal.classList.contains('hidden')) return;
      var imgs = window.__dsOpenNewsImages || [];
      if (!imgs.length) return;
      var host = modal.querySelector('.max-h-full, .box, div');
      if (!host || host.querySelector('.ds-newsitem-img')) return;
      var wrap = document.createElement('div');
      wrap.className = 'ds-newsitem-img';
      wrap.style.cssText = 'display:flex;gap:6px;overflow-x:auto;margin:8px 0';
      imgs.forEach(function (src) {
        var im = document.createElement('img');
        im.src = src; im.style.cssText = 'width:100%;max-width:220px;height:140px;object-fit:cover;border-radius:12px';
        wrap.appendChild(im);
      });
      host.appendChild(wrap);
    } catch (e) {}
  }

  function go() { addLocation(); newsImages(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  [700, 1500, 3000, 5000, 8000].forEach(function (t) { setTimeout(go, t); });
  setInterval(go, 2500);
})();
;
/* ==== navlbl-ds567.js?v=42 ==== */
/* 567: «تواصل معنا» تبقى «تواصل» على 374px وأقل */
(function () {
  'use strict';
  function apply() {
    try {
      var nav = document.getElementById('dsBottomNav');
      if (!nav) return;
      var b = [].slice.call(nav.querySelectorAll('button')).filter(function (x) { return /تواصل/.test(x.textContent || ''); })[0];
      if (!b) return;
      var sp = b.querySelector('span');
      if (!sp) return;
      var short = window.innerWidth <= 374;
      var want = short ? 'تواصل' : 'تواصل معنا';
      if (sp.textContent !== want) sp.textContent = want;
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
  [600, 1500, 3000].forEach(function (t) { setTimeout(apply, t); });
  window.addEventListener('resize', apply);
})();
;
/* ==== videos-ds494.js?v=42 ==== */
/* ============================================================
   فيديوهات تهمك في مدينة سوهاج الجديدة — ستيدج فقط (v494)
   - البيانات من المفتاح abuelhamd_videos (app_kv_stage وقت الحفظ في السحابة)،
     مش هاردكود: أي فيديو جديد يظهر من غير أي تغيير في الكود.
   - مفيش إيموجي: أيقونات Font Awesome المستضافة عندنا.
   - ذهبي واحد: #EAB308 للتعبئة و #F5D77A للنص.
   - التشغيل جوه التطبيق بنفس مشغّل الفيديو الموجود (resolveEmbedVideo +
     videoPlayerModal) فمفيش خروج من التطبيق ولا صفحة تايهة.
   ============================================================ */
(function () {
  'use strict';
  var KEY = 'abuelhamd_videos';
  var GOLD = '#EAB308', GOLD_TXT = '#F5D77A';

  /* ٦١٥: ممنوع أي عنصر «مثال» — القائمة يدوية بالكامل من لوحة التحكم */
  var SAMPLES = [];
  try { if (typeof CLOUD_SYNC_KEYS !== 'undefined' && CLOUD_SYNC_KEYS.indexOf(KEY) === -1) CLOUD_SYNC_KEYS.push(KEY); } catch (e) {}

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (Array.isArray(v)) return v;
    } catch (e) {}
    return null;
  }
  function write(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
    if (typeof cloudSaveVerified === 'function') {
      cloudSaveVerified(KEY).then(function (r) {
        if (!r || !r.ok) { try { showToast('اتحفظ على الجهاز بس — السحابة مش راضية'); } catch (e) {} }
      });
    }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function openVid(url, title, poster, summary) {
    /* 1226: تيك توك مش بيشغّل مدمج في التطبيق (بيطلع كارت «Watch on TikTok») —
       فالزرار بيفتحه بره برسالة واضحة بدل ما يبقى زرار بيكدب */
    if (/tiktok\.com/i.test(url || '')) {
      var _w = null;
      try { _w = window.open(url, '_blank'); } catch (e0) {}
      if (_w) {
        try { if (typeof showToast === 'function') showToast('الفيديو هيفتح في تيك توك'); } catch (e1) {}
        return;
      }
      /* المتصفح قافل النوافذ (أو WebView): منسيبش التطبيق — بنعرض مشغل تيك توك نفسه
         اللي فيه زرار Watch now، مع رسالة واضحة */
      try { if (typeof showToast === 'function') showToast('الفيديو هيفتح في تيك توك — دوس Watch now'); } catch (e2) {}
    }
    var resolved = (typeof resolveEmbedVideo === 'function') ? resolveEmbedVideo(url) : null;
    if (!resolved) { try { showToast('الرابط مش صالح'); } catch (e) {} return; }
    if (resolved.type === 'external') { try { showToast('الفيديو ده مش بيشتغل جوه التطبيق'); } catch (e) {} return; }
    var ttl = document.getElementById('videoPlayerTitle');
    if (ttl) ttl.textContent = title || 'فيديو';
    var vEl = document.getElementById('internalVideoEl');
    var iEl = document.getElementById('internalVideoIframe');
    if (vEl) { vEl.pause(); vEl.removeAttribute('src'); }
    if (iEl) iEl.src = '';
    if (resolved.type === 'video') {
      if (iEl) iEl.classList.add('hidden');
      if (vEl) {
        vEl.classList.remove('hidden');
        try { vEl.setAttribute('preload', 'none'); vEl.setAttribute('playsinline', ''); vEl.setAttribute('controls', ''); if (poster) vEl.setAttribute('poster', poster); } catch (e) {}
        vEl.src = resolved.src;
        /* ٦٥٦: المشغّل ياخد نسبة الفيديو نفسه (طولي/عرضي) بدل صندوق ١٦:٩ وفاضي سواد */
        try {
          var box = document.getElementById('vpBox');
          if (box) { box.style.aspectRatio = '16/9'; box.style.width = '100%'; box.style.maxHeight = '72vh'; }
          vEl.onloadedmetadata = function () {
            try {
              var w = vEl.videoWidth || 16, h = vEl.videoHeight || 9;
              if (box) {
                box.style.aspectRatio = w + '/' + h;
                box.style.width = (h > w) ? 'min(100%, calc(72vh * ' + (w / h).toFixed(4) + '))' : '100%';
                box.style.margin = '0 auto';
              }
            } catch (e) {}
          };
        } catch (e) {}
        vEl.play().catch(function () {});
      }
    } else {
      if (vEl) vEl.classList.add('hidden');
      if (iEl) { iEl.classList.remove('hidden'); iEl.src = resolved.src; }
    }
    try {
      var sm = document.getElementById('vpSummary');
      if (sm) { if (summary) { sm.textContent = summary; sm.classList.remove('hidden'); } else { sm.textContent = ''; sm.classList.add('hidden'); } }
    } catch (e) {}
    var m = document.getElementById('videoPlayerModal');
    if (m) { m.classList.remove('hidden'); m.classList.add('flex'); }
  }
  window.openVideoFromLibrary = openVid;
  var CURRENT = [];
  window.openVideoFromLibraryIndex = function (i) {
    var v = CURRENT[i];
    if (!v) return;
    /* ٦٥٢: بنشغّل الملف المستضاف عندنا لو موجود، وإلا نجرّب الرابط الأصلي */
    openVid(v.src || v.u, v.t, v.poster || v.cover, v.s);
  };

  function addVideo() {
    if (!window.isAdminMode) { try { showToast('الإضافة للإدارة بس'); } catch (e) {} return; }
    var title = prompt('عنوان الفيديو');
    if (!title) return;
    var url = prompt('رابط الفيديو (يوتيوب / تيك توك / فيسبوك / جوجل درايف / ملف mp4)');
    if (!url) return;
    var list = read() || [];
    list.push({ t: title.trim(), u: url.trim() });
    write(list);
    render();
    try { showToast('اتضاف الفيديو'); } catch (e) {}
  }
  window.addVideoEntry = addVideo;

  /* ٦٥٢: مصفوفة فيديوهات المالك (٧) — المسارات جاهزة لحد ما الملفات تترفع على media/tiktok/ */
  var DEMO = [
 {
  "t": "المدينة ناقصة حاجة… مش مباني وبس",
  "s": "رأي ومقترح: المدينة ظهير صحراوي وألوان العمارات بتدوب في لون الجبل، وبيطالب بهوية لونية تكسر ده زي سكن الشباب الأبيض وجاردن سيتي، مع الحفاظ على التشجير.",
  "u": "https://www.tiktok.com/@mohamedaliaboelhamd/video/7644766385649847573",
  "src": "media/tiktok/video-7-7644766385649847573.mp4",
  "cover": "media/tiktok/cover-new-7.jpg",
  "dur": 148,
  "views": 464,
  "sort": 1,
  "hidden": false,
  "poster": "media/tiktok/cover-new-7.jpg",
  "date": "2026-05-28"
 },
 {
  "t": "أسعار سوهاج الجديدة… مين اللي بيرفعها؟",
  "s": "بيقول إن أسعار سوهاج الجديدة مبالغ فيها وإن المنافسة بقت بتزوّد السعر مش بتقلله، وبيطالب برقابة على الأسعار في الإسكان الاجتماعي والكومباوندات والمجاورات وشريط المطار والحي الأول والتالت.",
  "u": "https://www.tiktok.com/@mohamedaliaboelhamd/video/7644765268971146516",
  "src": "media/tiktok/video-6-7644765268971146516.mp4",
  "cover": "media/tiktok/cover-new-6.jpg",
  "dur": 76,
  "views": 508,
  "sort": 2,
  "hidden": false,
  "poster": "media/tiktok/cover-new-6.jpg",
  "date": "2026-05-28"
 },
 {
  "t": "قبل ما تتعاقد مع أي شركة… ٥ حاجات تحميك من الخسارة",
  "s": "شرح خمس حاجات يبص عليها المشتري قبل التعاقد: سابقة خبرة الشركة، التنفيذ الفعلي على الأرض ومواعيد التسليم، آراء العملاء اللي اشتروا فعلًا، موقع المشروع، وهل نشاطك التجاري مناسب للمحيط.",
  "u": "https://www.tiktok.com/@mohamedaliaboelhamd/video/7636204728078159125",
  "src": "media/tiktok/video-2-7636204728078159125.mp4",
  "cover": "media/tiktok/cover-new-2.jpg",
  "dur": 176,
  "views": 553,
  "sort": 3,
  "hidden": false,
  "poster": "media/tiktok/cover-new-2.jpg",
  "date": "2026-05-05"
 },
 {
  "t": "الحي الثالث في سوهاج الجديدة… شوفه بعينك",
  "s": "فيديو من غير كلام، موسيقى بس، بيعرض عمارات وفلل الحي الثالث في سوهاج الجديدة من الشارع، وفيه رقمه على الشاشة.",
  "u": "https://www.tiktok.com/@mohamedaliaboelhamd/video/7626939194895551765",
  "src": "media/tiktok/video-5-7626939194895551765.mp4",
  "cover": "media/tiktok/cover-new-5.jpg",
  "dur": 41,
  "views": 836,
  "sort": 4,
  "hidden": false,
  "poster": "media/tiktok/cover-new-5.jpg",
  "date": "2026-04-10"
 },
 {
  "t": "٥٠٠ ألف في إيدك؟ اعرف تجيب بيهم إيه في سوهاج الجديدة",
  "s": "بيشرح إن الـ٥٠٠ ألف تجيب شقة إسكان اجتماعي في دور مرتفع، أو تبقى مقدم لشقة كومباوند أو محل تجاري، وبيمهد لفيديو اللي بعده عن المليون.",
  "u": "https://www.tiktok.com/@mohamedaliaboelhamd/video/7623418128525036821",
  "src": "media/tiktok/video-1-7623418128525036821.mp4",
  "cover": "media/tiktok/cover-new-1.jpg",
  "dur": 51,
  "views": 329,
  "sort": 5,
  "hidden": false,
  "poster": "media/tiktok/cover-new-1.jpg",
  "date": "2026-03-31"
 },
 {
  "t": "٢٧٦ متر دور أرضي… جولة جوه الوحدة قبل ما تحجز",
  "s": "بيمشي جوه وحدة تحت الإنشاء ٢٧٦ متر دور أرضي: صالة كبيرة، مطبخ، أربع غرف، حمام ضيوف وحمام تاني وماستر، وبيوضح فيو الحديقة الخلفي.",
  "u": "https://www.tiktok.com/@mohamedaliaboelhamd/video/7623088126642162964",
  "src": "media/tiktok/video-4-7623088126642162964.mp4",
  "cover": "media/tiktok/cover-new-4.jpg",
  "dur": 75,
  "views": 286,
  "sort": 6,
  "hidden": false,
  "poster": "media/tiktok/cover-new-4.jpg",
  "date": "2026-03-30"
 },
 {
  "t": "الكومباوند اللي هتسكن فيه… ٥ حاجات لازم تتأكد منها",
  "s": "شرح معايير اختيار الكومبوند: سابقة خبرة الشركة وتسليمها في المواعيد، خدمات حقيقية مش على الورق، الموقع والخدمات حواليه، إن الخدمات تبقى جوه السور، وقراءة بنود العقد.",
  "u": "https://www.tiktok.com/@mohamedaliaboelhamd/video/7601668402146561301",
  "src": "media/tiktok/video-3-7601668402146561301.mp4",
  "cover": "media/tiktok/cover-new-3.jpg",
  "dur": 216,
  "views": 1167,
  "sort": 7,
  "hidden": false,
  "poster": "media/tiktok/cover-new-3.jpg",
  "date": "2026-02-01"
 }
];
  /* 1226 — فيديوهات المجاورات (يوتيوب شورتس لو موجود، وإلا كانوني تيك توك) + القديمة بعدهم */
  try {
    var FX1226 = [
 {
  "t": "مجاورة ٤٩… ٩٠٠ قطعة أرض على الطبيعة",
  "s": "مجاورة ٤٩ · ٩٠٠ قطعة أرض · متوسط القطعة ٢٧٦ م² · المتوسط غير مرفق. جولة مصورة على أرض المجاورة.",
  "u": "https://www.tiktok.com/@mohamedaliaboelhamd/video/7723238654772071701",
  "cover": "/media/tiktok/cover-ja-49.jpg",
  "poster": "/media/tiktok/cover-ja-49.jpg",
  "dur": 42,
  "views": 79,
  "sort": 1,
  "hidden": false,
  "date": "2026-12-25"
 },
 {
  "t": "مجاورة ٤٨… ٨٠١ قطعة أرض على الطبيعة",
  "s": "مجاورة ٤٨ · ٨٠١ قطعة أرض · متوسط القطعة ٢٧٦ م² · المتوسط غير مرفق. جولة مصورة على أرض المجاورة.",
  "u": "https://www.tiktok.com/@mohamedaliaboelhamd/video/7723238234066603284",
  "cover": "/media/tiktok/cover-ja-48.jpg",
  "poster": "/media/tiktok/cover-ja-48.jpg",
  "dur": 42,
  "views": 88,
  "sort": 2,
  "hidden": false,
  "date": "2026-12-25"
 },
 {
  "t": "مجاورة ٤٧… ٦٤٩ قطعة أرض على الطبيعة",
  "s": "مجاورة ٤٧ · ٦٤٩ قطعة أرض · متوسط القطعة ٢٧٦ م² · المتوسط غير مرفق. جولة مصورة على أرض المجاورة.",
  "u": "https://www.tiktok.com/@mohamedaliaboelhamd/video/7723237648768290069",
  "cover": "/media/tiktok/cover-ja-47.jpg",
  "poster": "/media/tiktok/cover-ja-47.jpg",
  "dur": 42,
  "views": 67,
  "sort": 3,
  "hidden": false,
  "date": "2026-12-25"
 },
 {
  "t": "مجاورة ٤٦… ٦١٣ قطعة أرض على الطبيعة",
  "s": "مجاورة ٤٦ · ٦١٣ قطعة أرض · متوسط القطعة ٢٧٦ م² · المتوسط غير مرفق. جولة مصورة على أرض المجاورة.",
  "u": "https://www.tiktok.com/@mohamedaliaboelhamd/video/7723237294714490133",
  "cover": "/media/tiktok/cover-ja-46.jpg",
  "poster": "/media/tiktok/cover-ja-46.jpg",
  "dur": 42,
  "views": 79,
  "sort": 4,
  "hidden": false,
  "date": "2026-12-25"
 },
 {
  "t": "مجاورة ٤٥… ٦١٧ قطعة أرض على الطبيعة",
  "s": "مجاورة ٤٥ · ٦١٧ قطعة أرض · متوسط القطعة ٢٧٦ م² · المتوسط غير مرفق. جولة مصورة على أرض المجاورة.",
  "u": "https://www.tiktok.com/@mohamedaliaboelhamd/video/7723236871660260628",
  "cover": "/media/tiktok/cover-ja-45.jpg",
  "poster": "/media/tiktok/cover-ja-45.jpg",
  "dur": 42,
  "views": 74,
  "sort": 5,
  "hidden": false,
  "date": "2026-12-25"
 },
 {
  "t": "مجاورة ٢٤… ٣٨٩ قطعة أرض على الطبيعة",
  "s": "مجاورة ٢٤ · ٣٨٩ قطعة أرض · متوسط القطعة ٢٧٦ م² · المتوسط غير مرفق. جولة مصورة على أرض المجاورة.",
  "u": "https://www.tiktok.com/@mohamedaliaboelhamd/video/7723236439265234228",
  "cover": "/media/tiktok/cover-ja-24.jpg",
  "poster": "/media/tiktok/cover-ja-24.jpg",
  "dur": 42,
  "views": 123,
  "sort": 6,
  "hidden": false,
  "date": "2026-12-25"
 },
 {
  "t": "مجاورة ٢٥… ٨٤٠ قطعة أرض على الطبيعة",
  "s": "مجاورة ٢٥ · ٨٤٠ قطعة أرض · متوسط القطعة ٢٧٦ م² · المتوسط غير مرفق. جولة مصورة على أرض المجاورة.",
  "u": "https://www.tiktok.com/@mohamedaliaboelhamd/video/7723236036335193365",
  "cover": "/media/tiktok/cover-ja-25.jpg",
  "poster": "/media/tiktok/cover-ja-25.jpg",
  "dur": 42,
  "views": 75,
  "sort": 7,
  "hidden": false,
  "date": "2026-12-25"
 },
 {
  "t": "مجاورة ٢٣… ٣٣٥ قطعة أرض على الطبيعة",
  "s": "مجاورة ٢٣ · ٣٣٥ قطعة أرض · متوسط القطعة ٢١٠ م² · المتوسط غير مرفق. جولة مصورة على أرض المجاورة.",
  "u": "https://www.tiktok.com/@mohamedaliaboelhamd/video/7723235148765908244",
  "cover": "/media/tiktok/cover-ja-23.jpg",
  "poster": "/media/tiktok/cover-ja-23.jpg",
  "dur": 42,
  "views": 80,
  "sort": 8,
  "hidden": false,
  "date": "2026-12-25"
 },
 {
  "t": "مجاورة ٢٢… ٥٩٩ قطعة أرض على الطبيعة",
  "s": "مجاورة ٢٢ · ٥٩٩ قطعة أرض · متوسط القطعة ٢١٠ م² · المتوسط غير مرفق. جولة مصورة على أرض المجاورة.",
  "u": "https://www.tiktok.com/@mohamedaliaboelhamd/video/7723234508887346452",
  "cover": "/media/tiktok/cover-ja-22.jpg",
  "poster": "/media/tiktok/cover-ja-22.jpg",
  "dur": 42,
  "views": 66,
  "sort": 9,
  "hidden": false,
  "date": "2026-12-25"
 },
 {
  "t": "مجاورة ٣٤… ٣٧٦ قطعة أرض على الطبيعة",
  "s": "مجاورة ٣٤ · ٣٧٦ قطعة أرض · متوسط القطعة ٢٧٦ م² · المتوسط مرفّق. جولة مصورة على أرض المجاورة.",
  "u": "https://www.youtube.com/shorts/P3XOXjLj0uE",
  "cover": "/media/tiktok/cover-ja-34.jpg",
  "poster": "/media/tiktok/cover-ja-34.jpg",
  "dur": 40,
  "views": 110,
  "sort": 10,
  "hidden": false,
  "date": "2026-12-25"
 },
 {
  "t": "مجاورة ٣٣… ٤٤٦ قطعة أرض على الطبيعة",
  "s": "مجاورة ٣٣ · ٤٤٦ قطعة أرض · متوسط القطعة ٢٧٦ م² · المتوسط مرفّق. جولة مصورة على أرض المجاورة.",
  "u": "https://www.youtube.com/shorts/-nacxWLgoTE",
  "cover": "/media/tiktok/cover-ja-33.jpg",
  "poster": "/media/tiktok/cover-ja-33.jpg",
  "dur": 40,
  "views": 119,
  "sort": 11,
  "hidden": false,
  "date": "2026-12-25"
 },
 {
  "t": "مجاورة ٣٢… ٣٨٢ قطعة أرض على الطبيعة",
  "s": "مجاورة ٣٢ · ٣٨٢ قطعة أرض · متوسط القطعة ٢٧٦ م² · المتوسط مرفّق. جولة مصورة على أرض المجاورة.",
  "u": "https://www.youtube.com/shorts/fHpfxQhH1V8",
  "cover": "/media/tiktok/cover-ja-32.jpg",
  "poster": "/media/tiktok/cover-ja-32.jpg",
  "dur": 40,
  "views": 114,
  "sort": 12,
  "hidden": false,
  "date": "2026-12-25"
 },
 {
  "t": "مجاورة ٣١… ٣١٩ قطعة أرض على الطبيعة",
  "s": "مجاورة ٣١ · ٣١٩ قطعة أرض · متوسط القطعة ٢٧٦ م² · المتوسط مرفّق. جولة مصورة على أرض المجاورة.",
  "u": "https://www.youtube.com/shorts/sb8Pst3mi0E",
  "cover": "/media/tiktok/cover-ja-31.jpg",
  "poster": "/media/tiktok/cover-ja-31.jpg",
  "dur": 40,
  "views": 177,
  "sort": 13,
  "hidden": false,
  "date": "2026-12-25"
 },
 {
  "t": "مجاورة ٣٠… ٣١٤ قطعة أرض على الطبيعة",
  "s": "مجاورة ٣٠ · ٣١٤ قطعة أرض · متوسط القطعة ٢٧٦ م² · المتوسط مرفّق. جولة مصورة على أرض المجاورة.",
  "u": "https://www.youtube.com/shorts/RKbRlyudryY",
  "cover": "/media/tiktok/cover-ja-30.jpg",
  "poster": "/media/tiktok/cover-ja-30.jpg",
  "dur": 40,
  "views": 91,
  "sort": 14,
  "hidden": false,
  "date": "2026-12-25"
 },
 {
  "t": "مجاورة ٢٩… ٤٨٧ قطعة أرض على الطبيعة",
  "s": "مجاورة ٢٩ · ٤٨٧ قطعة أرض · متوسط القطعة ٢٧٦ م² · المتوسط مرفّق. جولة مصورة على أرض المجاورة.",
  "u": "https://www.youtube.com/shorts/xmBQ-FFmT1M",
  "cover": "/media/tiktok/cover-ja-29.jpg",
  "poster": "/media/tiktok/cover-ja-29.jpg",
  "dur": 40,
  "views": 95,
  "sort": 15,
  "hidden": false,
  "date": "2026-12-25"
 },
 {
  "t": "مجاورة ٢٨… ٣٨١ قطعة أرض على الطبيعة",
  "s": "مجاورة ٢٨ · ٣٨١ قطعة أرض · متوسط القطعة ٢٧٦ م² · المتوسط مرفّق. جولة مصورة على أرض المجاورة.",
  "u": "https://www.youtube.com/shorts/RZ61Y-ZDM9k",
  "cover": "/media/tiktok/cover-28.jpg",
  "poster": "/media/tiktok/cover-28.jpg",
  "dur": 40,
  "views": 262,
  "sort": 16,
  "hidden": false,
  "date": "2026-12-25"
 },
 {
  "t": "مجاورة ٢٧… ٣٣٨ قطعة أرض على الطبيعة",
  "s": "مجاورة ٢٧ · ٣٣٨ قطعة أرض · متوسط القطعة ٢٧٦ م² · المتوسط مرفّق. جولة مصورة على أرض المجاورة.",
  "u": "https://www.youtube.com/shorts/Qw9Rph1MdDQ",
  "cover": "/media/tiktok/cover-27.jpg",
  "poster": "/media/tiktok/cover-27.jpg",
  "dur": 40,
  "views": 287,
  "sort": 17,
  "hidden": false,
  "date": "2026-12-25"
 },
 {
  "t": "مجاورة ٢٦… ٥٥٠ قطعة أرض على الطبيعة",
  "s": "مجاورة ٢٦ · ٥٥٠ قطعة أرض · متوسط القطعة ٢٧٦ م² · المتوسط مرفّق. جولة مصورة على أرض المجاورة.",
  "u": "https://www.youtube.com/shorts/pYDA3WHKamU",
  "cover": "/media/tiktok/cover-26.jpg",
  "poster": "/media/tiktok/cover-26.jpg",
  "dur": 40,
  "views": 205,
  "sort": 18,
  "hidden": false,
  "date": "2026-12-25"
 },
 {
  "t": "النسب البنائية ودرجة الحرارة… مشكلة في سوهاج الجديدة؟",
  "s": "كلام مهم عن النسب البنائية ودرجة حرارة المباني في مدينة سوهاج الجديدة.",
  "u": "https://www.tiktok.com/@mohamedaliaboelhamd/video/7646270524946959633",
  "cover": "/media/tiktok/cover-own-own2.jpg",
  "poster": "/media/tiktok/cover-own-own2.jpg",
  "dur": 186,
  "views": 2182,
  "sort": 19,
  "hidden": false,
  "date": "2026-06-01"
 },
 {
  "t": "مشكلة التسكين في سوهاج الجديدة… إيه الحكاية؟",
  "s": "كلام مهم عن مشكلة التسكين بمدينة سوهاج الجديدة وطريقة توزيع الوحدات.",
  "u": "https://www.tiktok.com/@mohamedaliaboelhamd/video/7644778878866656533",
  "cover": "/media/tiktok/cover-own-own1.jpg",
  "poster": "/media/tiktok/cover-own-own1.jpg",
  "dur": 208,
  "views": 573,
  "sort": 20,
  "hidden": false,
  "date": "2026-05-28"
 }
];
    DEMO = FX1226.concat(DEMO.map(function (v, i) { v.sort = FX1226.length + 1 + i; return v; }));
  } catch (e) {}

  function render() {
    var box = document.getElementById('videosSection');
    if (!box) return;
    var stored = read() || [];
    var list = stored.filter(function (v) { return v && !v.hidden; });
    if (!list.length) list = DEMO.filter(function (v) { return v && !v.hidden; });
    list = list.slice().sort(function (a, b) { return (a.sort || 999) - (b.sort || 999); });
    CURRENT = list;
    function mmss(sec) { sec = Math.max(0, Math.round(sec || 0)); var m = Math.floor(sec / 60), r = sec % 60; return m + ':' + (r < 10 ? '0' + r : r); }
    function vnum(n) { n = Number(n || 0); return n >= 1000 ? (Math.round(n / 100) / 10) + ' ألف' : String(n); }
    var AR_MON = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
    function arDate(d) {
      try {
        var m = String(d || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (!m) return '';
        var mon = AR_MON[parseInt(m[2], 10) - 1] || '';
        var ar = function (n) { return String(n).replace(/[0-9]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'[+c]; }); };
        /* ٦٧٥: تاريخ قصير يناسب الكارت الصغير: ٢٨‏/٥‏/٢٠٢٦ */
        return ar(parseInt(m[3], 10)) + '/' + ar(parseInt(m[2], 10)) + '/' + ar(m[1]);
      } catch (e) { return ''; }
    }
    function mmss(sec) { sec = Math.max(0, Math.round(sec || 0)); var m = Math.floor(sec / 60), r = sec % 60; return m + ':' + (r < 10 ? '0' + r : r); }
    function vnum(n) { n = Number(n || 0); return n >= 1000 ? (Math.round(n / 100) / 10) + ' ألف' : String(n); }
    /* ٧١٧: أول ستة كوفرات تتحمّل فورًا (مش lazy) وبأبعادها الأصلية، فالكارت بيمتلئ من أول رسم
       بدل ما يبان مربع كحلي فاضي أو شريحة من الصورة وهي لسه بتتحمّل */
    list.slice(0, 6).forEach(function (v) { if (v && v.cover) { try { var pre = new Image(); pre.src = v.cover; } catch (e) {} } });
    var cards = list.map(function (v, i) {
      var eager = i < 6;
      var cover = v.cover
        ? '<img src="' + esc(v.cover) + '" alt="" width="1280" height="720" loading="' + (eager ? 'eager' : 'lazy') + '" decoding="' + (eager ? 'sync' : 'async') + '" style="width:100%;height:100%;object-fit:cover;background:#0f1c30">'
        : '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#132743,#0b1626)"><i class="fa-solid fa-film" style="color:' + GOLD + ';font-size:22px;opacity:.55"></i></div>';
      var meta = [];
      if (v.dur) meta.push(mmss(v.dur));
      if (v.views) meta.push(vnum(v.views) + ' مشاهدة');
      return '<button type="button" data-vid="' + i + '" onclick="openVideoFromLibraryIndex(' + i + ')" ' +
        'class="text-right rounded-2xl border overflow-hidden cursor-pointer block" style="background:#0f1c30;border-color:rgba(234,179,8,.45);box-shadow:0 3px 10px rgba(0,0,0,.35)">' +
        '<span class="block relative" style="aspect-ratio:16/9;overflow:hidden">' + cover +
          '<span class="absolute inset-0 flex items-center justify-center" style="background:rgba(4,10,20,.26)">' +
            '<i class="fa-solid fa-circle-play" style="color:' + GOLD + ';font-size:30px;filter:drop-shadow(0 2px 5px rgba(0,0,0,.6))"></i>' +
          '</span>' +
          (v.dur ? '<span style="position:absolute;bottom:4px;left:4px;background:rgba(4,10,20,.78);color:#fff;font:900 9.5px Cairo,sans-serif;padding:1px 5px;border-radius:6px">' + mmss(v.dur) + '</span>' : '') +
        '</span>' +
        '<span class="block p-2">' +
          '<span class="block text-[11px] font-black text-white leading-snug" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.5em">' + esc(v.t) + '</span>' +
          (meta.length ? '<span class="block mt-1 text-[9.5px] font-bold" style="color:#8fa4bd;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + meta.join(' · ') + '</span>' : '') +
          (v.date ? '<span class="block text-[9px] font-bold" style="color:#7d90a8;white-space:nowrap">' + arDate(v.date) + '</span>' : '') +
        '</span></button>';
    }).join('');
    box.innerHTML =
      '<div class="rounded-2xl border p-4" style="background:#0b1626;border-color:rgba(234,179,8,.45)">' +
        '<div class="flex items-start justify-between gap-2">' +
          '<div class="min-w-0">' +
            '<h2 class="text-[15px] font-black flex items-center gap-2" style="color:' + GOLD_TXT + '">' +
              '<i class="fa-solid fa-video" style="color:' + GOLD + '"></i> فيديوهات تهمك في مدينة سوهاج الجديدة</h2>' +
            '<p class="text-[12px] mt-1" style="color:#9fb0c7">مقاطع مختارة عن المدينة ومشاريعها. العدد: ' + list.length + '</p>' +
          '</div>' +
          '<button type="button" onclick="addVideoEntry()" class="admin-only-btn shrink-0 flex items-center justify-center rounded-xl cursor-pointer" ' +
            'title="إضافة فيديو (للإدارة)" style="width:44px;height:44px;background:rgba(234,179,8,.16);border:1px solid rgba(234,179,8,.5)">' +
            '<i class="fa-solid fa-plus" style="color:' + GOLD + '"></i></button>' +
        '</div>' +
        (list.length ? '<div class="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5" style="max-width:760px;margin-inline:auto">' + cards + '</div>'
                     : '<div class="mt-3 text-[13px] font-bold rounded-xl px-3 py-4 text-center" style="background:rgba(234,179,8,.06);color:' + GOLD_TXT + ';border:1px dashed rgba(234,179,8,.4)">لا توجد فيديوهات بعد</div>') +
      '</div>';
  }
  window.renderVideos = render;

  function boot() {
    if (document.getElementById('videosSection')) render();
    else document.addEventListener('DOMContentLoaded', function () { if (document.getElementById('videosSection')) render(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
;
/* ==== ui-ds615.js?v=909 ==== */
/* ٦١٥: (١) فلتر ظاهر بدل المخفي (٢) شيل المكرر من درج «الأقسام والبحث» (٣) أيقونة «تواصل معنا» في الهيدر */
(function () {
  'use strict';
  window.__updateFilterBar = function (q, sub, st) {
    try {
      var bar = document.getElementById('activeFilterBar');
      if (!bar) return;
      var bits = [];
      var inp = document.getElementById('searchInput');
      if (q) bits.push('بحث: «' + String((inp && inp.value) || '').trim() + '»');
      if (sub) bits.push('تصنيف: ' + sub);
      if (st) bits.push(st === 'available' ? 'متاح' : 'مباع');
      if (window.__compFilter) bits.push('كمبوند: ' + window.__compFilter);
      if (bits.length) {
        var t = document.getElementById('activeFilterText');
        if (t) t.textContent = 'فلتر شغّال — ' + bits.join(' · ');
        bar.style.display = 'flex';
      } else {
        bar.style.display = 'none';
      }
    } catch (e) {}
  };
  function refreshBar() {
    try {
      var s = document.getElementById('searchInput');
      var sb = document.getElementById('filterSubcat');
      var st = document.getElementById('filterStatus');
      window.__updateFilterBar(String((s && s.value) || '').trim().toLowerCase(), (sb && sb.value) || '', (st && st.value) || '');
    } catch (e) {}
  }
  function clearRestored() {
    try {
      var s = document.getElementById('searchInput');
      if (s && s.value) { s.value = ''; if (typeof handleSearchFilter === 'function') handleSearchFilter(); }
    } catch (e) {}
  }
  function pruneDrawer() {
    try {
      var d = document.querySelector('header nav') || document.getElementById('flexibleMenuDrawer');
      if (!d) return;
      var RE = /selectSectionFromDrawer\('(citymap|news|videos)'\)|switchTab\('(citymap|news|videos)'\)/;
      var bs = d.querySelectorAll('button');
      for (var i = 0; i < bs.length; i++) {
        if (RE.test(bs[i].getAttribute('onclick') || '')) bs[i].style.setProperty('display', 'none', 'important');
      }
    } catch (e) {}
  }
  /* ٦٤٠: الهيدر يرجع زي التصميم بالظبط — مفيش صف «سجل الآن/تسجيل الدخول» */
  function stripAuthRow() {
    try {
      var row = document.getElementById('dsAuthRow'); if (row) row.remove();
      var sb = document.getElementById('dsSignupBtn'); if (sb) sb.remove();
    } catch (e) {}
  }
  /* ٦٤٣: كارت الإشعارات ما يمنعش الدوس على اللي تحته (زرار الزووم مثلًا) */
  function unblockBanner() {
    try {
      var w = document.getElementById('shPushAsk');
      if (!w) return;
      w.style.pointerEvents = 'none';
      var kids = w.querySelectorAll('button,a');
      for (var i = 0; i < kids.length; i++) kids[i].style.pointerEvents = 'auto';
    } catch (e) {}
  }
  /* ٦٤٣: تاب «فيديوهات تهمك» ينزل على القسم زي تاب الأخبار */
  function wireVideosScroll() {
    try {
      var nav = document.getElementById('dsBottomNav');
      if (!nav || nav.dataset.vidsWired === '1') return;
      nav.dataset.vidsWired = '1';
      nav.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('button') : null;
        if (!b || !/فيديوهات/.test(b.textContent || '')) return;
        setTimeout(function () {
          try {
            var sec = document.getElementById('videosSection');
            if (sec && getComputedStyle(sec).display !== 'none') sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } catch (e) {}
        }, 350);
      }, true);
    } catch (e) {}
  }
  /* ٦٧٩: «تواصل معنا» في الهيدر الرئيسي قصاد اللوجو واسم التطبيق — عنصر واحد: واتساب + رقم قابل للدوس */
  function addContactEntry() {
    try {
      if (document.getElementById('dsContactWrap')) return;
      var hdr = document.querySelector('header .max-w-7xl');
      if (!hdr) return;
      var logoBox = hdr.firstElementChild;
      if (!logoBox) return;
      var w = document.createElement('div');
      w.id = 'dsContactWrap';
      /* ٦٨٠: موضعه مطلق جوه الهيدر عشان مايزوّدش ارتفاعه — قصاد اللوجو على الناحية التانية */
      try { if (getComputedStyle(hdr).position === 'static') hdr.style.position = 'relative'; } catch (e) {}
      w.style.cssText = 'position:absolute;left:10px;top:8px;display:flex;align-items:center;gap:6px;flex-wrap:nowrap;z-index:2';
      var wa = document.createElement('a');
      wa.href = 'https://wa.me/201112303616';
      wa.target = '_blank';
      wa.rel = 'noopener noreferrer';
      wa.setAttribute('aria-label', 'تواصل معنا على واتساب');
      wa.style.cssText = 'width:34px;height:34px;border-radius:12px;border:1px solid rgba(234,179,8,.55);background:#0b1626;color:#25D366;display:inline-flex;align-items:center;justify-content:center;font-size:18px;text-decoration:none;flex:0 0 auto';
      wa.innerHTML = '<i class="fa-brands fa-whatsapp"></i>';
      var tel = document.createElement('a');
      tel.href = 'tel:01112303616';
      tel.textContent = '01112303616';
      tel.setAttribute('dir', 'ltr');
      tel.style.cssText = 'color:#E6C36A;font:900 12.5px Cairo,sans-serif;letter-spacing:.4px;text-decoration:none;white-space:nowrap;direction:ltr';
      w.appendChild(wa); w.appendChild(tel);
      /* ٧٠١: زر «حمل التطبيق» اتنقل من شريط الأخبار للهيدر قصاد اللوجو، جنب التواصل.
         شكله لسه زي ما هو (المصمم هيرسله بعدين). */
      try {
        var dl = document.getElementById('headerDlBtn');
        if (dl && dl.parentElement !== w) {
          dl.classList.remove('shrink-0');
          dl.style.cssText += ';display:inline-flex;align-items:center;gap:4px;background:#EAB308;color:#0b1626;border-radius:10px;padding:4px 8px;font-weight:900;font-size:11.5px;text-decoration:none;white-space:nowrap';
          var sp = dl.querySelector('span');
          if (sp) { sp.style.display = 'inline'; sp.style.fontSize = '11.5px'; }
          w.insertBefore(dl, wa);
        }
      } catch (e) {}
      hdr.appendChild(w);
    } catch (e) {}
  }
  function go() { clearRestored(); pruneDrawer(); refreshBar(); stripAuthRow(); unblockBanner(); wireVideosScroll(); addContactEntry(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  [500, 1200, 2500, 5000, 8000].forEach(function (t) { setTimeout(go, t); });
  document.addEventListener('input', function (e) { if (e && e.target && e.target.id === 'searchInput') refreshBar(); }, true);

})();
;
/* ==== plotbtn-ds667.js?v=42 ==== */
/* ٦٦٧: زرار «لوكيشن القطعة» على كل إعلان — بيفتح أداة «موقع القطعة» الموجودة في القسم الذهبي، من غير أي تعديل في كوده */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function isSub() {
    try { return !!(sessionStorage.getItem('prem_tok') || localStorage.getItem('prem_tok')); } catch (e) { return false; }
  }
  function plotOf(p) {
    if (!p) return null;
    var cands = [p.plotNo, p.plot, p.secretNumber, p.unitNo,
      p.apartmentUnitDetails && p.apartmentUnitDetails.buildingOrPlot,
      p.smallInvestorDetails && p.smallInvestorDetails.buildingOrPlot];
    for (var i = 0; i < cands.length; i++) { var v = String(cands[i] == null ? '' : cands[i]).trim(); if (v) return v; }
    /* 924: بعض الإعلانات بيكتب الرقم في العنوان/الملاحظات («قطعة ٢٦») */
    try {
      var txt = String(p.title || '') + ' ' + String(p.notes || '');
      var m = txt.match(/قطعة\s*([0-9\u0660-\u0669]{1,4})/);
      if (m) { var nn = String(m[1]).replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); }); if (nn && nn !== '0') return nn; }
    } catch (e) { }
    return null;
  }
  /* 924: p.area رقم بالمتر (١٢٥) مش منطقة — كان بيطلع «125» كمنطقة. والمنطقة الحقيقية في location
     أو mujawaraNo. بنحوّل الأرقام العربي-هندي، وبنطابق الاسم مع أسماء المناطق في الداتا. */
  function ar2en(s) { return String(s == null ? '' : s).replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); }); }
  function nk(s) { return ar2en(String(s == null ? '' : s)).replace(/\s+/g, ' ').trim(); }
  function zoneOf(p) {
    if (!p) return '';
    var mj = nk(p.mujawaraNo);
    if (mj && mj !== '0' && /^\d+$/.test(mj)) return 'مجاورة ' + mj;
    var z = nk(p.location || p.zone || '');
    var m = z.match(/مجاور[ةه]\s*\d+/);
    if (m) return m[0].replace('مجاوره', 'مجاورة');
    return z;
  }
  /* اسم المنطقة زي ما هو مسجّل في الداتا (مطلوب لفتح الخريطة عليها) */
  function resolveZone(z) {
    var t = nk(z);
    if (!t) return '';
    var A = [];
    try { A = (window.__premAreasAll || []).concat((typeof AREAS_RAW !== 'undefined' && AREAS_RAW) || []); } catch (e) { }
    var exact = A.filter(function (a) { return a && nk(a.name) === t; })[0];
    if (exact) return exact.name;
    /* 927: ممنوع أي مطابقة بالبادئة — «مجاورة 3» كانت بتفتح لكارت مكتوب عليه «مجاورة 30».
       مطابقة تامة بس؛ لو مفيش، بنرجّع الاسم زي ما هو والباقي بيتعامل معاه كمنطقة. */
    return t;
  }
  /* مركز المنطقة بالدرجات — للملاحة لما مفيش رقم قطعة */
  function zoneCenter(nm) {
    try {
      var k = nk(nm), z = (window.__premZO || []).filter(function (x) { return x && nk(x.n) === k; })[0];
      if (z && z.P && z.P.length > 2) {
        var la = 0, lo = 0; z.P.forEach(function (q) { la += +q[0]; lo += +q[1]; });
        return [la / z.P.length, lo / z.P.length];
      }
      var a = (window.__premAreasAll || []).filter(function (x) { return x && nk(x.name) === k; })[0];
      if (a && a.p && a.p.length) {
        var la2 = 0, lo2 = 0, n = 0;
        a.p.forEach(function (q) { if (isFinite(+q[1]) && isFinite(+q[2])) { la2 += +q[1]; lo2 += +q[2]; n++; } });
        if (n) return [la2 / n, lo2 / n];
      }
    } catch (e) { }
    return null;
  }
  function modal(title, body, btnText, btnFn) {
    var old = document.getElementById('plotLocModal'); if (old) old.remove();
    var d = document.createElement('div');
    d.id = 'plotLocModal';
    d.dir = 'rtl';
    d.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:rgba(3,8,16,.86);display:flex;align-items:center;justify-content:center;padding:18px;font-family:Cairo,sans-serif';
    d.innerHTML = '<div style="width:100%;max-width:360px;background:#0b1626;border:1px solid #c9a24a66;border-radius:18px;padding:16px;color:#e2e8f0;text-align:center">'
      + '<div style="font-size:15px;font-weight:900;color:#E6C36A;margin-bottom:8px">' + esc(title) + '</div>'
      + '<div style="font-size:12.5px;line-height:1.9;color:#cbd5e1">' + esc(body) + '</div>'
      + '<div style="display:flex;gap:8px;margin-top:14px">'
      + '<button type="button" id="plOk" style="flex:1;min-height:44px;border:0;border-radius:12px;background:#e8c658;color:#0b1626;font:900 12.5px Cairo,sans-serif;cursor:pointer;white-space:normal;line-height:1.25;padding:6px 8px">' + esc(btnText || 'تمام') + '</button>'
      + '<button type="button" id="plClose" style="flex:1;min-height:44px;border:1px solid #334155;border-radius:12px;background:#16273f;color:#cbd5e1;font:900 12.5px Cairo,sans-serif;cursor:pointer;white-space:normal;line-height:1.25;padding:6px 8px">إغلاق</button>'
      + '</div></div>';
    document.body.appendChild(d);
    d.querySelector('#plClose').onclick = function () { d.remove(); };
    d.querySelector('#plOk').onclick = function () { if (btnFn) { d.remove(); btnFn(); } else d.remove(); };
    d.onclick = function (e) { if (e.target === d) d.remove(); };
  }
  window.showPlotLocation = function (id) {
    var p = null;
    try { p = (properties || []).filter(function (x) { return String(x.id) === String(id); })[0] || null; } catch (e) {}
    var num = plotOf(p), zn = zoneOf(p);
    if (!isSub()) {
      modal('لوكيشن القطعة', 'لوكيشن القطعة لمشتركي القسم الذهبي فقط. اشترك في الخدمات الذهبية وشوف مكان القطعة على خريطة المدينة.', 'اشترك في القسم الذهبي', function () {
        try { if (window.premOpen) window.premOpen(); } catch (e) {}
      });
      return;
    }
    if (!num) {
      /* 924: الإعلان مالوش رقم قطعة — بنعرض منطقة الإعلان على الخريطة وملاحتها،
         بدل «لسه مش متحدد» اللي كانت بتسيب العميل من غير أي حاجة. */
      var znm = resolveZone(zn);
      var c = znm ? zoneCenter(znm) : null;
      var navA = c ? 'https://www.google.com/maps/dir/?api=1&destination=' + c[0] + ',' + c[1] : '';
      var mapA = c ? 'https://www.google.com/maps/place/' + c[0] + ',' + c[1] + '/@' + c[0] + ',' + c[1] + ',16z' : '';
      var body = znm ? ('الإعلان مش محدد فيه رقم القطعة — دي منطقة ' + znm + ' على الخريطة.') : 'الإعلان مش محدد فيه منطقة.';
      modal('لوكيشن القطعة', body, znm ? 'افتح على خريطة التطبيق' : 'تمام', znm ? function () {
        /* 942: الخريطة جوه لوحة الخدمات الذهبية وكانفاسها #mC مش موجود قبل premMap — كان بيقع
           بـ TypeError: clientWidth ويسيب العميل على اللوحة من غير خريطة ولا رسالة. */
        try { if (window.premOpen) window.premOpen(); } catch (e) { }
        /* 943: premMap مرة واحدة بس — النداء المتكرر كان بيرجّع اللوحة للداشبورد ويمسح الكانفاس. */
        /* 944: premMap بعد حقن اللوحة (rAF)، وإعادة محاولة مرتين، ورسالة بتفضل + زرار «جرّب تاني»،
           وخطة بديلة: جوجل ماب على منطقة الإعلان بدل شاشة سوداء. */
        var _attempt = 0, _goog = function () {
          try { window.open('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(znm + ' سوهاج الجديدة'), '_blank'); } catch (eW) { }
        };
        var _fail = function () {
          var d2 = document.getElementById('mapFailMsg');
          if (d2) return;
          var box = document.createElement('div');
          box.id = 'mapFailMsg'; box.dir = 'rtl';
          box.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:96px;z-index:2147483600;background:#0b1626;border:1px solid #c9a24a88;border-radius:14px;padding:12px 14px;color:#f2e3ac;font:900 12.5px Cairo,sans-serif;text-align:center;box-shadow:0 8px 22px #0009;max-width:86vw';
          box.innerHTML = '<div style="margin-bottom:8px">تعذّر فتح الخريطة — جرّب تاني</div>'
            + '<button id="mapFailRetry" style="min-height:38px;border:0;border-radius:10px;background:#e8c658;color:#0b1626;font:900 12px Cairo,sans-serif;padding:0 14px;margin-left:6px;cursor:pointer">جرّب تاني</button>'
            + '<button id="mapFailGoogle" style="min-height:38px;border:1px solid #334155;border-radius:10px;background:#16273f;color:#cbd5e1;font:900 12px Cairo,sans-serif;padding:0 14px;cursor:pointer">افتح في جوجل</button>';
          document.body.appendChild(box);
          var r = document.getElementById('mapFailRetry');
          if (r) r.onclick = function () { box.remove(); _attempt = 0; start(); };
          var g = document.getElementById('mapFailGoogle');
          if (g) g.onclick = function () { _goog(); };
        };
        function start() {
          _attempt++;
          try { if (window.premMap) window.premMap(); } catch (eM0) { }
          var _tries = 0;
          var _iv = setInterval(function () {
            _tries++;
            var _cv = document.getElementById('mC');
            if (_cv && _cv.clientWidth > 0) {
              clearInterval(_iv);
              var _old = document.getElementById('mapFailMsg'); if (_old) _old.remove();
              setTimeout(function () { try { if (window.premGoZone) window.premGoZone(0, znm); } catch (eG) { } }, 400);
            } else if (_tries > 30) {
              clearInterval(_iv);
              if (_attempt < 3) setTimeout(start, 100 * _attempt);
              else { _fail(); _goog(); }
            }
          }, 100);
        }
        /* 947: rAF ما بيشتغلش في تاب في الخلفية، وكان بيبلع النداء كله (__mapDbg فاضية ومفيش تنبيه).
           setTimeout عادي، ومعاه محاولة rAF كتحسين مش كشرط. */
        setTimeout(start, 0);
        try { if (window.requestAnimationFrame) requestAnimationFrame(function () { }); } catch (eR) { }
        /* 947: watchdog — لو مفيش كانفاس بعد ٤ ثواني، التنبيه الثابت يظهر بدل زرار ميت.
           ولو الخريطة فتحت بعد كده، التنبيه بيتشال لوحده. */
        var _t0 = Date.now();
        var _wd = setInterval(function () {
          /* 950: لو اللوحة اتقفلت، الفحص يتوقف والتنبيه يتشال — كان بيفضل عايم على الرئيسية. */
          var _mm = document.getElementById('premModal');
          var _closed = false;
          try { _closed = !_mm || !document.body.contains(_mm) || getComputedStyle(_mm).display === 'none'; } catch (eC) { }
          if (_closed) {
            clearInterval(_wd);
            var _f0 = document.getElementById('mapFailMsg'); if (_f0 && _f0.parentNode) _f0.parentNode.removeChild(_f0);
            return;
          }
          /* 952: الفحص بقى على كانفاس الخريطة نفسه (#mC) مش أي كانفاس في الصفحة —
             كانفاس تاني (زي كانفاس المخطط) كان بيخلي الحارس يفتكر الخريطة فتحت ويقفل نفسه. */
          var has = !!document.getElementById('mC');
          if (has) { var f = document.getElementById('mapFailMsg'); if (f) f.remove(); clearInterval(_wd); return; }
          if (Date.now() - _t0 > 4000) _fail();
        }, 500);
        /* 950: قفل اللوحة من أي مسار ينضّف التنبيه فورًا */
        try {
          if (!window.__pmCloseWrap950) {
            window.__pmCloseWrap950 = 1;
            var _pc950 = window.premClose;
            if (typeof _pc950 === 'function') {
              window.premClose = function () {
                try { clearInterval(_wd); } catch (e1) { }
                try { var a = document.getElementById('mapFailMsg'); if (a && a.parentNode) a.parentNode.removeChild(a); } catch (e2) { }
                return _pc950.apply(this, arguments);
              };
            }
          }
        } catch (eW950) { }
      } : null);
      /* 936: شالنا صف اللينكات الزيادة (ملاحة للمنطقة / المنطقة على جوجل) — كانوا زرارين زيادة
         بيعملوا نفس حاجة الزرار الأساسي. المطلوب زرارين واضحين بس: افتح على خريطة التطبيق / إغلاق. */
      return;
    }
    try {
      if (window.premOpen) window.premOpen();
      setTimeout(function () {
        try { if (window.premMap) window.premMap(); } catch (e) {}
        setTimeout(function () {
          try { if (window.premFindInZone) window.premFindInZone(resolveZone(zn), num); } catch (e) {}
        }, 600);
      }, 500);
    } catch (e) {}
  };
  /* نحقن الزرار في كل كارت إعلان */
  function inject() {
    try {
      if (typeof window.createPropertyCardHTML !== 'function' || window.__plotBtnHooked) return;
      var orig = window.createPropertyCardHTML;
      window.createPropertyCardHTML = function (item) {
        var h = orig.apply(this, arguments);
        try {
          var pid = item && item.id;
          if (pid && h.indexOf('data-plotbtn') === -1) {
            var btn = '<button type="button" data-plotbtn="1" onclick="event.stopPropagation();showPlotLocation(\'' + String(pid).replace(/'/g, '') + '\')" style="margin-top:6px;width:100%;display:flex;align-items:center;justify-content:center;gap:6px;min-height:36px;border-radius:10px;border:1px solid #c9a24a66;background:#0b1626;color:#E6C36A;font:900 11.5px Cairo,sans-serif;cursor:pointer"><i class="fa-solid fa-location-dot"></i> لوكيشن القطعة</button>';
            var i = h.lastIndexOf('</article>');
            if (i > -1) h = h.slice(0, i) + btn + h.slice(i); else h += btn;
          }
        } catch (e) {}
        return h;
      };
      window.__plotBtnHooked = true;
    } catch (e) {}
  }
  /* نحقن الزرار في الكروت المرسومة فعلاً (الرسم بيحصل قبل السكربت ده) */
  function injectDom() {
    try {
      var arts = document.querySelectorAll('#propertiesGrid article[data-pid]');
      for (var i = 0; i < arts.length; i++) {
        var a = arts[i];
        if (a.querySelector('button[data-plotbtn]')) continue;
        var pid = a.getAttribute('data-pid');
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-plotbtn', '1');
        btn.style.cssText = 'margin-top:6px;width:100%;display:flex;align-items:center;justify-content:center;gap:6px;min-height:36px;border-radius:10px;border:1px solid #c9a24a66;background:#0b1626;color:#E6C36A;font:900 11.5px Cairo,sans-serif;cursor:pointer';
        btn.innerHTML = '<i class="fa-solid fa-location-dot"></i> لوكيشن القطعة';
        btn.onclick = function (e) { e.stopPropagation(); window.showPlotLocation(this.getAttribute('data-pid')); };
        btn.setAttribute('data-pid', pid);
        a.appendChild(btn);
      }
    } catch (e) {}
  }
  function all() { inject(); injectDom(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
  [400, 900, 1800, 3000, 5000, 8000].forEach(function (t) { setTimeout(all, t); });
  try {
    var grid = document.getElementById('propertiesGrid');
    if (grid && window.MutationObserver) new MutationObserver(function () { injectDom(); }).observe(grid, { childList: true, subtree: true });
  } catch (e) {}
})();
;
/* ==== gold-chat-ds576.js?v=42 ==== */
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
        /* 954: كان هنا notGold() على طول — فالمشترك الذهبي كان بيقرأ «حسابك مش عضوية ذهبية»
           لما بيانات البروفايل تتأخر. دلوقتي الحكم من البروفايل نفسه، ولو لسه ما وصلش
           بنقول «بيتم التحقق…» ونعيد المحاولة، مش نتهم الجلسة. */
        if (/الذهبيين/.test(e.message || '')) { pending(); return; }
        err(e.message);
        var s = document.getElementById('gcSub'); if (s) s.textContent = 'مش قادر أوصل دلوقتي';
      });
  }

  /* 954: مصدر واحد للحكم على العضوية = البروفايل (__pmProf/__pmMe) اللي بيغذي اللوحة،
     مش متغير محلي ممكن يبقى فاضي. الجلسة نفسها (التوكن) مش دليل على نوع العضوية. */
  function kindNow() {
    try {
      return String((window.__pmProf && window.__pmProf.kind) || (window.__pmMe && window.__pmMe.kind) || '');
    } catch (e) { return ''; }
  }
  /* 955: عدّاد على مستوى الموديول — البارامتر المحلي كان بيتبعت صفر مع كل نداء من load،
     و`load(true)` الفوري كان بيعمل حلقة طلبات لا نهائية لما البروفايل يقول gold والسيرفر يرفض.
     دلوقتي: عدّاد واحد، تأخير ١.٥ ثانية قبل أي إعادة، وسقف ٣ محاولات. */
  var gcTry955 = 0;
  function pendingUI() {
    var sub = document.getElementById('gcSub'); if (sub) sub.textContent = 'بيتم التحقق من العضوية…';
    var l = listEl();
    if (l && !document.getElementById('gcPend')) {
      l.innerHTML = '<div id="gcPend" style="margin:auto;text-align:center;padding:20px 12px">'
        + '<div style="font-weight:900;color:#e8c658;font-size:14px">بيتم التحقق من عضويتك…</div>'
        + '<div style="color:#93a7c2;font-size:12px;margin-top:6px">لحظة واحدة.</div></div>';
    }
  }
  function finalUI() {
    var sub = document.getElementById('gcSub'); if (sub) sub.textContent = 'مش قادر أتحقق من العضوية دلوقتي';
    var l = listEl();
    if (!l) return;
    l.innerHTML = '<div style="margin:auto;text-align:center;padding:20px 12px">'
      + '<div style="font-weight:900;color:#e8c658;font-size:14px">مش قادر أتحقق من العضوية دلوقتي</div>'
      + '<div style="color:#93a7c2;font-size:12px;margin-top:6px">جرّب تاني بعد شوية.</div>'
      + '<button type="button" id="gcRetry955" style="margin-top:12px;background:linear-gradient(180deg,#f0cd6d,#d8ab3f);color:#20180a;border:0;border-radius:10px;padding:10px 18px;font:900 12.5px Cairo,sans-serif;cursor:pointer">إعادة المحاولة</button></div>';
    var b = document.getElementById('gcRetry955');
    if (b) b.onclick = function () { gcTry955 = 0; load(true); };
  }
  function pending() {
    gcTry955++;
    var k = kindNow();
    if (k === 'gold') {
      if (gcTry955 > 3) { finalUI(); return; }
      pendingUI();
      setTimeout(function () { load(true); }, 1500);
      return;
    }
    if (k && k !== 'gold') { notGold(); return; }
    pendingUI();
    if (gcTry955 > 3) { finalUI(); return; }
    setTimeout(pending, 1500);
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
      + '<div style="color:#93a7c2;font-size:12px;line-height:1.8;margin-top:6px">الدردشة دي لمشتركي العضوية الذهبية. حسابك مش مسجّل عليها.</div>'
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
    gcTry955 = 0;   /* 955: كل فتح جديد بيبدأ العدّ من الصفر */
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
;
/* ==== savebanner-ds577.js?v=42 ==== */
/* 577: showSaveBanner كانت بتتنادى في مكانين ومالهاش وجود — كل حفظ لازم يقول نتيجته */
(function () {
  'use strict';
  var tmr = null;
  function el() {
    var b = document.getElementById('saveTruthBanner');
    if (b) return b;
    b = document.createElement('div');
    b.id = 'saveTruthBanner';
    b.dir = 'rtl';
    b.style.cssText = 'position:fixed;z-index:9999;inset-inline:10px;top:10px;max-width:520px;margin:0 auto;' +
      'border-radius:14px;padding:11px 13px;font:900 12px/1.5 Cairo,sans-serif;display:none;' +
      'box-shadow:0 10px 26px rgba(0,0,0,.35);align-items:flex-start;gap:8px;';
    b.innerHTML = '<i class="fa-solid fa-circle-check" style="margin-top:2px"></i><div id="saveTruthText" style="flex:1"></div>' +
      '<button type="button" aria-label="إغلاق" style="background:transparent;border:0;color:inherit;font:900 14px Cairo,sans-serif;cursor:pointer">×</button>';
    b.querySelector('button').onclick = function () { b.style.display = 'none'; };
    document.body.appendChild(b);
    return b;
  }
  window.showSaveBanner = function (ok, msg) {
    try {
      var b = el();
      var ic = b.querySelector('i');
      b.style.background = ok ? '#065f46' : '#7f1d1d';
      b.style.color = '#fff';
      b.style.border = '1px solid ' + (ok ? '#10b981' : '#ef4444');
      b.style.display = 'flex';
      ic.className = 'fa-solid ' + (ok ? 'fa-circle-check' : 'fa-triangle-exclamation');
      ic.style.marginTop = '2px';
      document.getElementById('saveTruthText').textContent = String(msg || (ok ? 'تم الحفظ في السحابة' : 'ما اتحفظش في السحابة'));
      if (tmr) clearTimeout(tmr);
      tmr = setTimeout(function () { b.style.display = 'none'; }, ok ? 4000 : 9000);
      return true;
    } catch (e) { return false; }
  };
})();
;
/* ==== reqerr-ds578.js?v=42 ==== */
/* 578: رسالة عربية تحت كل حقل مطلوب — بدل فقاعة المتصفح. العميل اللي ينسى المساحة لازم يتقاله بالعربي */
(function () {
  'use strict';
  var CFG = [
    { form: 'clientSubmitForm', fields: [
      { id: 'clientCategory', msg: 'اختار القسم الأول (أراضي، وحدات، مولات...)', type: 'select' },
      { id: 'clientSubcategory', msg: 'اختار التصنيف الفرعي', type: 'select' },
      { id: 'clientLocation', msg: 'اختار المجاورة أو الموقع', type: 'select' },
      { id: 'clientArea', msg: 'اكتب المساحة بالمتر', type: 'num' },
      { id: 'clientTotalPrice', msg: 'اكتب إجمالي السعر بالجنيه', type: 'num' },
      { id: 'clientNotes', msg: 'اكتب مواصفات العقار: الواجهة، الشارع، التميز، حالة السداد', type: 'text' }
    ] },
    { form: 'propertyForm', fields: [
      { id: 'propCategory', msg: 'اختار القسم الأول', type: 'select' },
      { id: 'propSubcategory', msg: 'اختار التصنيف الفرعي', type: 'select' },
      { id: 'propLocation', msg: 'اختار المجاورة أو الموقع', type: 'select' },
      { id: 'propTitle', msg: 'اكتب عنوان الإعلان', type: 'text' },
      { id: 'propArea', msg: 'اكتب المساحة بالمتر', type: 'num' },
      { id: 'propTotalPrice', msg: 'اكتب إجمالي السعر بالجنيه', type: 'num' }
    ] }
  ];

  function errEl(id) {
    var e = document.getElementById(id + 'Err');
    if (e) return e;
    var f = document.getElementById(id);
    if (!f || !f.parentNode) return null;
    e = document.createElement('div');
    e.id = id + 'Err';
    e.className = 'hidden text-[11px] font-black text-red-700 mt-1';
    e.setAttribute('role', 'alert');
    f.parentNode.insertBefore(e, f.nextSibling);
    return e;
  }
  function setErr(id, msg) {
    var f = document.getElementById(id), e = errEl(id);
    if (!f) return;
    if (msg) {
      if (e) { e.textContent = msg; e.classList.remove('hidden'); }
      f.classList.add('border-red-500', 'border-2');
      f.setAttribute('aria-invalid', 'true');
    } else {
      if (e) { e.classList.add('hidden'); e.textContent = ''; }
      f.classList.remove('border-red-500', 'border-2');
      f.removeAttribute('aria-invalid');
    }
  }
  function val(id) { var e = document.getElementById(id); return e ? String(e.value == null ? '' : e.value).trim() : ''; }
  function bad(f) {
    var v = val(f.id);
    if (!v) return f.msg;
    if (f.type === 'num') { var n = parseFloat(v.replace(/[^\d.]/g, '')); if (!isFinite(n) || n <= 0) return f.msg + ' (رقم أكبر من صفر)'; }
    if (f.type === 'text' && v.replace(/\s+/g, '').length < 2) return f.msg;
    return '';
  }
  function validate(form) {
    var cfg = null;
    for (var i = 0; i < CFG.length; i++) if (CFG[i].form === form.id) cfg = CFG[i];
    if (!cfg) return true;
    var cat = val('clientCategory') || val('propCategory');
    var skipMoney = (form.id === 'clientSubmitForm' && cat === 'wholesale');
    var ok = true, firstBad = null;
    cfg.fields.forEach(function (f) {
      if (skipMoney && (f.id === 'clientArea' || f.id === 'clientTotalPrice')) { setErr(f.id, ''); return; }
      var m = bad(f);
      setErr(f.id, m);
      if (m) { ok = false; firstBad = firstBad || f.id; }
    });
    if (firstBad) {
      var el = document.getElementById(firstBad);
      if (el) { try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (_) { } try { el.focus({ preventScroll: true }); } catch (_) { } }
      try { showToast('كمّل الحقول الناقصة — الرسالة الحمرا تحت كل حقل'); } catch (_) { }
    }
    return ok;
  }

  function wire() {
    CFG.forEach(function (cfg) {
      var form = document.getElementById(cfg.form);
      if (!form) return;
      form.setAttribute('novalidate', 'novalidate');
      cfg.fields.forEach(function (f) {
        var el = document.getElementById(f.id);
        if (!el) return;
        try { el.removeAttribute('required'); } catch (_) { }
        errEl(f.id);
        var clear = function () { if (val(f.id)) setErr(f.id, ''); };
        el.addEventListener('input', clear);
        el.addEventListener('change', clear);
        el.addEventListener('blur', function () { if (val(f.id)) setErr(f.id, ''); });
      });
    });
  }
  window.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || !form.id) return;
    var cfg = null;
    for (var i = 0; i < CFG.length; i++) if (CFG[i].form === form.id) cfg = CFG[i];
    if (!cfg) return;
    if (!validate(form)) { e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); }
  }, true);
  window.__reqErrValidate = validate;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
  [800, 2500, 6000].forEach(function (t) { setTimeout(wire, t); });
})();
;
/* ==== tkfix-ds724.js?v=734 ==== */
/* 724: التيكر على الموبايل — عنوان واحد مختصر، مفيش سطر متقطع */
(function () {
  if (window.__tk724) return; window.__tk724 = 1;
  var busy = false;
  function fit() {
    var el = document.getElementById('liveNewsTickerText');
    if (!el) return;
    if (busy) return;
    busy = true;
    try {
      var __narrow = window.innerWidth <= 480;
      el.style.setProperty('font-size', __narrow ? '15px' : '19px', 'important');
      el.style.setProperty('line-height', '1.4', 'important');
      el.style.setProperty('white-space', 'nowrap', 'important');
      el.style.setProperty('max-height', 'none', 'important');
      el.style.setProperty('overflow', 'visible', 'important');
      el.style.setProperty('-webkit-line-clamp', 'unset', 'important');
      el.style.setProperty('display', 'block', 'important');
      var box = el.parentElement;
      if (box) {
        box.style.setProperty('min-height', '0', 'important');
        box.style.setProperty('height', (__narrow ? 40 : 52) + 'px', 'important');
        box.style.setProperty('max-height', (__narrow ? 40 : 52) + 'px', 'important');
        box.style.setProperty('overflow', 'hidden', 'important');
        box.style.setProperty('align-items', 'center', 'important');
        var dist = Math.max(0, el.scrollWidth - box.clientWidth);
        el.style.setProperty('--tkd', dist + 'px');
        el.style.setProperty('animation', dist > 4 ? 'tkmarq ' + Math.max(8, Math.round(dist / 22)) + 's linear infinite alternate' : 'none', 'important');
      }
      var full = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (!full) { busy = false; return; }
      var head = full.split('عرض جديد')[0].trim() || full;
      var words = head.split(' ');
      var txt = head;
      el.textContent = txt;
          } catch (e) {}
    busy = false;
  }
  function attach() {
    var el = document.getElementById('liveNewsTickerText');
    if (!el) { setTimeout(attach, 300); return; }
    fit();
    try {
      new MutationObserver(function () { setTimeout(fit, 30); })
        .observe(el, { childList: true, characterData: true, subtree: true });
    } catch (e) {}
  }
  window.addEventListener('resize', function () { setTimeout(fit, 120); });
  setInterval(fit, 1500);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', attach);
  else attach();
})();
;
/* ==== clampfix-ds726.js?v=735 ==== */
/* 728: مفيش نص مقطوع في نص الكلمة — اللي مايدخلش في علبته بيتقصّر بنقط (…) والكامل في title */
(function () {
  if (window.__clamp729) return; window.__clamp729 = 1;
  var busy = false;
  function lhOf(cs) { var lh = parseFloat(cs.lineHeight); if (!lh || isNaN(lh)) lh = (parseFloat(cs.fontSize) || 12) * 1.45; return lh; }
  function fit(el, lines) {
    var r0 = el.getBoundingClientRect();
    if (r0.height < 8 || r0.width < 20) return;            /* مش متعرض للشاشة — مش بنلمسه */
    var full = el.getAttribute('data-ds-full');
    if (!full) { full = (el.textContent || '').replace(/\s+/g, ' ').trim(); if (!full) return; el.setAttribute('data-ds-full', full); }
    el.style.setProperty('display', 'block', 'important');
    el.style.setProperty('white-space', 'normal', 'important');
    el.style.setProperty('overflow', 'hidden', 'important');
    el.style.removeProperty('height'); el.style.removeProperty('max-height');
    el.textContent = full;
    var cs = getComputedStyle(el), lh = lhOf(cs), maxH = Math.round(lh * lines), limit = maxH + Math.ceil(lh * 0.35);
    var clampTo = function () {
      el.style.setProperty('height', maxH + 'px', 'important');
      el.style.setProperty('max-height', maxH + 'px', 'important');
    };
    if (el.scrollHeight <= limit) { clampTo(); el.removeAttribute('title'); return; }
    el.setAttribute('title', full);
    var words = full.split(' ');
    function cut(n) { var t = words.slice(0, n).join(' ').replace(/[\s.…]+$/, ''); return t + '…'; }
    var lo = 1, hi = words.length, best = '';
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      el.textContent = cut(mid);
      if (el.scrollHeight <= limit) { best = el.textContent; lo = mid + 1; } else { hi = mid - 1; }
    }
    el.textContent = best || cut(2);
    clampTo();
  }
  function run() {
    if (busy) return; busy = true;
    try {
      [].slice.call(document.querySelectorAll('span[style*="line-clamp"], [data-ds-2line]')).forEach(function (el) {
        if (el.closest('#liveNewsTickerText')) return;
        var __t2 = (el.textContent || '').trim();
        var __s2 = 'c|' + __t2.length + '|' + (el.clientWidth|0) + 'x' + (el.clientHeight|0);
        if (el.getAttribute('data-ds-sig') === __s2) return;
        el.setAttribute('data-ds-2line', '1'); fit(el, 2);
        el.setAttribute('data-ds-sig', __s2);
      });
      var all = document.body.querySelectorAll('*');
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        if (el.children.length) continue;
        if (el.closest('#liveNewsTickerText,#dsBottomNav,nav,header .ticker-sticky,script,style')) continue;
        var txt = (el.textContent || '').trim();
        if (txt.length < 6) continue;
        /* 920: نفس العنصر بنفس المقاس والنص = اتظبط خلاص، مش بنعيد عليه كل 2.5 ثانية */
        var __sig = txt.length + '|' + (el.clientWidth|0) + 'x' + (el.clientHeight|0) + '|' + (el.scrollWidth|0) + 'x' + (el.scrollHeight|0);
        if (el.getAttribute('data-ds-sig') === __sig) continue;
        var cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) continue;
        var r = el.getBoundingClientRect();
        if (r.width < 20 || r.height < 8) continue;
        var lh = lhOf(cs);
        /* قطع أفقي (سطر واحد أطول من علبته) — نقط بدل القطع */
        if (el.scrollWidth > el.clientWidth + 2) {
          if (cs.whiteSpace === 'normal' || cs.whiteSpace === 'pre-wrap') el.style.setProperty('overflow-wrap', 'anywhere', 'important');
          else el.style.setProperty('white-space', 'nowrap', 'important');
          el.style.setProperty('text-overflow', 'ellipsis', 'important');
          el.style.setProperty('overflow', 'hidden', 'important');
        }
        if (cs.overflow !== 'hidden' && cs.overflowY !== 'hidden' && el.scrollHeight <= el.clientHeight + lh * 0.5) continue;
        if (el.scrollHeight <= el.clientHeight + lh * 0.5) continue;   /* زيادة بسيطة من تقريب السطر — مش قطع */
        fit(el, Math.max(1, Math.round(el.clientHeight / lh)));
        el.setAttribute('data-ds-sig', __sig);
      }
    } catch (e) {}
    busy = false;
  }
  function loop() { run(); setTimeout(run, 700); setTimeout(run, 2000); setTimeout(run, 4000); }
  window.addEventListener('resize', function () { setTimeout(run, 200); });
  setInterval(run, 2500);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', loop); else loop();
  window.addEventListener('load', loop);
})();
;
/* ==== cardfix-ds1082.js?v=42 ==== */
/* 1082 — كارت العقار: ما تسيبش صورة فاضية.
   لو الصورة (base64) مااتفكّتش أو ضربت، بنجيب نفس الصورة من النسخة المستضافة (data-wm-orig).
   ولو دي كمان فشلت، بنشيل الـimg ونخلي خلفية الهوية تبان. مفيش MutationObserver ولا إعادة ترتيب. */
(function () {
  /* ١٢٢٧: كانوا {} عاديين وبيتفهرسوا بعنصر <img> نفسه → المفتاح "[object HTMLImageElement]"
     لكل الصور، فأول صورة بس كانت بتتعالج والباقي بيتخطى (سبب المربعات الفاضية). */
  var pending = new WeakMap();
  var given = new WeakSet();

  function hosted(im) {
    return im.getAttribute('data-wm-orig') || '';
  }

  function fallback(im) {
    if (!im || given.has(im)) return;
    var h = hosted(im);
    given.add(im);
    if (h && im.getAttribute('src') !== h) {
      im.setAttribute('src', h);
      im.removeAttribute('loading');
      return;
    }
    im.style.visibility = 'hidden';
    var ph = im.parentNode;
    if (ph && ph.classList) ph.classList.add('hb-ph-empty');
  }

  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG' && t.closest && t.closest('.hb-ph')) fallback(t);
  }, true);

  document.addEventListener('load', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG' && t.closest && t.closest('.hb-ph') && t.naturalWidth > 0) {
      var ph = t.parentNode;
      if (ph && ph.classList) ph.classList.remove('hb-ph-empty');
      t.style.visibility = '';
    }
  }, true);

  function inView(im) {
    var r = im.getBoundingClientRect();
    return r.bottom > -200 && r.top < (window.innerHeight || 800) + 400;
  }

  function sweep() {
    var list = document.querySelectorAll('img.hb-ph, .hb-ph img');
    for (var i = 0; i < list.length; i++) {
      var im = list[i];
      if (given.has(im)) continue;
      if (im.complete && im.naturalWidth > 0) { pending.set(im, 0); continue; }
      pending.set(im, (pending.get(im) || 0) + 1);
      fallback(im);   // 1082: بديل فوري أول ما يبان في الشاشة ومش متحمّل
    }
  }

  var n = 0;
  var t = setInterval(function () {
    sweep();
    if (++n >= 90) clearInterval(t);        // ~٢٠ ثانية وبعدها بنقف
  }, 800);
  window.addEventListener('load', sweep);
  window.addEventListener('scroll', function () { if (n < 24) sweep(); }, { passive: true });
  setTimeout(sweep, 400);
})();
;
/* ==== numfix-ds1082.js?v=42 ==== */
/* 1082 — فاصل الآلاف: «٬» (U+066C) بيتقري في المتصفح كخط صغير فوق الأرقام وبيتلغبط مع «ج.م».
   بنستبدله بفاصلة عادية «,» في النصوص المعروضة بس (الأرقام العربية زي ما هي).
   مفيش MutationObserver — مسح محدود بعدد مرات وبس. */
(function () {
  var SEP = '\u066C';
  function fix(el) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var n, changed = 0;
    while ((n = w.nextNode())) {
      var t = n.nodeValue;
      if (t && t.indexOf(SEP) > -1) { n.nodeValue = t.split(SEP).join(','); changed++; }
    }
    return changed;
  }
  function sweep() {
    try { fix(document.body); } catch (e) { }
  }
  var i = 0;
  var t = setInterval(function () { sweep(); if (++i >= 60) clearInterval(t); }, 700);
  window.addEventListener('load', sweep);
  window.addEventListener('scroll', function () { if (i < 60) sweep(); }, { passive: true });
  setTimeout(sweep, 300);
})();
;
/* ==== loadfix-ds1082.js?v=42 ==== */
/* 1082 — «٠ عرض» بتفضل مكتوبة لحد ما الداتا توصل (٥٠–٦٠ ثانية أحيانًا) من غير أي مؤشر.
   بنحوّلها لـ«جاري التحميل…» لحد ما properties تبقى فيها عناصر، وبعدها بنسيب الرقم زي ما هو. */
(function () {
  var done = false;
  function hasData() {
    try { return (typeof properties !== 'undefined') && properties && properties.length > 0; } catch (e) { return false; }
  }
  function tick() {
    if (done) return;
    if (hasData()) { done = true; clearInterval(t); return; }
    try {
      var els = document.querySelectorAll('span,div,b,strong,p');
      for (var i = 0; i < els.length; i++) {
        var e = els[i];
        if (e.children.length) continue;
        var tx = (e.textContent || '').trim();
        if (/^[٠-٩0-9]{1,3}\s*عرض$/.test(tx) || tx === 'عرض' || tx === '٠ عرض') {
          e.textContent = 'جاري التحميل…';
        }
      }
    } catch (er) { }
  }
  var t = setInterval(tick, 400);
  setTimeout(function () { clearInterval(t); }, 90000);
  tick();
})();
;
/* ==== nav1088.js?v=43 ==== */
/* 1088 — التنقل: التطبيق يفتح على الرئيسية كل مرة، وزرار الرجوع يرجّع فعلًا. */
(function () {
  'use strict';
  if (window.__nav1088) return; window.__nav1088 = 1;

  function home() {
    /* ١٠٨٨ب: «الرئيسية» = قسم العروض ظاهر وباقي الأقسام مخفية — من غير switchTab
       لأن 'properties' مش تاب حقيقي وكان بيرسم قسم فاضي اسمه properties */
    try {
      var ps = document.getElementById('propertiesSection');
      if (ps) { ps.classList.remove('hidden'); ps.style.removeProperty('display'); }
      ['newsSection', 'citymapSection', 'landmarksSection', 'pendingSection', 'calculatorSection', 'clientsSection', 'videosSection', 'filterSection']
        .forEach(function (id) { var e = document.getElementById(id); if (e) e.classList.add('hidden'); });
      var pv = document.getElementById('propertiesView'); if (pv) pv.classList.remove('hidden');
    } catch (e) {}
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function gateShown() {
    var g = document.getElementById('stageGate');
    if (!g) return false;
    var cs = getComputedStyle(g);
    return cs.display !== 'none' && !g.classList.contains('out');
  }
  function anyModal() {
    var ids = ['sohagModal', 'premModal', 'premSubModal', 'cityGate', 'clientSubmitModal', 'newsModal'];
    for (var i = 0; i < ids.length; i++) {
      var m = document.getElementById(ids[i]);
      if (!m) continue;
      var cs = getComputedStyle(m);
      if (cs.display !== 'none' && cs.visibility !== 'hidden' && !m.classList.contains('hidden')) return m;
    }
    return null;
  }

  function myBack() {
    var m = anyModal();
    if (m) {
      m.classList.add('hidden');
      m.style.setProperty('display', 'none', 'important');
      return;
    }
    var st = document.getElementById('stageGate');
    if (gateShown()) return;                       /* على بوابة الكروت: مفيش ورا */
    if (st) {                                      /* جوّه التطبيق: ارجع للرئيسية، ولو إحنا فيها → ديالوج الخروج */
      var ps = document.getElementById('propertiesSection');
      var atHome = ps && ps.getBoundingClientRect().height > 0 && window.scrollY < 40;
      if (!atHome) { home(); return; }
      /* ٧٩٥: الرجوع من الرئيسية كان بيفتح بوابة المدن (خطوة زيادة) — رجع لسلوك ٧٧٨: ديالوج الخروج */
      try {
        if (typeof window.showExitConfirmModal === 'function') { window.showExitConfirmModal(); return; }
      } catch (e) {}
      try { history.back(); } catch (e) {}
      return;
    }
    home();
  }

  function bind() {
    var b = document.getElementById('dsBack');
    if (b && b.__nav1088 !== 1) { b.__nav1088 = 1; b.onclick = function (e) { try { e && e.preventDefault(); } catch (x) {} myBack(); }; }
  }

  /* أول تحميل: لو البوابة متخطّية (فيه مدينة محفوظة)، افتح على الرئيسية */
  function bootHome() {
    try {
      if (gateShown()) return;
      if (anyModal()) return;
      var g = document.getElementById('stageGate');
      if (!g) return;
      home();
    } catch (e) {}
  }

  var n = 0;
  var t = setInterval(function () { bind(); if (++n > 40) clearInterval(t); }, 250);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind); else bind();
  window.addEventListener('load', function () { bind(); setTimeout(bootHome, 900); });
  setTimeout(function () { bind(); bootHome(); }, 2500);
})();
;
/* ==== reserve1085.js?v=42 ==== */
/* 1085 — حجز ارتفاع الشبكة قبل ما الداتا توصل: سكيلتون + حد أدنى لارتفاع main.
   الهدف: الفوتر ما يتزحش لما الكروت ترسم. مفيش MutationObserver — فحص بفاصل زمني محدود. */
(function () {
  'use strict';
  if (window.__rs1085) return; window.__rs1085 = 1;
  var N = 34;

  function cols() { var w = window.innerWidth; return w < 640 ? 1 : (w < 1024 ? 2 : 3); }
  function cardH() { var w = window.innerWidth; return w < 640 ? 443 : (w < 1024 ? 458 : 491); }
  function reserved() {
    var rows = Math.ceil(N / cols());
    return 54 + rows * cardH() + (rows - 1) * 12;
  }

  function paint() {
    /* ١٠٨٦: الحجز على سكشن العروض نفسه — ده اللي بيدفع سكشن الإحصائيات والفوتر */
    var ps = document.getElementById('propertiesSection');
    if (ps && !document.querySelector('.hb-card')) ps.style.minHeight = reserved() + 'px';
    var g = document.getElementById('hb-grid');
    if (!g) return false;
    if (g.querySelector('.hb-card')) { clear(); return true; }
    if (!g.querySelector('.sk1085')) {
      var f = document.createDocumentFragment();
      for (var i = 0; i < N; i++) { var d = document.createElement('div'); d.className = 'sk1085'; f.appendChild(d); }
      g.appendChild(f);
    }
    return false;
  }

  function enough() {
    var cards = document.querySelectorAll('.hb-card').length;
    var g = document.getElementById('hb-grid');
    var gh = g ? g.getBoundingClientRect().height : 0;
    return cards >= 25 && gh >= reserved() * 0.9;
  }

  function clear() {
    var s = document.querySelectorAll('.sk1085');
    for (var i = 0; i < s.length; i++) if (s[i].parentNode) s[i].parentNode.removeChild(s[i]);
    var ps = document.getElementById('propertiesSection');
    if (ps) ps.style.minHeight = '';
  }

  var n = 0, t = setInterval(function () {
    if (enough()) { clear(); clearInterval(t); return; }
    paint();
    if (++n > 140) clearInterval(t);
  }, 300);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();
  window.addEventListener('resize', function () { var ps = document.getElementById('propertiesSection'); if (ps && !document.querySelector('.hb-card')) ps.style.minHeight = reserved() + 'px'; });
})();
;
/* ==== fix1082.js?v=42 ==== */
/* 1082 — بانر طلب الإشعارات جوه المساحة المحجوزة عشان ميزقّش المحتوى */
(function () {
  var n = 0;
  var t = setInterval(function () {
    var b = document.getElementById('shPushAsk');
    var slot = document.getElementById('shPushAskSlot');
    if (b && slot && b.parentNode !== slot) { slot.appendChild(b); slot.classList.add('has-ask'); }
    if (++n > 60) clearInterval(t);
  }, 200);
})();
;
/* ==== v3skin.js?v=66 ==== */
/* v3skin.js — سكربت واحد لتصميم المالك (v3.html) جوه التطبيق.
   مفيش setInterval بيعدّل مقاسات ولا كتابة inline متكررة. سلايدر واحد بمؤقت واحد للتبديل بس. */
(function () {
  'use strict';
  var THEMES = ['royal-navy', 'obsidian-gold', 'emerald-luxe', 'charcoal-bronze'];
  var LABELS = { 'royal-navy': 'كحلي ذهبي ملكي', 'obsidian-gold': 'أسود أوبسيديان', 'emerald-luxe': 'زمردي فاخر', 'charcoal-bronze': 'فحمي برونزي' };
  var DOTS = { 'royal-navy': 'linear-gradient(135deg,#0B1626,#E6C36A)', 'obsidian-gold': 'linear-gradient(135deg,#09090B,#F0C45C)', 'emerald-luxe': 'linear-gradient(135deg,#05201A,#E2C275)', 'charcoal-bronze': 'linear-gradient(135deg,#16181D,#D99B66)' };
  var SEC = [
    { id: 'all', label: 'الكل', cat: 'latest', svg: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>', word: '' },
    { id: 'apts', label: 'الوحدات السكنية', cat: 'apartments', svg: '<path d="M4 21V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v16"/><path d="M9 8h2M13 8h2M9 12h2M13 12h2M10 21v-4h4v4"/>', word: 'شقق' },
    { id: 'land', label: 'الأراضي', cat: 'lands', svg: '<path d="M3 17l6-6 4 4 8-8"/><path d="M3 21h18"/>', word: 'أرض' },
    { id: 'shops', label: 'الوحدات التجارية والإدارية', cat: 'commercial', svg: '<path d="M3 9l1.5-5h15L21 9"/><path d="M4 9h16v11H4z"/>', word: 'محل' },
    { id: 'villas', label: 'المنازل والفيلات', cat: 'houses', svg: '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>', word: 'فيلا' },
    { id: 'wholesale', label: 'سوق الجملة', cat: 'wholesale', svg: '<path d="M3 21h18M5 18h14M12 3l7 5H5l7-5zM7 8v10M17 8v10"/>' },
    { id: 'landmarks', label: 'المعالم', svg: '<path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>', tab: 'landmarks' },
    { id: 'map', label: 'الخريطة', svg: '<path d="M3 7l6-3 6 3 6-3v13l-6 3-6-3-6 3z"/>', tab: 'citymap' }
  ];

  function arNum(v){return String(v==null?'':v).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d]})}
  var TYPE_AR = { compounds: 'كمبوندات', houses: 'منازل وبيوت', lands: 'أراضي', flats: 'وحدات سكنية', villas: 'فيلات', shops: 'وحدات تجارية', apartments: 'شقق', factories: 'مصانع', malls: 'مولات تجارية' };
  function typeTxt(it) {
    var v = it.type || it.category || '';
    var k = String(v).trim().toLowerCase();
    if (TYPE_AR[k]) return TYPE_AR[k];
    if (/[\u0600-\u06FF]/.test(String(v))) return String(v);
    return 'عرض';
  }
  function priceTxt(it) {
    if (window.priceVisible && !window.priceVisible()) return 'السعر للعملاء المسجلين';
    var v = it.totalPrice || it.price || it.unitTotal || 0;
    var n = Number(v);
    if (!n) return 'حسب الإعلان';
    try { return n.toLocaleString('ar-EG') + ' ج.م'; } catch (e) { return n + ' ج.م'; }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }
  function runSec(s) {
    try {
      if (s.tab) { switchTab(s.tab); return; }
      if (s.cat) { switchTab(s.cat); return; }
      switchTab('latest');
      var f = document.getElementById('searchInput');
      if (f) {
        f.value = s.word || '';
        try { f.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
      }
    } catch (e) {}
  }

  /* ===== الثيمات والوضع ===== */
  function setTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('v3theme', t); } catch (e) {}
    var p = document.getElementById('v3pop'); if (p) p.classList.remove('open');
  }
  function toggleMode() {
    var h = document.documentElement;
    var nx = h.getAttribute('data-mode') === 'light' ? 'dark' : 'light';
    h.setAttribute('data-mode', nx);
    try { localStorage.setItem('v3mode', nx); } catch (e) {}
    var b = document.getElementById('v3modeBtn');
    if (b) b.innerHTML = nx === 'light'
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    if (b) b.title = nx === 'light' ? 'الوضع الليلي' : 'الوضع النهاري';
  }

  /* ===== حالة الدخول في الهيدر + تحديث الصفحة بعد التسجيل من غير reload ===== */
  function syncAuth() {
    var l = document.getElementById('v3Login'), r = document.getElementById('v3Reg');
    if (!l || !r) return;
    var c = (window.custGet ? window.custGet() : null);
    /* 952: قاعدة ٩٤٦ — حالة الدخول تتقرأ من وجود التوكن نفسه. قبل كده الهيدر كان بيبص على
       حساب العميل (sohag_cust) بس، فالمشترك المدفوع (prem_tok موجود والأسعار ظاهرة)
       كان بيشوف «تسجيل الدخول» وهو داخل. */
    var g = '';
    try { g = (window.__goldSession ? window.__goldSession() : '') || ''; } catch (e0) { }
    /* 1072: «خروج» بس لما السيرفر يأكد الجلسة في الصفحة دي — الكاش المخزّن مينفعش يقول خروج */
    var _ver1072 = false;
    try { var _a1072 = window.__authState ? (window.__authState()||{}) : null; if (_a1072) _ver1072 = (_a1072.verified!==undefined) ? !!_a1072.verified : (_a1072.state==='ok'); } catch (e1072) { _ver1072 = true; }
    /* 1072: الهيدر زي الكروت بالظبط — توكن مش دليل جلسة حيّة. التحقق بقى بيبدأ لحظة ما التوكن يظهر */
    if (_ver1072 && (c || g)) {
      l.textContent = 'خروج';
      l.onclick = function () {
        try { if (c && window.custLogout) window.custLogout(); } catch (e) {}
        /* 952: نفس الزرار بيخرج من جلسة المشترك كمان — بمسح التوكن مباشرة،
           مش بـ premLogout (ده بيرجّع شاشة دخول الذهبي فوق الرئيسية). */
        if (g) {
          try { sessionStorage.removeItem('prem_tok'); } catch (e1) {}
          try { localStorage.removeItem('prem_tok'); localStorage.removeItem('prem_remember_until'); } catch (e2) {}
          try { if (window.__priceRefresh) window.__priceRefresh(); } catch (e3) {}
          try { setTimeout(function () { if (window.scrubGuestPrices) window.scrubGuestPrices(); }, 80); } catch (e4) {}
          try {
            var _mm = document.getElementById('premModal');
            if (_mm && !_mm.classList.contains('hidden') && typeof window.premClose === 'function') window.premClose();
          } catch (e5) {}
        }
        syncAuth(); refreshAfterAuth();
        setTimeout(function () { syncAuth(); refreshAfterAuth(); }, 250);
      };
      r.style.display = 'none';
      l.title = (c && c.name) ? ('مسجّل: ' + c.name) : 'خروج';
    } else {
      l.textContent = 'تسجيل الدخول';
      l.onclick = function () { accountsSheet('login'); };
      r.style.display = '';
      r.onclick = function () { accountsSheet('reg'); };
      l.title = '';
    }
  }  try { window.__syncAuth1072 = syncAuth; } catch (eSA) { }


  /* بعد الخروج: مفيش أي رقم سعر ولا ج.م في الـDOM ولا في أي attribute */
  function scrubPriceDom() {
    try {
      if (window.priceVisible && window.priceVisible()) return;
      var pat = /[0-9\u0660-\u0669][0-9\u0660-\u0669.,\u066B\u066C\s]*(ج\.م|جنيه)/;
      var attrs = ['title', 'aria-label', 'data-price', 'data-totalprice', 'data-price-txt'];
      [].slice.call(document.querySelectorAll('[title],[aria-label],[data-price],[data-totalprice],[data-price-txt]')).forEach(function (e) {
        attrs.forEach(function (a) { var v = e.getAttribute(a); if (v && pat.test(v)) e.removeAttribute(a); });
      });
      [].slice.call(document.querySelectorAll('.hb-pr,.hs-price,.v3-price,[data-price-txt],.pv-badge,.priceTxt')).forEach(function (e) {
        var tx = e.textContent || '';
        if (pat.test(tx) && !/العملاء المسجلين/.test(tx)) e.textContent = 'السعر للعملاء المسجلين';
      });
    } catch (e) {}
  }
  window.scrubPriceDom = scrubPriceDom;
  function refreshAfterAuth() {
    try { var h = document.getElementById('v3hero'); if (h && h.parentNode) h.parentNode.removeChild(h); } catch (e) {}
    try { buildHero(); } catch (e) {}
    try { if (window.handleSearchFilter) window.handleSearchFilter(); } catch (e) {}
    try { if (window.__home) { if (window.__home.invalidate) window.__home.invalidate(); if (window.__home.render) window.__home.render(); } } catch (e) {}
    try { if (window.renderHome) window.renderHome(); } catch (e) {}
    try { syncAuth(); } catch (e) {}
    try { scrubPriceDom(); } catch (e) {}
  }
  window.v3RefreshAuth = refreshAfterAuth;

  /* ===== الهيدر ===== */
  function buildHeader() {
    var hdr = document.querySelector('header.bg-navy-900');
    if (!hdr) return;
    /* 956: الهيدر بقى موجود في الـHTML نفسه (#v3hdr) عشان يترسم بمقاسه النهائي من أول رسم
       بدل ما يتزرع هنا بعد DOMContentLoaded — ده كان أكبر layout shift في الصفحة.
       الإنشاء هنا بقى احتياطي بس، والربط (onclick/syncAuth) بيتنفذ في الحالتين. */
    if (document.getElementById('v3hdr')) { /* موجود */ } else {
    var d = document.createElement('div');
    d.id = 'v3hdr';
    d.innerHTML =
      '<div class="brand-row"><div class="logo-big"><img src="icon-header-gold.png?v=2" alt="بوابة سوهاج العقارية" width="60" height="60" decoding="async"></div><div class="brand-text">' +
        '<div class="brand-title">بوابة سوهاج العقارية</div>' +
        '<div class="brand-sub">إدارة أ / محمد على ابوالحمد</div></div></div>' +
      '<div class="auth-row">' +
        '<button type="button" class="auth-btn auth-login" id="v3Login">تسجيل الدخول</button>' +
        '<button type="button" class="auth-btn auth-reg" id="v3Reg">التسجيل</button></div>' +
      '<div class="auth-row trio-row">' +
        '<button type="button" class="auth-btn" id="v3Co">الشركات</button>' +
        '<button type="button" class="auth-btn" id="v3Opp">فرصة</button>' +
        '<button type="button" class="auth-btn auth-trio-long" id="v3Inst">وحدات سكنية بالتقسيط</button></div>' +
      '<button type="button" class="gold-bar" id="v3Gold">' +
        '<svg class="gold-crown" viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h18l-1.5-10-4.8 4L12 5l-2.7 7-4.8-4L3 18zm1 2a1 1 0 0 0 1 1h14a1 1 0 1 0 0-2H5a1 1 0 0 0-1 1z"/></svg>' +
        '<span>القسم الذهبي</span></button>';
    hdr.insertBefore(d, hdr.firstChild);
    }
    document.getElementById('v3Gold').onclick = function () { if (window.premOpen) window.premOpen(); };
    document.getElementById('v3Login').onclick = function(){ accountsSheet('login'); };
    document.getElementById('v3Reg').onclick = function(){ accountsSheet('reg'); };
    try{ var __tr=document.querySelector('#v3hdr .trio-row'); if(__tr){ __tr.style.setProperty('grid-template-columns','1fr 1fr 1fr','important'); __tr.style.setProperty('display','grid','important'); } }catch(e){}
    var __co=document.getElementById('v3Co'); if(__co) __co.onclick=function(){ try{ if(typeof window.coOpen==='function') window.coOpen(); }catch(e){} };
    var __op=document.getElementById('v3Opp'); if(__op) __op.onclick=function(){ try{ if(typeof window.switchTab==='function') window.switchTab('opportunity'); }catch(e){} };
    var __in=document.getElementById('v3Inst'); if(__in) __in.onclick=function(){ try{ if(typeof window.instOpen==='function') window.instOpen(); }catch(e){} };
    syncAuth();
    /* 952: الهيدر يتحدّث بعد أي دوسة (دخول/خروج من لوحة الذهبي أو من شيت الحساب) من غير reload. */
    try {
      if (!window.__v3auth952) {
        window.__v3auth952 = 1;
        document.addEventListener('click', function () { setTimeout(syncAuth, 400); setTimeout(syncAuth, 1600); }, true);
      }
    } catch (e952) {}
  }

  /* ===== شيت حساب العميل: رقم تليفون + اسم + PIN (تسجيل/دخول) ===== */
  function accShell(mode) {
    var c = window.custGet ? window.custGet() : null;
    if (c && window.priceVisible && window.priceVisible()) {
      return '<div class="v3SoonCard">' +
        '<div class="v3SoonIc"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/><path d="M4 21a8 8 0 0 1 16 0"/></svg></div>' +
        '<div class="v3SoonT">أهلاً ' + (c.name || '') + '</div>' +
        '<div class="v3SoonS">مسجّل برقم ' + (c.phone || '') + '<br>السعر ظاهر لك في كل الإعلانات.</div>' +
        '<button type="button" class="v3SoonB" id="v3CustOut">تسجيل خروج</button>' +
        '<button type="button" class="v3SoonB" id="v3SoonX" style="margin-top:8px;background:transparent;border:1px solid var(--accent-border);color:var(--text-main)">رجوع</button></div>';
    }
    var reg = mode === 'reg';
    return '<div class="v3SoonCard">' +
      '<div class="v3SoonIc"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/><path d="M4 21a8 8 0 0 1 16 0"/></svg></div>' +
      '<div class="v3SoonT">' + (reg ? 'تسجيل عميل جديد' : 'تسجيل الدخول') + '</div>' +
      '<div class="v3SoonS">برقم تليفونك. السعر بيظهر للعملاء المسجلين.</div>' +
      (reg ? '<input id="v3CustName" class="v3Inp" placeholder="الاسم" autocomplete="name">' : '') +
      '<input id="v3CustPhone" class="v3Inp" placeholder="' + (reg ? 'رقم التليفون (01xxxxxxxxx)' : 'رقم التليفون أو اسم المستخدم') + '" autocomplete="tel">' +
      '<input id="v3CustPin" class="v3Inp" type="' + (reg ? 'text' : 'password') + '" inputmode="numeric" maxlength="64" placeholder="' + (reg ? 'PIN ٦ أرقام أو أكثر' : 'PIN أو باسورد') + '" autocomplete="off">' +
      '<label style="display:flex;align-items:center;gap:8px;margin:10px 2px 2px;font-size:12px;font-weight:800;color:var(--text-main)"><input type="checkbox" id="v3CustRemember" checked style="width:18px;height:18px;accent-color:var(--accent)"> حفظ تسجيل الدخول على الجهاز</label>' +
      '<div id="v3CustMsg" class="v3CustMsg"></div>' +
      '<button type="button" class="v3SoonB" id="v3CustGo">' + (reg ? 'تسجيل' : 'دخول') + '</button>' +
      '<button type="button" class="v3SoonB" id="v3CustSwap" style="margin-top:8px;background:transparent;border:1px solid var(--accent-border);color:var(--text-main)">' + (reg ? 'عندي حساب — دخول' : 'معنديش حساب — تسجيل') + '</button>' +
      '<button type="button" class="v3SoonB" id="v3SoonX" style="margin-top:8px;background:transparent;border:0;color:var(--text-muted);font-weight:700">رجوع</button></div>';
  }

  function accountsSheet(mode) {
    var d = document.getElementById('v3Soon');
    if (!d) {
      d = document.createElement('div');
      d.id = 'v3Soon';
      document.body.appendChild(d);
    }
    d.className = 'open';
    d.innerHTML = accShell(mode);
    var msg = function (t, ok) { var m = document.getElementById('v3CustMsg'); if (m) { m.textContent = t || ''; m.style.color = ok ? '#86efac' : '#fca5a5'; } };
    var close = function () { d.classList.remove('open'); };
    d.onclick = function (e) { if (e.target === d) close(); };
    var x = document.getElementById('v3SoonX'); if (x) x.onclick = close;
    var out = document.getElementById('v3CustOut');
    if (out) out.onclick = function () { try { window.custLogout(); } catch (e) {} close(); try { switchTab('latest'); } catch (e) {} };
    var swap = document.getElementById('v3CustSwap');
    if (swap) swap.onclick = function () { accountsSheet(mode === 'reg' ? 'login' : 'reg'); };
    var go = document.getElementById('v3CustGo');
    if (go) go.onclick = function () {
      var ph = (document.getElementById('v3CustPhone') || {}).value || '';
      var pin = (document.getElementById('v3CustPin') || {}).value || '';
      var nm = (document.getElementById('v3CustName') || {}).value || '';
      var _rmEl = document.getElementById('v3CustRemember');
      var _rm = _rmEl ? !!_rmEl.checked : true;
      /* 916: بعد الدخول — ريلود واحد نظيف (refreshAfterAuth كانت بتسيب الجريد فاضي) مع تثبيت علم 905
         ومسح كاش الإعلانات المقنّع عشان الأسعار تظهر للعميل المسجّل في كل مكان. */
      var _okGo = function () {
        msg('تم ✓', true);
        setTimeout(function () {
          try { close(); } catch (e) {}
          try { sessionStorage.setItem('__authFresh905', '1'); localStorage.removeItem('abuelhamd_properties'); } catch (e) {}
          location.reload();
        }, 300);
      };
      if (mode === 'reg') {
        var _r0 = window.custRegister(ph, nm, pin, _rm);
        if (!_r0.ok) { msg(_r0.msg); return; }
        _okGo();
        return;
      }
      /* 916: التحقق الذهبي الأول (prem_login_v2) وبعده حساب العميل العادي.
         أي فشل في التحقق الذهبي بيتسجل في الكونسول بس — ممنوع يوقف الدخول أو يطلّع رسالة للعميل. */
      var _localTry = function () { var r = window.custLogin(ph, pin, _rm); if (!r.ok) { msg(r.msg); return; } _okGo(); };
      if (window.premUnifiedLogin && ph && pin) {
        window.premUnifiedLogin(ph, pin, _rm).then(function (g) {
          if (g && g.ok) { _okGo(); return; }
          _localTry();
        }, _localTry);
        return;
      }
      _localTry();
    };
  }
  window.v3AccountsSheet = accountsSheet;

  /* ===== قايمة الأقسام ===== */
  /* 1226c: قايمة الأقسام في الواجهة من نفس المصدر (__activeSectionKeys) — مفيش ليستة مكتوبة بالكود */
  function v3MenuItems() {
    var meta = {};
    SEC.forEach(function (s) { if (s.cat) meta[s.cat] = s; if (s.tab) meta[s.tab] = s; });
    var items = [SEC[0]];
    var keys = (typeof window.__activeSectionKeys === 'function')
      ? window.__activeSectionKeys().slice()
      : SEC.filter(function (s) { return s.cat || s.tab; }).map(function (s) { return s.cat || s.tab; });
    keys.forEach(function (k) {
      if (k === 'wholesale') return;
      var m = meta[k];
      if (m) { items.push(m); return; }
      var lbl = k;
      try { if (typeof getCategoryLabel === 'function') lbl = getCategoryLabel(k); } catch (e) {}
      items.push({ id: k, label: lbl, cat: k, svg: '<path d="M4 6h16M4 12h16M4 18h16"/>' });
    });
    items.push(meta['wholesale'] || { id: 'wholesale', label: 'سوق الجملة', cat: 'wholesale', svg: '<path d="M3 21h18M5 18h14M12 3l7 5H5l7-5z"/>' });
    return items;
  }

  function buildSections() {
    var hdr = document.querySelector('header.bg-navy-900');
    if (!hdr) return;
    /* 962: w متعرّف قبل الشرط. في ٩٥٧ كان جوه الـif، فلما الماركب بقى في الـHTML الشرط بيتخطى
       وw يفضل undefined → كل استخدام بعده (فتح/قفل الدرج) بيرمي TypeError ودرج «الأقسام» مايفتحش. */
    var w = document.getElementById('v3sec');
    if (!w) {
    w = document.createElement('div');
    w.id = 'v3sec';
    w.innerHTML =
      '<button type="button" class="sec-dd-trigger" id="v3secBtn"><span class="sec-dd-left">' +
        '<span class="glass-ic" id="v3secIc"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">' + SEC[0].svg + '</svg></span>' +
        '<span id="v3secLbl">الأقسام — الكل</span></span>' +
        '<svg class="sec-dd-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 9l6 6 6-6"/></svg></button>' +
      '<div class="sec-dd-menu" id="v3secMenu"></div>';

    hdr.parentNode.insertBefore(w, hdr.nextSibling);
    }
    document.getElementById('v3secMenu').innerHTML =
      '<div class="v3-search-row"><input type="text" id="v3Search" autocomplete="off" spellcheck="false" placeholder="ابحث بالمجاورة، الكمبوند، المول، المساحة أو الكود..."></div>' +
      v3MenuItems().map(function (s, i) {
      return '<button type="button" class="sec-dd-item' + (i === 0 ? ' active' : '') + '" data-i="' + i + '">' +
        '<span class="glass-ic" style="width:30px;height:30px;border-radius:9px">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">' + s.svg + '</svg></span>' +
        '<span>' + s.label + '</span></button>';
    }).join('');
    /* بحث حقيقي جوه قائمة الأقسام — بيكتب في نفس #searchInput اللي التطبيق بيسمع منه */
    var v3s = document.getElementById('v3Search');
    if (v3s) {
      v3s.addEventListener('input', function () {
        try {
          if (typeof currentTab !== 'undefined' && currentTab !== 'latest' && typeof switchTab === 'function') switchTab('latest');
          var f = document.getElementById('searchInput');
          if (f) { f.value = v3s.value; f.dispatchEvent(new Event('input', { bubbles: true })); }
        } catch (e) {}
      });
    }
    document.getElementById('v3secBtn').onclick = function () { w.classList.toggle('open'); };
    document.getElementById('v3secMenu').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.sec-dd-item') : null;
      if (!b) return;
      var s = v3MenuItems()[+b.dataset.i];
      document.getElementById('v3secLbl').textContent = 'الأقسام — ' + s.label;
      document.getElementById('v3secIc').innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">' + s.svg + '</svg>';
      [].slice.call(document.querySelectorAll('#v3secMenu .sec-dd-item')).forEach(function (el) {
        el.classList.toggle('active', el === b);
      });
      w.classList.remove('open');
      runSec(s);
    });
  }

  /* ===== سلايدر أحدث 5 ===== */
  function allProps() {
    var list = null;
    try { if (typeof properties !== 'undefined' && properties) list = properties; } catch (e) {}
    if (!list) list = window.properties;
    if (!list || !list.length) { try { list = JSON.parse(localStorage.getItem('abuelhamd_properties') || '[]'); } catch (e) { list = []; } }
    return list || [];
  }
  function stamp(it) {
    var v = it.createdAt || it.created_at || it.ts || it.date || 0;
    var n = typeof v === 'number' ? v : Date.parse(v);
    return isNaN(n) ? 0 : n;
  }
  var _heroWait = 0;
  function heroSkeleton() {
    var sec = document.getElementById('v3sec');
    if (!sec || document.querySelector('#v3hero')) return;
    var w = document.createElement('div');
    w.id = 'v3hero'; w.setAttribute('data-skel', '1');
    w.innerHTML = '<div class="section-head"><h3>أحدث الإعلانات المميزة</h3></div>' +
      '<div class="hero-slider v3-hero-skel" aria-hidden="true"></div>';
    sec.parentNode.insertBefore(w, sec.nextSibling);
  }
  function waitForHeroData() {
    if (_heroWait) return; _heroWait = 1;
    var n = 0;
    var t = setInterval(function () {
      n++;
      if (window.__propsReady || n > 60) { clearInterval(t); _heroWait = 0; try { buildHero(); } catch (e) {} }
    }, 250);
  }
  function buildHero() {
    var sec = document.getElementById('v3sec');
    if (!sec) return;
    var items = allProps().slice().sort(function (a, b) { return stamp(b) - stamp(a); }).slice(0, 5);
    var cur = document.getElementById('v3hero');
    /* الهيرو ما يترسمش غير بعد ما البيانات توصل — قبل كده skeleton من غير بادج ولا أسهم ولا أرقام */
    if (!items.length || !window.__propsReady) {
      if (!cur) heroSkeleton();
      if (!window.__propsReady) waitForHeroData();
      return;
    }
    /* نشيل كل نسخ الهيرو القديمة — ممكن يكون فيه أكتر من واحد بنفس الـid فيتراكبوا */
    try { [].slice.call(document.querySelectorAll('#v3hero')).forEach(function (e) { if (e.parentNode) e.parentNode.removeChild(e); }); } catch (e) {}
    cur = null;
    var w = document.createElement('div');
    w.id = 'v3hero';
    var _hc = items.length ? 'أحدث الإعلانات المميزة' : 'مفيش إعلانات مميزة حالياً';
    w.innerHTML = '<div class="section-head"><h3>' + _hc + '</h3></div>' +
      '<div class="hero-slider" id="v3slider"></div><div class="hero-dots" id="v3dots"></div>';
    sec.parentNode.insertBefore(w, sec.nextSibling);
    var sl = document.getElementById('v3slider'), dt = document.getElementById('v3dots');
    var __heroHTML = items.map(function (it, i) {
      var meta = [];
      if (it.area) meta.push(arNum(it.area) + ' م²');
      if (it.location || it.district || it.zone) meta.push(it.location || it.district || it.zone);
      if (it.type || it.category) meta.push(typeTxt(it));
      var _pimg = '';
      try { var _arr = (typeof validImgs === 'function') ? validImgs(it) : (it.images || []); _pimg = _arr.length ? _arr[0] : ''; } catch (e) {}
      var _bg = _pimg
        ? "background-image:linear-gradient(rgba(6,15,30,.58),rgba(6,15,30,.8)),url('" + esc(_pimg) + "');background-size:cover;background-position:center"
        : 'background:linear-gradient(135deg,var(--hdr-bg-1),var(--hdr-bg-2))';
      return '<div class="hero-slide' + (i === 0 ? ' active' : '') + '" style="' + _bg + '">' +
        '<span class="hs-badge">' + esc(typeTxt(it)) + '</span>' +
        '<span class="hs-num" dir="ltr">' + arNum(Math.max(1, Math.min(i + 1, items.length))) + ' / ' + arNum(items.length) + '</span>' +
        '<div class="hs-title">' + esc(it.title || it.name || 'إعلان') + '</div>' +
        '<div class="hs-meta">' + esc(meta.join(' • ')) + '</div>' +
        '<div class="hs-foot"><span class="hs-price">' + priceTxt(it) + '</span>' +
        '<button type="button" class="hs-cta" data-i="' + i + '" data-id="' + esc(it.id || '') + '">التفاصيل</button></div></div>';
    }).join('');
    sl.innerHTML = (window.__gateMoneyHTML ? window.__gateMoneyHTML(__heroHTML) : __heroHTML);
    dt.innerHTML = items.map(function (_, i) {
      return '<button type="button" class="h-dot' + (i === 0 ? ' active' : '') + '" data-i="' + i + '"></button>';
    }).join('');
    var cur = 0;
    function go(i) {
      cur = i;
      [].slice.call(sl.children).forEach(function (s, k) { s.classList.toggle('active', k === i); });
      [].slice.call(dt.children).forEach(function (d, k) { d.classList.toggle('active', k === i); });
    }
    dt.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.h-dot') : null;
      if (b) go(+b.dataset.i);
    });
    sl.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.hs-cta') : null;
      if (!b) return;
      /* زي الدوس على الكارت بالظبط: معرض الصور. مفيش شاشة تفاصيل في التطبيق ومش بنخترع واحدة. */
      var pid = b.getAttribute('data-id');
      try { if (pid && typeof window.openImageGallery === 'function') { window.openImageGallery(pid, 0); return; } } catch (err) {}
      try { var ps = document.getElementById('propertiesSection'); if (ps) window.scrollTo({ top: ps.offsetTop, behavior: 'smooth' }); } catch (err) {}
    });
    setInterval(function () { go((cur + 1) % items.length); }, 3800);
  }

  /* ===== أزرار الثيم + الوضع + قايمة الثيمات ===== */
  function buildFabs() {
    if (document.getElementById('v3fabs')) return;
    var f = document.createElement('div');
    f.id = 'v3fabs';
    f.innerHTML =
      '<button type="button" class="fab-btn" id="v3modeBtn" title="الوضع الليلي / النهاري">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg></button>' +
      '<button type="button" class="fab-btn" id="v3themeBtn" title="تغيير الثيم">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4a3.6 3.6 0 0 0 3.6-3.6C21 6.5 17 3 12 3z"/></svg></button>';
    document.body.appendChild(f);
    var p = document.createElement('div');
    p.id = 'v3pop';
    p.innerHTML = THEMES.map(function (t) {
      return '<button type="button" class="tp-item" data-t="' + t + '"><span class="tp-dot" style="background:' + DOTS[t] + '"></span>' + LABELS[t] + '</button>';
    }).join('');
    document.body.appendChild(p);
    document.getElementById('v3modeBtn').onclick = toggleMode;
    document.getElementById('v3themeBtn').onclick = function () { p.classList.toggle('open'); };
    p.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.tp-item') : null;
      if (b) setTheme(b.dataset.t);
    });
  }

  /* ===== شريط آخر الأخبار: ماركي دائري حقيقي (نص مكرر مرتين، حركة -٥٠٪ = لفة سلسة بدون قطع) ===== */
  function buildTicker() {
    try {
      var tk = document.getElementById('liveNewsTickerText');
      if (!tk) return;
      var wrap = tk.parentElement;
      if (!wrap) return;
      var host = document.getElementById('v3tkWrap');
      if (!host) {
        host = document.createElement('div');
        host.id = 'v3tkWrap';
        host.className = 'v3tk-wrap';
        host.innerHTML = '<div class="v3tk-track"><span></span></div>';
        host.addEventListener('click', function () { try { if (typeof switchTab === 'function') switchTab('news'); } catch (e) {} });
        wrap.appendChild(host);
      }
      var sp = host.querySelectorAll('.v3tk-track span');
      var txt = (tk.textContent || '').replace(/\s+/g, ' ').trim();
      if (txt && sp[0].textContent !== txt) { sp[0].textContent = txt; }
    } catch (e) {}
  }

  /* ===== أيقونات الشريط السفلي SVG زي تصميم جيمناي بالظبط (18px) ===== */
  var NAVIC = {
    'الرئيسية': '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    'الخريطة': '<path d="M3 7l6-3 6 3 6-3v13l-6 3-6-3-6 3z"/>',
    'أضف إعلان': '<path d="M12 5v14M5 12h14"/>',
    'الأخبار': '<path d="M4 4h16v16H4z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    'فيديوهات': '<polygon points="6 4 20 12 6 20 6 4"/>'
  };
  function buildNavIcons() {
    try {
      var nav = document.getElementById('dsBottomNav');
      if (!nav) return;
      var btns = nav.querySelectorAll('button,a');
      for (var i = 0; i < btns.length; i++) {
        var b = btns[i];
        if (b.__v3ic) continue;
        var lbl = (b.textContent || '').replace(/\s+/g, ' ').trim();
        var key = null;
        for (var k in NAVIC) { if (lbl.indexOf(k) === 0 || lbl === k) { key = k; break; } }
        if (!key) continue;
        var old = b.querySelector('i,svg');
        var svg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (key === 'أضف إعلان' ? '2.5' : '1.9') + '" width="18" height="18" style="width:18px;height:18px;flex:0 0 auto">' + NAVIC[key] + '</svg>';
        if (old) { old.outerHTML = svg; } else { b.insertAdjacentHTML('afterbegin', svg); }
        b.__v3ic = 1;
      }
    } catch (e) {}
  }

  /* ===== منع السحب الأصلي للمتصفح على الصور (بيقطع التمرير على سفاري/WebView) ===== */
  function killNativeDrag() {
    try {
      var imgs = document.querySelectorAll('#propertiesGrid img, #v3hero img, #homeBlocks img, #newsSection img, #videosSection img, img');
      for (var i = 0; i < imgs.length; i++) {
        if (imgs[i].getAttribute('draggable') !== 'false') imgs[i].setAttribute('draggable', 'false');
      }
      var as = document.querySelectorAll('a[href]');
      for (var j = 0; j < as.length; j++) {
        if (as[j].getAttribute('draggable') !== 'false') as[j].setAttribute('draggable', 'false');
      }
    } catch (e) {}
  }

  /* السلايدر في الرئيسية بس — بيتظبط مع كل تبديل قسم */
  function syncHero() {
    try {
      var t = (typeof currentTab !== 'undefined') ? currentTab : 'latest';
      var h = document.getElementById('v3hero');
      if (h) h.style.display = (t === 'latest') ? '' : 'none';
    } catch (e) {}
  }

  function boot() {
    document.documentElement.setAttribute('data-v3', '1');
    try {
      var t = localStorage.getItem('v3theme'); if (t) document.documentElement.setAttribute('data-theme', t);
      var m = localStorage.getItem('v3mode'); if (m) document.documentElement.setAttribute('data-mode', m);
    } catch (e) {}
    /* شريط الأخبار: لونه متثبت inline في الـHTML بـ!important — بيتغيّر مرة واحدة هنا */
    try {
      var tk = document.querySelector('.ticker-sticky');
      if (tk) {
        tk.style.removeProperty('background-color');
        tk.style.removeProperty('background-image');
        tk.style.removeProperty('border');
        tk.removeAttribute('style');
        tk.className = tk.className.replace(/\s*bg-[a-z0-9-]+/g, '');
      }
    } catch (e) {}
    /* #protectMark عنده عرض inline بـ!important أكبر من الشاشة — بيزح الصفحة أفقياً على 360 */
    try {
      var pm = document.getElementById('protectMark');
      if (pm) {
        pm.style.setProperty('width', '100vw', 'important');
        pm.style.setProperty('max-width', '100vw', 'important');
        pm.style.setProperty('left', '0', 'important');
        pm.style.setProperty('right', '0', 'important');
      }
    } catch (e) {}
    /* الشريط السفلي الثابت بعرض 398 كان بيوسّع الصفحة ويحرّكها أفقياً على 360 */
    ['bottomBar', 'dsBottomNav'].forEach(function (id) {
      var b = document.getElementById(id);
      if (!b) return;
      b.style.setProperty('width', '100vw', 'important');
      b.style.setProperty('max-width', '100vw', 'important');
      b.style.setProperty('left', '0', 'important');
      b.style.setProperty('right', '0', 'important');
    });
    buildHeader();
    buildSections();
    buildTicker(); setTimeout(buildTicker,2500); setTimeout(buildTicker,6000); setTimeout(buildTicker,12000);
    buildNavIcons(); setTimeout(buildNavIcons,2000); setTimeout(buildNavIcons,5000); setTimeout(buildNavIcons,10000);
    killNativeDrag(); setTimeout(killNativeDrag,1500); setTimeout(killNativeDrag,4000); setTimeout(killNativeDrag,9000); setTimeout(killNativeDrag,15000);
    /* بنلف switchTab نفسه بدل ما نستنى دوسة — عشان أي تبديل برمجي كمان يظبط السلايدر */
    try {
      if (typeof window.switchTab === 'function' && !window.switchTab.__v3h) {
        var _st = window.switchTab;
        var _sw = function () { var r = _st.apply(this, arguments); try { syncHero(); } catch (e) {} return r; };
        _sw.__v3h = 1; window.switchTab = _sw;
        var _bs = document.querySelectorAll('button');
        for (var _i = 0; _i < _bs.length; _i++) { if (_bs[_i].onclick === _st) _bs[_i].onclick = _sw; }
      }
    } catch (e) {}
    setTimeout(syncHero, 300);
    buildFabs();
    buildHero();
    /* السلايدر محتاج بيانات الإعلانات اللي بتوصل بعد المزامنة — بنحاول كذا مرة من غير أي كتابة مقاسات */
    var tries = 0;
    var t2 = setInterval(function () {
      tries++;
      var _hv = document.getElementById('v3hero');
      if ((_hv && !_hv.hasAttribute('data-skel')) || tries > 20) { clearInterval(t2); return; }
      buildHero();
    }, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* ٣) توحيد الأرقام العربية-الهندية جوه كروت العروض (من غير أي observer أو إعادة ترتيب) */
(function () {
  var MAP = {'0':'٠','1':'١','2':'٢','3':'٣','4':'٤','5':'٥','6':'٦','7':'٧','8':'٨','9':'٩'};
  function v3Ar() {
    var roots = document.querySelectorAll('.hb-grid .hb-card, .hb-card, #v3hero .hero-card, #v3hero .hero-slide, #v3hero, #propertiesGrid .hb-card');
    if (!roots.length) return;
    for (var i = 0; i < roots.length; i++) {
      var w = document.createTreeWalker(roots[i], NodeFilter.SHOW_TEXT, null, false), n, buf = [];
      while ((n = w.nextNode())) { if (/[0-9]/.test(n.nodeValue)) buf.push(n); }
      for (var j = 0; j < buf.length; j++) buf[j].nodeValue = buf[j].nodeValue.replace(/[0-9]/g, function (d) { return MAP[d]; });
    }
  }
  window.v3Ar = v3Ar;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(v3Ar, 800); });
  else setTimeout(v3Ar, 800);
  document.addEventListener('click', function(){ setTimeout(v3Ar, 350); }, true);
  setTimeout(v3Ar, 2500); setTimeout(v3Ar, 5000);
})();
