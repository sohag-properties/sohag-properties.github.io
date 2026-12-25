/* appstate.js — يرجع التطبيق لنفس الشاشة بعد الخروج والرجوع (v1)
   بيفضل مقفول لحد ما يتحط ?state=1 أو localStorage.sohag_state='on' */
(function(){
  var KEY='sohag_nav_state_v1', MAX_AGE=2*60*60*1000; // ساعتين
  /* 945: ناخد الحالة المحفوظة قبل أي snap — التطبيق بيفضي خانات البحث عند التحميل
     و snap كان بيكتب الفاضي فوق المحفوظ قبل ما الاسترجاع يقراه */
  var SAVED=null; try{ SAVED=JSON.parse(localStorage.getItem(KEY)||'null'); }catch(e0){ SAVED=null; }
  window.__stRestored=false;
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
    if (!(history.state && history.state.__navGuard) && _navType !== 'reload') {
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
    /* 946: الحفظ شغال من أول لحظة — الاسترجاع بيقرا من اللقطة SAVED فمش متأثر */

    try{
      var act=document.querySelector('.tab-btn.bg-gold-500');var cur=(act&&act.id&&act.id.indexOf('tab-')===0)?act.id.slice(4):'latest';
      /* 943: q/sub/st كانوا فاضيين بالغلط — الحفظ كان بيضيّع البحث والفلتر */
      var s={t:cur,q:val('searchInput'),sub:val('filterSubcat'),st:val('filterStatus'),so:val('sortSelect'),y:(window.scrollY||0),hl:(history.length||0),ts:Date.now()};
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
      if(SAVED && SAVED.ts && (Date.now()-SAVED.ts)<=MAX_AGE) return SAVED;   /* 945 */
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
        /* 940: التاب مايترجعش عبر الزيارات — الفتحة دايماً «أحدث العروض»
           إلا لو اللينك نفسه طالب قسم بـ?sec= */
        var _secQS=''; try{ _secQS=new URLSearchParams(location.search).get('sec')||''; }catch(eS){}
        if(!_secQS && typeof switchTab==='function'){ switchTab('latest'); }
        var set=function(id,v){var e=document.getElementById(id); if(e&&v!=null&&v!==''){e.value=v;}};
        set('searchInput',s.q); set('filterSubcat',s.sub); set('filterStatus',s.st); set('sortSelect',s.so);
        if((s.q||s.sub||s.st||s.so) && typeof handleSearchFilter==='function'){ try{handleSearchFilter();}catch(e){} }
        /* 944: التطبيق بيرجّع الفلاتر فاضية بعد التحميل — بنعيد تركيبها كذا مرة
           طالما المستخدم ما لمسش خانة البحث */
        if(s.q||s.sub||s.st){
          var _touched=false;
          try{ ['searchInput','filterSubcat','filterStatus'].forEach(function(id){
            var el=document.getElementById(id); if(!el) return;
            ['input','change','keyup'].forEach(function(ev){ el.addEventListener(ev,function(){_touched=true;},{passive:true}); });
          }); }catch(eT){}
          [3000,5000,7000,9000].forEach(function(ms){
            setTimeout(function(){
              if(_touched) return;
              try{
                var el=document.getElementById('searchInput');
                if(el && !el.value){ set('searchInput',s.q); set('filterSubcat',s.sub); set('filterStatus',s.st);
                  if(typeof handleSearchFilter==='function') handleSearchFilter(); }
              }catch(eR){}
            }, ms);
          });
        }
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
        try{ if(history.pushState && !hlDiff && s.t && s.t!=='latest') history.pushState({nav:'tab:'+s.t},''); }catch(e){}
        /* v479: تحميل بيانات الصفحة بيرجّع التاب الافتراضي بعدنا — بنعيد التثبيت كذا مرة
           لحد ما المحتوى يستقر، وبنوقف أول ما المستخدم يلمس الشاشة. */
        try{
          var _um=false;
          ['pointerdown','touchstart','keydown','wheel'].forEach(function(ev){
            try{ window.addEventListener(ev,function(){_um=true;},{once:true,passive:true}); }catch(e){}
          });
          [700,1400,2100,2800,3500].forEach(function(ms){
            setTimeout(function(){
              if(_um) return;
              try{
                var act=document.querySelector('.tab-btn.bg-gold-500');
                var _t=_secQS||'latest';
                if(typeof switchTab==='function' && (!act || act.id!=='tab-'+_t)){ switchTab(_t); }
                if(!hlDiff) window.scrollTo(0, s.y||0);
              }catch(e){}
            }, ms);
          });
          setTimeout(function(){ window.__stRestored=true; }, 9500);   /* 945: بعد الاسترجاع نسمح بالحفظ */
        }catch(e){}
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
