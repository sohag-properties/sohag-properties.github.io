/* 1017 — نقل #dsIconRow جوه حاوية الهوية مرة واحدة، عشان صف الدواير+الدخول يبقى صف واحد */
(function(){
  var moved=false;
  function move(){
    if(moved)return;
    var h1=document.querySelector('header h1');
    var icons=document.getElementById('dsIconRow');
    if(!h1||!icons)return;
    var box=h1.parentNode;
    if(!box||box===document.body)return;
    var tgt2=document.querySelector('.ticker-sticky .max-w-7xl')||document.getElementById('hdrActions')||box;
    if(icons.parentNode!==tgt2){
      try{tgt2.appendChild(icons);moved=true;}catch(e){return;}
    }else{moved=true;}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',move);
  move();
  [400,1200,2500,4500].forEach(function(t){setTimeout(move,t);});
})();
