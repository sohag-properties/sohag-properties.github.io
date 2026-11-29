/* AdImg: builds the standard ad map image from our own city data (staging).
   Standard (owner, 2026-11-29): navy for premium, light green for middle, header = zone only (never the plot number),
   plot unmarked, wide window, small overview of the zone, brand + link + 01112303616. */
(function(){
  var BASE='../citymap/c/', META=null, ZONES=null, CELLS={}, LOGO=null;
  var NAVY={page:'#10243d',bg:'#1b3a5e',cell:'#eaf2fb',line:'#7da2c8',lw:1.4,txt:'#10243d',svc:'#f4b860',green:'#7cc48a',pale:'#2d527d',frame:'#7da2c8',head:'#ffffff',head2:'#a9c4e0',mark:'#ffd166'};
  var GREEN={page:'#f3f7ee',bg:'#dfe9d3',cell:'#ffffff',line:'#7f8f70',lw:1.4,txt:'#2c3a24',svc:'#f6c06b',green:'#4f9a52',pale:'#c3d0b4',frame:'#8b9a7c',head:'#2c3a24',head2:'#667a58',mark:'#c0392b'};
  var VILLA={page:'#1d1f24',bg:'#2c2f36',cell:'#f4efe3',line:'#c9a24a',lw:1.4,txt:'#1d1f24',svc:'#c9a24a',green:'#9bbf7a',pale:'#444852',frame:'#c9a24a',head:'#f1e3b5',head2:'#b9a56a',mark:'#ff6b5a'};
  var INV={page:'#0d2a26',bg:'#14403a',cell:'#e6f4ee',line:'#6fb5a3',lw:1.4,txt:'#0d2a26',svc:'#e8b25a',green:'#8fd694',pale:'#24574f',frame:'#6fb5a3',head:'#ffffff',head2:'#a8d4c8',mark:'#ffd166'};
  var MALL={page:'#f6ece0',bg:'#ead7bd',cell:'#fffaf2',line:'#9a6b45',lw:1.4,txt:'#4a2f1a',svc:'#d9824b',green:'#6f9a4a',pale:'#d9c4a2',frame:'#b4835a',head:'#4a2f1a',head2:'#8a6a4a',mark:'#b03a2e'};
  var LABEL={p:'أراضي متميز',m:'أراضي متوسطة',v:'فيلات',i:'المستثمر الصغير',c:'المولات التجارية'};
  var ORANGE={2:1,26:1,8:1,27:1,3:1}, GRN={0:1,9:1,15:1,19:1,25:1};
  var SITE='sohag-properties.github.io', PHONE='01112303616', NAME='سوهاج الجديدة';
  function getJSON(u){if(/adz\.json/.test(u)&&window.SPAdz)return window.SPAdz();if(/meta\.json/.test(u)&&window.SPMapGet)return window.SPMapGet(u);return fetch(u).then(function(r){if(!r.ok)throw new Error(u);return r.json();});}
  function init(zUrl){
    if(ZONES)return Promise.resolve(ZONES);
    return Promise.all([getJSON(zUrl||'adz.json'),getJSON(BASE+'../meta.json')]).then(function(r){ZONES=r[0];META=r[1];return ZONES;});
  }
  function cell(i,j){
    var k=i+'_'+j; if(CELLS[k])return CELLS[k];
    CELLS[k]=window.SPMapGet(k+'.json').catch(function(){return {f:[],t:[]};});
    return CELLS[k];
  }
  function load(x0,y0,x1,y1){
    var m=100,i0=Math.floor((x0-m)/1000),i1=Math.floor((x1+m)/1000),j0=Math.floor((y0-m)/1000),j1=Math.floor((y1+m)/1000),ps=[];
    for(var i=Math.max(0,i0);i<=i1;i++)for(var j=Math.max(0,j0);j<=j1;j++)ps.push(cell(i,j));
    return Promise.all(ps).then(function(ds){
      var faces=[],texts=[];
      ds.forEach(function(d){
        (d.f||[]).forEach(function(r){
          var x=0,y=0,pts=[],mnx=1e9,mxx=-1e9,mny=1e9,mxy=-1e9;
          for(var k=1;k<r.length;k+=2){x+=r[k];y+=r[k+1];var px=x/10,py=y/10;pts.push([px,py]);if(px<mnx)mnx=px;if(px>mxx)mxx=px;if(py<mny)mny=py;if(py>mxy)mxy=py;}
          if(mxx>=x0&&mnx<=x1&&mxy>=y0&&mny<=y1)faces.push([r[0],pts]);
        });
        (d.t||[]).forEach(function(r){var tx=r[1]/10,ty=r[2]/10;if(tx>=x0&&tx<=x1&&ty>=y0&&ty<=y1)texts.push([String(r[0]).trim(),tx,ty]);});
      });
      return {faces:faces,texts:texts};
    });
  }
  function drawMap(g,data,x0,y0,x1,y1,rx,ry,rw,rh,P,labels,fs){
    var s=Math.min(rw/(x1-x0),rh/(y1-y0)), ox=rx+(rw-(x1-x0)*s)/2, oy=ry+(rh-(y1-y0)*s)/2;
    function X(x){return ox+(x-x0)*s;} function Y(y){return oy+(y1-y)*s;}
    g.save(); g.beginPath(); g.rect(rx,ry,rw,rh); g.clip(); g.fillStyle=P.bg; g.fillRect(rx,ry,rw,rh);
    function path(pts){g.beginPath();for(var i=0;i<pts.length;i++){var a=X(pts[i][0]),b=Y(pts[i][1]);if(i)g.lineTo(a,b);else g.moveTo(a,b);}g.closePath();}
    data.faces.forEach(function(f){if(ORANGE[f[0]]){path(f[1]);g.fillStyle=P.svc;g.fill();}});
    data.faces.forEach(function(f){
      if(ORANGE[f[0]])return; path(f[1]);
      if(GRN[f[0]]){g.strokeStyle=P.green;g.lineWidth=1.4;g.stroke();}
      else if(f[0]===18){g.strokeStyle=P.pale;g.lineWidth=0.8;g.stroke();}
      else{g.fillStyle=P.cell;g.fill();g.strokeStyle=P.line;g.lineWidth=P.lw*(labels?1:0.8);g.stroke();}
    });
    if(labels){
      g.fillStyle=P.txt;g.textAlign='center';g.textBaseline='middle';g.direction='ltr';g.font=fs+'px Cairo, Tahoma, Arial';
      var seen=[];
      data.texts.forEach(function(t){
        if(!/^\d+$/.test(t[0]))return;
        for(var i=0;i<seen.length;i++)if(seen[i][0]===t[0]&&Math.abs(seen[i][1]-t[1])<4&&Math.abs(seen[i][2]-t[2])<4)return;
        seen.push(t); g.fillText(t[0],X(t[1]),Y(t[2]));
      });
    }
    g.restore();
    return {X:X,Y:Y,s:s};
  }
  function getLogo(){
    if(LOGO)return LOGO;
    LOGO=new Promise(function(res){var i=new Image();i.onload=function(){res(i);};i.onerror=function(){res(null);};i.src='../icon-192.png';});
    return LOGO;
  }
  /* zone: name as in adz.json; plot: number; cat: 'p' premium (navy) | 'm' middle (green); opts.overview: 'corner' | 'strip' */
  function render(zone,plot,cat,opts){
    opts=opts||{};
    return init(opts.zUrl).then(function(Z){
      var z=Z[zone]; if(!z)throw new Error('zone');
      var pt=z.p[String(plot)]; if(!pt)throw new Error('plot');
      var P=cat==='m'?GREEN:cat==='v'?VILLA:cat==='i'?INV:cat==='c'?MALL:NAVY, W=1080, H=1350, X=pt[0], Y=pt[1], hw=120, hh=140;
      var b=z.b, ovStrip=opts.overview!=='corner';
      return Promise.all([load(X-hw,Y-hh,X+hw,Y+hh),load(b[0],b[1],b[2],b[3]),getLogo(),document.fonts&&document.fonts.ready?document.fonts.ready.catch(function(){}):0]).then(function(r){
        var c=document.createElement('canvas');c.width=W;c.height=H;var g=c.getContext('2d');
        g.fillStyle=P.page;g.fillRect(0,0,W,H);
        if(r[2])g.drawImage(r[2],40,22,100,100);
        g.direction='rtl';g.textBaseline='middle';
        g.textAlign='left';g.fillStyle=P.head;g.font='bold 36px Cairo, Tahoma, Arial';g.fillText(NAME,160,66);
        g.textAlign='right';g.font='bold 40px Cairo, Tahoma, Arial';g.fillText(zone,W-40,60);
        g.fillStyle=P.head2;g.font='600 24px Cairo, Tahoma, Arial';g.fillText(LABEL[cat]||LABEL.p,W-40,102);
        var mapY=ovStrip?390:136, mapH=ovStrip?H-mapY-150:H-136-110;
        drawMap(g,r[0],X-hw,Y-hh,X+hw,Y+hh,40,mapY,W-80,mapH,P,true,14);
        g.strokeStyle=P.frame;g.lineWidth=3;g.strokeRect(40,mapY,W-80,mapH);
        var ox,oy,ow,oh;
        if(ovStrip){ox=40;oy=136;ow=W-80;oh=240;}else{ow=330;oh=260;ox=W-40-ow-12;oy=mapY+12;}
        var Pov=Object.assign({},P,{bg:P.page});
        var m=drawMap(g,r[1],b[0],b[1],b[2],b[3],ox,oy,ow,oh,Pov,false,0);
        g.strokeStyle=P.frame;g.lineWidth=3;g.strokeRect(ox,oy,ow,oh);
        g.strokeStyle=P.mark;g.lineWidth=2.5;g.strokeRect(m.X(X-hw),m.Y(Y+hh),2*hw*m.s,2*hh*m.s);
        g.direction='ltr';g.textAlign='center';g.fillStyle=P.head;
        g.font='600 30px Cairo, Tahoma, Arial';g.fillText(SITE,W/2,H-78);
        g.font='bold 40px Cairo, Tahoma, Arial';g.fillText(PHONE,W/2,H-34);
        g.direction='rtl';g.textAlign='right';g.fillStyle=P.head2;g.font='600 24px Cairo, Tahoma, Arial';g.fillText('حمّل التطبيق وتواصل',W-40,H-78);
        return c.toDataURL('image/png');
      });
    });
  }
  window.AdImg={init:init,render:render,zones:function(){return ZONES;}};
})();
