/* staging only: spoken welcome per section with its own recorded voice (audio/sec_<section>.mp3), same entrance motion and a logo per section. Falls back to the browser Arabic voice reading the section name; never blocks the section. One intro audio at a time: any previous audio (splash or another section) is stopped first. */
(function(){
  var A=null,last=0;
  var T={latest:'أحدث العروض',lands:'الأراضي',apartments:'الوحدات السكنية',compounds:'وحدات الكمبوندات',houses:'المنازل والفيلات',malls:'المولات التجارية',factories:'المصانع والمخازن',citymap:'خريطة مدينة سوهاج الجديدة',news:'أخبار الجهاز',opportunity:'الفرص',companies:'الشركات داخل المدينة',installments:'الوحدات السكنية بالتقسيط',wholesale:'سوق الجملة',premium:'الخدمات الذهبية'};
  var LOGO={latest:'🔥',lands:'<i class="fa-solid fa-map" aria-hidden="true"></i>️',apartments:'<i class="fa-solid fa-building" aria-hidden="true"></i>',compounds:'🏘️',houses:'<i class="fa-solid fa-house" aria-hidden="true"></i>',malls:'<i class="fa-solid fa-store" aria-hidden="true"></i>',factories:'🏭',citymap:'<i class="fa-solid fa-map" aria-hidden="true"></i>️',news:'📰',opportunity:'<i class="fa-solid fa-bolt" aria-hidden="true"></i>',companies:'<i class="fa-solid fa-building" aria-hidden="true"></i>',installments:'<i class="fa-solid fa-building" aria-hidden="true"></i>',wholesale:'🏪',premium:'👑'};
  function sentence(k){
    if(k==='citymap')return 'مرحباً بكم في خريطة مدينة سوهاج الجديدة';
    if(k==='wholesale')return 'مرحباً بكم في سوق الجملة';
    if(k==='premium')return 'مرحباً بكم في الخدمات الذهبية';
    return 'مرحباً بكم في قسم '+T[k];
  }
  function css(){if(document.getElementById('svCss'))return;var st=document.createElement('style');st.id='svCss';st.textContent='#svIntro{position:fixed;inset:0;z-index:99998;background:radial-gradient(circle at 50% 40%,#16284a 0%,#0a1428 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;opacity:0;pointer-events:none;transition:opacity .4s ease;direction:rtl;text-align:center;padding:24px}#svIntro.on{opacity:1;pointer-events:auto}#svIntro .lg{width:112px;height:112px;border-radius:26px;background:#0b1626;border:2px solid #c9a24a;display:flex;align-items:center;justify-content:center;font-size:54px;box-shadow:0 0 0 0 rgba(234,179,8,.6);animation:svPop .8s cubic-bezier(.2,1.4,.4,1) both,svPulse 1.6s ease-out .8s infinite}#svIntro .t{color:#facc15;font-weight:900;font-size:22px;line-height:1.7;padding:0 22px;opacity:0;animation:svUp .6s ease .5s forwards}#svIntro .bar{width:150px;height:5px;border-radius:99px;background:#1e3a5f;overflow:hidden}#svIntro .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#c9a24a,#f6d976);animation:svBar 4.4s linear forwards}@keyframes svPop{0%{transform:scale(.3) rotate(-12deg);opacity:0}100%{transform:scale(1) rotate(0);opacity:1}}@keyframes svPulse{0%{box-shadow:0 0 0 0 rgba(250,204,21,.55)}100%{box-shadow:0 0 0 28px rgba(250,204,21,0)}}@keyframes svUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}@keyframes svBar{to{width:100%}}';document.head.appendChild(st);}
  function hideOv(){var o=document.getElementById('svIntro');if(o)o.classList.remove('on');}
  function showOv(text,logo){
    try{
      css();
      var o=document.getElementById('svIntro');
      if(!o){o=document.createElement('div');o.id='svIntro';document.body.appendChild(o);o.addEventListener('click',hideOv);}
      o.innerHTML='<div class="lg">'+(logo||'')+'</div><div class="t"></div><div class="bar"><i></i></div>';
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
  /* ٦٩٦: قرار المالك — الصوت مرة واحدة بس مع أول تشغيل للتطبيق.
     بعد كده مفيش أي صوت (لا تنقل ولا شركة ولا أقسام) لحد ما التطبيق يتقفل ويتفتح تاني.
     sessionStorage (مش localStorage) عشان يتصفّر مع قفل التطبيق. */
  /* ٦٩٧: قرار المالك — كل صوت مرة واحدة بس في كل تشغيل: صوت الإطلاق مرة، وكل قسم أول مرة بس.
     sessionStorage (مش localStorage) عشان يتصفّر لما التطبيق يتقفل ويتفتح تاني. */
  function voiceUsed(k){
    try { return sessionStorage.getItem('ds_voice_' + k) === '1'; } catch (e) { return false; }
  }
  function voiceMark(k){ try { sessionStorage.setItem('ds_voice_' + k, '1'); } catch (e) {} }
  function tts(text){try{var s=window.speechSynthesis;if(!s)return;s.cancel();var u=new SpeechSynthesisUtterance(text);u.lang='ar-EG';s.speak(u);}catch(e){}}
  /* every section has its own recorded welcome: audio/sec_<key>.mp3 (الخدمات الذهبية: intro_prime_calm، شركة أمان: co_3) */
  function play(k,file,ov){
    if(voiceUsed(k))return;           /* ٦٩٧: القسم اتقال مرة خلاص في الجلسة دي */
    var n=Date.now();if(n-last<800)return;last=n;
    voiceMark(k);
    stopOthers();
    var text=sentence(k);
    if(ov)showOv(text,LOGO[k]);
    try{
      var a=new Audio('audio/'+(file||('sec_'+k))+'.mp3?v=699');A=a;
      a.onerror=function(){tts(text)};
      var p=a.play();if(p&&p.catch)p.catch(function(){tts(text)});
    }catch(e){tts(text)}
  }
  function playCo(name,id){
    /* ٦٩٨: أسماء الشركات تتقال مرة واحدة برضه (قرار المالك: أسماء الأقسام والشركات) */
    var key = 'co' + (id !== undefined && id !== null ? id : (name || ''));
    if(voiceUsed(key))return;
    var n=Date.now();if(n-last<800)return;last=n;
    voiceMark(key);
    stopOthers();
    var text='مرحباً بكم في '+(name||'الشركة');
    /* v7: كل شركة ليها تسجيلها audio/co_<id>.mp3 — لو الملف مش موجود نرجع للـTTS */
    if(id===undefined||id===null){try{var L=window.CO_LIST||[];for(var i=0;i<L.length;i++){if(L[i]&&L[i].name===name){id=L[i].id;break}}}catch(e){}}
    if(id===undefined||id===null){tts(text);return;}
    try{
      var a=new Audio('audio/co_'+id+'.mp3?v=699');A=a;
      a.onerror=function(){tts(text)};
      var p=a.play();if(p&&p.catch)p.catch(function(){tts(text)});
    }catch(e){tts(text)}
  }
  function gesture(){try{return navigator.userActivation?navigator.userActivation.isActive:true}catch(e){return true}}
  function wrap(name,fn){var o=window[name];if(typeof o!=='function'||o.__sv)return;var w=function(){var r=o.apply(this,arguments);try{if(gesture())fn.apply(null,arguments)}catch(e){}return r};w.__sv=1;window[name]=w;try{var bs=document.querySelectorAll('button');for(var i=0;i<bs.length;i++){if(bs[i].onclick===o)bs[i].onclick=w;}}catch(e){}}
  function init(){
    /* ١٩ ديسمبر ٨:٣٧م — قرار المالك: مفيش ترحيب لأي قسم. الأصوات الباقية: الدخول (سوهاج الجديدة) + الشركات + الخدمات الذهبية بس. */
    /* wrap('switchTab', ... ) اتشال بالكامل */
    wrap('coOpen',function(){play('companies')});
    wrap('instOpen',function(){play('installments')});
    wrap('wsOpen',function(){play('wholesale')});
    wrap('premHome',function(){play('premium','intro_prime_calm',true)});
    wrap('coIntro',function(i){setTimeout(function(){
      var name='';
      try{
        var o=document.getElementById('coIntro'),d=o&&o.querySelectorAll('div');
        if(d)for(var j=0;j<d.length;j++){if(d[j].children.length===0&&d[j].textContent.trim().length>4){name=d[j].textContent.trim();break}}
      }catch(e){}
      playCo(name,(window.CO_LIST&&window.CO_LIST[i]||{}).id);
    },0)});
  }
  /* ١٩ ديسمبر ٨:١٩م: التجهيز بيبدأ فورًا بدل ما يستنى load + ٣ ثواني — قسم من غير صوته عيب.
     init آمنة تتنده كذا مرة (كل wrap بيتخطى اللي اتلف خلاص)، فبنعيدها كل ٢٥٠ms لحد ما الأقسام تتلف. */
  (function(){
    var n=0;
    var t=setInterval(function(){
      n++;
      try{init()}catch(e){}
      var done=window.switchTab&&window.switchTab.__sv&&window.wsOpen&&window.wsOpen.__sv&&window.coOpen&&window.coOpen.__sv;
      if(done||n>80)clearInterval(t);
    },250);
  })();
})();
