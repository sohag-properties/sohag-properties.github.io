#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""مولّد الوصف الهندسي لكل المناطق — من شجرة premium_map_stage + رسم الكاد.

بخلاف lands-faces-build.py اللي بيقرأ قسم «الأراضي» بس، ده بيمشي على كل الأقسام
(الأراضي، الوحدات السكنية، المنازل والفيلات، المصانع والمخارج...) فبيغطي اجتماعي
وابني بيتك وفيلات الحي الأول/الثالث والاقتصادي والمستثمر.

الافتراضي: **حساب بس** — بيقارن المحسوب بـ stage-mock1/desc-geom.json ويطبع الأرقام،
ومش بيكتب أي ملف. الكتابة بتحصل بـ --write بس (بتكتب ملف جديد desc-geom-new.json،
مش الملف المخدوم).
"""
import json, os, glob, math, sys
from collections import defaultdict, Counter

HERE = os.path.dirname(os.path.abspath(__file__))
CELLS = os.path.join(HERE, "..", "stage-mock1", "citymap", "c", "*.json")
DESC = os.path.join(HERE, "..", "stage-mock1", "desc-geom.json")
PM = "/tmp/premium_map_stage.json"
CL = "/tmp/cl_all.json"

CADA = 1.002321523391541e-05; CADB = 5.268545457499593e-08; CADC = 31.585974730202853
CADD = -4.738336019496432e-08; CADE = 9.025128577432734e-06; CADF = 26.309973641631284
CADDET = CADA * CADE - CADB * CADD
FEM = {"قبلي": "قبلية", "بحري": "بحرية", "شرقي": "شرقية", "غربي": "غربية"}
AR = "٠١٢٣٤٥٦٧٨٩"
AR_T = str.maketrans("0123456789.", "٠١٢٣٤٥٦٧٨٩.")


def inv(lon, lat):
    dl, da = lon - CADC, lat - CADF
    return ((CADE * dl - CADB * da) / CADDET, (-CADD * dl + CADA * da) / CADDET)


def area(p):
    s = 0.0
    for i in range(len(p) - 1):
        s += p[i][0] * p[i + 1][1] - p[i + 1][0] * p[i][1]
    return abs(s) / 2.0


def pip(pt, p):
    x, y = pt; c = False
    for i in range(len(p) - 1):
        x1, y1 = p[i]; x2, y2 = p[i + 1]
        if ((y1 > y) != (y2 > y)) and (x < (x2 - x1) * (y - y1) / (y2 - y1) + x1): c = not c
    return c


def bearing(nx, ny):
    east = CADA * nx + CADB * ny; north = CADD * nx + CADE * ny
    ang = math.degrees(math.atan2(east, north)) % 360
    return "بحري" if (ang < 45 or ang >= 315) else ("شرقي" if ang < 135 else ("قبلي" if ang < 225 else "غربي"))


def norm(s):
    s = str(s).strip()
    for i, c in enumerate(AR): s = s.replace(c, str(i))
    return s.replace(" ", "").replace("-", "")


def ar(v):
    return None if v is None else ("%g" % float(v)).translate(AR_T)


def on_side(x):
    if x.get("is_main"): base = "على الشارع الرئيسي"
    elif x.get("type") == "ممر": base = "على ممر"
    else: base = "على شارع"
    w = ar(x.get("width_m"))
    return base + (" " + w + "م" if w else "")


def build_desc(fac, conf):
    fac = sorted(fac, key=lambda x: (0 if x.get("is_main") else 1, -(x.get("width_m") or 0)))
    if not fac: return None, True
    two = fac[:2]
    if len(two) == 2 and two[0]["dir"] == two[1]["dir"]:
        alt = [x for x in fac if x["dir"] != two[0]["dir"]]
        two = [two[0], alt[0]] if alt else [two[0]]
    if len(two) == 1:
        x = two[0]
        return "واجهة %s %s" % (FEM[x["dir"]], on_side(x)), bool(conf)
    a, b = two
    return "دبل فيس %s %s — %s %s، %s %s" % (a["dir"], b["dir"], FEM[a["dir"]], on_side(a),
                                              FEM[b["dir"]], on_side(b)), bool(conf)


def main():
    write = "--write" in sys.argv
    pm = json.load(open(PM, encoding="utf-8"))
    cl = json.load(open(CL, encoding="utf-8")) if os.path.exists(CL) else {}

    texts = []; rings = []
    for fp in sorted(glob.glob(CELLS)):
        try: d = json.load(open(fp, encoding="utf-8"))
        except Exception: continue
        for t in d.get("t") or []:
            try: texts.append((norm(t[0]), t[1] / 10.0, t[2] / 10.0))
            except Exception: pass
        for r in d.get("f") or []:
            if not r or len(r) < 9: continue
            x = y = 0.0; pts = []
            for i in range(1, len(r) - 1, 2):
                x += r[i]; y += r[i + 1]; pts.append((x / 10.0, y / 10.0))
            if len(pts) < 3: continue
            if math.hypot(pts[0][0] - pts[-1][0], pts[0][1] - pts[-1][1]) > 1.0: continue
            a = area(pts)
            if a < 20 or a > 20000: continue
            xs = [q[0] for q in pts]; ys = [q[1] for q in pts]
            rings.append((a, (min(xs), min(ys), max(xs), max(ys)), pts))
    RC = 50.0; RG = defaultdict(list)
    for k, (a, bb, pts) in enumerate(rings):
        for gx in range(int(bb[0] // RC), int(bb[2] // RC) + 1):
            for gy in range(int(bb[1] // RC), int(bb[3] // RC) + 1):
                RG[(gx, gy)].append(k)
    lab = defaultdict(list)
    for s, x, y in texts: lab[s].append((x, y))

    ALL = {}
    zones = []
    for sec in pm.get("t", []):
        for sub in sec.get("s", []):
            for line in sub.get("l", []):
                z = line.get("n")
                if not z or not line.get("p"): continue
                zones.append(z)
                for q in line.get("p", []):
                    try: num = str(q[0]); st = float(q[3]); lat = float(q[1]); lon = float(q[2])
                    except (TypeError, ValueError, IndexError): continue
                    X, Y = inv(lon, lat)
                    cands = sorted(lab.get(num, []), key=lambda p: math.hypot(p[0] - X, p[1] - Y))[:3]
                    cands = [c for c in cands if math.hypot(c[0] - X, c[1] - Y) <= 55]
                    best = None
                    for lx, ly in cands:
                        for k in RG.get((int(lx // RC), int(ly // RC)), []):
                            a, bb, pts = rings[k]
                            if not (bb[0] <= lx <= bb[2] and bb[1] <= ly <= bb[3]): continue
                            if st > 0 and abs(a - st) / st <= 0.05 and pip((lx, ly), pts):
                                dd = abs(a - st)
                                if best is None or dd < best[0]: best = (dd, pts)
                    if best: ALL[z + "|" + num] = best[1]
                for e in (cl.get(z) or []):
                    if e and len(e) > 1 and e[1]:
                        k2 = z + "|" + str(e[0])
                        if k2 not in ALL: ALL[k2] = [(float(a), float(b)) for a, b in e[1]]

    GSEG = []; GGI = defaultdict(list)
    for key, p in ALL.items():
        for i in range(len(p) - 1): GSEG.append((p[i], p[i + 1], key))
    for k, (a, b, key) in enumerate(GSEG):
        for gx in range(int(min(a[0], b[0]) // 10), int(max(a[0], b[0]) // 10) + 1):
            for gy in range(int(min(a[1], b[1]) // 10), int(max(a[1], b[1]) // 10) + 1):
                GGI[(gx, gy)].append(k)

    def dpt(pt, a, b):
        dx, dy = b[0] - a[0], b[1] - a[1]; L = dx * dx + dy * dy
        t = 0 if L == 0 else max(0, min(1, ((pt[0] - a[0]) * dx + (pt[1] - a[1]) * dy) / L))
        return math.hypot(pt[0] - (a[0] + t * dx), pt[1] - (a[1] + t * dy))

    out = {}
    for key, p in ALL.items():
        z, n = key.split("|", 1)
        s = 0.0
        for i in range(len(p) - 1): s += p[i][0] * p[i + 1][1] - p[i + 1][0] * p[i][1]
        ccw = s > 0; fac = []; conf = False
        for i in range(len(p) - 1):
            a, b = p[i], p[i + 1]; L = math.hypot(b[0] - a[0], b[1] - a[1])
            if L < 4: continue
            m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
            nx, ny = ((-(b[1] - a[1]) / L, (b[0] - a[0]) / L) if ccw else ((b[1] - a[1]) / L, -(b[0] - a[0]) / L))
            # ١٥ ديسمبر: اللف مش مضمون لكل الحلقات — نتأكد إن العمودي بيطلع بره المضلع، وإلا نعكسه
            if pip((m[0] + nx * 0.6, m[1] + ny * 0.6), p):
                nx, ny = -nx, -ny
            near = set()
            for gx in (int((m[0] - 2) // 10), int(m[0] // 10), int((m[0] + 2) // 10)):
                for gy in (int((m[1] - 2) // 10), int(m[1] // 10), int((m[1] + 2) // 10)):
                    near.update(GGI.get((gx, gy), []))
            nb = None; nd = 1.2
            for k in near:
                if GSEG[k][2] == key: continue
                dd = dpt(m, GSEG[k][0], GSEG[k][1])
                if dd < nd: nd = dd; nb = GSEG[k][2]
            if nb is not None: continue
            best = None; who = None
            for step in range(1, 31):
                q = (m[0] + nx * step, m[1] + ny * step)
                for gx in (int((q[0] - 1) // 10), int(q[0] // 10), int((q[0] + 1) // 10)):
                    for gy in (int((q[1] - 1) // 10), int(q[1] // 10), int((q[1] + 1) // 10)):
                        for k in GGI.get((gx, gy), []):
                            if GSEG[k][2] == key: continue
                            if dpt(q, GSEG[k][0], GSEG[k][1]) < 1.0: best = step; who = GSEG[k][2]; break
                        if best: break
                    if best: break
                if best: break
            t = "ممر" if (best is None or best <= 10) else "شارع"
            fz = who.split("|", 1)[0] if who else None
            fac.append({"type": t, "width_m": best, "dir": bearing(nx, ny),
                        "is_main": bool(fz and fz != z)})
        if len(fac) > 2:
            conf = True
        d, conf2 = build_desc(fac, conf or not fac)
        if d: out.setdefault(z, {})[n] = d

    # ---- مقارنة بالوصف المخدوم ----
    cur = json.load(open(DESC, encoding="utf-8"))
    import re
    def width_of(s):
        m = re.search(r"(\d+(?:\.\d+)?)\s*م", s or "")
        return float(m.group(1)) if m else None
    print("مناطق في الشجرة:", len(zones), "| مناطق اتولد لها وصف:", len(out))
    tot = Counter()
    rows = []
    for z in sorted(set(list(zones) + list(cur))):
        have = cur.get(z, {}); gen = out.get(z, {})
        miss_desc = [n for n in gen if n not in have]
        no_geom = [n for n in have if n not in gen]
        diff = []
        for n in gen:
            if n in have:
                w1, w2 = width_of(gen[n]), width_of(have[n])
                if w1 is not None and w2 is not None and abs(w1 - w2) > 1.0:
                    diff.append(n)
        tot["miss_desc"] += len(miss_desc); tot["no_geom"] += len(no_geom); tot["diff"] += len(diff)
        rows.append((z, len(have), len(gen), len(miss_desc), len(no_geom), len(diff)))
    print("إجمالي: وصف ناقص (محسوب وموجود في الشجرة بس مش في الملف) =", tot["miss_desc"],
          "| قطع في الملف بلا هندسة محسوبة =", tot["no_geom"], "| عرض مخالف > ١م =", tot["diff"])
    for r in rows:
        if r[3] or r[4] or r[5]:
            print("  %-28s في الملف %4d | محسوب %4d | ناقص %3d | بلا هندسة %3d | عرض مخالف %3d" % r)
    if write:
        json.dump(out, open(os.path.join(HERE, "..", "stage-mock1", "desc-geom-new.json"), "w", encoding="utf-8"), ensure_ascii=False)
        print("كتبت stage-mock1/desc-geom-new.json (مش المخدوم)")


if __name__ == "__main__":
    main()
