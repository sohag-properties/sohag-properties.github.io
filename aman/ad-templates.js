const N='#0c1741',N2='#152449',G='#e5bf64',G2='#b8933f',C='#fbf3df',W='#fffaf0',MU='#ccd6ec',F="'Noto Kufi Arabic','Noto Sans Arabic',Arial";
const CTA='التفاصيل عبر تطبيق أمان';
/* قص نظيف على المبنى: أي صورة مشروع جاية من بروشور فيها نصوص تصميم، بناخد منها المبنى بس.
   x0,y0,x1,y1 كنِسَب من أبعاد الصورة الأصلية. */
const CROPS=[
 ['co/aman/flyer.jpg',282/1000,22/704,833/1000,462/704],
 ['co/aman/about1.jpg',70/1000,232/667,560/1000,545/667],
 ['co/diyar/hero-ground.jpg',4/900,160/900,896/900,850/900]
];
function cleanArt(src){
 const u=String((src&&src.src)||'');
 const c=CROPS.find(x=>u.indexOf(x[0])>=0);
 if(!c)return src;
 const nw=src.naturalWidth||src.width, nh=src.naturalHeight||src.height;
 const sx=Math.round(nw*c[1]), sy=Math.round(nh*c[2]);
 const sw=Math.max(1,Math.round(nw*c[3])-sx), sh=Math.max(1,Math.round(nh*c[4])-sy);
 const cv=document.createElement('canvas'); cv.width=sw; cv.height=sh;
 cv.getContext('2d').drawImage(src,sx,sy,sw,sh,0,0,sw,sh);
 return cv;
}
const AR='٠١٢٣٤٥٦٧٨٩';
const norm=v=>String(v==null?'':v).replace(/[٠-٩]/g,d=>String(AR.indexOf(d)));
const noYears=v=>norm(v).split('·').map(p=>p.trim()).filter(p=>p&&!/سنة|سنوات|سنين|تقسيط|مقدم|%/.test(p)).join(' · ');
export function drawAmanAd(canvas,d,t,art,logo){
 art=cleanArt(art);
 canvas.width=canvas.height=1080;const x=canvas.getContext('2d');
 const rect=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
 const box=(a,b,w,h,c,r=18)=>{x.fillStyle=c;x.beginPath();x.roundRect(a,b,w,h,r);x.fill()};
 const grad=(a,b,w,h,stops)=>{const g=x.createLinearGradient(0,b,0,b+h);for(const s of stops)g.addColorStop(s[0],s[1]);rect(a,b,w,h,g)};
 const gradH=(a,b,w,h,stops)=>{const g=x.createLinearGradient(a,0,a+w,0);for(const s of stops)g.addColorStop(s[0],s[1]);rect(a,b,w,h,g)};
 function txt(v,a,b,s,c=W,w=800,align='right',dir='rtl',max=0){v=norm(v);x.save();x.direction=dir;x.textAlign=align;x.textBaseline='middle';x.fillStyle=c;x.font=`${w} ${s}px ${F}`;max?x.fillText(v,a,b,max):x.fillText(v,a,b);x.restore()}
 function wrap(v,a,b,s,c,w,weight,maxw,lh,align='right'){x.save();x.direction='rtl';x.textAlign=align;x.textBaseline='middle';x.fillStyle=c;x.font=`${weight} ${s}px ${F}`;const words=norm(v).split(' ');const lines=[];let cur='';for(const word of words){const test=cur?cur+' '+word:word;if(x.measureText(test).width>maxw&&cur){lines.push(cur);cur=word}else cur=test}if(cur)lines.push(cur);lines.forEach((l,i)=>x.fillText(l,a,b+i*lh));x.restore();return lines.length}
 function wrapN(v,a,b,s,c,w,weight,maxw,lh,align,maxLines){
  x.save();x.direction='rtl';x.textAlign=align;x.textBaseline='middle';x.fillStyle=c;x.font=`${weight} ${s}px ${F}`;
  const words=norm(v).split(' ');const lines=[];let cur='';
  for(const word of words){const test=cur?cur+' '+word:word;if(x.measureText(test).width>maxw&&cur){lines.push(cur);cur=word}else cur=test}
  if(cur)lines.push(cur);
  let out=lines;
  if(maxLines&&lines.length>maxLines){out=lines.slice(0,maxLines);out[maxLines-1]=out[maxLines-1].replace(/[ ·,،]+$/,'')+'…';}
  out.forEach((l,i)=>x.fillText(l,a,b+i*lh));x.restore();return out.length}
 function img(src,a,b,w,h,rad=0,zoom=1.06,filt='contrast(1.1) saturate(1.08)'){if(!src)return;const nw=src.naturalWidth||src.width,nh=src.naturalHeight||src.height;const k=Math.max(w/nw,h/nh)*zoom;x.save();x.beginPath();x.roundRect(a,b,w,h,rad);x.clip();try{x.filter=filt}catch(err){}x.drawImage(src,a+(w-nw*k)/2,b+(h-nh*k)/2,nw*k,nh*k);x.restore()}
 const logoAt=(a,b,w=190,plate=W)=>{const h=w*logo.naturalHeight/logo.naturalWidth;box(a-7,b-7,w+14,h+14,plate,12);img(logo,a,b,w,h,6,1,'none')};
 const chip=(v,a,b,w,col=G,fg=N)=>{box(a,b,w,54,col,27);txt(v,a+w/2,b+28,23,fg,800,'center','rtl',w-18)};
 const cta=(a,b,w,h=96,size=42)=>{box(a,b,w,h,G,14);box(a,b,w,4,G2,2);txt(CTA,a+w/2,b+h/2+2,size,N,900,'center','rtl',w-30)};
 const specs=(a,b,s=34,col=MU,max=960)=>txt(payLine(),a,b,s,col,600,'right','rtl',max);
 const payLine=()=>{const base=noYears(d.specs||d.feature||'');return base?base+' · تقسيط ربع ونص سنوي':'تقسيط ربع ونص سنوي'};
 const wa=(a,b,w,{fg=G,nfg=W,label=26,num=42,dir='row'}={})=>{
  if(dir==='row'){txt('واتساب للتواصل',a+w,b,label,fg,700,'right','rtl',w*0.55);txt(d.phone,a,b,num,nfg,900,'left','ltr',w*0.45)}
  else{txt('واتساب للتواصل',a+w/2,b,label,fg,700,'center','rtl',w);txt(d.phone,a+w/2,b+label+18,num,nfg,900,'center','ltr',w)}
 };
 const brand=(a,b,s=21,c=G,align='right')=>txt(d.sample?'أمان للتطوير العقاري · نموذج '+t:'أمان للتطوير العقاري',a,b,s,c,600,align,'rtl');
 const dots=(a,b,w,cols=0)=>{};
 if(t===1){
  img(art,0,0,1080,752,0,1.1);
  grad(0,0,1080,300,[[0,'#0c1741f2'],[1,'#0c174100']]);
  grad(0,372,1080,380,[[0,'#0c174100'],[0.62,'#0c1741c4'],[1,'#0c1741']]);
  rect(0,752,1080,328,N);rect(0,752,1080,7,G);
  logoAt(34,26,160);chip(d.category,894,36,152);
  txt(d.title,1044,822,78,W,900,'right','rtl',970);
  specs(1044,882,30,MU,970);
  cta(40,906,1000,84,38);
  txt('واتساب للتواصل',1044,1036,22,G,700,'right','rtl',360);txt(d.phone,36,1036,36,W,900,'left','ltr',420);
 }else if(t===2){
  img(art,392,0,688,1080,0,1.18);
  gradH(392,0,688,1080,[[0,'#0c1741'],[0.22,'#0c174180'],[0.5,'#0c174100']]);
  rect(0,0,392,1080,N);rect(386,0,7,1080,G);
  logoAt(40,40,300);
  txt(d.category,352,232,27,G,800,'right','rtl',320);
  const lines=wrap(d.title,352,300,62,W,300,900,300,74);
  const top=300+lines*74+26;
  txt('تقسيط ربع ونص سنوي',352,top,26,G,800,'right','rtl',318);
  const loc=noYears(d.specs||d.feature||'');
  if(loc)wrapN(loc,352,top+40,24,MU,320,600,318,34,'right',Math.max(0,Math.floor((614-top-40)/34)));
  cta(34,632,318,140,33);
  box(34,796,318,124,'#0a1235',16);
  txt('واتساب للتواصل',328,830,22,G,700,'right','rtl',290);
  txt(d.phone,54,878,34,W,900,'left','ltr',280);
  brand(352,986,19,'#8fa0c6');
 }else if(t===3){
  img(art,0,0,1080,636,0,1.12);
  grad(0,300,1080,336,[[0,'#0c174100'],[1,'#0c1741']]);
  rect(0,0,1080,110,'#0c1741e8');
  logoAt(34,22,150);chip(d.category,894,32,154);
  rect(0,636,1080,444,N);
  txt(d.title,1044,706,78,W,900,'right','rtl',980);
  specs(1044,766,30,MU,980);
  const tiles=(d.tiles&&d.tiles.length?d.tiles:[['القسم',d.category||'—'],['المساحة',d.area||'بالاستشارة'],['الوحدات',d.units||'متعدد']]).slice(0,3);
  const tw=310,gap=15;let tx=1044;
  tiles.forEach(([k,v])=>{box(tx-tw,800,tw,116,'#1b2c56',16);txt(k,tx-24,832,21,G,700,'right','rtl',tw-48);txt(String(v),tx-24,882,29,W,800,'right','rtl',tw-48);tx-=tw+gap});
  cta(40,930,1000,84,38);
  txt('واتساب للتواصل',1044,1044,22,G,700,'right','rtl',340);txt(d.phone,36,1044,36,W,900,'left','ltr',420);
 }else if(t===4){
  rect(0,0,1080,1080,C);rect(0,0,1080,14,N);rect(0,1066,1080,14,N);
  rect(26,26,1028,1028,'#e8dcc0',6);
  img(art,46,46,988,624,18,1.14);
  grad(46,380,988,290,[[0,'#0c174100'],[1,'#0c1741e6']]);
  logoAt(78,74,160);
  box(46,528,988,208,'#0c1741ee',18);
  txt(d.title,1006,594,74,W,900,'right','rtl',920);
  specs(1006,672,30,G,920);
  cta(46,764,988,96,42);
  txt('واتساب للتواصل',1034,930,26,N2,800,'right','rtl',400);
  txt(d.phone,46,930,46,N,900,'left','ltr',460);
  txt(d.category,1034,978,23,G2,800,'right','rtl',400);
  brand(80,1020,19,G2,'left');
 }else{
  img(art,0,0,1080,1080,0,1.24);
  grad(0,0,1080,1080,[[0,'#0a1235f0'],[0.34,'#0a1235a8'],[0.58,'#0a123540'],[0.78,'#0a1235cc'],[1,'#0a1235f7']]);
  logoAt(420,54,240);
  txt(d.category,540,232,30,G,800,'center','rtl',700);
  txt(d.title,540,346,100,W,900,'center','rtl',1000);
  txt(payLine(),540,452,34,G,600,'center','rtl',980);
  box(0,556,1080,124,G);box(0,556,1080,5,G2);
  txt(CTA,540,620,50,N,900,'center','rtl',1010);
  txt('واتساب للتواصل',540,760,28,W,700,'center','rtl',700);
  txt(d.phone,540,836,62,W,900,'center','ltr',900);
  box(240,912,600,2,'#ffffff55');
  brand(540,978,24,W,'center');
 }
}
