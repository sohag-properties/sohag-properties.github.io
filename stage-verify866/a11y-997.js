(function(){
  function bump(){
    var n=0;
    [].slice.call(document.querySelectorAll('body *')).forEach(function(e){
      if(n>500)return;
      if(e.children.length)return;
      if(!e.textContent||!e.textContent.trim())return;
      var fs=parseFloat(getComputedStyle(e).fontSize);
      if(fs>0&&fs<12){e.style.setProperty('font-size','12px','important');n++;}
    });
    return n;
  }
  function taps(){
    [].slice.call(document.querySelectorAll('header button, header a, .ticker-sticky button, .ticker-sticky a')).forEach(function(b){
      var r=b.getBoundingClientRect();
      if(r.width>0&&r.height>0&&r.height<44){b.classList.add('tap44');}
    });
  }
  function gold(){var g=document.getElementById('dsGoldLbl');if(g){var fs=parseFloat(getComputedStyle(g).fontSize);if(fs>0&&fs<12)g.style.setProperty('font-size','12px','important');}}
  var rafLoop=false;
  function startRaf(){
    if(rafLoop)return; rafLoop=true;
    var last=0, t0=Date.now();
    function tick(ts){
      if(Date.now()-t0>120000)return;
      if(ts-last>400){last=ts;try{bump();gold();taps();}catch(e){}}
      requestAnimationFrame(tick);
    }
    try{requestAnimationFrame(tick);}catch(e){}
  }
  startRaf();
  function run(){try{bump();gold();taps();}catch(e){}}
  [400,1200,2600,4500,7000,11000,16000,22000,30000,38000,45000,60000,80000].forEach(function(t){setTimeout(run,t);});
  (function(){
    var pend=false;
    try{
      new MutationObserver(function(){ if(pend)return; pend=true; setTimeout(function(){pend=false; run();}, 500); })
        .observe(document.body, {childList:true, subtree:true, attributes:true, attributeFilter:['style','class']});
      setTimeout(function(){ window.__a11yStop=1; }, 110000);
    }catch(e){}
  })();
  document.addEventListener('click',function(){setTimeout(run,400);},true);
})();
