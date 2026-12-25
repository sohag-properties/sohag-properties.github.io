(function(){
  var lock=false;
  function C(){var h=document.querySelector('header');if(!h)return null;var k=[].slice.call(h.children);for(var i=0;i<k.length;i++){if(k[i].className&&String(k[i].className).indexOf('max-w-7xl')>=0)return k[i];}return null;}
  function apply(){
    var c=C();if(!c)return;
    var brand=null,actions=null;
    [].slice.call(c.children).forEach(function(e){if(e.querySelector&&e.querySelector('h1')&&!brand)brand=e;if(e.querySelector&&e.querySelector('#hdrTrio')&&!actions)actions=e;});
    var icons=document.getElementById('dsIconRow'),contact=document.getElementById('dsContactWrap'),auth=document.getElementById('dsAuthStrip');
    if(!brand||!icons||!contact||!auth||!actions)return;
    lock=true;
    /* auth تخرج من كتلة الهوية وتبقى صف مستقل */
    if(auth.parentNode!==c){try{c.appendChild(auth);}catch(e){}}
    var s=c.style;
    s.setProperty('display','grid','important');
    s.setProperty('grid-template-columns','auto minmax(0,1fr)','important');
    s.setProperty('grid-template-areas','"dl brand" "icons auth" "tiles tiles"','important');
    s.setProperty('align-items','center','important');
    s.setProperty('column-gap','8px','important');
    s.setProperty('row-gap','4px','important');
    s.setProperty('padding','4px 12px','important');
    s.setProperty('max-width','none','important');
    s.setProperty('box-sizing','border-box','important');
    contact.style.setProperty('grid-area','dl','important');
    contact.style.setProperty('justify-self','start','important');
    contact.style.setProperty('width','auto','important');
    icons.style.setProperty('grid-area','icons','important');
    icons.style.setProperty('justify-self','start','important');
    icons.style.setProperty('width','auto','important');
    icons.style.setProperty('height','44px','important');
    auth.style.setProperty('grid-area','auth','important');
    auth.style.setProperty('justify-self','end','important');
    auth.style.setProperty('flex-direction','row','important');
    auth.style.setProperty('flex-wrap','nowrap','important');
    auth.style.setProperty('align-items','center','important');
    auth.style.setProperty('margin','0','important');
    brand.style.setProperty('grid-area','brand','important');
    brand.style.setProperty('justify-self','end','important');
    brand.style.setProperty('min-width','0','important');
    brand.style.setProperty('flex-wrap','nowrap','important');
    actions.style.setProperty('grid-area','tiles','important');
    actions.style.setProperty('margin','0','important');
    actions.style.setProperty('width','100%','important');
    lock=false;
  }
  function watch(){
    var c=C();if(!c)return;
    if(!c.__hw){c.__hw=1;new MutationObserver(function(){if(lock)return;setTimeout(apply,0);}).observe(c,{attributes:true,attributeFilter:['style']});}
    apply();
  }
  [150,500,1100,2000,3200,5000,8000,12000].forEach(function(t){setTimeout(watch,t);});
  window.addEventListener('resize',function(){setTimeout(apply,150);});
  document.addEventListener('click',function(){setTimeout(apply,250);},true);
})();
