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
  /* 848: قرار ٦٤٠ (شيل صف الدخول) اتلغى بكلام المالك ١٧ ديسمبر:
     «سجل الآن وتسجيل الدخول هما اللي يبقوا تحت اللوجو والاسم» + «فين بقى تسجيل الدخول والتسجيل؟».
     مدخل الدخول مايتشالش بكود تنضيف — لو التصميم عايز شكله يتغير، شكله يتغير مايتشالش. */
  function stripAuthRow() { /* معطّل بقرار المالك — الصف يفضل ظاهر */ }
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
      /* 879: الهيدر بقى بعمودين في الـHTML نفسه. مفيش wrapper مطلق ولا نقل للـpill —
         الرقم وواتساب بيتحطوا في سطر جوه العمود اليمين تحت الاسم. */
      var right = document.getElementById('hdrRight');
      if (!right) return;
      if (document.getElementById('dsPhoneRow')) return;
      var w = document.createElement('div');
      w.id = 'dsPhoneRow';
      w.style.cssText = 'display:flex;align-items:center;gap:8px;flex-wrap:nowrap;direction:rtl';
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
      right.appendChild(w);
      return;
    } catch (e) { return; }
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
      try {
        var dl = document.getElementById('headerDlBtn');
        if (dl && dl.parentElement !== w) {
          dl.classList.remove('shrink-0');
          dl.style.cssText += ';display:inline-flex;align-items:center;gap:4px;background:#EAB308;color:#0b1626;border-radius:10px;padding:4px 8px;font-weight:900;font-size:11.5px;text-decoration:none;white-space:nowrap';
          var sp = dl.querySelector('span');
          if (sp) { sp.style.display = 'inline'; sp.style.fontSize = '11.5px'; }
          w.insertBefore(dl, wa);
        }
      } catch (e) {}
      hdr.appendChild(w);
    } catch (e) {}
  }
  function go() { clearRestored(); pruneDrawer(); refreshBar(); stripAuthRow(); unblockBanner(); wireVideosScroll(); addContactEntry(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  [500, 1200, 2500, 5000, 8000].forEach(function (t) { setTimeout(go, t); });
  document.addEventListener('input', function (e) { if (e && e.target && e.target.id === 'searchInput') refreshBar(); }, true);

})();
