/* ٦١٥: (١) فلتر ظاهر بدل المخفي (٢) شيل المكرر من درج «الأقسام والبحث» (٣) أيقونة «تواصل معنا» في الهيدر */
(function () {
  'use strict';
  window.__updateFilterBar = function (q, sub, st) {
    try {
      var bar = document.getElementById('activeFilterBar');
      if (!bar) return;
      var bits = [];
      var inp = document.getElementById('searchInput');
      if (q) bits.push('بحث: «' + String((inp && inp.value) || '').trim() + '»');
      if (sub) bits.push('تصنيف: ' + sub);
      if (st) bits.push(st === 'available' ? 'متاح' : 'مباع');
      if (window.__compFilter) bits.push('كمبوند: ' + window.__compFilter);
      if (bits.length) {
        var t = document.getElementById('activeFilterText');
        if (t) t.textContent = 'فلتر شغّال — ' + bits.join(' · ');
        bar.style.display = 'flex';
      } else {
        bar.style.display = 'none';
      }
    } catch (e) {}
  };
  function refreshBar() {
    try {
      var s = document.getElementById('searchInput');
      var sb = document.getElementById('filterSubcat');
      var st = document.getElementById('filterStatus');
      window.__updateFilterBar(String((s && s.value) || '').trim().toLowerCase(), (sb && sb.value) || '', (st && st.value) || '');
    } catch (e) {}
  }
  function clearRestored() {
    try {
      var s = document.getElementById('searchInput');
      if (s && s.value) { s.value = ''; if (typeof handleSearchFilter === 'function') handleSearchFilter(); }
    } catch (e) {}
  }
  function pruneDrawer() {
    try {
      var d = document.querySelector('header nav') || document.getElementById('flexibleMenuDrawer');
      if (!d) return;
      var RE = /selectSectionFromDrawer\('(citymap|news|videos)'\)|switchTab\('(citymap|news|videos)'\)/;
      var bs = d.querySelectorAll('button');
      for (var i = 0; i < bs.length; i++) {
        if (RE.test(bs[i].getAttribute('onclick') || '')) bs[i].style.setProperty('display', 'none', 'important');
      }
    } catch (e) {}
  }
  /* ٦٤٠: الهيدر يرجع زي التصميم بالظبط — مفيش صف «سجل الآن/تسجيل الدخول» */
  function stripAuthRow() {
    try {
      var row = document.getElementById('dsAuthRow'); if (row) row.remove();
      var sb = document.getElementById('dsSignupBtn'); if (sb) sb.remove();
    } catch (e) {}
  }
  /* ٦٤٣: كارت الإشعارات ما يمنعش الدوس على اللي تحته (زرار الزووم مثلًا) */
  function unblockBanner() {
    try {
      var w = document.getElementById('shPushAsk');
      if (!w) return;
      w.style.pointerEvents = 'none';
      var kids = w.querySelectorAll('button,a');
      for (var i = 0; i < kids.length; i++) kids[i].style.pointerEvents = 'auto';
    } catch (e) {}
  }
  /* ٦٤٣: تاب «فيديوهات تهمك» ينزل على القسم زي تاب الأخبار */
  function wireVideosScroll() {
    try {
      var nav = document.getElementById('dsBottomNav');
      if (!nav || nav.dataset.vidsWired === '1') return;
      nav.dataset.vidsWired = '1';
      nav.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('button') : null;
        if (!b || !/فيديوهات/.test(b.textContent || '')) return;
        setTimeout(function () {
          try {
            var sec = document.getElementById('videosSection');
            if (sec && getComputedStyle(sec).display !== 'none') sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } catch (e) {}
        }, 350);
      }, true);
    } catch (e) {}
  }
  /* ٦٦١: «تواصل معنا» رجعت كمدخل في درج «الأقسام والبحث» — نفس وظيفتها القديمة بالظبط */
  function addContactEntry() {
    try {
      var d = document.getElementById('flexibleMenuDrawer');
      if (!d || document.getElementById('dsContactBtn')) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.id = 'dsContactBtn';
      b.className = 'bg-navy-800 hover:bg-emerald-500 hover:text-navy-950 text-emerald-300 px-3 py-2.5 rounded-xl flex items-center gap-1.5 font-black text-xs w-full justify-center mt-2';
      b.innerHTML = '<i class="fa-brands fa-whatsapp"></i> تواصل معنا';
      b.onclick = function () {
        var f = document.getElementById('sc-fab');
        if (f) { f.click(); return; }
        window.open('https://wa.me/201112303616', '_blank', 'noopener');
      };
      /* نحطه جوه شبكة الأقسام الظاهرة نفسها (حاوية كروت الأقسام) */
      var ref = null;
      var cands = d.querySelectorAll('button[onclick*="selectSectionFromDrawer"], button[onclick*="wsOpen"]');
      for (var i = 0; i < cands.length; i++) {
        var rr = cands[i].getBoundingClientRect();
        if (rr.width > 0 && rr.height > 0) { ref = cands[i]; break; }
      }
      var host = (ref && ref.parentElement) ? ref.parentElement : (d.querySelector('.max-w-7xl') || d);
      b.className = 'bg-emerald-600/20 hover:bg-emerald-500 hover:text-navy-950 text-emerald-300 border border-emerald-400/50 px-3 py-2.5 rounded-xl flex items-center gap-1.5 font-black text-xs justify-center';
      /* ٦٧٣: آخر حاجة في الدرج خالص + رقم التليفون جنبه وقابل للدوس */
      var wrap = document.getElementById('dsContactWrap');
      if (!wrap) {
        wrap = document.createElement('div');
        wrap.id = 'dsContactWrap';
        wrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;margin-top:8px';
        var tel = document.createElement('a');
        tel.href = 'tel:01112303616';
        tel.textContent = '01112303616';
        tel.setAttribute('dir', 'ltr');
        tel.style.cssText = 'display:block;text-align:center;color:#E6C36A;font:900 13px Cairo,sans-serif;letter-spacing:.5px;text-decoration:none;white-space:nowrap;direction:ltr';
        wrap.appendChild(b);
        wrap.appendChild(tel);
      }
      var drawerInner = d.querySelector('.max-w-7xl') || d;
      drawerInner.appendChild(wrap);
    } catch (e) {}
  }
  /* الدرج بيتبني عند الفتح — فبنضيف المدخل بعد كل فتحة */
  function hookDrawer() {
    try {
      if (window.__dsContactHooked) return;
      var orig = window.toggleFlexibleMenuDrawer;
      if (typeof orig === 'function') {
        window.toggleFlexibleMenuDrawer = function () {
          var r = orig.apply(this, arguments);
          setTimeout(addContactEntry, 80);
          setTimeout(addContactEntry, 400);
          return r;
        };
        window.__dsContactHooked = true;
      }
    } catch (e) {}
  }
  function go() { clearRestored(); pruneDrawer(); refreshBar(); stripAuthRow(); unblockBanner(); wireVideosScroll(); hookDrawer(); addContactEntry(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  [500, 1200, 2500, 5000, 8000].forEach(function (t) { setTimeout(go, t); });
  document.addEventListener('input', function (e) { if (e && e.target && e.target.id === 'searchInput') refreshBar(); }, true);
})();
