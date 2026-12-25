/* scripts/cad-convert.js — تحويل إحداثيات شرائح citymap/c (الكاد، بالمتر) ↔ خط الطول/العرض
   نفس ثوابت premium.js (CADA..CADF) + تصحيح spCorr (إزاحة عامة: 8.25 م شرق، 2.37 م جنوب).
   ملاحظة: من غير spCorr الخطأ بيوصل ٥–٢٦ م (بيزيد في المجاورات الجديدة). */

var CADA = 1.002321523391541e-05, CADB = 5.268545457499593e-08, CADC = 31.585974730202853,
    CADD = -4.738336019496432e-08, CADE = 9.025128577432734e-06, CADF = 26.309973641631284,
    CADDET = CADA * CADE - CADB * CADD,
    K0 = 111320;

function spCorr(lat, lon) {                 // إزاحة عامة واحدة لكل الكاد
  var cc = Math.cos(lat * Math.PI / 180);
  return [-2.37 / K0, 8.25 / (K0 * cc)];    // [شمال، شرق] بالمتر
}

// الكاد (متر) → lat/lon
function cad2ll(X, Y) {
  var lon = CADA * X + CADB * Y + CADC,
      lat = CADD * X + CADE * Y + CADF,
      c = spCorr(lat, lon);
  return { lat: lat + c[0], lon: lon + c[1] };
}

// lat/lon → الكاد (متر) — بيعكس spCorr مرة واحدة (كافي عملياً؛ الفرق أقل من سنتيمتر)
function ll2cad(lat, lon) {
  var c = spCorr(lat, lon),
      la = lat - c[0], lo = lon - c[1],
      dl = lo - CADC, da = la - CADF;
  return { X: (CADE * dl - CADB * da) / CADDET, Y: (-CADD * dl + CADA * da) / CADDET };
}

/* مثال: نقطة من citymap/c */
var p = ll2cad(26.4235, 31.6530);           // ← حط lat/lon الحقيقي
console.log('CAD', p.X.toFixed(1), p.Y.toFixed(1));
console.log('back', cad2ll(p.X, p.Y));
module.exports = { cad2ll: cad2ll, ll2cad: ll2cad, spCorr: spCorr };

/* استخدام مع شرائح الكاد: الإحداثيات في citymap/c بالديسيمتر (÷١٠ = متر):
     var x = 0, y = 0, pts = [];
     for (var i = 1; i < r.length; i += 2) { x += r[i]; y += r[i+1]; pts.push([x/10, y/10]); }
     ثم cad2ll(pts[i][0], pts[i][1]) لكل نقطة. */
