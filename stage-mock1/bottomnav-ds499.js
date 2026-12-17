/* شريط سفلي ثابت + زر «سجل الآن» — ستيدج 499. بيستخدم دوال التطبيق الموجودة، مفيش وظيفة جديدة. */
(function () {
  'use strict';
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function go(fn) { try { if (typeof window[fn] === 'function') { window[fn](); return true; } } catch (e) {} return false; }
  function buildNav() {
    if (document.getElementById('dsBottomNav')) return;
    var nav = el('div', ''); nav.id = 'dsBottomNav';
    var items = [
      { k: 'home', ic: 'fa-house', t: 'الرئيسية', f: function () { go('switchTab') || 0; try { switchTab('latest'); window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {} } },
      { k: 'map', ic: 'fa-map-location-dot', t: 'الخريطة', f: function () { try { switchTab('citymap'); } catch (e) {} } },
      { k: 'add', ic: 'fa-circle-plus', t: 'أضف إعلان', mid: true, f: function () { go('openClientSubmitModal'); } },
      { k: 'news', ic: 'fa-bullhorn', t: 'الأخبار', f: function () { try { switchTab('news'); } catch (e) {} } },
      { k: 'chat', ic: 'fa-comments', t: 'تواصل معنا', f: function () {
          var f = document.getElementById('sc-fab'); if (f) { f.click(); return; }
          window.open('https://wa.me/201112303616', '_blank', 'noopener');
        } }
    ];
    items.forEach(function (it) {
      var b = el('button', it.mid ? 'ds-mid' : ''); b.type = 'button';
      b.innerHTML = '<i class="fa-solid ' + it.ic + '"></i><span>' + it.t + '</span>';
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
    host.appendChild(b);
  }
  function boot() { buildNav(); buildSignup(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.addEventListener('load', boot); setTimeout(boot, 1500); setTimeout(boot, 3500);
})();
