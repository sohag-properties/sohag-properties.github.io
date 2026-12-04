/* live: build badge and forced cache-reset removed for the live deploy (staging-only) */
/* staging only: the nav icon rows open and close together with the sections drawer (closed by default) */
(function(){function go(){var d=document.getElementById('flexibleMenuDrawer'),n=document.querySelector('nav');if(!d||!n)return setTimeout(go,500);function s(){n.classList.toggle('ic-closed',d.classList.contains('hidden'))}s();new MutationObserver(s).observe(d,{attributes:true,attributeFilter:['class']});}
addEventListener('DOMContentLoaded',go);})();
/* staging only: drawer always closed when the page shows (incl. back/forward cache restore) */
addEventListener('pageshow',function(){try{var d=document.getElementById('flexibleMenuDrawer');if(d&&!d.classList.contains('hidden')&&typeof toggleFlexibleMenuDrawer==='function')toggleFlexibleMenuDrawer(false);}catch(e){}});
