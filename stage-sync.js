/* staging only: always load the newest staging build on phones (clears stale cache once per new build) and show the build tag */
(function(){
  var V='stage-2026-12-09-v'+((typeof window!=='undefined'&&window.SOHAG_BUILD)?window.SOHAG_BUILD:'394'); /* v394: بادج الفوتر بياخد رقم البيلد الحقيقي من index.html بدل ما يفضل ٣٦٥ */
  try{
    if(localStorage.getItem('stage_build')!==V){
      localStorage.setItem('stage_build',V);
      /* 584: المسح على كاش الستيدج بس — كاش اللايف (sh-html) هو اللي بيخلي التطبيق يشتغل أوفلاين، وممنوع يتلمس من الستيدج */
      var jobs=[];
      if('caches' in window) jobs.push(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return /stage/i.test(x)}).map(function(x){return caches.delete(x)}))}));
      Promise.all(jobs).then(function(){ if(!sessionStorage.getItem('stage_reloaded')){sessionStorage.setItem('stage_reloaded','1');location.reload();} });
    }
  }catch(e){}
  })();
/* staging only: the nav icon rows open and close together with the sections drawer (closed by default) */
(function(){function go(){var d=document.getElementById('flexibleMenuDrawer'),n=document.querySelector('nav');if(!d||!n)return setTimeout(go,500);function s(){n.classList.toggle('ic-closed',d.classList.contains('hidden'))}s();new MutationObserver(s).observe(d,{attributes:true,attributeFilter:['class']});}
addEventListener('DOMContentLoaded',go);})();
/* staging only: drawer always closed when the page shows (incl. back/forward cache restore) */
addEventListener('pageshow',function(){try{var d=document.getElementById('flexibleMenuDrawer');if(d&&!d.classList.contains('hidden')&&typeof toggleFlexibleMenuDrawer==='function')toggleFlexibleMenuDrawer(false);}catch(e){}});
