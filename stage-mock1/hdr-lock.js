/* hdr-lock — مُطبِّق واحد: يرتّب الهيدر بنفسه، idempotent، inline !important، مفيش MutationObserver */
(function(){
  if(window.__hdrLock) return; window.__hdrLock=1;
  window.__hdrMissing=[];
  function S(el,p){ if(!el) return; for(var k in p){ try{el.style.setProperty(k,p[k],'important');}catch(e){} } }
  function cont(id){
    var d=document.getElementById(id);
    if(!d){d=document.createElement('div');d.id=id;}
    return d;
  }
  function put(parent,el){ if(!parent||!el) return; if(el.parentNode!==parent){ try{parent.appendChild(el);}catch(e){} } }
  function arrange(){
    var hdr=document.querySelector('header');
    if(!hdr) return;
    var h1=document.querySelector('header h1');
    var brandBox=h1?h1.parentNode:null;
    var logo=(brandBox&&brandBox.parentNode)?brandBox.parentNode.querySelector(':scope > button:first-child'):null;
    var dl=document.getElementById('appDlBanner');
    var auth=document.getElementById('dsAuthStrip');
    var icons=document.getElementById('dsIconRow');
    var gold=document.getElementById('dsGoldRow');
    var trio=document.getElementById('hdrTrio');
    var tick=document.querySelector('.ticker-sticky');
    var nav=document.querySelector('header nav');
    var moon=document.getElementById('nightDayFab');
    var miss=[];
    [['appDlBanner',dl],['h1',h1],['logo',logo],['dsAuthStrip',auth],['dsIconRow',icons],['dsGoldRow',gold],['hdrTrio',trio],['ticker',tick],['nav',nav]].forEach(function(p){if(!p[1])miss.push(p[0]);});
    window.__hdrMissing=miss;
    if(!h1||!logo||!trio||!tick||!nav) return;   /* الأساسيات لازم تكون موجودة */

    var root=document.getElementById('hdrL');
    if(!root){root=document.createElement('div');root.id='hdrL';}
    if(root.parentNode!==hdr) hdr.insertBefore(root,hdr.firstChild);
    S(root,{display:'flex','flex-direction':'column','align-items':'stretch',width:'100%','box-sizing':'border-box','row-gap':'8px','padding':'0 12px'});

    var L1=cont('hdrL1'),L2=cont('hdrL2'),L3=cont('hdrL3'),L4=cont('hdrL4'),L5=cont('hdrL5'),L6=cont('hdrL6'),L7=cont('hdrL7');
    [L1,L2,L3,L4,L5,L6,L7].forEach(function(c){
      if(c.parentNode!==root) root.appendChild(c);
      S(c,{display:'flex',width:'100%','box-sizing':'border-box','align-items':'center'});
    });
    S(L1,{'flex-direction':'row'}); S(L2,{'flex-direction':'row','flex-wrap':'nowrap',gap:'10px'});
    S(L3,{'flex-direction':'row','flex-wrap':'nowrap',gap:'10px'});
    S(L4,{'flex-direction':'row'}); S(L5,{'flex-direction':'row',gap:'8px'});
    S(L6,{'flex-direction':'row'}); S(L7,{'flex-direction':'row'});

    /* [1] شريط التحميل */
    if(dl){
      put(L1,dl); S(dl,{display:'block',width:'100%','min-height':'48px'});
      /* النص الطويل الزيادة يتشال — يفضل الشريط + زرار «حمل التطبيق» بس */
      Array.prototype.forEach.call(dl.querySelectorAll('a'),function(a){
        if(a.querySelector('span.truncate')){ try{a.remove();}catch(e){} }
      });
    }

    /* [2] اللوجو + الاسم */
    put(L2,logo); S(logo,{'flex':'0 0 44px',width:'44px',height:'44px'});
    var bp=h1.parentElement;
    if(bp){
      put(L2,bp);
      S(bp,{display:'flex','flex-direction':'row','flex-wrap':'nowrap','align-items':'center',gap:'8px','flex':'1 1 auto','min-width':'0',width:'auto'});
    }
    S(h1,{'flex':'0 1 auto',width:'auto','min-width':'0','white-space':'nowrap',overflow:'hidden','text-overflow':'ellipsis','font-size':'clamp(14px,4.3vw,20px)','line-height':'1.15','margin':'0'});
    window.__hdrDbg={brandParent:bp?(bp.tagName+'#'+(bp.id||'')+'.'+String(bp.className||'').slice(0,40)):'none'};

    /* شيل زرار «حمل التطبيق» التاني من صف الهيدر (التكرار) — الشريط العلوي هو الوحيد */
    var hdl=document.getElementById('headerDlBtn');
    if(hdl){ try{hdl.remove();}catch(e){} }

    /* [3] الدخول/التسجيل + الجرس والتلوين */
    if(auth){ put(L3,auth); S(auth,{'flex':'1 1 auto','min-width':'0',gap:'8px'}); 
      Array.prototype.forEach.call(auth.children,function(c){ S(c,{'flex':'1 1 0',width:'0','min-width':'0','max-width':'none','min-height':'44px'}); });
      window.__hdrDbg.authKids=Array.prototype.map.call(auth.children,function(c){var cs=getComputedStyle(c);return c.id+':'+Math.round(c.getBoundingClientRect().width)+'/'+cs.flex+'/'+cs.minWidth;}).join(' | ');
    }
    var own=cont('hdrIconsOwn');
    if(own.parentNode!==L3) L3.appendChild(own);
    S(own,{display:'flex','flex-direction':'row','align-items':'center',gap:'10px','flex':'0 0 auto',width:'auto','min-width':'0'});
    if(icons){
      var tw=icons.querySelector('.news-ticker-wrap');
      if(tw&&tick){ var band=tick.querySelector('.max-w-7xl')||tick; put(band,tw); }
      put(own,icons);
      S(icons,{'flex':'0 0 auto',width:'auto',height:'44px',gap:'10px','flex-direction':'row','align-items':'center'});
      Array.prototype.forEach.call(icons.children,function(c){
        if(c.classList&&c.classList.contains('news-ticker-wrap')) return;
        S(c,{'flex':'0 0 44px',width:'44px',height:'44px','min-width':'44px','display':'inline-flex','align-items':'center','justify-content':'center'});
      });
    }

    /* [4] القسم الذهبي */
    if(gold){ put(L4,gold); S(gold,{width:'100%','min-width':'100%','max-width':'100%','min-height':'44px','margin':'0','box-sizing':'border-box'}); }

    /* [5] التلاتة */
    put(L5,trio);
    S(trio,{width:'100%',gap:'8px','flex-wrap':'nowrap'});
    Array.prototype.forEach.call(trio.children,function(c){ S(c,{'flex':'1 1 0','min-width':'0','min-height':'44px'}); });

    /* [6] التيكر  [7] الأقسام */
    put(L6,tick); S(tick,{width:'100%',overflow:'hidden'});
    var tt=document.getElementById('liveNewsTickerText');
    if(tt&&tick){
      S(tt,{'font-size':'15px'});
      var guard=0;
      while(tt.scrollWidth>tt.clientWidth&&guard<6&&tt.clientWidth>0){ guard++; S(tt,{'font-size':(15-guard)+'px'}); }
    }
    put(L7,nav);  S(nav,{width:'100%'});

    /* القمر بره الهيدر */
    if(moon){
      if(moon.parentNode!==document.body) document.body.appendChild(moon);
      S(moon,{position:'fixed',bottom:'92px',left:'50%',right:'auto',top:'auto',transform:'translateX(-50%)','z-index':'9998',width:'44px',height:'44px','min-width':'44px','display':'inline-flex','align-items':'center','justify-content':'center'});
    }
  }
  function tick(){ try{arrange();}catch(e){} }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',tick);
  tick();
  window.addEventListener('resize',tick);
  document.addEventListener('click',tick,true);
  document.addEventListener('scroll',tick,true);
  setTimeout(tick,65000);
  var n=0, iv=setInterval(function(){ tick(); if(++n>120) clearInterval(iv); },500);
})();
