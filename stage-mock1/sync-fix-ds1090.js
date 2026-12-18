/* sync-fix-ds1090.js — طبقة البيانات والمزامنة (ستيدج فقط، المطور الثاني).
   بيشتغل بعد سكربتات التطبيق، وما بيغيّرش أي رسم: بيستخدم دوال التطبيق الموجودة
   (cloudAssignLocal / cloudHasSession / __cloudDirtyGet) عشان يطبّق القيم ويعيد الرسم بنفسه.
   ١) السحب العام: مفاتيح المحتوى (أخبار/أقسام/مولات) + العروض تتسحب من public_kv بلا جلسة.
   ٢) فكّ قفل الطابور للزائر: مفتاح «مش مرفوع» بيخلي المحلي يكسب السحابة للأبد، والزائر
      أصلاً مش قادر يرفع — فبيتشال من الطابور (بعد ما تتطابق القيمة مع السحابة).
   ٣) شريط آخر الأخبار: اتحاد app_kv + public_kv، إزالة تكرار بالـid، ترتيب تنازلي (بجلسة بس).
   ٤) بانر المزامنة: overlay بأنماط inline ثابتة (مش معتمد على كلاسات CSS) وبيظهر أبدر. */
(function () {
  'use strict';
  if (window.__syncFix1090) return;
  window.__syncFix1090 = 1;

  var URL_ = (typeof SUPABASE_URL !== 'undefined' && SUPABASE_URL) ? SUPABASE_URL : 'https://ddjdejmzuucdbsprigbz.supabase.co';
  var KEY = (typeof SUPABASE_ANON_KEY !== 'undefined' && SUPABASE_ANON_KEY) ? SUPABASE_ANON_KEY : 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var CONTENT = ['abuelhamd_news', 'abuelhamd_hidden_sections', 'abuelhamd_malls', 'abuelhamd_malls_sale'];
  var PROPS = 'abuelhamd_properties';
  var log = [];
  window.__syncFix1090Log = log;

  function note(o) { try { log.push(o); if (log.length > 40) log.shift(); } catch (e) {} }
  function hasSession() { try { return typeof window.cloudHasSession === 'function' ? !!window.cloudHasSession() : false; } catch (e) { return false; } }
  function adminDevice() {
    try { return localStorage.getItem('abuelhamd_admin_device') === '1' || document.documentElement.classList.contains('adm-on'); } catch (e) { return false; }
  }
  function dirtyGet() {
    try { if (typeof window.__cloudDirtyGet === 'function') return window.__cloudDirtyGet() || []; } catch (e) {}
    try { return JSON.parse(localStorage.getItem('abuelhamd_cloud_dirty') || '[]'); } catch (e) { return []; }
  }
  function dirtySet(a) { try { localStorage.setItem('abuelhamd_cloud_dirty', JSON.stringify(a)); } catch (e) {} }
  function localVal(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
  function same(a, b) { try { return JSON.stringify(a) === JSON.stringify(b); } catch (e) { return false; } }

  /* التطبيق بيعمل الرسم والتخزين في cloudAssignLocal — بنستخدمه لو موجود */
  function applyKey(key, value) {
    var before = localVal(key);
    if (same(before, value)) return false;
    try {
      if (typeof window.cloudAssignLocal === 'function') window.cloudAssignLocal(key, value);
    } catch (e) { note({err: 'assign ' + key}); }
    if (!same(localVal(key), value)) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { note({err: 'ls ' + key}); }
    }
    note({applied: key, before: Array.isArray(before) ? before.length : null, after: Array.isArray(value) ? value.length : null});
    return true;
  }

  function pubHeaders() { return { apikey: KEY, Authorization: 'Bearer ' + KEY }; }
  /* ١٠٩٠ب: بنقرا المفاتيح وتواريخها الأول (طلب صغير) وبعدين القيم اللي اتغيّرت بس —
     الطلب القديم كان بينزّل العروض (~١ م.ب) مع كل فتحة وكل رجوع للتطبيق. */
  function getPublicMeta(keys) {
    return fetch(URL_ + '/rest/v1/public_kv?select=key,updated_at&key=in.(' + keys.join(',') + ')', { headers: pubHeaders(), cache: 'no-store', credentials: 'omit' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  function getPublicValues(keys) {
    if (!keys.length) return Promise.resolve([]);
    return fetch(URL_ + '/rest/v1/public_kv?select=key,value,updated_at&key=in.(' + keys.join(',') + ')', { headers: pubHeaders(), cache: 'no-store', credentials: 'omit' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  function syncMetaGet() { try { return JSON.parse(localStorage.getItem('abuelhamd_sync_meta') || '{}'); } catch (e) { return {}; } }
  function syncMetaStamp(key, ts) { try { var m = syncMetaGet(); m[key] = ts || Date.now(); localStorage.setItem('abuelhamd_sync_meta', JSON.stringify(m)); } catch (e) {} }

  /* ١ + ٢: سحب المحتوى العام بلا جلسة، وفكّ قفل الطابور للزائر */
  function pullPublic() {
    var keys = CONTENT.concat([PROPS]);
    var meta = syncMetaGet();
    var dirty = dirtyGet();
    var adminNoSession = adminDevice() && !hasSession();
    return getPublicMeta(keys).then(function (rows) {
      var need = [];
      (rows || []).forEach(function (r) {
        if (!r || !r.key) return;
        var cu = Date.parse(r.updated_at) || 0;
        var local = localStorage.getItem(r.key);
        if (local === null) { need.push(r.key); return; }
        if (dirty.indexOf(r.key) !== -1) { if (!adminNoSession) need.push(r.key); return; }
        if (cu > (meta[r.key] || 0)) need.push(r.key);
      });
      if (!need.length) { note({pull: 'no change'}); return []; }
      return getPublicValues(need).then(function (vals) {
        var changed = [];
        (vals || []).forEach(function (r) {
          if (!r || !r.key) return;
          if (adminNoSession && dirty.indexOf(r.key) !== -1) { note({skippedDirty: r.key}); return; }
          var did = applyKey(r.key, r.value);
          syncMetaStamp(r.key, Date.parse(r.updated_at) || Date.now());
          if (did) changed.push(r.key);
        });
        if (!hasSession() && !adminDevice()) {
          var d = dirtyGet();
          var keep = d.filter(function (k) { return keys.indexOf(k) === -1; });
          if (keep.length !== d.length) { dirtySet(keep); note({released: d.length - keep.length, left: keep.length}); }
        }
        return changed;
      });
    }).catch(function (e) { note({pullErr: String((e && e.message) || e).slice(0, 60)}); });
  }

  /* ٣: اتحاد أخبار app_kv + public_kv — بجلسة بس (app_kv مش مقروء للزائر) */
  function tsOf(n) {
    try {
      if (n && typeof n._ts === 'number' && n._ts > 0) return n._ts;
      var d = String((n && n.date) || '').replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 1632); }).replace(/[۰-۹]/g, function (c) { return String(c.charCodeAt(0) - 1776); });
      var iso = d.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
      if (iso) return new Date(+iso[1], (+iso[2]) - 1, +iso[3]).getTime();
      var m = d.match(/(\d{1,2})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{2,4})/);
      if (m) { var y = +m[3] < 100 ? 2000 + (+m[3]) : +m[3]; return new Date(y, (+m[2]) - 1, +m[1]).getTime(); }
    } catch (e) {}
    return 0;
  }
  function newsUnion() {
    if (!hasSession()) return Promise.resolve(null);
    if (dirtyGet().indexOf('abuelhamd_news') !== -1) { note({unionSkipped: 'dirty news'}); return Promise.resolve(null); }
    return Promise.resolve(typeof window.cloudGetToken === 'function' ? window.cloudGetToken() : null).then(function (tok) {
      if (!tok) return null;
      var opts = { cache: 'no-store' };
      return Promise.all([
        fetch(URL_ + '/rest/v1/app_kv?select=value&key=eq.abuelhamd_news', { headers: { apikey: KEY, Authorization: 'Bearer ' + tok }, cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : []; }),
        fetch(URL_ + '/rest/v1/public_kv?select=value&key=eq.abuelhamd_news', { headers: pubHeaders(), cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : []; })
      ]).then(function (res) {
        var a = (res[0] && res[0][0] && res[0][0].value) || [];
        var b = (res[1] && res[1][0] && res[1][0].value) || [];
        if (!Array.isArray(a)) a = [];
        if (!Array.isArray(b)) b = [];
        if (!a.length && !b.length) return null;
        var byId = {}, order = [];
        a.concat(b).forEach(function (n) {
          if (!n) return;
          var id = n.id || (String(n.title || '') + '|' + String(n.date || ''));
          if (!byId[id]) { byId[id] = n; order.push(id); }
        });
        var merged = order.map(function (id) { return byId[id]; });
        merged.sort(function (x, y) { return (tsOf(y) - tsOf(x)); });
        var grew = merged.length - Math.max(a.length, b.length);
        if (grew > 0) {
          applyKey('abuelhamd_news', merged);
          note({newsUnion: {app: a.length, pub: b.length, merged: merged.length, added: grew}});
        } else {
          note({newsUnion: {app: a.length, pub: b.length, merged: merged.length, added: 0}});
        }
        return merged.length;
      });
    }).catch(function (e) { note({unionErr: String((e && e.message) || e).slice(0, 60)}); });
  }

  /* ٤: بانر المزامنة — overlay ثابت بأنماط inline، بيظهر بهدوء، ومش بيغيّر أي ارتفاع */
  function bannerEl() {
    var b = document.getElementById('cloudSyncBanner');
    if (b) return b;
    b = document.createElement('div');
    b.id = 'cloudSyncBanner';
    b.setAttribute('dir', 'rtl');
    b.setAttribute('role', 'status');
    b.style.cssText = 'position:fixed;left:10px;right:10px;bottom:calc(76px + env(safe-area-inset-bottom));max-width:460px;margin:0 auto;' +
      'z-index:2147483000;background:rgba(127,29,29,.94);color:#fff;border:1px solid rgba(239,68,68,.75);border-radius:14px;' +
      'padding:9px 12px;font:800 12px/1.55 Cairo,Tahoma,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.28);' +
      'display:none;opacity:0;transition:opacity .22s ease;pointer-events:auto;backdrop-filter:blur(2px);';
    document.body.appendChild(b);
    return b;
  }
  function paintBanner() {
    try {
      var b = document.getElementById('cloudSyncBanner');
      var dirty = dirtyGet();
      var allowed = adminDevice();
      if (!dirty.length || !allowed) {
        if (b) { b.style.opacity = '0'; setTimeout(function () { if (b && b.style.opacity === '0') b.style.display = 'none'; }, 240); }
        return;
      }
      b = bannerEl();
      if (b.getAttribute('data-sf1090') !== '1') {
        b.setAttribute('data-sf1090', '1');
        b.className = '';
        b.style.cssText = 'position:fixed;left:10px;right:10px;bottom:calc(76px + env(safe-area-inset-bottom));max-width:460px;margin:0 auto;' +
          'z-index:2147483000;background:rgba(127,29,29,.94);color:#fff;border:1px solid rgba(239,68,68,.75);border-radius:14px;' +
          'padding:9px 12px;font:800 12px/1.55 Cairo,Tahoma,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.28);' +
          'display:none;opacity:0;transition:opacity .22s ease;pointer-events:auto;backdrop-filter:blur(2px);';
      }
      var n = 0;
      try { if (dirty.indexOf(PROPS) !== -1 && typeof window.propsDelta === 'function') { var ch = window.propsDelta(localStorage.getItem(PROPS)); n = ch ? ch.length : 0; } } catch (e) {}
      var head = n > 0
        ? ' على جهازك ' + n + ' إعلان مش مرفوع للسحابة'
        : ' فيه تعديلات على جهازك لسه ما اترفعتش للسحابة';
      var why = '';
      try { why = (typeof window.__cloudLastError === 'function' && window.__cloudLastError()) ? String(window.__cloudLastError()).slice(0, 90) : ''; } catch (e) {}
      b.innerHTML = '<div style="display:flex;align-items:flex-start;gap:7px">' +
        '<i class="fa-solid fa-cloud-arrow-up" style="margin-top:2px;opacity:.85"></i>' +
        '<div style="flex:1 1 auto;min-width:0">' + head +
        (why ? '<div style="margin-top:3px;font-weight:700;font-size:11px;color:#fecaca">' + why + '</div>' : '') +
        '</div>' +
        '<button type="button" onclick="try{window.__cloudRetry()}catch(e){}" style="flex:0 0 auto;background:#fff;color:#b91c1c;border:0;border-radius:9px;padding:5px 10px;font:900 11.5px Cairo,Tahoma,sans-serif;cursor:pointer">ارفعهم</button>' +
        '<button type="button" aria-label="إغلاق" style="flex:0 0 auto;background:transparent;border:0;color:#fecaca;font:900 15px Cairo,Tahoma,sans-serif;cursor:pointer;padding:0 2px">×</button>' +
        '</div>';
      b.querySelectorAll('button')[1].onclick = function () { b.style.opacity = '0'; setTimeout(function () { b.style.display = 'none'; }, 240); };
      b.style.display = 'block';
      requestAnimationFrame(function () { b.style.opacity = '1'; });
    } catch (e) { note({err: 'banner'}); }
  }
  try { window.updateCloudSyncBanner = paintBanner; } catch (e) {}

  /* حالة للقياس */
  window.__syncFix1090State = function () {
    var news = localVal('abuelhamd_news') || [];
    var props = localVal(PROPS) || [];
    return {
      build: window.SOHAG_BUILD || null,
      session: hasSession(),
      admin: adminDevice(),
      dirty: dirtyGet(),
      newsCount: news.length,
      newsNewest: news.map(function (n) { return n && n.date; }).filter(Boolean).sort().pop() || null,
      propsCount: props.length,
      ticker: (document.getElementById('liveNewsTickerText') || {}).textContent || null,
      banner: (function () { var b = document.getElementById('cloudSyncBanner'); return b ? {display: b.style.display, pos: getComputedStyle(b).position, h: Math.round(b.getBoundingClientRect().height)} : null; })(),
      log: log.slice(-8)
    };
  };

  function boot() {
    setTimeout(pullPublic, 1200);
    setTimeout(pullPublic, 5000);
    setTimeout(function () { newsUnion().then(function () { try { if (typeof window.refreshLiveNewsTicker === 'function') window.refreshLiveNewsTicker(); } catch (e) {} }); }, 2600);
    setTimeout(paintBanner, 600);
    var lastPull = 0;
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) return;
      paintBanner();
      if (Date.now() - lastPull < 60000) return;   /* ١٠٩٠ب: مفيش سحب مع كل رجوع — دقيقة على الأقل */
      lastPull = Date.now(); pullPublic(); newsUnion();
    });
    window.addEventListener('pageshow', function () { pullPublic(); paintBanner(); });
    window.addEventListener('online', function () { pullPublic(); });
    setInterval(function () { try { paintBanner(); } catch (e) {} }, 15000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
