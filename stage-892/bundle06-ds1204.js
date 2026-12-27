/* ==== stage-sync.js?v=413 ==== */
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
;
/* ==== stage-voice.js?v=434 ==== */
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
;
/* ==== compco.js?v=413 ==== */
/* staging v35: «وحدات الكمبوندات» بتتقرا من الوحدات المنشورة فعلًا — مش قايمة أسماء ثابتة.
   التجميعة (شركة ← كمبوندات) بلفظ المالك ٣ ديسمبر ~٤:٠٤م. العدّادات كلها محسوبة من الوحدات المنشورة،
   فأي وحدة جديدة (مننا أو من العميل بعد موافقته ونشرها) بتظهر وتتعدّ لوحدها من غير ما حد يلمس الكود. */
(function () {
  'use strict';
  var AR_D = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' };
  function norm(s) {
    return String(s || '')
      .replace(/[٠-٩]/g, function (d) { return AR_D[d]; })
      .replace(/[إأآا]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[ـ\u064B-\u0652]/g, '')
      .replace(/\s+/g, ' ').trim().toLowerCase();
  }
  /* كلمات المطابقة: أرقام عربية ولاتينية، وأشكال الاسم المختلفة. الأطول بيفوز (جوانا اسكوير قبل جوانا). */
  var COS = [
    { id: 'abc', name: 'شركة ABC العقارية', logo: '🏙️', items: [
      { key: 'جاردن سيتي 1', name: 'جاردن سيتي ١', k: ['جاردن سيتي 1'] },
      { key: 'جاردن سيتي 2', name: 'جاردن سيتي ٢', k: ['جاردن سيتي 2'] },
      { key: 'جاردن سيتي 3', name: 'جاردن سيتي ٣', k: ['جاردن سيتي 3'] },
      { key: 'جاردن سيتي 4', name: 'جاردن سيتي ٤', k: ['جاردن سيتي 4'] },
      { key: 'بي جاردن', name: 'مدينة بي جاردن', k: ['بي جاردن'] },
      { key: 'بي فالي', name: 'نادي بي فالي - جاردن سيتي', k: ['بي فالي'], club: true }
    ] },
    { id: 'abni', name: 'شركة ابني', logo: '🏗️', items: [
      { key: 'جرين افينو', name: 'جرين افينو', k: ['جرين افينو', 'جرين افينيو', 'جرين افنيو'] },
      { key: 'ازاليا', name: 'ازاليا', k: ['ازاليا'] },
      { key: 'كنان', name: 'كنان', k: ['كنان'] }
    ] },
    { id: 'sidra', name: 'شركة سيدرا', logo: '🌆', items: [
      { key: 'جوانا', name: 'جوانا', k: ['جوانا'] },
      { key: 'جوانا اسكوير', name: 'جوانا اسكوير', k: ['جوانا اسكوير', 'جوانا سكوير'] }
    ] },
    { id: 'hara', name: 'شركة حراء', logo: '🏘️', items: [
      { key: 'ريتاج 1', name: 'ريتاج ١ (ريتاج فيلات)', k: ['ريتاج فيلات', 'ريتاج 1'] },
      { key: 'ريتاج 2', name: 'ريتاج ٢', k: ['ريتاج 2'] },
      { key: 'ريتاج تشانس', name: 'ريتاج تشانس (ريتاج ٣)', k: ['ريتاج تشانس', 'ريتاج 3'] },
      { key: 'ريتاج 4', name: 'ريتاج ٤', k: ['ريتاج 4'] }
    ] },
    { id: 'other', name: 'كمبوندات أخرى', logo: '<i class="fa-solid fa-building" aria-hidden="true"></i>', items: [
      { key: 'روتس', name: 'روتس', k: ['روتس'] },
      { key: 'سوكابيتال', name: 'سوكابيتال', k: ['سوكابيتال', 'سوكابيتل'] },
      { key: 'توكاسا', name: 'توكاسا', k: ['توكاسا'] },
      { key: 'لافيلا', name: 'لافيلا', k: ['لافيلا'] },
      { key: 'سيليا', name: 'سيليا', k: ['سيليا'] },
      { key: 'فينيسيا', name: 'فينيسيا', k: ['فينيسيا'] },
      { key: 'ساوث هيلز', name: 'ساوث هيلز', k: ['ساوث هيلز', 'ساوث هيلز'] },
      { key: 'رواسين', name: 'رواسين', k: ['رواسين'] },
      { key: 'الري', name: 'الري', k: ['كمبوند الري', 'الري'] },
      { key: 'دبي العقارية', name: 'شركة دبي العقارية', k: ['دبي العقاريه'] },
      { key: 'النيابة الادارية', name: 'النيابة الادارية', k: ['النيابه الاداريه'] },
      { key: 'مستشارين قضايا الدولة', name: 'مستشارين قضايا الدولة', k: ['مستشارين قضايا الدوله'] },
      { key: 'التعاونيات', name: 'التعاونيات', k: ['التعاونيات', 'جميعه التعاونيه'] },
      { key: 'فيلات جديد', name: 'كمبوند بالم فيو', k: ['فيلات جديد'] }
    ] }
  ];
  var ITEMS = [];
  COS.forEach(function (c) { c.items.forEach(function (it) { it.co = c.id; it.coName = c.name; ITEMS.push(it); }); });
  function unitText(p) {
    return norm([p && p.compound, p && p.location, p && p.title].filter(Boolean).join(' '));
  }
  /* المطابقة: لو الوحدة فيها خانة compound مطابقة لاسم كمبوند معروف نستخدمها، وإلا أطول كلمة مطابقة في النص */
  window.__matchCompound = function (p) {
    if (!p) return '';
    if (p.compound) {
      var cn = norm(p.compound), hit = null;
      ITEMS.forEach(function (it) { if (!hit && (norm(it.name) === cn || norm(it.key) === cn)) hit = it; });
      if (hit) return hit.key;
    }
    var t = unitText(p), best = null, bestLen = 0;
    ITEMS.forEach(function (it) {
      it.k.forEach(function (k) {
        var nk = norm(k);
        if (nk && t.indexOf(nk) !== -1 && nk.length > bestLen) { best = it; bestLen = nk.length; }
      });
    });
    return best ? best.key : '';
  };
  function publishedUnits() {
    var src = window.__props;
    if (!src) { try { src = JSON.parse(localStorage.getItem('abuelhamd_properties') || 'null'); } catch (_) { src = null; } }
    if (!Array.isArray(src)) src = [];
    var hid = {};
    try { hid = JSON.parse(localStorage.getItem('abuelhamd_hidden_sections') || 'null') || {}; } catch (_) {}
    if (hid && hid.compounds) return [];
    return src.filter(function (p) { return p && !p.hidden; });
  }
  function compute() {
    var units = publishedUnits(), byKey = {};
    units.forEach(function (p) {
      var k = window.__matchCompound(p);
      if (!k) return;
      (byKey[k] = byKey[k] || []).push(p);
    });
    return byKey;
  }
  function css() {
    if (document.getElementById('ccCss')) return;
    var st = document.createElement('style'); st.id = 'ccCss';
    st.textContent = '#compCoStrip{grid-column:1/-1}'
      + '#compCoStrip .cc-row{display:flex;gap:12px;overflow-x:auto;padding:34px 4px 10px}'
      + '@media(max-width:520px){#compCoStrip .cc-row{display:grid;grid-template-columns:1fr 1fr;gap:26px 10px;overflow:visible;padding:36px 2px 12px}#compCoStrip .cc-co{flex:none;padding:32px 8px 10px}#compCoStrip .cc-co .nm{font-size:12.5px}}'
      + '#compCoStrip .cc-co{position:relative;flex:0 0 150px;background:#fff;border:1px solid #e2e8f0;border-radius:18px;padding:34px 10px 12px;text-align:center;cursor:pointer;box-shadow:0 2px 8px #0f172a12}'
      + '#compCoStrip .cc-co .ic{position:absolute;top:-26px;left:50%;transform:translateX(-50%);width:52px;height:52px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#223c66,#0b1626);border:2px solid #c9a24a;display:flex;align-items:center;justify-content:center;font-size:24px;box-shadow:0 6px 14px -6px #00000066,0 0 12px #c9a24a40}'
      + '#compCoStrip .cc-co .nm{font-weight:900;font-size:13px;color:#0f2557;line-height:1.6}'
      + '#compCoStrip .cc-co .ct{font-size:10.5px;font-weight:800;color:#94a3b8;margin-top:3px}'
      + '#compCoStrip .cc-sum{font-size:11px;font-weight:800;color:#64748b;padding:0 2px 6px}'
      + '#compCoOv{position:fixed;inset:0;z-index:9997;background:#0b1626;overflow:auto;direction:rtl;color:#fff;font-family:inherit}'
      + '#compCoOv .hd{display:flex;align-items:center;justify-content:space-between;max-width:560px;margin:0 auto;padding:14px}'
      + '#compCoOv .hd .t{font-weight:900;font-size:19px;color:#e6c36a}'
      + '#compCoOv .hd button{background:#1d3354;color:#e6c36a;border:1px solid #c9a24a99;font-weight:900;font-size:12px;border-radius:12px;padding:8px 14px;cursor:pointer}'
      + '#compCoOv .gr{max-width:560px;margin:0 auto;padding:0 14px 24px;display:grid;grid-template-columns:1fr;gap:10px}'
      + '#compCoOv .pj{background:#13233b;border:1px solid #c9a24a55;border-radius:14px;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px}'
      + '#compCoOv .pj .pn{font-weight:900;font-size:14px;color:#e6c36a}'
      + '#compCoOv .pj .pc{font-size:11.5px;font-weight:800;color:#93c5fd;white-space:nowrap}'
      + '#compCoOv .pj.zero{opacity:.55}'
      + '#compCoOv .pj.zero .pc{color:#94a3b8}';
    document.head.appendChild(st);
  }

  /* ===== مواد الكمبوندات (صور المالك) — فينسيا أولاً ===== */
  var MEDIA = {
    'فينيسيا': {
      area: '80 فدان (المساحة من رسم الكاد: 80.46 فدان)',
      plan: 'img/venezia/site_plan.jpg',
      aerial: 'img/venezia/aerial.jpg',
      imgs: ['img/venezia/v01.jpg','img/venezia/v02.jpg','img/venezia/v03.jpg','img/venezia/v04.jpg',
             'img/venezia/v05.jpg','img/venezia/v06.jpg','img/venezia/v07.jpg','img/venezia/v08.jpg',
             'img/venezia/v09.jpg','img/venezia/v10.jpg','img/venezia/v11.jpg']
    }
  };

  /* نقاط الكمبوندات من بيانات الخريطة (طبقات «كمبوند ...» في premium_map_stage) */
  /* بيانات الكمبوندات من المالك — المساحة سطر واحد بس، وتتكتب لما تتأكد */
  var INFO = {
    'روتس': { dev: 'شركة الرائد', kind: 'عمراني متكامل', area: '٢٠.٧ فدان' },
    'فيلات جديد': { kind: 'عمراني مختلط', area: '٦.٤ فدان', loc: 'جنوب نادي نقابة المحامين' },
    'توكاسا': { kind: 'عمراني متكامل', area: '٦.٧ فدان' },
    'ساوث هيلز': { kind: 'سكني متكامل', area: '١٠ فدان' }
  };


  function cardCss() {
    if (document.getElementById('ccCardCss')) return;
    var st = document.createElement('style'); st.id = 'ccCardCss';
    st.textContent = '#compCdOv{position:fixed;inset:0;z-index:9998;background:#0b1626;overflow:auto;direction:rtl;color:#fff;font-family:inherit}'
      + '#compCdOv .hd{position:sticky;top:0;background:#0b1626ee;backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-bottom:1px solid #c9a24a44;z-index:2}'
      + '#compCdOv .hd .t{font-weight:900;font-size:18px;color:#e6c36a}'
      + '#compCdOv .hd button{background:#1d3354;color:#e6c36a;border:1px solid #c9a24a99;font-weight:900;font-size:12px;border-radius:12px;padding:8px 14px;cursor:pointer}'
      + '#compCdOv .body{max-width:620px;margin:0 auto;padding:12px 14px 34px}'
      + '#compCdOv .meta{background:#13233b;border:1px solid #c9a24a55;border-radius:14px;padding:12px 14px;margin-bottom:12px}'
      + '#compCdOv .meta .row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:5px 0;font-size:13px;font-weight:800;color:#cbd5e1}'
      + '#compCdOv .meta .row b{color:#e6c36a}'
      + '#compCdOv .nav{display:block;text-align:center;background:#c9a24a;color:#0b1626;font-weight:900;border-radius:12px;padding:11px;text-decoration:none;margin-top:8px;font-size:13.5px}'
      + '#compCdOv .sec{font-size:12px;font-weight:900;color:#93c5fd;margin:16px 2px 8px}'
      + '#compCdOv .gal{display:grid;grid-template-columns:1fr;gap:10px}'
      + '#compCdOv .gal img{width:100%;height:auto;border-radius:14px;display:block;background:#13233b;cursor:zoom-in}'
      + '#compCdOv .gal img.wide{grid-column:1/-1}'
      + '#compZoom{position:fixed;inset:0;z-index:9999;background:#000e;display:flex;align-items:center;justify-content:center;cursor:zoom-out}'
      + '#compZoom img{max-width:100%;max-height:100%}';
    document.head.appendChild(st);
  }
  function openCard(k) {
    var m = MEDIA[k] || {};
    var pt = null;
    if (!m.area && !pt && !m.imgs && !INFO[k]) return;
    var inf = INFO[k] || {};
    m = { area: m.area || inf.area, dev: inf.dev, kind: inf.kind, plan: m.plan, aerial: m.aerial, imgs: m.imgs, loc: inf.loc || null };
    cardCss();
    var o = document.getElementById('compCdOv');
    if (!o) { o = document.createElement('div'); o.id = 'compCdOv'; document.body.appendChild(o); }
    var _it = ITEMS.filter(function (x) { return x.key === k; })[0] || {};
    var _dn = _it.name || k;
    var _tt = /^كمبوند/.test(_dn) ? _dn : ('كمبوند ' + _dn);
    var html = '<div class="hd"><div class="t">' + _tt + '</div>'
      + '<button type="button" onclick="document.getElementById(\'compCdOv\').remove();document.body.style.overflow=\'\'">إغلاق ✕</button></div>'
      + '<div class="body">'
      + '<div class="meta">'
      + (m.dev ? '<div class="row"><span>المطور</span><b>' + m.dev + '</b></div>' : '')
      + (m.kind ? '<div class="row"><span>النوع</span><b>' + m.kind + '</b></div>' : '')
      + '<div class="row"><span>المساحة</span><b>' + (m.area || 'مستني المساحة من المالك') + '</b></div>'
      + (m.loc ? '<div class="row"><span>الموقع</span><b>' + m.loc + '</b></div>' : '')
      + '</div>';
    if (m.aerial) html += '<div class="sec">صورة جوية بحدود الكمبوند</div><div class="gal"><img class="wide" loading="lazy" src="' + m.aerial + '" alt="صورة جوية — كمبوند ' + k + '"></div>';
    if (m.plan) html += '<div class="sec">مخطط الموقع</div><div class="gal"><img loading="lazy" src="' + m.plan + '" alt="مخطط موقع — كمبوند ' + k + '"></div>';
    if (m.imgs && m.imgs.length) html += '<div class="sec">صور المشروع (' + m.imgs.length + ')</div><div class="gal">'
      + m.imgs.map(function (src, i) { return '<img loading="lazy" src="' + src + '" alt="رندر ' + (i + 1) + ' — كمبوند ' + k + '">'; }).join('') + '</div>';
    html += '</div>';
    o.innerHTML = html;
    o.querySelectorAll('.gal img').forEach(function (im) {
      im.addEventListener('click', function () {
        var z = document.createElement('div'); z.id = 'compZoom';
        z.innerHTML = '<img src="' + im.getAttribute('src') + '">';
        z.addEventListener('click', function () { z.remove(); });
        document.body.appendChild(z);
      });
    });
    document.body.style.overflow = 'hidden';
    o.addEventListener('click', function (e) { if (e.target === o) { o.remove(); document.body.style.overflow = ''; } });
  }

  function openCo(id) {
    css();
    var co = COS.filter(function (c) { return c.id === id; })[0]; if (!co) return;
    var byKey = compute();
    var o = document.getElementById('compCoOv');
    if (!o) { o = document.createElement('div'); o.id = 'compCoOv'; document.body.appendChild(o); }
    o.innerHTML = '<div class="hd"><div class="t">' + co.logo + ' ' + co.name + '</div><button type="button" onclick="document.getElementById(\'compCoOv\').remove();document.body.style.overflow=\'\'">إغلاق ✕</button></div>'
      + '<div class="gr">' + co.items.map(function (it) {
        var n = (byKey[it.key] || []).length;
        var hasM = !!MEDIA[it.key], hasL = !!INFO[it.key];
        var pc = n ? (n + ' وحدة منشورة ◀') : (hasM ? 'صور وموقع ◀' : (hasL ? 'بيانات الكمبوند ◀' : 'لا وحدات منشورة'));
        return '<div class="pj' + (n ? '' : ' zero') + '" data-ck="' + it.key + '"><div class="pn">' + it.name + '</div><div class="pc">' + pc + '</div></div>';
      }).join('') + '</div>';
    o.querySelectorAll('.pj[data-ck]').forEach(function (row) {
      row.addEventListener('click', function () {
        var k = row.getAttribute('data-ck');
        if (MEDIA[k] || INFO[k]) { openCard(k); return; }
        var byK = compute(); if (!(byK[k] || []).length) return;
        o.remove(); document.body.style.overflow = '';
        window.__compFilter = k;
        if (typeof switchTab === 'function') switchTab('compounds');
        if (typeof handleSearchFilter === 'function') handleSearchFilter();
      });
    });
    document.body.style.overflow = 'hidden';
    o.addEventListener('click', function (e) { if (e.target === o) { o.remove(); document.body.style.overflow = ''; } });
  }
  function strip() {
    css();
    var byKey = compute();
    var totalUnits = 0, withUnits = 0;
    ITEMS.forEach(function (it) { var n = (byKey[it.key] || []).length; totalUnits += n; if (n) withUnits++; });
    var s = document.createElement('div'); s.id = 'compCoStrip';
    s.innerHTML = '<div class="cc-sum">' + totalUnits + ' وحدة منشورة في ' + withUnits + ' كمبوند من ' + ITEMS.length + ' — العدّ محسوب من الوحدات المنشورة (مننا ومن طلبات العملاء بعد الموافقة والنشر)</div><div class="cc-row">'
      + COS.map(function (c) {
        var cu = 0, cc = 0;
        c.items.forEach(function (it) { var n = (byKey[it.key] || []).length; cu += n; if (n) cc++; });
        return '<div class="cc-co" onclick="window.__compCo(\'' + c.id + '\')"><div class="ic">' + c.logo + '</div><div class="nm">' + c.name + '</div><div class="ct">' + cu + ' وحدة · ' + cc + ' من ' + c.items.length + ' كمبوند</div></div>';
      }).join('') + '</div>';
    return s;
  }
  function compoundsActive() { var t = document.getElementById('tab-compounds'); return !!(t && t.classList.contains('bg-gold-500')); }
  function sig() { var byKey = compute(); return ITEMS.map(function (it) { return (byKey[it.key] || []).length; }).join(','); }
  function sync() {
    var g = document.getElementById('propertiesGrid'); if (!g) return;
    var have = document.getElementById('compCoStrip');
    if (!compoundsActive()) { if (have) have.remove(); return; }
    var s = sig();
    if (have && have.dataset.sig === s) return; /* من غير إعادة بناء لو العدّادات زي ما هي — يمنع أي لوب */
    if (have) have.remove();
    var el = strip(); el.dataset.sig = s; g.insertBefore(el, g.firstChild);
  }
  window.__compCo = openCo;
  /* فلتر الكمبوند بيتشال أول ما المستخدم يغيّر قسم أو يكتب بحث — عشان ما يفضلش معلّق */
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest && e.target.closest('.tab-btn,[data-section-key]');
    if (!t) return;
    var k = t.getAttribute('data-section-key') || String(t.id || '').replace(/^tab-/, '');
    if (k && k !== 'compounds' && window.__compFilter) window.__compFilter = '';
  }, true);
  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'searchInput' && window.__compFilter) window.__compFilter = '';
  }, true);
  var mo = new MutationObserver(function () { sync(); });
  addEventListener('DOMContentLoaded', function () {
    var g = document.getElementById('propertiesGrid'); if (g) mo.observe(g, { childList: true });
    var t = document.getElementById('tab-compounds'); if (t) mo.observe(t, { attributes: true, attributeFilter: ['class'] });
    sync();
  });
})();
;
/* ==== sohag.js?v=470 ==== */
/* قسم «سوهاج» — قسم مستقل تماماً عن سوهاج الجديدة (المدينة).
   المالك 4 ديسمبر 2026: 5 أنواع، فورم 13 حقل، تصنيف بالمناطق، إضافة مكان جديد،
   وكل إعلان يدخل بانل المراجعة pending لحد موافقته. إخفاء بس، مفيش حذف. */
(function () {
  'use strict';
  var URL_ = 'https://ddjdejmzuucdbsprigbz.supabase.co';
  var KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var TYPES = ['شقق', 'محلات', 'عيادات', 'أراضي', 'صيدليات'];
  var BG = '#0b1626', CARD = '#13233b', GOLD = '#e8c658', LINE = '#c9a24a55';
  var LOGO_GOLD = '#e9a73e'; /* ذهبي اللوجو المسحوب من بيكسلات الشكل — لكلمة «سوهاج» بس */
  var C = 'background:' + CARD + ';border:1px solid ' + LINE + ';border-radius:16px;padding:14px;margin:10px 0';
  var IN = 'width:100%;padding:11px;border-radius:12px;border:1px solid #c9a24a66;background:#0b1626;color:#fff;margin:4px 0 10px;font-size:14px;box-sizing:border-box;font-family:inherit';
  var LB = 'display:block;font-size:12.5px;font-weight:800;color:#cbd5e1;margin-top:8px';
  var B1 = 'display:block;width:100%;padding:13px;border-radius:14px;border:0;background:' + GOLD + ';color:#0b1626;font-weight:900;font-size:15px;cursor:pointer;font-family:inherit';
  var B2 = 'display:block;width:100%;padding:11px;border-radius:12px;border:1px solid #c9a24a66;background:#16273f;color:#e6c36a;font-weight:900;font-size:13.5px;cursor:pointer;font-family:inherit;margin-top:8px';
  var ERRMSG = {
    TYPE: 'اختار نوع العقار', NAME: 'اكتب الاسم', PHONE: 'اكتب رقم تليفون مصري صح (11 رقم ويبدأ بـ 01)',
    SIZE: 'اكتب المساحة', LOCATION: 'اكتب لوكيشن المكان',
    WHATSAPP: 'رقم الواتساب مش صح (11 رقم ويبدأ بـ 01)', AREA: 'اختار المنطقة', PRICE: 'اكتب السعر المطلوب',
    TOTAL: 'اكتب السعر الإجمالي بالتقسيط', DOWN: 'اكتب المقدم', YEARS: 'اكتب على كام سنة',
    QUARTER: 'اكتب قيمة القسط ربع السنوي', AREA_NAME: 'اكتب اسم المكان', AREA_LONG: 'اسم المكان طويل',
    IMG: 'في مشكلة في الصور، جرب تاني', PIN: 'حرّك الدبوس على مكان الإعلان على الخريطة', NET: 'مفيش اتصال بالنت، جرب تاني', VIDEO: 'رابط الفيديو لازم يكون فيسبوك أو تيك توك أو يوتيوب'
  };
  var st = { type: '', area: '', ads: [], areas: [], view: 'home', ad: null, busy: false };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function rpc(fn, args) {
    return fetch(URL_ + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(args || {})
    }).then(function (r) { return r.json().then(function (d) { if (!r.ok) { var m = (d && d.message) || ''; throw new Error(ERRMSG[m] || 'حصل خطأ، جرب تاني'); } return d; }); },
      function () { throw new Error(ERRMSG.NET); });
  }
  /* 585: شبكة أمان في العميل — القسم ما يعرضش غير المعتمد. لو الدالة رجّعت حالة، بنفلتر؛
     ولو ما رجّعتش حالة خالص بنعرض زي الأول (عشان ما نفضّيش القسم بالغلط). */
  function pubOnly(rows) {
    return (rows || []).filter(function (x) { return !x || (x.status || 'approved') === 'approved'; });
  }
  function devId() {
    var d = localStorage.getItem('sohag_dev');
    if (!d || d.length < 12) { d = 's' + Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('sohag_dev', d); }
    return d;
  }
  function root() {
    var m = document.getElementById('sohagModal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'sohagModal';
      m.style.cssText = 'position:fixed;inset:0;z-index:999999;background:' + BG + ';overflow:auto;direction:rtl;color:#fff;font-family:inherit;display:none;-webkit-overflow-scrolling:touch';
      document.body.appendChild(m);
    }
    return m;
  }
  function show(html, title) {
    var m = root();
    m.style.display = 'block'; m.scrollTop = 0;
    m.innerHTML = '<div style="max-width:560px;margin:0 auto;padding:12px 12px 90px">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px">' +
      '<div id="shHead" style="font-weight:900;font-size:19px;color:' + LOGO_GOLD + '">' + esc(title || 'سوهاج') + '</div>' +
      '<button type="button" onclick="sohagClose()" style="padding:8px 12px;border-radius:12px;border:1px solid #c9a24a66;background:#16273f;color:#e6c36a;font-weight:900;cursor:pointer;font-family:inherit">إغلاق ✕</button>' +
      '</div>' + html + '</div>';
  }
  window.sohagClose = function () { var m = root(); m.style.display = 'none'; document.body.style.overflow = ''; };
  /* 892: السعر ما بيتحولش نص خام أبدًا — أرقام عربية-هندية بتتحوّل، ومضاعفات (مليون/ألف) بتتحسب
     وبتتجمع لو الاتنين موجودين، والكسر العشري (1.5 / 1,5) بيتقرأ صح، وأي نص مش رقمي بيبقى «غير متاح». */
  function money(v) {
    if (v == null || v === '') return '—';
    var t = String(v).trim();
    if (!t) return '—';
    var lat = t.replace(/[\u0660-\u0669]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); })
               .replace(/[\u066c\u066b]/g, function (c) { return c === '\u066b' ? '.' : ','; });
    function num(s) {
      s = String(s).replace(/[^0-9.,]/g, '');
      if (!/[0-9]/.test(s)) return NaN;
      if (/^[0-9]{1,3}(,[0-9]{3})+$/.test(s)) return parseFloat(s.replace(/,/g, ''));
      return parseFloat(s.replace(/,/g, '.'));
    }
    var total = 0, found = false, m;
    var reM = /([0-9][0-9.,]*)\s*مليون/g;
    while ((m = reM.exec(lat))) { var x = num(m[1]); if (isFinite(x)) { total += x * 1000000; found = true; } }
    var reK = /([0-9][0-9.,]*)\s*(?:ألف|الف|الاف|آلاف)/g;
    while ((m = reK.exec(lat))) { var y = num(m[1]); if (isFinite(y)) { total += y * 1000; found = true; } }
    if (!found) { var z = num(lat); if (!isFinite(z)) return ''; total = z; }
    if (!(total > 0)) return '';
    return total.toLocaleString('en-US') + ' ج';
  }
  /* 892: بوابة السعر — نفس بوابة #propertiesGrid. الزائر بيشوف نص البوابة، المشترك/الذهبي بيشوف السعر. */
  function pvOn() { try { return !!(window.priceVisible && window.priceVisible()); } catch (e) { return false; } }
  function gateTxt() { try { if (window.__GATE) return String(window.__GATE); } catch (e) {} return 'السعر للعملاء المسجلين — سجّل برقم تليفونك'; }
  function pvMoney(v) {
    var m = money(v);
    if (m === '' || m === '—') return m;
    if (pvOn()) return m;
    return '<span class="pv-gate" style="color:#e6c36a;font-weight:900;font-size:12px">' + esc(gateTxt()) + '</span>';
  }


  /* ٢٥ ديسمبر: اسم المقدّم وتليفونه مش للعامة — العنوان من النوع + المساحة + المنطقة، والتواصل على رقم المكتب */
  var SOHAG_OFFICE_PHONE = '01112303616', SOHAG_OFFICE_WA = '201112303616';
  var SOHAG_TYPE_ONE = { 'محلات': 'محل', 'شقق': 'شقة', 'أراضي': 'أرض', 'عيادات': 'عيادة', 'صيدليات': 'صيدلية', 'منازل': 'منزل' };
  function sohagAdTitle(a) {
    if (!a) return '';
    if (a.title) return String(a.title);
    var t = String(a.type == null ? '' : a.type).trim();
    t = SOHAG_TYPE_ONE[t] || t;
    var z = String(a.area_size == null ? '' : a.area_size).trim();
    var head = (t + (z ? ' ' + z + ' م²' : '')).trim();
    var area = String(a.area_name == null ? '' : a.area_name).trim();
    if (head && area) return head + ' — ' + area;
    return head || area;
  }
  /* ================= الرئيسية — صفوف بالأحياء (Netflix rows) ================= */
  function rowCards(list) {
    return '<div style="display:flex;gap:10px;overflow-x:auto;padding:0 2px 4px;scrollbar-width:none">' + list.map(function (a) {
      var img = (a.images && a.images[0])
        ? '<img src="' + esc(a.images[0]) + '" alt="" loading="lazy" style="width:100%;height:118px;object-fit:cover;display:block;background:#0b1626">'
        : '<div style="height:118px;background:#0f1d31;display:flex;align-items:center;justify-content:center;color:#5b708f;font-size:12px">بدون صور</div>';
      return '<div style="width:208px;flex:none;cursor:pointer" onclick="sohagOpenAd(' + a.id + ')">'
        + '<div style="border-radius:14px;overflow:hidden;border:1px solid ' + LINE + '">' + img + '</div>'
        + '<div style="font-weight:900;font-size:13px;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(sohagAdTitle(a)) + '</div>'
        + '<div style="color:#93a7c2;font-size:11px">' + esc(a.type) + ' · ' + esc(a.area_name) + '</div>'
        + '<div style="color:' + GOLD + ';font-weight:900;font-size:13.5px;margin-top:2px">' + pvMoney(a.asking_price) + (a.pay_mode === 'installment' ? ' <span style="color:#9fd0ff;font-size:10px;font-weight:800">— تقسيط</span>' : '') + '</div>'
        + '</div>';
    }).join('') + '</div>';
  }
  /* قرار الأستاذ ٦ ديسمبر: الرئيسية شبكة كروت بتنزل لتحت (مالية الصفحة) — مش صف أفقي */
  function gridCards(list) {
    return '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:0 2px 4px">' + list.map(function (a) {
      var img = (a.images && a.images[0])
        ? '<img src="' + esc(a.images[0]) + '" alt="" loading="lazy" style="width:100%;height:104px;object-fit:cover;display:block;background:#0b1626">'
        : '<div style="height:104px;background:#0f1d31;display:flex;align-items:center;justify-content:center;color:#5b708f;font-size:12px">بدون صور</div>';
      return '<div style="cursor:pointer;min-width:0" onclick="sohagOpenAd(' + a.id + ')">'
        + '<div style="border-radius:14px;overflow:hidden;border:1px solid ' + LINE + '">' + img + '</div>'
        + '<div style="font-weight:900;font-size:12.5px;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(sohagAdTitle(a)) + '</div>'
        + '<div style="color:#93a7c2;font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(a.type) + ' · ' + esc(a.area_name) + '</div>'
        + '<div style="color:' + GOLD + ';font-weight:900;font-size:13px;margin-top:2px">' + pvMoney(a.asking_price) + (a.pay_mode === 'installment' ? ' <span style="color:#9fd0ff;font-size:10px;font-weight:800">— تقسيط</span>' : '') + '</div>'
        + '</div>';
    }).join('') + '</div>';
  }
  function rowBlock(title, list, areaKey) {
    return '<div style="margin:0 0 16px">'
      + '<div style="display:flex;align-items:center;justify-content:space-between;padding:0 2px 8px">'
      + '<span style="font-weight:900;font-size:15.5px;color:' + GOLD + '">' + esc(title) + '</span>'
      + '<button type="button" onclick="sohagAreaView(\'' + String(areaKey).replace(/'/g, '') + '\')" style="background:none;border:0;color:#93a7c2;font-weight:800;font-size:11.5px;cursor:pointer;font-family:inherit">شوف الكل ←</button>'
      + '</div>' + rowCards(list) + '</div>';
  }
  function home() {
    st.view = 'home';
    var chips = TYPES.map(function (t) {
      var on = st.type === t;
      return '<button type="button" onclick="sohagSetType(\'' + t + '\')" style="padding:9px 14px;border-radius:12px;border:1px solid ' + (on ? GOLD : '#c9a24a55') + ';background:' + (on ? GOLD : '#16273f') + ';color:' + (on ? '#0b1626' : '#e6c36a') + ';font-weight:900;font-size:13px;white-space:nowrap;cursor:pointer;font-family:inherit">' + t + '</button>';
    }).join('');
    var ads = st.ads || [];
    var body = '';
    if (ads.length) {
      body += '<div style="margin:0 0 14px">'
        + '<div style="display:flex;align-items:center;justify-content:space-between;padding:0 2px 8px">'
        + '<span style="font-weight:900;font-size:15.5px;color:' + GOLD + '">أحدث الإعلانات</span>'
        + '<span style="color:#93a7c2;font-weight:800;font-size:11.5px">' + ads.length + ' إعلان</span>'
        + '</div>' + gridCards(ads.slice(0, 60)) + '</div>';
    }
    var by = {};
    ads.forEach(function (a) { var k = a.area_name || ''; if (!k) return; (by[k] = by[k] || []).push(a); });
    /* كل الأماكن بتظهر — المكان الفاضي صفه بيظهر مكتوب عليه مفيش إعلانات */
    var seen = {};
    var order = (st.areas || []).map(function (a) { return a.name; });
    order.forEach(function (k) { seen[k] = 1; });
    Object.keys(by).forEach(function (k) { if (!seen[k]) { seen[k] = 1; order.push(k); } });
    if (st.secOpen) order.forEach(function (k) {
      var list = by[k] || [];
      body += '<div style="margin:0 0 16px">'
        + '<div style="display:flex;align-items:center;justify-content:space-between;padding:0 2px 8px">'
        + '<span style="font-weight:900;font-size:15.5px;color:' + GOLD + '">' + esc(k) + '</span>'
        + (list.length ? '<button type="button" onclick="sohagAreaView(\'' + String(k).replace(/'/g, '') + '\')" style="background:none;border:0;color:#93a7c2;font-weight:800;font-size:11.5px;cursor:pointer;font-family:inherit">شوف الكل ←</button>' : '')
        + '</div>'
        + (list.length ? rowCards(list.slice(0, 10))
          : '<div style="' + C + ';color:#93a7c2;font-size:12.5px;text-align:center;padding:16px">مفيش إعلانات لحد الآن</div>')
        + '</div>';
    });
    if (!ads.length && !order.length) {
      body += '<div style="' + C + ';text-align:center;color:#93a7c2;font-size:13px">مفيش إعلانات معتمدة في القسم ده لحد الآن.</div>';
    }
    show(
      '<div style="display:flex;gap:8px;flex-wrap:wrap;padding:6px 0 6px">' + chips + '</div>' +
      sohagPushCard() +
      '<div style="display:flex;gap:8px;align-items:center;padding:2px 0 12px;flex-wrap:wrap">' +
      '<button type="button" onclick="sohagNewArea()" style="padding:8px 12px;border-radius:11px;border:1px dashed ' + GOLD + ';background:transparent;color:' + GOLD + ';font-weight:900;font-size:12px;cursor:pointer;font-family:inherit">+ إضافة مكان جديد</button>' +
      '<button type="button" onclick="sohagToggleSections()" style="padding:8px 14px;border-radius:11px;border:1px solid ' + GOLD + ';background:' + (st.secOpen ? GOLD : 'transparent') + ';color:' + (st.secOpen ? '#0b1626' : GOLD) + ';font-weight:900;font-size:12px;cursor:pointer;font-family:inherit">' + (st.secOpen ? 'إخفاء الأقسام' : 'الأقسام') + '</button>' +
      '</div>' +
      body +
      '<div style="color:#93a7c2;font-size:11.5px;margin:8px 2px 96px">كل إعلان بيتبعت للمراجعة الأول، ومبيظهرش غير بعد موافقة الإدارة.</div>' +
      '<div style="position:fixed;bottom:0;left:0;right:0;padding:10px 12px 14px;background:linear-gradient(to top,#0b1626 55%,rgba(11,22,38,0));z-index:5">' +
      '<button type="button" onclick="sohagForm()" style="' + B1 + '">+ أضف إعلانك</button></div>',
      'سوهاج');
    shHomeHead();
  }
  /* مدخل الإدارة: ضغط مستمر 5 ثواني على اسم القسم — مفيش زرار ظاهر */
  function shHomeHead() {
    var h = document.getElementById('shHead');
    if (!h) return;
    h.innerHTML = '<span id="shPress" style="position:relative;display:inline-flex;align-items:center;padding:3px 6px;border-radius:12px;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:manipulation">'
      + '<span style="font-weight:900;font-size:19px;color:' + GOLD + '">سوهاج</span>'
      + '<span id="shRing" style="position:absolute;inset:-4px;border-radius:14px;pointer-events:none"></span>'
      + '</span>';
    var el = document.getElementById('shPress'), ring = document.getElementById('shRing');
    var timer = null, raf = null, t0 = 0, fired = false;
    function clearRing() {
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      ring.style.background = 'none'; ring.style.border = '0';
      el.style.transform = '';
    }
    function stop() { if (timer) { clearTimeout(timer); timer = null; } clearRing(); }
    function start() {
      if (timer || fired) return;
      t0 = Date.now();
      (function tick() {
        var p = Math.min(1, (Date.now() - t0) / 5000);
        ring.style.background = 'conic-gradient(' + GOLD + ' ' + (p * 360) + 'deg, rgba(232,198,88,0.18) 0)';
        ring.style.webkitMask = 'radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 3px))';
        ring.style.mask = ring.style.webkitMask;
        el.style.transform = 'scale(' + (1 + 0.025 * p) + ')';
        if (p < 1) raf = requestAnimationFrame(tick);
      })();
      timer = setTimeout(function () { timer = null; clearRing(); fired = true; sohagAdmin(); }, 5000);
    }
    el.addEventListener('pointerdown', start);
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
      el.addEventListener(ev, function () { if (!fired) stop(); });
    });
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  window.sohagHome = function () { loadAds(); };
  window.sohagToggleSections = function () { st.secOpen = !st.secOpen; home(); };
  window.sohagAreaView = function (area) {
    shPush('inner');
    st.area = area || '';
    show('<div style="' + C + ';text-align:center;color:#93a7c2">جاري التحميل…</div>', area || 'سوهاج');
    rpc('sohag_ads_list', { p_type: st.type, p_area: st.area }).then(function (r) {
      var list = pubOnly(r);
      show('<button type="button" onclick="sohagHome()" style="' + B2 + ';margin:0 0 10px">← رجوع للرئيسية</button>' +
        (list.length ? list.map(adCard).join('') : '<div style="' + C + ';text-align:center;color:#93a7c2">مفيش إعلانات في المكان ده.</div>'),
        area || 'كل الأماكن');
    }).catch(function (e) { show('<div style="' + C + '">' + esc(e.message) + '</div>', 'سوهاج'); });
  };

  function adCard(a) {
    var img = (a.images && a.images[0]) ? '<img src="' + esc(a.images[0]) + '" alt="" loading="lazy" style="width:100%;height:150px;object-fit:cover;border-radius:12px;display:block;background:#0b1626">' : '<div style="height:110px;border-radius:12px;background:#0f1d31;display:flex;align-items:center;justify-content:center;color:#5b708f;font-size:12px">بدون صور</div>';
    return '<div style="' + C + ';cursor:pointer" onclick="sohagOpenAd(' + a.id + ')">' + img +
      '<div style="display:flex;align-items:center;gap:6px;margin-top:8px"><span style="background:#1f3a5c;color:#9fd0ff;border-radius:8px;padding:2px 8px;font-size:11px;font-weight:900">' + esc(a.type) + '</span>' +
      '<span style="color:#93a7c2;font-size:11.5px">' + esc(a.area_name) + '</span></div>' +
      '<div style="font-weight:900;font-size:15px;margin-top:5px">' + esc(sohagAdTitle(a)) + '</div>' +
      '<div style="color:' + GOLD + ';font-weight:900;font-size:14px;margin-top:3px">' + pvMoney(a.asking_price) + (a.pay_mode === 'installment' ? ' <span style="color:#9fd0ff;font-size:11px;font-weight:800">— تقسيط</span>' : '') + '</div>' +
      (a.area_size ? '<div style="color:#93a7c2;font-size:12px;margin-top:2px">' + esc(a.area_size) + ' ' + esc(a.area_unit || 'متر مربع') + '</div>' : '') +
      '</div>';
  }
  window.sohagSetType = function (t) { st.type = (st.type === t ? '' : t); loadAds(); };
  window.sohagSetArea = function (a) { st.area = a; loadAds(); };

  function loadAds() {
    return rpc('sohag_ads_list', { p_type: st.type, p_area: '' }).then(function (r) { st.ads = pubOnly(r); home(); }).catch(function (e) { show('<div style="' + C + '">' + esc(e.message) + '</div>', 'سوهاج'); });
  }
  function loadAreas() {
    return rpc('sohag_areas_list', { p_dev: devId() }).then(function (r) { st.areas = r || []; });
  }
  /* زرار الرجوع: كل طبقة بتتفتح بتعمل pushState، و__shBack بيرجع خطوة خطوة */
  function shPush(tag) { try { history.pushState({ nav: 'sohag', sh: tag || '' }, ''); } catch (_) {} }
  function shOpen_() { var m = document.getElementById('sohagModal'); return !!(m && m.style.display !== 'none'); }
  window.__shBack = function () {
    if (!shOpen_()) return false;
    if (st.view !== 'home') { loadAds(); return true; }
    window.sohagClose(); return true;
  };
  window.sohagOpen = function () {
    document.body.style.overflow = 'hidden';
    if (!shOpen_()) shPush('open');
    show('<div style="' + C + ';text-align:center;color:#93a7c2">جاري التحميل…</div>', 'سوهاج');
    loadAreas().then(loadAds).catch(function (e) { show('<div style="' + C + '">' + esc(e.message) + '</div>', 'سوهاج'); });
  };

  /* ================= إضافة مكان جديد ================= */
  window.sohagNewArea = function () {
    shPush('inner');
    var v = prompt('اسم المكان الجديد:');
    if (v == null) return;
    var nm = String(v).trim();
    if (nm.length < 2) { alert(ERRMSG.AREA_NAME); return; }
    rpc('sohag_area_add', { p_name: nm, p_dev: devId() }).then(function (r) {
      st.area = r.name;
      return loadAreas();
    }).then(loadAds).catch(function (e) { alert(e.message); });
  };

  /* ================= الفورم ================= */
  window.sohagForm = function () {
    shPush('inner');
    st.view = 'form';
    var areaOpts = st.areas.map(function (a) { return '<option value="' + esc(a.name) + '"' + (st.area === a.name ? ' selected' : '') + '>' + esc(a.name) + '</option>'; }).join('');
    var typeOpts = TYPES.map(function (t) { return '<option value="' + t + '"' + (st.type === t ? ' selected' : '') + '>' + t + '</option>'; }).join('');
    show(
      '<div style="' + C + '">' +
      '<label style="' + LB + '">نوع العقار *</label><select id="sh_type" style="' + IN + '">' + typeOpts + '</select>' +
      '<label style="' + LB + '">المنطقة *</label><select id="sh_area" style="' + IN + '">' + areaOpts + '</select>' +
      '<label style="' + LB + '">١) الاسم *</label><input id="sh_name" style="' + IN + '" placeholder="اسم صاحب الإعلان">' +
      '<label style="' + LB + '">٢) رقم التليفون *</label><input id="sh_phone" type="tel" inputmode="numeric" style="' + IN + '" placeholder="01xxxxxxxxx">' +
      '<label style="' + LB + '">٣) الواتساب</label>' +
      '<label style="display:flex;align-items:center;gap:8px;background:#0b1626;border:1px solid #c9a24a66;border-radius:12px;padding:10px;margin:2px 0 6px;font-size:13px;font-weight:800"><input type="checkbox" id="sh_wasame" checked onchange="sohagWa()"> نفس رقم التليفون</label>' +
      '<input id="sh_wa" type="tel" inputmode="numeric" style="' + IN + ';display:none" placeholder="01xxxxxxxxx">' +
      '<label style="' + LB + '">٤) القطعة أو الوحدة</label><input id="sh_unit" style="' + IN + '" placeholder="رقم القطعة أو الوحدة">' +
      '<label style="' + LB + '">٥) المساحة *</label>' +
      '<div style="display:flex;gap:8px">' +
      '<input id="sh_size" style="' + IN + ';flex:2" inputmode="decimal" placeholder="مثال: 120">' +
      '<select id="sh_unit2" style="' + IN + ';flex:1"><option value="متر مربع">متر مربع</option><option value="قيراط">قيراط</option><option value="فدان">فدان</option></select>' +
      '</div>' +
      '<label style="' + LB + '">٦) طريقة الدفع *</label>' +
      '<div style="display:flex;gap:8px;margin:4px 0 10px">' +
      '<label style="flex:1;display:flex;align-items:center;gap:6px;background:#0b1626;border:1px solid #c9a24a66;border-radius:12px;padding:10px;font-size:13.5px;font-weight:800"><input type="radio" name="sh_pay" value="cash" checked onchange="sohagPay()"> كاش</label>' +
      '<label style="flex:1;display:flex;align-items:center;gap:6px;background:#0b1626;border:1px solid #c9a24a66;border-radius:12px;padding:10px;font-size:13.5px;font-weight:800"><input type="radio" name="sh_pay" value="installment" onchange="sohagPay()"> تقسيط</label>' +
      '</div>' +
      '<div id="sh_inst" style="display:none;background:#0f1d31;border:1px dashed #c9a24a55;border-radius:12px;padding:10px;margin-bottom:8px">' +
      '<label style="' + LB + '">المقدم *</label><input id="sh_down" style="' + IN + '" placeholder="مثال: 200000">' +
      '<label style="' + LB + '">على كام سنة *</label><input id="sh_years" style="' + IN + '" placeholder="مثال: 5">' +
      '<label style="' + LB + '">قيمة القسط ربع السنوي *</label><input id="sh_q" style="' + IN + '" placeholder="مثال: 50000">' +
      '<label style="' + LB + '">السعر الإجمالي بالتقسيط *</label><input id="sh_total" style="' + IN + '" placeholder="إجمالي المبلغ بالتقسيط">' +
      '</div>' +
      '<label style="' + LB + '">٧) السعر المطلوب *</label><input id="sh_price" style="' + IN + '" placeholder="الرقم اللي البايع عايزه كاش">' +
      '<label style="' + LB + '">٨) لوكيشن المكان *</label><input id="sh_loc" style="' + IN + '" placeholder="علامة مميزة أو وصف المكان">' +
      '<label style="' + LB + '">دبوس المكان على الخريطة *</label>' +
      '<div id="sh_map" style="height:240px;border-radius:14px;border:1px solid #c9a24a66;margin:4px 0 6px;background:#0f1d31"></div>' +
      '<div id="sh_pinhint" style="color:#93a7c2;font-size:12px;margin:0 0 10px">اضغط على الخريطة أو اسحب الدبوس على مكان الإعلان بالظبط</div>' +
      '<label style="' + LB + '">٩) التفاصيل كاملة</label><textarea id="sh_det" rows="3" style="' + IN + ';resize:vertical" placeholder="تفاصيل العقار"></textarea>' +
      '<label style="' + LB + '">١٠) العنوان</label><input id="sh_addr" style="' + IN + '" placeholder="العنوان بالتفصيل">' +
      '<label style="' + LB + '">١١) السعر قابل للتفاوض؟ *</label>' +
      '<div style="display:flex;gap:8px;margin:4px 0 10px">' +
      '<label style="flex:1;display:flex;align-items:center;gap:6px;background:#0b1626;border:1px solid #c9a24a66;border-radius:12px;padding:10px;font-size:13px;font-weight:800"><input type="radio" name="sh_neg" value="1" checked> قابل للتفاوض</label>' +
      '<label style="flex:1;display:flex;align-items:center;gap:6px;background:#0b1626;border:1px solid #c9a24a66;border-radius:12px;padding:10px;font-size:13px;font-weight:800"><input type="radio" name="sh_neg" value="0"> غير قابل</label>' +
      '</div>' +
      '<label style="' + LB + '">١٢) صور (٦ صور كتير)</label>' +
      '<input id="sh_imgs" type="file" accept="image/*" multiple onchange="sohagPickImgs(this)" style="display:none">' +
      '<button type="button" id="sh_pickBtn" onclick="document.getElementById(\'sh_imgs\').click()" style="' + B2 + ';margin:4px 0 6px">اختار صور (لحد 6)</button>' +
      '<div id="sh_thumbs" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px"></div>' +
      '<label style="' + LB + '">١٣) رابط فيديو (فيسبوك / تيك توك / يوتيوب)</label><input id="sh_vid" style="' + IN + '" placeholder="https://...">' +
      '<div id="sh_err" style="color:#fca5a5;font-size:13px;font-weight:800;margin:6px 0"></div>' +
      '<button type="button" onclick="sohagSubmit()" style="' + B1 + ';margin-top:6px">إرسال للمراجعة</button>' +
      '<button type="button" onclick="sohagBack()" style="' + B2 + '">رجوع</button>' +
      '</div>', 'إضافة إعلان — سوهاج');
    shInitMap();
  };
  /* خريطة اللوكيشن: Leaflet + OpenStreetMap (مجاني، مفيش مفتاح) */
  var SOHAG = [26.5591, 31.6957];
  function loadLeaflet() {
    return new Promise(function (res, rej) {
      if (window.L && window.L.map) { res(); return; }
      if (!document.getElementById('leaflet_css')) {
        var l = document.createElement('link'); l.id = 'leaflet_css'; l.rel = 'stylesheet';
        l.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(l);
      }
      var sc = document.getElementById('leaflet_js');
      if (sc) { sc.addEventListener('load', function () { res(); }); sc.addEventListener('error', function () { rej(new Error('MAP')); }); return; }
      sc = document.createElement('script'); sc.id = 'leaflet_js'; sc.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      sc.onload = function () { res(); }; sc.onerror = function () { rej(new Error('MAP')); };
      document.head.appendChild(sc);
    });
  }
  function shInitMap() {
    st.pin = null;
    var box = document.getElementById('sh_map');
    if (!box) return;
    box.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#93a7c2;font-size:12.5px">جاري تحميل الخريطة…</div>';
    loadLeaflet().then(function () {
      var el = document.getElementById('sh_map');
      if (!el || !window.L) return;
      el.innerHTML = '';
      if (st.map) { try { st.map.remove(); } catch (_) {} st.map = null; }
      var map = L.map(el, { center: SOHAG, zoom: 13, zoomControl: true });
      st.map = map;
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19, attribution: '&copy; OpenStreetMap'
      }).addTo(map);
      var mk = L.marker(SOHAG, { draggable: true }).addTo(map);
      function set(lat, lng, moved) {
        st.pin = { lat: +lat.toFixed(6), lng: +lng.toFixed(6), moved: !!moved };
        var h = document.getElementById('sh_pinhint');
        if (h) h.innerHTML = moved ? 'الدبوس اتحدد ✔' : 'اضغط على الخريطة أو اسحب الدبوس على مكان الإعلان بالظبط';
        if (h) h.style.color = moved ? '#86efac' : '#93a7c2';
      }
      mk.on('dragend', function () { var ll = mk.getLatLng(); set(ll.lat, ll.lng, true); });
      map.on('click', function (e) { mk.setLatLng(e.latlng); set(e.latlng.lat, e.latlng.lng, true); });
      set(SOHAG[0], SOHAG[1], false);
      setTimeout(function () { try { map.invalidateSize(); } catch (_) {} }, 250);
    }).catch(function () {
      var el = document.getElementById('sh_map');
      if (el) el.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#fca5a5;font-size:12.5px;text-align:center;padding:10px">الخريطة مش بتحمّل، اتأكد من النت وجرب تاني</div>';
    });
  }
  window.sohagBack = function () { home(); };
  window.sohagWa = function () {
    var c = document.getElementById('sh_wasame'), i = document.getElementById('sh_wa');
    if (i) i.style.display = (c && c.checked) ? 'none' : 'block';
  };
  window.sohagPay = function () {
    var v = (document.querySelector('input[name=sh_pay]:checked') || {}).value;
    var box = document.getElementById('sh_inst');
    if (box) box.style.display = (v === 'installment') ? 'block' : 'none';
  };
  var picked = [];
  window.sohagPickImgs = function (inp) {
    var files = Array.prototype.slice.call(inp.files || []);
    if (!files.length) return;
    if (files.length + picked.length > 6) { alert('٦ صور كتير'); files = files.slice(0, 6 - picked.length); }
    var box = document.getElementById('sh_thumbs');
    files.forEach(function (f) {
      var rd = new FileReader();
      rd.onload = function () {
        var im = new Image();
        im.onload = function () {
          var mx = 1000, w = im.width, h = im.height;
          if (w > mx || h > mx) { var s = Math.min(mx / w, mx / h); w = Math.round(w * s); h = Math.round(h * s); }
          var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
          cv.getContext('2d').drawImage(im, 0, 0, w, h);
          var data = cv.toDataURL('image/jpeg', 0.7);
          picked.push(data);
          if (box) box.innerHTML = picked.map(function (u, i) { return '<img src="' + u + '" style="width:100%;height:70px;object-fit:cover;border-radius:8px" alt="صورة ' + (i + 1) + '">'; }).join('');
          var pb = document.getElementById('sh_pickBtn');
          if (pb) pb.textContent = picked.length === 1 ? 'صورة واحدة مختارة — تغيير' : (picked.length + ' صور مختارة — تغيير');
        };
        im.src = rd.result;
      };
      rd.readAsDataURL(f);
    });
    inp.value = '';
  };
  function uploadImg(dataUrl) {
    var bin = atob(dataUrl.split(',')[1]);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    var name = 'a/' + Date.now() + '-' + Math.random().toString(36).slice(2) + '.jpg';
    var H = { apikey: KEY, Authorization: 'Bearer ' + KEY };
    return fetch(URL_ + '/storage/v1/object/upload/sign/sohag/' + name, {
      method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: '{}'
    }).then(function (r) { if (!r.ok) throw new Error(ERRMSG.IMG); return r.json(); })
    .then(function (j) {
      return fetch(URL_ + '/storage/v1' + j.url, { method: 'PUT', headers: { apikey: KEY, 'Content-Type': 'image/jpeg' }, body: arr });
    }).then(function (r) { if (!r.ok) throw new Error(ERRMSG.IMG); return URL_ + '/storage/v1/object/public/sohag/' + name; });
  }
  function val(id) { var e = document.getElementById(id); return e ? String(e.value || '').trim() : ''; }
  function err(t) { var e = document.getElementById('sh_err'); if (e) e.textContent = t; }
  window.sohagSubmit = function () {
    if (st.busy) return;
    var p = {
      type: val('sh_type'), area_name: val('sh_area'), name: val('sh_name'),
      phone: val('sh_phone'), whatsapp: ((document.getElementById('sh_wasame') || {}).checked ? val('sh_phone') : val('sh_wa')),
      unit_no: val('sh_unit'), area_size: val('sh_size'), area_unit: val('sh_unit2'),
      pay_mode: ((document.querySelector('input[name=sh_pay]:checked') || {}).value) || 'cash',
      down_payment: val('sh_down'), years: val('sh_years'), quarterly_installment: val('sh_q'),
      total_price: val('sh_total'), asking_price: val('sh_price'), location: val('sh_loc'),
      details: val('sh_det'), address: val('sh_addr'),
      negotiable: ((document.querySelector('input[name=sh_neg]:checked') || {}).value) === '1',
      video_url: val('sh_vid'), images: [],
      lat: (st.pin ? st.pin.lat : null), lng: (st.pin ? st.pin.lng : null)
    };
    if (!p.type) return err(ERRMSG.TYPE);
    if (!p.area_name) return err(ERRMSG.AREA);
    if (!p.name) return err(ERRMSG.NAME);
    if (!/^01[0-9]{9}$/.test(p.phone.replace(/\D/g, ''))) return err(ERRMSG.PHONE);
    if (p.whatsapp && !/^01[0-9]{9}$/.test(p.whatsapp.replace(/\D/g, ''))) return err(ERRMSG.WHATSAPP);
    if (!p.area_size) return err(ERRMSG.SIZE);
    if (!p.location) return err(ERRMSG.LOCATION);
    if (!st.pin || !st.pin.moved || typeof st.pin.lat !== 'number' || typeof st.pin.lng !== 'number') return err(ERRMSG.PIN);
    if (!p.asking_price) return err(ERRMSG.PRICE);
    if (p.pay_mode === 'installment') {
      if (!p.total_price) return err(ERRMSG.TOTAL);
      if (!p.down_payment) return err(ERRMSG.DOWN);
      if (!p.years) return err(ERRMSG.YEARS);
      if (!p.quarterly_installment) return err(ERRMSG.QUARTER);
    }
    if (p.video_url && !/(facebook\.com|fb\.watch|tiktok\.com|youtube\.com|youtu\.be)/i.test(p.video_url)) return err(ERRMSG.VIDEO);
    st.busy = true;
    err('');
    var btn = document.querySelector('#sohagModal button[onclick="sohagSubmit()"]');
    if (btn) { btn.textContent = 'جاري الإرسال…'; btn.disabled = true; }
    Promise.all(picked.map(uploadImg)).then(function (urls) {
      p.images = urls;
      return rpc('sohag_ad_create', { p: p, p_dev: devId() });
    }).then(function (r) {
      st.busy = false; picked = [];
      show('<div style="' + C + ';text-align:center">' +
        '<div style="font-size:40px">✅</div>' +
        '<div style="font-weight:900;font-size:16px;margin:8px 0">إعلانك اتبعت للمراجعة</div>' +
        '<div style="color:#93a7c2;font-size:13px;line-height:1.7">مش هيظهر في القسم غير بعد موافقة الإدارة.<br>رقم الإعلان: ' + (r && r.id ? r.id : '') + '</div>' +
        '<button type="button" onclick="sohagOpen()" style="' + B1 + ';margin-top:12px">رجوع للقسم</button></div>', 'تم الإرسال');
    }).catch(function (e) {
      st.busy = false;
      if (btn) { btn.textContent = 'إرسال للمراجعة'; btn.disabled = false; }
      err(e.message || 'حصل خطأ');
    });
  };

  /* ================= كارت الإعلان ================= */
  window.sohagOpenAd = function (id) {
    shPush('inner');
    var a = (st.ads || []).filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    var imgs = (a.images || []).map(function (u, i) { return '<img src="' + esc(u) + '" alt="صورة ' + (i + 1) + '" style="width:100%;height:150px;object-fit:cover;border-radius:12px">'; }).join('');
    var wa = SOHAG_OFFICE_WA;
    var rows = [
      ['النوع', a.type], ['المنطقة', a.area_name], ['القطعة/الوحدة', a.unit_no], ['المساحة', a.area_size ? a.area_size + ' ' + (a.area_unit || 'متر مربع') : ''],
      ['طريقة الدفع', a.pay_mode === 'installment' ? 'تقسيط' : 'كاش'],
      ['المقدم', a.down_payment ? pvMoney(a.down_payment) : ''], ['عدد السنين', a.years], ['القسط ربع السنوي', a.quarterly_installment ? pvMoney(a.quarterly_installment) : ''],
      ['السعر الإجمالي بالتقسيط', a.total_price ? pvMoney(a.total_price) : ''], ['السعر المطلوب', a.asking_price ? pvMoney(a.asking_price) : ''],
      ['قابل للتفاوض', a.negotiable ? 'قابل للتفاوض' : 'غير قابل للتفاوض'],
      ['لوكيشن المكان', a.location], ['العنوان', a.address], ['التفاصيل', a.details]
    ].filter(function (r) { return r[1]; }).map(function (r) {
      return '<div style="display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid #ffffff12"><span style="color:#93a7c2;font-size:12.5px">' + esc(r[0]) + '</span><span style="font-weight:800;font-size:13px;text-align:left">' + esc(r[1]) + '</span></div>';
    }).join('');
    show(
      '<div style="' + C + '"><div style="font-weight:900;font-size:17px">' + esc(sohagAdTitle(a)) + '</div>' +
      '<div style="color:' + GOLD + ';font-weight:900;margin-top:4px">' + pvMoney(a.asking_price) + '</div></div>' +
      (imgs ? '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + imgs + '</div>' : '') +
      '<div style="' + C + '">' + rows + '</div>' +
      '<a href="tel:' + SOHAG_OFFICE_PHONE + '" style="' + B1 + ';text-decoration:none;text-align:center">اتصل بالمكتب: ' + SOHAG_OFFICE_PHONE + '</a>' +
      (wa ? '<a href="https://wa.me/20' + esc(wa) + '" target="_blank" rel="noopener" style="' + B2 + ';text-decoration:none;text-align:center">واتساب المكتب</a>' : '') +
      (a.video_url ? '<a href="' + esc(a.video_url) + '" target="_blank" rel="noopener" style="' + B2 + ';text-decoration:none;text-align:center">فيديو العقار</a>' : '') +
      '<button type="button" onclick="sohagBack()" style="' + B2 + '">رجوع</button>', a.type + ' — ' + a.area_name);
  };

  /* ================= بانل المراجعة ================= */
  /* لوحة إدارة سوهاج — مستقلة، بنفس كلمة سر الإدارة (نفس إيميل الإدارة ونفس جلسة التطبيق) */
  var ADM_EMAIL = 'admin@sohag-new.app';
  var ADM_KEY = 'abuelhamd_cloud_auth';
  function admSession() { try { return JSON.parse(sessionStorage.getItem(ADM_KEY) || 'null'); } catch (e) { return null; } }
  function admSave(a) { try { sessionStorage.setItem(ADM_KEY, JSON.stringify(a)); } catch (e) {} }
  function admLogin(pw) {
    return fetch(URL_ + '/auth/v1/token?grant_type=password', {
      method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: ADM_EMAIL, password: pw })
    }).then(function (r) { if (!r.ok) throw new Error('كلمة السر غلط'); return r.json(); })
      .then(function (d) { var a = { access_token: d.access_token, refresh_token: d.refresh_token, expires_at: Date.now() + (d.expires_in || 3600) * 1000 }; admSave(a); return a.access_token; });
  }
  /* v404: _admin_ok في السيرفر بيقرا إيميل الأدمن من الـJWT بتاع الطلب، والبانل كان بيبعت
     المفتاح العام في الهيدر، فكل طلبات البانل (قايمة/موافقة/رفض/مناطق) كانت بترجع unauthorized.
     الحل: طلبات البانل تبعت جلسة الأدمن نفسها. باقي طلبات الموقع تفضل بالمفتاح العام. */
  function rpcAdm(fn, args) {
    var a = admSession();
    var tok = (a && a.access_token) ? a.access_token : KEY;
    return fetch(URL_ + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' },
      body: JSON.stringify(args || {})
    }).then(function (r) { return r.json().then(function (d) { if (!r.ok) { var m = (d && d.message) || ''; throw new Error(ERRMSG[m] || 'حصل خطأ، جرب تاني'); } return d; }); },
      function () { throw new Error(ERRMSG.NET); });
  }
  window.sohagAdmin = function () {
    shPush('inner');
    var a = admSession();
    if (!a) { admAskPass(); return; }
    show('<div style="' + C + ';text-align:center;color:#93a7c2">جاري التحميل…</div>', 'إدارة سوهاج');
    Promise.resolve(window.cloudGetToken ? window.cloudGetToken() : null).then(function (t) {
      /* v401: admLogin بيحفظ الجلسة في admSession()، والبانل كان بيقرا جلسة السحابة بس،
         فلو كلمة السر صح والجهاز مش داخل السحابة كان البانل يعيد الطلب في لوب. */
      if (!t && a && a.access_token) t = a.access_token;
      if (!t) { admAskPass(); return; }
      return rpcAdm('sohag_admin_list', { p_token: t }).then(function (rows) { drawAdmin(rows || [], t); });
    }).catch(function (e) { admAskPass(); });
  };
  function admAskPass(msg) {
    show('<div style="' + C + '">' +
      '<div style="font-weight:900;font-size:15px;margin-bottom:6px">دخول إدارة سوهاج</div>' +
      '<div style="color:#93a7c2;font-size:12px;margin-bottom:10px">بنفس كلمة سر الإدارة بتاعتك.</div>' +
      '<input id="shAdmPass" type="password" inputmode="text" autocomplete="current-password" placeholder="كلمة السر" style="' + IN + '">' +
      (msg ? '<div style="color:#fca5a5;font-size:12.5px;font-weight:800;margin-bottom:8px">' + esc(msg) + '</div>' : '') +
      '<button type="button" onclick="sohagAdminLogin()" style="' + B1 + '">دخول</button></div>', 'إدارة سوهاج');
    var i = document.getElementById('shAdmPass'); if (i) setTimeout(function () { i.focus(); }, 150);
  }
  window.sohagAdminLogin = function () {
    var i = document.getElementById('shAdmPass'); var pw = i ? i.value : '';
    if (!pw) { admAskPass('اكتب كلمة السر'); return; }
    admLogin(pw).then(function () { window.sohagAdmin(); }).catch(function (e) { admAskPass(e.message); });
  };
  window.sohagAdminAreas = function () {
    var t = window.__sohagAdminTok;
    rpcAdm('sohag_admin_areas', { p_token: t }).then(function (rows) { drawAdminAreas(rows || [], t); }).catch(function (e) { alert(e.message); });
  };
  function drawAdminAreas(rows, t) {
    /* v399: نفس القاعدة على لوحة إعلانات المناطق */
    rows = (rows || []).filter(function (x) { return (x.status || 'pending') === 'pending'; });
    window.__sohagAdminTok = t;
    var html = '<button type="button" onclick="sohagAdmin()" style="' + B2 + ';margin:0 0 10px">← إعلانات سوهاج</button>' +
      (rows.length ? rows.map(function (a) {
        var col = a.status === 'approved' ? '#16a34a' : a.status === 'rejected' ? '#dc2626' : a.status === 'hidden' ? '#64748b' : '#d97706';
        var lbl = { approved: 'معتمد', rejected: 'مرفوض', hidden: 'مخفي', pending: 'منتظر المراجعة' }[a.status] || a.status;
        return '<div style="' + C + '"><div style="font-weight:900;font-size:14px">' + esc(a.name) +
          ' <span style="background:' + col + ';color:#fff;border-radius:8px;padding:1px 7px;font-size:10.5px">' + lbl + '</span></div>' +
          '<div style="display:flex;gap:6px;margin-top:8px">' +
          '<button type="button" onclick="sohagAdminAreaSet(' + a.id + ',\'approved\')" style="' + B2 + ';width:auto;flex:1;margin:0;padding:9px">موافقة</button>' +
          '<button type="button" onclick="sohagAdminAreaSet(' + a.id + ',\'rejected\')" style="' + B2 + ';width:auto;flex:1;margin:0;padding:9px">رفض</button>' +
          '</div></div>';
      }).join('') : '<div style="' + C + ';text-align:center;color:#93a7c2">مفيش مناطق.</div>');
    show(html, 'مناطق سوهاج');
  }
  window.sohagAdminAreaSet = function (id, status) {
    var t = window.__sohagAdminTok;
    rpcAdm('sohag_admin_area_set', { p_token: t, p_id: id, p_status: status }).then(function () { window.sohagAdminAreas(); }).catch(function (e) { alert(e.message); });
  };
  function drawAdmin(rows, t) {
    /* v400 (طلب المالك ٧ ديسمبر ١:٣١م): جرس للمالك — إعلانات جديدة اتضافت من آخر مرة فتح، ومن أنهي قسم.
       للمالك/الأدمن بس (اللوحة أصلًا ورا كلمة سر)، ومفيش أي push لأن المفتاح الخاص مش موجود. */
    var _bell = '';
    try {
      var _appr = (rows || []).filter(function (x) { return x.status === 'approved'; });
      var _seen = [];
      try { _seen = JSON.parse(localStorage.getItem('sohag_seen_ads') || '[]') || []; } catch (e2) { _seen = []; }
      var _new = _appr.filter(function (x) { return _seen.indexOf(String(x.id)) < 0; });
      if (_seen.length && _new.length) {
        var _secs = [];
        _new.forEach(function (x) { var q = x.area_name || x.type || 'قسم'; if (_secs.indexOf(q) < 0) _secs.push(q); });
        _bell = '<div style="background:#0b2a1b;border:1px solid #16a34a;border-radius:12px;padding:10px;margin:0 0 10px;color:#86efac;font-weight:900;font-size:13px;line-height:1.7"><i class="fa-solid fa-bell" aria-hidden="true"></i> ' + _new.length + ' إعلان جديد اتضاف' + (_secs.length ? ' — في: ' + _secs.slice(0, 4).map(esc).join('، ') : '') + '</div>';
      }
      try { localStorage.setItem('sohag_seen_ads', JSON.stringify(_appr.map(function (x) { return String(x.id); }))); } catch (e3) { }
    } catch (e4) { }
    /* v399 (طلب المالك ٦ ديسمبر ٨:٢١م): اللوحة تعرض المنتظر بس — المعتمد والمرفوض يخرجوا منها على طول */
    rows = (rows || []).filter(function (x) { return (x.status || 'pending') === 'pending'; });
    window.__sohagAdminRows = rows; window.__sohagAdminTok = t;
    if (!rows.length) { show(_bell + '<div style="' + C + ';text-align:center;color:#93a7c2">مفيش إعلانات.</div>', 'مراجعة إعلانات سوهاج'); return; }
    var html = _bell + rows.map(function (a) {
      var col = a.status === 'approved' ? '#16a34a' : a.status === 'rejected' ? '#dc2626' : a.status === 'hidden' ? '#64748b' : '#d97706';
      var lbl = { approved: 'معتمد', rejected: 'مرفوض', hidden: 'مخفي', pending: 'منتظر المراجعة' }[a.status] || a.status;
      var img = (a.images && a.images[0]) ? '<img src="' + esc(a.images[0]) + '" style="width:64px;height:64px;object-fit:cover;border-radius:10px;flex:none">' : '<div style="width:64px;height:64px;border-radius:10px;background:#0f1d31;flex:none"></div>';
      return '<div style="' + C + '"><div style="display:flex;gap:10px">' + img +
        '<div style="flex:1"><div style="font-weight:900;font-size:14px">' + esc(a.name) + ' <span style="background:' + col + ';color:#fff;border-radius:8px;padding:1px 7px;font-size:10.5px">' + lbl + '</span></div>' +
        '<div style="color:#93a7c2;font-size:12px;margin-top:3px">' + esc(a.type) + ' — ' + esc(a.area_name) + ' — ' + money(a.asking_price) + '</div>' +
        '<div style="color:#93a7c2;font-size:11.5px;margin-top:2px">' + esc(a.phone) + '</div></div></div>' +
        '<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">' +
        '<button type="button" onclick="sohagAdminSet(' + a.id + ',\'approved\')" style="' + B2 + ';width:auto;flex:1;margin:0;padding:9px">موافقة</button>' +
        '<button type="button" onclick="sohagAdminSet(' + a.id + ',\'rejected\')" style="' + B2 + ';width:auto;flex:1;margin:0;padding:9px">رفض</button>' +
        '<button type="button" onclick="sohagAdminSet(' + a.id + ',\'hidden\')" style="' + B2 + ';width:auto;flex:1;margin:0;padding:9px">إخفاء</button>' +
        '</div></div>';
    }).join('');
    show('<button type="button" onclick="sohagAdminAreas()" style="' + B2 + ';margin:0 0 10px">الموافقة على المناطق ←</button>' + html, 'إعلانات سوهاج');
  }
  window.sohagAdminSet = function (id, status) {
    var t = window.__sohagAdminTok;
    rpcAdm('sohag_admin_set', { p_token: t, p_id: id, p_status: status }).then(function () { window.sohagAdmin(); })
      .catch(function (e) { alert(e.message); });
  };
  /* ================= إشعارات Web Push (VAPID) ================= */
  /* المفتاح العام بس اللي في الكود. المفتاح الخاص برة الريبو. */
  var VAPID_PUB = 'BEl01ufJ98Ed7sDOTh9H_rXA7bVZhIoPnEEEVccKuNmh0OaRi3inUGhcxrWZYOfg2HsoN7Z5mr5kvLzi2yDrIFE';
  function pushState_() { try { return localStorage.getItem('sohag_push') || ''; } catch (_) { return ''; } }
  function pushSet_(v) { try { localStorage.setItem('sohag_push', v); } catch (_) {} }
  function b64u(s) {
    var p = '='.repeat((4 - s.length % 4) % 4);
    var b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/'));
    var a = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    return a;
  }
  function pushSupported() { return ('serviceWorker' in navigator) && ('PushManager' in window) && ('Notification' in window); }
  /* ٦٠٩: متصفحات فيسبوك/انستجرام/تيك توك الداخلية مفيهاش بوش أصلاً — البانر بيسيب العميل يكمل،
     ومفيش قفل للتطبيق. لو الاشتراك نفسه بيرمي NotSupportedError نعتبرها نفس الحالة. */
  function isNotSupported(err) {
    var n = (err && err.name) || '', m = String((err && err.message) || '');
    return n === 'NotSupportedError' || /NotSupported|not supported/i.test(m);
  }
  function pushGaveUp() {
    try { return sessionStorage.getItem('sohag_push_skip_session') === '1'; } catch (e) { return false; }
  }
  window.sohagPushGiveUp = function () {
    try { var b = document.getElementById('shPushAsk'); if (b) b.remove(); } catch (e) {}
    try { sessionStorage.setItem('sohag_push_skip_session', '1'); } catch (e) {}
  };
  function swReg() {
    return navigator.serviceWorker.register('sw.js', { scope: './' })
      .then(function () { return navigator.serviceWorker.ready; });
  }
  /* ٦١٠: الاشتراك بيتكتب في push_subscriptions — نفس الجدول اللي notify-listing بيبعت منه.
     role='sohag_banner' عشان نعرف مين جه من بانر سوهاج. الجدول عنده anon INSERT بس،
     فالكتابة إدخال عادي والتكرار (409) يعتبر نجاح. */
  function pushSave(sub) {
    var j = sub.toJSON ? sub.toJSON() : sub;
    var body = {
      endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth,
      role: 'sohag_banner',
      ua: String(navigator.userAgent || '').slice(0, 180)
    };
    return fetch(URL_ + '/rest/v1/push_subscriptions', {
      method: 'POST',
      headers: {
        apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify(body)
    }).then(function (r) {
      if (r.ok || r.status === 409) return true;
      throw new Error('SUB');
    });
  }
  /* بيتنادى من زرار — الإذن بيطلب بضغطة من المستخدم بس، مش أول ما التطبيق يفتح */
  window.sohagPushEnable = function () {
    if (!pushSupported()) { window.sohagPushGiveUp(); return; }
    var rq;
    try { rq = Notification.requestPermission(); } catch (e) {
      if (isNotSupported(e)) { window.sohagPushGiveUp(); return; }
      alert('معرفناش نطلب إذن الإشعارات، جرب تاني.'); return;
    }
    rq.then(function (perm) {
      if (perm !== 'granted') {
        pushSet_('denied');
        try { var b = document.getElementById('shPushAsk'); if (b) b.remove(); } catch (e) {}
        if (perm === 'denied') { window.sohagPushSteps(); }
        setTimeout(function () { try { window.sohagPushPrompt(); } catch (e) {} }, 400);
        return;
      }
      return swReg().then(function (reg) {
        return reg.pushManager.getSubscription().then(function (old) { return old; })
          .then(function (old) {
            return old || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID_PUB) });
          }).then(function (sub) { return pushSave(sub).then(function () { pushSet_('on'); }); });
      }).then(function () {
        try { var b = document.getElementById('shPushAsk'); if (b) b.remove(); } catch (e) {}
        alert('تم تفعيل إشعارات سوهاج ✔'); loadAds();
      })
        .catch(function (err) {
          if (isNotSupported(err)) { window.sohagPushGiveUp(); return; }
          alert('معرفناش نفعّل الإشعارات، جرب تاني.');
        });
    });
  };
  /* ٦٠٧: الإشعارات إجبارية — مفيش «مش دلوقتي» ومفيش تخطي، البانر بيفضل لحد ما الإذن يتفتح */
  window.sohagPushSteps = function () {
    try {
      var old = document.getElementById('shPushSteps');
      if (old) old.remove();
      var m = document.createElement('div');
      m.id = 'shPushSteps';
      m.dir = 'rtl';
      m.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(3,8,16,.82);display:flex;align-items:center;justify-content:center;padding:18px;font-family:Cairo,sans-serif';
      m.innerHTML = '<div style="background:#0b1626;border:1px solid #c9a24a66;border-radius:18px;padding:16px;max-width:360px;width:100%;color:#e8eefc">'
        + '<div style="font-weight:900;font-size:15px;margin-bottom:10px">إزاي تفتح الإشعارات في كروم؟</div>'
        + '<div style="font-size:13px;font-weight:700;line-height:2">١) اضغط على <b>القفل</b> اللي جنب عنوان الموقع فوق.<br>'
        + '٢) اختار <b>إعدادات الموقع</b>.<br>'
        + '٣) اختار <b>الإشعارات</b>.<br>'
        + '٤) اختار <b>سماح</b>.<br>'
        + '٥) ارجع للتطبيق واضغط <b>«فعّل الإشعارات»</b> تاني.</div>'
        + '<button type="button" id="shPushStepsOk" style="width:100%;margin-top:14px;background:#e8c658;color:#0b1626;border:0;border-radius:12px;padding:12px;font:900 13.5px Cairo,sans-serif;cursor:pointer">فهمت، هروح أفتحها</button>'
        + '</div>';
      document.body.appendChild(m);
      document.getElementById('shPushStepsOk').onclick = function () { m.remove(); };
    } catch (e) {}
  };
  function closeAsk() {
    try { localStorage.setItem('sh_push_ask_off', '1'); } catch (e) {}
    try { var b = document.getElementById('shPushAsk'); if (b) b.remove(); } catch (e) {}
    try { document.body.style.removeProperty('padding-bottom'); } catch (e) {}
  }
  window.closePushAsk = closeAsk;
  window.sohagPushPrompt = function () {
    try {
      try { if (localStorage.getItem('sh_push_ask_off') === '1') { var gg = document.getElementById('shPushAsk'); if (gg) gg.remove(); return; } } catch (e) {}
      if (!pushSupported() || pushGaveUp()) { var g = document.getElementById('shPushAsk'); if (g) g.remove(); return; }
      var perm = 'default';
      try { perm = Notification.permission; } catch (e) {}
      if (perm === 'granted') { var x = document.getElementById('shPushAsk'); if (x) x.remove(); return; }
      if (document.getElementById('shPushAsk')) return;
      var denied = perm === 'denied';
      var w = document.createElement('div');
      w.id = 'shPushAsk';
      w.dir = 'rtl';
      /* ٦١٥: البانر بقى رفيع وفوق الشريط السفلي — مايغطيش التنقل ولا أزرار الكروت */
      /* ٦٢٦: رجعنا لموضعه الآمن القديم (فوق البار السفلي) لحد ما النسخة الرفيعة تتأكد على الستيدج */
      w.style.cssText = 'position:relative;left:auto;right:auto;bottom:auto;z-index:1;margin:6px;background:#0b1626;color:#fff;border:1px solid #c9a24a66;border-radius:14px;padding:5px 9px;box-shadow:none;font-family:Cairo,sans-serif';
      var head = '<div style="font-weight:900;font-size:11.5px;line-height:1.3;margin-bottom:1px">الإشعارات مطلوبة للتطبيق</div>';
      if (denied) {
        w.innerHTML = '<div style="display:flex;align-items:center;gap:8px">'
          + '<span style="flex:1;min-width:0;color:#fca5a5;font-size:11px;font-weight:800;line-height:1.35">🔕 الإشعارات مقفولة من إعدادات المتصفح</span>'
          + '<button type="button" id="shPushStepsBtn" style="flex:0 0 auto;background:#16273f;color:#e6c36a;border:1px solid #c9a24a66;border-radius:9px;padding:7px 10px;font:900 11px Cairo,sans-serif;cursor:pointer">الخطوات</button>'
          + '</div>';
      } else {
        /* ٦٥٠: سطر واحد رفيع — اسم التطبيق لازم يفضل أول حاجة والزائر ميزعلش */
        w.innerHTML = '<div style="display:flex;align-items:center;gap:8px">'
          + '<span style="flex:1;min-width:0;color:#cbd5e1;font-size:11px;font-weight:800;line-height:1.35"><i class="fa-solid fa-bell" aria-hidden="true"></i> فعّل الإشعارات يوصلك أول ما ينزل إعلان جديد</span>'
          + '<button type="button" id="shPushYes" style="flex:0 0 auto;background:#e8c658;color:#0b1626;border:0;border-radius:9px;padding:7px 12px;font:900 11.5px Cairo,sans-serif;cursor:pointer">فعّل</button>'
          + '</div>';
      }
      try { var hdr = document.querySelector('header'); if (hdr && hdr.parentElement) hdr.insertAdjacentElement('afterend', w); else document.body.appendChild(w); } catch (e) { document.body.appendChild(w); }
      /* ٦١٨: زر إغلاق + إزاحة للصفحة + ما يظهرش تاني بعد القفل */
      try {
        var xb = document.createElement('button');
        xb.type = 'button'; xb.id = 'shPushClose'; xb.setAttribute('aria-label', 'إغلاق');
        xb.innerHTML = '×';
        xb.style.cssText = 'position:absolute;top:2px;left:4px;width:28px;height:28px;border:0;background:transparent;color:#cbd5e1;font:900 18px Cairo,sans-serif;cursor:pointer;line-height:1';
        xb.onclick = function () { closeAsk(); };
        w.appendChild(xb);
        /* ٦٢١: الصفحة فيها padding-bottom بـ!important للبار السفلي — لازم نفس الأولوية */
        setTimeout(function () { try { document.body.style.setProperty('padding-bottom', (w.getBoundingClientRect().height + 18) + 'px', 'important'); } catch (e) {} }, 60);
      } catch (e) {}
      document.getElementById('shPushYes').onclick = function () { window.sohagPushEnable(); };
      var sb = document.getElementById('shPushStepsBtn');
      if (sb) sb.onclick = function () { window.sohagPushSteps(); };
    } catch (e) {}
  };
  (function () {
    var fired = false;
    function once() {
      if (fired) return; fired = true;
      try {
        if (Notification.permission === 'default') {
          Notification.requestPermission().catch(function (err) { if (isNotSupported(err)) window.sohagPushGiveUp(); });
        }
      } catch (e) { if (isNotSupported(e)) window.sohagPushGiveUp(); }
      setTimeout(function () { try { window.sohagPushPrompt(); } catch (e) {} }, 6500);
    }
    ['click', 'touchstart', 'keydown'].forEach(function (ev) {
      window.addEventListener(ev, once, { once: true, passive: true });
    });
    setTimeout(function () { try { window.sohagPushPrompt(); } catch (e) {} }, 7000);
    setTimeout(function () { try { healOldSub(); } catch (e) {} }, 2000);
  })();
  /* ٦١٠: إصلاح تلقائي للاشتراك القديم — أي اشتراك اتعمل بمفتاح VAPID قديم بيتبدّل
     بالمفتاح الحالي من غير أي سؤال أو رسالة للمستخدم، والصف الجديد بيتكتب في push_subscriptions. */
  function sameKey(buf) {
    try {
      var want = b64u(VAPID_PUB);
      if (!buf) return false;
      var have = new Uint8Array(buf);
      if (have.length !== want.length) return false;
      for (var i = 0; i < have.length; i++) { if (have[i] !== want[i]) return false; }
      return true;
    } catch (e) { return false; }
  }
  function healOldSub() {
    try {
      if (!pushSupported()) return;
      if (Notification.permission !== 'granted') return;
      navigator.serviceWorker.ready.then(function (reg) {
        return reg.pushManager.getSubscription().then(function (sub) {
          /* ٦١١: إذن مفتوح ومفيش اشتراك أصلاً (مسح كاش / تصفير) → يشترك صامت من غير سؤال */
          if (!sub) {
            return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID_PUB) })
              .then(function (ns) { return pushSave(ns).then(function () { try { pushSet_('on'); } catch (e) {} }); });
          }
          if (sameKey(sub.options && sub.options.applicationServerKey)) return;
          var oldEp = String(sub.endpoint || '');
          return sub.unsubscribe().then(function () {
            return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID_PUB) });
          }).then(function (ns) {
            return pushSave(ns).then(function () {
              try { pushSet_('on'); } catch (e) {}
              try { console.log('push healed ' + oldEp.slice(-8) + ' -> ' + String(ns.endpoint).slice(-8)); } catch (e) {}
            });
          });
        });
      }).catch(function () {});
    } catch (e) {}
  }
  window.sohagPushOff = function () {
    swReg().then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) {
      if (sub) return sub.unsubscribe();
    }).then(function () { pushSet_(''); loadAds(); }).catch(function () {});
  };
  function sohagPushCard() {
    if (!pushSupported() || pushGaveUp()) return '';
    if (pushState_() === 'on') {
      return '<div style="' + C + ';display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px">' +
        '<span style="color:#86efac;font-weight:900;font-size:12.5px">إشعارات سوهاج مفعّلة ✔</span>' +
        '<button type="button" onclick="sohagPushOff()" style="background:none;border:0;color:#93a7c2;font-weight:800;font-size:11.5px;cursor:pointer;font-family:inherit">إيقاف</button></div>';
    }
    /* ٦٠٧: الإشعارات إجبارية — الكارت بيفضل لحد ما الإذن يتفتح، ومفيش تخطي */
    var perm = 'default';
    try { perm = Notification.permission; } catch (e) {}
    var denied = perm === 'denied';
    var body = denied
      ? '<div style="color:#fca5a5;font-size:12.5px;font-weight:900;line-height:1.8">الإشعارات مطلوبة للتطبيق، وهي مقفولة للموقع ده من إعدادات المتصفح. لازم تفتحها عشان يوصلك أي إعلان جديد.</div>'
        + '<button type="button" onclick="sohagPushSteps()" style="width:100%;margin-top:8px;background:#16273f;color:#e6c36a;border:1px solid #c9a24a66;border-radius:12px;padding:10px;font:900 12.5px Cairo,sans-serif;cursor:pointer">خطوات فتح الإشعارات</button>'
      : '<div style="color:#cbd5e1;font-size:12.5px;font-weight:800;line-height:1.7">الإشعارات مطلوبة للتطبيق. فعّلها عشان يوصلك أول ما ينزل إعلان جديد في القسم.</div>';
    return '<div style="' + C + ';padding:12px">' + body +
      '<button type="button" onclick="sohagPushEnable()" style="' + B2 + '"><i class="fa-solid fa-bell" aria-hidden="true"></i> فعّل إشعارات سوهاج</button></div>';
  }

  /* فتح الإعلان نفسه من الإشعار: ?sh_ad=<id> */
  window.sohagDeepAd = function (id) {
    window.sohagOpen();
    var t = setInterval(function () {
      if (st.ads && st.ads.length) {
        clearInterval(t);
        var hit = st.ads.filter(function (x) { return x.id === id; });
        if (hit.length) window.sohagOpenAd(id);
      }
    }, 400);
    setTimeout(function () { clearInterval(t); }, 15000);
  };
  function shDeepFromUrl(u) {
    var m = /[?&]sh_ad=(\d+)/.exec(String(u || ''));
    if (m) window.sohagDeepAd(parseInt(m[1], 10));
  }
  try {
    if (navigator.serviceWorker) {
      navigator.serviceWorker.addEventListener('message', function (e) {
        if (e.data && e.data.sh_open_url) shDeepFromUrl(e.data.sh_open_url);
      });
    }
  } catch (_) {}
  window.addEventListener('load', function () { shDeepFromUrl(location.href); });

  /* ================= v445 (اختيار المالك ١١ ديسمبر ٢٠٢٦): كارت الإشعار العريض ================= */
  function nAr(v) { return String(v == null ? '' : v).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function nMoney(v) { if (v == null || v === '') return ''; var n = String(v).replace(/[^0-9]/g, ''); if (!n) return ''; return nAr(String(Number(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '٬')) + ' ج.م'; }
  function shNId(rec) {
    var s = String((rec && (rec.url || rec.ref || '')) || '');
    var m = /prop-(\d+)/.exec(s) || /[?&]sh_ad=(\d+)/.exec(s);
    return m ? m[1] : null;
  }
  window.shNotifCard = function (rec) {
    try {
      var old = document.getElementById('shNC'); if (old) old.remove();
      if (!rec) return;
      var box = document.createElement('div');
      box.id = 'shNC';
      box.style.cssText = 'position:fixed;left:10px;right:10px;bottom:12px;z-index:2147483000;display:flex;flex-direction:row-reverse;gap:12px;background:#fff;color:#0f172a;border-radius:14px;overflow:hidden;box-shadow:0 10px 30px #000a;direction:rtl;font-family:Cairo,Tahoma,Arial,sans-serif';
      box.innerHTML = '<div style="width:120px;flex:0 0 120px;background:#e2e8f0;overflow:hidden;align-self:stretch;min-height:120px"><img id="shNImg" alt="" style="width:100%;height:100%;object-fit:cover;display:block"></div>' +
        '<div style="padding:10px 10px 10px 4px;display:flex;flex-direction:column;justify-content:space-between;min-width:0;flex:1;gap:6px">' +
          '<div style="min-width:0">' +
            '<div id="shNT" style="font-size:13px;font-weight:900;line-height:1.45;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical"></div>' +
            '<div id="shNM" style="font-size:11px;color:#475569;font-weight:700;margin-top:2px"></div>' +
          '</div>' +
          '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
            '<div id="shNP" style="font-size:14px;font-weight:900;color:#0f766e;white-space:nowrap;margin-inline-end:auto"></div>' +
            '<button id="shNB" style="background:#0b1729;color:#e6c36a;font-weight:900;font-size:12px;border:0;border-radius:10px;padding:8px 14px;cursor:pointer">شوف الإعلان</button>' +
            '<button id="shNX" style="background:#f1f5f9;color:#334155;font-weight:900;font-size:15px;border:0;border-radius:10px;padding:6px 12px;cursor:pointer">×</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(box);
      document.getElementById('shNT').textContent = rec.title || 'إعلان جديد';
      document.getElementById('shNX').onclick = function () { try { localStorage.setItem('sh_notif_off', String((rec && rec.at) || Date.now())); } catch (e) { } box.remove(); };
      var id = shNId(rec);
      document.getElementById('shNB').onclick = function () { try { if (id) window.sohagDeepAd(id); } catch (e) { } box.remove(); };
      /* لو الإشعار نفسه شايل بيانات الإعلان (img/name/price/meta) بنستخدمها من غير نداء شبكة */
      if (rec.img || rec.name || rec.price || rec.meta) {
        if (rec.img) document.getElementById('shNImg').src = rec.img;
        if (rec.name) document.getElementById('shNT').textContent = rec.name;
        if (rec.meta) document.getElementById('shNM').textContent = rec.meta;
        if (rec.price) document.getElementById('shNP').textContent = nMoney(rec.price);
      }
      if (!id) return;
      rpc('sohag_ads_list', { p_type: '', p_area: '' }).then(function (list) {
        var a = pubOnly(list).filter(function (x) { return String(x.id) === String(id); })[0];
        if (!a) return;
        var im = (a.images && a.images[0]) || '';
        if (im) document.getElementById('shNImg').src = im;
        document.getElementById('shNT').textContent = a.name || rec.title || '';
        var meta = [a.location || a.area_name, (a.area_size ? nAr(a.area_size) + ' ' + (a.area_unit || 'م²') : '')].filter(Boolean).join(' · ');
        document.getElementById('shNM').textContent = meta;
        document.getElementById('shNP').textContent = nMoney(a.total_price || a.asking_price);
      }).catch(function () { });
    } catch (e) { }
  };
  /* إشعار وصل والتطبيق مفتوح */
  try {
    if (navigator.serviceWorker) {
      navigator.serviceWorker.addEventListener('message', function (e) {
        if (e.data && e.data.sh_notif) { try { window.shNotifCard(e.data.sh_notif); } catch (er) { } }
      });
    }
  } catch (_) { }
  /* إشعار وصل والتطبيق مقفول: الكارت يظهر أول ما الصفحة تفتح — آخر ٢٤ ساعة، وما اتدفعش × */
  window.addEventListener('load', function () {
    try {
      if (!window.caches) return;
      caches.open('sh-push-log').then(function (c) { return c.keys(); }).then(function (keys) {
        if (!keys || !keys.length) return;
        var last = keys.map(function (k) { var m = /\/__push\/(\d+)/.exec(String(k.url)); return m ? Number(m[1]) : 0; }).sort(function (a, b) { return b - a; })[0];
        if (!last || (Date.now() - last) > 86400000) return;
        var off = Number(localStorage.getItem('sh_notif_off') || 0);
        if (off >= last) return;
        return caches.open('sh-push-log').then(function (c) { return c.match('/__push/' + last); })
          .then(function (r) { return r ? r.json() : null; })
          .then(function (rec) { if (rec) window.shNotifCard(rec); });
      }).catch(function () { });
    } catch (e) { }
  });
})();
