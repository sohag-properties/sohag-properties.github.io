#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
يبني أكواد أوجه كل قطع الأراضي من حلقات citymap/c (المصدر الأساسي).
لكل قطعة: حلقة من الكاد (لافتة الرقم + احتواء + مساحة ±٥٪)، وكل جانب بنوعه:
  جار_قطعة (رقم الجار) / ممر (عرض ≤ ٦ م) / شارع (عرض > ٦ م) / مساحة_مفتوحة (مفيش حد قدامه في ٣٠ م)
مع الاتجاه (بحري/قبلي/شرقي/غربي) و geom_source.
القطع اللي مالهاش حلقة في الكاد: تاخد مضلع cl_all ويتكتب geom_source = cl_all.
"""
import json, glob, math, sys
from collections import Counter, defaultdict

HERE = "scripts"
CELLS = glob.glob("stage-mock1/citymap/c/*.json")
CADA = 1.002321523391541e-05; CADB = 5.268545457499593e-08; CADC = 31.585974730202853
CADD = -4.738336019496432e-08; CADE = 9.025128577432734e-06; CADF = 26.309973641631284
DET = CADA * CADE - CADB * CADD
AR = "٠١٢٣٤٥٦٧٨٩"

def inv(lon, lat):
    dl, da = lon - CADC, lat - CADF
    return ((CADE * dl - CADB * da) / DET, (-CADD * dl + CADA * da) / DET)

def norm(s):
    s = str(s).strip()
    for i, c in enumerate(AR): s = s.replace(c, str(i))
    return s.replace(" ", "").replace("-", "")

def area(p):
    s = 0.0
    for i in range(len(p) - 1): s += p[i][0] * p[i + 1][1] - p[i + 1][0] * p[i][1]
    return abs(s) / 2.0

def pip(pt, p):
    x, y = pt; c = False
    for i in range(len(p) - 1):
        x1, y1 = p[i]; x2, y2 = p[i + 1]
        if ((y1 > y) != (y2 > y)) and (x < (x2 - x1) * (y - y1) / (y2 - y1) + x1): c = not c
    return c

def load_cells():
    texts, rings = [], []
    for fp in CELLS:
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
    return texts, rings

def bearing(nx, ny):
    east = CADA * nx + CADB * ny; north = CADD * nx + CADE * ny
    ang = math.degrees(math.atan2(east, north)) % 360
    return "بحري" if (ang < 45 or ang >= 315) else ("شرقي" if ang < 135 else ("قبلي" if ang < 225 else "غربي"))

def main():
    pm = json.loads(open("/tmp/premium_map_stage.json", encoding="utf-8").read())
    cl = json.loads(open("/tmp/cl_all.json", encoding="utf-8").read())
    texts, rings = load_cells()
    lab = defaultdict(list)
    for s, x, y in texts: lab[s].append((x, y))
    lands = [s for s in pm["t"] if s["n"] == "الأراضي"][0]
    CS = 10.0
    out = {}; stats = Counter()
    for sub in lands["s"]:
        for line in sub.get("l", []):
            z = line["n"]; G = {}
            for q in line.get("p", []):
                num = str(q[0])
                try: st = float(q[3]); lat = float(q[1]); lon = float(q[2])
                except (TypeError, ValueError, IndexError): continue
                X, Y = inv(lon, lat)
                cands = sorted(lab.get(num, []), key=lambda p: math.hypot(p[0] - X, p[1] - Y))[:3]
                cands = [c for c in cands if math.hypot(c[0] - X, c[1] - Y) <= 55]
                hits = []
                for lx, ly in cands:
                    for a, bb, p in rings:
                        if not (bb[0] <= lx <= bb[2] and bb[1] <= ly <= bb[3]): continue
                        if pip((lx, ly), p) and st > 0 and abs(a - st) / st <= 0.05: hits.append((abs(a - st), p))
                if hits:
                    hits.sort(key=lambda t: t[0]); G[num] = (hits[0][1], "citymap/c")
            for e in (cl.get(z) or []):
                if e and len(e) > 1 and e[1]:
                    n = str(e[0])
                    if n not in G: G[n] = ([(float(a), float(b)) for a, b in e[1]], "cl_all")
            segs = []; GI = defaultdict(list)
            for n, (p, src) in G.items():
                for i in range(len(p) - 1): segs.append((p[i], p[i + 1], n))
            for k, (a, b, n) in enumerate(segs):
                for gx in range(int(min(a[0], b[0]) // CS), int(max(a[0], b[0]) // CS) + 1):
                    for gy in range(int(min(a[1], b[1]) // CS), int(max(a[1], b[1]) // CS) + 1):
                        GI[(gx, gy)].append(k)
            def dpt(pt, a, b):
                dx, dy = b[0] - a[0], b[1] - a[1]; L = dx * dx + dy * dy
                t = 0 if L == 0 else max(0, min(1, ((pt[0] - a[0]) * dx + (pt[1] - a[1]) * dy) / L))
                return math.hypot(pt[0] - (a[0] + t * dx), pt[1] - (a[1] + t * dy))
            for n, (p, src) in G.items():
                s = 0.0
                for i in range(len(p) - 1): s += p[i][0] * p[i + 1][1] - p[i + 1][0] * p[i][1]
                ccw = s > 0; sides = []
                for i in range(len(p) - 1):
                    a, b = p[i], p[i + 1]; L = math.hypot(b[0] - a[0], b[1] - a[1])
                    if L < 4: continue
                    m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
                    nx, ny = ((-(b[1] - a[1]) / L, (b[0] - a[0]) / L) if ccw else ((b[1] - a[1]) / L, -(b[0] - a[0]) / L))
                    near = set()
                    for gx in (int((m[0] - 2) // CS), int(m[0] // CS), int((m[0] + 2) // CS)):
                        for gy in (int((m[1] - 2) // CS), int(m[1] // CS), int((m[1] + 2) // CS)):
                            near.update(GI.get((gx, gy), []))
                    nb = None; nd = 1.2
                    for k in near:
                        if segs[k][2] == n: continue
                        d = dpt(m, segs[k][0], segs[k][1])
                        if d < nd: nd = d; nb = segs[k][2]
                    if nb is not None:
                        sides.append({"type": "جار_قطعة", "neighbour": nb, "len_m": round(L, 1)}); continue
                    best = None; who = None
                    for step in range(1, 31):
                        q = (m[0] + nx * step, m[1] + ny * step)
                        for gx in (int((q[0] - 1) // CS), int(q[0] // CS), int((q[0] + 1) // CS)):
                            for gy in (int((q[1] - 1) // CS), int(q[1] // CS), int((q[1] + 1) // CS)):
                                for k in GI.get((gx, gy), []):
                                    if segs[k][2] == n: continue
                                    if dpt(q, segs[k][0], segs[k][1]) < 1.0: best = step; who = segs[k][2]; break
                                if best: break
                            if best: break
                        if best: break
                    t = "مساحة_مفتوحة" if best is None else ("ممر" if best <= 6 else "شارع")
                    sides.append({"type": t, "width_m": best, "len_m": round(L, 1), "facing": who, "dir": bearing(nx, ny)})
                fac = [x for x in sides if x["type"] != "جار_قطعة"]
                out[z + "|" + n] = {"zone": z, "plot": n, "geom_source": src, "sides": sides,
                                    "facade_count": len(fac),
                                    "facade_types": [{"dir": x["dir"], "type": x["type"], "width_m": x.get("width_m")} for x in fac]}
                stats[src] += 1
                stats["facade_" + str(min(len(fac), 4))] += 1
    json.dump(out, open(HERE + "/lands-faces.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True)
    print(json.dumps(dict(stats), ensure_ascii=False))
    print("plots", len(out))

if __name__ == "__main__":
    main()
