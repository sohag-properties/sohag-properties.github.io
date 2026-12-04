/* staging v35: «وحدات الكمبوندات» بتتقرا من الوحدات المنشورة فعلًا — مش قايمة أسماء ثابتة.
   التجميعة (شركة ← كمبوندات) بلفظ المالك ٣ ديسمبر ~٤:٠٤م. العدّادات كلها محسوبة من الوحدات المنشورة،
   فأي وحدة جديدة (مننا أو من العميل بعد موافقته ونشرها) بتظهر وتتعدّ لوحدها من غير ما حد يلمس الكود. */
(function () {
  'use strict';
  var AR_D = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' };
  function norm(s) {
    return String(s || '')
      .replace(/[٠-٩]/g, function (d) { return AR_D[d]; })
      .replace(/[إأآا]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[ـ\u064B-\u0652]/g, '')
      .replace(/\s+/g, ' ').trim().toLowerCase();
  }
  /* كلمات المطابقة: أرقام عربية ولاتينية، وأشكال الاسم المختلفة. الأطول بيفوز (جوانا اسكوير قبل جوانا). */
  var COS = [
    { id: 'abc', name: 'شركة ABC العقارية', logo: '🏙️', items: [
      { key: 'جاردن سيتي 1', name: 'جاردن سيتي ١', k: ['جاردن سيتي 1'] },
      { key: 'جاردن سيتي 2', name: 'جاردن سيتي ٢', k: ['جاردن سيتي 2'] },
      { key: 'جاردن سيتي 3', name: 'جاردن سيتي ٣', k: ['جاردن سيتي 3'] },
      { key: 'جاردن سيتي 4', name: 'جاردن سيتي ٤', k: ['جاردن سيتي 4'] },
      { key: 'بي جاردن', name: 'مدينة بي جاردن', k: ['بي جاردن'] },
      { key: 'بي فالي', name: 'نادي بي فالي - جاردن سيتي', k: ['بي فالي'], club: true }
    ] },
    { id: 'abni', name: 'شركة ابني', logo: '🏗️', items: [
      { key: 'جرين افينو', name: 'جرين افينو', k: ['جرين افينو', 'جرين افينيو', 'جرين افنيو'] },
      { key: 'ازاليا', name: 'ازاليا', k: ['ازاليا'] },
      { key: 'كنان', name: 'كنان', k: ['كنان'] }
    ] },
    { id: 'sidra', name: 'شركة سيدرا', logo: '🌆', items: [
      { key: 'جوانا', name: 'جوانا', k: ['جوانا'] },
      { key: 'جوانا اسكوير', name: 'جوانا اسكوير', k: ['جوانا اسكوير', 'جوانا سكوير'] }
    ] },
    { id: 'hara', name: 'شركة حراء', logo: '🏘️', items: [
      { key: 'ريتاج 1', name: 'ريتاج ١ (ريتاج فيلات)', k: ['ريتاج فيلات', 'ريتاج 1'] },
      { key: 'ريتاج 2', name: 'ريتاج ٢', k: ['ريتاج 2'] },
      { key: 'ريتاج تشانس', name: 'ريتاج تشانس (ريتاج ٣)', k: ['ريتاج تشانس', 'ريتاج 3'] },
      { key: 'ريتاج 4', name: 'ريتاج ٤', k: ['ريتاج 4'] }
    ] },
    { id: 'other', name: 'كمبوندات أخرى', logo: '🏢', items: [
      { key: 'روتس', name: 'روتس', k: ['روتس'] },
      { key: 'سوكابيتال', name: 'سوكابيتال', k: ['سوكابيتال', 'سوكابيتل'] },
      { key: 'توكاسا', name: 'توكاسا', k: ['توكاسا'] },
      { key: 'لافيلا', name: 'لافيلا', k: ['لافيلا'] },
      { key: 'سيليا', name: 'سيليا', k: ['سيليا'] },
      { key: 'فينيسيا', name: 'فينيسيا', k: ['فينيسيا'] },
      { key: 'ساوث هيلز', name: 'ساوث هيلز', k: ['ساوث هيلز', 'ساوث هيلز'] },
      { key: 'رواسين', name: 'رواسين', k: ['رواسين'] },
      { key: 'الري', name: 'الري', k: ['كمبوند الري', 'الري'] },
      { key: 'دبي العقارية', name: 'شركة دبي العقارية', k: ['دبي العقاريه'] },
      { key: 'النيابة الادارية', name: 'النيابة الادارية', k: ['النيابه الاداريه'] },
      { key: 'مستشارين قضايا الدولة', name: 'مستشارين قضايا الدولة', k: ['مستشارين قضايا الدوله'] },
      { key: 'التعاونيات', name: 'التعاونيات', k: ['التعاونيات', 'جميعه التعاونيه'] },
      { key: 'فيلات جديد', name: 'كمبوند فيلات جديد', k: ['فيلات جديد'] }
    ] }
  ];
  var ITEMS = [];
  COS.forEach(function (c) { c.items.forEach(function (it) { it.co = c.id; it.coName = c.name; ITEMS.push(it); }); });
  function unitText(p) {
    return norm([p && p.compound, p && p.location, p && p.title].filter(Boolean).join(' '));
  }
  /* المطابقة: لو الوحدة فيها خانة compound مطابقة لاسم كمبوند معروف نستخدمها، وإلا أطول كلمة مطابقة في النص */
  window.__matchCompound = function (p) {
    if (!p) return '';
    if (p.compound) {
      var cn = norm(p.compound), hit = null;
      ITEMS.forEach(function (it) { if (!hit && (norm(it.name) === cn || norm(it.key) === cn)) hit = it; });
      if (hit) return hit.key;
    }
    var t = unitText(p), best = null, bestLen = 0;
    ITEMS.forEach(function (it) {
      it.k.forEach(function (k) {
        var nk = norm(k);
        if (nk && t.indexOf(nk) !== -1 && nk.length > bestLen) { best = it; bestLen = nk.length; }
      });
    });
    return best ? best.key : '';
  };
  function publishedUnits() {
    var src = window.__props;
    if (!src) { try { src = JSON.parse(localStorage.getItem('abuelhamd_properties') || 'null'); } catch (_) { src = null; } }
    if (!Array.isArray(src)) src = [];
    var hid = {};
    try { hid = JSON.parse(localStorage.getItem('abuelhamd_hidden_sections') || 'null') || {}; } catch (_) {}
    if (hid && hid.compounds) return [];
    return src.filter(function (p) { return p && !p.hidden; });
  }
  function compute() {
    var units = publishedUnits(), byKey = {};
    units.forEach(function (p) {
      var k = window.__matchCompound(p);
      if (!k) return;
      (byKey[k] = byKey[k] || []).push(p);
    });
    return byKey;
  }
  function css() {
    if (document.getElementById('ccCss')) return;
    var st = document.createElement('style'); st.id = 'ccCss';
    st.textContent = '#compCoStrip{grid-column:1/-1}'
      + '#compCoStrip .cc-row{display:flex;gap:12px;overflow-x:auto;padding:34px 4px 10px}'
      + '@media(max-width:520px){#compCoStrip .cc-row{display:grid;grid-template-columns:1fr 1fr;gap:26px 10px;overflow:visible;padding:36px 2px 12px}#compCoStrip .cc-co{flex:none;padding:32px 8px 10px}#compCoStrip .cc-co .nm{font-size:12.5px}}'
      + '#compCoStrip .cc-co{position:relative;flex:0 0 150px;background:#fff;border:1px solid #e2e8f0;border-radius:18px;padding:34px 10px 12px;text-align:center;cursor:pointer;box-shadow:0 2px 8px #0f172a12}'
      + '#compCoStrip .cc-co .ic{position:absolute;top:-26px;left:50%;transform:translateX(-50%);width:52px;height:52px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#223c66,#0b1626);border:2px solid #c9a24a;display:flex;align-items:center;justify-content:center;font-size:24px;box-shadow:0 6px 14px -6px #00000066,0 0 12px #c9a24a40}'
      + '#compCoStrip .cc-co .nm{font-weight:900;font-size:13px;color:#0f2557;line-height:1.6}'
      + '#compCoStrip .cc-co .ct{font-size:10.5px;font-weight:800;color:#94a3b8;margin-top:3px}'
      + '#compCoStrip .cc-sum{font-size:11px;font-weight:800;color:#64748b;padding:0 2px 6px}'
      + '#compCoOv{position:fixed;inset:0;z-index:9997;background:#0b1626;overflow:auto;direction:rtl;color:#fff;font-family:inherit}'
      + '#compCoOv .hd{display:flex;align-items:center;justify-content:space-between;max-width:560px;margin:0 auto;padding:14px}'
      + '#compCoOv .hd .t{font-weight:900;font-size:19px;color:#e6c36a}'
      + '#compCoOv .hd button{background:#1d3354;color:#e6c36a;border:1px solid #c9a24a99;font-weight:900;font-size:12px;border-radius:12px;padding:8px 14px;cursor:pointer}'
      + '#compCoOv .gr{max-width:560px;margin:0 auto;padding:0 14px 24px;display:grid;grid-template-columns:1fr;gap:10px}'
      + '#compCoOv .pj{background:#13233b;border:1px solid #c9a24a55;border-radius:14px;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px}'
      + '#compCoOv .pj .pn{font-weight:900;font-size:14px;color:#e6c36a}'
      + '#compCoOv .pj .pc{font-size:11.5px;font-weight:800;color:#93c5fd;white-space:nowrap}'
      + '#compCoOv .pj.zero{opacity:.55}'
      + '#compCoOv .pj.zero .pc{color:#94a3b8}';
    document.head.appendChild(st);
  }

  /* ===== مواد الكمبوندات (صور المالك) — فينسيا أولاً ===== */
  var MEDIA = {
    'فينيسيا': {
      area: '80 فدان (المساحة من رسم الكاد: 80.46 فدان)',
      loc: { lat: 26.394787, lon: 31.664221 },
      plan: 'img/venezia/site_plan.jpg',
      aerial: 'img/venezia/aerial.jpg',
      imgs: ['img/venezia/v01.jpg','img/venezia/v02.jpg','img/venezia/v03.jpg','img/venezia/v04.jpg',
             'img/venezia/v05.jpg','img/venezia/v06.jpg','img/venezia/v07.jpg','img/venezia/v08.jpg',
             'img/venezia/v09.jpg','img/venezia/v10.jpg','img/venezia/v11.jpg']
    }
  };

  /* نقاط الكمبوندات من بيانات الخريطة (طبقات «كمبوند ...» في premium_map_stage) */
  /* بيانات الكمبوندات من المالك — المساحة سطر واحد بس، وتتكتب لما تتأكد */
  var INFO = {
    'روتس': { dev: 'شركة الرائد', kind: 'عمراني متكامل', area: '٢٠.٧ فدان' },
    'فيلات جديد': { kind: 'عمراني مختلط', area: '٦.٤ فدان' }
  };
  var LOC = {
    'جاردن سيتي 1': [26.441218, 31.674492],
    'جاردن سيتي 2': [26.43986, 31.677065],
    'جاردن سيتي 3': [26.43119, 31.68428],
    'جاردن سيتي 4': [26.417852, 31.680308],
    'بي جاردن': [26.40196, 31.68268],
    'بي فالي': [26.427324, 31.657797],
    'جرين افينو': [26.442357, 31.675218],
    'ازاليا': [26.455973, 31.677122],
    'كنان': [26.41587, 31.66064],
    'جوانا': [26.42844, 31.67931],
    'جوانا اسكوير': [26.431713, 31.671466],
    'ريتاج 1': [26.437169, 31.677409],
    'ريتاج 2': [26.453351, 31.676996],
    'ريتاج تشانس': [26.443521, 31.665279],
    'ريتاج 4': [26.434116, 31.657344],
    'روتس': [26.41812, 31.66573],
    'سوكابيتال': [26.442651, 31.677583],
    'لافيلا': [26.4197, 31.6675],
    'سيليا': [26.44365, 31.678473],
    'فينيسيا': [26.394787, 31.664221],
    'رواسين': [26.395014, 31.680407],
    'الري': [26.4257, 31.6641],
    'دبي العقارية': [26.4176, 31.6665],
    'النيابة الادارية': [26.4283, 31.6676],
    'مستشارين قضايا الدولة': [26.4273, 31.6652],
    'التعاونيات': [26.4272, 31.664],
    'فيلات جديد': [26.445941, 31.675422]
  };

  function cardCss() {
    if (document.getElementById('ccCardCss')) return;
    var st = document.createElement('style'); st.id = 'ccCardCss';
    st.textContent = '#compCdOv{position:fixed;inset:0;z-index:9998;background:#0b1626;overflow:auto;direction:rtl;color:#fff;font-family:inherit}'
      + '#compCdOv .hd{position:sticky;top:0;background:#0b1626ee;backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-bottom:1px solid #c9a24a44;z-index:2}'
      + '#compCdOv .hd .t{font-weight:900;font-size:18px;color:#e6c36a}'
      + '#compCdOv .hd button{background:#1d3354;color:#e6c36a;border:1px solid #c9a24a99;font-weight:900;font-size:12px;border-radius:12px;padding:8px 14px;cursor:pointer}'
      + '#compCdOv .body{max-width:620px;margin:0 auto;padding:12px 14px 34px}'
      + '#compCdOv .meta{background:#13233b;border:1px solid #c9a24a55;border-radius:14px;padding:12px 14px;margin-bottom:12px}'
      + '#compCdOv .meta .row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:5px 0;font-size:13px;font-weight:800;color:#cbd5e1}'
      + '#compCdOv .meta .row b{color:#e6c36a}'
      + '#compCdOv .nav{display:block;text-align:center;background:#c9a24a;color:#0b1626;font-weight:900;border-radius:12px;padding:11px;text-decoration:none;margin-top:8px;font-size:13.5px}'
      + '#compCdOv .sec{font-size:12px;font-weight:900;color:#93c5fd;margin:16px 2px 8px}'
      + '#compCdOv .gal{display:grid;grid-template-columns:1fr;gap:10px}'
      + '#compCdOv .gal img{width:100%;height:auto;border-radius:14px;display:block;background:#13233b;cursor:zoom-in}'
      + '#compCdOv .gal img.wide{grid-column:1/-1}'
      + '#compZoom{position:fixed;inset:0;z-index:9999;background:#000e;display:flex;align-items:center;justify-content:center;cursor:zoom-out}'
      + '#compZoom img{max-width:100%;max-height:100%}';
    document.head.appendChild(st);
  }
  function openCard(k) {
    var m = MEDIA[k] || {};
    var pt = m.loc ? [m.loc.lat, m.loc.lon] : LOC[k];
    if (!m.area && !pt && !m.imgs && !INFO[k]) return;
    var inf = INFO[k] || {};
    m = { area: m.area || inf.area, dev: inf.dev, kind: inf.kind, plan: m.plan, aerial: m.aerial, imgs: m.imgs, loc: pt ? { lat: pt[0], lon: pt[1] } : null };
    cardCss();
    var o = document.getElementById('compCdOv');
    if (!o) { o = document.createElement('div'); o.id = 'compCdOv'; document.body.appendChild(o); }
    var navUrl = 'https://www.google.com/maps/search/?api=1&query=' + m.loc.lat + ',' + m.loc.lon;
    var html = '<div class="hd"><div class="t">كمبوند ' + k + '</div>'
      + '<button type="button" onclick="document.getElementById(\'compCdOv\').remove();document.body.style.overflow=\'\'">إغلاق ✕</button></div>'
      + '<div class="body">'
      + '<div class="meta">'
      + (m.dev ? '<div class="row"><span>المطور</span><b>' + m.dev + '</b></div>' : '')
      + (m.kind ? '<div class="row"><span>النوع</span><b>' + m.kind + '</b></div>' : '')
      + '<div class="row"><span>المساحة</span><b>' + (m.area || 'مستني المساحة من المالك') + '</b></div>'
      + (m.loc ? '<div class="row"><span>الموقع</span><b>محدد على الخريطة</b></div><a class="nav" href="' + navUrl + '" target="_blank" rel="noopener">الملاحة إلى الكمبوند 📍</a>' : '<div class="row"><span>الموقع</span><b>مستني إحداثيات من المالك</b></div>')
      + '</div>';
    if (m.aerial) html += '<div class="sec">صورة جوية بحدود الكمبوند</div><div class="gal"><img class="wide" loading="lazy" src="' + m.aerial + '" alt="صورة جوية — كمبوند ' + k + '"></div>';
    if (m.plan) html += '<div class="sec">مخطط الموقع</div><div class="gal"><img loading="lazy" src="' + m.plan + '" alt="مخطط موقع — كمبوند ' + k + '"></div>';
    if (m.imgs && m.imgs.length) html += '<div class="sec">صور المشروع (' + m.imgs.length + ')</div><div class="gal">'
      + m.imgs.map(function (src, i) { return '<img loading="lazy" src="' + src + '" alt="رندر ' + (i + 1) + ' — كمبوند ' + k + '">'; }).join('') + '</div>';
    html += '</div>';
    o.innerHTML = html;
    o.querySelectorAll('.gal img').forEach(function (im) {
      im.addEventListener('click', function () {
        var z = document.createElement('div'); z.id = 'compZoom';
        z.innerHTML = '<img src="' + im.getAttribute('src') + '">';
        z.addEventListener('click', function () { z.remove(); });
        document.body.appendChild(z);
      });
    });
    document.body.style.overflow = 'hidden';
    o.addEventListener('click', function (e) { if (e.target === o) { o.remove(); document.body.style.overflow = ''; } });
  }

  function openCo(id) {
    css();
    var co = COS.filter(function (c) { return c.id === id; })[0]; if (!co) return;
    var byKey = compute();
    var o = document.getElementById('compCoOv');
    if (!o) { o = document.createElement('div'); o.id = 'compCoOv'; document.body.appendChild(o); }
    o.innerHTML = '<div class="hd"><div class="t">' + co.logo + ' ' + co.name + '</div><button type="button" onclick="document.getElementById(\'compCoOv\').remove();document.body.style.overflow=\'\'">إغلاق ✕</button></div>'
      + '<div class="gr">' + co.items.map(function (it) {
        var n = (byKey[it.key] || []).length;
        var hasM = !!MEDIA[it.key], hasL = !!LOC[it.key] || !!INFO[it.key];
        var pc = n ? (n + ' وحدة منشورة ◀') : (hasM ? 'صور وموقع ◀' : (hasL ? 'الموقع والملاحة ◀' : 'لا وحدات منشورة — مستني لوكيشن'));
        return '<div class="pj' + (n ? '' : ' zero') + '" data-ck="' + it.key + '"><div class="pn">' + it.name + '</div><div class="pc">' + pc + '</div></div>';
      }).join('') + '</div>';
    o.querySelectorAll('.pj[data-ck]').forEach(function (row) {
      row.addEventListener('click', function () {
        var k = row.getAttribute('data-ck');
        if (MEDIA[k] || LOC[k] || INFO[k]) { openCard(k); return; }
        var byK = compute(); if (!(byK[k] || []).length) return;
        o.remove(); document.body.style.overflow = '';
        window.__compFilter = k;
        if (typeof switchTab === 'function') switchTab('compounds');
        if (typeof handleSearchFilter === 'function') handleSearchFilter();
      });
    });
    document.body.style.overflow = 'hidden';
    o.addEventListener('click', function (e) { if (e.target === o) { o.remove(); document.body.style.overflow = ''; } });
  }
  function strip() {
    css();
    var byKey = compute();
    var totalUnits = 0, withUnits = 0;
    ITEMS.forEach(function (it) { var n = (byKey[it.key] || []).length; totalUnits += n; if (n) withUnits++; });
    var s = document.createElement('div'); s.id = 'compCoStrip';
    s.innerHTML = '<div class="cc-sum">' + totalUnits + ' وحدة منشورة في ' + withUnits + ' كمبوند من ' + ITEMS.length + ' — العدّ محسوب من الوحدات المنشورة (مننا ومن طلبات العملاء بعد الموافقة والنشر)</div><div class="cc-row">'
      + COS.map(function (c) {
        var cu = 0, cc = 0;
        c.items.forEach(function (it) { var n = (byKey[it.key] || []).length; cu += n; if (n) cc++; });
        return '<div class="cc-co" onclick="window.__compCo(\'' + c.id + '\')"><div class="ic">' + c.logo + '</div><div class="nm">' + c.name + '</div><div class="ct">' + cu + ' وحدة · ' + cc + ' من ' + c.items.length + ' كمبوند</div></div>';
      }).join('') + '</div>';
    return s;
  }
  function compoundsActive() { var t = document.getElementById('tab-compounds'); return !!(t && t.classList.contains('bg-gold-500')); }
  function sig() { var byKey = compute(); return ITEMS.map(function (it) { return (byKey[it.key] || []).length; }).join(','); }
  function sync() {
    var g = document.getElementById('propertiesGrid'); if (!g) return;
    var have = document.getElementById('compCoStrip');
    if (!compoundsActive()) { if (have) have.remove(); return; }
    var s = sig();
    if (have && have.dataset.sig === s) return; /* من غير إعادة بناء لو العدّادات زي ما هي — يمنع أي لوب */
    if (have) have.remove();
    var el = strip(); el.dataset.sig = s; g.insertBefore(el, g.firstChild);
  }
  window.__compCo = openCo;
  /* فلتر الكمبوند بيتشال أول ما المستخدم يغيّر قسم أو يكتب بحث — عشان ما يفضلش معلّق */
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest && e.target.closest('.tab-btn,[data-section-key]');
    if (!t) return;
    var k = t.getAttribute('data-section-key') || String(t.id || '').replace(/^tab-/, '');
    if (k && k !== 'compounds' && window.__compFilter) window.__compFilter = '';
  }, true);
  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'searchInput' && window.__compFilter) window.__compFilter = '';
  }, true);
  var mo = new MutationObserver(function () { sync(); });
  addEventListener('DOMContentLoaded', function () {
    var g = document.getElementById('propertiesGrid'); if (g) mo.observe(g, { childList: true });
    var t = document.getElementById('tab-compounds'); if (t) mo.observe(t, { attributes: true, attributeFilter: ['class'] });
    sync();
  });
})();
