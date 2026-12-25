/* sync-dualwrite-ds1095.js — حفظ مفاتيح المحتوى وضمان وصولها للقراء (ستيدج).
   الاكتشاف اللي غيّر التصميم (١٩ ديسمبر، بالدليل): قاعدة البيانات فيها trigger
   بينسخ أي كتابة على app_kv إلى public_kv تلقائيًا (نفس القيمة، خلال ~١ ثانية)،
   وجلسة الأدمن (authenticated) **ممنوعة** من الكتابة المباشرة على public_kv:
   {"code":"42501","hint":"GRANT INSERT, UPDATE ON public.public_kv TO authenticated"}.
   فالتصميم الصح: نكتب app_kv مرة واحدة، وبعدها نتأكد إن النسخة وصلت public_kv.
   لو ما وصلتش، العملية تفشل برسالة عربية صريحة — مفيش «نجح نص نجاح».
   الحارس (1093) بيفضل شغال قبل أي كتابة. */
(function () {
  'use strict';
  if (window.__newsUnionEnabled) { /* الاتحاد مش مطلوب مع النسخ التلقائي */ }
  if (window.__syncDual1095) return;
  window.__syncDual1095 = 1;

  var URL_ = (typeof SUPABASE_URL !== 'undefined' && SUPABASE_URL) ? SUPABASE_URL : 'https://ddjdejmzuucdbsprigbz.supabase.co';
  var KEY = (typeof SUPABASE_ANON_KEY !== 'undefined' && SUPABASE_ANON_KEY) ? SUPABASE_ANON_KEY : 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var KEYS = ['abuelhamd_news', 'abuelhamd_hidden_sections', 'abuelhamd_malls', 'abuelhamd_malls_sale'];
  var VERIFY_TRIES = 6, VERIFY_GAP = 400;
  var log = [];
  window.__syncDual1095Log = log;
  function note(o) { try { log.push(o); if (log.length > 40) log.shift(); } catch (e) {} }

  function toast(msg, ok) {
    try { if (typeof window.showToast === 'function') { window.showToast(msg); return; } } catch (e) {}
    try { if (typeof window.showSaveBanner === 'function') { window.showSaveBanner(!!ok, msg); return; } } catch (e) {}
  }

  /* 1226g: وجود الصف نفسه (مش طول القيمة) — يشتغل مع المصفوفات والكائنات */
  function readExists(tbl, key, tok) {
    return fetch(URL_ + '/rest/v1/' + tbl + '?select=key&key=eq.' + encodeURIComponent(key), {
      headers: { apikey: KEY, Authorization: 'Bearer ' + (tok || KEY) }, cache: 'no-store'
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!Array.isArray(j)) return null;          /* مقدرناش نقرا — مش خطر، بنكمل */
      return j.length > 0;
    }).catch(function () { return null; });
  }

  function readCount(tbl, key, tok) {
    return fetch(URL_ + '/rest/v1/' + tbl + '?select=value&key=eq.' + encodeURIComponent(key), {
      headers: { apikey: KEY, Authorization: 'Bearer ' + (tok || KEY) }, cache: 'no-store'
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      var v = (j && j[0] && j[0].value) || null;
      return Array.isArray(v) ? v.length : null;
    }).catch(function () { return null; });
  }

  function readValue(tbl, key, tok) {
    return fetch(URL_ + '/rest/v1/' + tbl + '?select=value&key=eq.' + encodeURIComponent(key), {
      headers: { apikey: KEY, Authorization: 'Bearer ' + (tok || KEY) }, cache: 'no-store'
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      return (j && j[0] && j[0].value) || null;
    }).catch(function () { return null; });
  }

  function writeApp(key, raw, tok) {
    var ts = new Date().toISOString();
    var body = '{"key":' + JSON.stringify(key) + ',"value":' + raw + ',"updated_at":' + JSON.stringify(ts) + '}';
    return fetch(URL_ + '/rest/v1/app_kv', {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: body
    }).then(function (r) {
      return r.ok ? { ok: true, status: r.status } : r.text().then(function (t) { return { ok: false, status: r.status, body: String(t).slice(0, 160) }; });
    }).catch(function (e) { return { ok: false, status: 0, body: String((e && e.message) || e).slice(0, 80) }; });
  }

  /* 1226h: مقارنة عميقة بعد تطبيع ترتيب المفاتيح — مش مقارنة نص.
     وبنفرّق بين «الصف مش موجود» و«الصف موجود والقيمة لسه ما وصلتش» (تأخير mirror). */
  function normVal(v) {
    try {
      return JSON.stringify(v, function (k, val) {
        if (val && typeof val === 'object' && !Array.isArray(val)) {
          var o = {}; Object.keys(val).sort().forEach(function (kk) { o[kk] = val[kk]; }); return o;
        }
        return val;
      });
    } catch (e) { return null; }
  }
  function sameVal(a, b) { var na = normVal(a), nb = normVal(b); return na !== null && na === nb; }

  function waitMirror(key, raw, tok) {
    var want = null;
    try { want = JSON.parse(raw); } catch (e) { want = raw; }
    var tries = 0, sawRow = false;
    var MAX = 16, GAP = 600;   /* ~9.6 ثانية صبر — الـtrigger بياخد ثانية تقريبًا */
    return new Promise(function (resolve) {
      (function poll() {
        tries++;
        readValue('public_kv', key, tok).then(function (v) {
          if (v !== null) sawRow = true;
          if (v !== null && sameVal(v, want)) return resolve({ ok: true, tries: tries });
          if (tries >= MAX) return resolve({ ok: false, tries: tries, sawRow: sawRow });
          setTimeout(poll, GAP);
        });
      })();
    });
  }

  function save(key) {
    var raw = null;
    try { raw = localStorage.getItem(key); } catch (e) { raw = null; }
    if (raw === null) return Promise.resolve({ uploaded: false, reason: 'مفيش قيمة محلية' });
    return Promise.resolve(typeof window.cloudGetToken === 'function' ? window.cloudGetToken() : null).then(function (tok) {
      if (!tok) { note({ key: key, result: 'no-session' }); return { uploaded: false, reason: 'مفيش تسجيل دخول للسحابة — التغيير على الجهاز بس' }; }
      /* 1226g: الفحص بقى وجود + تطابق بدل العدّ بالأطوال.
         العدّ كان بيرجّع null لأي مفتاح قيمته مش مصفوفة، فالحارس كان بيرفض كل حفظ للأبد.
         المنع في حالة واحدة بس: السحابة فيها قيمة والمحلي مش موجود. */
      return Promise.all([readExists('app_kv', key, tok), readExists('public_kv', key, tok)]).then(function (exists) {
        var localExists = raw !== null;
        note({ key: key, result: 'check', app: exists[0], pub: exists[1], local: localExists });
        if ((exists[0] === true || exists[1] === true) && !localExists) {
          var msg = 'الرفع اتوقف: السحابة فيها نسخة والمحلي فاضي — مش هنكتب فوق نسخة أحدث';
          note({ key: key, result: 'guarded', app: exists[0], pub: exists[1], local: localExists });
          toast(msg, false);
          return { uploaded: false, reason: msg };
        }
        return writeApp(key, raw, tok).then(function (w) {
          if (!w.ok) {
            var m1 = 'الحفظ فشل: app_kv (' + w.status + ') — الخبر ما اتحفظش، جرّب تاني';
            note({ key: key, result: 'write-failed', detail: w });
            toast(m1, false);
            return { uploaded: false, reason: m1 };
          }
          return waitMirror(key, raw, tok).then(function (v) {
            note({ key: key, result: v.ok ? 'ok' : (v.sawRow ? 'mirror-delayed' : 'mirror-missing'), tries: v.tries });
            if (!v.ok) {
              var m2 = v.sawRow
                ? 'الحفظ اتحفظ، والسحابة لسه بتحدّث نسخة القراء — استنى لحظة وجرّب تاني'
                : 'الحفظ اتحفظ بس نسخة القراء ما وصلتش — جرّب تاني';
              toast(m2, false);
              return { uploaded: false, reason: m2 };
            }
            try { if (typeof window.syncMetaStamp === 'function') window.syncMetaStamp(key, Date.now()); } catch (e) {}
            return { uploaded: true, reason: '' };
          });
        });
      });
    }).catch(function (e) {
      note({ key: key, result: 'error', err: String((e && e.message) || e).slice(0, 80) });
      return { uploaded: false, reason: 'خطأ غير متوقع في الحفظ: ' + String((e && e.message) || e).slice(0, 60) };
    });
  }

  function install() {
    var orig = window.cloudFlushKey;
    if (typeof orig !== 'function') return false;
    if (orig.__dual1095v2) return false;
    var wrapped = function (key) {
      if (KEYS.indexOf(key) === -1) return orig.apply(this, arguments);
      return save(key);
    };
    wrapped.__dual1095 = 1; wrapped.__dual1095v2 = 1;
    window.cloudFlushKey = wrapped;
    return true;
  }

  /* نقاط قياس/اختبار */
  window.__dual1095Counts = function (key) {
    return Promise.resolve(typeof window.cloudGetToken === 'function' ? window.cloudGetToken() : null).then(function (tok) {
      if (!tok) return { ok: false, reason: 'no-session' };
      return Promise.all([readCount('app_kv', key, tok), readCount('public_kv', key, tok)]).then(function (c) { return { app: c[0], pub: c[1] }; });
    });
  };
  window.__dual1095Delete = function (key) {
    return Promise.resolve(typeof window.cloudGetToken === 'function' ? window.cloudGetToken() : null).then(function (tok) {
      if (!tok) return { ok: false, reason: 'no-session' };
      return Promise.all(['app_kv', 'public_kv'].map(function (t) {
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
