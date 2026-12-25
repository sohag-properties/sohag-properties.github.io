/* ============================================================
   تخطيط الرئيسية — ستيدج فقط (v495)
   طلب المالك ١٦ ديسمبر (فويس ٧:١٨–٧:٢٠ م):
   ١) زرار «أضف عقارك للبيع» اللي فوق ينزل البانر السفلي.
   ٢) أيقونات فوق أصغر وبمساحة رأسية أقل.
   ٣) شريط «الذهبية» يصغر ويهدى.
   ٤) البلوكات الكبيرة (وحدات سكنية بالتقسيط + الشركات) تنزل البانر السفلي.
   مفيش شريط عائم — المالك لسه مختارش أزراره.
   ============================================================ */
(function () {
  'use strict';
  function txt(el) { return (el && (el.textContent || el.innerText) || '').replace(/\s+/g, ' ').trim(); }
  function findBtn(label, root) {
    var scope = (root || document).querySelectorAll('button');
    for (var i = 0; i < scope.length; i++) {
      var el = scope[i];
      if (txt(el).indexOf(label) !== 0) continue;
      var r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return el;   /* الظاهر بس — فيه نسخ مخفية بنفس النص */
    }
    return null;
  }
  function css() {
    var st = document.createElement('style');
    st.textContent = [
      /* ٢) الأيقونات فوق أصغر */
      'header > div{padding-top:6px!important;padding-bottom:6px!important}',
      'header h1{font-size:15px!important;line-height:1.1!important}',
      'header p{font-size:10px!important}',
      'header .flex.flex-wrap{gap:6px!important}',
      /* ٣) الذهبي أهدى وأصغر */
      '#premBtn{height:44px!important;min-height:44px!important;font-size:11px!important;padding:0 10px!important;box-shadow:none!important}',
      '#premBtn i{font-size:15px!important}',
      /* ١+٤) البانر السفلي */
      '#bottomBar{z-index:60!important;pointer-events:auto!important;height:auto!important;min-height:60px;padding:6px 8px calc(6px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:6px;flex-wrap:nowrap;overflow-x:auto}',
      '#bottomBar .bb-add{flex:0 0 auto;display:flex;align-items:center;justify-content:center;gap:6px;min-height:48px;padding:0 14px;border-radius:14px;font-weight:900;font-size:12px;background:linear-gradient(90deg,#EAB308,#F5D77A);color:#0b1626}',
      '#bottomBar .bb-chip{flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:center;gap:5px;min-height:48px;padding:0 8px;border-radius:14px;font-weight:900;font-size:11px;background:#16243a;color:#F5D77A;border:1px solid rgba(234,179,8,.45);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      'body{padding-bottom:84px!important}','main{padding-bottom:84px!important}','#propertiesGrid{padding-bottom:8px!important}',
      'header span.bg-red-500{display:none!important}',
      '#sc-fab{bottom:78px!important}',
      '#nightDayFab{bottom:78px!important}'
    ].join('\n');
    document.head.appendChild(st);
  }
  function hideAll(label) {
    var hdr = document.querySelector('header') || document.body;
    var bs = hdr.querySelectorAll('button,div,a');
    for (var i = 0; i < bs.length; i++) {
      var el = bs[i];
      if (txt(el).indexOf(label) !== 0) continue;
      if (el.querySelector('button,div,a')) continue;      /* الأب مش الطفل */
      el.style.setProperty('display', 'none', 'important');
    }
  }
  function tidyBits() {
    /* شارة «تجريبية» بتقع على البانر — تتشال من الشاشة (الستيدج معروف) */
    var all = document.querySelectorAll('body *');
    for (var i = 0; i < all.length; i++) {
      var e = all[i];
      if (e.children.length) continue;
      var t = (e.textContent || '').trim();
      if (t.indexOf('تجريبية') > -1) {
        var host = e.closest('[style*="fixed"],[class*="fixed"]') || e.parentElement;
        if (host) host.style.setProperty('display', 'none', 'important');
      }
    }
    /* النقطة الحمرا على «الذهبية» — أي عنصر صغير جدًا وخلفيته حمرا في الهيدر */
    var hdr = document.querySelector('header');
    if (hdr) {
      var hs = hdr.querySelectorAll('span,div,i');
      for (var j = 0; j < hs.length; j++) {
        var q = hs[j].getBoundingClientRect();
        if (q.width > 0 && q.width <= 16 && q.height <= 16) {
          var bg = getComputedStyle(hs[j]).backgroundColor || '';
          var mm = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
          if (mm && +mm[1] > 180 && +mm[2] < 90 && +mm[3] < 90) hs[j].style.setProperty('display', 'none', 'important');
        }
      }
    }
  }
  function shrinkGold() {
    var b = document.getElementById('premBtn');
    if (!b) return;
    b.style.setProperty('height', '44px', 'important');
    b.style.setProperty('min-height', '44px', 'important');
    b.style.setProperty('padding', '0 10px', 'important');
    b.style.setProperty('font-size', '11px', 'important');
    b.style.setProperty('box-shadow', 'none', 'important');
    var ic = b.querySelector('i');
    if (ic) ic.style.setProperty('font-size', '15px', 'important');
  }
  function build() {
    var bar = document.getElementById('bottomBar');
    if (!bar || bar.children.length >= 3) return;
    var addBtn = findBtn('أضف عقارك للبيع') || bar.querySelector('.bb-add');
    var big1 = document.getElementById('instTopBtn') || findBtn('وحدات سكنية بالتقسيط');
    var big2 = document.getElementById('coBtn') || findBtn('الشركات');
    if (!addBtn) return;

    /* ١) الزرار ينزل البانر — نفس العنصر ونفس الهاندلر */
    addBtn.classList.remove('bg-gradient-to-l', 'from-gold-500', 'to-gold-400');
    addBtn.className = 'bb-add';
    addBtn.innerHTML = '<i class="fa-solid fa-house-medical"></i><span>أضف عقارك</span>';
    if (addBtn.parentElement !== bar) bar.appendChild(addBtn);

    /* ٤) البلوكين الكبار ينزلوا كشرائح مضغوطة */
    [big1, big2].forEach(function (b, i) {
      if (!b) return;
      var label = i === 0 ? 'وحدات بالتقسيط' : 'الشركات';
      var icon = i === 0 ? 'fa-building-columns' : 'fa-building';
      var handler = b.getAttribute('onclick') || '';
      if (bar.querySelector('[data-chip="' + i + '"]')) return;
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'bb-chip';
      chip.setAttribute('data-chip', String(i));
      chip.innerHTML = '<i class="fa-solid ' + icon + '"></i><span>' + label + '</span>';
      if (handler) chip.setAttribute('onclick', handler);
      bar.appendChild(chip);
      b.style.display = 'none';
    });
    hideAll('وحدات سكنية بالتقسيط');
    hideAll('الشركات');
    shrinkGold();

  }
  function boot() {
    css();
    build();
    setTimeout(build, 900);      /* التطبيق بيرسم بعد التحميل، فالزرار ممكن يكون لسه 0×0 */
    setTimeout(build, 2200);
    setTimeout(function(){ build(); shrinkGold(); tidyBits(); }, 3600);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.__homeLayoutRebuild = function () { var b = document.getElementById('bottomBar'); if (b) b.removeAttribute('data-built'); build(); };
})();
