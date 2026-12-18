/* 1019 — #hdrActions: حاوية بتضم الدخول والدواير عشان يبقوا صف واحد على الموبايل */
(function(){
  function build(){
    var h1=document.querySelector('header h1');
    if(!h1)return;
    var box=h1.parentNode; if(!box)return;
    var auth=document.getElementById('dsAuthStrip');
    var icons=document.getElementById('dsIconRow');
    if(!auth||!icons)return;
    var wrap=document.getElementById('hdrActions');
    if(!wrap){wrap=document.createElement('div');wrap.id='hdrActions';}
    if(wrap.parentNode!==box){try{box.appendChild(wrap);}catch(e){return;}}
    if(auth.parentNode!==wrap){try{wrap.appendChild(auth);}catch(e){}}
    if(icons.parentNode!==wrap){try{wrap.appendChild(icons);}catch(e){}}
    wrap.style.setProperty('display','flex','important');
    wrap.style.setProperty('align-items','center','important');
    wrap.style.setProperty('justify-content','space-between','important');
    wrap.style.setProperty('gap','8px','important');
    wrap.style.setProperty('flex-wrap','nowrap','important');
    wrap.style.setProperty('min-width','0','important');
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);
  build();
  [300,900,1800,3200,5000,8000].forEach(function(t){setTimeout(build,t);});
  var n=0;var iv=setInterval(function(){build();if(++n>40)clearInterval(iv);},600);
})();
