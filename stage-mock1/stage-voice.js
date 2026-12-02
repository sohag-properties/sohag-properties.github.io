/* staging only: spoken welcome when entering a section (once per tap). Falls back to browser Arabic voice; never blocks the section. */
(function(){
  var A=null,last=0;
  var T={latest:'أحدث العروض',lands:'الأراضي',apartments:'الوحدات السكنية',compounds:'وحدات الكمبوندات',houses:'المنازل والفيلات',malls:'المولات التجارية',factories:'المصانع والمخازن',citymap:'خريطة مدينة سوهاج الجديدة',news:'أخبار الجهاز',opportunity:'الفرص',companies:'الشركات داخل المدينة',installments:'الوحدات السكنية بالتقسيط',wholesale:'سوق الجملة'};
  function sentence(k){
    if(k==='citymap')return 'مرحباً بكم في خريطة مدينة سوهاج الجديدة';
    if(k==='wholesale')return 'مرحباً بكم في سوق الجملة';
    return 'مرحباً بكم في قسم '+T[k];
  }
  function tts(text){try{var s=window.speechSynthesis;if(!s)return;s.cancel();var u=new SpeechSynthesisUtterance(text);u.lang='ar-EG';s.speak(u);}catch(e){}}
  function play(file,text){
    var n=Date.now();if(n-last<800)return;last=n;
    try{if(A){A.pause();}if(window.speechSynthesis)speechSynthesis.cancel();}catch(e){}
    try{
      var a=new Audio('audio/'+file+'.mp3');A=a;
      a.onerror=function(){tts(text)};
      var p=a.play();if(p&&p.catch)p.catch(function(){tts(text)});
    }catch(e){tts(text)}
  }
  function gesture(){try{return navigator.userActivation?navigator.userActivation.isActive:true}catch(e){return true}}
  function wrap(name,fn){var o=window[name];if(typeof o!=='function'||o.__sv)return;var w=function(){var r=o.apply(this,arguments);try{if(gesture())fn.apply(null,arguments)}catch(e){}return r};w.__sv=1;window[name]=w;}
  function init(){
    wrap('switchTab',function(tab){if(T[tab]&&tab!==undefined)play('sec_'+tab,sentence(tab))});
    wrap('coOpen',function(){play('sec_companies',sentence('companies'))});
    wrap('instOpen',function(){play('sec_installments',sentence('installments'))});
    wrap('wsOpen',function(){play('sec_wholesale',sentence('wholesale'))});
    wrap('coIntro',function(){setTimeout(function(){var o=document.getElementById('coIntro');var d=o&&o.querySelectorAll('div');var name='';if(d)for(var i=0;i<d.length;i++){if(/شركة|^[^\s]/.test(d[i].textContent)&&d[i].children.length===0&&d[i].textContent.length>2){name=d[i].textContent.trim();break}}
      var f=name==='شركة أمان للتطوير العقاري'?'co_3':'co_x';play(f,'مرحباً بكم في '+(name||'الشركة'))},0)});
  }
  addEventListener('load',function(){setTimeout(init,3000)});
})();
