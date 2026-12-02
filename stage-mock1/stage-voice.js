/* staging only: spoken welcome with the animated logo when entering a section (once per tap). Falls back to browser Arabic voice; never blocks the section. One intro audio at a time: any previous audio (splash or another section) is stopped first. */
(function(){
  var A=null,last=0;
  var T={latest:'أحدث العروض',lands:'الأراضي',apartments:'الوحدات السكنية',compounds:'وحدات الكمبوندات',houses:'المنازل والفيلات',malls:'المولات التجارية',factories:'المصانع والمخازن',citymap:'خريطة مدينة سوهاج الجديدة',news:'أخبار الجهاز',opportunity:'الفرص',companies:'الشركات داخل المدينة',installments:'الوحدات السكنية بالتقسيط',wholesale:'سوق الجملة'};
  function sentence(k){
    if(k==='citymap')return 'مرحباً بكم في خريطة مدينة سوهاج الجديدة';
    if(k==='wholesale')return 'مرحباً بكم في سوق الجملة';
    return 'مرحباً بكم في قسم '+T[k];
  }
  function css(){if(document.getElementById('svCss'))return;var st=document.createElement('style');st.id='svCss';st.textContent='#svIntro{position:fixed;inset:0;z-index:99998;background:radial-gradient(circle at 50% 40%,#16284a 0%,#0a1428 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;opacity:0;pointer-events:none;transition:opacity .4s ease;direction:rtl;text-align:center;padding:24px}#svIntro.on{opacity:1;pointer-events:auto}#svIntro img{width:112px;height:112px;border-radius:26px;box-shadow:0 0 0 0 rgba(234,179,8,.6);animation:svPop .8s cubic-bezier(.2,1.4,.4,1) both,svPulse 1.6s ease-out .8s infinite}#svIntro .t{color:#facc15;font-weight:900;font-size:22px;line-height:1.7;padding:0 22px;opacity:0;animation:svUp .6s ease .5s forwards}#svIntro .bar{width:150px;height:5px;border-radius:99px;background:#1e3a5f;overflow:hidden}#svIntro .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#c9a24a,#f6d976);animation:svBar 4.4s linear forwards}@keyframes svPop{0%{transform:scale(.3) rotate(-12deg);opacity:0}100%{transform:scale(1) rotate(0);opacity:1}}@keyframes svPulse{0%{box-shadow:0 0 0 0 rgba(250,204,21,.55)}100%{box-shadow:0 0 0 28px rgba(250,204,21,0)}}@keyframes svUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}@keyframes svBar{to{width:100%}}';document.head.appendChild(st);}
  function hideOv(){var o=document.getElementById('svIntro');if(o)o.classList.remove('on');}
  function showOv(text){
    try{
      css();
      var o=document.getElementById('svIntro');
      if(!o){o=document.createElement('div');o.id='svIntro';document.body.appendChild(o);o.addEventListener('click',hideOv);}
      o.innerHTML='<img src="icon-192.png" alt=""><div class="t"></div><div class="bar"><i></i></div>';
      o.querySelector('.t').textContent=text;
      o.classList.add('on');
      clearTimeout(o._t);o._t=setTimeout(hideOv,4500);
    }catch(e){}
  }
  function stopOthers(){
    try{if(A){A.pause();A=null;}}catch(e){}
    try{if(window.speechSynthesis)speechSynthesis.cancel();}catch(e){}
    try{if(window.__stageSplashStop)window.__stageSplashStop();}catch(e){}
  }
  function tts(text){try{var s=window.speechSynthesis;if(!s)return;s.cancel();var u=new SpeechSynthesisUtterance(text);u.lang='ar-EG';s.speak(u);}catch(e){}}
  function play(file,text,ov){
    var n=Date.now();if(n-last<800)return;last=n;
    stopOthers();
    if(ov)showOv(text);
    try{
      var a=new Audio('audio/'+file+'.mp3');A=a;
      a.onerror=function(){tts(text)};
      var p=a.play();if(p&&p.catch)p.catch(function(){tts(text)});
    }catch(e){tts(text)}
  }
  function gesture(){try{return navigator.userActivation?navigator.userActivation.isActive:true}catch(e){return true}}
  function wrap(name,fn){var o=window[name];if(typeof o!=='function'||o.__sv)return;var w=function(){var r=o.apply(this,arguments);try{if(gesture())fn.apply(null,arguments)}catch(e){}return r};w.__sv=1;window[name]=w;}
  function init(){
    wrap('switchTab',function(tab){if(T[tab]&&tab!==undefined)play('sec_'+tab,sentence(tab),true)});
    wrap('coOpen',function(){play('sec_companies',sentence('companies'),true)});
    wrap('instOpen',function(){play('sec_installments',sentence('installments'),true)});
    wrap('wsOpen',function(){play('sec_wholesale',sentence('wholesale'),true)});
    wrap('premHome',function(){play('intro_prime_calm','مرحباً بكم في الخدمات الذهبية',true)});
    wrap('coIntro',function(){setTimeout(function(){var o=document.getElementById('coIntro');var d=o&&o.querySelectorAll('div');var name='';if(d)for(var i=0;i<d.length;i++){if(/شركة|^[^\s]/.test(d[i].textContent)&&d[i].children.length===0&&d[i].textContent.length>2){name=d[i].textContent.trim();break}}
      var f=name==='شركة أمان للتطوير العقاري'?'co_3':'co_x';play(f,'مرحباً بكم في '+(name||'الشركة'),false)},0)});
  }
  addEventListener('load',function(){setTimeout(init,3000)});
})();
