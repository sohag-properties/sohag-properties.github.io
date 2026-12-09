/* staging only — قسم «منازل الإسكان المتميز والفيلات» (sections/homes.js)
   المساحات كلها من رسم الأوتوكاد (shoelace على إحداثيات المضلع):
   1) فيلات الحي الثالث (154 فيلا، 24–177): مفيش مساحة في الداتا خالص — 151 مساحة محسوبة،
      والقطع 61 و87 و104 (766 / 760 / 736 م²) فوق المدى المؤكد 538–713 م² فمسجّلة
      «محتاج تأكيد» ومفيش رقم بيتكتب لها (قاعدة المالك 4).
   2) 13 قطعة في فيلات الحي الأول (7) والاقتصادي المتميز (6) كارتهم كان بيعرض مساحة
      مخالفة لمضلع الكاد بأكثر من 5٪ — بنصحّحها لمساحة المضلع.
      القطع اللي مضلعها متكرر مع رقم تاني (7 قطع) مااتلمستش: مضلعها مش بتاعها،
      فمينفعش نكتب رقم ونخمّن — مسجّلة للمراجعة.
   الملف بيحقن المساحات في حمولة الخريطة قبل رسم الكروت، من غير لمس أي ملف مشترك. */
(function () {
  'use strict';
  var NBSP = String.fromCharCode(160);
  function norm(s) {
    var t = String(s == null ? '' : s).split(NBSP).join(' ');
    return t.split(' ').filter(function (x) { return x !== ''; }).join(' ');
  }
  var ZONES = {
    'فيلات الحي الثالث': {
      24:712.5,
      25:626.7,
      26:710.9,
      27:540.4,
      28:540.4,
      29:539.1,
      30:539.1,
      31:540.4,
      32:540.4,
      33:538.2,
      34:539.1,
      35:540.4,
      36:539.5,
      37:539.1,
      38:540.9,
      39:540.4,
      40:539.5,
      41:540.6,
      42:539.1,
      43:540.6,
      44:540.4,
      45:540.6,
      46:539.1,
      47:539.6,
      48:540.4,
      49:542.2,
      50:540.6,
      51:538.2,
      52:540.6,
      53:540.4,
      54:539.6,
      55:539.1,
      56:540.6,
      57:540.4,
      58:540.6,
      59:660.6,
      60:625.4,
      62:670.7,
      63:546.7,
      64:566.7,
      65:540.4,
      66:540.4,
      67:539.1,
      68:539.1,
      69:540.4,
      70:540.4,
      71:539.1,
      72:539.1,
      73:540.4,
      74:540.4,
      75:539.1,
      76:539.1,
      77:621.4,
      78:545.2,
      79:619.7,
      80:696.4,
      81:613.2,
      82:698.2,
      83:539.1,
      84:539.1,
      85:540.4,
      86:540.4,
      88:613.0,
      89:636.1,
      90:621.6,
      91:548.5,
      92:622.2,
      93:539.5,
      94:540.6,
      95:539.1,
      96:540.6,
      97:540.4,
      98:540.6,
      99:555.7,
      100:547.6,
      101:686.0,
      102:607.9,
      103:590.9,
      105:558.3,
      106:555.0,
      107:554.1,
      108:554.1,
      109:555.4,
      110:554.4,
      111:555.9,
      112:553.9,
      113:556.9,
      114:555.4,
      115:558.0,
      116:548.6,
      117:550.4,
      118:559.7,
      119:554.9,
      120:556.9,
      121:553.9,
      122:555.4,
      123:554.8,
      124:556.6,
      125:554.3,
      126:555.6,
      127:551.8,
      128:556.1,
      129:552.8,
      130:555.0,
      131:553.2,
      132:556.2,
      133:553.2,
      134:554.2,
      135:553.0,
      136:555.2,
      137:554.0,
      138:554.7,
      139:551.9,
      140:556.7,
      141:553.2,
      142:556.0,
      143:569.5,
      144:564.6,
      145:568.5,
      146:566.8,
      147:569.7,
      148:568.7,
      149:570.7,
      150:568.6,
      151:569.9,
      152:566.5,
      153:572.4,
      154:565.1,
      155:571.6,
      156:567.3,
      157:540.8,
      158:538.7,
      159:541.9,
      160:541.5,
      161:539.1,
      162:539.1,
      163:539.1,
      164:539.1,
      165:541.9,
      166:541.9,
      167:540.0,
      168:538.7,
      169:539.1,
      170:538.7,
      171:541.9,
      172:541.9,
      173:539.1,
      174:539.1,
      175:599.5,
      176:574.2,
      177:655.6
    },
    'فيلات الحي الأول': {
      423:621.1,
      430:694.1,
      431:634.9,
      451:587.2,
      455:623.2,
      456:569.6,
      461:540.5
    },
    'الاقتصادي المتميز': {
      248:239.5,
      258:210.0,
      277:233.6,
      283:219.6,
      286:209.1,
      292:242.8
    }
  };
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

  if (typeof window.fetch === 'function') {
    var origFetch = window.fetch;
    window.fetch = function (input, init) {
      var url = (typeof input === 'string') ? input : ((input && input.url) || '');
      var p = origFetch.apply(this, arguments);
      if (url.indexOf('/rest/v1/rpc/') < 0) return p;
      return p.then(function (res) {
        try {
          if (!res || !res.ok) return res;
          var ct = (res.headers && res.headers.get && res.headers.get('content-type')) || '';
          if (ct.indexOf('json') < 0) return res;
          return res.clone().json().then(function (d) {
            patchJson(d);
            return new Response(JSON.stringify(d), {
              status: res.status, statusText: res.statusText,
              headers: { 'Content-Type': 'application/json' }
            });
          }).catch(function () { return res; });
        } catch (e) { return res; }
      });
    };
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
  window.HOMES_STATS = function () { return { seen: seen, written: filled, zones: touched }; };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', patchStored);
  else patchStored();
})();
