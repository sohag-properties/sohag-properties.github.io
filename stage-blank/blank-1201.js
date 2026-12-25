(function(){
/* blank-1202 — النسخة الفاضية: صفر بيانات. بتقطع كل قراءة بيانات من السيرفر وبتمسح الكاش المحلي.
   مفيش أي كتابة على اللايف ولا على public_kv. البوابة والهيدر والأقسام والتنقل زي ما هم. */
  try {
    localStorage.setItem('abuelhamd_properties','[]');
    localStorage.setItem('abuelhamd_malls','[]');
    localStorage.setItem('abuelhamd_malls_sale','[]');
    localStorage.setItem('abuelhamd_news','[]');
    localStorage.setItem('abuelhamd_pending','[]');
    localStorage.removeItem('abuelhamd_hidden_sections');
  } catch (e) {}
  var _f = window.fetch;
  function json(body) {
    return Promise.resolve(new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } }));
  }
  window.fetch = function (u, o) {
    var url = (typeof u === 'string') ? u : ((u && u.url) || '');
    if (/build\.json/i.test(url)) return json('{"build":"900"}');
    if (/supabase\.co\/rest\/v1\//i.test(url)) return json('[]');
    if (/data\/props\.json|airport-strip\.json|services-hub\.json|cad-services\.json/i.test(url)) return json('{"items":[]}');
    return _f.apply(this, arguments);
  };
  function wipe() {
    var t = document.getElementById('liveNewsTickerText');
    if (t) t.textContent = '';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wipe);
  else wipe();
  window.addEventListener('load', function () { setTimeout(wipe, 300); setTimeout(wipe, 1500); });
  window.__BLANK_BUILD = 1;
})();
