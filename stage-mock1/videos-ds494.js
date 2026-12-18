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

  function openVid(url, title, poster, summary) {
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
      if (vEl) {
        vEl.classList.remove('hidden');
        try { vEl.setAttribute('preload', 'none'); vEl.setAttribute('playsinline', ''); vEl.setAttribute('controls', ''); if (poster) vEl.setAttribute('poster', poster); } catch (e) {}
        vEl.src = resolved.src;
        /* ٦٥٦: المشغّل ياخد نسبة الفيديو نفسه (طولي/عرضي) بدل صندوق ١٦:٩ وفاضي سواد */
        try {
          var box = document.getElementById('vpBox');
          if (box) { box.style.aspectRatio = '16/9'; box.style.width = '100%'; box.style.maxHeight = '72vh'; }
          vEl.onloadedmetadata = function () {
            try {
              var w = vEl.videoWidth || 16, h = vEl.videoHeight || 9;
              if (box) {
                box.style.aspectRatio = w + '/' + h;
                box.style.width = (h > w) ? 'min(100%, calc(72vh * ' + (w / h).toFixed(4) + '))' : '100%';
                box.style.margin = '0 auto';
              }
            } catch (e) {}
          };
        } catch (e) {}
        vEl.play().catch(function () {});
      }
    } else {
      if (vEl) vEl.classList.add('hidden');
      if (iEl) { iEl.classList.remove('hidden'); iEl.src = resolved.src; }
    }
    try {
      var sm = document.getElementById('vpSummary');
      if (sm) { if (summary) { sm.textContent = summary; sm.classList.remove('hidden'); } else { sm.textContent = ''; sm.classList.add('hidden'); } }
    } catch (e) {}
    var m = document.getElementById('videoPlayerModal');
    if (m) { m.classList.remove('hidden'); m.classList.add('flex'); }
  }
  window.openVideoFromLibrary = openVid;
  var CURRENT = [];
  window.openVideoFromLibraryIndex = function (i) {
    var v = CURRENT[i];
    if (!v) return;
    /* ٦٥٢: بنشغّل الملف المستضاف عندنا لو موجود، وإلا نجرّب الرابط الأصلي */
    openVid(v.src || v.u, v.t, v.poster || v.cover, v.s);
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

  /* ٦٥٢: مصفوفة فيديوهات المالك (٧) — المسارات جاهزة لحد ما الملفات تترفع على media/tiktok/ */
  var DEMO = [
 {
  "t": "المدينة ناقصة حاجة… مش مباني وبس",
  "s": "رأي ومقترح: المدينة ظهير صحراوي وألوان العمارات بتدوب في لون الجبل، وبيطالب بهوية لونية تكسر ده زي سكن الشباب الأبيض وجاردن سيتي، مع الحفاظ على التشجير.",
  "u": "https://www.tiktok.com/@mohamedaliaboelhamd/video/7644766385649847573",
  "src": "https://sohag-properties.github.io/media/tiktok/video-7-7644766385649847573.mp4",
  "cover": "https://sohag-properties.github.io/media/tiktok/cover-new-7.jpg",
  "dur": 148,
  "views": 464,
  "sort": 1,
  "hidden": false,
  "poster": "https://sohag-properties.github.io/media/tiktok/cover-new-7.jpg",
  "date": "2026-05-28"
 },
 {
  "t": "أسعار سوهاج الجديدة… مين اللي بيرفعها؟",
  "s": "بيقول إن أسعار سوهاج الجديدة مبالغ فيها وإن المنافسة بقت بتزوّد السعر مش بتقلله، وبيطالب برقابة على الأسعار في الإسكان الاجتماعي والكومباوندات والمجاورات وشريط المطار والحي الأول والتالت.",
  "u": "https://www.tiktok.com/@mohamedaliaboelhamd/video/7644765268971146516",
  "src": "https://sohag-properties.github.io/media/tiktok/video-6-7644765268971146516.mp4",
  "cover": "https://sohag-properties.github.io/media/tiktok/cover-new-6.jpg",
  "dur": 76,
  "views": 508,
  "sort": 2,
  "hidden": false,
  "poster": "https://sohag-properties.github.io/media/tiktok/cover-new-6.jpg",
  "date": "2026-05-28"
 },
 {
  "t": "قبل ما تتعاقد مع أي شركة… ٥ حاجات تحميك من الخسارة",
  "s": "شرح خمس حاجات يبص عليها المشتري قبل التعاقد: سابقة خبرة الشركة، التنفيذ الفعلي على الأرض ومواعيد التسليم، آراء العملاء اللي اشتروا فعلًا، موقع المشروع، وهل نشاطك التجاري مناسب للمحيط.",
  "u": "https://www.tiktok.com/@mohamedaliaboelhamd/video/7636204728078159125",
  "src": "https://sohag-properties.github.io/media/tiktok/video-2-7636204728078159125.mp4",
  "cover": "https://sohag-properties.github.io/media/tiktok/cover-new-2.jpg",
  "dur": 176,
  "views": 553,
  "sort": 3,
  "hidden": false,
  "poster": "https://sohag-properties.github.io/media/tiktok/cover-new-2.jpg",
  "date": "2026-05-05"
 },
 {
  "t": "الحي الثالث في سوهاج الجديدة… شوفه بعينك",
  "s": "فيديو من غير كلام، موسيقى بس، بيعرض عمارات وفلل الحي الثالث في سوهاج الجديدة من الشارع، وفيه رقمه على الشاشة.",
  "u": "https://www.tiktok.com/@mohamedaliaboelhamd/video/7626939194895551765",
  "src": "https://sohag-properties.github.io/media/tiktok/video-5-7626939194895551765.mp4",
  "cover": "https://sohag-properties.github.io/media/tiktok/cover-new-5.jpg",
  "dur": 41,
  "views": 836,
  "sort": 4,
  "hidden": false,
  "poster": "https://sohag-properties.github.io/media/tiktok/cover-new-5.jpg",
  "date": "2026-04-10"
 },
 {
  "t": "٥٠٠ ألف في إيدك؟ اعرف تجيب بيهم إيه في سوهاج الجديدة",
  "s": "بيشرح إن الـ٥٠٠ ألف تجيب شقة إسكان اجتماعي في دور مرتفع، أو تبقى مقدم لشقة كومباوند أو محل تجاري، وبيمهد لفيديو اللي بعده عن المليون.",
  "u": "https://www.tiktok.com/@mohamedaliaboelhamd/video/7623418128525036821",
  "src": "https://sohag-properties.github.io/media/tiktok/video-1-7623418128525036821.mp4",
  "cover": "https://sohag-properties.github.io/media/tiktok/cover-new-1.jpg",
  "dur": 51,
  "views": 329,
  "sort": 5,
  "hidden": false,
  "poster": "https://sohag-properties.github.io/media/tiktok/cover-new-1.jpg",
  "date": "2026-03-31"
 },
 {
  "t": "٢٧٦ متر دور أرضي… جولة جوه الوحدة قبل ما تحجز",
  "s": "بيمشي جوه وحدة تحت الإنشاء ٢٧٦ متر دور أرضي: صالة كبيرة، مطبخ، أربع غرف، حمام ضيوف وحمام تاني وماستر، وبيوضح فيو الحديقة الخلفي.",
  "u": "https://www.tiktok.com/@mohamedaliaboelhamd/video/7623088126642162964",
  "src": "https://sohag-properties.github.io/media/tiktok/video-4-7623088126642162964.mp4",
  "cover": "https://sohag-properties.github.io/media/tiktok/cover-new-4.jpg",
  "dur": 75,
  "views": 286,
  "sort": 6,
  "hidden": false,
  "poster": "https://sohag-properties.github.io/media/tiktok/cover-new-4.jpg",
  "date": "2026-03-30"
 },
 {
  "t": "الكومباوند اللي هتسكن فيه… ٥ حاجات لازم تتأكد منها",
  "s": "شرح معايير اختيار الكومبوند: سابقة خبرة الشركة وتسليمها في المواعيد، خدمات حقيقية مش على الورق، الموقع والخدمات حواليه، إن الخدمات تبقى جوه السور، وقراءة بنود العقد.",
  "u": "https://www.tiktok.com/@mohamedaliaboelhamd/video/7601668402146561301",
  "src": "https://sohag-properties.github.io/media/tiktok/video-3-7601668402146561301.mp4",
  "cover": "https://sohag-properties.github.io/media/tiktok/cover-new-3.jpg",
  "dur": 216,
  "views": 1167,
  "sort": 7,
  "hidden": false,
  "poster": "https://sohag-properties.github.io/media/tiktok/cover-new-3.jpg",
  "date": "2026-02-01"
 }
];
  function render() {
    var box = document.getElementById('videosSection');
    if (!box) return;
    var stored = read() || [];
    var list = stored.filter(function (v) { return v && !v.hidden; });
    if (!list.length) list = DEMO.filter(function (v) { return v && !v.hidden; });
    list = list.slice().sort(function (a, b) { return (a.sort || 999) - (b.sort || 999); });
    CURRENT = list;
    function mmss(sec) { sec = Math.max(0, Math.round(sec || 0)); var m = Math.floor(sec / 60), r = sec % 60; return m + ':' + (r < 10 ? '0' + r : r); }
    function vnum(n) { n = Number(n || 0); return n >= 1000 ? (Math.round(n / 100) / 10) + ' ألف' : String(n); }
    var AR_MON = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
    function arDate(d) {
      try {
        var m = String(d || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (!m) return '';
        var mon = AR_MON[parseInt(m[2], 10) - 1] || '';
        var ar = function (n) { return String(n).replace(/[0-9]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'[+c]; }); };
        /* ٦٧٥: تاريخ قصير يناسب الكارت الصغير: ٢٨‏/٥‏/٢٠٢٦ */
        return ar(parseInt(m[3], 10)) + '/' + ar(parseInt(m[2], 10)) + '/' + ar(m[1]);
      } catch (e) { return ''; }
    }
    function mmss(sec) { sec = Math.max(0, Math.round(sec || 0)); var m = Math.floor(sec / 60), r = sec % 60; return m + ':' + (r < 10 ? '0' + r : r); }
    function vnum(n) { n = Number(n || 0); return n >= 1000 ? (Math.round(n / 100) / 10) + ' ألف' : String(n); }
    /* ٧١٧: أول ستة كوفرات تتحمّل فورًا (مش lazy) وبأبعادها الأصلية، فالكارت بيمتلئ من أول رسم
       بدل ما يبان مربع كحلي فاضي أو شريحة من الصورة وهي لسه بتتحمّل */
    list.slice(0, 6).forEach(function (v) { if (v && v.cover) { try { var pre = new Image(); pre.src = v.cover; } catch (e) {} } });
    var cards = list.map(function (v, i) {
      var eager = i < 6;
      var cover = v.cover
        ? '<img src="' + esc(v.cover) + '" alt="" width="1280" height="720" loading="' + (eager ? 'eager' : 'lazy') + '" decoding="' + (eager ? 'sync' : 'async') + '" style="width:100%;height:100%;object-fit:cover;background:#0f1c30">'
        : '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#132743,#0b1626)"><i class="fa-solid fa-film" style="color:' + GOLD + ';font-size:22px;opacity:.55"></i></div>';
      var meta = [];
      if (v.dur) meta.push(mmss(v.dur));
      if (v.views) meta.push(vnum(v.views) + ' مشاهدة');
      return '<button type="button" data-test="video-item" data-vid="' + i + '" onclick="openVideoFromLibraryIndex(' + i + ')" ' +
        'class="text-right rounded-2xl border overflow-hidden cursor-pointer block" style="background:#0f1c30;border-color:rgba(234,179,8,.45);box-shadow:0 3px 10px rgba(0,0,0,.35)">' +
        '<span class="block relative" style="aspect-ratio:16/9;overflow:hidden">' + cover +
          '<span class="absolute inset-0 flex items-center justify-center" style="background:rgba(4,10,20,.26)">' +
            '<i class="fa-solid fa-circle-play" style="color:' + GOLD + ';font-size:30px;filter:drop-shadow(0 2px 5px rgba(0,0,0,.6))"></i>' +
          '</span>' +
          (v.dur ? '<span style="position:absolute;bottom:4px;left:4px;background:rgba(4,10,20,.78);color:#fff;font:900 9.5px Cairo,sans-serif;padding:1px 5px;border-radius:6px">' + mmss(v.dur) + '</span>' : '') +
        '</span>' +
        '<span class="block p-2">' +
          '<span class="block text-[11px] font-black text-white leading-snug" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.5em">' + esc(v.t) + '</span>' +
          (meta.length ? '<span class="block mt-1 text-[9.5px] font-bold" style="color:#8fa4bd;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + meta.join(' · ') + '</span>' : '') +
          (v.date ? '<span class="block text-[9px] font-bold" style="color:#7d90a8;white-space:nowrap">' + arDate(v.date) + '</span>' : '') +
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
        (list.length ? '<div class="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5" style="max-width:760px;margin-inline:auto">' + cards + '</div>'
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
