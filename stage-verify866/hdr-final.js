/* hdr-final — هيدر واحد بمواصفة واحدة. مفيش حلقات ولا MutationObserver. */
(function(){
  function rowA(){var t=document.querySelector('header h1');return t?t.parentNode.parentNode:null;}
  function dock(){var d=document.getElementById('iconDock');if(!d){d=document.createElement('div');d.id='iconDock';document.body.appendChild(d);}return d;}
  function pass(){
    var a=rowA(); if(!a) return;
    var wrap=document.getElementById('hdrActions');
    var auth=document.getElementById('dsAuthStrip');
    var icons=document.getElementById('dsIconRow');
    var gold=document.getElementById('dsGoldRow');
    var moon=document.getElementById('nightDayFab');
    if(!wrap||!auth||!icons) return;
    /* التيكر يخرج من صف الأيقونات ويرجع لشريطه */
    var band=document.querySelector('.ticker-sticky .max-w-7xl')||document.querySelector('.ticker-sticky');
    var tw=icons.querySelector('.news-ticker-wrap');
    if(tw&&band&&tw.parentNode!==band){try{band.appendChild(tw);}catch(e){}}
    /* صف واحد: الدخول/التسجيل + الجرس والتلوين */
    if(wrap.parentNode!==a){try{a.appendChild(wrap);}catch(e){}}
    if(auth.parentNode!==wrap){try{wrap.appendChild(auth);}catch(e){}}
    if(icons.parentNode!==wrap){try{wrap.appendChild(icons);}catch(e){}}
    /* القسم الذهبي صف لوحده تحتهم */
    if(gold&&gold.parentNode!==a){try{a.appendChild(gold);}catch(e){}}
    /* القمر بره الهيدر */
    if(moon){var d=dock();if(moon.parentNode!==d){try{d.appendChild(moon);}catch(e){}}}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',pass);
  pass();
  [250,700,1400,2600,4200].forEach(function(t){setTimeout(pass,t);});
})();
