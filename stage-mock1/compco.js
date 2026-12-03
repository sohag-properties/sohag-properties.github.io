/* staging only: compounds grouped by company — one card per company; entering a company shows its projects with their map location (zone image from the city drawing) . Photos/details still missing and marked as such. */
(function () {
  'use strict';
  var COS = [
    { id: 'abc', name: 'شركة ABC العقارية', logo: '🏙️', projects: [
      { n: 'جاردن سيتي ١', img: 'co/abc-g1.svg' },
      { n: 'جاردن سيتي ٢', img: 'co/abc-g2.svg' },
      { n: 'جاردن سيتي ٣', img: 'co/abc-g3.svg' },
      { n: 'جاردن سيتي ٤ (مجاورة ١)', img: 'co/abc-g4.svg' },
      { n: 'بي جاردن', img: 'co/abc-bg.svg' } ] },
    { id: 'hara', name: 'شركة حراء', logo: '🏘️', projects: [
      { n: 'ريتاج ١ (ريتاج فيلات)', img: 'co/hara-r1.svg' },
      { n: 'ريتاج ٢', img: 'co/hara-r2.svg' } ] },
    { id: 'sidra', name: 'شركة سيدرا', logo: '🌆', projects: [
      { n: 'جوانا', img: 'co/sidra-j.svg' },
      { n: 'جوانا اسكوير', img: 'co/sidra-js.svg' } ] },
    { id: 'abni', name: 'شركة ابني', logo: '🏗️', projects: [
      { n: 'ازاليا', img: 'co/abni-az.svg' },
      { n: 'جرين افينو', img: 'co/abni-ga.svg' } ] }
  ];
  function css() {
    if (document.getElementById('ccCss')) return;
    var st = document.createElement('style'); st.id = 'ccCss';
    st.textContent = '#compCoStrip{display:flex;gap:10px;overflow-x:auto;padding:2px 2px 10px;grid-column:1/-1}'
      + '#compCoStrip .cc-co{flex:0 0 150px;background:#fff;border:1px solid #e2e8f0;border-radius:20px;padding:14px 10px;text-align:center;cursor:pointer;box-shadow:0 1px 4px #0f172a12}'
      + '#compCoStrip .cc-co .ic{width:56px;height:56px;margin:0 auto 8px;border-radius:16px;background:#0b1626;border:1.5px solid #c9a24a;display:flex;align-items:center;justify-content:center;font-size:27px}'
      + '#compCoStrip .cc-co .nm{font-weight:900;font-size:13px;color:#0f2557;line-height:1.6}'
      + '#compCoStrip .cc-co .ct{font-size:10.5px;font-weight:800;color:#94a3b8;margin-top:3px}'
      + '#compCoOv{position:fixed;inset:0;z-index:9997;background:#0b1626;overflow:auto;direction:rtl;color:#fff;font-family:inherit}'
      + '#compCoOv .hd{display:flex;align-items:center;justify-content:space-between;max-width:560px;margin:0 auto;padding:14px}'
      + '#compCoOv .hd .t{font-weight:900;font-size:19px;color:#e6c36a}'
      + '#compCoOv .hd button{background:#1d3354;color:#e6c36a;border:1px solid #c9a24a99;font-weight:900;font-size:12px;border-radius:12px;padding:8px 14px;cursor:pointer}'
      + '#compCoOv .gr{max-width:560px;margin:0 auto;padding:0 14px 20px;display:grid;grid-template-columns:1fr 1fr;gap:12px}'
      + '#compCoOv .pj{background:#13233b;border:1px solid #c9a24a55;border-radius:16px;overflow:hidden}'
      + '#compCoOv .pj img{width:100%;height:150px;object-fit:cover;display:block;background:#0b1626}'
      + '#compCoOv .pj .pn{font-weight:900;font-size:14px;color:#e6c36a;padding:10px 10px 2px;text-align:center}'
      + '#compCoOv .pj .pl{font-size:11px;color:#94a3b8;padding:2px 10px 10px;text-align:center;font-weight:700}';
    document.head.appendChild(st);
  }
  function openCo(id) {
    css();
    var co = COS.filter(function (c) { return c.id === id; })[0]; if (!co) return;
    var o = document.getElementById('compCoOv');
    if (!o) { o = document.createElement('div'); o.id = 'compCoOv'; document.body.appendChild(o); }
    o.innerHTML = '<div class="hd"><div class="t">' + co.logo + ' ' + co.name + '</div><button type="button" onclick="document.getElementById(\'compCoOv\').remove()">إغلاق ✕</button></div>'
      + '<div class="gr">' + co.projects.map(function (p) {
        return '<div class="pj"><img src="' + p.img + '" loading="lazy" alt="موقع ' + p.n + ' على الخريطة"><div class="pn">' + p.n + '</div><div class="pl">الموقع على خريطة المدينة — الصور والتفاصيل قريبًا</div></div>';
      }).join('') + '</div>';
    document.body.style.overflow = 'hidden';
    o.addEventListener('click', function (e) { if (e.target === o) { o.remove(); document.body.style.overflow = ''; } });
  }
  function strip() {
    css();
    var s = document.createElement('div'); s.id = 'compCoStrip';
    s.innerHTML = COS.map(function (c) {
      return '<div class="cc-co" onclick="window.__compCo(\'' + c.id + '\')"><div class="ic">' + c.logo + '</div><div class="nm">' + c.name + '</div><div class="ct">' + c.projects.length + ' مشروعات — اضغط للعرض</div></div>';
    }).join('');
    return s;
  }
  function compoundsActive() { var t = document.getElementById('tab-compounds'); return !!(t && t.classList.contains('bg-gold-500')); }
  function sync() {
    var g = document.getElementById('propertiesGrid'); if (!g) return;
    var have = document.getElementById('compCoStrip');
    if (compoundsActive()) { if (!have) { g.insertBefore(strip(), g.firstChild); } }
    else if (have) have.remove();
  }
  window.__compCo = openCo;
  var mo = new MutationObserver(function () { sync(); });
  addEventListener('DOMContentLoaded', function () {
    var g = document.getElementById('propertiesGrid'); if (g) mo.observe(g, { childList: true });
    var t = document.getElementById('tab-compounds'); if (t) mo.observe(t, { attributes: true, attributeFilter: ['class'] });
    sync();
  });
})();
