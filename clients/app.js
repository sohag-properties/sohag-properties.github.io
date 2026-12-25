/* «كروت العملاء» — سي آر إم المالك الشخصي. ستيدج. معزول تمامًا عن الشركات. */
(function(){
'use strict';
var SB='https://ddjdejmzuucdbsprigbz.supabase.co', KEY='sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
var DEMO=(/(^|\/)stage-mine(\/|$)/.test(location.pathname))&&/[?&]test=1(&|$)/.test(location.search);
var DK='mine_demo_v2', AK='mine_demo_appts_v2', MK='mine_demo_msgs_v2';
var TOK=DEMO?'demo':(localStorage.getItem('prem_tok')||'');
if(DEMO&&/[?&]reset=1/.test(location.search)){try{localStorage.removeItem(DK)}catch(e){}}
var OWNER='محمد علي';
var ORD=['new','talk','see','neg','won','lost'];
var ST={new:['جديد','p-new'],talk:['اتكلمنا','p-talk'],see:['معاينة','p-see'],neg:['تفاوض','p-neg'],won:['تم البيع','p-won'],lost:['مرفوض','p-lost']};
var A=[], D=[], CUR=null; window.V='list';
/* الحالة اللي بتتقرا/بتتكتب من onclick و oninput لازم تكون على window */
window.SQ=''; window.CH='all'; window.DELA={}; window.CSVROWS=null; window.CED=false; window.OFFC=false; window.APTF=false;

function el(id){return document.getElementById(id)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function ini(n){return (String(n||'').trim().charAt(0))||'؟'}
function digits(p){return String(p||'').replace(/\D/g,'')}
var WA_CC=['20','965','966','971','974','973','968','962','961','212','213','216','249','218'];
function waNum(p){var d=digits(p);if(!d)return '';d=d.replace(/^00/,'');if(d.charAt(0)==='0')return '20'+d.replace(/^0+/,'');for(var i=0;i<WA_CC.length;i++){if(d.indexOf(WA_CC[i])===0&&d.length>WA_CC[i].length+4)return d}return d}
function nowTxt(){var d=new Date();var h=d.getHours()%12||12;var m=('0'+d.getMinutes()).slice(-2);return h+':'+m+(d.getHours()<12?' ص':' م')}
function dateTxt(ts){if(!ts)return '';var d=new Date(ts);var mo=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];var h=d.getHours()%12||12;var m=('0'+d.getMinutes()).slice(-2);return d.getDate()+' '+mo[d.getMonth()]+' · '+h+':'+m+(d.getHours()<12?' ص':' م')}

function rpc(fn,body){
  if(DEMO) return demoRpc(fn,body);
  return fetch(SB+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify(body)})
    .then(function(r){return r.text().then(function(t){if(!r.ok){throw new Error(t||('HTTP '+r.status))}return t?JSON.parse(t):null})});
}
/* ---------- وضع التجربة (?test=1) — على الستيدج بس، مفيش أي لمس لقاعدة البيانات ---------- */
function demoAll(){try{return JSON.parse(localStorage.getItem(DK)||'[]')}catch(e){return []}}
function demoSaveAll(a){try{localStorage.setItem(DK,JSON.stringify(a))}catch(e){}}
function demoSeed(){
  var a=demoAll(); if(a.length)return a;
  var t=new Date(Date.now()-86400000).toISOString();
  a=[
    {id:'d1',name:'سامي إبراهيم',phone:'01001112223',phone2:'01555667788',wa:'01111222333',remind:true,remind_at:new Date(Date.now()+7200000).toISOString(),exec_state:'prog',job:'تاجر',want:'محل ٤٠م — المجاورة ٣٦',budget:'١٥٠٠٠٠٠',stage:'talk',serious:'جاد',owner_name:'محمد علي',project:'الإسكان العائلي ١',notes:[{t:'شاف المحل وعجبه، مستني السعر النهائي',at:'امبارح ٦:١٠ م'}],last_contact_at:t,last_contact_by:'محمد علي'},
    {id:'d2',name:'هدى محمد',phone:'01004445556',phone2:'',wa:'',remind:false,remind_at:null,exec_state:'none',want:'شقة ٩٠م',budget:'٢٠٠٠٠٠٠',stage:'see',serious:'جاد',owner_name:'محمد علي',project:'',notes:[{t:'ميعاد معاينة بكرة ٥ م',at:'النهاردة ١١:٢٠ ص'}],last_contact_at:new Date().toISOString(),last_contact_by:'محمد علي'},
    {id:'d3',name:'أحمد سعيد',phone:'01005553344',phone2:'',wa:'',remind:false,remind_at:null,exec_state:'done',job:'محاسب',want:'شقة ١٢٠م',budget:'٣٢٠٠٠٠٠',stage:'new',serious:'مش متأكد',owner_name:'محمد علي',project:'',notes:[],last_contact_at:null,last_contact_by:null}
  ];
  demoSaveAll(a); return a;
}
function demoA(){try{return JSON.parse(localStorage.getItem(AK)||'[]')}catch(e){return []}}
function demoAsave(a){try{localStorage.setItem(AK,JSON.stringify(a))}catch(e){}}
function demoM(){try{return JSON.parse(localStorage.getItem(MK)||'{}')}catch(e){return {}}}
function demoMsave(m){try{localStorage.setItem(MK,JSON.stringify(m))}catch(e){}}
function demoSeedA(){
  var a=demoA(); if(a.length)return a;
  var d0=new Date(); var t1=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate(),18,30).toISOString();
  var t2=new Date(d0.getTime()+86400000); t2.setHours(12,0,0,0);
  var t3=new Date(d0.getTime()-3600000).toISOString();
  a=[{id:'a1',client_id:'d1',at:t1,title:'معاينة محل المجاورة ٣٦',remind_min:60,done:false},
     {id:'a2',client_id:'d2',at:t2.toISOString(),title:'مكالمة سعر نهائي',remind_min:30,done:false},
     {id:'a3',client_id:'d3',at:t3,title:'متابعة أولى',remind_min:60,done:false}];
  demoAsave(a); return a;
}
function demoRpc(fn,body){
  if(fn==='owner_appts_list'){return Promise.resolve(demoSeedA())}
  if(fn==='owner_appt_save'){
    var a=demoSeedA(), p=body.p||{}, r;
    if(body.p_id){ a=a.map(function(x){if(x.id!==body.p_id)return x;var o=Object.assign({},x);for(var k in p){if(p[k]!==undefined&&p[k]!==null)o[k]=p[k]}return o}); r=a.filter(function(x){return x.id===body.p_id})[0] }
    else { r=Object.assign({id:'a'+Date.now(),remind_min:60,done:false},p); a.push(r) }
    demoAsave(a); return Promise.resolve(r);
  }
  if(fn==='owner_appt_del'){ demoAsave(demoSeedA().filter(function(x){return x.id!==body.p_id})); return Promise.resolve(true) }
  if(fn==='owner_msgs_list'){ var m=demoM(); return Promise.resolve(m[body.p_client]||[]) }
  if(fn==='owner_msg_send'){
    var m=demoM(); (m[body.p_client]=m[body.p_client]||[]).push({id:'m'+Date.now(),client_id:body.p_client,dir:body.p_dir||'out',body:body.p_body,at:new Date().toISOString()});
    demoMsave(m); return Promise.resolve(m[body.p_client].slice(-1)[0]);
  }
  var a=demoAll(), r=null;
  if(fn==='owner_clients_list'){return Promise.resolve(a.slice())}
  if(fn==='owner_client_save'){
    var p=body.p||{};
    if(body.p_id){ a=a.map(function(x){ if(x.id!==body.p_id)return x; var o=Object.assign({},x); for(var k in p){if(p[k]!==undefined&&p[k]!==null&&p[k]!=='')o[k]=p[k]} return o }); r=a.filter(function(x){return x.id===body.p_id})[0] }
    else { r=Object.assign({id:'d'+Date.now(),stage:'new',notes:[],owner_name:'محمد علي'},p); a.unshift(r) }
    demoSaveAll(a); return Promise.resolve(r);
  }
  if(fn==='owner_client_note'){
    a=a.map(function(x){ if(x.id!==body.p_id)return x; var o=Object.assign({},x); o.notes=[{t:body.p_text||'تواصل',at:nowTxt()}].concat(o.notes||[]); o.last_contact_at=new Date().toISOString(); o.last_contact_by=body.p_by||OWNER; return o });
    demoSaveAll(a); return Promise.resolve(a.filter(function(x){return x.id===body.p_id})[0]);
  }
  if(fn==='owner_client_del'){
    a=a.filter(function(x){return x.id!==body.p_id}); demoSaveAll(a); return Promise.resolve(true);
  }
  return Promise.resolve(null);
}
function load(){
  if(DEMO){D=demoSeed();A=demoSeedA();return Promise.resolve(D)}
  if(!TOK) return Promise.resolve([]);
  return rpc('owner_clients_list',{p_token:TOK}).then(function(l){D=Array.isArray(l)?l:[];
    return rpc('owner_appts_list',{p_token:TOK}).then(function(a){A=Array.isArray(a)?a:[];return D}).catch(function(){A=[];return D});});
}
function save(p){return rpc('owner_client_save',{p_token:TOK,p_id:p.id||null,p:p})}

/* ---------- rendering ---------- */
function render(){
  var a=el('app'); if(!a)return;
  if(!TOK){a.innerHTML='<div class="hd"><div class="logo">👤</div><div><div class="t">كروت العملاء</div><div class="s">سي آر إم خاص — مشاهدتك إنت بس</div></div><div></div></div>'
    +'<div class="card"><div class="mut">الصفحة دي بتقرا حسابك من التطبيق. سجّل دخولك من التطبيق الأول وبعدين افتح اللينك ده تاني.</div>'
    +'<a class="btn gold" style="display:block;text-align:center;text-decoration:none;margin-top:10px" href="/">افتح التطبيق</a></div>';return}
  if(V==='list')a.innerHTML=vList();
  else if(V==='card')a.innerHTML=vCard();
  else if(V==='add')a.innerHTML=vAdd();
  else if(V==='import')a.innerHTML=vImport();
  else if(V==='appts')a.innerHTML=vAppts();
  else if(V==='chat')a.innerHTML=vChat();
}
function hd(title,sub,back){
  return '<div class="hd"><div class="logo">👤</div><div style="flex:1"><div class="t">'+esc(title)+'</div><div class="s">'+esc(sub)+'</div></div>'
    +(back?'<button class="ico" onclick="'+(back==='list'?'go(\'list\')':'back()')+'" aria-label="رجوع">↩</button>':'<div style="width:42px"></div>')+'</div>';
}
function matches(k){if(CH!=='all'&&k.stage!==CH)return false;var q=String(SQ||'').trim();if(!q)return true;if((k.name||'').indexOf(q)>-1)return true;var dq=digits(q);if(!dq)return false;return digits(k.phone).indexOf(dq)>-1||digits(k.phone2).indexOf(dq)>-1||digits(k.wa).indexOf(dq)>-1}
function vList(){
  var list=D.filter(matches);
  var cnt={};ORD.forEach(function(s){cnt[s]=D.filter(function(k){return k.stage===s}).length});
  return hd('كروت العملاء',(DEMO?'وضع تجربة — بيانات وهمية · ':'')+D.length+' عميل')
   +'<div class="sticky"><button class="btn gold" onclick="go(\'add\')">+ إضافة عميل</button></div>'
   +'<button class="btn ghost" style="margin-bottom:10px;display:flex;align-items:center;justify-content:center;gap:8px" onclick="go(\'appts\')">📅 المواعيد'+(todayCount()?' <span class="pill p-neg" style="min-width:34px;min-height:26px;padding:4px 9px">'+todayCount()+' النهاردة</span>':'')+'</button>'
   +'<div class="card" style="padding:11px"><input class="inp" style="margin-top:0" placeholder="ابحث بالاسم أو الموبايل" value="'+esc(SQ)+'" oninput="SQ=this.value;renderList()">'
   +'<div class="chips" style="margin-top:9px">'
     +'<button class="chip '+(CH==='all'?'on':'')+'" onclick="CH=\'all\';renderList()">الكل '+D.length+'</button>'
     +ORD.map(function(s){return '<button class="chip '+(CH===s?'on':'')+'" onclick="CH=\''+s+'\';renderList()">'+ST[s][0]+' '+cnt[s]+'</button>'}).join('')
   +'</div></div>'
   +'<div id="lst">'+cards(list)+'</div>'
   +'<div class="two" style="margin-top:6px"><button class="btn ghost" onclick="go(\'import\')">رفع شيت</button><button class="btn ghost" onclick="pickContacts()">من جهات الاتصال</button></div>'
   +'<div style="text-align:center;margin-top:12px"><a href="/index.html" style="color:#93a7c2;font-size:11.5px;text-decoration:none">رجوع للبروفايل</a></div>';
}
function cards(list){
  if(!list.length)return '<div class="card empty">مفيش عملاء هنا لسه.<br><span class="mut">ابدأ بإضافة عميل أو ارفع شيت عملاءك.</span></div>';
  return list.map(function(k){
    return '<div class="pc" onclick="openClient(\''+k.id+'\')">'
     +'<div class="pc-top"><span class="pc-av">'+esc(ini(k.name))+'</span>'
     +'<div style="flex:1;min-width:0"><div class="pc-n">'+esc(k.name)+'</div><div class="pc-sub">'+(k.job?esc(k.job)+' · ':'')+esc(k.want||'مفيش طلب مسجل')+'</div></div>'
     +'<span class="pill '+ST[k.stage][1]+'">'+ST[k.stage][0]+'</span></div>'
     +'<div class="pc-row"><span class="pc-ph" dir="ltr">'+esc(k.phone||'—')+'</span><span style="display:flex;align-items:center;gap:8px"><span class="mut">'+esc(k.last_contact_at?dateTxt(k.last_contact_at):'مفيش تواصل مسجّل')+'</span>'
     +'<button class="chip" style="min-width:52px;min-height:34px;'+(DELA[k.id]?'background:#2c1216;border-color:#6b2530;color:#f28b93':'')+'" onclick="event.stopPropagation();delClient(\''+k.id+'\')">'+(DELA[k.id]?'تأكيد؟':'🗑')+'</button></span></div>'
     +'</div>';
  }).join('');
}
function renderList(){var l=el('lst');if(l)l.innerHTML=cards(D.filter(matches))}
function cur(){return D.filter(function(x){return x.id===CUR})[0]}
function dtLocal(iso){if(!iso)return '';var d=new Date(iso);if(isNaN(d.getTime()))return '';function p(n){return ('0'+n).slice(-2)}return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes())}
var EX={none:'لسه متنفذش',prog:'جاري التنفيذ',done:'اتنفذ',no:'مش عايز'};
function exTxt(v){return EX[v]||EX.none}
/* اقتراح عقارات من إعلانات التطبيق على طلب العميل — عرض بس، مفيش إرسال تلقائي */
var PROP_CACHE=null, PROP_BUSY=false;
function ar2en(t){return String(t||'').replace(/[٠-٩]/g,function(d){return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))})}
function loadProps(cb){
  if(PROP_CACHE){cb(PROP_CACHE);return}
  if(PROP_BUSY){setTimeout(function(){loadProps(cb)},300);return}
  PROP_BUSY=true;
  fetch(SB+'/rest/v1/public_kv?key=eq.abuelhamd_properties&select=value',{headers:{apikey:KEY,Authorization:'Bearer '+KEY}})
    .then(function(r){return r.json()})
    .then(function(j){var v=j&&j[0]&&j[0].value;PROP_CACHE=Array.isArray(v)?v:(v&&Array.isArray(v.items)?v.items:[]);PROP_BUSY=false;cb(PROP_CACHE)})
    .catch(function(){PROP_BUSY=false;cb([])});
}
function wantNum(k){var t=ar2en(k.want||'');var m=t.match(/(\d{2,4})\s*(?:م|متر|م٢|م2)/);return m?Number(m[1]):0}
function budgetNum(k){var t=ar2en(k.budget||'').replace(/[^0-9]/g,'');return t?Number(t):0}
/* نوع الطلب — فلتر صارم: عميل طالب محل مايشوفش أرض */
var TYPES=[{k:'محل',w:['محل','محلات','تجاري','تجارية','بدروم']},{k:'شقة',w:['شقة','شقق','سكني','سكنية','وحدة']},{k:'أرض',w:['أرض','ارض','أراضي','اراضي','قطعة','فدان']},{k:'منزل',w:['منزل','بيت','فيلا','فيلات','عائلي','دورين']},{k:'مكتب',w:['مكتب','إداري','اداري']},{k:'مخزن',w:['مخزن','مخازن','مصنع']}];
function wantType(k){
  var t=ar2en(k.want||'');
  for(var i=0;i<TYPES.length;i++){var T=TYPES[i];for(var j=0;j<T.w.length;j++){if(t.indexOf(T.w[j])>-1)return T.k}}
  return '';
}
function itemType(p){
  var h=(p.title||'')+' '+(p.subcategory||'')+' '+(p.location||'')+' '+(p.category||'');
  for(var i=0;i<TYPES.length;i++){var T=TYPES[i];for(var j=0;j<T.w.length;j++){if(h.indexOf(T.w[j])>-1)return T.k}}
  return '';
}
function suggest(k,cb){
  if(DEMO){return cb([],'demo')}
  var typ=wantType(k);
  if(!typ){return cb([],'notype')}
  loadProps(function(list){
    if(!list||!list.length)return cb([],'empty');
    var area=wantNum(k), bud=budgetNum(k);
    var out=list.filter(function(p){
      return p && !p.hidden && !p.sold && itemType(p)===typ;
    }).map(function(p){
      var pa=Number(ar2en(p.area||0))||0, pr=Number(ar2en(p.totalPrice||0))||0;
      var da=(area&&pa)?Math.abs(pa-area)/area:9, db=(bud&&pr)?Math.abs(pr-bud)/bud:9;
      var why=[];
      if(pa&&area&&da<=0.2)why.push(pa+' م² قريبة من طلبه');
      if(pr&&bud&&pr<=bud*1.05)why.push('داخل ميزانيته');
      if(!why.length)why.push('نفس النوع ('+typ+')');
      return {p:p,da:da,db:db,why:why.join(' · ')};
    }).sort(function(a,b){ return (a.da-b.da)||(a.db-b.db) }).slice(0,3);
    cb(out,typ);
  });
}
function suggestBox(k){
  return '<div class="card" id="sgBox"><div class="mut" style="margin-bottom:6px">عقارات مقترحة على طلبه (من إعلانات التطبيق)</div><div id="sgList" class="mut">بيدوّر…</div></div>';
}
function fillSuggest(k){
  var box=document.getElementById('sgList'); if(!box)return;
  suggest(k,function(list,why){
    var b=document.getElementById('sgList'); if(!b)return;
    if(why==='notype'){b.innerHTML='<div class="mut">حدّد نوع الطلب (شقة/محل/أرض/منزل) في «مطلوب» عشان أقترح.</div>';return}
    if(!list.length){b.innerHTML='<div class="mut">مفيش إعلان من نفس النوع مطابق لطلبه دلوقتي.</div>';return}
    b.innerHTML=list.map(function(x){
      var p=x.p;
      var t=(p.title||'').slice(0,60), a=p.area?(' · '+p.area+' م²'):'', pr=p.totalPrice?(' · '+Number(p.totalPrice).toLocaleString('en-US')+' ج.م'):'';
      var txt='عرض لـ '+(k.name||'العميل')+':\n'+t+a+pr;
      return '<div class="note"><span style="line-height:1.7"><b>'+esc(t)+'</b><div class="mut">'+esc(a+pr)+'</div><div class="mut" style="color:#e8b64c;font-size:10.5px;margin-top:2px">'+esc(x.why)+'</div></span>'
        +'<a class="chip" style="min-height:32px;text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/'+waNum(k.wa||k.phone2||k.phone)+'?text='+encodeURIComponent(txt)+'">ابعته</a></div>';
    }).join('');
  });
}
function vCard(){
  var k=cur(); if(!k)return vList();
  var notes=(k.notes||[]).slice(0,8);
  return hd('كارت العميل','بياناته ونشاطه','list')
   +'<div class="card"><div style="display:flex;align-items:center;gap:10px">'
     +'<span class="pc-av" style="width:52px;height:52px;font-size:20px">'+esc(ini(k.name))+'</span>'
     +'<div style="flex:1;min-width:0"><div class="kufi" style="font-weight:900;font-size:17px">'+esc(k.name)+'</div>'+(k.job?'<div class="mut" style="margin-top:2px">'+esc(k.job)+'</div>':'')+'</div>'
     +'<button class="ico" onclick="CED=!CED;render()" aria-label="تعديل">✎</button></div></div>'
   +(CED?'<div class="card"><b class="kufi" style="font-size:12.5px">تعديل البيانات</b>'
     +'<input id="en" class="inp" value="'+esc(k.name)+'" placeholder="الاسم"><input id="ej" class="inp" value="'+esc(k.job||'')+'" placeholder="المهنة">'
     +'<input id="ep" class="inp" dir="ltr" value="'+esc(k.phone||'')+'" placeholder="الموبايل الأساسي">'
     +'<input id="ep2" class="inp" dir="ltr" value="'+esc(k.phone2||'')+'" placeholder="تليفون إضافي (اختياري)">'
     +'<input id="ewa" class="inp" dir="ltr" value="'+esc(k.wa||'')+'" placeholder="رقم واتساب المراسلة (لو مختلف)">'
     +'<select id="eex" class="inp">'+Object.keys(EX).map(function(x){return '<option value="'+x+'"'+((k.exec_state||'none')===x?' selected':'')+'>حالة التنفيذ: '+EX[x]+'</option>'}).join('')+'</select>'
     +'<label class="fldrow" style="cursor:pointer;gap:8px"><span class="k">محتاج تذكير</span><span class="v"><input id="erm" type="checkbox" '+(k.remind?'checked':'')+' style="width:20px;height:20px;accent-color:#e8b64c"></span></label>'
     +'<input id="erat" class="inp" type="datetime-local" value="'+esc(dtLocal(k.remind_at))+'">'
     +'<input id="ew" class="inp" value="'+esc(k.want||'')+'" placeholder="مطلوب"><input id="eb" class="inp" value="'+esc(k.budget||'')+'" placeholder="الميزانية">'
     +'<input id="es" class="inp" value="'+esc(k.serious||'')+'" placeholder="الجدية"><input id="eo" class="inp" value="'+esc(k.owner_name||'')+'" placeholder="المسؤول">'
     +'<input id="epj" class="inp" value="'+esc(k.project||'')+'" placeholder="المشروع / الوحدة">'
     +'<div class="two" style="margin-top:9px"><button class="btn ghost" onclick="CED=false;render()">إلغاء</button><button class="btn gold" onclick="saveClient()">حفظ</button></div></div>':'')
   +'<div class="two">'
     +'<a class="btn gold" style="display:flex;align-items:center;justify-content:center;gap:7px;text-decoration:none" href="tel:+'+waNum(k.phone)+'">📞 اتصال</a>'
     +'<a class="btn ghost" style="display:flex;align-items:center;justify-content:center;gap:7px;text-decoration:none;background:#0f2a1c;border-color:#1f5c3a;color:#6ee7a8" target="_blank" rel="noopener" href="'+waHref(k,'hello')+'">💬 واتساب</a>'
   +'</div>'
   +'<button class="btn" style="margin-bottom:10px;background:#12203a;border:1px solid #2a4a7a;color:#8fb4ea" onclick="OFFC=!OFFC;render()">📤 إرسال عرض / عرض سعر</button>'
   +'<div class="two" style="margin-bottom:10px"><button class="btn ghost" onclick="openApptForm()">📅 ميعاد جديد</button><button class="btn ghost" onclick="openChat()">💬 شات</button></div>'
   +(APTF?'<div class="card"><div class="mut" style="margin-bottom:6px">ميعاد جديد</div>'
      +'<input id="at" class="inp" type="datetime-local"><input id="att" class="inp" placeholder="عنوان الميعاد (مثال: معاينة شقة)">'
      +'<select id="arm" class="inp"><option value="60">تنبيه قبلها بساعة</option><option value="30">نص ساعة</option><option value="120">ساعتين</option><option value="1440">يوم</option><option value="0">وقت الميعاد بس</option></select>'
      +'<div class="two" style="margin-top:9px"><button class="btn ghost" onclick="APTF=false;render()">إلغاء</button><button class="btn gold" onclick="saveAppt()">حفظ الميعاد</button></div></div>':'')
   +(A.filter(function(x){return x.client_id===k.id&&!x.done}).length?'<div class="card"><div class="mut" style="margin-bottom:6px">مواعيده</div>'
      +A.filter(function(x){return x.client_id===k.id&&!x.done}).sort(function(a,b){return new Date(a.at)-new Date(b.at)}).map(function(x){return '<div class="note"><span style="font-weight:800">'+esc(x.title||'ميعاد')+'<div class="mut" style="margin-top:2px">'+esc(apptTxt(x.at))+'</div></span><span><button class="chip" style="min-height:30px" onclick="apptDone(\''+x.id+'\')">تم</button><button class="chip" style="min-height:30px;margin-inline-start:6px;background:#2c1216;border-color:#6b2530;color:#f28b93" onclick="apptDel(\''+x.id+'\')">🗑</button></span></div>'}).join('')+'</div>':'')
   +'<div class="card"><div class="mut" style="margin-bottom:7px">مطلوب</div><div style="font-weight:900;font-size:13px;line-height:1.8">'+esc(k.want||'مفيش طلب مسجل')+'</div></div>'
   + (k.want?suggestBox(k):'')
   +'<div class="card"><div class="mut" style="margin-bottom:4px">بيانات التواصل</div>'
     +'<div class="fldrow"><span class="k">الموبايل الأساسي</span><span class="v" dir="ltr">'+esc(k.phone||'غير محدد')+'</span></div>'
     +'<div class="fldrow"><span class="k">تليفون إضافي</span><span class="v" dir="ltr">'+esc(k.phone2||'غير محدد')+'</span></div>'
     +'<div class="fldrow" style="border-bottom:0"><span class="k">واتساب المراسلة</span><span class="v" dir="ltr">'+esc(k.wa||k.phone2||k.phone||'غير محدد')+'</span></div></div>'
   +'<div class="card"><div class="mut" style="margin-bottom:4px">بيانات العميل</div>'
     +'<div class="fldrow"><span class="k">ميعاده الجاي</span><span class="v">'+(nextAppt(k.id)?esc(apptTxt(nextAppt(k.id).at))+'<div class="mut" style="margin-top:2px">'+esc(nextAppt(k.id).title||'')+'</div>':'غير محدد')+'</span></div>'
     +'<div class="fldrow"><span class="k">الحالة</span><span class="v"><span class="pill '+ST[k.stage][1]+'">'+ST[k.stage][0]+'</span></span></div>'
     +row('الجدية',k.serious)+row('المسؤول',k.owner_name||OWNER)+row('المشروع / الوحدة',k.project)
     +'<div class="fldrow"><span class="k">اتنفذ اللي عايزه؟</span><span class="v">'+esc(exTxt(k.exec_state))+'</span></div>'
     +'<div class="fldrow"><span class="k">التذكير</span><span class="v">'+(k.remind?('مفعّل'+(k.remind_at?' · '+esc(apptTxt(k.remind_at)):'')):'مقفول (مفيش إشعارات)')+'</span></div>'
     +'<div class="fldrow"><span class="k">آخر متابعة</span><span class="v">'+esc(k.last_contact_at?dateTxt(k.last_contact_at):'غير محدد')+(k.last_contact_by?' · '+esc(k.last_contact_by):'')+'</span></div>'
   +'</div>'
   +'<div class="card"><div class="mut" style="margin-bottom:4px">المرحلة</div><div class="chips">'
     +ORD.map(function(s){return '<button class="chip '+(k.stage===s?'on':'')+'" onclick="setStage(\''+s+'\')">'+ST[s][0]+'</button>'}).join('')
   +'</div></div>'
   +'<div class="card"><div class="mut" style="margin-bottom:6px">حالة التواصل</div>'
     +'<textarea id="nt" class="inp" placeholder="اللي جرى في التواصل (اختياري)"></textarea>'
     +'<button class="btn" style="margin-top:8px;background:#1f9d5b;color:#fff" onclick="logTouch()">سجّل تواصل</button>'
     +'<div class="mut" style="margin:12px 0 4px">الملاحظات</div>'
     +(notes.length?notes.map(function(n){return '<div class="note"><span style="font-weight:700;line-height:1.7">'+esc(n.t||n.text)+'</span><span class="mut" style="white-space:nowrap">'+esc(n.at)+'</span></div>'}).join(''):'<div class="mut">مفيش ملاحظات مسجلة</div>')
   +'</div>'
   +(OFFC?'<div class="card"><div class="mut" style="margin-bottom:6px">عرض / عرض سعر</div><textarea id="ot" class="inp" placeholder="اكتب العرض">'+esc(offerText(k))+'</textarea>'
       +'<div class="two" style="margin-top:9px"><button class="btn ghost" onclick="OFFC=false;render()">إغلاق</button><button class="btn gold" onclick="sendOffer()">ابعته واتساب</button></div></div>':'')
   +'<button class="btn ghost" onclick="go(\'list\')">رجوع للعملاء</button>';
}
function row(k,v){return '<div class="fldrow"><span class="k">'+k+'</span><span class="v">'+esc(v||'غير محدد')+'</span></div>'}
function nextAppt(id){var n=A.filter(function(x){return x.client_id===id&&!x.done&&new Date(x.at)>=new Date()}).sort(function(a,b){return new Date(a.at)-new Date(b.at)});return n[0]}
function todayCount(){var d=new Date();return A.filter(function(x){return !x.done&&sameDay(new Date(x.at),d)}).length}
function sameDay(a,b){return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate()}
function apptTxt(iso){var d=new Date(iso);var mo=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];var h=d.getHours()%12||12;var m=('0'+d.getMinutes()).slice(-2);return d.getDate()+' '+mo[d.getMonth()]+' · '+h+':'+m+(d.getHours()<12?' ص':' م')}
function apptBucket(iso){var d=new Date(iso),n=new Date();if(sameDay(d,n))return 'today';var t=new Date(n.getTime()+86400000);if(sameDay(d,t))return 'tom';if(d<n)return 'late';return 'next'}
function clientName(id){var k=D.filter(function(x){return x.id===id})[0];return k?k.name:'—'}
function vAppts(){
  var open=A.filter(function(x){return !x.done}).sort(function(a,b){return new Date(a.at)-new Date(b.at)});
  var g={today:[],tom:[],late:[],next:[]};
  open.forEach(function(x){g[apptBucket(x.at)].push(x)});
  function blk(t,arr){
    if(!arr.length)return '';
    return '<div class="card"><div class="mut" style="margin-bottom:6px">'+t+' ('+arr.length+')</div>'
      +arr.map(function(x){return '<div class="note" onclick="openClient(\''+x.client_id+'\')" style="cursor:pointer">'
        +'<span style="font-weight:800">'+esc(x.title||'ميعاد')+'<div class="mut" style="margin-top:2px">'+esc(clientName(x.client_id))+'</div></span>'
        +'<span class="mut" style="white-space:nowrap;text-align:left">'+esc(apptTxt(x.at))+'<div style="margin-top:3px"><button class="chip" style="min-height:30px" onclick="event.stopPropagation();apptDone(\''+x.id+'\')">تم</button></div></span></div>'}).join('')
      +'</div>';
  }
  return hd('المواعيد','النهاردة '+g.today.length+' · بكرة '+g.tom.length,'list')
    +blk('النهاردة',g.today)+blk('بكرة',g.tom)+blk('متأخرة',g.late)+blk('بعد كده',g.next)
    +(open.length?'':'<div class="card empty">مفيش مواعيد مسجلة.<br><span class="mut">افتح كارت عميل وضيف ميعاد.</span></div>');
}
function vChat(){
  var k=cur(); if(!k)return vList();
  var M=(window.__M||[]);
  return hd('شات · '+k.name,'كل الرسايل مع العميل','card')
   +'<div class="card" style="min-height:220px;display:flex;flex-direction:column;gap:8px">'
   +(M.length?M.map(function(m){var out=m.dir!=='in';return '<div style="max-width:84%;'+(out?'align-self:flex-start;background:#1a2536;border:1px solid #2a3450':'align-self:flex-end;background:#2a2110;border:1px solid #6b5215')+';border-radius:13px;padding:9px 11px;font-size:12.5px;line-height:1.7">'+esc(m.body)+'<div class="mut" style="margin-top:4px;font-size:10px">'+esc(apptTxt(m.at))+'</div></div>'}).join(''):'<div class="mut" style="text-align:center;padding:30px 0">مفيش رسايل لسه</div>')
   +'</div>'
   +'<div class="card"><textarea id="mb" class="inp" placeholder="اكتب رسالة للعميل"></textarea>'
   +'<div class="two" style="margin-top:9px"><button class="btn ghost" onclick="sendWa()">واتساب</button><button class="btn gold" onclick="sendMsg()">حفظ في الشات</button></div></div>'
   +'<button class="btn ghost" onclick="go(\'card\')">رجوع للكارت</button>';
}
function vAdd(){
  return hd('عميل جديد','إضافة يدوية','list')
   +'<div class="card"><input id="nn" class="inp" placeholder="الاسم *"><input id="np" class="inp" dir="ltr" placeholder="الموبايل">'
   +'<input id="np2" class="inp" dir="ltr" placeholder="تليفون إضافي (اختياري)"><input id="np3" class="inp" dir="ltr" placeholder="رقم واتساب المراسلة (لو مختلف)"><input id="nj" class="inp" placeholder="المهنة">'
   +'<input id="nw" class="inp" placeholder="مطلوب (مثال: شقة ١٠٠م — المجاورة ٣٦)"><input id="nb" class="inp" placeholder="الميزانية">'
   +'<input id="ns" class="inp" placeholder="الجدية"><input id="npj" class="inp" placeholder="المشروع / الوحدة">'
   +'<input id="no" class="inp" placeholder="أول ملاحظة (اختياري)"></div>'
   +'<div class="two"><button class="btn ghost" onclick="go(\'list\')">إلغاء</button><button class="btn gold" onclick="addClient()">حفظ</button></div>';
}
function vImport(){
  var prev='';
  if(CSVROWS){
    var good=CSVROWS.filter(function(r){return !r.err}).length, bad=CSVROWS.length-good;
    prev='<div class="card"><div class="mut">معاينة: '+CSVROWS.length+' صف — <span class="ok">'+good+' تمام</span>'+(bad?' · <span class="bad">'+bad+' فيه مشكلة</span>':'')+'</div>'
      +'<div style="overflow:auto;margin-top:8px"><table><tr><th>#</th><th>الاسم</th><th>الموبايل</th><th>الطلب</th><th>الحالة</th></tr>'
      +CSVROWS.slice(0,50).map(function(r,i){return '<tr><td>'+(i+1)+'</td><td>'+esc(r.name||'—')+'</td><td dir="ltr">'+esc(r.phone||'—')+'</td><td>'+esc((r.want||'—').slice(0,28))+'</td><td>'+(r.err?'<span class="bad">'+esc(r.err)+'</span>':'<span class="ok">تمام</span>')+'</td></tr>'}).join('')
      +'</table></div>'+(CSVROWS.length>50?'<div class="mut" style="margin-top:6px">معروض أول ٥٠ صف بس.</div>':'')
      +'<button class="btn gold" style="margin-top:10px" onclick="doImport()">استورد '+good+' عميل</button></div>';
  }
  return hd('رفع شيت','Excel أو CSV','list')
   +'<div class="card"><div class="mut" style="line-height:1.9">١. نزّل القالب، املا الأعمدة، واحفظه CSV.<br>٢. ارفعه هنا وشوف المعاينة.<br>٣. الصفوف اللي فيها مشكلة مش هتتحفظ، وهتظهرلك بالسبب.</div>'
   +'<button class="btn ghost" style="margin-top:10px" onclick="dlTemplate()">نزّل القالب</button>'
   +'<label class="btn ghost" style="display:flex;align-items:center;justify-content:center;gap:8px;margin-top:9px;cursor:pointer">📄 اختار ملف الشيت<input id="f" type="file" accept=".csv,text/csv,text/plain" style="display:none" onchange="readCsv(this)"></label>'
   +'</div>'+prev;
}
/* ---------- actions ---------- */
function pushNav(v,c){try{history.pushState({v:v,cur:c||null},'')}catch(e){}}
window.go=function(v){V=v;if(v!=='card'&&v!=='chat')CUR=null;pushNav(v,CUR);window.scrollTo(0,0);render()};
window.openClient=function(id){CUR=id;V='card';CED=false;OFFC=false;pushNav('card',id);window.scrollTo(0,0);render()};
window.back=function(){try{history.back()}catch(e){V='list';render()}};
window.renderList=renderList;
window.addClient=function(){
  var n=el('nn').value.trim(); if(!n){alert('اكتب اسم العميل');return}
  var p={name:n,phone:el('np').value.trim(),phone2:el('np2').value.trim(),wa:el('np3').value.trim(),job:el('nj').value.trim(),want:el('nw').value.trim(),budget:el('nb').value.trim(),serious:el('ns').value.trim(),project:el('npj').value.trim(),stage:'new',source:'manual',owner_name:OWNER};
  var no=el('no').value.trim(); if(no){p.notes=[{t:no,at:nowTxt()}];p.last_contact_at=new Date().toISOString();p.last_contact_by=OWNER}
  save(p).then(function(r){return load().then(function(){if(r&&r.id){CUR=r.id;V='card'}else{V='list'}render()})}).catch(function(e){alert('مش اتحفظ: '+e.message)});
};
window.saveClient=function(){
  var k=cur(); if(!k)return;
  if(el('erm')&&el('erm').checked&&!el('erat').value){alert('حدّد ميعاد التذكير الأول، أو اقفل «محتاج تذكير»');return}
  save({id:k.id,name:el('en').value.trim()||k.name,job:el('ej').value.trim(),phone:el('ep').value.trim(),phone2:el('ep2').value.trim(),wa:el('ewa').value.trim(),want:el('ew').value.trim(),budget:el('eb').value.trim(),serious:el('es').value.trim(),owner_name:el('eo').value.trim(),project:el('epj').value.trim(),stage:k.stage,exec_state:el('eex').value,remind:el('erm').checked,remind_at:(el('erm').checked&&el('erat').value)?new Date(el('erat').value).toISOString():null})
    .then(function(){return load()}).then(function(){CED=false;render()}).catch(function(e){alert('مش اتحفظ: '+e.message)});
};
window.setStage=function(s){
  var k=cur(); if(!k)return;
  save({id:k.id,stage:s}).then(load).then(function(){render()}).catch(function(e){alert('مش اتحفظ: '+e.message)});
};
window.logTouch=function(){
  var k=cur(); if(!k)return;
  var t=(el('nt')&&el('nt').value.trim())||'تواصل';
  rpc('owner_client_note',{p_token:TOK,p_id:k.id,p_text:t,p_by:OWNER}).then(load).then(function(){render()}).catch(function(e){alert('مش اتحفظ: '+e.message)});
};
function helloText(k){return 'السلام عليكم '+(k.name||'')+'، معك '+OWNER+' — سوهاج الجديدة.'+(k.want?'\nبخصوص: '+k.want:'')}
function offerText(k){return 'عرض لـ '+(k.name||'العميل')+':\n'+(k.project?'📍 '+k.project+'\n':'')+(k.want?'🏠 '+k.want+'\n':'')+(k.budget?'💰 '+k.budget:'')}
function waHref(k,mode){
  var t=mode==='offer'?offerText(k):helloText(k);
  return 'https://wa.me/'+waNum(k.wa||k.phone2||k.phone)+'?text='+encodeURIComponent(t);
}
window.copyOffer=function(){var t=el('ot').value;try{navigator.clipboard.writeText(t)}catch(e){}alert('اتنسخ')};
window.sendOffer=function(){
  var k=cur(); var t=el('ot').value||offerText(k);
  window.open('https://wa.me/'+waNum(k.wa||k.phone2||k.phone)+'?text='+encodeURIComponent(t),'_blank');
  rpc('owner_client_note',{p_token:TOK,p_id:k.id,p_text:'اتبعتله عرض: '+(t.split('\n')[0]||''),p_by:OWNER}).then(load).then(function(){render()}).catch(function(){});
};
window.openApptForm=function(){APTF=!APTF;render()};
window.saveAppt=function(){
  var k=cur(); if(!k)return;
  var v=el('at').value; if(!v){alert('اختار التاريخ والوقت');return}
  var iso=new Date(v).toISOString();
  rpc('owner_appt_save',{p_token:TOK,p_id:null,p:{client_id:k.id,at:iso,title:el('att').value.trim()||'ميعاد',remind_min:Number(el('arm').value||60)}})
    .then(load).then(function(){APTF=false;render()}).catch(function(e){alert('مش اتحفظ: '+e.message)});
};
window.apptDone=function(id){
  rpc('owner_appt_save',{p_token:TOK,p_id:id,p:{done:true}}).then(load).then(function(){render()}).catch(function(e){alert(e.message)});
};
window.apptDel=function(id){
  rpc('owner_appt_del',{p_token:TOK,p_id:id}).then(load).then(function(){render()}).catch(function(e){alert(e.message)});
};
window.openChat=function(){
  var k=cur(); if(!k)return;
  rpc('owner_msgs_list',{p_token:TOK,p_client:k.id}).then(function(m){window.__M=Array.isArray(m)?m:[];V='chat';window.scrollTo(0,0);render()});
};
window.sendMsg=function(){
  var k=cur(); if(!k)return;
  var b=(el('mb')&&el('mb').value.trim()); if(!b)return;
  rpc('owner_msg_send',{p_token:TOK,p_client:k.id,p_body:b,p_dir:'out'}).then(function(){return rpc('owner_msgs_list',{p_token:TOK,p_client:k.id})})
    .then(function(m){window.__M=m||[];load().then(function(){render()})}).catch(function(e){alert('مش اتبعت: '+e.message)});
};
window.sendWa=function(){
  var k=cur(); if(!k)return;
  var b=(el('mb')&&el('mb').value.trim())||helloText(k);
  window.open('https://wa.me/'+waNum(k.wa||k.phone2||k.phone)+'?text='+encodeURIComponent(b),'_blank');
};
window.delClient=function(id){
  if(!DELA[id]){DELA[id]=1;renderList();setTimeout(function(){delete DELA[id];if(V==='list')renderList()},4000);return}
  delete DELA[id];
  rpc('owner_client_del',{p_token:TOK,p_id:id}).then(load).then(function(){if(CUR===id){CUR=null;V='list'}render()}).catch(function(e){alert('مش اتحذف: '+e.message)});
};
window.pickContacts=function(){
  if(!navigator.contacts||!navigator.contacts.select){alert('جهات الاتصال متاحة من متصفح الموبايل (كروم على أندرويد) — من الكمبيوتر ارفع شيت بدلها.');return}
  navigator.contacts.select(['name','tel'],{multiple:true}).then(function(rows){
    var ps=rows.map(function(r){return {name:(r.name&&r.name[0])||'بدون اسم',phone:(r.tel&&r.tel[0])||'',stage:'new',source:'contacts'}}).filter(function(p){return p.phone});
    if(!ps.length){alert('مفيش أرقام في اللي اخترته');return}
    var i=0; (function next(){ if(i>=ps.length){load().then(function(){alert('اتضاف '+ps.length+' عميل');render()});return } save(ps[i++]).then(next).catch(next) })();
  }).catch(function(){});
};
/* ---------- CSV ---------- */
var MAP={name:['الاسم','اسم','name','client'],phone:['الموبايل','موبايل','رقم','phone','mobile','tel'],phone2:['واتساب','whatsapp'],job:['المهنة','وظيفة','job'],want:['مطلوب','الطلب','طلب','want','request'],budget:['الميزانية','ميزانية','budget'],stage:['المرحلة','مرحلة','stage'],serious:['الجدية','جدية','serious'],project:['المشروع','مشروع','project'],notes:['ملاحظات','ملاحظة','notes']};
function norm(h){return String(h||'').replace(/\s+/g,'').toLowerCase()}
function pick(row,keys){for(var i=0;i<keys.length;i++){var k=norm(keys[i]);for(var h in row){if(norm(h)===k)return String(row[h]||'').trim()}}return ''}
function parseCsv(txt){
  txt=txt.replace(/^\uFEFF/,''); var rows=[],row=[],f='',q=false,i=0;
  while(i<txt.length){var c=txt[i];
    if(q){ if(c==='"'){ if(txt[i+1]==='"'){f+='"';i++} else q=false } else f+=c }
    else { if(c==='"')q=true; else if(c===','){row.push(f);f=''} else if(c==='\n'){row.push(f);rows.push(row);row=[];f=''} else if(c!=='\r')f+=c }
    i++}
  if(f||row.length){row.push(f);rows.push(row)}
  return rows.filter(function(r){return r.join('').trim()!==''});
}
window.readCsv=function(inp){
  var f=inp.files&&inp.files[0]; if(!f)return;
  var rd=new FileReader();
  rd.onload=function(){
    var rows=parseCsv(String(rd.result||'')); if(rows.length<2){alert('الملف فاضي أو مفيهوش صفوف');return}
    var head=rows[0], out=[];
    for(var i=1;i<rows.length;i++){
      var o={}; head.forEach(function(h,j){o[h]=rows[i][j]});
      var rec={name:pick(o,MAP.name),phone:pick(o,MAP.phone),phone2:pick(o,MAP.phone2),job:pick(o,MAP.job),want:pick(o,MAP.want),budget:pick(o,MAP.budget),project:pick(o,MAP.project),serious:pick(o,MAP.serious),stage:pick(o,MAP.stage),notes:pick(o,MAP.notes)};
      rec.err='';
      if(!rec.name)rec.err='مفيش اسم';
      else if(rec.phone&&digits(rec.phone).length<8)rec.err='رقم الموبايل ناقص';
      var sv=String(rec.stage||'').trim();
      rec.stage=ORD.filter(function(s){return ST[s][0]===sv})[0]||'new';
      out.push(rec);
    }
    CSVROWS=out; render();
  };
  rd.readAsText(f,'utf-8');
};
window.dlTemplate=function(){
  var head=['الاسم','الموبايل','واتساب','المهنة','مطلوب','الميزانية','المرحلة','الجدية','المشروع','ملاحظات'];
  var ex=['محمد أحمد','01000000000','','محاسب','شقة ١٠٠م — المجاورة ٣٦','٢٬٥٠٠٬٠٠٠','جديد','جاد','الإسكان العائلي ١','عايز تقسيط'];
  var csv='\uFEFF'+head.join(',')+'\n'+ex.join(',')+'\n';
  var a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})); a.download='قالب-عملاء.csv'; a.click();
};
window.doImport=function(){
  var good=CSVROWS.filter(function(r){return !r.err});
  if(!good.length){alert('مفيش صفوف سليمة');return}
  var i=0,ok=0,fail=[];
  (function next(){
    if(i>=good.length){ load().then(function(){CSVROWS=null;alert('اتحفظ '+ok+' عميل'+(fail.length?' — فشل '+fail.length:'')+'');go('list')});return }
    var r=good[i++];
    var p={name:r.name,phone:r.phone,phone2:r.phone2,job:r.job,want:r.want,budget:r.budget,project:r.project,serious:r.serious,stage:r.stage,source:'sheet'};
    if(r.notes){p.notes=[{t:r.notes,at:nowTxt()}];p.last_contact_at=new Date().toISOString();p.last_contact_by=OWNER}
    save(p).then(function(){ok++;next()}).catch(function(e){fail.push(r.name+': '+e.message);next()});
  })();
};
window.render=render;
var __origRender=render;
render=function(){__origRender();try{var kk=cur();if(V==='card'&&kk&&kk.want)fillSuggest(kk)}catch(e){}};
window.render=render;
/* رجوع خطوة واحدة + استرجاع الشاشة بعد الخروج من التطبيق */
try{history.replaceState({v:'list'},'')}catch(e){}
window.addEventListener('popstate',function(ev){var st=ev&&ev.state;if(!st||!st.v)return;V=st.v;CUR=st.cur||null;CED=false;OFFC=false;APTF=false;try{window.scrollTo(0,st.y||0)}catch(e){}render()});
(function(){var K='mine_ui_v1';
 function save(){try{localStorage.setItem(K,JSON.stringify({v:V,cur:CUR,y:window.scrollY||0,ts:Date.now()}))}catch(e){}}
 window.addEventListener('scroll',function(){clearTimeout(window.__mt);window.__mt=setTimeout(save,300)},{passive:true});
 document.addEventListener('visibilitychange',function(){if(document.hidden)save()});
 window.addEventListener('pagehide',save);
 window.addEventListener('pageshow',function(){try{var s=JSON.parse(localStorage.getItem(K)||'null');if(!s||!s.v||Date.now()-(s.ts||0)>7200000)return;if(s.v!=='list'){V=s.v;CUR=s.cur||null;render();setTimeout(function(){try{window.scrollTo(0,s.y||0)}catch(e){}} ,200)}}catch(e){}});
})();

load().then(function(){render()}).catch(function(){render()});
})();
