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
  /* ٦٧٩: «تواصل معنا» في الهيدر الرئيسي قصاد اللوجو واسم التطبيق — عنصر واحد: واتساب + رقم قابل للدوس */
  function addContactEntry() {
    try {
      if (document.getElementById('dsContactWrap')) return;
      var hdr = document.querySelector('header .max-w-7xl');
      if (!hdr) return;
      var logoBox = hdr.firstElementChild;
      if (!logoBox) return;
      var w = document.createElement('div');
      w.id = 'dsContactWrap';
      /* ٦٨٠: موضعه مطلق جوه الهيدر عشان مايزوّدش ارتفاعه — قصاد اللوجو على الناحية التانية */
      try { if (getComputedStyle(hdr).position === 'static') hdr.style.position = 'relative'; } catch (e) {}
      w.style.cssText = 'position:absolute;left:10px;top:8px;display:flex;align-items:center;gap:6px;flex-wrap:nowrap;z-index:2';
      var wa = document.createElement('a');
      wa.href = 'https://wa.me/201112303616';
      wa.target = '_blank';
      wa.rel = 'noopener noreferrer';
      wa.setAttribute('aria-label', 'تواصل معنا على واتساب');
      wa.style.cssText = 'width:34px;height:34px;border-radius:12px;border:1px solid rgba(234,179,8,.55);background:#0b1626;color:#25D366;display:inline-flex;align-items:center;justify-content:center;font-size:18px;text-decoration:none;flex:0 0 auto';
      wa.innerHTML = '<i class="fa-brands fa-whatsapp"></i>';
      var tel = document.createElement('a');
      tel.href = 'tel:01112303616';
      tel.textContent = '01112303616';
      tel.setAttribute('dir', 'ltr');
      tel.style.cssText = 'color:#E6C36A;font:900 12.5px Cairo,sans-serif;letter-spacing:.4px;text-decoration:none;white-space:nowrap;direction:ltr';
      w.appendChild(wa); w.appendChild(tel);
      /* ٧٠١: زر «حمل التطبيق» اتنقل من شريط الأخبار للهيدر قصاد اللوجو، جنب التواصل.
         شكله لسه زي ما هو (المصمم هيرسله بعدين). */
      hdr.appendChild(w);
    } catch (e) {}
  }
  /* ٧٠٤: زر «حمل التطبيق»: ≥1024 في الصف العلوي على شمال واتساب، وأقل من كده في صف أزرار الهيدر (أقصى الشمال).
     وكمان inset لبلوك العنوان تحت ٦٤٠ عشان السطر التعريفي ما يعديش من ورا زر واتساب. */
  function placeDl() {
    try {
      var dl = document.getElementById('headerDlBtn'); if (!dl) return;
      var row = document.getElementById('dsIconRow');
      var wrap = document.getElementById('dsContactWrap');
      if (!row || !wrap) return;
      dl.classList.remove('hidden');
      dl.style.cssText += ';display:inline-flex;align-items:center;justify-content:center;gap:5px;background:linear-gradient(180deg,#F5D77A,#E9A73E);color:#091322;border-radius:12px;padding:0 12px;font-weight:900;font-size:13px;text-decoration:none;white-space:nowrap;height:44px;box-shadow:0 2px 10px rgba(0,0,0,.45)';
      var sp = dl.querySelector('span'); if (sp) { sp.style.setProperty('display','inline','important'); sp.style.setProperty('font-size','13px','important'); sp.style.setProperty('font-weight','900','important'); }
      var ic = dl.querySelector('i'); if (ic) { ic.style.fontSize = '16px'; ic.style.color = '#091322'; }
      if (window.innerWidth >= 1024) {
        dl.style.width = '140px';
        if (dl.parentElement !== wrap) wrap.insertBefore(dl, wrap.firstChild);
      } else {
        dl.style.width = '132px';
        if (dl.parentElement !== row) row.insertBefore(dl, row.firstChild);
      }
    } catch (e) {}
  }
  function brandInset() {
    try {
      var h1 = [].slice.call(document.querySelectorAll('header h1')).filter(function (x) { return /سوهاج الجديدة/.test(x.innerText || ''); })[0];
      if (!h1) return;
      var box = h1.parentElement; if (!box) return;
      if (window.innerWidth < 640) box.style.setProperty('padding-left', '122px', 'important');
      else box.style.removeProperty('padding-left');
    } catch (e) {}
  }
  function go() { clearRestored(); pruneDrawer(); refreshBar(); stripAuthRow(); unblockBanner(); wireVideosScroll(); addContactEntry(); placeDl(); brandInset(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  [500, 1200, 2500, 5000, 8000].forEach(function (t) { setTimeout(go, t); });
  document.addEventListener('input', function (e) { if (e && e.target && e.target.id === 'searchInput') refreshBar(); }, true);
  window.addEventListener('resize', function () { placeDl(); brandInset(); });

})();
