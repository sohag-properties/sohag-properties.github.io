var K='gbiz_v3';
var SEED={
 cos:[
  {id:'c1',short:'شركة ابني',name:'شركة ابني للتطوير والاستثمار العقاري',act:'تطوير واستثمار عقاري',ini:'ن',st:'on',last:'آخر نشاط من ٣٠ دقيقة',phone:'0100 111 2233',addr:'سوهاج الجديدة — مجاورة ٢٨',since:'٢٠٢٤'},
  {id:'c2',short:'بيت الشرق',name:'بيت الشرق للتسويق العقاري',act:'وحدات سكنية',ini:'ب',st:'on',last:'آخر نشاط من ٥ دقايق',phone:'0100 222 3344',addr:'زين مول — الدور الثاني',since:'٢٠٢٥'},
  {id:'c3',short:'أبناء الصعيد',name:'أبناء الصعيد',act:'مولات ومحلات',ini:'أ',st:'new',last:'أول نشاط النهاردة',phone:'0100 333 4455',addr:'شارع الجمهورية',since:'٢٠٢٦'},
  {id:'c4',short:'دلتا',name:'دلتا للاستثمار',act:'مصانع ومخازن',ini:'د',st:'on',last:'آخر نشاط من يوم',phone:'0100 444 5566',addr:'المنطقة الصناعية',since:'٢٠٢٥'}],
 offs:[
  {id:'o1',co:'c1',t:'منزل للبيع — الإسكان العائلي ١',s:'الإسكان العائلي · ١٦٩٫٧ م²',p:'٣٬٢٥٠٬٠٠٠ ج.م',tag:'عرض عقاري'},
  {id:'o2',co:'c1',t:'الأراضي للبيع في مجاورة 22',s:'مجاورة 22 · ٢٢٠ م²',p:'٧٥٠٬٠٠٠ ج.م',tag:'عرض عقاري'},
  {id:'o3',co:'c1',t:'الأراضي للبيع في مجاورة 32',s:'مجاورة 32 · ٢٧٦ م²',p:'١٬٨٥٠٬٠٠٠ ج.م',tag:'عرض عقاري'},
  {id:'o4',co:'c1',t:'وحدة كمبوند كنان ١٢٥ م²',s:'كمبوند كنان · ١٢٥ م²',p:'٦٠٠٬٠٠٠ ج.م',tag:'عرض عقاري'},
  {id:'o5',co:'c2',t:'شقة ١٢٥ م² — المستثمر الصغير',s:'المستثمر الصغير · ١٢٥ م²',p:'٢٬٠٠٠٬٠٠٠ ج.م',tag:'عرض عقاري'},
  {id:'o6',co:'c3',t:'محل متاجر ومتشطب — عائد شهري',s:'زين مول · ٤٠ م²',p:'٢٬٥٠٠٬٠٠٠ ج.م',tag:'عرض عقاري'},
  {id:'o7',co:'c4',t:'مصنع ١٠٠٠ م² — المنطقة الصناعية',s:'المنطقة الصناعية · ١٠٠٠ م²',p:'٦٬٠٠٠٬٠٠٠ ج.م',tag:'عرض عقاري'}],
 cli:[
  {id:'k1',co:'c1',n:'أحمد سيد',ph:'0100 555 1122',want:'منزل الإسكان العائلي ١',bud:'٣٫٢ م',st:'neg',note:'عايز تقسيط ٦ شهور',rem:'تذكير بكرة',lc:'امبارح ٨ م'},
  {id:'k2',co:'c1',n:'منى عبد الله',ph:'0100 555 2233',want:'وحدة كنان ١٢٥ م²',bud:'٦٠٠ ألف',st:'see',note:'معاينة الخميس',rem:'الخميس ٤ عصراً',lc:'النهاردة ١٢ م'},
  {id:'k3',co:'c1',n:'محمود فتحي',ph:'0100 555 3344',want:'أرض مجاورة 32',bud:'١٫٨ م',st:'talk',note:'سأل عن العائد',rem:'—',lc:'من ٣ أيام'},
  {id:'k4',co:'c1',n:'سارة إبراهيم',ph:'0100 555 4455',want:'أرض مجاورة 22',bud:'٧٥٠ ألف',st:'new',note:'من فيسبوك',rem:'اتصال النهاردة',lc:'لسه جديد'},
  {id:'k5',co:'c1',n:'خالد رمضان',ph:'0100 555 5566',want:'منزل الإسكان العائلي ١',bud:'٣٫٢ م',st:'won',note:'مقدم ٥٠ ألف',rem:'—',lc:'من ٣ أيام'},
  {id:'k6',co:'c1',n:'ياسمين حسن',ph:'0100 555 6677',want:'محل زين مول',bud:'٢٫٥ م',st:'lost',note:'اختارت شركة تانية',rem:'—',lc:'من ٣ أيام'},
  {id:'k7',co:'c2',n:'عمرو زكي',ph:'0100 666 1122',want:'شقة ١٢٥ م²',bud:'٢ م',st:'talk',note:'محتاج تفاصيل التقسيط',rem:'بكرة',lc:'النهاردة ١١ ص'},
  {id:'k8',co:'c3',n:'طارق منير',ph:'0100 777 1122',want:'محل متاجر',bud:'٢٫٥ م',st:'see',note:'عايز يشوف العائد',rem:'السبت',lc:'امبارح'},
  {id:'k9',co:'c4',n:'شركة النور',ph:'0100 888 1122',want:'مصنع ١٠٠٠ م²',bud:'٦ م',st:'neg',note:'مفاوضة على السعر',rem:'الاتنين',lc:'النهاردة ٩ ص'}],
 chats:[
  {co:'c1',with:'c2',msgs:[
    {w:'in',t:'عندنا عميل بيدور على وحدة في الإسكان العائلي، فيه متاح عندكم؟',tm:'١:٢٤ ص'},
    {w:'out',t:'أيوه، فيه وحدة ١٦٩٫٧ م² على واجهة الشارع. دي التفاصيل:',tm:'١:٢٦ ص'},
    {w:'out',t:'',share:'o1',tm:'١:٢٦ ص'},
    {w:'in',t:'تمام، هكلّم العميل وأرد عليك.',tm:'١:٣١ ص'}]}],
 deals:[
  {id:'d1',co:'c1',client:'خالد رمضان',val:'٣٬٢٥٠٬٠٠٠ ج.م',st:'won',when:'١٢ ديسمبر'},
  {id:'d2',co:'c2',client:'عمرو زكي',val:'٢٬٠٠٠٬٠٠٠ ج.م',st:'neg',when:'١٤ ديسمبر'},
  {id:'d3',co:'c4',client:'شركة النور',val:'٦٬٠٠٠٬٠٠٠ ج.م',st:'neg',when:'١٥ ديسمبر'}]};
var ST={new:['جديد','p-new'],talk:['اتكلمنا','p-talk'],see:['معاينة','p-see'],neg:['تفاوض','p-neg'],won:['تم البيع','p-won'],lost:['مرفوض','p-lost']};
var ORD=['new','talk','see','neg','won','lost'];
var DB=null, CUR={co:'c1',view:'gate',stack:[]};
function load(){ try{DB=JSON.parse(localStorage.getItem(K))}catch(e){DB=null} if(!DB||!DB.cos){DB=JSON.parse(JSON.stringify(SEED));save()} }
function save(){ try{localStorage.setItem(K,JSON.stringify(DB))}catch(e){} }
function el(i){return document.getElementById(i)}
function co(id){return DB.cos.filter(function(c){return c.id===id})[0]}
function cs(id){var c=co(id);return (c&&c.short)||(c?c.name:'')}
function offsOf(id){return DB.offs.filter(function(o){return o.co===id})}
function cliOf(id){return DB.cli.filter(function(k){return k.co===id})}
function dealsOf(id){return DB.deals.filter(function(d){return d.co===id})}
function chatOf(a,b){var c=DB.chats.filter(function(x){return x.co===a&&x.with===b})[0]; if(!c){c={co:a,with:b,msgs:[]};DB.chats.push(c);save()} return c}
function now(){var d=new Date();var h=d.getHours()%12||12;var m=('0'+d.getMinutes()).slice(-2);return h+':'+m+(d.getHours()<12?' ص':' م')}
function esc(s){return String(s).replace(/[<>&]/g,function(c){return{'<':'&lt;','>':'&gt;','&':'&amp;'}[c]})}
function go(v,push){
  if(push!==false&&CUR.view!==v)CUR.stack.push({v:CUR.view,co:CUR.co});
  CUR.view=v; ['gate','list','co','sheet','client','chat','admin'].forEach(function(x){el('v-'+x).classList.add('hidden')});
  el('v-'+v).classList.remove('hidden');
  var M={gate:['القسم الذهبي','خدمات حصرية لأصحاب الاستثمار'],list:['القسم الذهبي','شركات'],co:['كارت الشركة','القسم الذهبي — شركات'],sheet:['شيت العملاء','مراحل العملاء'],client:['كارت العميل','بياناته ونشاطه'],chat:['المحادثة','شات بين الشركات'],admin:['لوحة المالك','الشركات']};
  el('hT').textContent=M[v][0]; el('hS').textContent=M[v][1];
  el('hBack').style.visibility=(v==='gate')?'hidden':'visible';
  el('bar').classList.toggle('hidden',v!=='chat');
  if(v==='list')renderList(); if(v==='co')renderCo(); if(v==='sheet')renderSheet(); if(v==='client')renderClient(); if(v==='chat')renderChat(); if(v==='admin')renderAdmin();
  window.scrollTo(0,0);
}
function back(){var p=CUR.stack.pop(); if(!p){return go('gate',false)} CUR.co=p.co; go(p.v,false)}
function renderList(){
  var offN=DB.offs.length, cliN=DB.cli.length, dN=DB.deals.length;
  var val=DB.deals.filter(function(d){return d.st==='won'}).length;
  el('v-list').innerHTML='<div class="card gold"><div class="between"><div class="kufi" style="font-size:13.5px;font-weight:900">📈 كارت الصفقات</div><span class="chip hot">ديسمبر</span></div>'
   +'<div class="sts"><div><span>معروضات</span><b>'+offN+'</b></div><div><span>عملاء</span><b>'+cliN+'</b></div><div><span>صفقات</span><b>'+dN+'</b></div></div>'
   +'<div class="mut" style="margin-top:9px">اتقفلت '+val+' صفقة — الباقي شغال</div></div>'
   +DB.cos.map(function(c){
      var d=dealsOf(c.id).length;
      return '<div class="card" style="cursor:pointer" onclick="openCo(\''+c.id+'\')"><div class="row">'
       +'<div class="logo">'+c.ini+'</div><div style="flex:1;min-width:0">'
       +'<div class="coname" style="min-height:0">'+esc(c.name)+'</div>'
       +'<div class="mut" style="margin-top:3px">'+esc(c.act)+'</div></div>'
       +'<span class="st '+c.st+'">'+(c.st==='on'?'● نشطة':'● جديدة')+'</span></div>'
       +'<div class="sts"><div><span>معروضات</span><b>'+offsOf(c.id).length+'</b></div><div><span>عملاء</span><b>'+cliOf(c.id).length+'</b></div><div><span>صفقات</span><b>'+d+'</b></div></div></div>';
    }).join('')
   +'<button class="btn ghost" onclick="CUR.co=\'c1\';go(\'admin\')">👑 لوحة المالك — الشركات</button>'
   +'<div class="ftr">بيانات تجريبية — نسخة ستيدج<br>بتتحفظ على الجهاز ومبتضيعش بالريفريش</div>';
}
function openCo(id){CUR.co=id;go('co')}
function renderCo(){
  var c=co(CUR.co), o=offsOf(c.id), k=cliOf(c.id), d=dealsOf(c.id);
  var others=DB.cos.filter(function(x){return x.id!==c.id});
  el('v-co').innerHTML='<div class="card"><div class="row" style="align-items:flex-start">'
   +'<div style="flex:1;min-width:0"><div class="coname" style="font-size:16px">'+esc(c.name)+'</div>'
   +'<div class="mut" style="margin-top:4px">'+esc(c.act)+'</div>'
   +'<div style="margin-top:8px"><span class="st '+c.st+'">'+(c.st==='on'?'● نشطة':'● جديدة')+'</span> <span class="mut" style="margin-right:6px">'+c.last+'</span></div></div>'
   +'<div class="logo">'+c.ini+'</div></div>'
   +'<div class="sts"><div><span>معروضات</span><b>'+o.length+'</b></div><div><span>عميل</span><b>'+k.length+'</b></div><div><span>صفقات</span><b>'+d.length+'</b></div></div>'
   +'<div class="two"><button class="btn ghost" onclick="openSheet(\''+c.id+'\')">🗂️ شيت العملاء</button><button class="btn gold" onclick="openChat(\''+c.id+'\')">💬 افتح الشات</button></div>'
   +'<div class="mut" style="margin-top:10px;line-height:1.9">📍 '+esc(c.addr)+' · <span dir="ltr">'+c.phone+'</span><br>🗓️ مسجّلة من '+c.since+'</div></div>'
   +'<div class="between" style="margin:4px 2px 8px"><b class="kufi" style="font-size:13px">آخر عروض الشركة</b><span class="mut">'+o.length+' معروضات</span></div>'
   +o.map(function(x){return '<div class="off" onclick="openPick(\''+c.id+'\')"><div class="ph">صورة</div><div class="bd"><div class="t">'+esc(x.t)+'</div><div class="s">'+esc(x.s)+'</div><div class="p">'+x.p+'</div></div></div>'}).join('')
   +'<button class="btn ghost tiny" style="margin-top:10px" onclick="openPick(\''+c.id+'\')">كل معروضات الشركة ('+o.length+')</button>';
}
var SQ={q:'',st:'all',add:false}, CLC=null, CED=false;
function openSheet(id){CUR.co=id;SQ={q:'',st:'all',add:false};go('sheet')}
function digits(ph){var d=String(ph||'').replace(/\D/g,'');if(!d)return '';return '20'+d.replace(/^0+/,'')}
function ini(n){return (String(n||'').trim().charAt(0))||'؟'}
function telLink(k){var t=digits(k.ph);return t?('<div class="pc-row"><a class="pc-btn call" href="tel:+'+t+'" onclick="event.stopPropagation()" aria-label="اتصال">📞</a>'
  +'<a class="pc-btn wa" href="https://wa.me/'+t+'" target="_blank" rel="noopener" onclick="event.stopPropagation()" aria-label="واتساب">💬</a>'
  +'<span class="pc-v pc-tel" dir="ltr">'+esc(k.ph)+'</span></div>'):'<div class="pc-row"><span class="pc-v" style="color:#6b7689">مفيش رقم مسجّل</span></div>'}
function clientCard(k){
  return '<div class="pc" onclick="openClient(\''+k.id+'\')">'
   +'<div class="pc-hd"><span class="pc-av">'+esc(ini(k.n))+'</span>'
   +'<span class="pc-t"><span class="pc-n">'+esc(k.n)+'</span><span class="pc-r">عميل · '+esc(k.want||'—')+'</span></span><span class="pc-go">‹</span></div>'
   +'<div class="pc-bd">'+telLink(k)
   +'<div class="pc-row"><span class="pc-st"><i class="pc-dot"></i>آخر تواصل '+esc(k.lc||'مفيش تواصل مسجّل')+'</span><span class="pc-k"><span class="pill '+ST[k.st][1]+'">'+ST[k.st][0]+'</span><button class="pc-btn" style="width:34px;height:34px;background:#2c1216;border:1px solid #6b2530;color:#f28b93;margin-inline-start:6px" onclick="event.stopPropagation();delClient(\''+k.id+'\')" aria-label="حذف">'+(DELA[k.id]?'تأكيد؟':'🗑')+'</button></span></div>'
   +'</div></div>';
}
function renderSheet(){
  var c=co(CUR.co), all=cliOf(c.id);
  var cnt={}; all.forEach(function(k){cnt[k.st]=(cnt[k.st]||0)+1});
  var rows=all.filter(function(k){
    var okQ=!SQ.q||(k.n+' '+k.ph+' '+k.want+' '+k.note).indexOf(SQ.q)>-1;
    var okS=SQ.st==='all'||k.st===SQ.st; return okQ&&okS});
  var addForm = SQ.add ? '<div class="card" style="margin-top:8px"><b class="kufi" style="font-size:12.5px">عميل جديد</b>'
    +'<input id="nn" class="inp" placeholder="اسم العميل"><input id="np" class="inp" dir="ltr" placeholder="الموبايل"><input id="nw" class="inp" placeholder="مهتم بإيه"><input id="nb" class="inp" placeholder="الميزانية"><input id="nl" class="inp" placeholder="آخر تواصل (النهاردة ٢ ص)"><input id="no" class="inp" placeholder="ملاحظات"><input id="nr" class="inp" placeholder="تذكير (بكرة ٥ م)">'
    +'<button class="btn gold" style="margin-top:9px" onclick="addClient()">حفظ العميل</button></div>' : '';
  el('v-sheet').innerHTML='<div class="addbar"><button class="btn gold" onclick="SQ.add=!SQ.add;renderSheet()">'+(SQ.add?'✕ إلغاء':'+ إضافة عميل')+'</button></div>'
   +addForm
   +'<div class="card" style="margin-top:10px"><div class="between"><div><div class="kufi" style="font-size:13px;font-weight:900">'+esc(c.name)+'</div><div class="mut" style="margin-top:3px">'+all.length+' عميل في الشيت</div></div><div class="logo sm">'+c.ini+'</div></div>'
   +'<input class="srch" style="margin-top:10px" placeholder="ابحث بالاسم أو الموبايل أو الاهتمام" value="'+esc(SQ.q)+'" oninput="SQ.q=this.value;renderSheetKeep()">'
   +'<div class="chips" style="margin-top:9px"><span class="chip'+(SQ.st==='all'?' hot':'')+'" onclick="SQ.st=\'all\';renderSheet()">الكل '+all.length+'</span>'
   +ORD.map(function(x){return '<span class="chip'+(SQ.st===x?' hot':'')+'" onclick="SQ.st=\''+x+'\';renderSheet()">'+ST[x][0]+' '+(cnt[x]||0)+'</span>'}).join('')+'</div></div>'
   +(all.length===0
      ? '<div class="empty"><div class="ic2">🗂️</div><div style="font-weight:900;font-size:13.5px">الشيت فاضي</div><div class="mut" style="margin:6px 0 12px">ابدأ بإضافة أول عميل</div><button class="btn gold" onclick="SQ.add=true;renderSheet()">+ إضافة أول عميل</button></div>'
      : (rows.length? rows.map(clientCard).join('') : '<div class="empty"><div class="mut">مفيش عملاء بالفلتر ده</div></div>'));
}
function renderSheetKeep(){var s0=SQ.q;renderSheet();var s=el('v-sheet').querySelector('.srch');if(s){s.value=s0;s.focus()}}
function upd(id,f,v){var k=DB.cli.filter(function(x){return x.id===id})[0];if(k){k[f]=v;save()}}
function cycle(id){var k=DB.cli.filter(function(x){return x.id===id})[0];if(!k)return;
  k.st=ORD[(ORD.indexOf(k.st)+1)%ORD.length];
  k.act=(k.act||[]); k.act.unshift({t:'المرحلة اتغيرت لـ «'+ST[k.st][0]+'»',w:now()});
  save(); if(CUR.view==='client')renderClient(); else renderSheet()}
var DELA={};
function delClient(id){
  if(!DELA[id]){DELA[id]=1;renderSheet();setTimeout(function(){delete DELA[id];try{if(CUR.view==='sheet')renderSheet()}catch(e){}},4000);return}
  DB.cli=DB.cli.filter(function(x){return x.id!==id});delete DELA[id];save();
  if(CUR.view==='client'){CLC=null;go('sheet',false)} else renderSheet();
}
function addClient(){
  var n=el('nn').value.trim(); if(!n){alert('اكتب اسم العميل');return}
  var k={id:'k'+Date.now(),co:CUR.co,n:n,ph:el('np').value.trim(),want:el('nw').value.trim(),bud:el('nb').value.trim(),st:'new',
    note:el('no').value.trim(),rem:el('nr').value.trim()||'—',lc:el('nl').value.trim()||'لسه جديد',act:[{t:'اتضاف في الشيت',w:now()}]};
  DB.cli.push(k); save(); SQ.add=false; CLC=k.id; CED=false; go('client');
}
function openClient(id){CLC=id;CED=false;go('client')}
function cl(){return DB.cli.filter(function(x){return x.id===CLC})[0]}
function row(k,v,html){return '<div class="fldrow"><span class="k">'+k+'</span><span class="v">'+(html||esc(v||'غير محدد'))+'</span></div>'}
function renderClient(){
  var k=cl(); if(!k){return go('sheet',false)}
  var c=co(k.co);
  var notes=(k.notes||[]).slice(0,8);
  var stagePill='<span class="pill '+ST[k.st][1]+'">'+ST[k.st][0]+'</span>';
  el('v-client').innerHTML=
    '<div class="card" style="padding:12px"><div class="between">'
      +'<div class="row" style="gap:10px"><span class="pc-av" style="width:52px;height:52px;font-size:20px">'+esc(ini(k.n))+'</span>'
      +'<div><div class="kufi" style="font-weight:900;font-size:17px;line-height:1.4">'+esc(k.n)+'</div>'
      +(k.prof?'<div class="mut" style="margin-top:2px">'+esc(k.prof)+'</div>':'')+'</div></div>'
      +'<button class="ico ghost" style="width:38px;height:38px" onclick="CED=!CED;renderClient()" aria-label="تعديل"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></button>'
    +'</div></div>'
    +'<div class="two" style="margin-top:0">'
      +'<a class="btn gold" style="display:flex;align-items:center;justify-content:center;gap:7px;text-decoration:none" href="tel:+'+digits(k.ph)+'">📞 اتصال</a>'
      +'<a class="btn ghost" style="display:flex;align-items:center;justify-content:center;gap:7px;text-decoration:none;background:#0f2a1c;border-color:#1f5c3a;color:#6ee7a8" href="https://wa.me/'+digits(k.ph)+'" target="_blank" rel="noopener">💬 واتساب</a>'
    +'</div>'
    +(CED?'<div class="card"><b class="kufi" style="font-size:12.5px">تعديل بيانات العميل</b>'
      +'<input id="en" class="inp" value="'+esc(k.n)+'" placeholder="الاسم"><input id="epr" class="inp" value="'+esc(k.prof||'')+'" placeholder="المهنة">'
      +'<input id="ep" class="inp" dir="ltr" value="'+esc(k.ph)+'" placeholder="الموبايل"><input id="ep2" class="inp" dir="ltr" value="'+esc(k.ph2||'')+'" placeholder="واتساب (لو مختلف)">'
      +'<input id="ew" class="inp" value="'+esc(k.want)+'" placeholder="مطلوب"><input id="es" class="inp" value="'+esc(k.serious||'')+'" placeholder="الجدية">'
      +'<input id="eo" class="inp" value="'+esc(k.owner||'')+'" placeholder="المسؤول (السيلز)"><input id="epj" class="inp" value="'+esc(k.proj||'')+'" placeholder="المشروع / الوحدة">'
      +'<div class="two"><button class="btn ghost" onclick="CED=false;renderClient()">إلغاء</button><button class="btn gold" onclick="saveClient()">حفظ</button></div></div>':'')
    +'<div class="card"><div class="mut" style="margin-bottom:7px">مطلوب</div><div style="font-weight:900;font-size:13px;line-height:1.8">'+esc(k.want||'مفيش طلب مسجل')+'</div></div>'
    +'<div class="card"><div class="mut" style="margin-bottom:4px">بيانات التواصل</div>'
      +'<div class="fldrow" style="border-bottom:0"><span class="k">الموبايل</span><span class="v" dir="ltr">'+esc(k.ph||'غير محدد')+'</span></div>'
      +(k.ph2?'<div class="fldrow" style="border-bottom:0"><span class="k">واتساب</span><span class="v" dir="ltr">'+esc(k.ph2)+'</span></div>':'')
    +'</div>'
    +'<div class="card"><div class="mut" style="margin-bottom:4px">بيانات العميل</div>'
      +row('الحالة','',stagePill)
      +row('الجدية',k.serious)
      +row('المسؤول',k.owner)
      +row('الشركة',c.name)
      +row('المشروع / الوحدة',k.proj)
      +row('آخر متابعة','',esc(k.lc||'غير محدد')+(k.by?' · '+esc(k.by):''))
    +'</div>'
    +'<div class="card"><div class="between"><div class="mut">حالة التواصل</div><span class="pill '+(k.st==='new'?'p-new':'p-won')+'">'+(k.st==='new'?'لسه متواصلناش':'تم التواصل')+'</span></div>'
      +'<div class="mut" style="margin-top:8px">آخر تواصل '+esc(k.lc||'غير محدد')+'</div>'
      +'<textarea id="nt" class="inp" rows="3" placeholder="اللي جرى في التواصل (اختياري)"></textarea>'
      +'<button class="btn" style="margin-top:8px;background:#1f9d5b;color:#fff" onclick="logTouch()">سجّل تواصل</button>'
      +'<div class="mut" style="margin:12px 0 4px">الملاحظات</div>'
      +(notes.length?notes.map(function(n){return '<div class="fldrow"><span class="v" style="font-weight:700;line-height:1.7">'+esc(n.t)+'</span><span class="k" style="white-space:nowrap">'+esc(n.at)+'</span></div>'}).join(''):'<div class="mut">مفيش ملاحظات مسجلة</div>')
    +'</div>'
    +'<button class="btn ghost" onclick="go(\'sheet\',false)">رجوع للعملاء</button>';
}
function logTouch(){
  var k=cl(); if(!k)return;
  var t=(el('nt')&&el('nt').value.trim())||'تواصل';
  k.notes=(k.notes||[]); k.notes.unshift({t:t,at:now()});
  k.lc=now(); k.by='محمد علي';
  k.act=(k.act||[]); k.act.unshift({t:'تم تسجيل تواصل',w:now()});
  save(); renderClient();
}
function saveClient(){var k=cl();if(!k)return;
  k.n=el('en').value.trim()||k.n; k.prof=el('epr').value.trim(); k.ph=el('ep').value.trim(); k.ph2=el('ep2').value.trim();
  k.want=el('ew').value.trim(); k.serious=el('es').value.trim(); k.owner=el('eo').value.trim(); k.proj=el('epj').value.trim();
  k.act=(k.act||[]); k.act.unshift({t:'بياناته اتعدلت',w:now()});
  save(); CED=false; renderClient()}
var CH={with:null};
function openChat(id){CUR.co=id;var others=DB.cos.filter(function(x){return x.id!==id});CH.with=(CH.with&&others.filter(function(x){return x.id===CH.with})[0])?CH.with:others[0].id;go('chat')}
function renderChat(){
  var me=co(CUR.co), you=co(CH.with), ch=chatOf(CUR.co,CH.with);
  el('v-chat').innerHTML='<div class="card" style="padding:11px"><div class="between"><div class="row"><div class="logo sm">'+you.ini+'</div><div><div class="kufi" style="font-weight:900;font-size:13px">'+esc(you.name)+'</div><div class="mut" style="font-size:10px">'+esc(you.act)+' · <span class="st on" style="padding:1px 6px">نشطة</span></div></div></div>'
   +'<button class="ico ghost" style="width:34px;height:34px;border-radius:10px" onclick="openPick(\''+CUR.co+'\')">📤</button></div></div>'
   +'<div style="padding:0 2px 12px">'+ch.msgs.map(function(m){
      if(m.w==='sys')return '<div class="sysline">'+esc(m.t)+'</div>';
      var inner=esc(m.t);
      if(m.share){var o=DB.offs.filter(function(x){return x.id===m.share})[0];
        if(o)inner='<div class="ocard"><div class="im"><span class="tg">'+o.tag+'</span>صورة</div><div class="bd"><div class="t">'+esc(o.t)+'</div><div class="s">'+esc(o.s)+'</div><div class="p">'+o.p+'</div><div class="act"><button class="btn ghost tiny" onclick="openOffer(\''+o.id+'\')">افتح</button><button class="btn gold tiny" onclick="convert(\''+o.id+'\')">↩ حوّل لعميل</button></div></div></div>';}
      return '<div class="bub '+(m.w==='in'?'b-in':'b-out')+'">'+inner+'<span class="tm">'+esc(m.tm||'')+'</span></div>';
    }).join('')+'</div>';
}
function sendMsg(){
  var i=el('msgIn'), v=i.value.trim(); if(!v)return;
  var ch=chatOf(CUR.co,CH.with); ch.msgs.push({w:'out',t:v,tm:now()}); i.value=''; save(); renderChat();
  setTimeout(function(){ch.msgs.push({w:'in',t:'تمام، وصلني.',tm:now()});save();if(CUR.view==='chat')renderChat()},900);
}
function openOffer(oid){
  var o=DB.offs.filter(function(x){return x.id===oid})[0]; if(!o)return;
  var own=co(o.co);
  el('pick').classList.remove('hidden');
  el('pick').innerHTML='<div class="in"><div class="between" style="margin-bottom:10px"><b class="kufi" style="font-size:14px">تفاصيل العرض</b><button class="ico ghost" onclick="el(\'pick\').classList.add(\'hidden\')">✕</button></div>'
   +'<div class="ocard" style="margin-top:0"><div class="im" style="height:170px"><span class="tg">'+esc(o.tag)+'</span>صورة العقار</div><div class="bd">'
   +'<div class="t" style="font-size:14px">'+esc(o.t)+'</div><div class="s" style="margin-top:5px">'+esc(o.s)+'</div>'
   +'<div class="p" style="font-size:15px;margin-top:7px">'+esc(o.p)+'</div>'
   +'<div class="mut" style="margin-top:8px">الشركة: '+esc(own.name)+' · '+esc(own.act)+'</div></div></div>'
   +'<button class="btn gold" style="margin-top:11px" onclick="el(\'pick\').classList.add(\'hidden\');convert(\''+o.id+'\')">↩ حوّل لعميل في شيت '+esc(cs(CUR.co))+'</button>'
   +'<button class="btn ghost" style="margin-top:8px" onclick="el(\'pick\').classList.add(\'hidden\')">إغلاق</button></div>';
}
function openPick(id){
  var list=offsOf(id);
  el('pick').classList.remove('hidden');
  el('pick').innerHTML='<div class="in"><div class="between" style="margin-bottom:10px"><b class="kufi" style="font-size:14px">اختار عرض تشاركه</b><button class="ico ghost" onclick="el(\'pick\').classList.add(\'hidden\')">✕</button></div>'
   +list.map(function(o){return '<div class="off" onclick="share(\''+o.id+'\')"><div class="ph">صورة</div><div class="bd"><div class="t">'+esc(o.t)+'</div><div class="s">'+esc(o.s)+'</div><div class="p">'+o.p+'</div></div></div>'}).join('')
   +'<div class="mut" style="margin-top:10px;text-align:center">دوس على العرض ينزل في المحادثة</div></div>';
}
function share(oid){
  var ch=chatOf(CUR.co,CH.with); ch.msgs.push({w:'out',t:'العرض ده ممكن يهمك:',share:oid,tm:now()});
  save(); el('pick').classList.add('hidden'); go('chat',false);
}
function convert(oid){
  var o=DB.offs.filter(function(x){return x.id===oid})[0]; var me=co(CUR.co), you=co(CH.with);
  var ch=chatOf(CUR.co,CH.with);
  DB.cli.push({id:'k'+Date.now(),co:CUR.co,n:'عميل من '+you.name,ph:'—',want:o.t,bud:o.p,st:'new',note:'اتحول من محادثة '+you.name,rem:'متابعة بكرة',lc:'النهاردة '+now(),act:[{t:'اتحول من محادثة '+you.name,w:now()}]});
  DB.deals.push({id:'d'+Date.now(),co:CUR.co,client:'عميل من '+you.name,val:o.p,st:'new',when:'١٦ ديسمبر'});
  ch.msgs.push({w:'sys',t:'✓ اتسجلت صفقة — العميل في شيت '+cs(me.id)});
  ch.msgs.push({w:'in',t:'تمام، هكلّم العميل وأرد عليك.',tm:now()});
  save(); go('chat',false);
}
function renderAdmin(){
  var offN=DB.offs.length,cliN=DB.cli.length,dN=DB.deals.length;
  el('v-admin').innerHTML='<div class="card gold"><div class="kufi" style="font-size:13.5px;font-weight:900">👑 لوحة المالك — الشركات</div>'
   +'<div class="sts"><div><span>شركات</span><b>'+DB.cos.length+'</b></div><div><span>عملاء</span><b>'+cliN+'</b></div><div><span>صفقات</span><b>'+dN+'</b></div></div>'
   +'<div class="mut" style="margin-top:9px">الإدارة بتشوف الأرقام والنشاط — مش أسماء العملاء ولا محادثاتهم.</div></div>'
   +DB.cos.map(function(c){return '<div class="card" style="padding:11px"><div class="row"><div class="logo sm">'+c.ini+'</div><div style="flex:1;min-width:0"><div style="font-weight:900;font-size:12.5px">'+esc(c.name)+'</div>'
     +'<div class="mut" style="font-size:10px;margin-top:2px">'+offsOf(c.id).length+' معروض · '+cliOf(c.id).length+' عميل · '+dealsOf(c.id).length+' صفقة · '+c.last+'</div></div>'
     +'<button class="btn ghost tiny" style="width:auto;padding:6px 9px" onclick="toggleCo(\''+c.id+'\')">'+(c.st==='on'?'إيقاف':'تفعيل')+'</button></div></div>'}).join('')
   +'<div class="card"><div class="kufi" style="font-size:13px;font-weight:900;margin-bottom:6px">الصفقات</div>'
   +'<table class="tbl"><tbody>'+DB.deals.map(function(d){return '<tr><td><div style="font-weight:900;font-size:11.5px">'+esc(d.client)+'</div><div class="mut" style="font-size:10px">'+esc(co(d.co).name)+'</div></td><td style="color:var(--gold2);font-weight:900;white-space:nowrap">'+d.val+'</td><td><span class="pill '+ST[d.st][1]+'">'+ST[d.st][0]+'</span><div class="mut" style="font-size:9.5px;margin-top:3px">'+d.when+'</div></td></tr>'}).join('')+'</tbody></table></div>';
}
function toggleCo(id){var c=co(id);c.st=(c.st==='on')?'new':'on';save();renderAdmin()}
load();
DB.cli.forEach(function(k){
  if(k.serious==null) k.serious=(k.st==='neg'||k.st==='won')?'جاد':(k.st==='new'?'مش متأكد':'جاد');
  if(!k.owner) k.owner='بسنت';
  if(!k.proj) k.proj=k.want;
  if(!k.by) k.by='محمد علي';
  if(!k.notes) k.notes=[{t:k.note||'تواصل',at:k.lc||'—'}];
  if(!k.act) k.act=[{t:'اتضاف في الشيت',w:k.lc||'—'}];
});
save(); go('gate',false);
