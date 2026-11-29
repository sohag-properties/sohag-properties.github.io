/* Hidden admin entry inside the regular app. Nothing is added to the page until the owner taps the logo 7 times and signs in with the cloud password. */
(function(){
  var taps=0,t0=0,box=null;
  function css(){if(document.getElementById('spAdmCss'))return;var s=document.createElement('style');s.id='spAdmCss';s.textContent='#spAdmFab{position:fixed;left:10px;top:70px;z-index:99990;background:#059669;color:#fff;font-weight:900;font-size:13px;border:0;border-radius:999px;padding:9px 14px;box-shadow:0 4px 14px #0008;font-family:Cairo,sans-serif}#spAdmMenu{position:fixed;left:10px;top:112px;z-index:99991;background:#0b1626;border:1px solid #c9a24a;border-radius:14px;padding:8px;min-width:210px;direction:rtl;font-family:Cairo,sans-serif;box-shadow:0 8px 24px #000a}#spAdmMenu button,#spAdmMenu a{display:block;width:100%;text-align:right;color:#fff;background:#13233b;border:1px solid #c9a24a44;border-radius:10px;padding:11px 12px;margin:5px 0;font-weight:800;font-size:14px;text-decoration:none}#spAdmMenu .first{background:#059669;border-color:#059669}';document.head.appendChild(s);}
  function frameBox(){
    var o=document.getElementById('spAdmPanel');
    if(!o){o=document.createElement('div');o.id='spAdmPanel';o.style.cssText='position:fixed;inset:0;z-index:99995;background:#0b1626;display:flex;flex-direction:column';
      o.innerHTML='<div style="display:flex;align-items:center;gap:10px;padding:8px 12px;background:#0f1d33;border-bottom:1px solid #c9a24a55"><button type="button" id="spAdmBack" style="background:#1d3354;color:#e6c36a;font-weight:800;border:1px solid #c9a24a66;border-radius:10px;padding:7px 12px;font-family:Cairo,sans-serif">⬅ رجوع للتطبيق</button><b style="color:#e6c36a;font-family:Cairo,sans-serif">لوحة النشر</b></div><iframe id="spAdmFrame" style="flex:1;border:0;width:100%" src="../panel/index.html?embed=1"></iframe>';
      document.body.appendChild(o);o.querySelector('#spAdmBack').onclick=function(){o.style.display='none';};}
    o.style.display='flex';
  }
  function menu(){
    if(document.getElementById('spAdmMenu')){document.getElementById('spAdmMenu').remove();return;}
    var m=document.createElement('div');m.id='spAdmMenu';
    m.innerHTML='<button type="button" class="first" id="spM1">📢 لوحة النشر (صور وبوستات)</button><a href="../stage-mgr-v7c4/" target="_blank">⚙️ صفحة الإدارة الكاملة</a><button type="button" id="spM3">🚪 خروج الإدارة</button>';
    document.body.appendChild(m);
    m.querySelector('#spM1').onclick=function(){m.remove();frameBox();};
    m.querySelector('#spM3').onclick=function(){try{sessionStorage.removeItem('abuelhamd_cloud_auth');}catch(e){}window.__spAdminOk=false;m.remove();var f=document.getElementById('spAdmFab');if(f)f.remove();var p=document.getElementById('spAdmPanel');if(p)p.remove();};
  }
  function show(){window.__spAdminOk=true;css();if(document.getElementById('spAdmFab'))return;var b=document.createElement('button');b.id='spAdmFab';b.type='button';b.textContent='🛠 الإدارة';b.onclick=menu;document.body.appendChild(b);}
  function login(){ if(!window.SPAdminToken)return; window.SPAdminToken().then(function(){show();menu();}).catch(function(){}); }
  function bind(){
    var b=document.querySelector('button[onclick="handleAppLogoAdminTrigger()"]'); if(!b)return false;
    b.addEventListener('click',function(){var n=Date.now();if(n-t0>4000)taps=0;t0=n;taps++;if(taps>=7){taps=0;login();}},true);
    return true;}
  window.addEventListener('load',function(){var k=0,iv=setInterval(function(){if(bind()||++k>20)clearInterval(iv);},400);
    if(window.SPAdminHas&&window.SPAdminHas())show();});
})();
