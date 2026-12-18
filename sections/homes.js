/* staging only — قسم «منازل الإسكان المتميز والفيلات» (sections/homes.js)
   المساحات كلها من رسم الأوتوكاد (shoelace على إحداثيات المضلع):
   v395: مساحات كل المدينة (ومنها فيلات الحي الثالث) بقت بتيجي من مصدر واحد عند
   الديف الأساسي، فالملف ده مابيكتبش مساحات غير التصحيح الواحد اللي تحت (بأمر المالك).
   الاقتصادي المتميز قطعة 258: الكارت كان بيعرض 193.59 م² والداتا غلط —
      مضلع الكاد (حلقة واحدة) 207.79 م²، ولافتة الرقم جوه نفس المضلع، فبنصحّحها.

   v411 (١٧ ديسمبر، قرار المالك): ٢٠١ وصف في desc-geom.json مش منطبقين على رسم الكاد
   (٨٨ وصف بيقول واجهة على ضلع مقاسه مقفول ≤٢م، ١٠٢ الرقم بتاعهم مش مطابق لأي قياس،
   ٨ نقطتهم بره أي مضلع، ٣ اتجاه مش موجود). القرار: يتحولوا «محتاج تأكيد» بدل ما
   يتولّد لهم بديل. الملف ده بيشيل المفاتيح دي من وصف الكاد قبل ما يظهر على الكارت —
   من غير لمس desc-geom.json ولا أي ملف مشترك.
   الـ١١٦ وصف اللي رقمهم = عرض الطريق (فرق ≤١٫٥م) سليمين ومالهمش لازمة في القايمة.
   ٧٤ من المفاتيح دي موجودة كمان في desc-bldg.json (وصف المباني) — بنشيلها من الاتنين،
   وإلا premium.js كان هيقع على وصف المباني بدل «محتاج تأكيد».

   الملف بيحقن في حمولة الخريطة قبل رسم الكروت، من غير لمس أي ملف مشترك. */
(function () {
  'use strict';
  var NBSP = String.fromCharCode(160);
  function norm(s) {
    var t = String(s == null ? '' : s).split(NBSP).join(' ');
    return t.split(' ').filter(function (x) { return x !== ''; }).join(' ');
  }
  var ZONES = {
    'الاقتصادي المتميز': {
      258:207.8
    }
  };
  var HIDE_DESC = {
    'ابني بيتك - مرحلة ثانية': '55 57 84 95 109 134 256 292 343 345 346 501 502 540 541 548 563 564 565',
    'المنازل العائلية - عائلي أول': '6 8 77 84 172 189 199 219 279 314 316 318 332 380 382 386 391 397 403 581 651 655',
    'المنازل العائلية - عائلي ثاني': '25 177 183 190 194 197 268 270 273 276 302 343',
    'إسكان عمارات': '46 50 107 199 260 265 266 267',
    'ابني بيتك مرحلة أولى - أ': '52 121',
    'ابني بيتك مرحلة أولى - ب': '111 113 114 121 124 126 142 151 158 159 160 177 178 179 180 181 182 183 186 187 191 194 195 196 205 210 211 218',
    'ابني بيتك مرحلة أولى - ج': '19 22 37 44 52 87 88 89 104 105 159 160 161 164 165 166 169 170 171 172 173 174 175 177 178 179 180 181 182 183 184 185 186 187',
    'ابني بيتك مرحلة أولى - د': '71 87 88 89 90 92 95 99 106 107 108 109 110 111 114 115 122 123 125 127 129 130 131 132 133 134 135 136 137 138 139 140 141 142 144 146 148 156 157 158 167 171 177 248 250',
    'ابني بيتك مرحلة أولى - هـ': '68 81 82 83 184 202 207 217 232 248 250',
    'الاقتصادي المتميز': '5 76 210 213',
    'فيلات الحي الأول': '342 368 405 417 468',
    'فيلات منطقة 127 فدان': '113 114 144 153 181 188 189 209 213 214 216'
  };
  var hidden = 0, seenHide = 0;
  function hideZoneDescs(obj) {
    if (!obj || typeof obj !== 'object') return;
    for (var z in HIDE_DESC) {
      if (!Object.prototype.hasOwnProperty.call(HIDE_DESC, z)) continue;
      var g = obj[norm(z)];
      if (!g || typeof g !== 'object') continue;
      var nums = HIDE_DESC[z].split(' ');
      for (var i = 0; i < nums.length; i++) {
        var k = nums[i];
        if (Object.prototype.hasOwnProperty.call(g, k)) { delete g[k]; hidden++; }
        seenHide++;
      }
    }
  }
  var filled = 0, seen = 0, touched = {};
  function patchZone(obj) {
    if (!obj || typeof obj !== 'object') return;
    if (Array.isArray(obj)) {
      for (var i = 0; i < obj.length; i++) patchZone(obj[i]);
      return;
    }
    if (obj.n != null && Array.isArray(obj.p)) {
      var map = ZONES[norm(obj.n)];
      if (map) {
        for (var j = 0; j < obj.p.length; j++) {
          var it = obj.p[j];
          if (!Array.isArray(it) || it.length < 6) continue;
          var a = map[String(it[0])];
          if (a == null) continue;
          seen++;
          if (it[3] !== a) { it[3] = a; filled++; }
        }
        touched[norm(obj.n)] = (touched[norm(obj.n)] || 0) + 1;
      }
    }
    for (var k in obj) { if (Object.prototype.hasOwnProperty.call(obj, k)) patchZone(obj[k]); }
  }
  function patchJson(d) { try { patchZone(d); } catch (e) {} return d; }

  /* وصف القطعة: بنشيل المفاتيح المرفوضة من desc-geom قبل ما premium.js يقراها */
  function patchDescs(d) { try { hideZoneDescs(d); } catch (e) {} return d; }
  if (typeof window.fetch === 'function') {
    var origFetch = window.fetch;
    window.fetch = function (input, init) {
      var url = (typeof input === 'string') ? input : ((input && input.url) || '');
      var p = origFetch.apply(this, arguments);
      var isRpc = url.indexOf('/rest/v1/rpc/') >= 0;
      var isDesc = url.indexOf('desc-geom.json') >= 0 || url.indexOf('desc-bldg.json') >= 0;
      if (!isRpc && !isDesc) return p;
      return p.then(function (res) {
        try {
          if (!res || !res.ok) return res;
          var ct = (res.headers && res.headers.get && res.headers.get('content-type')) || '';
          if (ct.indexOf('json') < 0) return res;
          return res.clone().json().then(function (d) {
            if (isDesc) patchDescs(d); else patchJson(d);
            return new Response(JSON.stringify(d), {
              status: res.status, statusText: res.statusText,
              headers: { 'Content-Type': 'application/json' }
            });
          }).catch(function () { return res; });
        } catch (e) { return res; }
      });
    };
  }
  /* لو premium.js حمّل الوصف قبلنا، ننضّفه في مكانه */
  function cleanLoaded() {
    try { if (window.PM_DESC) patchDescs(window.PM_DESC); } catch (e) {}
    try { if (window.PM_DESC_BLDG) patchDescs(window.PM_DESC_BLDG); } catch (e) {}
  }

  function patchStored() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || k.indexOf('pmZ') !== 0) continue;
        var raw = localStorage.getItem(k);
        if (!raw) continue;
        var wrap = JSON.parse(raw);
        if (wrap && typeof wrap === 'object' && 'd' in wrap) {
          patchJson(wrap.d);
          localStorage.setItem(k, JSON.stringify(wrap));
        }
      }
    } catch (e) {}
  }

  window.HOMES_AREAS = ZONES;
  window.HOMES_HIDDEN_DESC = HIDE_DESC;
  window.HOMES_STATS = function () { return { seen: seen, written: filled, zones: touched, hidden: hidden }; };
  cleanLoaded();
  var tries = 0;
  var t = setInterval(function () { cleanLoaded(); if (++tries > 40) clearInterval(t); }, 250);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', patchStored);
  else patchStored();
})();
