/* 1021 — مواصفة المالك: صفوف الهيدر بالترتيب + الدواير بره الهيدر في شريط عايم */
(function(){
  function h1(){return document.querySelector('header h1');}
  function rowA(){var t=h1();return t?t.parentNode.parentNode:null;}
  function ident(){var t=h1();return t?t.parentNode:null;}
  function mkDock(){
    var d=document.getElementById('iconDock');
    if(!d){d=document.createElement('div');d.id='iconDock';document.body.appendChild(d);}
    return d;
  }
  function build(){
    var a=rowA(), id=ident();
    if(!a||!id) return;
    /* ١) القمر بس ينزل للشريط العايم — الجرس والتلوين يفضلوا في الهيدر */
    var icons=document.getElementById('dsIconRow');
    var band=document.querySelector('.ticker-sticky .max-w-7xl')||document.querySelector('.ticker-sticky');
    if(icons&&band&&icons.parentNode!==band){try{band.appendChild(icons);}catch(e){}}
    if(icons){
      icons.style.setProperty('display','flex','important');
      icons.style.setProperty('flex','1 1 auto','important');
      icons.style.setProperty('align-items','center','important');
      icons.style.setProperty('gap','10px','important');
      icons.style.setProperty('min-width','0','important');
      icons.style.setProperty('margin','0','important');
      icons.style.setProperty('height','44px','important');
      Array.prototype.forEach.call(icons.children,function(c){
        if(c.classList&&c.classList.contains('news-ticker-wrap')){c.style.setProperty('flex','1 1 auto','important');c.style.setProperty('min-width','0','important');c.style.setProperty('height','44px','important');return;}
        c.style.setProperty('flex','0 0 44px','important');
        c.style.setProperty('width','44px','important');
        c.style.setProperty('height','44px','important');
        c.style.setProperty('min-width','44px','important');
        c.style.setProperty('display','inline-flex','important');
        c.style.setProperty('align-items','center','important');
        c.style.setProperty('justify-content','center','important');
        c.style.setProperty('margin','0','important');
      });
    }
    var moon=document.getElementById('nightDayFab');
    if(moon){
      var dock=mkDock();
      if(moon.parentNode!==dock){try{dock.appendChild(moon);}catch(e){}}
      moon.style.setProperty('width','44px','important');
      moon.style.setProperty('height','44px','important');
      moon.style.setProperty('min-width','44px','important');
      moon.style.setProperty('display','inline-flex','important');
      moon.style.setProperty('align-items','center','important');
      moon.style.setProperty('justify-content','center','important');
      moon.style.setProperty('margin','0','important');
      moon.style.setProperty('position','static','important');
    }
    /* ٢) الدخول/التسجيل صف لوحده بعرض كامل تحت اللوجو والاسم */
    var auth=document.getElementById('dsAuthStrip');
    var wrap=document.getElementById('hdrActions');
    if(auth&&wrap){
      if(wrap.parentNode!==a){try{a.appendChild(wrap);}catch(e){}}
      wrap.style.setProperty('order','2','important');
      wrap.style.setProperty('flex','0 0 100%','important');
      wrap.style.setProperty('width','100%','important');
      wrap.style.setProperty('display','flex','important');
      wrap.style.setProperty('align-items','stretch','important');
      wrap.style.setProperty('justify-content','space-between','important');
      wrap.style.setProperty('gap','10px','important');
      wrap.style.setProperty('margin','6px 0 0','important');
      Array.prototype.forEach.call(wrap.children,function(c){
        c.style.setProperty('flex','1 1 0','important');
        c.style.setProperty('min-width','0','important');
        c.style.setProperty('text-align','center','important');
      });
      if(auth){
        Array.prototype.forEach.call(auth.children,function(c){
          c.style.setProperty('flex','1 1 0','important');
          c.style.setProperty('width','0','important');
          c.style.setProperty('min-width','0','important');
          c.style.setProperty('max-width','none','important');
          c.style.setProperty('box-sizing','border-box','important');
          c.style.setProperty('min-height','44px','important');
          c.style.setProperty('text-align','center','important');
          c.style.setProperty('justify-content','center','important');
        });
      }
    }
    /* ٣) القسم الذهبي صف لوحده، بنفس عرض صف الدخول */
    var gold=document.getElementById('dsGoldRow');
    var b=a.nextElementSibling;
    if(gold){
      if(b&&gold.parentNode!==b){try{b.insertBefore(gold,b.firstChild);}catch(e){}}
      gold.style.setProperty('order','-1','important');
      gold.style.setProperty('flex','0 0 100%','important');
      gold.style.setProperty('width','100%','important');
      gold.style.setProperty('max-width','none','important');
      gold.style.setProperty('min-width','0','important');
      gold.style.setProperty('display','flex','important');
      gold.style.setProperty('justify-content','center','important');
      gold.style.setProperty('align-items','center','important');
      gold.style.setProperty('margin','0 0 8px','important');
      gold.style.setProperty('padding','10px 12px','important');
      gold.style.setProperty('min-height','44px','important');
      gold.style.setProperty('border-radius','14px','important');
    }
    /* ٤) الشركات · فرصة · وحدات بالتقسيط — تلاتة قد بعضها في صف */
    var trio=document.getElementById('hdrTrio');
    if(trio){
      trio.style.setProperty('flex','0 0 100%','important');
      trio.style.setProperty('width','100%','important');
      trio.style.setProperty('display','flex','important');
      trio.style.setProperty('align-items','stretch','important');
      trio.style.setProperty('justify-content','space-between','important');
      trio.style.setProperty('gap','8px','important');
      trio.style.setProperty('margin','0 0 6px','important');
      trio.style.setProperty('padding','0','important');
      trio.style.setProperty('margin','0 0 6px','important');
      Array.prototype.forEach.call(trio.children,function(c){
        c.style.setProperty('flex','1 1 0','important');
        c.style.setProperty('min-width','0','important');
        c.style.setProperty('min-height','44px','important');
        c.style.setProperty('text-align','center','important');
      });
    }
    /* ٥) اللوجو جنب الاسم دايمًا */
    var btn=id.parentNode?id.parentNode.querySelector(':scope > button:first-child'):null;
    if(btn){btn.style.setProperty('order','0','important');btn.style.setProperty('flex','0 0 auto','important');}
    id.style.setProperty('order','1','important');
    id.style.setProperty('flex','1 1 auto','important');
    id.style.setProperty('min-width','0','important');
    a.style.setProperty('display','flex','important');
    a.style.setProperty('flex-wrap','wrap','important');
    a.style.setProperty('align-items','center','important');
    a.style.setProperty('justify-content','space-between','important');
    a.style.setProperty('column-gap','10px','important');
    a.style.setProperty('row-gap','0','important');
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);
  build();
  var n=0,iv=setInterval(function(){build();if(++n>140)clearInterval(iv);},500);
  var tr=document.getElementById('hdrTrio');
  if(tr&&!tr.__hdr1021){tr.__hdr1021=1;new MutationObserver(function(){var g=document.getElementById('dsGoldRow');var a=rowA();if(g&&a&&g.parentNode!==a){try{a.appendChild(g);}catch(e){}}}).observe(tr,{childList:true});}
  [300,900,1800,3200,5000,8000,12000].forEach(function(t){setTimeout(build,t);});
})();
