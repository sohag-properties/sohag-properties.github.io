(function(){
  function bump(){
    var n=0;
    [].slice.call(document.querySelectorAll('header *, #propertiesGrid *, .ticker-sticky *')).forEach(function(e){
      if(n>200)return;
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
  function run(){try{bump();taps();}catch(e){}}
  [400,1200,2600,4500,7000,11000,16000].forEach(function(t){setTimeout(run,t);});
  document.addEventListener('click',function(){setTimeout(run,400);},true);
})();
