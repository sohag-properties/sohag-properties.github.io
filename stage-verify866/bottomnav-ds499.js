/* شريط سفلي ثابت + زر «سجل الآن» — ستيدج 499. بيستخدم دوال التطبيق الموجودة، مفيش وظيفة جديدة. */
(function () {
  'use strict';
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function go(fn) { try { if (typeof window[fn] === 'function') { window[fn](); return true; } } catch (e) {} return false; }
  function buildNav() {
    if (document.getElementById('dsBottomNav')) return;
    var nav = el('div', ''); nav.id = 'dsBottomNav';
    var items = [
      /* 913: أيقونة الرئيسية تفتح بوابة المدن (قرار المالك) */
      { ic: 'fa-house', t: 'الرئيسية', f: function () { try { if (typeof window.__stageGateShow === 'function') { window.__stageGateShow(); return; } switchTab('latest'); window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {} } },
      { ic: 'fa-location-dot', t: 'الخريطة', f: function () { try { switchTab('citymap'); } catch (e) {} } },
      { ic: 'fa-pen-to-square', t: 'أضف إعلان', mid: true, f: function () { go('openClientSubmitModal'); } },
      { ic: 'fa-bullhorn', t: 'الأخبار', f: function () { try { switchTab('news'); } catch (e) {} } },
      /* ٦١٥: «تواصل معنا» انتقلت لأيقونة في الهيدر — التاب الخامس بقى «فيديوهات تهمك» */
      { ic: 'fa-video', t: 'فيديوهات تهمك', f: function () {
          try { switchTab('videos'); window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
        } }
    ];
    items.forEach(function (it) {
      var b = el('button', it.mid ? 'ds-mid' : ''); b.type = 'button';
      b.innerHTML = '<i class="' + (it.brand ? 'fa-brands' : 'fa-solid') + ' ' + it.ic + '"></i><span>' + it.t + '</span>';
      b.onclick = it.f; nav.appendChild(b);
    });
    document.body.appendChild(nav);
  }
  function buildSignup() {
    if (document.getElementById('dsSignupBtn')) return;
    var host = document.querySelector('header .flex.items-center.gap-2\\.5') || document.querySelector('header');
    if (!host) return;
    var b = el('button', '', '<i class="fa-solid fa-user-plus"></i> سجل الآن'); b.id = 'dsSignupBtn'; b.type = 'button';
    b.onclick = function () {
      var m = document.getElementById('dsSignupModal');
      if (!m) {
        m = el('div', ''); m.id = 'dsSignupModal';
        m.innerHTML = '<div class="box"><h3>إنشاء حساب جديد</h3>' +
          '<p class="note">التسجيل هيتفتح مع تحديث الحسابات — البيانات تحت للعرض بس ومش بتتحفظ.</p>' +
          '<input placeholder="الاسم بالكامل" disabled><input placeholder="رقم التليفون" disabled>' +
          '<input placeholder="اسم المستخدم" disabled><input placeholder="الإيميل" disabled>' +
          '<input placeholder="كلمة السر" type="password" disabled>' +
          '<div class="row"><button type="button" class="close">إغلاق</button>' +
          '<button type="button" class="send" disabled style="opacity:.6">إنشاء الحساب (قريبًا)</button></div></div>';
        document.body.appendChild(m);
        m.querySelector('.close').onclick = function () { m.classList.remove('on'); };
        m.onclick = function (e) { if (e.target === m) m.classList.remove('on'); };
      }
      m.classList.add('on');
    };
    var grid = document.querySelector('.ic-actions');
    var row = document.createElement('div');
    row.id = 'dsAuthRow';
    row.style.cssText = 'display:flex;gap:8px;width:100%;margin-top:2px';
    var login = document.createElement('button');
    login.type = 'button';
    login.id = 'dsLoginBtn';
    login.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> تسجيل الدخول';
    login.onclick = function () {
      var m = document.getElementById('dsLoginModal');
      if (!m) {
        m = document.createElement('div');
        m.id = 'dsLoginModal';
        m.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl';
        m.innerHTML = '<div style="width:100%;max-width:420px;background:#0b1626;border:1px solid #D4AF37;border-radius:18px;padding:16px;color:#e2e8f0">' +
          '<h3 style="color:#E6C36A;font-size:15px;font-weight:900;margin-bottom:4px">تسجيل الدخول</h3>' +
          '<p style="font-size:11px;color:#94a3b8;font-weight:700;margin-bottom:10px">للدخول هيتفتح مع تحديث الحسابات — البيانات تحت للعرض بس.</p>' +
          '<input placeholder="الإيميل أو اسم المستخدم" disabled style="width:100%;min-height:44px;margin-bottom:8px;padding:0 12px;border-radius:12px;border:1px solid #334155;background:#0f1f35;color:#fff;font-size:13px">' +
          '<input placeholder="كلمة السر" type="password" disabled style="width:100%;min-height:44px;margin-bottom:8px;padding:0 12px;border-radius:12px;border:1px solid #334155;background:#0f1f35;color:#fff;font-size:13px">' +
          '<div style="display:flex;gap:8px;margin-top:4px">' +
          '<button type="button" id="dsLoginClose" style="flex:1;min-height:44px;border-radius:12px;border:0;background:#1f2d3d;color:#e2e8f0;font-size:13px;font-weight:900">إغلاق</button>' +
          '<button type="button" disabled style="flex:1;min-height:44px;border-radius:12px;border:0;background:#D4AF37;color:#0b1626;font-size:13px;font-weight:900;opacity:.6">دخول (قريبًا)</button>' +
          '</div></div>';
        document.body.appendChild(m);
        m.querySelector('#dsLoginClose').onclick = function () { m.remove(); };
        m.onclick = function (e) { if (e.target === m) m.remove(); };
      }
    };
    login.style.cssText = 'flex:1;min-height:46px;border-radius:12px;border:1px solid #D4AF37;background:transparent;color:#E6C36A;font-size:12px;font-weight:900;font-family:inherit;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px';
    b.style.cssText = 'flex:1;min-height:46px;border-radius:12px;border:0;background:#D4AF37;color:#0b1626;font-size:12px;font-weight:900;font-family:inherit;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px';
    row.appendChild(b); row.appendChild(login);
    (grid || host).appendChild(row);
  }
  function boot() { buildNav(); } /* ٦٤٠: صف «سجل الآن/تسجيل الدخول» مش جزء من تصميم الهيدر — اتشال من الستيدج */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.addEventListener('load', boot); setTimeout(boot, 1500); setTimeout(boot, 3500);
})();
