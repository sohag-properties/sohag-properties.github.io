(function(){
/* blank-1201 — النسخة الفاضية: بتقطع كل قراءة بيانات من السيرفر وبتمسح الكاش المحلي.
   مفيش أي كتابة على اللايف ولا على public_kv. البوابة والهيدر والأقسام والتنقل زي ما هم. */
  var ZERO_KEYS = ['abuelhamd_properties','abuelhamd_pending','abuelhamd_news','abuelhamd_malls','abuelhamd_malls_sale'];
  try {
    localStorage.setItem('abuelhamd_properties','[]');
    localStorage.setItem('abuelhamd_malls','[]');
    localStorage.setItem('abuelhamd_malls_sale','[]');
    localStorage.setItem('abuelhamd_news','[]');
    localStorage.setItem('abuelhamd_pending','[]');
    localStorage.removeItem('abuelhamd_hidden_sections');
  } catch (e) {}
  var _f = window.fetch;
  function blank(url) {
    if (/supabase\.co\/rest\/v1\//i.test(url)) return true;
    if (/data\/props\.json/i.test(url)) return true;
    if (/airport-strip\.json|services-hub\.json|cad-services\.json/i.test(url)) return true;
    return false;
  }
  window.fetch = function (u, o) {
    var url = (typeof u === 'string') ? u : ((u && u.url) || '');
    if (blank(url)) {
      var body = /props\.json|airport-strip|services-hub|cad-services/i.test(url) ? '{"items":[]}' : '[]';
      return Promise.resolve(new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } }));
    }
    return _f.apply(this, arguments);
  };
  window.__BLANK_BUILD = 1;
})();
