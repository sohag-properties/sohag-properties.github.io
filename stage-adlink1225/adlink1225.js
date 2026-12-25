/* adlink1225 — وصلة اعتماد إعلانات سوهاج → الأقسام (ستيدج فقط)
   المالك يدوس «موافقة» → تفتح شاشة تأكيد: بتقول له الناقص بالعربي، وهو يختار القسم/التصنيف/الموقع،
   وبعدها الإعلان يتحول لصف في الأقسام ويتحقق إنه وصل النسخة العامة بالقراءة. */
(function () {
  'use strict';
  var URL_ = 'https://ddjdejmzuucdbsprigbz.supabase.co';
  var KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var TARGET = 'stage';                       /* اللايف ما يتلمسش */
  var STAGE_KEY = 'abuelhamd_properties_stage';
  /* R25-19: قايمة الأقسام بتتقرا من السيرفر (public_kv.sections + abuelhamd_hidden_sections).
     مفيش قايمة مكتوبة في الكود. */
  var secs = null, secsP = null;
  function loadSections() {
    if (secs) return Promise.resolve(secs);
    if (secsP) return secsP;
    secsP = Promise.all([getKV('sections'), getKV('abuelhamd_hidden_sections')]).then(function (r) {
      var list = Array.isArray(r[0]) ? r[0] : [];
      var hid = (r[1] && typeof r[1] === 'object') ? r[1] : {};
      secs = list.filter(function (x) {
        return x && x.k && !x.hidden && hid[x.k] !== true;
      }).sort(function (a, b) { return (a.order || 0) - (b.order || 0); })
        .map(function (x) { return { k: x.k, label: x.label || x.k }; });
      return secs;
    }).catch(function () { secs = []; return secs; });
    return secsP;
  }
  function secLabel(k) {
    var hit = (secs || []).filter(function (x) { return x.k === k; })[0];
    return hit ? hit.label : k;
  }
  var TYPE_DEFAULT = { 'أراضي': 'lands', 'شقق': 'apartments', 'محلات': 'commercial', 'عيادات': 'commercial', 'صيدليات': 'commercial' };
  var ERR = {
    PRICE_TEXT: 'السعر مكتوب نص — لازم رقم بالجنيه',
    PRICE: 'السعر لازم يكون رقم أكبر من صفر',
    AREA: 'المساحة لازم تكون رقم بالمتر',
    PHOTO: 'مفيش صورة على الإعلان',
    DETAILS: 'التفاصيل ناقصة — لازم ١٠ حروف على الأقل',
    CATEGORY: 'اختار القسم',
    SUBCATEGORY: 'اختار التصنيف الفرعي',
    LOCATION: 'اختار الموقع / المجاورة',
    TAXONOMY: 'التصنيف والموقع مش مطابقين تصنيفات القسم',
    ALREADY: 'الطلب ده اتنشر قبل كده',
    NOTFOUND: 'الطلب مش موجود',
    NOT_APPROVED: 'الطلب مش في حالة تسمح بالنشر'
  };
  var taxo = null, taxoP = null;

  function tok() {
    try {
      var a = JSON.parse(sessionStorage.getItem('abuelhamd_cloud_auth') || 'null');
      if (a && a.access_token) return a.access_token;
    } catch (e) {}
    return KEY;
  }
  function getKV(key) {
    return fetch(URL_ + '/rest/v1/public_kv?select=key,value&key=eq.' + encodeURIComponent(key), { headers: { apikey: KEY } })
      .then(function (r) { return r.json(); })
      .then(function (rows) { return (rows && rows[0]) ? rows[0].value : null; });
  }
  function loadTaxo() {
    if (taxo) return Promise.resolve(taxo);
    if (taxoP) return taxoP;
    taxoP = getKV('abuelhamd_taxonomy').then(function (v) { taxo = v || {}; return taxo; }).catch(function () { taxo = {}; return taxo; });
    return taxoP;
  }
  function rpc(fn, args) {
    return fetch(URL_ + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + tok(), 'Content-Type': 'application/json' },
      body: JSON.stringify(args || {})
    }).then(function (r) {
      return r.json().then(function (d) {
        if (!r.ok) { var m = (d && d.message) || ''; throw new Error(ERR[m] || ('خطأ: ' + m)); }
        return d;
      });
    });
  }
  function arDigits(s) {
    return String(s == null ? '' : s).replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); });
  }
  function numOrNull(s) {
    var v = arDigits(s).replace(/[,٬\s]/g, '');
    if (!/^[0-9]+(\.[0-9]+)?$/.test(v)) return null;
    var n = Number(v);
    return n > 0 ? n : null;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function money(n) { try { return Number(n).toLocaleString('ar-EG') + ' ج.م'; } catch (e) { return n + ' ج.م'; } }


  /* ---------- تحويل HEIC → JPEG (صور الطلب بس، قبل الكتابة) ---------- */
  function isHeic(u) { return /\.(heic|heif)(\?|$)/i.test(String(u || '')); }
  function uploadJpeg(blob) {
    var name = 'adlink-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.jpg';
    return fetch(URL_ + '/storage/v1/object/listing-photos/' + name, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'image/jpeg', 'x-upsert': 'true' },
      body: blob
    }).then(function (r) { if (!r.ok) throw new Error('رفع ' + r.status); return URL_ + '/storage/v1/object/public/listing-photos/' + name; });
  }
  function heicToJpeg(url) {
    return fetch(url, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('تنزيل ' + r.status); return r.blob(); })
      .then(function (b) { return createImageBitmap(b); })
      .then(function (bmp) {
        var max = 1400, sc = Math.min(1, max / Math.max(bmp.width, bmp.height));
        var cv = document.createElement('canvas');
        cv.width = Math.round(bmp.width * sc); cv.height = Math.round(bmp.height * sc);
        cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
        return new Promise(function (res, rej) { cv.toBlob(function (bl) { bl ? res(bl) : rej(new Error('canvas')); }, 'image/jpeg', 0.85); });
      })
      .then(uploadJpeg);
  }
  function convertHeics(imgs) {
    var out = [], changed = 0, failed = [];
    return imgs.reduce(function (chain, u) {
      return chain.then(function () {
        if (!isHeic(u)) { out.push(u); return; }
        return heicToJpeg(u).then(function (nu) { out.push(nu); changed++; })
          .catch(function () { out.push(u); failed.push(u); });
      });
    }, Promise.resolve()).then(function () { return { images: out, changed: changed, failed: failed }; });
  }

  /* ---------- الشاشة ---------- */
  var box = null;
  function overlay() {
    if (box) return box;
    box = document.createElement('div');
    box.id = 'adLinkOv';
    box.style.cssText = 'position:fixed;inset:0;z-index:1000000;background:rgba(6,15,30,.92);overflow:auto;direction:rtl;padding:14px;font-family:inherit;color:#e8eef8;display:none';
    document.body.appendChild(box);
    return box;
  }
  var CARD = 'background:#0f1f35;border:1px solid #1e3a5f;border-radius:14px;padding:12px;margin:0 0 10px';
  var LBL = 'display:block;font-size:12px;font-weight:800;color:#93a7c2;margin:8px 0 4px';
  var IN = 'width:100%;box-sizing:border-box;background:#0b1729;border:1px solid #24405f;border-radius:10px;padding:10px;color:#fff;font-size:14px;font-family:inherit';
  var BTN = 'width:100%;border:0;border-radius:12px;padding:13px;font-weight:900;font-size:14px;font-family:inherit;cursor:pointer';
  var GOLD = BTN + ';background:#EAB308;color:#0b1729';
  var GREY = BTN + ';background:#1e3a5f;color:#cbd5e1';

  function close() { if (box) box.style.display = 'none'; }

  function openSheet(ad) {
    var ov = overlay();
    var cat = TYPE_DEFAULT[ad.type] || '';
    var priceRaw = String(ad.asking_price == null ? '' : ad.asking_price);
    var priceNum = numOrNull(priceRaw);
    var st = { cat: cat, sub: '', loc: '', price: priceNum ? String(priceNum) : '', title: ad.type + ' للبيع ' + ad.area_size + ' م² — ' + ad.area_name };

    ov.style.display = 'block';
    ov.scrollTop = 0;
    ov.innerHTML = '<div style="max-width:560px;margin:0 auto">' +
      '<div style="display:flex;align-items:center;gap:8px;margin:2px 0 10px">' +
      '<div style="font-weight:900;font-size:16px;flex:1">اعتماد وتحويل للقسم</div>' +
      '<span style="background:#7c2d12;color:#fed7aa;border-radius:8px;padding:2px 8px;font-size:11px;font-weight:900">ستيدج</span>' +
      '<button type="button" id="adLinkX" style="background:#1e3a5f;color:#cbd5e1;border:0;border-radius:10px;padding:8px 12px;font-weight:900">إغلاق</button>' +
      '</div>' +
      '<div style="' + CARD + '"><div style="display:flex;gap:10px">' +
      (ad.images && ad.images[0] ? '<img src="' + esc(ad.images[0]) + '" style="width:74px;height:74px;object-fit:cover;border-radius:10px;flex:none">' : '<div style="width:74px;height:74px;border-radius:10px;background:#0b1729;flex:none"></div>') +
      '<div style="flex:1"><div style="font-weight:900">' + esc(ad.name) + '</div>' +
      '<div style="color:#93a7c2;font-size:12.5px;margin-top:3px">' + esc(ad.type) + ' — ' + esc(ad.area_name) + ' — ' + esc(ad.area_size) + ' م²</div>' +
      '<div style="color:#93a7c2;font-size:12px;margin-top:2px">' + esc(ad.phone) + ' · طلب رقم ' + esc(ad.id) + '</div></div></div></div>' +
      '<div id="adLinkBlockers" style="' + CARD + '"></div>' +
      '<div style="' + CARD + '">' +
      '<label style="' + LBL + '">القسم</label><select id="adLinkCat" style="' + IN + '"></select>' +
      '<label style="' + LBL + '">التصنيف الفرعي</label><div id="adLinkSubWrap"></div>' +
      '<label style="' + LBL + '">الموقع / المجاورة</label><div id="adLinkLocWrap"></div>' +
      '<label style="' + LBL + '">السعر بالجنيه (إجمالي)</label><input id="adLinkPrice" inputmode="numeric" style="' + IN + '" value="' + esc(st.price) + '">' +
      '<label style="' + LBL + '">عنوان الإعلان</label><input id="adLinkTitle" style="' + IN + '" value="' + esc(st.title) + '">' +
      '</div>' +
      '<button type="button" id="adLinkGo" style="' + GOLD + '">انشر في القسم</button>' +
      '<div id="adLinkMsg" style="font-size:12.5px;font-weight:800;margin:10px 0 0;line-height:1.7"></div>' +
      '<div style="color:#64748b;font-size:11.5px;margin:10px 0 30px;line-height:1.7">التحويل يكتب في ' + STAGE_KEY + ' (ستيدج) — اللايف ما يتلمسش. بيانات المالك (الاسم والرقم) بتتشال تلقائي من النسخة العامة.</div>' +
      '</div>';

    document.getElementById('adLinkX').onclick = close;
    var catSel = document.getElementById('adLinkCat');
    catSel.innerHTML = '<option value="">جاري تحميل الأقسام…</option>';
    catSel.onchange = function () { st.cat = catSel.value; st.sub = ''; st.loc = ''; renderSub(); };

    function blockers() {
      var out = [];
      if (!ad.images || !ad.images.length) out.push('مفيش صورة على الإعلان — التحويل محتاج صورة واحدة على الأقل');
      if (!(Number(numOrNull(ad.area_size)) > 0)) out.push('المساحة مش رقم — «' + (ad.area_size || '') + '»');
      if (String(ad.details || '').trim().length < 10) out.push('التفاصيل ناقصة — لازم ١٠ حروف على الأقل');
      if (!numOrNull(document.getElementById('adLinkPrice').value)) {
        out.push('السعر مكتوب نص — صححه: «' + priceRaw + '» مش رقم. اكتب الرقم بالجنيه.');
      }
      if (!st.cat) out.push('اختار القسم');
      if (!st.sub) out.push('اختار التصنيف الفرعي');
      if (!st.loc) out.push('اختار الموقع / المجاورة');
      return out;
    }
    function refresh() {
      var b = blockers();
      var el = document.getElementById('adLinkBlockers');
      if (b.length) {
        el.innerHTML = '<div style="font-weight:900;color:#fca5a5;margin-bottom:6px">ناقص قبل النشر (' + b.length + '):</div>' +
          b.map(function (x) { return '<div style="color:#fecaca;font-size:12.5px;font-weight:800;line-height:1.9">• ' + esc(x) + '</div>'; }).join('');
      } else {
        el.innerHTML = '<div style="color:#86efac;font-weight:900">✓ كل حاجة تمام — جاهز للنشر في ' + esc(secLabel(st.cat)) + '</div>';
      }
      var go = document.getElementById('adLinkGo');
      go.disabled = b.length > 0;
      go.style.opacity = b.length ? '.5' : '1';
    }
    function renderSub() {
      var wrap = document.getElementById('adLinkSubWrap');
      var subs = (taxo && st.cat && taxo[st.cat]) ? Object.keys(taxo[st.cat]) : null;
      if (subs && subs.length) {
        wrap.innerHTML = '<select id="adLinkSub" style="' + IN + '"><option value="">— اختار التصنيف —</option>' +
          subs.map(function (s) { return '<option value="' + esc(s) + '"' + (s === st.sub ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('') + '</select>';
        document.getElementById('adLinkSub').onchange = function () { st.sub = this.value; st.loc = ''; renderLoc(); refresh(); };
      } else {
        wrap.innerHTML = '<input id="adLinkSub" style="' + IN + '" value="' + esc(st.sub) + '" placeholder="التصنيف الفرعي (مفيش قائمة للقسم ده)">';
        document.getElementById('adLinkSub').oninput = function () { st.sub = this.value; refresh(); };
      }
      renderLoc();
      refresh();
    }
    function renderLoc() {
      var wrap = document.getElementById('adLinkLocWrap');
      var locs = (taxo && st.cat && st.sub && taxo[st.cat] && taxo[st.cat][st.sub]) ? taxo[st.cat][st.sub] : null;
      if (locs && locs.length) {
        wrap.innerHTML = '<select id="adLinkLoc" style="' + IN + '"><option value="">— اختار الموقع —</option>' +
          locs.map(function (s) { return '<option value="' + esc(s) + '"' + (s === st.loc ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('') + '</select>';
        document.getElementById('adLinkLoc').onchange = function () { st.loc = this.value; refresh(); };
      } else {
        wrap.innerHTML = '<input id="adLinkLoc" style="' + IN + '" value="' + esc(st.loc) + '" placeholder="الموقع / المجاورة (مفيش قائمة للقسم ده)">';
        document.getElementById('adLinkLoc').oninput = function () { st.loc = this.value; refresh(); };
      }
      refresh();
    }
    document.getElementById('adLinkPrice').oninput = refresh;

    loadSections().then(function (list) {
      var def = TYPE_DEFAULT[ad.type] || '';
      if (def && !list.some(function (x) { return x.k === def; })) def = '';
      st.cat = (st.cat && list.some(function (x) { return x.k === st.cat; })) ? st.cat : def;
      catSel.innerHTML = '<option value="">— اختار القسم —</option>' + list.map(function (x) {
        return '<option value="' + esc(x.k) + '"' + (x.k === st.cat ? ' selected' : '') + '>' + esc(x.label) + '</option>';
      }).join('');
      return loadTaxo();
    }).then(function () { renderSub(); refresh(); });

    document.getElementById('adLinkGo').onclick = function () {
      var go = this, msg = document.getElementById('adLinkMsg');
      var b = blockers();
      if (b.length) { msg.style.color = '#fca5a5'; msg.textContent = 'لسه ناقص: ' + b[0]; return; }
      go.disabled = true; go.textContent = 'جاري النشر…'; msg.textContent = '';
      var imgs = ad.images || [];
      var hasHeic = imgs.some(isHeic);
      if (hasHeic) { msg.style.color = '#fde68a'; msg.textContent = 'بنحوّل صورة HEIC لـJPEG قبل النشر…'; }
      (hasHeic ? convertHeics(imgs) : Promise.resolve({ images: imgs, changed: 0, failed: [] })).then(function (cv) {
        if (cv.failed.length) { throw new Error('صورة HEIC مش اتحولت — التحويل وقف'); }
        if (cv.changed) { msg.style.color = '#86efac'; msg.textContent = 'اتحوّلت ' + cv.changed + ' صورة HEIC → JPEG. جاري النشر…'; }
        return rpc('sohag_ad_publish', {
        p_token: null, p_id: Number(ad.id),
        p_category: st.cat, p_subcategory: st.sub, p_location: st.loc,
        p_total_price: Number(numOrNull(document.getElementById('adLinkPrice').value)),
        p_title: document.getElementById('adLinkTitle').value,
        p_target: TARGET,
        p_images: cv.images
      });
      }).then(function (r) {
        go.textContent = 'اتنشر ✓';
        msg.style.color = '#86efac';
        msg.innerHTML = '✓ اتحول لصف في الأقسام<br>رقم الإعلان الجديد: <b dir="ltr">' + esc(r.propId) + '</b><br>' +
          'ظهر في النسخة العامة (public_kv): <b>' + (r.inPublic ? 'أيوه — بالقراءة' : 'لأ — محتاج مراجعة') + '</b>';
        return previewSection(r);
      }).catch(function (e) {
        go.disabled = false; go.textContent = 'انشر في القسم';
        msg.style.color = '#fca5a5'; msg.textContent = 'مرفوض: ' + e.message;
      });
    };
  }

  function previewSection(res) {
    return getKV(STAGE_KEY).then(function (list) {
      list = Array.isArray(list) ? list : [];
      var mine = list.filter(function (x) { return x && x.id === res.propId; })[0];
      var sameCat = list.filter(function (x) { return x && x.category === res.item.category; });
      var msg = document.getElementById('adLinkMsg');
      var cards = sameCat.map(function (x) {
        var hl = x.id === res.propId ? 'border:1px solid #EAB308' : 'border:1px solid #1e3a5f';
        var img = (x.images && x.images[0]) ? '<img src="' + esc(x.images[0]) + '" style="width:100%;height:110px;object-fit:cover;border-radius:10px 10px 0 0">' : '';
        return '<div style="' + CARD + ';padding:0;overflow:hidden;' + hl + '">' + img +
          '<div style="padding:10px"><div style="font-weight:900;font-size:13px">' + esc(x.title) + '</div>' +
          '<div style="color:#93a7c2;font-size:12px;margin-top:4px">' + esc(x.location || '') + ' — ' + esc(x.area) + ' م²</div>' +
          '<div style="color:#EAB308;font-weight:900;font-size:13px;margin-top:4px">' + (Number(x.totalPrice) > 0 ? money(x.totalPrice) : 'السعر مش في نسخة الستيدج العامة') + '</div>' +
          (x.ownerPhone ? '<div style="color:#fca5a5;font-size:11px">بيانات مالك ظاهرة — غلط</div>' : '<div style="color:#86efac;font-size:11px">مفيش بيانات مالك في النسخة العامة ✓</div>') +
          '</div></div>';
      }).join('');
      msg.innerHTML += '<div style="margin-top:10px;color:#93a7c2;font-weight:800">معاينة ' + esc(secLabel(res.item.category)) + ' من النسخة العامة (ستيدج) — ' + sameCat.length + ' إعلان:</div>' +
        '<div style="margin-top:8px">' + cards + '</div>' +
        (mine ? '' : '<div style="color:#fca5a5;font-weight:800">تحذير: الإعلان مش موجود في قراءة النسخة العامة</div>');
      try { if (typeof window.sohagAdmin === 'function') setTimeout(function () { window.sohagAdmin(); }, 4000); } catch (e) {}
    });
  }

  /* ---------- الوصلة: زرار «موافقة» في البانل ---------- */
  function hook() {
    if (typeof window.sohagAdminSet !== 'function') return false;
    if (window.__adLinkHooked) return true;
    var orig = window.sohagAdminSet;
    window.sohagAdminSet = function (id, status) {
      if (status !== 'approved') return orig.apply(this, arguments);
      var rows = window.__sohagAdminRows || [];
      var ad = null;
      for (var i = 0; i < rows.length; i++) { if (String(rows[i].id) === String(id)) { ad = rows[i]; break; } }
      if (!ad) return orig.apply(this, arguments);
      openSheet(ad);
    };
    window.__adLinkHooked = 1;
    return true;
  }

  /* زر عائم لفتح لوحة المراجعة على نسخة الستيدج (بدل الضغط الطويل) */
  function fab() {
    if (document.getElementById('adLinkFab')) return;
    var b = document.createElement('button');
    b.id = 'adLinkFab';
    b.type = 'button';
    b.textContent = 'لوحة المراجعة (ستيدج)';
    b.style.cssText = 'position:fixed;left:12px;bottom:86px;z-index:999998;background:#EAB308;color:#0b1729;border:0;border-radius:999px;padding:11px 15px;font-weight:900;font-size:13px;font-family:inherit;box-shadow:0 6px 18px rgba(0,0,0,.45);cursor:pointer';
    b.onclick = function () { try { if (typeof window.sohagAdmin === 'function') window.sohagAdmin(); } catch (e) {} };
    document.body.appendChild(b);
  }
  window.addEventListener('load', function () { setTimeout(fab, 2500); });

  var tries = 0;
  var t = setInterval(function () { if (hook() || ++tries > 200) clearInterval(t); }, 250);
  window.addEventListener('load', hook);
})();
