/* precheck: 7 شروط قبل أي نشر — يشتغل في المتصفح على الصفحة المخدومة */
(function(){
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
    return {pass:fails.length===0, fails:fails, info:info};
  };
})();
