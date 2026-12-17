/* sections/land.js — قسم الأراضي (ستيدجنج فقط، لا يمس اللايف)
   مولّد آلي: scripts/lands-fix-build.py — مفيش أرقام مكتوبة بإيد.
   المصدر: مضلع كل قطعة في رسم الأوتوكاد (map_store.cl_all) + شجرة premium_map_stage.
   AREA       فاضي (١٧ ديسمبر): المساحات اتوحدت في premium_map_stage من مضلع الكاد نفسه، فمفيش تصحيح في العرض.
   CONFLICT   قطع مضلعها مش مطابق لمساحتها (> ٢٥٪) — مش بتتكتب، محتاجة تأكيد المالك.
   UNVERIFIED قطع محاطة بقطع من كل الجهات وليها وصف ناصية/رئيسي — الوصف بيتلغي.
   SUBNAME    أسماء مجموعات فيها ملاحظات داخلية — بتظهر باسم نضيف. */
(function () {
  'use strict';
  var AREA = {};
  var CONFLICT = {"بيت الوطن الحي الثامن - بلوك A|40": {"stored": 489.06, "polygon": 337.1, "rel_pct": -31.1}, "بيت الوطن الحي الثامن - بلوك A|117": {"stored": 401.54, "polygon": 506.6, "rel_pct": 26.2}, "بيت الوطن الحي الثامن - بلوك B|71": {"stored": 539.73, "polygon": 311.2, "rel_pct": -42.3}, "بيت الوطن الحي الثامن - بلوك C|58": {"stored": 706.44, "polygon": 467.1, "rel_pct": -33.9}, "بيت الوطن الحي الثامن - بلوك D|67": {"stored": 688.1, "polygon": 482.5, "rel_pct": -29.9}, "مجاورة 15|143": {"stored": 657.19, "polygon": 861.0, "rel_pct": 31.0}, "مجاورة 18|107": {"stored": 386.05, "polygon": 535.0, "rel_pct": 38.6}, "مجاورة 19|71": {"stored": 500.0, "polygon": 700.0, "rel_pct": 40.0}, "مجاورة 19|84": {"stored": 500.0, "polygon": 700.0, "rel_pct": 40.0}, "مجاورة 19|174": {"stored": 500.0, "polygon": 700.0, "rel_pct": 40.0}, "مجاورة 19|184": {"stored": 500.0, "polygon": 700.0, "rel_pct": 40.0}, "مجاورة 19|334": {"stored": 485.57, "polygon": 692.1, "rel_pct": 42.5}, "مجاورة 19|342": {"stored": 516.0, "polygon": 692.1, "rel_pct": 34.1}, "مجاورة 20|412": {"stored": 500.35, "polygon": 645.5, "rel_pct": 29.0}, "مجاورة 20|418": {"stored": 492.0, "polygon": 645.5, "rel_pct": 31.2}, "مجاورة 21|69": {"stored": 500.0, "polygon": 704.0, "rel_pct": 40.8}, "مجاورة 38|161": {"stored": 554.85, "polygon": 700.1, "rel_pct": 26.2}, "مجاورة 39|74": {"stored": 563.31, "polygon": 742.8, "rel_pct": 31.9}, "مجاورة 39|106": {"stored": 601.2, "polygon": 762.2, "rel_pct": 26.8}, "مجاورة 39|240": {"stored": 593.91, "polygon": 444.9, "rel_pct": -25.1}, "مجاورة 40|119": {"stored": 824.69, "polygon": 600.0, "rel_pct": -27.2}, "مجاورة 42|102": {"stored": 600.0, "polygon": 759.8, "rel_pct": 26.6}, "مجاورة 42|121": {"stored": 937.64, "polygon": 605.0, "rel_pct": -35.5}, "مجاورة 42|169": {"stored": 943.39, "polygon": 605.0, "rel_pct": -35.9}, "مجاورة 42|177": {"stored": 533.06, "polygon": 690.8, "rel_pct": 29.6}, "مجاورة 43|117": {"stored": 1057.34, "polygon": 724.0, "rel_pct": -31.5}, "مجاورة 44|60": {"stored": 578.22, "polygon": 760.5, "rel_pct": 31.5}, "مجاورة 44|61": {"stored": 558.27, "polygon": 740.4, "rel_pct": 32.6}, "مجاورة 44|229": {"stored": 601.2, "polygon": 762.2, "rel_pct": 26.8}, "214 فدان - الجنوبية|274": {"stored": 831.9, "polygon": 4755.2, "rel_pct": -82.5}, "بيت الوطن الحي الثامن - بلوك D|64": {"stored": 659.26, "polygon": 550.0, "rel_pct": 19.9}, "ابني بيتك مرحلة أولى - أ|14": {"stored": 3615.4, "polygon": 332.8, "rel_pct": 986.4}, "ابني بيتك مرحلة أولى - أ|70": {"stored": 194.2, "polygon": 155.3, "rel_pct": 25.0}, "ابني بيتك مرحلة أولى - أ|107": {"stored": 316.9, "polygon": 150.5, "rel_pct": 110.6}, "ابني بيتك مرحلة أولى - أ|121": {"stored": 137.8, "polygon": 192.6, "rel_pct": -28.5}, "ابني بيتك مرحلة أولى - أ|128": {"stored": 111, "polygon": 151.1, "rel_pct": -26.5}, "ابني بيتك مرحلة أولى - ب|18": {"stored": 1253.2, "polygon": 151.5, "rel_pct": 727.2}, "ابني بيتك مرحلة أولى - ب|151": {"stored": 274.9, "polygon": 150.8, "rel_pct": 82.3}, "ابني بيتك مرحلة أولى - ج|178": {"stored": 219.9, "polygon": 151.4, "rel_pct": 45.2}, "ابني بيتك مرحلة أولى - د|68": {"stored": 338.2, "polygon": 181.3, "rel_pct": 86.5}, "ابني بيتك مرحلة أولى - د|71": {"stored": 256.6, "polygon": 160.0, "rel_pct": 60.4}, "ابني بيتك مرحلة أولى - هـ|3": {"stored": 1128.4, "polygon": 332.5, "rel_pct": 239.4}, "ابني بيتك مرحلة أولى - هـ|14": {"stored": 3615.4, "polygon": 332.8, "rel_pct": 986.4}, "ابني بيتك مرحلة أولى - هـ|68": {"stored": 338.2, "polygon": 181.3, "rel_pct": 86.5}, "ابني بيتك مرحلة أولى - هـ|195": {"stored": 157, "polygon": 220.3, "rel_pct": -28.7}, "ابني بيتك مرحلة أولى - هـ|196": {"stored": 213.9, "polygon": 151.1, "rel_pct": 41.6}, "ابني بيتك مرحلة أولى - هـ|232": {"stored": 94.2, "polygon": 151.3, "rel_pct": -37.7}, "الاقتصادي المتميز|37": {"stored": 231.66, "polygon": 228.5, "rel_pct": 1.4}};
  var NEEDCONF = {"بيت الوطن الحي الثامن - بلوك A|72":{"stored":491.81,"polygon":23.2,"rel_pct":-95.3,"reason":"polygon_lt_50m2"},"بيت الوطن الحي الثامن - بلوك B|75":{"stored":503.53,"polygon":1001.4,"rel_pct":98.9,"reason":"diff_gt_50pct"},"بيت الوطن الحي الثامن - بلوك B|76":{"stored":511.45,"polygon":1001.4,"rel_pct":95.8,"reason":"diff_gt_50pct"},"بيت الوطن الحي الثامن - بلوك C|48":{"stored":628.23,"polygon":259.5,"rel_pct":-58.7,"reason":"diff_gt_50pct"},"بيت الوطن الحي الثامن - بلوك C|76":{"stored":480.63,"polygon":120.1,"rel_pct":-75.0,"reason":"diff_gt_50pct"},"مجاورة 15|219":{"stored":498.14,"polygon":753.4,"rel_pct":51.2,"reason":"diff_gt_50pct"},"مجاورة 49|359":{"stored":276.0,"polygon":417.5,"rel_pct":51.3,"reason":"diff_gt_50pct"},"مجاورة 18|23":{"stored":500.0,"polygon":803.1,"rel_pct":60.6,"reason":"diff_gt_50pct"},"مجاورة 18|31":{"stored":500.0,"polygon":803.1,"rel_pct":60.6,"reason":"diff_gt_50pct"},"مجاورة 18|137":{"stored":500.0,"polygon":804.0,"rel_pct":60.8,"reason":"diff_gt_50pct"},"مجاورة 18|141":{"stored":500.0,"polygon":804.0,"rel_pct":60.8,"reason":"diff_gt_50pct"},"مجاورة 18|167":{"stored":500.0,"polygon":804.0,"rel_pct":60.8,"reason":"diff_gt_50pct"},"مجاورة 18|171":{"stored":500.0,"polygon":804.0,"rel_pct":60.8,"reason":"diff_gt_50pct"},"مجاورة 19|58":{"stored":500.0,"polygon":802.2,"rel_pct":60.5,"reason":"diff_gt_50pct"},"مجاورة 19|193":{"stored":500.0,"polygon":802.2,"rel_pct":60.5,"reason":"diff_gt_50pct"},"مجاورة 19|202":{"stored":500.0,"polygon":802.2,"rel_pct":60.5,"reason":"diff_gt_50pct"},"مجاورة 19|277":{"stored":500.0,"polygon":1052.2,"rel_pct":110.5,"reason":"diff_gt_50pct"},"مجاورة 19|282":{"stored":500.0,"polygon":1052.2,"rel_pct":110.5,"reason":"diff_gt_50pct"},"مجاورة 19|287":{"stored":500.0,"polygon":804.0,"rel_pct":60.8,"reason":"diff_gt_50pct"},"مجاورة 19|295":{"stored":500.0,"polygon":804.0,"rel_pct":60.8,"reason":"diff_gt_50pct"},"مجاورة 19|314":{"stored":500.0,"polygon":804.0,"rel_pct":60.8,"reason":"diff_gt_50pct"},"مجاورة 19|326":{"stored":500.0,"polygon":804.0,"rel_pct":60.8,"reason":"diff_gt_50pct"},"مجاورة 20|83":{"stored":500.0,"polygon":804.0,"rel_pct":60.8,"reason":"diff_gt_50pct"},"مجاورة 20|98":{"stored":500.0,"polygon":804.0,"rel_pct":60.8,"reason":"diff_gt_50pct"},"مجاورة 20|325":{"stored":500.0,"polygon":1006.4,"rel_pct":101.3,"reason":"diff_gt_50pct"},"مجاورة 20|332":{"stored":500.0,"polygon":1006.4,"rel_pct":101.3,"reason":"diff_gt_50pct"},"مجاورة 20|378":{"stored":499.98,"polygon":804.0,"rel_pct":60.8,"reason":"diff_gt_50pct"},"مجاورة 20|380":{"stored":499.99,"polygon":804.0,"rel_pct":60.8,"reason":"diff_gt_50pct"},"مجاورة 20|429":{"stored":500.01,"polygon":802.0,"rel_pct":60.4,"reason":"diff_gt_50pct"},"مجاورة 20|467":{"stored":499.98,"polygon":811.4,"rel_pct":62.3,"reason":"diff_gt_50pct"},"مجاورة 20|474":{"stored":500.0,"polygon":811.4,"rel_pct":62.3,"reason":"diff_gt_50pct"},"مجاورة 21|105":{"stored":499.99,"polygon":804.5,"rel_pct":60.9,"reason":"diff_gt_50pct"},"مجاورة 21|120":{"stored":499.99,"polygon":804.5,"rel_pct":60.9,"reason":"diff_gt_50pct"},"مجاورة 39|249":{"stored":599.98,"polygon":290.2,"rel_pct":-51.6,"reason":"diff_gt_50pct"},"مجاورة 39|259":{"stored":599.98,"polygon":290.2,"rel_pct":-51.6,"reason":"diff_gt_50pct"},"مجاورة 42|110":{"stored":600.0,"polygon":925.4,"rel_pct":54.2,"reason":"diff_gt_50pct"},"مجاورة 42|167":{"stored":600.0,"polygon":1051.4,"rel_pct":75.2,"reason":"diff_gt_50pct"}};
  var UNVERIFIED = {};
  var DESC = {};
  var SUBNAME = {"مجاورات جديدة — مسودة (الحدود مؤكدة، المساحات غير مؤكدة)":"مجاورات جديدة","مجاورات مضافة من الكاد — المساحات والأشكال من الكاد (الواجهات تقريبية والوصف فاضي)":"مجاورات — المساحات والحدود من الرسم"};

  function patchMap(D) {
    if (!D || !D.t) return D;
    for (var i = 0; i < D.t.length; i++) {
      var sec = D.t[i], j, k, sub, line, p, key;
      if (!sec || sec.n !== 'الأراضي') continue;
      for (j = 0; j < (sec.s || []).length; j++) {
        sub = sec.s[j];
        if (sub && SUBNAME[sub.n]) sub.n = SUBNAME[sub.n];
        for (k = 0; k < (sub.l || []).length; k++) {
          line = sub.l[k];
          if (!line || !line.p) continue;
          for (var z = 0; z < line.p.length; z++) {
            p = line.p[z];
            key = line.n + '|' + p[0];
            if (AREA[key] != null) p[3] = AREA[key];
          }
        }
      }
    }
    return D;
  }
  /* v387: على كارت أي قطعة في CONFLICT أو NEEDCONF نكتب جنب المساحة: مساحة الرسم والمسجّلة والفرق،
     وإنها محتاجة تأكيد من المالك — عشان مفيش رقم يبان نهائي وهو مش مؤكد. */
  function landFmt(v) { try { return Number(v).toLocaleString('ar-EG', { maximumFractionDigits: 1 }); } catch (e) { return String(v); } }
  function landConfNote() {
    var it = window.__premSel;
    var sp = document.getElementById('mAreaInf');
    var old = document.getElementById('landConfNote');
    if (!sp) { if (old) old.remove(); return; }
    if (!it || it.area == null || it.num == null) { if (old) old.remove(); return; }
    var k = String(it.area) + '|' + String(it.num);
    var c = CONFLICT[k] || NEEDCONF[k];
    if (!c) { if (old) old.remove(); return; }
    if (old && old.getAttribute('data-k') === k) return;
    if (old) old.remove();
    var rel = Number(c.rel_pct) || 0;
    var d = document.createElement('div');
    d.id = 'landConfNote';
    d.setAttribute('data-k', k);
    d.style.cssText = 'font-size:12px;font-weight:800;line-height:1.6;color:#fbbf24;background:rgba(251,191,36,.12);border:1px solid rgba(251,191,36,.5);border-radius:8px;padding:5px 8px;margin:4px 0';
    d.textContent = 'مساحة الرسم: ' + landFmt(c.polygon) + ' م² • المسجّلة: ' + landFmt(c.stored) + ' م² • الفرق: ' + (rel > 0 ? '+' : '') + landFmt(rel) + '٪ — محتاجة تأكيد من المالك';
    var box = sp.parentNode;
    if (box && box.parentNode) box.parentNode.insertBefore(d, box.nextSibling);
  }
  window.__landConfNote = landConfNote;
  (function () {
    if (window.__landConfHooked || !window.MutationObserver) return;
    window.__landConfHooked = 1;
    var t = null;
    var obs = new MutationObserver(function () {
      if (t) return;
      t = setTimeout(function () { t = null; try { landConfNote(); } catch (e) { } }, 120);
    });
    function start() { try { obs.observe(document.body, { childList: true, subtree: true }); } catch (e) { } }
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  })();
  window.__LANDS_FIX = { AREA: AREA, CONFLICT: CONFLICT, NEEDCONF: NEEDCONF, UNVERIFIED: UNVERIFIED, DESC: DESC, SUBNAME: SUBNAME };
  window.__landsPatchMap = patchMap; /* للاختبار الآلي */

  if (window.fetch && !window.__landFetchHooked) {
    window.__landFetchHooked = 1;
    var of = window.fetch;
    window.fetch = function (u, o) {
      var url = typeof u === 'string' ? u : (u && u.url) || '';
      var pr = of.apply(this, arguments);
      if (url.indexOf('prem_map_get_stage') < 0) return pr;
      return pr.then(function (r) {
        try {
          return r.clone().json().then(function (D) {
            patchMap(D);
            return new Response(JSON.stringify(D), { status: r.status, statusText: r.statusText, headers: { 'Content-Type': 'application/json' } });
          }).catch(function () { return r; });
        } catch (e) { return r; }
      });
    };
  }

  function hookDesc() {
    if (!window.pmDescOf || window.__landDescHooked) return !!window.__landDescHooked;
    var orig = window.pmDescOf;
    window.pmDescOf = function (area, num) {
      var k = String(area) + '|' + String(num);
      if (UNVERIFIED[k]) return null;
      var v = orig(area, num);
      if ((v === null || v === undefined || v === '') && DESC[k]) return DESC[k];
      return v;
    };
    window.__landDescHooked = 1;
    return true;
  }
  if (!hookDesc()) {
    var tries = 0, iv = setInterval(function () { if (hookDesc() || ++tries > 40) clearInterval(iv); }, 250);
  }
})();
