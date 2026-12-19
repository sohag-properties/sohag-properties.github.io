/* sync-dualwrite-ds1095.js — كتابة مزدوجة لمفاتيح المحتوى (ستيدج).
   القرار (من المالك عبر المطور الرئيسي): القارئ يفضل على public_kv، والبانل يكتب
   في app_kv و public_kv في نفس العملية. لو أي واحدة فشلت، العملية كلها تفشل
   وبترجع رسالة عربية صريحة — مفيش «نجح نص نجاح».
   الحارس (1093) بيفضل شغال قبل أي كتابة.
   المفاتيح: أخبار / أقسام مخفية / مولات / مولات للبيع. (العروض ليها مسار مختلف.) */
(function () {
  'use strict';
  /* ١٠٩٥: القرار إن القارئ يفضل على public_kv ومفيش اتحاد في المتصفح.
     بنقفل ملف الاتحاد (1091) قبل ما يشتغل: هو بيرجع فورًا لو __syncUnion1091 موجود.
     لو حبينا نرجّع الاتحاد بعدين: window.__newsUnionEnabled = true قبل التحميل. */
  if (!window.__newsUnionEnabled) {
    try { window.__syncUnion1091 = 1; } catch (e) {}
    /* قفل إضافي: ملف الاتحاد بيحترم كاش «denied» لمدة ١٠ دقايق لكل مسار.
       بنحطه هنا عشان ما يبعتش طلب app_kv أصلاً. */
    try { sessionStorage.setItem('sf1091_union:' + location.pathname, 'denied:' + Date.now()); } catch (e) {}
  }
  if (window.__syncDual1095) return;
  window.__syncDual1095 = 1;

  var URL_ = (typeof SUPABASE_URL !== 'undefined' && SUPABASE_URL) ? SUPABASE_URL : 'https://ddjdejmzuucdbsprigbz.supabase.co';
  var KEY = (typeof SUPABASE_ANON_KEY !== 'undefined' && SUPABASE_ANON_KEY) ? SUPABASE_ANON_KEY : 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var KEYS = ['abuelhamd_news', 'abuelhamd_hidden_sections', 'abuelhamd_malls', 'abuelhamd_malls_sale'];
  var TABLES = ['app_kv', 'public_kv'];
  var log = [];
  window.__syncDual1095Log = log;
  function note(o) { try { log.push(o); if (log.length > 40) log.shift(); } catch (e) {} }

  function toast(msg, ok) {
    try { if (typeof window.showToast === 'function') { window.showToast(msg); return; } } catch (e) {}
    try { if (typeof window.showSaveBanner === 'function') { window.showSaveBanner(!!ok, msg); return; } } catch (e) {}
  }

  function countOf(tbl, key, tok) {
    return fetch(URL_ + '/rest/v1/' + tbl + '?select=value&key=eq.' + encodeURIComponent(key), {
      headers: { apikey: KEY, Authorization: 'Bearer ' + (tok || KEY) }, cache: 'no-store'
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      var v = (j && j[0] && j[0].value) || null;
      return Array.isArray(v) ? v.length : null;
    }).catch(function () { return null; });
  }

  function write(tbl, key, raw, tok) {
    var ts = new Date().toISOString();
    var body = '{"key":' + JSON.stringify(key) + ',"value":' + raw + ',"updated_at":' + JSON.stringify(ts) + '}';
    return fetch(URL_ + '/rest/v1/' + tbl, {
      method: 'POST',
      headers: {
        apikey: KEY, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal'
      },
      body: body
    }).then(function (r) {
      return r.ok ? { tbl: tbl, ok: true } : r.text().then(function (t) { return { tbl: tbl, ok: false, status: r.status, body: String(t).slice(0, 160) }; });
    }).catch(function (e) { return { tbl: tbl, ok: false, status: 0, body: String((e && e.message) || e).slice(0, 80) }; });
  }

  function install() {
    var orig = window.cloudFlushKey;
    if (typeof orig !== 'function' || orig.__dual1095) return false;
    var wrapped = function (key) {
      if (KEYS.indexOf(key) === -1) return orig.apply(this, arguments);
      var raw = null;
      try { raw = localStorage.getItem(key); } catch (e) { raw = null; }
      if (raw === null) return orig.apply(this, arguments);
      return Promise.resolve(typeof window.cloudGetToken === 'function' ? window.cloudGetToken() : null).then(function (tok) {
        if (!tok) {
          note({ key: key, result: 'no-session' });
          return { uploaded: false, reason: 'مفيش تسجيل دخول للسحابة — التغيير على الجهاز بس' };
        }
        /* الحارس: ممنوع الكتابة لو المصفوفة المحلية أقل من أي نسخة على السحابة */
        return Promise.all([countOf('app_kv', key, tok), countOf('public_kv', key, tok)]).then(function (counts) {
          var localLen = null;
          try { localLen = JSON.parse(raw).length; } catch (e) {}
          var cloudMax = Math.max(counts[0] == null ? 0 : counts[0], counts[1] == null ? 0 : counts[1]);
          if (localLen !== null && cloudMax > localLen) {
            var msg = 'الرفع اتوقف: النسخة المحلية أقل من السحابة (' + localLen + ' مقابل ' + cloudMax + ')';
            note({ key: key, result: 'guarded', local: localLen, app: counts[0], pub: counts[1] });
            toast(msg, false);
            return { uploaded: false, reason: msg };
          }
          return Promise.all(TABLES.map(function (t) { return write(t, key, raw, tok); })).then(function (res) {
            var failed = res.filter(function (r) { return !r.ok; });
            note({ key: key, result: failed.length ? 'partial' : 'ok', detail: res });
            if (failed.length) {
              var msg = 'الحفظ فشل: ' + failed.map(function (f) { return f.tbl + (f.status ? ' (' + f.status + ')' : ''); }).join(' + ') +
                        ' — الخبر ما اتحفظش في كل الأماكن، جرّب تاني';
              toast(msg, false);
              return { uploaded: false, reason: msg };
            }
            try { if (typeof window.syncMetaStamp === 'function') window.syncMetaStamp(key, Date.now()); } catch (e) {}
            return { uploaded: true, reason: '' };
          });
        });
      }).catch(function (e) {
        note({ key: key, result: 'error', err: String((e && e.message) || e).slice(0, 80) });
        return { uploaded: false, reason: 'خطأ غير متوقع في الحفظ: ' + String((e && e.message) || e).slice(0, 60) };
      });
    };
    wrapped.__dual1095 = 1;
    window.cloudFlushKey = wrapped;
    return true;
  }

  /* نقطة اختبار يدوية: بتكتب نفس المفتاح في الجدولين وترجّع النتيجة.
     بتشتغل بجلسة أدمن بس، ومابتلمسش أي مفتاح إنتاج لو اتنادت بمفتاح تجريبي. */
  window.__dual1095Test = function (key, value) {
    var raw = JSON.stringify(value);
    return Promise.resolve(typeof window.cloudGetToken === 'function' ? window.cloudGetToken() : null).then(function (tok) {
      if (!tok) return { ok: false, reason: 'no-session' };
      return Promise.all(TABLES.map(function (t) { return write(t, key, raw, tok); })).then(function (res) {
        note({ test: key, detail: res });
        return { ok: res.every(function (r) { return r.ok; }), detail: res };
      });
    });
  };
  window.__dual1095Counts = function (key) {
    return Promise.resolve(typeof window.cloudGetToken === 'function' ? window.cloudGetToken() : null).then(function (tok) {
      if (!tok) return { ok: false, reason: 'no-session' };
      return Promise.all([countOf('app_kv', key, tok), countOf('public_kv', key, tok)]).then(function (c) {
        return { app: c[0], pub: c[1] };
      });
    });
  };
  window.__dual1095Delete = function (key) {
    return Promise.resolve(typeof window.cloudGetToken === 'function' ? window.cloudGetToken() : null).then(function (tok) {
      if (!tok) return { ok: false, reason: 'no-session' };
      return Promise.all(TABLES.map(function (t) {
        return fetch(URL_ + '/rest/v1/' + t + '?key=eq.' + encodeURIComponent(key), { method: 'DELETE', headers: { apikey: KEY, Authorization: 'Bearer ' + tok } })
          .then(function (r) { return { tbl: t, ok: r.ok, status: r.status }; });
      })).then(function (res) { note({ deleted: key, detail: res }); return res; });
    });
  };

  function boot() {
    if (!install()) {
      var tries = 0;
      var t = setInterval(function () { tries++; if (install() || tries > 60) clearInterval(t); }, 250);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
