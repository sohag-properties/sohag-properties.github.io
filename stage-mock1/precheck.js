/* precheck: 7 شروط قبل أي نشر — يشتغل في المتصفح على الصفحة المخدومة */
(function(){
  /* wholepage: فحص الصفحة كلها — نصوص ومساحات لمس وتراكب، مش الهيدر بس */
  window.__precheck = function(){
    var d=document, de=d.documentElement, fails=[], info={};
    var ovf=de.scrollWidth-de.clientWidth;
    info.overflow=ovf;
    if(ovf>2) fails.push('overflow '+ovf+'px');
    var tr=d.getElementById('hdrTrio');
    var h=null;[].slice.call(d.querySelectorAll('header > *')).forEach(function(e){if(!h&&e.className&&String(e.className).indexOf('max-w-7xl')>=0)h=e;});
    if(!tr) fails.push('no #hdrTrio');
    else if(h){var tb=h.getBoundingClientRect().bottom;info.tilesTop=Math.round(tr.getBoundingClientRect().top);info.headerBottom=Math.round(tb);}
    var dl=[].slice.call(d.querySelectorAll('a,button')).filter(function(x){return /حمل التطبيق/.test(x.textContent)&&x.getBoundingClientRect().width>0;}).length;
    info.dl=dl; if(dl!==1) fails.push('dl count '+dl);
    var small=[];
    [].slice.call(d.querySelectorAll('header button,header a')).forEach(function(x){
      var r=x.getBoundingClientRect(); if(r.width<=0||r.height<=0) return;
      var hit=44;
      var cs=getComputedStyle(x,'::after');
      if(cs && cs.content && cs.content!=='none' && cs.content!=='normal'){
        var ins=parseFloat(cs.top||'0')||0;
        if(ins<0) hit=Math.max(hit, r.height + Math.abs(ins)*2);
      }
      if(hit<44) small.push((x.id||String(x.className).slice(0,14))+' '+Math.round(hit));
    });
    info.smallTargets=small; if(small.length) fails.push('touch<44: '+small.join(','));
    var tk=d.getElementById('liveNewsTickerText');
    if(tk){var fs=parseFloat(getComputedStyle(tk).fontSize);info.tickerFS=fs;var need=de.clientWidth>=1280?21:19;if(fs<need) fails.push('ticker '+fs+'px (need '+need+')');}
    if(tr){
      var t=[].slice.call(tr.children).map(function(e){return Math.round(e.getBoundingClientRect().width);});
      info.tiles=t;
      if(t.length===4){var a=t[0];for(var i=1;i<3;i++)if(Math.abs(t[i]-a)>1)fails.push('tiles unequal '+t.join('/'));if(Math.abs(t[3]-a)>1)fails.push('gold != three '+t.join('/'));}
    }
    var zero=[];
    [].slice.call(d.querySelectorAll('header *')).forEach(function(x){var r=x.getBoundingClientRect();if(r.height>0&&r.width===0)zero.push(x.id||x.tagName);});
    info.zeroWidth=zero.length; if(zero.length) fails.push('zero width: '+zero.slice(0,3).join(','));
    /* --- فحص الصفحة كلها --- */
    var smallTxt=0, tinyHit=0;
    [].slice.call(d.querySelectorAll('body *')).forEach(function(e){
      if(e.children.length||!e.textContent||!e.textContent.trim())return;
      var cs=getComputedStyle(e);
      if(cs.display==='none'||cs.visibility==='hidden')return;
      var fs=parseFloat(cs.fontSize);
      if(fs>0&&fs<12)smallTxt++;
    });
    [].slice.call(d.querySelectorAll('button,a,[role=button]')).forEach(function(e){
      var r=e.getBoundingClientRect();
      if(r.width<=0||r.height<=0)return;
      var cs2=getComputedStyle(e,'::after');
      var h=r.height;
      if(cs2&&cs2.content&&cs2.content!=='none'&&cs2.content!=='normal'){
        var ins=parseFloat(cs2.top||'0')||0;
        if(ins<0)h=Math.max(h,r.height+Math.abs(ins)*2);
      }
      if(h<44||r.width<44)tinyHit++;
    });
    var dl=document.getElementById('headerDlBtn');
    var overlap=false;
    if(dl){
      var dr=dl.getBoundingClientRect();
      [].slice.call(d.querySelectorAll('button,a')).forEach(function(e){
        if(e===dl||overlap)return;
        var r2=e.getBoundingClientRect();
        if(r2.width<=0||r2.height<=0)return;
        var ox=Math.min(dr.right,r2.right)-Math.max(dr.left,r2.left);
        var oy=Math.min(dr.bottom,r2.bottom)-Math.max(dr.top,r2.top);
        if(ox>4&&oy>4)overlap=true;
      });
    }
    info.smallTextPage=smallTxt; info.tinyPage=tinyHit; info.dlOverlap=overlap;
    if(smallTxt>0) fails.push('small text '+smallTxt);
    if(tinyHit>0) fails.push('touch<44 '+tinyHit);
    if(overlap) fails.push('overlap on dl btn');
    return {pass:fails.length===0, fails:fails, info:info};
  };
})();
