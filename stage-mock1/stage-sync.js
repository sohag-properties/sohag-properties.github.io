/* staging only: always load the newest staging build on phones (clears stale cache once per new build) and show the build tag */
(function(){
  var V='stage-2026-12-09-v'+((typeof window!=='undefined'&&window.SOHAG_BUILD)?window.SOHAG_BUILD:'394'); /* v394: بادج الفوتر بياخد رقم البيلد الحقيقي من index.html بدل ما يفضل ٣٦٥ */
  try{
    if(localStorage.getItem('stage_build')!==V){
      localStorage.setItem('stage_build',V);
      var jobs=[];
      if('caches' in window) jobs.push(caches.keys().then(function(k){return Promise.all(k.map(function(x){return caches.delete(x)}))}));
      if(navigator.serviceWorker) jobs.push(navigator.serviceWorker.getRegistrations().then(function(r){return Promise.all(r.map(function(x){return x.update().catch(function(){})}))}));
      Promise.all(jobs).then(function(){ if(!sessionStorage.getItem('stage_reloaded')){sessionStorage.setItem('stage_reloaded','1');location.reload();} });
    }
  }catch(e){}
  addEventListener('load',function(){var t=document.createElement('div');t.textContent='نسخة تجريبية '+V.slice(-3);t.style.cssText='position:fixed;bottom:0;left:50%;transform:translateX(-50%);z-index:2147483000;background:#7f1d1d;color:#fff;font:700 9px Cairo,sans-serif;padding:1px 6px;border-radius:8px 8px 0 0;opacity:.85;pointer-events:none';document.body.appendChild(t)});
})();
/* staging only: the nav icon rows open and close together with the sections drawer (closed by default) */
(function(){function go(){var d=document.getElementById('flexibleMenuDrawer'),n=document.querySelector('nav');if(!d||!n)return setTimeout(go,500);function s(){n.classList.toggle('ic-closed',d.classList.contains('hidden'))}s();new MutationObserver(s).observe(d,{attributes:true,attributeFilter:['class']});}
addEventListener('DOMContentLoaded',go);})();
/* staging only: drawer always closed when the page shows (incl. back/forward cache restore) */
addEventListener('pageshow',function(){try{var d=document.getElementById('flexibleMenuDrawer');if(d&&!d.classList.contains('hidden')&&typeof toggleFlexibleMenuDrawer==='function')toggleFlexibleMenuDrawer(false);}catch(e){}});
