/* لوحة المدن — زرار دخول لوحة تحكم المدن من شريط أدوات الإدارة (ستيدج فقط).
   ملف مستقل: مش بيعدّل أي HTML. بيضيف زرار واحد جوه شريط الإدارة وقت التشغيل،
   وبياخد نفس كلاس أزرار الإدارة (admin-only-btn) فمبيبانش للزائر العادي خالص. */
(function () {
  'use strict';

  function add() {
    if (document.getElementById('cityControlPanelLink')) return;
    var anchor = document.getElementById('pubPanelBtn');
    var box = anchor && anchor.parentElement;
    if (!box) return;

    var link = document.createElement('a');
    link.id = 'cityControlPanelLink';
    link.href = 'city-panel/';
    link.target = '_blank';
    link.rel = 'noopener';
    link.title = 'لوحة المدن';
    link.className = 'admin-only-btn bg-navy-700 hover:bg-navy-800 border border-gold-400 text-gold-300 text-xs font-black px-3 py-2 rounded-xl flex items-center gap-1.5 transition cursor-pointer';
    link.innerHTML = '<i class="fa-solid fa-map-location-dot"></i><span>لوحة المدن</span>';

    box.insertBefore(link, anchor.nextSibling);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', add, { once: true });
  } else {
    add();
  }
})();
