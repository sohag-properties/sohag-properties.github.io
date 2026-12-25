/* sync-union-ds1091.js — اتحاد شريط آخر الأخبار من app_kv + public_kv (ستيدج).
   ليه ملف منفصل: تعديل الملف الكبير على GitHub رجع «File could not be edited»، والملف ده
   بيضيف نفس السلوك من غير ما يلمس الباقي.
   السلوك:
   1. بيطلب app_kv (بجلسة أدمن لو موجودة، وإلا بالمفتاح العام) و public_kv لنفس المفتاح.
   2. بيدمج الاتنين، بيشيل التكرار بالـid، ويرتب الأحدث الأول.
   3. لو النتيجة أطول من أي مصدر لوحده، بيطبّقها على التطبيق عن طريق cloudAssignLocal.
   4. الزائر: app_kv بيرجع 42501 (RLS) — بيتسجل مرة واحدة في الجلسة ومش بيتكرر.
   كل شيء داخل try/catch، ومفيش أي كتابة على السيرفر. */
(function () {
  'use strict';
  if (window.__syncUnion1091) return;
  window.__syncUnion1091 = 1;

  var URL_ = (typeof SUPABASE_URL !== 'undefined' && SUPABASE_URL) ? SUPABASE_URL : 'https://ddjdejmzuucdbsprigbz.supabase.co';
  var KEY = (typeof SUPABASE_ANON_KEY !== 'undefined' && SUPABASE_ANON_KEY) ? SUPABASE_ANON_KEY : 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var NEWS = 'abuelhamd_news';
  /* الحارس (1093) بيتحمّل من هنا بدل تعديل index.html — بيحرس مفاتيح المحتوى
     من أي رفع بيقصّر المصفوفة، وبيرجع يحاول يلفّ cloudFlushKey لحد ما يظهر. */
  try {
    if (!window.__syncGuard1093) {
      var gs = document.createElement('script');
      gs.src = '/stage-mock1/sync-guard-ds1093.js?v=1';
      gs.async = true;
      (document.head || document.documentElement).appendChild(gs);
    }
  } catch (e) {}

  var log = [];
  window.__syncUnion1091Log = log;
  function note(o) { try { log.push(o); if (log.length > 30) log.shift(); } catch (e) {} }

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

  function apply(list) {
    try {
      if (typeof window.cloudAssignLocal === 'function') { window.cloudAssignLocal(NEWS, list); return true; }
    } catch (e) { note({err: 'assign'}); }
    try { localStorage.setItem(NEWS, JSON.stringify(list)); } catch (e) { note({err: 'ls'}); }
    return false;
  }

  function run() {
    var ck = 'sf1091_union:' + location.pathname;
    var cached = null;
    try { cached = sessionStorage.getItem(ck); } catch (e) {}
    if (cached && cached.indexOf('denied:') === 0) {
      var at = +cached.split(':')[1] || 0;
      if (Date.now() - at < 600000) { note({union: 'skipped-denied-cached', page: location.pathname}); return; }
    }
    var tokP = (typeof window.cloudGetToken === 'function') ? Promise.resolve(window.cloudGetToken()).catch(function () { return null; }) : Promise.resolve(null);
    tokP.then(function (tok) {
      var appP = fetch(URL_ + '/rest/v1/app_kv?select=value&key=eq.' + NEWS, {
        headers: { apikey: KEY, Authorization: 'Bearer ' + (tok || KEY) }, cache: 'no-store'
      }).then(function (r) {
        return r.ok ? r.json().then(function (j) { return { status: r.status, rows: j }; })
                    : r.text().then(function (t) { return { status: r.status, err: String(t).replace(/\s+/g, ' ').slice(0, 140) }; });
      }).catch(function (e) { return { status: 0, err: String((e && e.message) || e).slice(0, 80) }; });
      var pubP = fetch(URL_ + '/rest/v1/public_kv?select=value&key=eq.' + NEWS, {
        headers: { apikey: KEY, Authorization: 'Bearer ' + KEY }, cache: 'no-store'
      }).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; });
      Promise.all([appP, pubP]).then(function (res) {
        var app = res[0] || {}, pubRows = res[1] || [];
        var a = (app.rows && app.rows[0] && app.rows[0].value) || [];
        var b = (pubRows[0] && pubRows[0].value) || [];
        if (!Array.isArray(a)) a = [];
        if (!Array.isArray(b)) b = [];
        if (app.status !== 200) {
          try { sessionStorage.setItem(ck, 'denied:' + Date.now()); } catch (e) {}
          note({ union: { appStatus: app.status, appErr: app.err || null, pub: b.length, applied: false } });
          return;
        }
        try { sessionStorage.setItem(ck, 'ok:' + Date.now()); } catch (e) {}
        var byId = {}, order = [];
        a.concat(b).forEach(function (n) {
          if (!n) return;
          var id = n.id || (String(n.title || '') + '|' + String(n.date || ''));
          if (!byId[id]) { byId[id] = n; order.push(id); }
        });
        var merged = order.map(function (id) { return byId[id]; });
        merged.sort(function (x, y) { return (tsOf(y) - tsOf(x)); });
        var grew = merged.length - Math.max(a.length, b.length);
        note({ union: { appStatus: 200, app: a.length, pub: b.length, merged: merged.length, added: grew } });
        if (grew > 0) {
          apply(merged);
          try { if (typeof window.refreshLiveNewsTicker === 'function') window.refreshLiveNewsTicker(); } catch (e) {}
        }
      }).catch(function (e) { note({ err: String((e && e.message) || e).slice(0, 60) }); });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(run, 2600); });
  else setTimeout(run, 2600);
})();
