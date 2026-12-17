/* ============================================================
   فيديوهات تهمك في مدينة سوهاج الجديدة — ستيدج فقط (v494)
   - البيانات من المفتاح abuelhamd_videos (app_kv_stage وقت الحفظ في السحابة)،
     مش هاردكود: أي فيديو جديد يظهر من غير أي تغيير في الكود.
   - مفيش إيموجي: أيقونات Font Awesome المستضافة عندنا.
   - ذهبي واحد: #EAB308 للتعبئة و #F5D77A للنص.
   - التشغيل جوه التطبيق بنفس مشغّل الفيديو الموجود (resolveEmbedVideo +
     videoPlayerModal) فمفيش خروج من التطبيق ولا صفحة تايهة.
   ============================================================ */
(function () {
  'use strict';
  var KEY = 'abuelhamd_videos';
  var GOLD = '#EAB308', GOLD_TXT = '#F5D77A';

  /* ٦١٥: ممنوع أي عنصر «مثال» — القائمة يدوية بالكامل من لوحة التحكم */
  var SAMPLES = [];
  try { if (typeof CLOUD_SYNC_KEYS !== 'undefined' && CLOUD_SYNC_KEYS.indexOf(KEY) === -1) CLOUD_SYNC_KEYS.push(KEY); } catch (e) {}

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (Array.isArray(v)) return v;
    } catch (e) {}
    return null;
  }
  function write(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
    if (typeof cloudSaveVerified === 'function') {
      cloudSaveVerified(KEY).then(function (r) {
        if (!r || !r.ok) { try { showToast('اتحفظ على الجهاز بس — السحابة مش راضية'); } catch (e) {} }
      });
    }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function openVid(url, title) {
    var resolved = (typeof resolveEmbedVideo === 'function') ? resolveEmbedVideo(url) : null;
    if (!resolved) { try { showToast('الرابط مش صالح'); } catch (e) {} return; }
    if (resolved.type === 'external') { try { showToast('الفيديو ده مش بيشتغل جوه التطبيق'); } catch (e) {} return; }
    var ttl = document.getElementById('videoPlayerTitle');
    if (ttl) ttl.textContent = title || 'فيديو';
    var vEl = document.getElementById('internalVideoEl');
    var iEl = document.getElementById('internalVideoIframe');
    if (vEl) { vEl.pause(); vEl.removeAttribute('src'); }
    if (iEl) iEl.src = '';
    if (resolved.type === 'video') {
      if (iEl) iEl.classList.add('hidden');
      if (vEl) { vEl.classList.remove('hidden'); vEl.src = resolved.src; vEl.play().catch(function () {}); }
    } else {
      if (vEl) vEl.classList.add('hidden');
      if (iEl) { iEl.classList.remove('hidden'); iEl.src = resolved.src; }
    }
    var m = document.getElementById('videoPlayerModal');
    if (m) { m.classList.remove('hidden'); m.classList.add('flex'); }
  }
  window.openVideoFromLibrary = openVid;
  var CURRENT = [];
  window.openVideoFromLibraryIndex = function (i) {
    var v = CURRENT[i];
    if (v) openVid(v.u, v.t);
  };

  function addVideo() {
    if (!window.isAdminMode) { try { showToast('الإضافة للإدارة بس'); } catch (e) {} return; }
    var title = prompt('عنوان الفيديو');
    if (!title) return;
    var url = prompt('رابط الفيديو (يوتيوب / تيك توك / فيسبوك / جوجل درايف / ملف mp4)');
    if (!url) return;
    var list = read() || [];
    list.push({ t: title.trim(), u: url.trim() });
    write(list);
    render();
    try { showToast('اتضاف الفيديو'); } catch (e) {}
  }
  window.addVideoEntry = addVideo;

  /* ٦٥١: عنصر عرض واحد للمالك — هيتشال أول ما المصفوفة الحقيقية توصل */
  var DEMO = [
    { t: 'جولة في الحي الثالث', s: 'نظرة سريعة على شوارع الحي الثالث ومستوى الترفيق فيه.', u: 'https://sohag-properties.github.io/media/fridge1.mp4', cover: '', sort: 1, demo: true }
  ];
  function render() {
    var box = document.getElementById('videosSection');
    if (!box) return;
    var stored = read() || [];
    var list = stored.filter(function (v) { return v && !v.hidden; });
    if (!list.length) list = DEMO.filter(function (v) { return v && !v.hidden; });
    list = list.slice().sort(function (a, b) { return (a.sort || 999) - (b.sort || 999); });
    CURRENT = list;
    var cards = list.map(function (v, i) {
      var cover = v.cover
        ? '<img src="' + esc(v.cover) + '" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover">'
        : '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#132743,#0b1626)"><i class="fa-solid fa-film" style="color:' + GOLD + ';font-size:28px;opacity:.55"></i></div>';
      return '<button type="button" data-vid="' + i + '" onclick="openVideoFromLibraryIndex(' + i + ')" ' +
        'class="w-full text-right rounded-2xl border overflow-hidden cursor-pointer block" style="background:#0f1c30;border-color:rgba(234,179,8,.35)">' +
        '<span class="block relative" style="aspect-ratio:16/9;overflow:hidden">' + cover +
          '<span class="absolute inset-0 flex items-center justify-center" style="background:rgba(4,10,20,.28)">' +
            '<i class="fa-solid fa-circle-play" style="color:' + GOLD + ';font-size:44px;filter:drop-shadow(0 2px 6px rgba(0,0,0,.6))"></i>' +
          '</span>' +
        '</span>' +
        '<span class="block p-3">' +
          '<span class="block text-[13.5px] font-black text-white leading-snug">' + esc(v.t) + '</span>' +
          (v.s ? '<span class="block text-[11.5px] mt-1 leading-relaxed" style="color:#9fb0c7">' + esc(v.s) + '</span>' : '') +
        '</span></button>';
    }).join('');
    box.innerHTML =
      '<div class="rounded-2xl border p-4" style="background:#0b1626;border-color:rgba(234,179,8,.45)">' +
        '<div class="flex items-start justify-between gap-2">' +
          '<div class="min-w-0">' +
            '<h2 class="text-[15px] font-black flex items-center gap-2" style="color:' + GOLD_TXT + '">' +
              '<i class="fa-solid fa-video" style="color:' + GOLD + '"></i> فيديوهات تهمك في مدينة سوهاج الجديدة</h2>' +
            '<p class="text-[12px] mt-1" style="color:#9fb0c7">مقاطع مختارة عن المدينة ومشاريعها. العدد: ' + list.length + '</p>' +
          '</div>' +
          '<button type="button" onclick="addVideoEntry()" class="admin-only-btn shrink-0 flex items-center justify-center rounded-xl cursor-pointer" ' +
            'title="إضافة فيديو (للإدارة)" style="width:44px;height:44px;background:rgba(234,179,8,.16);border:1px solid rgba(234,179,8,.5)">' +
            '<i class="fa-solid fa-plus" style="color:' + GOLD + '"></i></button>' +
        '</div>' +
        (list.length ? '<div class="mt-3 space-y-3">' + cards + '</div>'
                     : '<div class="mt-3 text-[13px] font-bold rounded-xl px-3 py-4 text-center" style="background:rgba(234,179,8,.06);color:' + GOLD_TXT + ';border:1px dashed rgba(234,179,8,.4)">لا توجد فيديوهات بعد</div>') +
      '</div>';
  }
  window.renderVideos = render;

  function boot() {
    if (document.getElementById('videosSection')) render();
    else document.addEventListener('DOMContentLoaded', function () { if (document.getElementById('videosSection')) render(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
