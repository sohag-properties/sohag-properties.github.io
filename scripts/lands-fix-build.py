#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
يبني stage-mock1/sections/land.js — طبقة تصحيح قسم الأراضي (ستيدجنج بس).

المصادر (قراءة فقط، من قاعدة سوهاج):
  premium_map_stage.data   شجرة الخريطة: t/s/l/p — p = [رقم, lat, lon, مساحة, x, y, مواصفات]
  map_store.cl_all         مضلع كل قطعة في رسم الأوتوكاد (وحدات = متر)
  desc-geom.json           الوصف المحسوب الحالي (لقياس الإلغاءات)

اللي بيتولد:
  1) AREA        مساحات مصححة = مساحة المضلع، للقطع اللي فرقها عن السجل > 1 م² ونسبتها <= 25%.
                 الفرق > 25% = مضلع مش مطابق للقطعة (دمج/تقسيم) -> ما بيتكتبش، بيتسجل في التقرير.
  2) UNVERIFIED  قطع محاطة بقطع من كل الجهات (كل أضلاعها مشتركة مع جيران) وليها وصف ناصية/رئيسي ->
                 الوصف بيتلغي ويظهر «محتاج تأكيد من المالك».
  3) SUBNAME     أسماء مجموعات فيها ملاحظات داخلية (مسودة / الوصف فاضي) -> اسم نضيف للعميل.

التشغيل:  SUPABASE_MGMT_TOKEN=... python3 scripts/lands-fix-build.py
"""
import json, os, urllib.request
from collections import Counter

REF = "ddjdejmzuucdbsprigbz"
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "stage-mock1", "sections", "land.js")
DESC = os.path.join(HERE, "..", "stage-mock1", "desc-geom.json")

def sql(q):
    tok = os.environ["SUPABASE_MGMT_TOKEN"]
    req = urllib.request.Request(
        "https://api.supabase.com/v1/projects/%s/database/query" % REF,
        data=json.dumps({"query": q}).encode(),
        headers={"Authorization": "Bearer " + tok, "Content-Type": "application/json"})
    return json.loads(urllib.request.urlopen(req, timeout=180).read().decode())

def ring(poly):
    r = [(float(x), float(y)) for x, y in poly]
    if r[0] != r[-1]:
        r.append(r[0])
    return r

def poly_area(poly):
    s = 0.0
    for i in range(len(poly) - 1):
        s += poly[i][0] * poly[i + 1][1] - poly[i + 1][0] * poly[i][1]
    return abs(s) / 2.0

def seg_key(a, b, tol=0.5):
    f = lambda v: round(v / tol) * tol
    return tuple(sorted([(f(a[0]), f(a[1])), (f(b[0]), f(b[1]))]))

def main():
    pm = json.loads(sql("select data::text as d from premium_map_stage where id=1")[0]["d"])
    cl = json.loads(sql("select d::text as d from map_store where k='cl_all'")[0]["d"])
    dg = json.load(open(DESC, encoding="utf-8")) if os.path.exists(DESC) else {}

    lands = [s for s in pm["t"] if s["n"] == "الأراضي"][0]
    AREA, CONFLICT, UNVERIFIED, MISSING = {}, {}, {}, {}
    stats = Counter()

    for sub in lands["s"]:
        for line in sub.get("l", []):
            zone = line["n"]
            polys = {}
            for e in (cl.get(zone) or []):
                if e and len(e) > 1 and e[1]:
                    polys[str(e[0])] = ring(e[1])
            cnt = Counter()
            for num, r in polys.items():
                for i in range(len(r) - 1):
                    cnt[seg_key(r[i], r[i + 1])] += 1
            for q in line.get("p", []):
                num = str(q[0])
                try:
                    cur = float(q[3])
                except (TypeError, ValueError, IndexError):
                    cur = 0.0
                r = polys.get(num)
                if not r:
                    stats["no_polygon"] += 1
                    MISSING.setdefault(zone, {})[num] = "no_polygon"
                    continue
                a = poly_area(r)
                if a > 0 and cur > 0:
                    rel = (a - cur) / cur
                    if abs(rel) <= 0.25 and abs(rel) >= 0.02 and abs(a - cur) >= 2.0:
                        AREA[zone + "|" + num] = round(a, 1)
                        stats["area_fixed"] += 1
                    elif abs(rel) > 0.25:
                        CONFLICT[zone + "|" + num] = {"stored": cur, "polygon": round(a, 1)}
                        AREA[zone + "|" + num] = ""   # مفيش رقم — محتاج تأكيد المالك
                        stats["area_conflict"] += 1
                if not (dg.get(zone) or {}).get(num):
                    MISSING.setdefault(zone, {})[num] = "no_desc"
                    stats["no_desc"] += 1
                eds = [seg_key(r[i], r[i + 1]) for i in range(len(r) - 1)]
                if eds and all(cnt[x] > 1 for x in eds):
                    t = (dg.get(zone) or {}).get(num)
                    if t:
                        UNVERIFIED[zone + "|" + num] = 1
                        stats["desc_removed"] += 1

    SUBNAME = {
        "مجاورات جديدة — مسودة (الحدود مؤكدة، المساحات غير مؤكدة)": "مجاورات جديدة",
        "مجاورات مضافة من الكاد — المساحات والأشكال من الكاد (الواجهات تقريبية والوصف فاضي)":
            "مجاورات — المساحات والحدود من الرسم",
    }

    js = """/* sections/land.js — قسم الأراضي (ستيدجنج فقط، لا يمس اللايف)
   مولّد آلي: scripts/lands-fix-build.py — مفيش أرقام مكتوبة بإيد.
   المصدر: مضلع كل قطعة في رسم الأوتوكاد (map_store.cl_all) + شجرة premium_map_stage.
   AREA       مساحة مصححة = مساحة المضلع، للقطع اللي فرقها عن السجل > ١ م² و ≤ ٢٥٪.
   CONFLICT   قطع مضلعها مش مطابق لمساحتها (> ٢٥٪) — مش بتتكتب، محتاجة تأكيد المالك.
   UNVERIFIED قطع محاطة بقطع من كل الجهات وليها وصف ناصية/رئيسي — الوصف بيتلغي.
   SUBNAME    أسماء مجموعات فيها ملاحظات داخلية — بتظهر باسم نضيف. */
(function () {
  'use strict';
  var AREA = %s;
  var CONFLICT = %s;
  var UNVERIFIED = %s;
  var SUBNAME = %s;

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
  window.__LANDS_FIX = { AREA: AREA, CONFLICT: CONFLICT, UNVERIFIED: UNVERIFIED, SUBNAME: SUBNAME };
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
      if (UNVERIFIED[String(area) + '|' + String(num)]) return null;
      return orig(area, num);
    };
    window.__landDescHooked = 1;
    return true;
  }
  if (!hookDesc()) {
    var tries = 0, iv = setInterval(function () { if (hookDesc() || ++tries > 40) clearInterval(iv); }, 250);
  }
})();
""" % (json.dumps(AREA, ensure_ascii=False, separators=(",", ":")),
       json.dumps(CONFLICT, ensure_ascii=False, separators=(",", ":")),
       json.dumps(UNVERIFIED, ensure_ascii=False, separators=(",", ":")),
       json.dumps(SUBNAME, ensure_ascii=False, separators=(",", ":")))

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    open(OUT, "w", encoding="utf-8").write(js)

    # قايمة القطع اللي بلا وصف (لمطابقة التغطية بعد توليد desc-geom من جديد)
    json.dump(MISSING, open(os.path.join(HERE, "lands-missing-desc.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=0, sort_keys=True)
    with open(os.path.join(HERE, "lands-missing-desc.csv"), "w", encoding="utf-8") as fh:
        fh.write("zone,plot,has_polygon\n")
        for z in sorted(MISSING):
            for n in sorted(MISSING[z], key=lambda x: (len(x), x)):
                fh.write('%s,%s,%s\n' % (z, n, "yes" if MISSING[z][n] == "no_desc" else "no"))

    stats["desc_removed"] = len(UNVERIFIED)
    rep = {"stats": dict(stats), "missing_total": sum(len(v) for v in MISSING.values()),
           "missing_zones": len(MISSING), "area_fixed": len(AREA), "area_conflict": len(CONFLICT),
           "desc_removed": len(UNVERIFIED), "conflict_list": CONFLICT}
    json.dump(rep, open(os.path.join(HERE, "lands-fix-report.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
    print(json.dumps({k: v for k, v in rep.items() if k != "conflict_list"}, ensure_ascii=False))

if __name__ == "__main__":
    main()
