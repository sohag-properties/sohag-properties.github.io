/* hdr-wire — ينقل العناصر الحقيقية (بنفس الـid والـonclick) جوه حاويات الهيدر الجديد */
(function(){
  if(window.__hdrWire) return; window.__hdrWire=1;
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
      Array.prototype.forEach.call(banner.querySelectorAll('a'),function(a){ if(a.querySelector('span.truncate')){ try{a.remove();}catch(e){} } });
      put('hdrSlotDl',banner);
    }
    if(logoBtn) put('hdrSlotLogo',logoBtn);
    if(h1) put('hdrSlotName',h1);
    if(auth) put('hdrSlotAuth',auth);
    if(icons){
      var tw=icons.querySelector('.news-ticker-wrap');
      if(tw&&tick){ var band=tick.querySelector('.max-w-7xl')||tick; if(tw.parentNode!==band){ try{band.appendChild(tw);}catch(e){} } }
      put('hdrSlotIcons',icons);
    }
    if(gold&&gold.parentNode!==g('hdrSlotGold')) put('hdrSlotGold',gold);
    if(trio) put('hdrSlotTrio',trio);
    if(tick) put('hdrSlotTicker',tick);
    if(nav) put('hdrSlotNav',nav);
    if(moon) put('hdrSlotMoon',moon);
    var hb=g('headerDlBtn'); if(hb){ try{hb.remove();}catch(e){} }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',pass);
  pass();
  [120,400,900,1600,2600,4000,6000,8000,10000,12000,15000,18000,21000].forEach(function(t){setTimeout(pass,t);});
  document.addEventListener('click',pass,true);
document.addEventListener('scroll',pass,true);
  window.addEventListener('resize',pass);
})();
