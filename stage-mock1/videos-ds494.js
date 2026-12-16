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

  var SAMPLES = [
    { t: 'مثال — جولة في الحي الثامن', u: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', sample: true },
    { t: 'مثال — أعمال الترفيق في مجاورة 12', u: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', sample: true },
    { t: 'مثال — مشروع ديار سوهاج', u: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', sample: true }
  ];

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

  function render() {
    var box = document.getElementById('videosSection');
    if (!box) return;
    var list = read();
    var isSamples = !list || !list.length;
    if (isSamples) list = SAMPLES;

    CURRENT = list;
    var cards = list.map(function (v, i) {
      var badge = v.sample ? '<span class="text-[10px] font-black px-2 py-0.5 rounded-full" style="background:rgba(234,179,8,.16);color:' + GOLD_TXT + ';border:1px solid rgba(234,179,8,.45)">مثال</span>' : '';
      return '<button type="button" data-vid="' + i + '" onclick="openVideoFromLibraryIndex(' + i + ')" ' +
        'class="w-full text-right flex items-center gap-3 p-3 rounded-2xl border cursor-pointer transition" ' +
        'style="background:#0f1c30;border-color:rgba(234,179,8,.35);min-height:56px">' +
        '<span class="shrink-0 flex items-center justify-center rounded-xl" style="width:44px;height:44px;background:rgba(234,179,8,.14)">' +
        '<i class="fa-solid fa-circle-play" style="color:' + GOLD + ';font-size:20px"></i></span>' +
        '<span class="flex-1 min-w-0"><span class="block text-[13px] font-black text-white leading-snug">' + esc(v.t) + '</span>' +
        '<span class="block text-[12px] mt-0.5" style="color:#9fb0c7">اضغط للتشغيل جوه التطبيق</span></span>' + badge +
        '</button>';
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
        (isSamples ? '<div class="mt-2 text-[12px] font-bold rounded-xl px-3 py-2" style="background:rgba(234,179,8,.08);color:' + GOLD_TXT + ';border:1px dashed rgba(234,179,8,.45)">دي عناصر تجريبية للعرض بس — المالك لسه مبعتش الروابط.</div>' : '') +
        '<div class="mt-3 space-y-2">' + cards + '</div>' +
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
