/* accounts-stage.js — ستيدج حسابات العملاء (٢١ ديسمبر ٢٠٢٦)
   (١) ربط فورم «أضف إعلان» بالحساب: الاسم والرقم يتملّوا لوحدهم من الحساب المسجل.
   (٢) مزامنة الحساب المحلي (localStorage sohag_cust) مع جدول customer_profiles على السيرفر.
   (٣) لوحة «العملاء المسجلين» — قايمة الاسم/التليفون/تاريخ التسجيل/آخر دخول.
   كله على الستيدج بس؛ مفيش أي كتابة على مفاتيح المحتوى. */
(function () {
  'use strict';
  if (window.__accStage) return; window.__accStage = 1;

  var URL_ = (typeof SUPABASE_URL !== 'undefined' && SUPABASE_URL) ? SUPABASE_URL : 'https://ddjdejmzuucdbsprigbz.supabase.co';
  var KEY = (typeof SUPABASE_ANON_KEY !== 'undefined' && SUPABASE_ANON_KEY) ? SUPABASE_ANON_KEY : 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var ADMIN_KEY_STORE = 'sohag_acc_admin_key';

  function rpc(fn, args) {
    return fetch(URL_ + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(args || {})
    }).then(function (r) {
      return r.text().then(function (t) {
        var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
        if (!r.ok) {
          var m = (j && (j.message || j.hint)) || ('HTTP ' + r.status);
          var e = new Error(m); e.code = (j && j.code) || String(r.status); throw e;
        }
        return j;
      });
    });
  }

  function cust() { try { return JSON.parse(localStorage.getItem('sohag_cust') || 'null'); } catch (e) { return null; } }
  function toLocal(p) { var d = String(p || '').replace(/\D/g, ''); if (d.indexOf('20') === 0 && d.length === 12) d = '0' + d.slice(2); return d; }

  /* ============ (١) تملي الفورم من الحساب ============ */
  function fillForm() {
    var c = cust(); if (!c) return false;
    var n = document.getElementById('clientOwnerName');
    var p = document.getElementById('clientOwnerPhone');
    var touched = false;
    if (n && !n.value.trim() && c.name) { n.value = c.name; n.dispatchEvent(new Event('input', { bubbles: true })); touched = true; }
    if (p && !p.value.trim() && c.phone) { p.value = toLocal(c.phone); p.dispatchEvent(new Event('input', { bubbles: true })); touched = true; }
    var hint = document.getElementById('accFillHint');
    if (!hint) {
      var host = n ? n.closest('div') : null;
      if (host && host.parentElement) {
        hint = document.createElement('div');
        hint.id = 'accFillHint';
        hint.style.cssText = 'font-size:11px;font-weight:800;color:#0f766e;background:#ccfbf1;border:1px solid #5eead4;border-radius:8px;padding:4px 8px;margin:6px 0';
        hint.textContent = 'اتملى من حسابك — تقدر تعدّله لو الإعلان لحد تاني';
        host.parentElement.insertBefore(hint, host);
      }
    }
    return touched;
  }

  function hookOpen() {
    if (typeof window.openClientSubmitModal !== 'function' || window.openClientSubmitModal.__accHooked) return false;
    var orig = window.openClientSubmitModal;
    var wrapped = function () {
      var r = orig.apply(this, arguments);
      setTimeout(fillForm, 30);
      return r;
    };
    wrapped.__accHooked = 1;
    window.openClientSubmitModal = wrapped;
    return true;
  }

  /* ============ (٢) مزامنة الحساب مع السيرفر ============ */
  function syncAccount() {
    var c = cust(); if (!c || !c.phone) return;
    var doneKey = 'sohag_acc_synced:' + c.phone;
    try { if (localStorage.getItem(doneKey)) return; } catch (e) {}
    rpc('cust_register', { p_phone: toLocal(c.phone), p_name: c.name || '', p_pin: String(c.pin || ''), p_migrated: true })
      .then(function (r) {
        try { localStorage.setItem(doneKey, '1'); } catch (e) {}
        banner('الحساب اترحّل لقاعدة البيانات ✓', 'ok');
      })
      .catch(function (e) {
        banner('قاعدة بيانات العملاء لسه مش متاحة على السيرفر (' + (e.message || '').slice(0, 40) + ')', 'warn');
      });
  }

  function banner(txt, kind) {
    var id = 'accBanner';
    var b = document.getElementById(id);
    if (!b) {
      b = document.createElement('div'); b.id = id;
      b.style.cssText = 'position:fixed;bottom:96px;left:12px;right:12px;z-index:9999;border-radius:12px;padding:9px 12px;font:800 12px/1.5 system-ui;text-align:center;box-shadow:0 6px 18px rgba(0,0,0,.3)';
      document.body.appendChild(b);
    }
    b.style.background = kind === 'ok' ? '#065f46' : '#7c2d12';
    b.style.color = '#fff';
    b.textContent = txt;
    clearTimeout(b.__t); b.__t = setTimeout(function () { b.remove(); }, 6000);
  }

  /* ============ (٣) قايمة العملاء ============ */
  function adminKey() { try { return localStorage.getItem(ADMIN_KEY_STORE) || ''; } catch (e) { return ''; } }

  function openList() {
    var k = adminKey();
    if (!k) {
      k = prompt('مفتاح لوحة العملاء (من mig14.sql):') || '';
      if (!k) return;
      try { localStorage.setItem(ADMIN_KEY_STORE, k); } catch (e) {}
    }
    var box = document.getElementById('accListBox');
    if (box) box.remove();
    box = document.createElement('div');
    box.id = 'accListBox';
    box.style.cssText = 'position:fixed;inset:5% 4%;z-index:10000;background:#0b1626;color:#e2e8f0;border:2px solid #c9a24a;border-radius:16px;padding:14px;overflow:auto;font:700 13px/1.7 system-ui;direction:rtl';
    box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><b style="color:#e6c36a;font-size:15px">العملاء المسجلين</b><button id="accListClose" style="background:#1e293b;color:#fff;border:1px solid #475569;border-radius:10px;padding:6px 10px;font-weight:800">إغلاق</button></div><div id="accListBody">جاري التحميل…</div>';
    document.body.appendChild(box);
    document.getElementById('accListClose').onclick = function () { box.remove(); };
    rpc('cust_list', { p_key: k }).then(function (rows) {
      var body = document.getElementById('accListBody');
      if (!Array.isArray(rows) || !rows.length) { body.innerHTML = '<div style="color:#94a3b8">مفيش عملاء مسجلين لسه.</div>'; return; }
      var html = '<div style="color:#94a3b8;margin-bottom:8px">الإجمالي: ' + rows.length + '</div>' +
        '<table style="width:100%;border-collapse:collapse"><tr style="color:#e6c36a"><th style="text-align:right;padding:6px;border-bottom:1px solid #334155">الاسم</th><th style="text-align:right;padding:6px;border-bottom:1px solid #334155">التليفون</th><th style="text-align:right;padding:6px;border-bottom:1px solid #334155">التسجيل</th><th style="text-align:right;padding:6px;border-bottom:1px solid #334155">آخر دخول</th></tr>';
      rows.forEach(function (r) {
        html += '<tr><td style="padding:6px;border-bottom:1px solid #1e293b">' + (r.name || '—') + '</td><td style="padding:6px;border-bottom:1px solid #1e293b;direction:ltr;text-align:right">' + (r.phone || '') + '</td><td style="padding:6px;border-bottom:1px solid #1e293b">' + String(r.created_at || '').slice(0, 10) + '</td><td style="padding:6px;border-bottom:1px solid #1e293b">' + String(r.last_login || '—').slice(0, 10) + '</td></tr>';
      });
      body.innerHTML = html + '</table>';
    }).catch(function (e) {
      document.getElementById('accListBody').innerHTML = '<div style="color:#fca5a5">مش قادر أقرا القايمة: ' + (e.message || '').slice(0, 80) + '<br><span style="color:#94a3b8">لو الرسالة permission denied يبقى mig14.sql لسه ما اتنفذش.</span></div>';
    });
  }

  function addButton() {
    if (document.getElementById('accListBtn')) return;
    var b = document.createElement('button');
    b.id = 'accListBtn';
    b.type = 'button';
    b.textContent = 'العملاء';
    b.style.cssText = 'position:fixed;bottom:150px;left:12px;z-index:9998;background:#c9a24a;color:#0b1626;border:0;border-radius:12px;padding:9px 12px;font:900 12px system-ui;box-shadow:0 6px 16px rgba(0,0,0,.35)';
    b.onclick = openList;
    document.body.appendChild(b);
  }

  /* فورم الإضافة في الثيم الغامق: لون النص كان أبيض على خلفية بيضاء → القيمة مكتوبة ومش باينة */
  function fixInputColors() {
    if (document.getElementById('accStageCss')) return;
    var st = document.createElement('style');
    st.id = 'accStageCss';
    st.textContent = '#clientSubmitModal input,#clientSubmitModal textarea,#clientSubmitModal select{color:#0f172a!important;caret-color:#0f172a!important}'
      + '#clientSubmitModal input::placeholder,#clientSubmitModal textarea::placeholder{color:#94a3b8!important}';
    (document.head || document.documentElement).appendChild(st);
  }

  function boot() {
    fixInputColors();
    if (!hookOpen()) {
      var n = 0;
      var t = setInterval(function () { n++; if (hookOpen() || n > 40) clearInterval(t); }, 250);
    }
    setTimeout(syncAccount, 1200);
    setTimeout(addButton, 900);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.__accStageFill = fillForm;
})();
