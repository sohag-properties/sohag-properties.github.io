/* 556: صور الخبر في شاشة الخبر + حقل اللوكيشن لكل كارت معروض */
(function () {
  'use strict';
  function props() { try { return window.__props || []; } catch (e) { return []; } }

  function mapUrl(it) {
    var lat = it.lat || it.latitude, lng = it.lng || it.longitude || it.lon;
    if (lat && lng) return 'https://www.google.com/maps/search/?api=1&query=' + lat + ',' + lng;
    if (it.location) return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(it.location + ' سوهاج الجديدة');
    return null;
  }

  function addLocation() {
    var cards = document.querySelectorAll('.hb-card');
    var list = props();
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (card.querySelector('.ds-loc')) continue;
      var it = null;
      /* 820: المطابقة كانت بأول ١٨ حرف من العنوان — فكارت كان بياخد لوكيشن إعلان تاني.
         المصدر الصحيح هو معرّف الكارت نفسه (data-pid)، والعنوان/الشيب بيقرا من location بالحرف. */
      var cid = card.getAttribute('data-pid') || card.getAttribute('data-id') || '';
      if (cid) {
        for (var j0 = 0; j0 < list.length; j0++) {
          if (String(list[j0].id) === String(cid)) { it = list[j0]; break; }
        }
      }
      if (!it) {
        for (var j = 0; j < list.length; j++) {
          var t = (list[j].title || '').trim();
          if (t && (card.textContent || '').indexOf(t.slice(0, 18)) !== -1) { it = list[j]; break; }
        }
      }
      var box = document.createElement('div');
      box.className = 'ds-loc';
      box.style.cssText = 'display:flex;align-items:center;gap:6px;margin:6px 0 0;font-size:11px;font-weight:800';
      if (!it || !it.location) {
        box.innerHTML = '<i class="fa-solid fa-location-slash" style="color:#94a3b8"></i><span style="color:#94a3b8">الموقع غير محدد</span>';
      } else {
        var u = mapUrl(it);
        /* 822: الزرار بيفتح الخريطة الداخلية على منطقة الإعلان من الكاد — جوجل خيار تاني مش الأساسي.
           مفيش lat/lng في أي إعلان، فالربط باسم المنطقة (location) زي ما هو. */
        var zn = String(it.location || '').replace(/'/g, '');
        box.innerHTML = '<i class="fa-solid fa-location-dot" style="color:#D4AF37"></i>' +
          '<span style="color:#cbd5e1">' + it.location + '</span>' +
          '<button type="button" onclick="event.stopPropagation();try{window.dsOpenZone(\'' + zn + '\')}catch(e){}" style="margin-inline-start:6px;background:#D4AF37;color:#0b1626;border:0;border-radius:8px;padding:3px 9px;font:900 11px Cairo,sans-serif;cursor:pointer">الخريطة</button>' +
          (u ? '<a href="' + u + '" target="_blank" rel="noopener noreferrer" style="margin-inline-start:4px;color:#93a7c2;font-size:10.5px;text-decoration:underline;display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;box-sizing:border-box">جوجل</a>' : '');
      }
      var host = card.querySelector('div') || card;
      host.appendChild(box);
    }
  }

  /* 822: يفتح الخريطة الداخلية ويقفل على منطقة الإعلان */
  window.dsOpenZone = function (name) {
    try {
      if (typeof window.premMap === 'function') {
        window.premMap();
        var tries = 0;
        var iv = setInterval(function () {
          tries++;
          try {
            if (typeof window.premLockName === 'function') { window.premLockName(name); clearInterval(iv); }
          } catch (e) { }
          if (tries > 20) clearInterval(iv);
        }, 300);
        return;
      }
    } catch (e) { }
    try { window.open('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(name + ' سوهاج الجديدة'), '_blank'); } catch (e) { }
  };

  function newsImages() {
    try {
      var modal = document.getElementById('newsModal');
      if (!modal || modal.classList.contains('hidden')) return;
      var imgs = window.__dsOpenNewsImages || [];
      if (!imgs.length) return;
      var host = modal.querySelector('.max-h-full, .box, div');
      if (!host || host.querySelector('.ds-newsitem-img')) return;
      var wrap = document.createElement('div');
      wrap.className = 'ds-newsitem-img';
      wrap.style.cssText = 'display:flex;gap:6px;overflow-x:auto;margin:8px 0';
      imgs.forEach(function (src) {
        var im = document.createElement('img');
        im.src = src; im.style.cssText = 'width:100%;max-width:220px;height:140px;object-fit:cover;border-radius:12px';
        wrap.appendChild(im);
      });
      host.appendChild(wrap);
    } catch (e) {}
  }

  function go() { addLocation(); newsImages(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  [700, 1500, 3000, 5000, 8000].forEach(function (t) { setTimeout(go, t); });
  setInterval(go, 2500);
})();
