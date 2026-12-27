/* v3ui1223.js — ٢٣ ديسمبر ٢٠٢٦
   شريط آخر الأخبار: ماركي دائري حقيقي (نسختين متطابقتين + translateX من ٠ لـ-٥٠٪ = لفة كاملة
   في اتجاه واحد بلا فجوة). العنصر القديم #liveNewsTickerText بيفضل موجود وبيشتغل زي ما هو
   لكن مخفي بالـCSS (v3skin.css)، والماركي بيقرا نفس قايمة الأخبار اللي كان بيقراها،
   فمفيش أي تغيير في منطق الأخبار نفسه.
   باقي التعديلات التلاتة (فرصة / إطار القسم الذهبي / الشريط السفلي) في v3skin.css وبس. */
(function () {
  if (window.__v3ui1223) return;
  window.__v3ui1223 = 1;

  var SEP = '   •   ';
  var painting = false, debounce = 0, lastDur = 0;

  function q(sel, root) { try { return (root || document).querySelector(sel); } catch (e) { return null; } }
  function legacyEl() { return document.getElementById('liveNewsTickerText'); }

  /* نفس فلتر الشريط القديم: أخبار بس، بدون «عرض جديد» وبدون العناوين الطويلة */
  function items() {
    var out = [];
    try {
      if (typeof newsItems !== 'undefined' && newsItems && newsItems.length) {
        for (var i = 0; i < newsItems.length && out.length < 8; i++) {
          var n = newsItems[i];
          var t = String((n && n.title) || '').replace(/\s+/g, ' ').trim();
          if (!t) continue;
          if (t.indexOf('عرض جديد') !== -1) continue;
          if (t.length > 120) continue;
          if (out.indexOf(t) === -1) out.push(t);
        }
      }
    } catch (e) {}
    if (!out.length) {
      var el = legacyEl();
      var cur = el ? (el.getAttribute('data-cur') || el.textContent || '') : '';
      cur = String(cur).replace(/\s+/g, ' ').trim();
      if (cur && cur.indexOf('عرض جديد') === -1) out.push(cur);
    }
    return out;
  }

  function paint() {
    var wrap = q('.news-ticker-wrap');
    if (!wrap) return;
    var host = document.getElementById('v3tkWrap');
    if (!host) {
      host = document.createElement('div');
      host.id = 'v3tkWrap';
      host.className = 'v3tk-wrap';
      host.addEventListener('click', function () { try { if (typeof switchTab === 'function') switchTab('news'); } catch (e) {} });
      wrap.appendChild(host);
    }
    var track = q('.v3tk-track', host);
    if (!track) {
      track = document.createElement('div');
      track.className = 'v3tk-track';
      host.appendChild(track);
    }

    var list = items();
    if (!list.length) return;
    var txt = list.join(SEP);
    if (txt.length < 60) txt = txt + SEP + txt;

    var c = track.children;
    if (!(c.length === 2 && c[0].textContent === txt && c[1].textContent === txt)) {
      painting = true;
      try {
        while (track.firstChild) track.removeChild(track.firstChild);
        for (var i = 0; i < 2; i++) {
          var d = document.createElement('div');
          d.className = 'v3tk-copy';
          d.textContent = txt;
          if (i) d.setAttribute('aria-hidden', 'true');
          track.appendChild(d);
        }
      } catch (e) {}
      painting = false;
    }

    /* سرعة قراءة ثابتة ≈ ٦٥px/ثانية للنسخة الواحدة (٤٠ث حد أدنى) */
    var cw = track.children[0] ? track.children[0].getBoundingClientRect().width : 0;
    var dur = cw > 0 ? Math.max(20, Math.round(cw / 110)) : 40;
    if (dur !== lastDur) {
      lastDur = dur;
      try { track.style.setProperty('animation', 'v3tkLoop ' + dur + 's linear infinite', 'important'); } catch (e) {}
    }
  }

  function schedule() {
    if (debounce) clearTimeout(debounce);
    debounce = setTimeout(function () { debounce = 0; try { paint(); } catch (e) {} }, 180);
  }

  /* أي تغيير في الخبر المعروض أو في بنية الشريط يعيد الرسم */
  function watch() {
    var el = legacyEl();
    if (el && !el.__v3watch) {
      el.__v3watch = 1;
      try {
        new MutationObserver(schedule).observe(el, {
          childList: true, characterData: true, subtree: true,
          attributes: true, attributeFilter: ['data-cur']
        });
      } catch (e) {}
    }
    var host = document.getElementById('v3tkWrap');
    if (host && !host.__v3watch) {
      host.__v3watch = 1;
      try {
        new MutationObserver(function () { if (!painting) schedule(); }).observe(host, {
          childList: true, subtree: true, characterData: true
        });
      } catch (e) {}
    }
    return !!el;
  }

  /* لو التطبيق غذّى الشريط بقايمة جديدة، نعيد الرسم عليها */
  function hookFeed() {
    if (window.__v3feedHooked) return;
    var f = window.__dsTickerFeed;
    if (typeof f !== 'function') return;
    window.__v3feedHooked = 1;
    window.__dsTickerFeed = function () {
      var r;
      try { r = f.apply(this, arguments); } catch (e) {}
      schedule();
      return r;
    };
  }

  function boot() {
    try { hookFeed(); } catch (e) {}
    try { watch(); } catch (e) {}
    try { paint(); } catch (e) {}
    setTimeout(function () { try { hookFeed(); paint(); } catch (e) {} }, 2600);
    setTimeout(function () { try { watch(); paint(); } catch (e) {} }, 7000);
    setTimeout(function () { try { watch(); paint(); } catch (e) {} }, 14000);
    setInterval(function () { try { watch(); paint(); } catch (e) {} }, 15000);
  }

  if (document.readyState === 'complete') setTimeout(boot, 200);
  else window.addEventListener('load', function () { setTimeout(boot, 200); });
})();
