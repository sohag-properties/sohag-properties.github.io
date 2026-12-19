/* stage v403: زر ثابت بيفتح قسم الخدمات (نسخة تجريبية من رسم الكاد) — مفيش أي تغيير في كود التطبيق نفسه */
(function () {
  function add() {
    if (document.getElementById('cadSvcBtn')) return;
    var a = document.createElement('a');
    a.id = 'cadSvcBtn';
    a.href = 'cad-services.html';
    a.textContent = 'الخدمات (تجريبي)';
    a.style.cssText = 'position:fixed;left:10px;bottom:78px;z-index:9998;background:#12233a;color:#e6c36a;border:1px solid #c9a24a;border-radius:999px;padding:10px 14px;font:800 13px system-ui,Tahoma,sans-serif;text-decoration:none;box-shadow:0 6px 18px rgba(0,0,0,.35)';
    document.body.appendChild(a);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
})();
