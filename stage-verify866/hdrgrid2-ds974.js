(function(){
  var lock=false,container=null;
  function findC(){
    var h=document.querySelector('header');if(!h)return null;
    var k=[].slice.call(h.children);
    for(var i=0;i<k.length;i++){if(k[i].className&&String(k[i].className).indexOf('max-w-7xl')>=0)return k[i];}
    return null;
  }
  function nodes(){
    var c=findC();if(!c)return null;
    var brand=null,actions=null;
    [].slice.call(c.children).forEach(function(e){
      if(e.querySelector&&e.querySelector('h1')&&!brand)brand=e;
      if(e.querySelector&&e.querySelector('#hdrTrio')&&!actions)actions=e;
    });
    var icons=document.getElementById('dsIconRow');
    var contact=document.getElementById('dsContactWrap');
    if(!brand||!icons||!contact)return null;
    return {c:c,brand:brand,actions:actions,icons:icons,contact:contact};
  }
  function apply(){
    var n=nodes();if(!n)return;
    lock=true;
    var s=n.c.style;
    s.setProperty('display','grid','important');
    s.setProperty('grid-template-columns','auto minmax(0,1fr)','important');
    s.setProperty('grid-template-areas','"left brand" "icons brand" "tiles tiles"','important');
    s.setProperty('align-items','center','important');
    s.setProperty('column-gap','8px','important');
    s.setProperty('row-gap','2px','important');
    s.setProperty('padding','4px 8px','important');
    s.setProperty('flex-direction','row','important');
    s.setProperty('max-width','none','important');
    n.contact.style.setProperty('grid-area','left','important');
    n.contact.style.setProperty('justify-self','start','important');
    n.contact.style.setProperty('width','auto','important');
    n.icons.style.setProperty('grid-area','icons','important');
    n.icons.style.setProperty('justify-self','start','important');
    n.icons.style.setProperty('width','auto','important');
    n.brand.style.setProperty('grid-area','brand','important');
    n.brand.style.setProperty('justify-self','end','important');
    n.brand.style.setProperty('min-width','0','important');
    if(n.actions){n.actions.style.setProperty('grid-area','tiles','important');n.actions.style.setProperty('margin','0','important');n.actions.style.setProperty('width','100%','important');}
    lock=false;
  }
  function watch(){
    var n=nodes();if(!n)return;
    if(n.c!==container){
      container=n.c;
      new MutationObserver(function(){if(lock)return;setTimeout(apply,0);}).observe(container,{attributes:true,attributeFilter:['style']});
      [n.brand,n.icons,n.contact].forEach(function(e){
        if(e.__w2)return;e.__w2=1;
        new MutationObserver(function(){if(lock)return;setTimeout(apply,0);}).observe(e,{attributes:true,attributeFilter:['style']});
      });
    }
    apply();
  }
  [150,500,1100,2000,3200,5000,8000,12000].forEach(function(t){setTimeout(watch,t);});
  window.addEventListener('resize',function(){setTimeout(apply,150);});
  document.addEventListener('click',function(){setTimeout(apply,250);},true);
})();
