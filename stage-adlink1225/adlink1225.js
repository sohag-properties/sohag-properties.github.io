/* adlink1225 — شاشة اعتماد إعلانات «مدينة سوهاج» (ستيدج، محلي)
   المالك يدوس «موافقة» في البانل → تفتح شاشة: بيانات الإعلان + الناقص من السيرفر،
   وزر واحد: اعتماد → sohag_admin_set(id,'approved') → قراءة sohag_ads_list للتأكيد.
   صفر كتابة في abuelhamd_properties — قسم سوهاج جدول مستقل. */
(function () {
  'use strict';
  var URL_ = 'https://ddjdejmzuucdbsprigbz.supabase.co';
  var KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var ERR = {
    unauthorized: 'مش مسموح — سجّل دخول الإدارة الأول',
    NOT_FOUND: 'الطلب مش موجود',
    STATUS: 'الحالة غير مسموحة'
  };

  function tok() {
    try {
      var a = JSON.parse(sessionStorage.getItem('abuelhamd_cloud_auth') || 'null');
      if (a && a.access_token) return a.access_token;
    } catch (e) {}
    return KEY;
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
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function ar(s) { return String(s == null ? '' : s); }
  function priceText(v) {
    var raw = ar(v).trim();
    if (!raw) return 'مفيش سعر';
    return /^[0-9]+(\.[0-9]+)?$/.test(raw) ? Number(raw).toLocaleString('ar-EG') + ' ج.م' : raw;
  }

  var box = null;
  var CARD = 'background:#0f1f35;border:1px solid #1e3a5f;border-radius:14px;padding:12px;margin:0 0 10px';
  var BTN = 'width:100%;border:0;border-radius:12px;padding:13px;font-weight:900;font-size:14px;font-family:inherit;cursor:pointer';
  var GOLD = BTN + ';background:#EAB308;color:#0b1729';
  var ROW = 'display:flex;gap:8px;justify-content:space-between;border-bottom:1px solid #16283f;padding:6px 0;font-size:12.5px';
  var KL = 'color:#93a7c2;font-weight:800';
  var VL = 'color:#e8eef8;font-weight:800;text-align:left;direction:ltr;max-width:62%';

  function overlay() {
    if (box) return box;
    box = document.createElement('div');
    box.id = 'adLinkOv';
    box.style.cssText = 'position:fixed;inset:0;z-index:1000000;background:rgba(6,15,30,.94);overflow:auto;direction:rtl;padding:14px;font-family:inherit;color:#e8eef8;display:none';
    document.body.appendChild(box);
    return box;
  }
  function close() { if (box) box.style.display = 'none'; }

  function row(k, v) { return '<div style="' + ROW + '"><span style="' + KL + '">' + esc(k) + '</span><span style="' + VL + '">' + esc(v) + '</span></div>'; }

  function openSheet(id) {
    var ov = overlay();
    ov.style.display = 'block';
    ov.scrollTop = 0;
    ov.innerHTML = '<div style="max-width:560px;margin:0 auto;text-align:center;color:#93a7c2;padding:30px 0">جاري تحميل الطلب…</div>';
    Promise.all([
      rpc('sohag_admin_list', { p_token: null }),
      rpc('sohag_ad_check', { p_token: null, p_id: Number(id) })
    ]).then(function (r) {
      var rows = r[0] || [], chk = r[1] || {};
      var ad = null;
      for (var i = 0; i < rows.length; i++) { if (String(rows[i].id) === String(id)) { ad = rows[i]; break; } }
      if (!ad) throw new Error('الطلب مش موجود في قايمة الإدارة');
      render(ad, chk);
    }).catch(function (e) {
      ov.innerHTML = '<div style="max-width:560px;margin:0 auto">' +
        '<div style="' + CARD + ';color:#fca5a5;font-weight:900">' + esc(e.message) + '</div>' +
        '<button type="button" id="adLinkX2" style="' + BTN + ';background:#1e3a5f;color:#cbd5e1">إغلاق</button></div>';
      var x = document.getElementById('adLinkX2'); if (x) x.onclick = close;
    });
  }

  function render(ad, chk) {
    var ov = overlay();
    var blockers = chk.blockers || [];
    var warnings = chk.warnings || [];
    var img = (ad.images && ad.images[0]) ? '<img src="' + esc(ad.images[0]) + '" style="width:78px;height:78px;object-fit:cover;border-radius:10px;flex:none">' : '<div style="width:78px;height:78px;border-radius:10px;background:#0b1729;flex:none;display:flex;align-items:center;justify-content:center;color:#64748b;font-size:11px">مفيش صورة</div>';

    ov.innerHTML = '<div style="max-width:560px;margin:0 auto">' +
      '<div style="display:flex;align-items:center;gap:8px;margin:2px 0 10px">' +
        '<div style="font-weight:900;font-size:16px;flex:1">اعتماد إعلان</div>' +
        '<span style="background:#0e3a2f;color:#86efac;border-radius:8px;padding:2px 8px;font-size:11px;font-weight:900">مدينة سوهاج</span>' +
        '<button type="button" id="adLinkX" style="background:#1e3a5f;color:#cbd5e1;border:0;border-radius:10px;padding:8px 12px;font-weight:900">إغلاق</button>' +
      '</div>' +

      '<div style="' + CARD + '"><div style="display:flex;gap:10px">' + img +
        '<div style="flex:1"><div style="font-weight:900">' + esc(ad.name) + '</div>' +
        '<div style="color:#93a7c2;font-size:12.5px;margin-top:3px">' + esc(ad.type) + ' — ' + esc(ad.area_name) + ' — ' + esc(ad.area_size) + ' م²</div>' +
        '<div style="color:#93a7c2;font-size:12px;margin-top:2px">' + esc(ad.phone) + ' · طلب رقم ' + esc(ad.id) + '</div>' +
        '<div style="color:#93a7c2;font-size:12px;margin-top:2px">الحالة: ' + esc(ad.status) + '</div></div></div></div>' +

      '<div style="' + CARD + '">' +
        row('السعر', priceText(ad.asking_price)) +
        row('المساحة', esc(ad.area_size) + ' ' + esc(ad.area_unit || 'م²')) +
        row('المكان', esc(ad.area_name) + ' — ' + esc(ad.location)) +
        row('العنوان', ad.address || '—') +
        row('الوحدة', ad.unit_no || '—') +
        row('الدفع', esc(ad.pay_mode) + (ad.negotiable ? ' · قابل للتفاوض' : '')) +
        '<div style="margin-top:8px"><div style="' + KL + ';margin-bottom:4px">التفاصيل</div>' +
        '<div style="white-space:pre-wrap;font-size:12.5px;line-height:1.8;color:#cbd5e1">' + esc(ad.details || '—') + '</div></div>' +
      '</div>' +

      '<div id="adLinkCheck" style="' + CARD + '">' + checkHTML(blockers, warnings) + '</div>' +

      '<button type="button" id="adLinkGo" style="' + GOLD + '">اعتماد الإعلان</button>' +
      '<div id="adLinkMsg" style="font-size:12.5px;font-weight:800;margin:10px 0 0;line-height:1.7"></div>' +
      '<div style="color:#64748b;font-size:11.5px;margin:10px 0 30px;line-height:1.7">الاعتماد بيغيّر حالة الطلب في <b dir="ltr">sohag_ads</b> بس، وبعدها بيقرا القسم للتأكيد. مفيش أي كتابة في أقسام سوهاج الجديدة.</div>' +
      '</div>';

    document.getElementById('adLinkX').onclick = close;
    var go = document.getElementById('adLinkGo');
    if (blockers.length) { go.disabled = true; go.style.opacity = '.5'; }

    go.onclick = function () {
      var msg = document.getElementById('adLinkMsg');
      if (blockers.length) { msg.style.color = '#fca5a5'; msg.textContent = 'لسه ناقص: ' + blockers[0]; return; }
      go.disabled = true; go.textContent = 'جاري الاعتماد…'; msg.textContent = '';
      rpc('sohag_admin_set', { p_token: null, p_id: Number(ad.id), p_status: 'approved' })
        .then(function (r) {
          if (!r || String(r.status) !== 'approved') throw new Error('السيرفر رجّع حالة غير متوقعة');
          msg.style.color = '#93a7c2'; msg.textContent = 'اتحفظ — بنقرا القسم للتأكيد…';
          return rpc('sohag_ads_list', { p_type: null, p_area: null });
        })
        .then(function (list) {
          list = list || [];
          var hit = null;
          for (var i = 0; i < list.length; i++) { if (String(list[i].id) === String(ad.id)) { hit = list[i]; break; } }
          go.textContent = 'تم ✓';
          if (hit) {
            msg.style.color = '#86efac';
            msg.innerHTML = '✓ <b>تم</b> — الإعلان ظاهر في قسم سوهاج<br>' +
              'رقم ' + esc(hit.id) + ' · الحالة ' + esc(hit.status) + '<br>' +
              'ظهوره في القراءة العامة: <b>أيوه</b>';
          } else {
            msg.style.color = '#fde68a';
            msg.innerHTML = 'اتعتمد، بس مش لاقيه في قراءة القسم — محتاج مراجعة قبل ما أقول تم.';
          }
        })
        .catch(function (e) {
          go.disabled = false; go.textContent = 'اعتماد الإعلان';
          msg.style.color = '#fca5a5'; msg.textContent = 'مرفوض: ' + e.message;
        });
    };
  }

  function checkHTML(blockers, warnings) {
    var h = '<div style="font-weight:900;font-size:13px;margin-bottom:6px">المراجعة من السيرفر</div>';
    if (!blockers.length) h += '<div style="color:#86efac;font-weight:900;font-size:13px">✓ مفيش ناقص — جاهز للاعتماد</div>';
    else {
      h += '<div style="color:#fca5a5;font-weight:900;font-size:13px;margin-bottom:4px">ناقص قبل الاعتماد (' + blockers.length + '):</div>' +
        blockers.map(function (x) { return '<div style="color:#fecaca;font-size:12.5px;font-weight:800;line-height:1.9">• ' + esc(x) + '</div>'; }).join('');
    }
    if (warnings.length) {
      h += '<div style="color:#fde68a;font-weight:900;font-size:12.5px;margin-top:8px">ملاحظات (' + warnings.length + ') مش مانعة:</div>' +
        warnings.map(function (x) { return '<div style="color:#fde68a;font-size:12.5px;font-weight:800;line-height:1.9">• ' + esc(x) + '</div>'; }).join('');
    }
    return h;
  }

  /* ---------- الوصلة: زرار «موافقة» في البانل ---------- */
  function hook() {
    if (typeof window.sohagAdminSet !== 'function') return false;
    if (window.__adLinkHooked) return true;
    var orig = window.sohagAdminSet;
    window.sohagAdminSet = function (id, status) {
      if (status !== 'approved') return orig.apply(this, arguments);
      openSheet(id);
    };
    window.adLinkPreview = openSheet;
    window.__adLinkHooked = 1;
    return true;
  }
  var tries = 0;
  var t = setInterval(function () { if (hook() || ++tries > 200) clearInterval(t); }, 250);
  window.addEventListener('load', hook);
})();
