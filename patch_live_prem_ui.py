p='premium.js'
s=open(p,encoding='utf-8').read(); orig=s

WARN = ('<div style="background:#2a1f0a;border:1px solid #c9a24a66;border-radius:12px;padding:10px 12px;margin-bottom:10px;font-size:13.5px;line-height:1.75;color:#f3e6c8">'
        '<div style="font-weight:900;color:#e6c36a;margin-bottom:4px">قبل ما تدخل</div>'
        '<div>• الحساب مربوط بجهاز واحد. لو غيّرت الموبايل أو مسحت بيانات المتصفح، كلّم الإدارة على <span dir="ltr" style="font-weight:800">01112303616</span> لفك الربط.</div>'
        '<div>• ٥ محاولات باسورد غلط بتقفل الحساب ١٠ دقايق.</div>'
        '<div>• متشاركش بيانات الحساب؛ الدخول من جهاز تاني بيقفل الحساب.</div>'
        '</div>')

def rep(old,new,label):
    global s
    n=s.count(old)
    assert n==1, '%s count=%d'%(label,n)
    s=s.replace(old,new); print('ok:',label)

rep('<div style="font-weight:900;margin-bottom:6px">دخول المشتركين</div>', WARN+'<div style="font-weight:900;margin-bottom:6px">دخول المشتركين</div>','warning box')
rep('<button onclick="premLogin()"',
    ('<div id="pmLeft" style="margin-top:8px;font-size:13px;color:#cbd5e1;min-height:18px"></div>'
     '<label style="display:flex;align-items:center;gap:8px;margin-top:8px;font-size:13px;color:#cbd5e1;cursor:pointer">'
     '<input type="checkbox" id="pmRemember" style="width:17px;height:17px;accent-color:#c9a24a">تذكرني على هذا الجهاز ٣٠ يوم</label>'
     '<button onclick="premLogin()"'),'counter+remember ui')

helpers = r"""
  /* v240: تنبيه الجهاز + عدّاد محاولات في المتصفح + تذكرني (من غير أي تعديل على دوال السيرفر) */
  var PM_MAX_FAILS = 5, PM_LOCK_MS = 10 * 60 * 1000, PM_REMEMBER_DAYS = 30;
  function pmFails() { try { return JSON.parse(localStorage.getItem('prem_fails') || '{}') || {}; } catch (e) { return {}; } }
  function pmSetFails(o) { try { localStorage.setItem('prem_fails', JSON.stringify(o)); } catch (e) { } }
  function pmLockLeft() { var f = pmFails(); if (!f.last || (f.count || 0) < PM_MAX_FAILS) return 0; var l = (f.last + PM_LOCK_MS) - Date.now(); return l > 0 ? l : 0; }
  function pmShowLeft() {
    var e = document.getElementById('pmLeft'); if (!e) return;
    var left = pmLockLeft();
    if (left > 0) { e.style.color = '#fca5a5'; e.textContent = 'الحساب مقفول مؤقتًا — جرّب بعد ' + Math.ceil(left / 60000) + ' دقيقة'; return; }
    var n = PM_MAX_FAILS - (pmFails().count || 0); if (n < 0) n = 0;
    e.style.color = n <= 2 ? '#fca5a5' : '#cbd5e1';
    e.textContent = 'فاضل لك ' + n + ' محاولات في الجلسة دي';
  }
  function pmRememberOn() { var c = document.getElementById('pmRemember'); return !!(c && c.checked); }
  function pmPersist(t) {
    try {
      sessionStorage.setItem('prem_tok', t);
      if (pmRememberOn()) { localStorage.setItem('prem_tok', t); localStorage.setItem('prem_remember_until', String(Date.now() + PM_REMEMBER_DAYS * 864e5)); }
      else { localStorage.removeItem('prem_tok'); localStorage.removeItem('prem_remember_until'); }
    } catch (e) { }
  }
"""
rep("  window.premLogin = function () {", helpers+"  window.premLogin = function () {",'helpers')

rep("""    rpc('prem_login_v2', { p_username: u, p_password: p, p_device: dev() }).then(function (r) { if (r.error) { var e = new Error(ERR[r.error] || 'حصل خطأ'); e.code = r.error; throw e; } tok = r.token; offset = new Date(r.server_now).getTime() - Date.now(); try { sessionStorage.setItem('prem_tok', tok); localStorage.setItem('prem_tok', tok); } catch (e) { } return rpc('prem_me', { p_token: tok }); })""",
"""    var _left = pmLockLeft();
    if (_left > 0) { msg(''); pmShowLeft(); return; }
    rpc('prem_login_v2', { p_username: u, p_password: p, p_device: dev() }).then(function (r) {
      if (r.error) {
        if (r.error === 'BAD_LOGIN') { var f = pmFails(); f.count = (f.count || 0) + 1; f.last = Date.now(); pmSetFails(f); }
        else if (r.error === 'TOO_MANY_ATTEMPTS') { pmSetFails({ count: PM_MAX_FAILS, last: Date.now() }); }
        pmShowLeft();
        var e = new Error(ERR[r.error] || 'حصل خطأ'); e.code = r.error; throw e;
      }
      tok = r.token; offset = new Date(r.server_now).getTime() - Date.now();
      pmSetFails({ count: 0, last: 0 }); pmPersist(tok);
      return rpc('prem_me', { p_token: tok });
    })""",'login body')

rep("var _st = null; try { _st = localStorage.getItem('prem_tok') || sessionStorage.getItem('prem_tok'); } catch (e) { }",
    ("var _st = null; try { var _exp = Number(localStorage.getItem('prem_remember_until') || 0); "
     "if (_exp && _exp < Date.now()) { localStorage.removeItem('prem_tok'); localStorage.removeItem('prem_remember_until'); } "
     "_st = localStorage.getItem('prem_tok') || sessionStorage.getItem('prem_tok'); } catch (e) { }"),'remember expiry check')

rep("try { localStorage.setItem('prem_tok', tok); } catch (e) { } dash();",
    "try { if (localStorage.getItem('prem_remember_until')) localStorage.setItem('prem_remember_until', String(Date.now() + PM_REMEMBER_DAYS * 864e5)); } catch (e) { } dash();",'remember refresh on restore')

rep("localStorage.removeItem('prem_tok'); sessionStorage.removeItem('sohag_intro');",
    "localStorage.removeItem('prem_tok'); localStorage.removeItem('prem_remember_until'); sessionStorage.removeItem('sohag_intro');",'logout clears remember')

rep("  function landing() {", "  function landing() { setTimeout(pmShowLeft, 60);",'show counter on landing')

rep('<div style="display:flex;align-items:center;justify-content:space-between"><div style="font-weight:900;font-size:20px;color:#e6c36a;display:flex;align-items:center;gap:7px">',
    '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:nowrap"><div style="font-weight:900;font-size:20px;color:#e6c36a;display:flex;align-items:center;gap:7px;flex:0 0 auto;white-space:nowrap;min-width:max-content">','header title no-shrink')

open(p,'w',encoding='utf-8').write(s)
print('written, delta bytes', len(s)-len(orig))
