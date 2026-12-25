/* 688: المساعد الذكي — زرار عايم ظاهر فوق الشريط السفلي، بانل مايغطيش الشريط ولا الهيدر،
   تصغير يرجع الزرار، وإخفاء (×) بيسيب زرار صغير يرجّعه. الكلام والردود زي ما هي — مفيش أي تغيير في النص. */
(function () {
  'use strict';
  if (window.__dsAssist688) return; window.__dsAssist688 = 1;
  var navH = 62, fab = null, panel = null, restore = null, hidden = false;

  function bottomNav() {
    var cands = ['#dsBottomNav', '#bottomBar', '#bottomNav', '.bottom-nav', 'nav.bottom'];
    for (var i = 0; i < cands.length; i++) { var e = document.querySelector(cands[i]); if (e) { var r = e.getBoundingClientRect(); if (r.height > 20 && r.y > window.innerHeight * 0.6) return e; } }
    /* آخر عنصر ثابت تحت */
    var best = null;
    document.querySelectorAll('body *').forEach(function (e) {
      var cs = getComputedStyle(e); if (cs.position !== 'fixed') return;
      var r = e.getBoundingClientRect(); if (r.height < 30 || r.height > 120 || r.width < window.innerWidth * 0.7) return;
      if (r.y + r.height < window.innerHeight - 4) return;
      if (!best || r.height > best.getBoundingClientRect().height) best = e;
    });
    return best;
  }

  function css() {
    var st = document.getElementById('ds688css');
    if (st) return;
    st = document.createElement('style'); st.id = 'ds688css';
    st.textContent = [
      /* الزرار العايم: ظاهر دايماً وفوق الشريط السفلي */
      'html.icons-b #sc-fab, html.icons-a #sc-fab, #sc-fab{display:flex!important;bottom:var(--ds-fab-b,74px)!important;left:12px!important;z-index:9990!important}',
      'html.icons-b #sc-tease, #sc-tease{display:none}',
      /* البانل: من فوق الشريط السفلي، وارتفاعه محسوب في JS عشان ما يغطيش الهيدر */
      '#sc-panel{bottom:var(--ds-fab-b,74px)!important;z-index:9991!important}',
      '#ds688-min{background:none;border:0;color:#fff;font-size:20px;cursor:pointer;line-height:1;padding:0 6px}',
      '#ds688-restore{position:fixed;left:12px;width:34px;height:34px;border-radius:50%;background:#0f766e;color:#fff;border:2px solid #eab308;z-index:9989;display:none;align-items:center;justify-content:center;font-size:15px;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.3)}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function place() {
    var nb = bottomNav(); navH = nb ? Math.round(nb.getBoundingClientRect().height) : 62;
    /* 918: فوق زرار الزوم بهامش كافي — كان navH+12 فبيغطي «−» */
    var b = navH + 34;
    document.documentElement.style.setProperty('--ds-fab-b', b + 'px');
    try { if (fab) fab.style.setProperty('bottom', b + 'px', 'important'); } catch (e) {}
    try { if (panel) panel.style.setProperty('bottom', b + 'px', 'important'); } catch (e) {}
    if (restore) restore.style.bottom = b + 'px';
  }

  function fitPanel() {
    if (!panel) return;
    var hdr = document.querySelector('header');
    var hb = hdr ? hdr.getBoundingClientRect().bottom : 0;
    var topLimit = Math.max(0, hb) + 8;
    var navTop = window.innerHeight - (navH + 12);
    var avail = navTop - topLimit;
    if (avail < 260) avail = Math.max(220, window.innerHeight - (navH + 12) - 16); /* شاشة قصيرة: الأولوية إن الشريط يفضل ظاهر */
    avail = Math.round(avail);
    panel.style.setProperty('height', avail + 'px', 'important');
    panel.style.setProperty('max-height', avail + 'px', 'important');
  }

  function hook() {
    fab = document.getElementById('sc-fab'); panel = document.getElementById('sc-panel');
    if (!fab || !panel) return false;
    css(); place();
    try { fab.style.setProperty('display', 'flex', 'important'); } catch (e) {}
    /* زر تصغير جوه الهيدر (يرجّع الزرار في مكانه) */
    var head = panel.querySelector('#sc-head');
    if (head && !head.querySelector('#ds688-min')) {
      var m = document.createElement('button'); m.id = 'ds688-min'; m.type = 'button';
      m.setAttribute('aria-label', 'تصغير المحادثة'); m.textContent = '—';
      m.onclick = function (e) { e.preventDefault(); e.stopPropagation(); panel.classList.remove('open'); if (hidden) showFab(); };
      head.insertBefore(m, head.querySelector('#sc-close'));
    }
    /* زر إخفاء كامل + زرار صغير يرجّعه */
    if (!restore) {
      restore = document.createElement('button'); restore.id = 'ds688-restore'; restore.type = 'button';
      restore.setAttribute('aria-label', 'رجوع المساعد'); restore.innerHTML = '<i class="fa-solid fa-comments"></i>';
      restore.onclick = function () { showFab(); openPanel(); };
      document.body.appendChild(restore); place();
    }
    var cl = panel.querySelector('#sc-close');
    if (cl && !cl.__ds688) { cl.__ds688 = 1; cl.addEventListener('click', function () { hideFab(); }, true); }
    /* متابعة الفتح/الإغلاق لضبط المقاس */
    var mo = new MutationObserver(function () { if (panel.classList.contains('open')) fitPanel(); });
    mo.observe(panel, { attributes: true, attributeFilter: ['class'] });
    fab.addEventListener('click', function () { setTimeout(function () { if (panel.classList.contains('open')) fitPanel(); }, 30); }, true);
    setInterval(function () { if (panel && panel.classList.contains('open')) fitPanel(); }, 800);
    return true;
  }

  function showFab() { hidden = false; if (fab) fab.style.setProperty('display', 'flex', 'important'); if (restore) restore.style.display = 'none'; }
  function hideFab() { hidden = true; if (fab) fab.style.setProperty('display', 'none', 'important'); if (panel) panel.classList.remove('open'); if (restore) restore.style.display = 'flex'; }
  function openPanel() { if (!fab) return; if (typeof window.openChat === 'function') { try { window.openChat(); } catch (e) {} } else { fab.click(); } fitPanel(); }

  function boot() { if (!hook()) setTimeout(boot, 600); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  [400, 1200, 2500, 5000, 9000].forEach(function (t) { setTimeout(function () { if (fab) { place(); if (panel && panel.classList.contains('open')) fitPanel(); } else hook(); }, t); });
  window.addEventListener('resize', function () { place(); if (panel && panel.classList.contains('open')) fitPanel(); });
})();
