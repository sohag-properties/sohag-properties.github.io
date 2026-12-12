const N='#0c1741', N2='#182a57', G='#e5bf64', C='#fbf3df', W='#fffaf0', M='#6578a2', F='Noto Kufi Arabic, Arial';
export function drawAmanAd(canvas,d,t,art,logo){
 canvas.width=canvas.height=1080;const x=canvas.getContext('2d');
 const rect=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
 const box=(a,b,w,h,c,r=20)=>{x.fillStyle=c;x.beginPath();x.roundRect(a,b,w,h,r);x.fill()};
 const line=(a,b,c,e,col,w=2)=>{x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(c,e);x.stroke()};
 function txt(v,a,b,s,c=W,w=700,align='right',dir='rtl',max=0){x.direction=dir;x.textAlign=align;x.textBaseline='middle';x.fillStyle=c;x.font=`${w} ${s}px ${F}`;max?x.fillText(v,a,b,max):x.fillText(v,a,b)}
 const phone=(a,b,s,c=W,align='left')=>txt(d.phone,a,b,s,c,800,align,'ltr');
 const action=(a,b,s,c=G,w=620)=>txt('السعر على التطبيق',a,b,s,c,800,'right','rtl',w);
 const caption=(a,b,s=22,c=G)=>txt(d.category,a,b,s,c,800);
 function img(source,a,b,w,h,rad=0){if(!source)return;const nw=source.naturalWidth||source.width,nh=source.naturalHeight||source.height;const k=Math.max(w/nw,h/nh);x.save();x.beginPath();x.roundRect(a,b,w,h,rad);x.clip();x.drawImage(source,a+(w-nw*k)/2,b+(h-nh*k)/2,nw*k,nh*k);x.restore()}
 const logoAt=(a,b,w=152)=>{const h=w*logo.naturalHeight/logo.naturalWidth;box(a-4,b-4,w+8,h+8,W,12);img(logo,a,b,w,h,8)};
 const label=(a,b,c=W)=>txt(d.sample?'نموذج '+t+' · مثال توضيحي':'للتطوير العقاري',a,b,21,c,600);
 const tag=(v,a,b,w,col=N,textcol=W)=>{box(a,b,w,50,col,13);txt(v,a+w/2,b+26,19,textcol,700,'center','rtl',w-14)};
 const meta=(a,b,s=28,col=W,max=600)=>txt(d.area+'  ·  '+d.feature,a,b,s,col,500,'right','rtl',max);
 if(t===1){
  img(art,0,0,1080,690);rect(0,0,1080,120,'#0c1741df');logoAt(34,26,132);caption(1026,62,24);rect(0,649,1080,431,N);rect(0,649,1080,9,G);
  txt(d.title,1024,716,58,W,800,'right','rtl',980);meta(1024,785,26,'#d8deee');action(1024,860,32);
  line(58,930,1022,930,'#536180');txt('واتساب للتواصل',1020,987,28,G);phone(56,987,37);label(1020,1040,'#c9d2e6');
 }else if(t===2){
  rect(0,0,1080,1080,C);img(art,0,0,520,1080);rect(516,0,6,1080,G);logoAt(857,54);caption(1015,202,23,N2);
  txt(d.title,1015,299,51,N,800,'right','rtl',450);line(593,367,1015,367,'#a3834c');txt(d.area,1015,430,34,N);txt(d.feature,1015,489,27,N);action(1015,644,30,N,430);
  box(558,751,470,179,N,26);txt('واتساب للتواصل',991,790,23,G);phone(991,871,35,W,'right');label(1015,1005,N2);
 }else if(t===3){
  rect(0,0,1080,1080,N);for(let j=-100;j<1150;j+=40)line(j,0,j+280,412,'#1f3159');logoAt(66,49,150);caption(1016,79,22);txt(d.title,1016,170,54,W,800,'right','rtl',940);
  img(art,70,254,940,443,48);tag(d.area,767,672,237,G,N);tag(d.feature,499,672,251,C,N);action(1015,800,32);
  line(68,884,1012,884,'#536180');txt('واتساب للتواصل',1009,943,25,G);phone(68,943,37);label(1009,1010,'#c9d2e6');
 }else if(t===4){
  rect(0,0,1080,1080,G);img(art,46,42,988,996,42);rect(46,42,988,117,'#0c1741dc');logoAt(72,57,123);caption(984,102,25);
  const grad=x.createLinearGradient(0,380,0,1010);grad.addColorStop(0,'#0a133500');grad.addColorStop(0.34,'#0a1335db');grad.addColorStop(1,'#0a1335');rect(46,380,988,630,grad);
  txt(d.title,967,617,58,W,800,'right','rtl',900);meta(967,699,27,'#eeecdf');action(967,787,34,G);
  box(87,847,907,112,G,20);txt('واتساب للتواصل',954,902,28,N);phone(128,902,39,N);label(961,993,W);
 }else{
  rect(0,0,1080,1080,C);rect(0,0,1080,156,N);logoAt(59,34,137);caption(1017,62,22);label(1017,114,C);
  txt(d.title,1016,241,54,N,800,'right','rtl',940);img(art,503,325,513,417,28);box(61,325,416,417,N,28);
  txt('المساحة',438,396,23,G);txt(d.area,438,445,35,W);line(100,495,438,495,'#54658d');txt('المميزات',438,550,22,G);txt(d.feature,438,605,32,W,'700','right','rtl',330);
  action(1016,814,31,N);rect(0,899,1080,181,N);txt('واتساب للتواصل',1016,964,27,G);phone(66,963,39);txt('أمان للتطوير العقاري',1017,1028,22,W,600);
 }
}
