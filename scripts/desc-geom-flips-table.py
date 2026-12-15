#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""جدول دليل للـ٢٦ حالة «قلب ١٨٠°»: أضلاع القطعة من الكاد + الاتجاه المحسوب بطريقتين
(اختبار العمودي-بره-المضلع، وإشارة المساحة) + الفتحة المقابلة وعرضها + الوصفين.

حساب فقط — مفيش أي كتابة على أي ملف مخدوم.
"""
import json, os, glob, math, sys, io, contextlib, importlib.util, csv
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
CELLS = os.path.join(HERE, "..", "stage-mock1", "citymap", "c", "*.json")
STAGE = os.path.join(HERE, "..", "stage-mock1", "desc-geom.json")
AR = "٠١٢٣٤٥٦٧٨٩"
AR2 = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")
CADA = 1.002321523391541e-05; CADB = 5.268545457499593e-08; CADC = 31.585974730202853
CADD = -4.738336019496432e-08; CADE = 9.025128577432734e-06; CADF = 26.309973641631284
DET = CADA * CADE - CADB * CADD
DIRS = {"قبلي": "ق", "قبلية": "ق", "بحري": "ب", "بحرية": "ب",
        "شرقي": "ش", "شرقية": "ش", "غربي": "غ", "غربية": "غ"}
FLIP = {"ق": "ب", "ب": "ق", "ش": "غ", "غ": "ش"}


def inv(lon, lat):
    dl, da = lon - CADC, lat - CADF
    return ((CADE * dl - CADB * da) / DET, (-CADD * dl + CADA * da) / DET)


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


def dirs(t):
    t = (t or "").translate(AR2)
    return frozenset(c for w, c in DIRS.items() if w in t)


def main():
    pm = json.load(open("/tmp/premium_map_stage.json", encoding="utf-8"))
    cl = json.load(open("/tmp/cl_all.json", encoding="utf-8")) if os.path.exists("/tmp/cl_all.json") else {}
    texts = []; rings = []
    for fp in sorted(glob.glob(CELLS)):
        d = json.load(open(fp, encoding="utf-8"))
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
    for sec in pm.get("t", []):
        for sub in sec.get("s", []):
            for line in sub.get("l", []):
                z = line.get("n")
                if not z or not line.get("p"): continue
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

    # الوصف المحسوب
    spec = importlib.util.spec_from_file_location("dgb", os.path.join(HERE, "desc-geom-build.py"))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    sys.argv = ["x", "--write"]
    with contextlib.redirect_stdout(io.StringIO()):
        m.main()
    gen = json.load(open(os.path.join(HERE, "..", "stage-mock1", "desc-geom-new.json"), encoding="utf-8"))
    os.remove(os.path.join(HERE, "..", "stage-mock1", "desc-geom-new.json"))
    cur = json.load(open(STAGE, encoding="utf-8"))

    flips = []
    for z, plots in gen.items():
        for n, g in plots.items():
            o = (cur.get(z) or {}).get(n)
            if o is None: continue
            d1, d2 = dirs(o), dirs(g)
            if d1 != d2 and d1 == frozenset(FLIP.get(x, x) for x in d2):
                flips.append((z, n, o, g))
    print("حالات القلب النظيف:", len(flips))

    rows = []
    for z, n, old, new in flips:
        key = z + "|" + n
        p = ALL.get(key)
        if not p:
            rows.append([z, n, "", "", "", "", old, new, "مفيش مضلع"])
            continue
        s = 0.0
        for i in range(len(p) - 1): s += p[i][0] * p[i + 1][1] - p[i + 1][0] * p[i][1]
        ccw = s > 0
        sides = []
        for i in range(len(p) - 1):
            a, b = p[i], p[i + 1]; L = math.hypot(b[0] - a[0], b[1] - a[1])
            if L < 4: continue
            mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
            ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L
            n1 = (-uy, ux); n2 = (uy, -ux)
            # الاتجاه الصحيح: العمودي اللي بيطلع بره المضلع (نقطتين اختبار)
            out = n1 if (not pip((mx + n1[0] * 0.6, my + n1[1] * 0.6), p) and not pip((mx + n1[0] * 1.5, my + n1[1] * 1.5), p)) else n2
            out_area = n1 if ccw else n2
            # الفتحة المقابلة
            best = None; who = None
            for step in range(1, 31):
                q = (mx + out[0] * step, my + out[1] * step)
                hit = None
                for k in GGI.get((int(q[0] // 10), int(q[1] // 10)), []):
                    if GSEG[k][2] == key: continue
                    if dpt(q, GSEG[k][0], GSEG[k][1]) < 1.0: hit = GSEG[k][2]; break
                if hit: best = step; who = hit; break
            sides.append({"len": round(L, 1), "dir": bearing(*out), "dir_area": bearing(*out_area),
                          "open": best, "who": who})
        facade = [x for x in sides if x["who"] and (x["open"] or 0) > 0]
        desc_sides = " | ".join("%.0fم %s (فتحة %s)" % (x["len"], x["dir"], (str(x["open"]) + "م" if x["open"] else "؟"))
                                for x in sides)
        rows.append([z, n, desc_sides, "،".join(sorted({x["dir"] for x in facade})),
                     "،".join(sorted({x["dir_area"] for x in facade})), "", old, new, ""])

    hdr = ["zone", "plot", "CAD sides (len dir open)", "dirs_by_pip", "dirs_by_area_sign", "", "old", "new", "note"]
    with open("/downloads/desc-flips-evidence.csv", "w", encoding="utf-8-sig", newline="") as fh:
        w = csv.writer(fh); w.writerow(hdr); w.writerows(rows)
    for r in rows[:8]:
        print("\n%s / %s" % (r[0], r[1]))
        print("   أضلاع:", r[2])
        print("   قديم:", r[6])
        print("   جديد:", r[7])
    print("\nكتبت /downloads/desc-flips-evidence.csv")


if __name__ == "__main__":
    main()
