(function(){
  function apply(){
    var icons=document.getElementById('dsIconRow');
    var h1=document.querySelector('header h1');
    if(!icons||!h1||!h1.parentNode)return;
    var box=h1.parentNode;
    var auth=document.getElementById('dsAuthStrip');
    if(!auth||auth.parentNode!==box)return;
    if(icons.parentNode!==box){
      try{box.appendChild(icons);}catch(e){return;}
    }
    box.style.setProperty('display','flex','important');
    box.style.setProperty('flex-wrap','wrap','important');
    box.style.setProperty('align-items','center','important');
    box.style.setProperty('justify-content','space-between','important');
    box.style.setProperty('column-gap','2px','important');
    box.style.setProperty('row-gap','2px','important');
    box.style.setProperty('min-width','0','important');
    if(h1){h1.style.setProperty('width','100%','important');h1.style.setProperty('flex','0 0 100%','important');}
    var p=box.querySelector('p');if(p){p.style.setProperty('width','100%','important');p.style.setProperty('flex','0 0 100%','important');}
    if(auth){
      auth.style.setProperty('flex','0 0 auto','important');
      auth.style.setProperty('width','auto','important');
      auth.style.setProperty('max-width','none','important');
      auth.style.setProperty('margin','0','important');
      [].slice.call(auth.querySelectorAll('button')).forEach(function(b){
        b.style.setProperty('width','auto','important');
        b.style.setProperty('min-width','0','important');
        b.style.setProperty('flex','0 0 auto','important');
        b.style.setProperty('padding-left','4px','important');
        b.style.setProperty('padding-right','4px','important');
      });
    }
    icons.style.setProperty('flex','0 0 auto','important');
    icons.style.setProperty('width','auto','important');
    icons.style.setProperty('height','44px','important');
    icons.style.setProperty('gap','2px','important');
    [].slice.call(icons.children).forEach(function(b){b.style.setProperty('margin','0','important');b.style.setProperty('width','44px','important');b.style.setProperty('min-width','44px','important');});
    /* تأكيد مساواة البلاطات الأربعة بعد أي تغيير في الهيدر */
    var t=document.getElementById('hdrTrio');
    if(t){
      var k=[].slice.call(t.children).filter(function(e){return e.id;});
      if(k.length===4){var cw=t.clientWidth;if(cw){var w=Math.floor((cw-12)/4);
        k.forEach(function(e){e.style.setProperty('flex','0 0 '+w+'px','important');e.style.setProperty('width',w+'px','important');e.style.setProperty('max-width',w+'px','important');e.style.setProperty('min-width','0','important');e.style.setProperty('box-sizing','border-box','important');});}}
    }
  }
  [150,600,1300,2500,4000,7000,11000,16000,22000,30000].forEach(function(t){setTimeout(apply,t);});
  (function(){
    var tries=0;
    var iv=setInterval(function(){
      tries++;
      var au=document.getElementById('dsAuthStrip');
      if(au&&!au.__w3){au.__w3=1;new MutationObserver(function(){setTimeout(apply,0);}).observe(au,{attributes:true,attributeFilter:['style']});}
      if(tries>20)clearInterval(iv);
    },1000);
  })();
  window.addEventListener('resize',function(){setTimeout(apply,150);});
  document.addEventListener('click',function(){setTimeout(apply,250);},true);
})();
