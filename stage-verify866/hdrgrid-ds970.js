(function(){
  var st=document.createElement('style');st.id='hdrgrid-css';
  st.textContent='@media (max-width:430px){header h1{font-size:15px !important;line-height:1.15 !important}header p{font-size:9.5px !important;line-height:1.2 !important}}';
  document.head.appendChild(st);
  function apply(){
    var h=document.querySelector('header');if(!h)return;
    var c=null,k=[].slice.call(h.children);
    for(var i=0;i<k.length;i++){if(k[i].className&&String(k[i].className).indexOf('max-w-7xl')>=0){c=k[i];break;}}
    if(!c)return;
    var kids=[].slice.call(c.children),brand=null,actions=null;
    kids.forEach(function(e){if(e.querySelector&&e.querySelector('h1'))brand=e;if(e.querySelector&&e.querySelector('#hdrTrio'))actions=e;});
    var icons=document.getElementById('dsIconRow'),contact=document.getElementById('dsContactWrap');
    if(!brand||!icons||!contact)return;
    var s=c.style;
    s.setProperty('display','grid','important');
    s.setProperty('grid-template-columns','auto minmax(0,1fr)','important');
    s.setProperty('align-items','center','important');
    s.setProperty('column-gap','8px','important');
    s.setProperty('row-gap','2px','important');
    s.setProperty('padding','6px 8px','important');
    s.setProperty('max-width','none','important');
    contact.style.setProperty('grid-column','1','important');
    contact.style.setProperty('grid-row','1','important');
    contact.style.setProperty('justify-self','start','important');
    contact.style.setProperty('width','auto','important');
    icons.style.setProperty('grid-column','1','important');
    icons.style.setProperty('grid-row','2','important');
    icons.style.setProperty('justify-self','start','important');
    icons.style.setProperty('width','auto','important');
    icons.style.setProperty('height','44px','important');
    brand.style.setProperty('grid-column','2','important');
    brand.style.setProperty('grid-row','1 / span 2','important');
    brand.style.setProperty('justify-self','end','important');
    brand.style.setProperty('min-width','0','important');
    if(actions){actions.style.setProperty('grid-column','1 / -1','important');actions.style.setProperty('grid-row','3','important');actions.style.setProperty('margin','0','important');}
  }
  apply();
  [300,800,1500,2600,4200,7000,10000].forEach(function(t){setTimeout(apply,t);});
  document.addEventListener('click',function(){setTimeout(apply,250);},true);
})();
