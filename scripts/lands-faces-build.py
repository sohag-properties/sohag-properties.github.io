#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""أكواد أوجه كل قطع الأراضي + الوصف المركّب — من حلقات citymap/c (المصدر الأساسي).
لكل جانب: جار_قطعة (رقم الجار ومنطقته) / ممر (≤٦ م) / شارع (>٦ م) / مساحة_مفتوحة (مفيش حد في ٣٠ م).
is_main: القطعة المقابلة تابعة لمنطقة/بلوك تاني (قاعدة المالك: حد البلوك = الرئيسي).
الوصف: واجهة واحدة / دبل فيس / ناصية ممر — ومفيش «واجهتان» من غير نوع.
"""
import json, glob, math
from collections import Counter, defaultdict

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

def bearing(nx, ny):
    east = CADA * nx + CADB * ny; north = CADD * nx + CADE * ny
    ang = math.degrees(math.atan2(east, north)) % 360
    return "بحري" if (ang < 45 or ang >= 315) else ("شرقي" if ang < 135 else ("قبلي" if ang < 225 else "غربي"))

def main():
    pm = json.load(open("/tmp/premium_map_stage.json", encoding="utf-8"))
    cl = json.load(open("/tmp/cl_all.json", encoding="utf-8"))
    lands = [s for s in pm["t"] if s["n"] == "الأراضي"][0]
    texts = []; rings = []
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
    RC = 50.0; RG = defaultdict(list)
    for k, (a, bb, pts) in enumerate(rings):
        for gx in range(int(bb[0] // RC), int(bb[2] // RC) + 1):
            for gy in range(int(bb[1] // RC), int(bb[3] // RC) + 1): RG[(gx, gy)].append(k)
    lab = defaultdict(list)
    for s, x, y in texts: lab[s].append((x, y))

    ALL = {}
    for sub in lands["s"]:
        for line in sub.get("l", []):
            z = line["n"]
            for q in line.get("p", []):
                num = str(q[0])
                try: st = float(q[3]); lat = float(q[1]); lon = float(q[2])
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
                            d = abs(a - st)
                            if best is None or d < best[0]: best = (d, pts)
                if best: ALL[z + "|" + num] = (best[1], "citymap/c")
            for e in (cl.get(z) or []):
                if e and len(e) > 1 and e[1]:
                    k2 = z + "|" + str(e[0])
                    if k2 not in ALL: ALL[k2] = ([(float(a), float(b)) for a, b in e[1]], "cl_all")

    CS = 10.0; GSEG = []; GGI = defaultdict(list)
    for key, (p, src) in ALL.items():
        for i in range(len(p) - 1): GSEG.append((p[i], p[i + 1], key))
    for k, (a, b, key) in enumerate(GSEG):
        for gx in range(int(min(a[0], b[0]) // CS), int(max(a[0], b[0]) // CS) + 1):
            for gy in range(int(min(a[1], b[1]) // CS), int(max(a[1], b[1]) // CS) + 1):
                GGI[(gx, gy)].append(k)
    def dpt(pt, a, b):
        dx, dy = b[0] - a[0], b[1] - a[1]; L = dx * dx + dy * dy
        t = 0 if L == 0 else max(0, min(1, ((pt[0] - a[0]) * dx + (pt[1] - a[1]) * dy) / L))
        return math.hypot(pt[0] - (a[0] + t * dx), pt[1] - (a[1] + t * dy))

    out = {}; stats = Counter()
    for key, (p, src) in ALL.items():
        z, n = key.split("|", 1)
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
                    near.update(GGI.get((gx, gy), []))
            nb = None; nd = 1.2
            for k in near:
                if GSEG[k][2] == key: continue
                d = dpt(m, GSEG[k][0], GSEG[k][1])
                if d < nd: nd = d; nb = GSEG[k][2]
            if nb is not None:
                nz, nn = nb.split("|", 1)
                sides.append({"type": "جار_قطعة", "neighbour": nn, "neighbour_zone": nz, "is_main": False, "len_m": round(L, 1)})
                continue
            best = None; who = None
            for step in range(1, 31):
                q = (m[0] + nx * step, m[1] + ny * step)
                for gx in (int((q[0] - 1) // CS), int(q[0] // CS), int((q[0] + 1) // CS)):
                    for gy in (int((q[1] - 1) // CS), int(q[1] // CS), int((q[1] + 1) // CS)):
                        for k in GGI.get((gx, gy), []):
                            if GSEG[k][2] == key: continue
                            if dpt(q, GSEG[k][0], GSEG[k][1]) < 1.0: best = step; who = GSEG[k][2]; break
                        if best: break
                    if best: break
                if best: break
            # قاعدة المالك: أي فتحة مش شارع = ممر (حتى الفراغ الواسع) — الشارع بس اللي بيفصل صفوف قطع
            t = "ممر" if (best is None or best <= 10) else "شارع"
            fz, fn = (who.split("|", 1) if who else (None, None))
            sides.append({"type": t, "width_m": best, "len_m": round(L, 1), "facing": fn,
                          "facing_zone": fz, "is_main": bool(fz and fz != z), "dir": bearing(nx, ny)})
        fac = [x for x in sides if x["type"] != "جار_قطعة"]
        rec = {"zone": z, "plot": n, "geom_source": src, "sides": sides, "facade_count": len(fac)}
        # ---- تركيب الوصف ----
        desc = None; conf = False
        main_f = [x for x in fac if x["is_main"]]
        if len(fac) == 0:
            desc = None; conf = True
        elif len(fac) > 2:
            conf = True
            fac = sorted(fac, key=lambda x: (0 if x["is_main"] else 1, -(x["width_m"] or 0)))[:2]
        if fac and desc is None and not (len(fac) == 0):
            dirs = [x["dir"] for x in fac]
            kinds = [x["type"] for x in fac]
            if len(fac) == 1:
                x = fac[0]
                if x["is_main"]: desc = "تطل على الشارع الرئيسي " + x["dir"]
                elif x["type"] == "ممر": desc = "واجهة ممر " + x["dir"]
                elif x["type"] == "ممر": desc = "واجهة ممر " + x["dir"] + " (عرض " + str(x["width_m"] if x["width_m"] else "أكتر من ٣٠") + " م)"
                else: desc = "واجهة شارع " + x["dir"] + " (عرض " + str(x["width_m"]) + " م)"
            else:
                # إصلاح ١٥ ديسمبر: لو أفضل وجهين بنفس الاتجاه (شرقي شرقي) الوصف بيطلع مكرر —
                # بناخد أفضل وجه باتجاه مختلف، ولو مفيش نرجع لوصف وجه واحد.
                if dirs[0] == dirs[1]:
                    _alt = [x for x in fac if x["dir"] != dirs[0]]
                    if _alt:
                        fac = [fac[0], _alt[0]] if fac[0]["dir"] != _alt[0]["dir"] else [_alt[0]]
                    else:
                        fac = [fac[0]]
                    dirs = [x["dir"] for x in fac]
                    kinds = [x["type"] for x in fac]
                if len(fac) == 1:
                    x = fac[0]
                    if x["is_main"]: desc = "تطل على الشارع الرئيسي " + x["dir"]
                    elif x["type"] == "ممر": desc = "واجهة ممر " + x["dir"]
                    else: desc = "واجهة شارع " + x["dir"] + " (عرض " + str(x["width_m"]) + " م)"
                base = "دبل فيس " + dirs[0] + " " + dirs[1] if len(fac) > 1 else desc
                if len(fac) > 1:
                    if "ممر" in kinds: base += " — ناصية ممر " + dirs[kinds.index("ممر")]
                    elif any(f["is_main"] for f in fac): base += " — ناصية على الشارع الرئيسي"
                    desc = base
        rec["desc"] = desc
        rec["needs_confirm"] = bool(conf)
        rec["facade_types"] = [{"dir": x["dir"], "type": x["type"], "width_m": x.get("width_m"), "is_main": x["is_main"]} for x in fac]
        out[key] = rec
        stats[src] += 1
        stats["facade_" + str(min(len(sides) and sum(1 for x in sides if x["type"] != "جار_قطعة"), 4))] += 1
        stats["desc_none" if desc is None else "desc_ok"] += 1
        if conf: stats["needs_confirm"] += 1
    json.dump(out, open("scripts/lands-faces.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True)
    print(json.dumps(dict(stats), ensure_ascii=False)); print("plots", len(out))

if __name__ == "__main__":
    main()
