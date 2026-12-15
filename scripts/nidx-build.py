#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""مولّد stage-mock1/citymap/nidx.json من داتا premium_map_stage + رسم الكاد.

القاعدة (اتأكدت منها بالقياس ١٥ ديسمبر): كل صف في الفهرس = **مركز مضلع الكاد** اللي
جواه لافتة بنفس رقم القطعة ومساحته مطابقة لمساحة السجل (≤٥٪). فالرقم المكرر في الخلية
بيتحسم بالمساحة، مش بالمسافة.

بدون --apply: حساب ومقارنة بس (بيقول كام صف هيتغير). مع --apply: بيكتب الملف.
"""
import json, os, glob, math, sys
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
CELLS = os.path.join(HERE, "..", "stage-mock1", "citymap", "c", "*.json")
NIDX = os.path.join(HERE, "..", "stage-mock1", "citymap", "nidx.json")
AR = "٠١٢٣٤٥٦٧٨٩"


def norm(s):
    s = str(s).strip()
    for i, c in enumerate(AR): s = s.replace(c, str(i))
    return s.replace(" ", "").replace("-", "")


def area(p):
    s = 0.0
    for i in range(len(p) - 1):
        s += p[i][0] * p[i + 1][1] - p[i + 1][0] * p[i][1]
    return abs(s) / 2.0


def centroid(p):
    A = 0.0; cx = 0.0; cy = 0.0
    for i in range(len(p) - 1):
        cr = p[i][0] * p[i + 1][1] - p[i + 1][0] * p[i][1]
        A += cr; cx += (p[i][0] + p[i + 1][0]) * cr; cy += (p[i][1] + p[i + 1][1]) * cr
    A /= 2.0
    return (cx / (6 * A), cy / (6 * A))


def pip(pt, p):
    x, y = pt; c = False
    for i in range(len(p) - 1):
        x1, y1 = p[i]; x2, y2 = p[i + 1]
        if ((y1 > y) != (y2 > y)) and (x < (x2 - x1) * (y - y1) / (y2 - y1) + x1): c = not c
    return c


def main():
    apply = "--apply" in sys.argv
    sys.path.insert(0, "/tmp")
    from dbconn import conn
    c = conn(); cur = c.cursor()
    cur.execute("select data from public.premium_map_stage where id=1")
    pm = cur.fetchone()[0]; c.close()
    if isinstance(pm, str): pm = json.loads(pm)

    lab = defaultdict(list); rings = []
    for fp in sorted(glob.glob(CELLS)):
        d = json.load(open(fp, encoding="utf-8"))
        for t in d.get("t") or []:
            try: lab[norm(t[0])].append((t[1] / 10.0, t[2] / 10.0))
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

    cur_idx = json.load(open(NIDX, encoding="utf-8"))
    old = {(z, str(r[0])): (r[1], r[2]) for z, rows in cur_idx["z"].items() for r in rows}
    new = {}; nomatch = []
    for sec in pm.get("t") or []:
        if not isinstance(sec, dict): continue
        for sub in sec.get("s") or []:
            if not isinstance(sub, dict): continue
            for line in sub.get("l") or []:
                if not isinstance(line, dict): continue
                z = line.get("n")
                for q in line.get("p") or []:
                    try: num = norm(q[0]); st = float(q[3]); x = float(q[4]); y = float(q[5])
                    except (TypeError, ValueError, IndexError): continue
                    best = None
                    for lx, ly in lab.get(num, []):
                        if math.hypot(lx - x, ly - y) > 80: continue
                        for k in RG.get((int(lx // RC), int(ly // RC)), []):
                            a, bb, pts = rings[k]
                            if not (bb[0] <= lx <= bb[2] and bb[1] <= ly <= bb[3]): continue
                            if st > 0 and abs(a - st) / st <= 0.05 and pip((lx, ly), pts):
                                d = abs(a - st)
                                if best is None or d < best[0]: best = (d, pts)
                    if best is None:
                        nomatch.append((z, num))
                        continue
                    cx, cy = centroid(best[1])
                    new[(z, num)] = (round(cx, 1), round(cy, 1))

    def far(a, b): return abs(a[0] - b[0]) > 0.5 or abs(a[1] - b[1]) > 0.5
    changed = [(k, old[k], new[k]) for k in new if k in old and far(old[k], new[k])]
    tiny = sum(1 for k in new if k in old and old[k] != new[k] and not far(old[k], new[k]))
    added = [k for k in new if k not in old]
    dropped = [k for k in old if k not in new]
    print("صفوف المولّد:", len(new), "| في الملف:", len(old))
    print("فرق حقيقي >٠٫٥م:", len(changed), "| فروق تقريب <٠٫٥م (مش هتتكتب):", tiny, "| جديد:", len(added), "| هيسقط (مالوش مضلع مطابق):", len(dropped), "| بلا مطابقة:", len(nomatch))
    for k, o, n in changed[:8]:
        print("   %s/%s: %s → %s" % (k[0], k[1], o, n))
    for k in added[:5]: print("   + %s/%s → %s" % (k[0], k[1], new[k]))
    for z, n in [("منازل اجتماعي أول", "84"), ("منازل اجتماعي أول", "100"), ("منازل اجتماعي ٣", "17")]:
        print("   تحقق %s/%s: الملف %s | المولّد %s" % (z, n, old.get((z, n)), new.get((z, n))))

    if apply:
        for (z, n), (cx, cy) in new.items():
            rows = cur_idx["z"].setdefault(z, [])
            hit = [r for r in rows if str(r[0]) == n]
            if hit:
                if far((hit[0][1], hit[0][2]), (cx, cy)): hit[0][1], hit[0][2] = cx, cy
            else: rows.append([n, cx, cy])
        cur_idx["v"] = "2026-12-15-soc2-fix7"
        s = json.dumps(cur_idx, ensure_ascii=False, separators=(", ", ": "))
        open(NIDX, "w", encoding="utf-8").write(s)
        print("كتبت", NIDX)


if __name__ == "__main__":
    main()
