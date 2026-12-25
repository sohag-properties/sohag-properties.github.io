/* hdr-wire — ينقل العناصر الحقيقية (بنفس الـid والـonclick) جوه حاويات الهيدر الجديد */
(function(){
  if(window.__hdrWire) return; window.__hdrWire=1;
  window.__hdrNoGoldRow=1;
  function g(i){return document.getElementById(i);}
  function put(slot,el){ var s=g(slot); if(!s||!el) return false; if(el.parentNode!==s){ try{s.appendChild(el);return true;}catch(e){return false;} } return false; }
  function pass(){
    var banner=g('appDlBanner'), logo=g('hdrLogoImg'), h1=document.querySelector('header h1');
    var logoBtn=logo?logo.closest('button'):null;
    var auth=g('dsAuthStrip'), icons=g('dsIconRow'), gold=g('dsGoldRow'), trio=g('hdrTrio');
    var tick=document.querySelector('.ticker-sticky'), nav=document.querySelector('header nav');
    var moon=g('nightDayFab');
    /* الشريط: يظهر، ويتشال منه النص الطويل */
    if(banner){ banner.classList.remove('hidden'); banner.style.setProperty('display','block','important');
      Array.prototype.forEach.call(banner.querySelectorAll('a'),function(a){
        var tx=(a.textContent||'').trim();
        if(!tx || tx.indexOf('حمل التطبيق')<0){ try{a.remove();}catch(e){} }
      });
      put('hdrSlotDl',banner);
      /* الزرار يفضل جوه الشريط على كل المقاسات */
      var inner=banner.firstElementChild;
      if(inner){
        try{ inner.style.setProperty('display','flex','important');
             inner.style.setProperty('flex-wrap','nowrap','important');
             inner.style.setProperty('align-items','center','important');
             inner.style.setProperty('justify-content','space-between','important');
             inner.style.setProperty('gap','8px','important');
             inner.style.setProperty('padding','0','important');
             inner.style.setProperty('min-height','52px','important');
        }catch(e){}
        Array.prototype.forEach.call(banner.querySelectorAll('a'),function(a){
          if(a.parentNode!==inner){ try{inner.appendChild(a);}catch(e){} }
          try{ a.style.setProperty('flex','0 0 auto','important');
               a.style.setProperty('white-space','nowrap','important');
               a.style.setProperty('max-width','none','important');
          }catch(e){}
        });
      }
    }
    if(logoBtn) put('hdrSlotLogo',logoBtn);
    if(h1) put('hdrSlotName',h1);
    if(auth){ put('hdrSlotAuth',auth);
      try{ auth.style.setProperty('display','grid','important'); auth.style.setProperty('grid-template-columns','1fr 1fr','important'); auth.style.setProperty('gap','8px','important'); auth.style.setProperty('width','auto','important'); }catch(e){}
    }
    if(icons){
      var tw=icons.querySelector('.news-ticker-wrap');
      if(tw&&tick){ var band=tick.querySelector('.max-w-7xl')||tick; if(tw.parentNode!==band){ try{band.appendChild(tw);}catch(e){} } }
      put('hdrSlotIcons',icons);
    }
    if(gold){ var sg=g('hdrSlotGold'); if(sg&&gold.parentNode!==sg){ try{sg.appendChild(gold);}catch(e){} }
      try{ gold.style.setProperty('flex','0 0 100%','important'); gold.style.setProperty('width','100%','important'); gold.style.setProperty('min-width','100%','important'); gold.style.setProperty('max-width','100%','important'); gold.style.setProperty('min-height','48px','important'); }catch(e){}
    }
    if(trio){ put('hdrSlotTrio',trio);
      try{ trio.style.setProperty('display','grid','important');
           trio.style.setProperty('grid-template-columns','repeat(3,1fr)','important');
           trio.style.setProperty('width','100%','important');
           trio.style.setProperty('gap','8px','important');
           Array.prototype.forEach.call(trio.children,function(c){
             c.style.setProperty('flex','none','important');
             c.style.setProperty('width','100%','important');
             c.style.setProperty('min-width','0','important');
             c.style.setProperty('max-width','none','important');
             c.style.setProperty('min-height','58px','important');
             c.style.setProperty('height','58px','important');
             c.style.setProperty('white-space','normal','important');
             c.style.setProperty('line-height','1.25','important');
             c.style.setProperty('text-align','center','important');
             c.style.setProperty('overflow','visible','important');
             c.style.setProperty('text-overflow','clip','important');
             c.style.setProperty('padding','0 4px','important');
             Array.prototype.forEach.call(c.querySelectorAll('span,i,div'),function(k){
               k.style.setProperty('white-space','normal','important');
               k.style.setProperty('line-height','1.25','important');
               k.style.setProperty('font-size','12px','important');
               k.style.setProperty('overflow','visible','important');
               k.style.setProperty('text-overflow','clip','important');
             });
             c.style.setProperty('font-size','12px','important');
             c.style.setProperty('white-space','nowrap','important');
           });
      }catch(e){}
    }
    if(tick) put('hdrSlotTicker',tick);
    if(nav) put('hdrSlotNav',nav);
    if(moon){
      if(moon.parentNode!==document.body){ try{document.body.appendChild(moon);}catch(e){} }
      try{ moon.style.setProperty('position','fixed','important');
           moon.style.setProperty('left','12px','important');
           moon.style.setProperty('right','auto','important');
           moon.style.setProperty('bottom','var(--ds-fab-b,74px)','important');
           moon.style.setProperty('top','auto','important');
           moon.style.setProperty('transform','none','important');
           moon.style.setProperty('z-index','9990','important');
      }catch(e){}
    }
    var fabEl=g('sc-fab');
    if(fabEl){ try{ fabEl.style.setProperty('left','auto','important'); fabEl.style.setProperty('right','12px','important'); fabEl.style.setProperty('bottom','var(--ds-fab-b,74px)','important'); }catch(e){} }
    var hb=g('headerDlBtn'); if(hb){ try{hb.remove();}catch(e){} }
    /* رقم التليفون يتشال من الهيدر خالص */
    var cw=g('dsContactWrap');
    if(cw){ Array.prototype.forEach.call(cw.querySelectorAll('a,span,div'),function(e){
      if(e.children.length===0 && /0111\s*230\s*3616|01112303616/.test((e.textContent||'').replace(/\s+/g,''))){ try{e.remove();}catch(x){} }
    }); }
    /* «فرصة» أحمر #B21119 زي شريط الأخبار */
    var opp=g('tab-opportunity');
    if(opp){ try{ opp.style.setProperty('background-color','#B21119','important'); opp.style.setProperty('border-color','#B21119','important'); opp.style.setProperty('color','#fff','important'); }catch(e){} }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',pass);
  pass();
  [120,400,900,1600,2600,4000,6000,8000,10000,12000,15000,18000,21000].forEach(function(t){setTimeout(pass,t);});
  document.addEventListener('click',pass,true);
document.addEventListener('scroll',pass,true);
  var n=0, iv=setInterval(function(){ pass(); if(++n>240) clearInterval(iv); },500);
  var bn=g('appDlBanner');
  if(bn&&!bn.__wireWatch){ bn.__wireWatch=1; new MutationObserver(function(){ pass(); }).observe(bn,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class']}); }
  window.addEventListener('resize',pass);
})();
