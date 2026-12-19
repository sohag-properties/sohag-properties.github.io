/* 739: aria-label للأيقونات + أيقونة الوضع الليلي (شمس/قمر) + الرجوع مخفي على الرئيسية + أيقونة واتساب */
(function () {
  if (window.__fx739) return; window.__fx739 = 1;

  function label() {
    var back = document.getElementById('dsBack');
    if (back) {
      back.setAttribute('aria-label', 'رجوع');
      if (!back.getAttribute('title')) back.setAttribute('title', 'رجوع');
    }
    var bell = document.querySelector('header button[onclick="openDemandAlertModal()"]');
    if (bell) {
      bell.setAttribute('aria-label', 'تنبيهات الطلبات');
      if (!bell.getAttribute('title')) bell.setAttribute('title', 'تنبيهات الطلبات');
    }
    var pal = document.querySelector('header div.relative > button, #hdrTrio #palBtn');
    if (pal && !pal.getAttribute('aria-label')) {
      pal.setAttribute('aria-label', 'تغيير ألوان التطبيق');
      if (!pal.getAttribute('title')) pal.setAttribute('title', 'تغيير ألوان التطبيق');
    }
  }

  function isDark() {
    try {
      var b = getComputedStyle(document.body).backgroundColor || '';
      var m = b.match(/\d+/g);
      if (!m) return false;
      var lum = (0.299 * +m[0] + 0.587 * +m[1] + 0.114 * +m[2]);
      return lum < 110;
    } catch (e) { return false; }
  }

  function nightIcon() {
    var fab = document.getElementById('nightDayFab');
    if (!fab) return;
    var i = fab.querySelector('i');
    if (!i) return;
    var dark = isDark();
    var want = dark ? 'fa-sun' : 'fa-moon';
    if (!i.classList.contains(want)) {
      i.className = 'fa-solid ' + want;
    }
    fab.setAttribute('aria-label', dark ? 'الوضع النهاري' : 'الوضع الليلي');
    fab.setAttribute('title', dark ? 'الوضع النهاري' : 'الوضع الليلي');
  }

  /* الرجوع يظهر جوه الأقسام بس */
  var inSection = false;
  function activeTab() {
    var a = document.querySelector('.tab-btn.bg-gold-500');
    if (!a || !a.id) return '';
    return String(a.id).replace(/^tab-/, '');
  }
  function backVis() {
    var back = document.getElementById('dsBack');
    if (!back) return;
    var gate = document.getElementById('stageGate');
    var gateHidden = gate ? getComputedStyle(gate).display === 'none' : true;
    var tab = activeTab();
    var isHome = (!tab || tab === 'home' || tab === 'latest');
    /* 804: زر الرجوع كان مخفي على شاشات مش تابات (قسم سوهاج القديمة، القسم الذهبي)
       لأن الشرط كان على التاب النشط بس. بقى بيظهر مع أي شاشة داخلية مفتوحة. */
    var inner = false;
    try {
      var sm = document.getElementById('sohagModal');
      if (sm && getComputedStyle(sm).display !== 'none') inner = true;
      if (document.getElementById('premBody')) inner = true;
      var ci = document.getElementById('coIntro');
      if (ci) inner = true;
      if (document.getElementById('coList')) inner = true;
      var cm = document.getElementById('coModal');
      if (cm && getComputedStyle(cm).display !== 'none') inner = true;
      var ig = document.getElementById('imageGalleryModal');
      if (ig && getComputedStyle(ig).display !== 'none') inner = true;
    } catch (eI) { }
    /* 807: أي شاشة داخلية = الزر ظاهر، حتى لو بوابة المدن لسه في الـDOM */
    var show = inner || (gateHidden && !isHome);
    /* 1082: على الستيدج البوابة مالهاش زرار ظاهر — السهم يفضل ظاهر ويفتحها. الفلاج بيتحط من ملف ستيدج بس. */
    if (!show && gateHidden && window.__stageBackGate) show = true;
    window.__inSection = show;
    /* 807: الزر ممنوع يفضل جوه صف أيقونات الهيدر — أي شريط محتوى بيترسم بعده ويغطيه */
    try { if (back.parentElement && back.parentElement.id !== '' && back.parentElement !== document.body) document.body.appendChild(back); } catch (eM) { }
    back.style.setProperty('display', show ? 'inline-flex' : 'none', 'important');
    back.style.setProperty('position', 'fixed', 'important');
    back.style.setProperty('top', '10px', 'important');
    back.style.setProperty('left', '10px', 'important');
    back.style.setProperty('right', 'auto', 'important');
    back.style.setProperty('z-index', '2147482000', 'important');
    back.style.setProperty('width', 'auto', 'important');
    back.style.setProperty('min-width', 'auto', 'important');
    back.style.setProperty('max-width', 'none', 'important');
    back.style.setProperty('height', '44px', 'important');
    back.style.setProperty('min-height', '44px', 'important');
    back.style.setProperty('padding', '0 14px', 'important');
    back.style.setProperty('gap', '6px', 'important');
    back.style.setProperty('align-items', 'center', 'important');
    back.style.setProperty('justify-content', 'center', 'important');
    back.style.setProperty('background', '#0b1626', 'important');
    back.style.setProperty('color', '#E6C36A', 'important');
    back.style.setProperty('border', '1px solid #c9a24a66', 'important');
    back.style.setProperty('border-radius', '12px', 'important');
    back.style.setProperty('box-shadow', '0 4px 14px rgba(0,0,0,.4)', 'important');
    var sp = back.querySelector('span');
    if (sp) { sp.style.setProperty('display', 'inline', 'important'); sp.style.setProperty('font-size', '12.5px', 'important'); sp.style.setProperty('font-weight', '900', 'important'); }
    document.documentElement.classList.toggle('ds-home', !show);
    /* 1082 (ستيدج): السهم زي اللايف بالظبط — جوه صف الأيقونات 44×44 من غير نص */
    if (window.__stageBackGate) {
      try { var __ir = document.getElementById('dsIconRow'); if (__ir && back.parentElement !== __ir) __ir.appendChild(back); } catch (eIR) { }
      try {
        back.style.setProperty('width', '44px', 'important');
        back.style.setProperty('min-width', '44px', 'important');
        back.style.setProperty('max-width', '44px', 'important');
        back.style.setProperty('padding', '0', 'important');
        back.style.setProperty('position', 'static', 'important');
        back.style.setProperty('box-shadow', 'none', 'important');
        var __sp = back.querySelector('span'); if (__sp) __sp.style.setProperty('display', 'none', 'important');
        back.style.setProperty('display', show ? 'inline-flex' : 'none', 'important');
      } catch (eS) { }
    }
  }
  try {
    var origSwitch = window.switchTab;
    if (typeof origSwitch === 'function' && !origSwitch.__wrapped) {
      var wrapped = function (t) {
        inSection = !!t && String(t) !== 'home'; window.__inSection = inSection;
        setTimeout(backVis, 60); setTimeout(backVis, 400);
        return origSwitch.apply(this, arguments);
      };
      wrapped.__wrapped = 1;
      window.switchTab = wrapped;
    }
  } catch (e) {}

  /* 826: زرار المحادثة العائم (#sc-fab) بيغطي ركن الخريطة — بيختفي وهو على الخريطة */
  try {
    var st = document.createElement('style');
    st.id = 'ds-fab-map-hide';
    st.textContent = 'body:has(#mapWrap) #sc-fab,body:has(#mAFixed) #sc-fab{display:none!important}';
    document.head.appendChild(st);
    setInterval(function () {
      try {
        var onMap = !!(document.getElementById('mapWrap') || document.getElementById('mAFixed'));
        var fab = document.getElementById('sc-fab');
        if (fab) fab.style.setProperty('display', onMap ? 'none' : '', onMap ? 'important' : '');
      } catch (e) { }
    }, 800);
  } catch (e) { }

  /* 816: backVis لازم تكون متاحة لملفات تانية (بعد قفل أي مودال) */
  try { window.backVis = backVis; } catch (eBV) { }

  /* 814: معرض الصور بيدخل خطوة في الـhistory، وزرار الرجوع بيقفله */
  try {
    var _og = window.openImageGallery;
    if (typeof _og === 'function' && !_og.__pg814) {
      window.openImageGallery = function () {
        try { history.pushState({ nav: 'gallery' }, ''); } catch (e) { }
        return _og.apply(this, arguments);
      };
      window.openImageGallery.__pg814 = 1;
    }
    window.addEventListener('popstate', function () {
      var g = document.getElementById('imageGalleryModal');
      if (g && getComputedStyle(g).display !== 'none') {
        try { g.style.display = 'none'; } catch (e) { }
        try { backVis(); } catch (e) { }
      }
    });
  } catch (e) { }

  /* 804: إعادة تقييم دورية — الشاشات الداخلية بتفتح وتقفل بدون تغيير تاب */
  try { setInterval(function () { try { backVis(); } catch (e) { } }, 700); } catch (e) { }

  function waIcon() {
    [].slice.call(document.querySelectorAll('button, a')).forEach(function (el) {
      var t = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (t.indexOf('شارك واتساب') === -1) return;
      var i = el.querySelector('i');
      if (i && !i.classList.contains('fa-whatsapp')) { i.className = 'fa-brands fa-whatsapp'; }
      el.setAttribute('aria-label', 'شارك على واتساب');
    });
  }

  /* إغلاق سوق الجملة: لو wsClose ما سكّرش الشاشة، اقفلها بالقوة */
  function hardClose() {
    setTimeout(function () {
      try {
        var m = document.getElementById('wsRoot');
        if (m && getComputedStyle(m).display !== 'none') {
          m.style.display = 'none';
          document.body.style.overflow = '';
          if (location.hash) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
        }
      } catch (e) {}
    }, 180);
  }
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    var b = t && t.closest ? t.closest('button, a') : null;
    if (!b) return;
    var txt = (b.textContent || '').replace(/\s+/g, ' ').trim();
    if (txt.indexOf('إغلاق') > -1) hardClose();
  }, true);


  /* 744: بلاطة القسم الذهبي جنب التلاتة بنفس المقاس */
  function goldRow() {
    var trio = document.getElementById('hdrTrio');
    var gold = document.getElementById('dsGoldRow');
    if (!trio || !gold) return;
    if (window.__hdrNoGoldRow) return;   /* الهيدر الجديد بيدير الذهبي بنفسه */
    if (gold.parentElement !== trio) trio.appendChild(gold);
    var kids = [].slice.call(trio.children);
    kids.forEach(function (k) {
      k.style.setProperty('flex', '1 1 0', 'important');
      k.style.setProperty('min-width', '0', 'important');
      k.style.setProperty('width', 'auto', 'important');
      k.style.setProperty('max-width', 'none', 'important');
      k.style.setProperty('min-height', '54px', 'important');
      k.style.setProperty('margin', '0', 'important');
      k.style.setProperty('font-size', '12px', 'important');
    });
    gold.style.setProperty('display', 'flex', 'important');
    gold.style.setProperty('align-items', 'center', 'important');
    gold.style.setProperty('justify-content', 'center', 'important');
    gold.style.setProperty('overflow', 'hidden', 'important');
    if (inner) { inner.style.setProperty('overflow', 'hidden', 'important'); }
    gold.style.setProperty('padding', '0', 'important');
    var inner = gold.querySelector('#premBtn') || gold.firstElementChild;
    if (inner) {
      var lbl = inner.querySelector('span');
      if (lbl) {
        lbl.id = 'dsGoldLbl';
        /* 909: المالك عايز «القسم الذهبي» على كل المقاسات */
        lbl.textContent = 'القسم الذهبي';
        /* 910: «القسم الذهبي» أطول من «الذهبي» — يلف على سطرين جوه البلاطة بدل ما يطلع بره */
        var _narrow = window.innerWidth <= 480;
        /* 951: سطر واحد دايماً — كان بيبقى 'normal' على الموبايل فيلفّ سطرين ويقصّ */
        lbl.style.setProperty('white-space', 'nowrap', 'important');
        lbl.style.setProperty('overflow', 'hidden', 'important');
        lbl.style.setProperty('text-overflow', 'clip', 'important');
        lbl.style.setProperty('display', 'inline-block', 'important');
        lbl.style.setProperty('font-size', _narrow ? '11px' : '13px', 'important');
        lbl.style.setProperty('letter-spacing', '-0.3px', 'important');
        lbl.style.setProperty('padding-inline', '1px', 'important');
        lbl.style.setProperty('flex', '0 0 auto', 'important');
        lbl.style.setProperty('min-width', '0', 'important');
        lbl.style.setProperty('line-height', '1.15', 'important');
        lbl.style.setProperty('text-align', 'center', 'important');
        lbl.style.setProperty('line-height', '1.1', 'important');
        lbl.style.setProperty('color', '#09263a', 'important');
        lbl.style.setProperty('visibility', 'visible', 'important');
        lbl.style.setProperty('opacity', '1', 'important');
      }
      /* 951: التاج بره صندوق النص — في ركن البلاطة */
      try {
        var crown = inner.querySelector('i');
        if (crown) {
          inner.style.setProperty('position', 'relative', 'important');
          crown.style.setProperty('position', 'absolute', 'important');
          crown.style.setProperty('top', '2px', 'important');
          crown.style.setProperty('inset-inline-end', '4px', 'important');
          crown.style.setProperty('font-size', '9px', 'important');
          crown.style.setProperty('margin', '0', 'important');
        }
      } catch (eCr) { }
      inner.style.setProperty('width', '100%', 'important');
      inner.style.setProperty('max-width', 'none', 'important');
      inner.style.setProperty('height', '54px', 'important');
      inner.style.setProperty('min-height', '54px', 'important');
      inner.style.setProperty('box-sizing', 'border-box', 'important');
      inner.style.setProperty('margin', '0', 'important');
      inner.style.setProperty('font-size', '12px', 'important');
      inner.style.setProperty('overflow', 'visible', 'important');
    }
  }



  /* 750/759: باليتة الألوان — كحلي/أسود/فحمي ظاهرة ومرسومة */
  /* 775: الحقن بقى في icons-ds499.js لوحده — نسخة واحدة بس عشان مفيش صراع */
  function swatches() { }

  /* 759: زر «حمل التطبيق» في صف لوحده فوق العنوان على الموبايل */
  function dlPill() {
    var a = [].slice.call(document.querySelectorAll('header a, header button')).filter(function (e) {
      return /حمل التطبيق/.test(e.textContent || '');
    })[0];
    if (!a) return;
    var h1 = document.querySelector('header h1');
    var hdr = document.querySelector('header');
    origStyle(a, 'Pill'); origStyle(h1, 'H1'); origStyle(hdr, 'Hdr');
    if (window.innerWidth > 480) {
      restoreStyle(a, 'Pill'); restoreStyle(h1, 'H1'); restoreStyle(hdr, 'Hdr');
      var nb2 = h1 ? h1.parentElement : null;
      if (nb2) [].slice.call(nb2.children).forEach(function (ch) { restoreStyle(ch, 'Desc'); });
      return;
    }
    if (!hdr || !h1) return;
    var base = hdr.getBoundingClientRect();
    var hr = h1.getBoundingClientRect();
    hdr.style.setProperty('position', 'relative', 'important');
    a.style.setProperty('position', 'absolute', 'important');
    a.style.setProperty('left', '12px', 'important');
    a.style.setProperty('top', Math.round(hr.top - base.top) + 'px', 'important');
    a.style.setProperty('width', 'auto', 'important');
    a.style.setProperty('max-width', '118px', 'important');
    a.style.setProperty('height', '44px', 'important');
    a.style.setProperty('min-height', '44px', 'important');
    a.style.setProperty('font-size', '12px', 'important');
    a.style.setProperty('padding', '0 8px', 'important');
    a.style.setProperty('z-index', '5', 'important');
    a.style.setProperty('display', 'inline-flex', 'important');
    a.style.setProperty('align-items', 'center', 'important');
    a.style.setProperty('justify-content', 'center', 'important');
    a.style.setProperty('white-space', 'nowrap', 'important');
    h1.style.setProperty('padding-left', '124px', 'important');
    var nb = h1.parentElement;
    if (nb) {
      [].slice.call(nb.children).forEach(function (ch) {
        if (ch === h1) return;
        /* 1082 (ستيدج): هاتان القائمتان لهما مالك آخر — فرض margin-top هنا كان بيترنّح معاه كل ~١٠٠ms */
        if (window.__stageNoAuthMargin && (ch.id === 'dsAuthStrip' || ch.id === 'dsIconRow')) return;
        origStyle(ch, 'Desc');
        ch.style.setProperty('padding-left', '0', 'important');
        ch.style.setProperty('margin-left', '0', 'important');
        ch.style.setProperty('margin-top', '16px', 'important');
        ch.style.setProperty('width', '100%', 'important');
        ch.style.setProperty('box-sizing', 'border-box', 'important');
      });
    }
  }

  /* 759: زر الإحصائيات 44px مرئية (الحاوية عليها transform 0.965 فبنرفع القيمة) */
  function statsBtn() {
    [].slice.call(document.querySelectorAll('button, a')).forEach(function (e) {
      if (!/إحصائيات العروض/.test(e.textContent || '')) return;
      var anc = e.parentElement, sc = 1;
      for (var i = 0; i < 6 && anc; i++) {
        var t = getComputedStyle(anc).transform;
        var m = t && t !== 'none' ? t.match(/matrix\(([0-9.]+)/) : null;
        if (m) { sc = parseFloat(m[1]) || 1; break; }
        anc = anc.parentElement;
      }
      var want = Math.ceil(44 / (sc || 1));
      e.style.setProperty('min-height', want + 'px', 'important');
      e.style.setProperty('height', want + 'px', 'important');
      e.style.setProperty('display', 'inline-flex', 'important');
      e.style.setProperty('align-items', 'center', 'important');
      e.style.setProperty('justify-content', 'center', 'important');
      e.style.setProperty('box-sizing', 'border-box', 'important');
    });
  }


  /* 761: صف الرقم/واتساب كان absolute وبيغطي اسم التطبيق على الموبايل */
  function contactRow() {
    var c = document.getElementById('dsContactWrap');
    if (!c) return;
    origStyle(c, 'Contact');
    if (window.innerWidth <= 480) {
      c.style.setProperty('position', 'static', 'important');
      c.style.setProperty('width', '100%', 'important');
      c.style.setProperty('margin', '6px 0 0 0', 'important');
      c.style.setProperty('order', '3', 'important');
      c.style.setProperty('inset', 'auto', 'important');
      c.style.setProperty('justify-content', 'center', 'important');
      var par = c.parentElement;
      var ic = document.getElementById('dsIconRow');
      var ps = document.getElementById('dsPalStrip');
      if (par && ic && ic.parentElement === par) {
        c.style.setProperty('order', '2', 'important');
        ic.style.setProperty('order', '3', 'important');
        if (ps) ps.style.setProperty('order', '4', 'important');
      }
    } else {
      restoreStyle(c, 'Contact');
    }
  }


  /* 761: شريط ألوان ظاهر تحت صف الأيقونات (البانل المنسدل بيقص المحتوى المحقون) */
  function palStrip() {
    var row = document.getElementById('dsIconRow');
    if (!row || !row.parentElement) return;
    var strip = document.getElementById('dsPalStrip');
    if (!strip) {
      strip = document.createElement('div');
      strip.id = 'dsPalStrip';
      strip.style.cssText = 'display:flex;gap:10px;align-items:center;justify-content:center;padding:6px 0 2px';
      [{ k: 'navy', c: '#0b1626', t: 'كحلي' }, { k: 'black', c: '#0A0D0C', t: 'أسود' }, { k: 'charcoal', c: '#1F1F1F', t: 'فحمي' }].forEach(function (pz) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('data-pal', pz.k);
        b.title = pz.t;
        b.setAttribute('aria-label', pz.t);
        b.style.cssText = 'width:44px!important;height:44px!important;min-width:44px;border-radius:9999px;background-color:' + pz.c +
          ';border:3px solid #D4AF37;box-sizing:border-box;padding:0;cursor:pointer;display:inline-block';
        b.onclick = function () {
          document.documentElement.classList.remove('ds-pal-navy', 'ds-pal-black', 'ds-pal-charcoal');
          document.documentElement.classList.add('ds-pal-' + pz.k);
          try { localStorage.setItem('sohag_pal', pz.k); } catch (e) {}
        };
        strip.appendChild(b);
      });
      row.parentElement.insertBefore(strip, row.nextSibling);
    }
  }


  function origStyle(el, key) {
    if (!el) return;
    if (el.dataset['dsOrig' + key] === undefined) el.dataset['dsOrig' + key] = el.getAttribute('style') || '';
  }
  function restoreStyle(el, key) {
    if (!el || el.dataset['dsOrig' + key] === undefined) return;
    var v = el.dataset['dsOrig' + key];
    if (v) el.setAttribute('style', v); else el.removeAttribute('style');
  }

  function killStrip() {
    [].slice.call(document.querySelectorAll('#dsPalStrip')).forEach(function (e) { e.remove(); });
  }


  /* 769: البانل بيتبني من جديد — نحقن السواتش كل مرة يتفتح */
  try {
    var origToggle = window.toggleThemePaletteDropdown;
    if (typeof origToggle === 'function' && !origToggle.__dsWrap) {
      var wrappedT = function () {
        var r = origToggle.apply(this, arguments);
        try { swatches(); } catch (e) {}
        return r;
      };
      wrappedT.__dsWrap = 1;
      window.toggleThemePaletteDropdown = wrappedT;
    }
  } catch (e) {}

  /* 774: حقن خفيف — بدون مراقبة الـDOM كلها (كانت بتوقف الصفحة) */
  window.__dsSw = swatches;
  window.__dsSwErr = [];
  function panelOpen() {
    var p = document.getElementById('themePaletteDropdown');
    if (!p) return null;
    if (p.classList.contains('hidden')) return null;
    var cs = getComputedStyle(p);
    if (cs.display === 'none' || cs.visibility === 'hidden') return null;
    return p;
  }
  function trySw() {
    try {
      var p = panelOpen();
      window.__dsSwOpen = !!p;
      if (p && !p.querySelector('.ds-swatch-row')) swatches();
    } catch (e) { window.__dsSwErr.push(String((e && e.message) || e)); }
  }
  document.addEventListener('click', function () { setTimeout(trySw, 60); }, true);
  setInterval(function () { if (panelOpen()) trySw(); }, 600);
  function run() {
    killStrip(); try { window.__inSection = inSection; label(); nightIcon(); backVis(); waIcon(); goldRow(); swatches(); dlPill(); statsBtn(); contactRow();
  setTimeout(goldRow, 400); setTimeout(goldRow, 1400);
  [200,600,1200,2500,4000].forEach(function(t){ setTimeout(function(){ backVis(); goldRow(); swatches(); dlPill(); statsBtn(); contactRow(); killStrip(); }, t); });
  window.addEventListener('resize', function(){ setTimeout(goldRow, 60); }); } catch (e) {} }
  function loop() { run(); setTimeout(run, 700); setTimeout(run, 2000); setTimeout(run, 4000); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', loop); else loop();
  window.addEventListener('load', loop);
  document.addEventListener('click', function () { setTimeout(run, 120); setTimeout(run, 500); }, true);
  setInterval(run, 3000);
})();
