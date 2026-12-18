/* 1006 — سوق الجملة/المولات: لو مفيش بيانات، رسالة واضحة بدل شاشة فاضية */
(function(){
  function msg(kind){ return 'لا توجد إعلانات في ' + kind + ' حالياً'; }
  function check(){
    var m=document.getElementById('wsModal');
    if(!m||m.style.display==='none')return;
    var title=(m.textContent||'');
    var kind=/المولات/.test(title)?'المولات التجارية':'سوق الجملة';
    var cards=m.querySelectorAll('[data-wsitem],[data-wsid],.bg-white.rounded-2xl').length;
    var imgs=m.querySelectorAll('img').length;
    var old=document.getElementById('wsEmpty1006');
    if(cards>0||imgs>0){ if(old)old.remove(); return; }
    if(old)return;
    var d=document.createElement('div');
    d.id='wsEmpty1006';
    d.style.cssText='margin:24px auto;max-width:420px;padding:18px 14px;border-radius:16px;text-align:center;background:rgba(234,179,8,.10);border:1px dashed rgba(234,179,8,.5);color:#e6c36a;font:900 15px Cairo,sans-serif';
    d.textContent=msg(kind);
    var host=m.firstElementChild&&m.firstElementChild.nextElementSibling?m.firstElementChild.nextElementSibling:m;
    try{host.appendChild(d);}catch(e){m.appendChild(d);}
  }
  function watch(){
    var m=document.getElementById('wsModal');
    if(m&&!m.__w6){m.__w6=1;new MutationObserver(function(){setTimeout(check,400);setTimeout(check,1500);}).observe(m,{attributes:true,attributeFilter:['style'],childList:true,subtree:true});}
  }
  [500,1500,3000,6000,10000,15000,22000].forEach(function(t){setTimeout(watch,t);});
  document.addEventListener('click',function(){setTimeout(watch,300);setTimeout(check,1800);setTimeout(check,3500);},true);
})();
