(function(){
  function apply(){
    var t=document.getElementById('hdrTrio');if(!t)return;
    var k=[].slice.call(t.children).filter(function(e){return e.tagName!=='SCRIPT'&&e.tagName!=='STYLE';});
    if(k.length!==4)return;
    var w='calc((100% - 12px) / 4)';
    k.forEach(function(e){
      e.style.setProperty('flex','0 0 '+w,'important');
      e.style.setProperty('width',w,'important');
      e.style.setProperty('max-width',w,'important');
      e.style.setProperty('min-width','0','important');
      e.style.setProperty('box-sizing','border-box','important');
    });
  }
  apply();
  [200,600,1200,2000,3200,5000,8000,12000].forEach(function(t){setTimeout(apply,t);});
  window.addEventListener('resize',function(){setTimeout(apply,200);});
  document.addEventListener('click',function(){setTimeout(apply,250);},true);
})();
