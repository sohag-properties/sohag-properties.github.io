(function(){
  if (window.innerWidth > 480) return;   /* 1082: الهيدر على الديسكتوب زي اللايف — السكربتات دي للموبايل بس */
  var lock=false;
  function eq(){
    if(window.__hdrSpec3&&window.innerWidth<=480)return;   /* 1082: مواصفة المالك — ٣ بلاطات + الذهبي صف كامل */
    var t=document.getElementById('hdrTrio');if(!t)return;
    var k=[].slice.call(t.children).filter(function(e){return e.id&&e.tagName!=='SCRIPT'&&e.tagName!=='STYLE';});
    if(k.length!==4)return;
    var cw=t.clientWidth;if(!cw)return;
    var w=Math.floor((cw-12)/4);
    lock=true;
    k.forEach(function(e){
      e.style.setProperty('flex','0 0 '+w+'px','important');
      e.style.setProperty('width',w+'px','important');
      e.style.setProperty('max-width',w+'px','important');
      e.style.setProperty('min-width','0','important');
      e.style.setProperty('box-sizing','border-box','important');
    });
    lock=false;
  }
  function watch(){
    if(window.__hdrSpec3&&window.innerWidth<=480)return;
    var t=document.getElementById('hdrTrio');if(!t)return;
    var k=[].slice.call(t.children);
    k.forEach(function(e){
      if(e.__gw)return;e.__gw=1;
      new MutationObserver(function(){if(lock)return;var g=e.getBoundingClientRect();var cw=t.clientWidth;var w=Math.floor((cw-12)/4);if(Math.abs(g.width-w)>1)setTimeout(eq,0);}).observe(e,{attributes:true,attributeFilter:['style']});
    });
    eq();
  }
  [200,700,1500,3000,6000,10000].forEach(function(x){setTimeout(watch,x);});
  window.addEventListener('resize',function(){setTimeout(eq,150);});
  document.addEventListener('click',function(){setTimeout(eq,250);},true);
})();
