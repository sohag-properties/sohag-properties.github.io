/* 615: صور الخبر — جاليري جوه الكارت (شريط أفقي + عدّاد) والدوسة تفتح الصورة بحجم الشاشة.
   بيترسم لو الخبر فيه images[]، ومابيكسرش الأخبار القديمة اللي بلا صور. */
(function () {
  'use strict';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function urlOf(x) {
    var u = typeof x === 'string' ? x : (x && x.url) || '';
    if (!u) return '';
    if (/^https?:/i.test(u) || u.charAt(0) === '/') return u;
    /* الستيدج عايش تحت /stage-mock1/ والصور مرفوعة على جذر الأصل — نرفع المسار للجذر */
    return (location.pathname.indexOf('/stage-mock1/') === 0 ? '/' : '') + u;
  }

  function viewer(list, start) {
    var i = start || 0;
    var v = document.createElement('div');
    v.id = 'dsNewsViewer';
    v.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000;display:flex;align-items:center;justify-content:center';
    function paint() {
      v.innerHTML = ''
        + '<img src="' + list[i] + '" style="max-width:100%;max-height:100%;object-fit:contain">'
        + '<div style="position:absolute;top:14px;left:14px;background:#000a;color:#fff;border-radius:12px;padding:6px 10px;font:800 12px Cairo,sans-serif;direction:ltr;unicode-bidi:isolate">' + (i + 1) + ' / ' + list.length + '</div>'
        + '<button id="dsNvClose" style="position:absolute;top:10px;right:10px;background:#000a;color:#fff;border:0;border-radius:12px;width:38px;height:38px;font-size:18px;cursor:pointer">✕</button>'
        + (list.length > 1 ? '<button id="dsNvPrev" style="position:absolute;right:8px;bottom:50%;transform:translateY(50%);background:#000a;color:#fff;border:0;border-radius:50%;width:40px;height:40px;font-size:18px;cursor:pointer">›</button>' : '')
        + (list.length > 1 ? '<button id="dsNvNext" style="position:absolute;left:8px;bottom:50%;transform:translateY(50%);background:#000a;color:#fff;border:0;border-radius:50%;width:40px;height:40px;font-size:18px;cursor:pointer">‹</button>' : '');
      document.getElementById('dsNvClose').onclick = function () { v.remove(); };
      if (list.length > 1) {
        document.getElementById('dsNvPrev').onclick = function () { i = (i - 1 + list.length) % list.length; paint(); };
        document.getElementById('dsNvNext').onclick = function () { i = (i + 1) % list.length; paint(); };
      }
    }
    document.body.appendChild(v);   /* ٦١٨: لازم يتضاف للصفحة قبل الرسم، وإلا getElementById بيرجع null */
    paint();
  }

  function build(card, list, title) {
    var gal = document.createElement('div');
    gal.className = 'ds-news-gal';
    gal.style.cssText = 'position:relative;margin-bottom:8px';
    var strip = document.createElement('div');
    strip.style.cssText = 'display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none';
    list.forEach(function (src, idx) {
      var im = document.createElement('img');
      im.className = 'ds-news-img';
      im.src = src;
      im.alt = (title || '').slice(0, 60);
      im.style.cssText = 'flex:0 0 100%;scroll-snap-align:start;width:100%;height:170px;object-fit:cover;border-radius:14px;display:block';
      im.onclick = function () { viewer(list, idx); };
      strip.appendChild(im);
    });
    var badge = document.createElement('div');
    badge.className = 'ds-news-count';
    badge.style.cssText = 'position:absolute;bottom:10px;left:10px;background:#000a;color:#fff;border-radius:10px;padding:3px 8px;font:800 11px Cairo,sans-serif;direction:ltr;unicode-bidi:isolate';
    badge.textContent = '1 / ' + list.length;
    strip.addEventListener('scroll', function () {
      var w = strip.clientWidth + 8;
      var k = Math.min(list.length, Math.max(1, Math.round(strip.scrollLeft / w) + 1));
      badge.textContent = k + ' / ' + list.length;
    }, { passive: true });
    gal.appendChild(strip);
    if (list.length > 1) gal.appendChild(badge);
    return gal;
  }

  /* ٦٠٠: تفاصيل الخبر — نقاط مختصرة + صور الخبر، والدوسة على أي صورة تفتحها بحجم الشاشة */
  function bulletsOf(txt) {
    var t = String(txt || '').replace(/\s+/g, ' ').trim();
    if (!t) return [];
    var parts = t.split(/(?<=[.!؟])\s+|\s+•\s+/).filter(function (x) { return x.trim().length > 12; });
    if (parts.length < 2) parts = t.split(/[،,]\s+/).filter(function (x) { return x.trim().length > 12; });
    if (!parts.length) parts = [t];
    return parts.slice(0, 5);
  }
  function openDetails(it, list) {
    try {
      var old = document.getElementById('dsNewsDetail'); if (old) old.remove();
      var m = document.createElement('div');
      m.id = 'dsNewsDetail';
      m.dir = 'rtl';
      m.style.cssText = 'position:fixed;inset:0;z-index:2147482900;background:rgba(3,8,16,.9);display:flex;align-items:flex-end';
      var bl = bulletsOf(it.body || '');
      var bulletsHtml = bl.length ? '<ul style="margin:6px 0 10px;padding-inline-start:18px;color:#dbe4f0;font:700 12.5px Cairo,sans-serif;line-height:1.95">' + bl.map(function (b) { return '<li style="margin-bottom:6px">' + b.replace(/</g, '&lt;') + '</li>'; }).join('') + '</ul>' : '';
      var strip = '<div style="display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:4px">' + list.slice(0, 8).map(function (src, i) {
        return '<img data-i="' + i + '" src="' + src + '" style="flex:0 0 62%;scroll-snap-align:start;height:150px;object-fit:cover;border-radius:12px">';
      }).join('') + '</div>';
      m.innerHTML = '<div style="background:#0b1626;color:#e8eefc;width:100%;max-height:88vh;overflow:auto;border-radius:18px 18px 0 0;padding:16px;font-family:Cairo,sans-serif">'
        + '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:6px">'
        + '<div style="font:900 15px Cairo,sans-serif;line-height:1.7">' + String(it.title || '').replace(/</g, '&lt;') + '</div>'
        + '<button id="dsNdClose" style="background:#16273f;color:#e6c36a;border:1px solid #c9a24a66;border-radius:10px;width:32px;height:32px;font-size:16px;cursor:pointer">✕</button></div>'
        + '<div style="color:#93a7c2;font:800 11.5px Cairo,sans-serif;margin-bottom:8px">' + String(it.date || '') + (it.time_ar ? ' • ' + it.time_ar : '') + '</div>'
        /* ٦١٤: النص الكامل مرة واحدة بس — النقاط كانت مقتطعة من نفس الـbody فكانت بتتكرر */
        + (it.body ? '<div style="color:#c8d3e2;font:700 12.5px Cairo,sans-serif;line-height:1.95;margin-bottom:10px">' + String(it.body).replace(/</g, '&lt;') + '</div>' : '')
        + strip + '</div>';
      document.body.appendChild(m);
      document.getElementById('dsNdClose').onclick = function () { m.remove(); };
      m.addEventListener('click', function (e) { if (e.target === m) m.remove(); });
      m.querySelectorAll('img[data-i]').forEach(function (im) {
        im.onclick = function () { viewer(list, Number(im.getAttribute('data-i')) || 0); };
      });
    } catch (e) {}
  }
  /* ٦١٠: فتح تفاصيل الخبر من بره (شريط آخر الأخبار) */
  window.dsNewsOpen = function (title) {
    try {
      var items = (typeof newsItems !== 'undefined' && Array.isArray(newsItems)) ? newsItems : (window.newsItems || []);
      var t = String(title || '').trim();
      var it = null;
      for (var i = 0; i < items.length; i++) { if (String(items[i].title || '').trim() === t) { it = items[i]; break; } }
      if (!it) { for (var j = 0; j < items.length; j++) { if (t && String(items[j].title || '').indexOf(t.slice(0, 20)) === 0) { it = items[j]; break; } } }
      if (!it) return false;
      var list = (it.images || (it.img ? [it.img] : [])).map(urlOf).filter(Boolean);
      openDetails(it, list);
      return true;
    } catch (e) { return false; }
  };
  function run() {
    try {
      var grid = document.getElementById('newsGrid');
      if (!grid) return;
      var items = (typeof newsItems !== 'undefined' && Array.isArray(newsItems)) ? newsItems : (window.newsItems || []);
      if (!items.length) return;
      var cards = grid.children;
      for (var i = 0; i < cards.length && i < items.length; i++) {
        (function (i) {
        var it = items[i], card = cards[i];
        var imgs = it && (it.images || (it.img ? [it.img] : null));
        if (!it || !imgs || !imgs.length) return;
        if (card.querySelector('.ds-news-gal')) return;
        var list = imgs.map(urlOf).filter(Boolean);
        if (!list.length) return;
        var old = card.querySelector('.ds-news-img');
        if (old) old.remove();
        var host = card.querySelector('div');
        if (host) {
          host.insertBefore(build(card, list, it.title), host.firstChild);
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'ds-news-detail-btn';
          btn.textContent = 'تفاصيل الخبر';
          btn.style.cssText = 'margin-top:8px;background:#16273f;color:#e6c36a;border:1px solid #c9a24a66;border-radius:12px;padding:9px 14px;font:900 12px Cairo,sans-serif;cursor:pointer';
          btn.onclick = function () { openDetails(it, list); };
          host.appendChild(btn);
        }
        })(i);
      }
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  [800, 2000, 4000].forEach(function (t) { setTimeout(run, t); });
  /* ٦١٧: كروت الأخبار بتترسم لما تاب الأخبار يتفتح — لازم نبني الجاليري ساعتها كمان */
  function watch() {
    try {
      var grid = document.getElementById('newsGrid');
      if (!grid) return setTimeout(watch, 1200);
      new MutationObserver(function () { run(); }).observe(grid, { childList: true });
      var n = 0, iv = setInterval(function () { run(); if (++n > 20) clearInterval(iv); }, 1500);
    } catch (e) {}
  }
  watch();
})();
