/* Map data loader: city-map vector data is served by a rate-limited database function, not by public files. */
(function(){
  var URL_='https://ddjdejmzuucdbsprigbz.supabase.co', KEY='sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE'; window.__SPK=KEY;
  window.SPMapGet=function(u){
    var m=/([^\/]+)\.json(\?.*)?$/.exec(String(u)); if(!m) return Promise.reject(new Error('bad key'));
    return fetch(URL_+'/rest/v1/rpc/map_get',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify({p_key:m[1]})})
      .then(function(r){ if(!r.ok) throw new Error('map '+r.status); return r.json(); })
      .then(function(d){ if(d===null) throw new Error('nokey'); return d; });
  };
})();

/* Plot-level zone data (adz): served only to a signed-in admin (cloud login). Same-tab session is reused; otherwise a sign-in box appears. */
(function(){
  var URL_='https://ddjdejmzuucdbsprigbz.supabase.co', KEY=window.__SPK, SK='abuelhamd_cloud_auth', EMAIL='admin@sohag-new.app';
  if(window.__mgrOk!==1){try{sessionStorage.removeItem(SK);}catch(e){}} /* admin session never survives a page load: the password is asked again every time */
  function getA(){try{return JSON.parse(sessionStorage.getItem(SK)||'null');}catch(e){return null;}}
  function setA(a){try{sessionStorage.setItem(SK,JSON.stringify(a));}catch(e){}}
  function auth(grant,body){return fetch(URL_+'/auth/v1/token?grant_type='+grant,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){if(!r.ok)throw new Error('auth '+r.status);return r.json();}).then(function(d){var a={access_token:d.access_token,refresh_token:d.refresh_token,expires_at:Date.now()+(d.expires_in||3600)*1000};setA(a);return a;});}
  function ask(){return new Promise(function(res,rej){
    var d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:2147483647;background:rgba(5,10,20,.96);display:flex;align-items:center;justify-content:center;direction:rtl;font-family:Cairo,sans-serif;padding:20px';
    d.innerHTML='<div style="background:#0b1626;border:1px solid #c9a24a;border-radius:16px;padding:20px;max-width:340px;width:100%;color:#fff;text-align:center"><div style="font-weight:900;color:#e6c36a;font-size:18px;margin-bottom:6px">تسجيل دخول الإدارة</div><div style="font-size:13px;color:#cbd5e1;margin-bottom:10px">بيانات القطع للإدارة فقط. اكتب باسورد السحابة.</div><input id="spAdP" type="password" autocomplete="current-password" style="width:100%;padding:10px;border-radius:10px;border:1px solid #334;background:#10203a;color:#fff;margin-bottom:8px"><div id="spAdE" style="color:#f87171;font-size:12px;min-height:16px"></div><button id="spAdG" style="background:#e6c36a;color:#0b1626;font-weight:900;border:0;border-radius:12px;padding:10px 26px;margin:4px">دخول</button><button id="spAdX" style="background:transparent;color:#94a3b8;border:0;padding:10px">إلغاء</button></div>';
    document.body.appendChild(d);
    d.querySelector('#spAdX').onclick=function(){d.remove();rej(new Error('login cancelled'));};
    d.querySelector('#spAdG').onclick=function(){var p=d.querySelector('#spAdP').value;auth('password',{email:EMAIL,password:p}).then(function(a){d.remove();res(a.access_token);}).catch(function(){d.querySelector('#spAdE').textContent='الباسورد غلط';});};
  });}
  function tok(){var a=getA();
    if(a&&a.access_token&&a.expires_at-60000>Date.now())return Promise.resolve(a.access_token);
    if(a&&a.refresh_token)return auth('refresh_token',{refresh_token:a.refresh_token}).then(function(x){return x.access_token;}).catch(ask);
    return ask();}
  window.SPAdminToken=tok; window.SPAdminHas=function(){var a=getA();return !!(a&&a.refresh_token);};
  var P=null;
  window.SPAdz=function(){ if(P)return P; P=tok().then(function(t){return fetch(URL_+'/rest/v1/rpc/adz_get',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:'{}'});}).then(function(r){if(!r.ok)throw new Error('adz '+r.status);return r.json();}).catch(function(e){P=null;throw e;}); return P; };
})();
