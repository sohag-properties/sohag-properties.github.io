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
import json, os, glob, math, urllib.request
from collections import Counter

REF = "ddjdejmzuucdbsprigbz"
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "stage-mock1", "sections", "land.js")
DESC = os.path.join(HERE, "..", "stage-mock1", "desc-geom.json")
CELLS = os.path.join(HERE, "..", "stage-mock1", "citymap", "c", "*.json")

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


# ---------- البحث في حزمة citymap/c عن مضلع القطع اللي مش في cl_all ----------
CADA = 1.002321523391541e-05; CADB = 5.268545457499593e-08; CADC = 31.585974730202853
CADD = -4.738336019496432e-08; CADE = 9.025128577432734e-06; CADF = 26.309973641631284
CADDET = CADA * CADE - CADB * CADD

def cad_inv(lon, lat):
    dl, da = lon - CADC, lat - CADF
    return ((CADE * dl - CADB * da) / CADDET, (-CADD * dl + CADA * da) / CADDET)

def load_cells():
    """كل نصوص أرقام القطع وكل الحلقات المغلقة من ملفات الرسم (وحدات = متر)."""
    texts, rings = [], []
    for fp in sorted(glob.glob(CELLS)):
        try:
            d = json.load(open(fp, encoding="utf-8"))
        except Exception:
            continue
        for t in d.get("t") or []:
            try:
                texts.append((str(t[0]).strip(), t[1] / 10.0, t[2] / 10.0))
            except Exception:
                pass
        for r in d.get("f") or []:
            if not r or len(r) < 9:
                continue
            x = y = 0.0; pts = []
            for i in range(1, len(r) - 1, 2):
                x += r[i]; y += r[i + 1]; pts.append((x / 10.0, y / 10.0))
            if len(pts) < 3:
                continue
            if math.hypot(pts[0][0] - pts[-1][0], pts[0][1] - pts[-1][1]) > 1.0:
                continue
            a = poly_area(pts)
            if a < 20 or a > 20000:
                continue
            xs = [q[0] for q in pts]; ys = [q[1] for q in pts]
            rings.append((a, (min(xs), min(ys), max(xs), max(ys)), pts))
    return texts, rings

def pip(pt, p):
    x, y = pt; c = False
    for i in range(len(p) - 1):
        x1, y1 = p[i]; x2, y2 = p[i + 1]
        if ((y1 > y) != (y2 > y)) and (x < (x2 - x1) * (y - y1) / (y2 - y1) + x1):
            c = not c
    return c

def cad_find(texts, rings, num, lat, lon, stored, tol=0.02, maxdist=20.0):
    """يرجع (مساحة المضلع, الحلقة, بعد اللافتة) لو رقم القطعة اتأكد من الرسم ومساحته طابقت السجل."""
    if stored <= 0:
        return None
    X, Y = cad_inv(lon, lat)
    cands = [t for t in texts if t[0] == num and abs(t[1] - X) < 30 and abs(t[2] - Y) < 30]
    if not cands:
        return None
    best = min(cands, key=lambda t: math.hypot(t[1] - X, t[2] - Y))
    dist = math.hypot(best[1] - X, best[2] - Y)
    if dist > maxdist:
        return None
    pt = (best[1], best[2]); hits = []
    for a, bb, pts in rings:
        if not (bb[0] - 1 <= pt[0] <= bb[2] + 1 and bb[1] - 1 <= pt[1] <= bb[3] + 1):
            continue
        if pip(pt, pts):
            hits.append((a, pts))
    if not hits:
        return None
    a, pts = min(hits, key=lambda h: abs(h[0] - stored))
    if abs(a - stored) / stored > tol:
        return None
    return (a, pts, dist)


# ---------- استرجاع الحلقة من شبكة خطوط citymap/c (تتبع الأوجه) ----------
def build_seg_index():
    segs = []
    for fp in sorted(glob.glob(CELLS)):
        try:
            d = json.load(open(fp, encoding="utf-8"))
        except Exception:
            continue
        for r in d.get("f") or []:
            if not r or len(r) < 5:
                continue
            x = y = 0.0; pts = []
            for i in range(1, len(r) - 1, 2):
                x += r[i]; y += r[i + 1]; pts.append((x / 10.0, y / 10.0))
            for i in range(len(pts) - 1):
                a, b = pts[i], pts[i + 1]
                if math.hypot(b[0] - a[0], b[1] - a[1]) > 0.5:
                    segs.append((a, b))
    G = {}; CS = 50.0
    for i, (a, b) in enumerate(segs):
        for gx in range(int(min(a[0], b[0]) // CS), int(max(a[0], b[0]) // CS) + 1):
            for gy in range(int(min(a[1], b[1]) // CS), int(max(a[1], b[1]) // CS) + 1):
                G.setdefault((gx, gy), []).append(i)
    return segs, G

def face_areas(segs, G, X, Y, stored, R=50.0):
    CS = 50.0; ids = set()
    for gx in range(int((X - R) // CS), int((X + R) // CS) + 1):
        for gy in range(int((Y - R) // CS), int((Y + R) // CS) + 1):
            ids.update(G.get((gx, gy), []))
    L = [segs[i] for i in ids]
    key = lambda p: (round(p[0] * 2) / 2, round(p[1] * 2) / 2)
    adj = {}
    for a, b in L:
        ka, kb = key(a), key(b)
        if ka == kb:
            continue
        adj.setdefault(ka, []).append(kb); adj.setdefault(kb, []).append(ka)
    seen = set(); out = []
    for u in list(adj):
        for v in adj[u]:
            if (u, v) in seen:
                continue
            face = []; cu, cv = u, v; guard = 0
            while (cu, cv) not in seen and guard < 400:
                seen.add((cu, cv)); face.append(cu); guard += 1
                ang0 = math.atan2(cu[1] - cv[1], cu[0] - cv[0]); best = None; ba = 9.0
                for w in adj.get(cv, []):
                    if w == cv:
                        continue
                    ang = math.atan2(w[1] - cv[1], w[0] - cv[0]); dd = (ang0 - ang) % (2 * math.pi)
                    if dd < 1e-9:
                        dd = 2 * math.pi
                    if dd < ba:
                        ba = dd; best = w
                if best is None:
                    break
                cu, cv = cv, best
                if (cu, cv) == (u, v):
                    break
            if len(face) >= 3:
                cy = face + [face[0]]; ar = poly_area(cy)
                if stored > 0 and abs(ar - stored) / stored <= 0.05 and pip((X, Y), cy):
                    out.append((ar, cy))
    return out

ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩"

def norm_num(s):
    s = str(s).strip()
    for i, c in enumerate(ARABIC_DIGITS):
        s = s.replace(c, str(i))
    return s.replace(" ", "").replace("-", "")

def main():
    pm = json.loads(sql("select data::text as d from premium_map_stage where id=1")[0]["d"])
    cl = json.loads(sql("select d::text as d from map_store where k='cl_all'")[0]["d"])
    dg = json.load(open(DESC, encoding="utf-8")) if os.path.exists(DESC) else {}

    lands = [s for s in pm["t"] if s["n"] == "الأراضي"][0]
    texts, rings = load_cells()
    FOUND = {}
    ROWS = {}
    FACES = {}
    _fp = os.path.join(HERE, "lands-faces.json")
    if os.path.exists(_fp):
        FACES = json.load(open(_fp, encoding="utf-8"))
    # v386: أرقام مكررة جوه نفس المنطقة بمساحتين مختلفتين — المفتاح منطقة|رقم بيبقى غامض، فمفيش تصنيف مساحة ليه
    _seen = {}
    for _sub in lands["s"]:
        for _line in _sub.get("l", []):
            for _q in _line.get("p", []):
                try:
                    _a = float(_q[3])
                except (TypeError, ValueError, IndexError):
                    _a = 0.0
                _seen.setdefault(_line["n"] + "|" + str(_q[0]), []).append([_sub.get("n"), _a])
    DUP = {k: v for k, v in _seen.items() if len(v) > 1 and len({round(x[1], 2) for x in v}) > 1}

    AREA, CONFLICT, UNVERIFIED, MISSING = {}, {}, {}, {}
    NEEDCONF = {}   # v386: فرق > ٥٠٪ أو مضلع < ٥٠ م² — محتاج تأكيد، مش بيتكتب على الكارت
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
                    ROWS[(zone, num)] = (float(q[1]), float(q[2]), float(q[3]))
                except (TypeError, ValueError, IndexError):
                    pass
                try:
                    cur = float(q[3])
                except (TypeError, ValueError, IndexError):
                    cur = 0.0
                r = polys.get(num)
                if not r:
                    # القطعة مش في cl_all — ندوّر عليها في حزمة citymap/c بنفس الرقم والمساحة
                    f = cad_find(texts, rings, num, float(q[1]), float(q[2]), cur)
                    if not f:
                        stats["no_polygon"] += 1
                        MISSING.setdefault(zone, {})[num] = "no_polygon"
                        continue
                    a, pts, dist = f
                    stats["polygon_from_cells"] += 1
                    FOUND[zone + "|" + num] = {"area": round(a, 1), "stored": cur,
                                               "label_dist_m": round(dist, 1), "poly": [[round(x, 2), round(y, 2)] for x, y in pts]}
                    r = pts
                a = poly_area(r)
                if a > 0 and cur > 0 and (zone + "|" + num) not in DUP:
                    rel = (a - cur) / cur
                    if abs(rel) <= 0.25 and abs(rel) >= 0.02 and abs(a - cur) >= 2.0:
                        AREA[zone + "|" + num] = round(a, 1)
                        stats["area_fixed"] += 1
                    elif abs(rel) > 0.25:
                        # v386: مفيش تصحيح ولا إنقاذ لما المضلع يخالف السجل بأكتر من ٢٥٪.
                        #   ٢٥–٥٠٪ والمضلع >= ٥٠ م² -> CONFLICT (الرقم المسجّل بيفضل زي ما هو على الكارت)
                        #   أكتر من ٥٠٪ أو مضلع < ٥٠ م² -> محتاج تأكيد (مش بيتكتب على الكارت)
                        rec = {"stored": cur, "polygon": round(a, 1), "rel_pct": round(rel * 100, 1)}
                        if abs(rel) <= 0.50 and a >= 50.0:
                            CONFLICT[zone + "|" + num] = rec
                            stats["area_conflict"] += 1
                        else:
                            rec["reason"] = ("polygon_lt_50m2" if a < 50.0 else "diff_gt_50pct")
                            NEEDCONF[zone + "|" + num] = rec
                            stats["area_need_confirm"] += 1
                if not (dg.get(zone) or {}).get(num):
                    MISSING.setdefault(zone, {})[num] = "no_desc"
                    stats["no_desc"] += 1
                eds = [seg_key(r[i], r[i + 1]) for i in range(len(r) - 1)]
                _fc = FACES.get(zone + "|" + num)
                _interior = (all(cnt[x] > 1 for x in eds) if eds else False)
                # v384: وقفنا إلغاء الأوصاف. desc-geom v383 بقى يولّد الوصف من نفس حلقات الكاد،
                # وفيه ١٣٤ قطعة كاشفناها «مفيش واجهة» والـv383 بيديها واجهة على شارع — التعارض
                # بيتسجل في scripts/lands-desc-suppressed.json للديف، ومش بنلغي وصف حد.
                _interior = False
                if _interior:
                    t = (dg.get(zone) or {}).get(num)
                    if t:
                        UNVERIFIED[zone + "|" + num] = 1
                        stats["desc_removed"] += 1

    # ---- استرجاع هندسة القطع اللي مالهاش مضلع في cl_all (لافتة الرقم + حلقة من شبكة الخطوط) ----
    todo = [(z, n) for z, d in MISSING.items() for n, v in d.items() if v == "no_polygon"]
    if todo:
        segs, G = build_seg_index()
        lab = {}
        for s_ in texts:
            lab.setdefault(norm_num(s_[0]), []).append((s_[1], s_[2]))
        for z, n in todo:
            row = ROWS.get((z, n))
            if not row:
                continue
            lat, lon, st = row
            if not st or st <= 0:
                continue
            X, Y = cad_inv(lon, lat)
            cands = sorted(lab.get(norm_num(n), []), key=lambda p: math.hypot(p[0] - X, p[1] - Y))[:3]
            cands = [c for c in cands if math.hypot(c[0] - X, c[1] - Y) <= 55.0]
            hits = []
            for (lx, ly) in cands:
                for ar, cy in face_areas(segs, G, lx, ly, st):
                    hits.append((ar, cy, math.hypot(lx - X, ly - Y)))
            if len(hits) != 1:
                continue
            ar, cy, dist = hits[0]
            FOUND[z + "|" + n] = {"area": round(ar, 1), "stored": st, "label_dist_m": round(dist, 1),
                                  "poly": [[round(x, 2), round(y, 2)] for x, y in cy],
                                  "note": "ring_from_linework"}
            MISSING[z][n] = "no_desc"
            stats["ring_from_linework"] += 1
            stats["no_polygon"] -= 1

    # ---- طبقة وصف بديلة: للقطع اللي مالهاش وصف في desc-geom بس (بتتشال أوتوماتيك لما desc-geom يتولد) ----
    DESC_LAYER = {}
    # v385: مصدر الوصف واحد — مولّد الديف (desc-geom من citymap/c لكل المدينة).
    # مفيش وصف من عندي على الكروت. ملف lands-faces.json بيبقى تحليل/مراجعة بس.
    if FACES and False:
        for k, rec in FACES.items():
            if not rec.get("desc"):
                continue
            zz, nn = k.split("|", 1)
            if (dg.get(zz) or {}).get(nn):
                continue          # عنده وصف أصلي — مش بنكتب فوقه
            DESC_LAYER[k] = rec["desc"]
        stats["desc_layer"] = len(DESC_LAYER)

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
  var NEEDCONF = %s;
  var UNVERIFIED = %s;
  var DESC = %s;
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
""" % (json.dumps(AREA, ensure_ascii=False, separators=(",", ":")),
       json.dumps(CONFLICT, ensure_ascii=False, separators=(",", ":")),
       json.dumps(NEEDCONF, ensure_ascii=False, separators=(",", ":")),
       json.dumps(UNVERIFIED, ensure_ascii=False, separators=(",", ":")),
       json.dumps(DESC_LAYER, ensure_ascii=False, separators=(",", ":")),
       json.dumps(SUBNAME, ensure_ascii=False, separators=(",", ":")))

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    open(OUT, "w", encoding="utf-8").write(js)

    # قايمة القطع اللي بلا وصف (لمطابقة التغطية بعد توليد desc-geom من جديد)
    json.dump(FOUND, open(os.path.join(HERE, "lands-cad-found.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=0, sort_keys=True)
    json.dump(MISSING, open(os.path.join(HERE, "lands-missing-desc.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=0, sort_keys=True)
    with open(os.path.join(HERE, "lands-missing-desc.csv"), "w", encoding="utf-8") as fh:
        fh.write("zone,plot,has_polygon\n")
        for z in sorted(MISSING):
            for n in sorted(MISSING[z], key=lambda x: (len(x), x)):
                fh.write('%s,%s,%s\n' % (z, n, "yes" if MISSING[z][n] == "no_desc" else "no"))

    stats["desc_removed"] = len(UNVERIFIED)
    stats["no_desc"] = sum(1 for d in MISSING.values() for v in d.values() if v == "no_desc")
    stats["no_polygon"] = sum(1 for d in MISSING.values() for v in d.values() if v == "no_polygon")
    rep = {"stats": dict(stats), "missing_total": sum(len(v) for v in MISSING.values()),
           "missing_zones": len(MISSING), "polygon_from_cells": len(FOUND), "area_fixed": len(AREA), "area_conflict": len(CONFLICT), "area_need_confirm": len(NEEDCONF), "dup_skipped": len(DUP),
           "desc_removed": len(UNVERIFIED), "conflict_list": CONFLICT, "need_confirm_list": NEEDCONF}
    json.dump(DUP, open(os.path.join(HERE, "lands-duplicate-in-zone.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=1, sort_keys=True)
    json.dump(NEEDCONF, open(os.path.join(HERE, "lands-areas-diff-need-confirm.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=0, sort_keys=True)
    json.dump(rep, open(os.path.join(HERE, "lands-fix-report.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
    print(json.dumps({k: v for k, v in rep.items() if k != "conflict_list"}, ensure_ascii=False))

if __name__ == "__main__":
    main()
