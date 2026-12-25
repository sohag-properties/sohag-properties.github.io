/* 1008 — أي رابط «سوق الجملة» في الصفحة (زي اللي جوه صفحة المعالم) يفتح نفس مودال السوق */
(function(){
  document.addEventListener('click', function(e){
    var t=e.target;
    for(var i=0;i<5&&t&&t!==document.body;i++,t=t.parentElement){
      var tx=(t.textContent||'').replace(/\s+/g,' ').trim();
      if(tx.length>24)continue;
      if(/سوق الجملة/.test(tx) && !t.hasAttribute('data-wshome') && !t.closest('[data-wshome]') && !t.closest('#wsModal')){
        try{
          e.preventDefault(); e.stopPropagation();
          if(typeof window.wsOpen==='function'){ window.wsOpen('fridge'); }
        }catch(err){}
        return;
      }
    }
  }, true);
})();
