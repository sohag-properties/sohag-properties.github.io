#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يفحص صفوف محددة في stage-mock1/citymap/nidx.json مقابل مضلع الكاد المطابق لمساحة السجل.

الاستخدام: python3 scripts/nidx-check-rows.py list.csv [--apply]
list.csv: zone,plot[,area]  (area اختياري — لو مش موجود تُقرأ من premium_map_stage)
بيطلع: القيمة في الفهرس / القيمة المحسوبة (مركز المضلع) / الفرق / عدّل ولا لأ.
--apply: يعدّل الصفوف اللي فرقها >٢م بس، ويزود نص النسخة.
"""
import json, os, glob, math, sys, csv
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
    for i in range(len(p) - 1): s += p[i][0] * p[i + 1][1] - p[i + 1][0] * p[i][1]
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
    lst = sys.argv[1]
    apply = "--apply" in sys.argv
    MAXD = 30.0
    for i, a in enumerate(sys.argv):
        if a == "--max": MAXD = float(sys.argv[i + 1])
    rows = list(csv.DictReader(open(lst, encoding="utf-8-sig")))
    sys.path.insert(0, "/tmp")
    from dbconn import conn
    c = conn(); cur = c.cursor()
    cur.execute("select data from public.premium_map_stage where id=1")
    pm = cur.fetchone()[0]; c.close()
    if isinstance(pm, str): pm = json.loads(pm)
    db = {}
    for sec in pm.get("t") or []:
        if not isinstance(sec, dict): continue
        for sub in sec.get("s") or []:
            if not isinstance(sub, dict): continue
            for line in sub.get("l") or []:
                if not isinstance(line, dict): continue
                for q in line.get("p") or []:
                    try: db[(line.get("n"), norm(q[0]))] = (float(q[3]), float(q[4]), float(q[5]))
                    except (TypeError, ValueError, IndexError): pass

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

    idx = json.load(open(NIDX, encoding="utf-8"))
    out = []; patched = 0
    for r in rows:
        z = r["zone"].strip(); n = norm(r["plot"])
        rec = db.get((z, n))
        if not rec:
            out.append([z, n, "", "", "", "", "مش في الداتا"]); continue
        st, x, y = rec
        if r.get("area"):
            try: st = float(r["area"])
            except ValueError: pass
        best = None
        for lx, ly in lab.get(n, []):
            if math.hypot(lx - x, ly - y) > 80: continue
            for k in RG.get((int(lx // RC), int(ly // RC)), []):
                a, bb, pts = rings[k]
                if not (bb[0] <= lx <= bb[2] and bb[1] <= ly <= bb[3]): continue
                if st > 0 and abs(a - st) / st <= 0.05 and pip((lx, ly), pts):
                    d = abs(a - st)
                    if best is None or d < best[0]: best = (d, pts, a)
        cur_row = [q for q in idx["z"].get(z, []) if str(q[0]) == n]
        curv = (cur_row[0][1], cur_row[0][2]) if cur_row else None
        if best is None:
            out.append([z, n, curv, "", "", "", "مفيش مضلع مطابق"]); continue
        cx, cy = centroid(best[1])
        d = math.hypot(cx - curv[0], cy - curv[1]) if curv else None
        act = "—"
        if d is None: act = "مفيش صف"
        elif d > 2.0 and d <= MAXD:
            act = "يتعدّل"
            if apply and cur_row:
                cur_row[0][1], cur_row[0][2] = round(cx, 1), round(cy, 1); patched += 1
        elif d > MAXD: act = "مراجعة (فرق كبير)"
        else: act = "سليم"
        out.append([z, n, curv, (round(cx, 1), round(cy, 1)), round(best[2], 1), (round(d, 2) if d is not None else ""), act])

    with open("/downloads/nidx-check-result.csv", "w", encoding="utf-8-sig", newline="") as fh:
        w = csv.writer(fh); w.writerow(["zone", "plot", "file_value", "computed", "poly_area", "diff_m", "action"])
        w.writerows(out)
    for o in out: print(o)
    print("إجمالي:", len(out), "| اتعدّل:", patched, "| النتيجة في /downloads/nidx-check-result.csv")
    if apply and patched:
        idx["v"] = "2026-12-15-soc2-fix8"
        open(NIDX, "w", encoding="utf-8").write(json.dumps(idx, ensure_ascii=False, separators=(", ", ": ")))
        print("كتبت", NIDX)


if __name__ == "__main__":
    main()
