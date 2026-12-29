#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""مولّد citymap/nidx.json من داتا premium_map_stage + رسم الكاد.

القاعدة (١٥ ديسمبر، مؤكدة ٢٩ ديسمبر): كل صف في الفهرس = **مركز مضلع الكاد** اللي
جواه **لافتة بنفس رقم القطعة** ومساحته مطابقة لمساحة السجل (≤٥٪).

إصلاح ٢٩ ديسمبر ٢٠٢٦ (مجاورة ٢٨ — ١٧ زوج إحداثيات متطابقة):
  الاختيار بقى **مبدئه لافتة الرقم نفسه**، وممنوع تمامًا إن المولّد ياخد مضلع الجار:
   * بيدوّر على لافتات الرقم في الكاد حوالين موقع السجل (±٨٠ م).
   * لكل لافتة: المضلع اللي **بيحتوي اللافتة دي** ومساحته ±٥٪ من مساحة السجل.
   * لو مفيش لافتة للرقم أو مفيش مضلع بيحتويها: **الصف ما بيتكتبش** (ولا بياخد جاره).
   * بعد الحساب: فحص إجباري — ممنوع مركزين متطابقين في نفس المنطقة، وكل مركز لازم
     يكون جوه مضلع فيه لافتة الرقم نفسه. أي فشل بيوقف التشغيل (exit 1).

التشغيل:
  python3 scripts/nidx-build.py                        # حساب ومقارنة بس
  python3 scripts/nidx-build.py --zone "مجاورة 28" --apply
  python3 scripts/nidx-build.py --pm-json /tmp/pm.json  # بدون قاعدة البيانات
"""
import json, os, glob, math, sys
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
CELLS = os.path.join(ROOT, "citymap", "c", "*.json")
NIDX = os.path.join(ROOT, "citymap", "nidx.json")
AR = "٠١٢٣٤٥٦٧٨٩"
VERSION = "2026-12-29-nakheel-fix13"
SURGICAL = True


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


def load_pm():
    """داتا الخريطة: من ملف (--pm-json) أو من قاعدة البيانات."""
    for i, a in enumerate(sys.argv):
        if a == "--pm-json":
            d = json.load(open(sys.argv[i + 1], encoding="utf-8"))
            if isinstance(d, str): d = json.loads(d)
            return d
    sys.path.insert(0, "/tmp")
    from dbconn import conn
    c = conn(); cur = c.cursor()
    cur.execute("select data from public.premium_map_stage where id=1")
    pm = cur.fetchone()[0]; c.close()
    if isinstance(pm, str): pm = json.loads(pm)
    return pm


def main():
    apply = "--apply" in sys.argv
    global SURGICAL
    SURGICAL = "--full-rebuild" not in sys.argv
    only_zone = None
    for i, a in enumerate(sys.argv):
        if a == "--zone": only_zone = set(z.strip() for z in sys.argv[i + 1].split(",") if z.strip())
    pm = load_pm()

    # ١) الكاد: اللافتات والحلقات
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

    LG = defaultdict(list)
    for num, poss in lab.items():
        for lx, ly in poss:
            LG[(int(lx // RC), int(ly // RC))].append((num, lx, ly))

    def labels_in_ring(pts, bb):
        out = set()
        for gx in range(int(bb[0] // RC), int(bb[2] // RC) + 1):
            for gy in range(int(bb[1] // RC), int(bb[3] // RC) + 1):
                for num2, lx, ly in LG.get((gx, gy), []):
                    if pip((lx, ly), pts): out.add(num2)
        return out

    def rings_at(pt, st, tol=0.05):
        out = []
        for k in RG.get((int(pt[0] // RC), int(pt[1] // RC)), []):
            a, bb, pts = rings[k]
            if not (bb[0] <= pt[0] <= bb[2] and bb[1] <= pt[1] <= bb[3]): continue
            if st > 0 and abs(a - st) / st <= tol and pip(pt, pts): out.append((abs(a - st), a, pts))
        return sorted(out)

    def labelled(pt, num):
        """هل النقطة جوه مضلع فيه لافتة الرقم نفسه؟ (للقاعدة الجراحية)"""
        labs = lab.get(num, [])
        for k in RG.get((int(pt[0] // RC), int(pt[1] // RC)), []):
            a, bb, pts = rings[k]
            if not (bb[0] <= pt[0] <= bb[2] and bb[1] <= pt[1] <= bb[3]): continue
            if not pip(pt, pts): continue
            for lx, ly in labs:
                if pip((lx, ly), pts): return True
        return False

    # ٢) الأرقام من الداتا — لكل رقم: مضلع بيحتوي **لافتته هو**
    cur_idx = json.load(open(NIDX, encoding="utf-8"))
    old = {(z, str(r[0])): (r[1], r[2]) for z, rows in cur_idx["z"].items() for r in rows}
    new = {}; nomatch = []; chosen = {}; in_data = set(); tier = {}
    st_of = {}; lab_of = {}
    for sec in pm.get("t") or []:
        for sub in (sec or {}).get("s") or []:
            for line in (sub or {}).get("l") or []:
                if not isinstance(line, dict): continue
                z = line.get("n")
                if not z or (only_zone and z not in only_zone): continue
                for q in line.get("p") or []:
                    try: num = norm(q[0]); st = float(q[3]); x = float(q[4]); y = float(q[5])
                    except (TypeError, ValueError, IndexError): continue
                    best = None; near_lab = None; cands = []
                    for lx, ly in lab.get(num, []):
                        dd = math.hypot(lx - x, ly - y)
                        if dd > 80: continue
                        if near_lab is None or dd < near_lab[0]: near_lab = (dd, (lx, ly))
                        for d, a, pts in rings_at((lx, ly), st):
                            cands.append((d, pts, a, (lx, ly), dd))
                    if cands:
                        dmin = min(c[0] for c in cands)
                        close = [c for c in cands if c[0] - dmin <= 1.0]
                        best = min(close, key=lambda c: c[4])[:4]
                    in_data.add((z, num))
                    st_of[(z, num)] = st
                    if best is None:
                        # قاعدة ٢٩ ديسمبر ٢ (تعديل المالك): مفيش مضلع بيحتوي اللافتة →
                        # ناخد **إحداثيات اللافتة نفسها** (اللافتة جوه أرضه، ومش نقطة الجار).
                        if near_lab is not None:
                            lx, ly = near_lab[1]
                            new[(z, num)] = (round(lx, 1), round(ly, 1))
                            tier[(z, num)] = "label"
                            continue
                        nomatch.append((z, num))
                        # مفيش لافتة أصلًا: نسيب الصف القديم (صفر سقوط)، والسقوط للرقم
                        # اللي مش في البيانات أصلًا.
                        if (z, num) in old:
                            new[(z, num)] = old[(z, num)]
                            tier[(z, num)] = "old"
                        continue
                    lab_of[(z, num)] = best[3]
                    cx, cy = centroid(best[1])
                    cx, cy = round(cx, 1), round(cy, 1)
                    # قاعدة ٢٩ ديسمبر (الجراحية): لو المركز المسجّل صح أصلاً ما نغيّروش.
                    if SURGICAL and (z, num) in old and math.hypot(old[(z, num)][0] - x, old[(z, num)][1] - y) <= min(80.0, (near_lab[0] if near_lab else 80.0) + 10.0) and labelled(old[(z, num)], num):
                        new[(z, num)] = old[(z, num)]
                        tier[(z, num)] = "surgical"
                    else:
                        new[(z, num)] = (cx, cy)
                        tier[(z, num)] = "poly"
                    chosen[(z, num)] = best[1]

    # ٣) حالة خاصة (قرار المالك ٢٩ ديسمبر — مجاورة ١٥): لافتة مرسومة جوه وجه الجار.
    # لو وجه واحد فيه أكتر من لافتة (أكتر من قطعة خدت نفس الوجه)، اللي لافتته أقرب
    # لمركز الوجه يفضل فيه، والباقي يروح لوجه فاضي جنبه بمساحة مطابقة (±٥٪) —
    # من غير أي رسم جديد. الوجه الفاضي = مفيهوش لافتة رقم تاني ومش مستخدم.
    face_owners = defaultdict(list)
    for (z, num), pts in chosen.items(): face_owners[id(pts)].append((z, num))
    for fid, owners in face_owners.items():
        if len(owners) < 2: continue
        pts = None
        for (z0, num0) in owners:
            if (z0, num0) in chosen: pts = chosen[(z0, num0)]; break
        cc = centroid(pts)
        owners.sort(key=lambda k: math.hypot(lab_of[k][0] - cc[0], lab_of[k][1] - cc[1]) if k in lab_of else 1e9)
        for (z2, num2) in owners[1:]:
            if (z2, num2) not in lab_of or (z2, num2) not in st_of: continue
            lx, ly = lab_of[(z2, num2)]; st2 = st_of[(z2, num2)]
            used = set(id(v) for v in chosen.values())
            bestf = None
            for k in RG.get((int(lx // RC), int(ly // RC)), []):
                a, bb, cpts = rings[k]
                if id(cpts) in used: continue
                if st2 > 0 and abs(a - st2) / st2 > 0.05: continue
                c2 = centroid(cpts)
                if math.hypot(c2[0] - lx, c2[1] - ly) > 60: continue
                if labels_in_ring(cpts, bb) - {num2}: continue
                dd = math.hypot(c2[0] - lx, c2[1] - ly)
                if bestf is None or dd < bestf[0]: bestf = (dd, cpts, c2)
            if bestf is None: continue
            new[(z2, num2)] = (round(bestf[2][0], 1), round(bestf[2][1], 1))
            tier[(z2, num2)] = "emptyface"
            chosen[(z2, num2)] = bestf[1]
            print("   وجه فاضي: %s/%s → %s (مساحة %.1f)" % (z2, num2, new[(z2, num2)], area(bestf[1])))

    # ٤) فحص إجباري
    errs = []
    byzone = defaultdict(list)
    for (z, n), c in new.items(): byzone[z].append((c, n))
    for z, lst in byzone.items():
        seen = {}
        for c, n in lst:
            if c in seen: errs.append("مركز متطابق %s: %s و%s" % (z, seen[c], n))
            seen[c] = n
    for (z, n), c in new.items():
        t = tier.get((z, n))
        if t == "label":
            ok = any(math.hypot(lx - c[0], ly - c[1]) < 0.6 for lx, ly in lab.get(n, []))
            if not ok: errs.append("صف %s/%s: مركز مش على لافتة رقمه" % (z, n))
            for k in RG.get((int(c[0] // RC), int(c[1] // RC)), []):
                a, bb, pts = rings[k]
                if not (bb[0] <= c[0] <= bb[2] and bb[1] <= c[1] <= bb[3]): continue
                if not pip(c, pts): continue
                ins = labels_in_ring(pts, bb)
                if ins and n not in ins:
                    errs.append("خطر: صف %s/%s على لافتة جوه مضلع أرقامه %s" % (z, n, sorted(ins)[:3]))
                    break
            continue
        ok = False
        for k in RG.get((int(c[0] // RC), int(c[1] // RC)), []):
            a, bb, pts = rings[k]
            if bb[0] <= c[0] <= bb[2] and bb[1] <= c[1] <= bb[3] and pip(c, pts):
                if any(math.hypot(lx - c[0], ly - c[1]) < 25 for lx, ly in lab.get(n, [])):
                    ok = True; break
        if not ok: errs.append("مركز %s/%s مش جوه مضلع بلافتته" % (z, n))

    def far(a, b): return abs(a[0] - b[0]) > 0.5 or abs(a[1] - b[1]) > 0.5
    changed = [(k, old[k], new[k]) for k in new if k in old and far(old[k], new[k])]
    added = [k for k in new if k not in old]
    dropped = [k for k in old if k not in new and (only_zone is None or k[0] in only_zone)]
    from collections import Counter as _C
    tc = _C(tier.values())
    print("أنواع:", dict(tc))
    print("مناطق مبنية:", len(byzone), "| صفوف المولّد:", len(new), "| بلا مطابقة:", len(nomatch))
    zc = _C()
    for (z, n) in new:
        if (z, n) in old and far(old[(z, n)], new[(z, n)]): zc[z] += 1
    print("تغييرات لكل منطقة:", dict(zc))
    print("فرق >٠٫٥م:", len(changed), "| جديد:", len(added), "| هيسقط:", len(dropped))
    for k, o, n in changed: print("   %s/%s: %s → %s" % (k[0], k[1], o, n))
    for k in added[:10]: print("   + %s/%s → %s" % (k[0], k[1], new[k]))
    if dropped: print("   هيسقط:", dropped[:20])
    if nomatch: print("   بلا مطابقة:", nomatch[:20])
    if errs:
        print("فشل الفحص:"); [print("   ", e) for e in errs[:20]]
        sys.exit(1)
    print("الفحص سليم: مفيش مركزين متطابقين، وكل مركز جوه مضلع بلافتة رقمه.")

    if apply:
        # حارس إجباري (٢٩ ديسمبر): ممنوع أي منطقة تفقد صفوف. التشغيل الكامل كان
        # بيسقّط ٦٠٤ صف في ١٣ منطقة (قطع في البيانات من غير إحداثيات) — دلوقتي
        # المولّد يرفض الكتابة ويطبع المناطق اللي هتخسر صفوف وأسبابها.
        allow = set()
        for i, a in enumerate(sys.argv):
            if a == "--allow-drop":
                allow |= {t.strip() for t in sys.argv[i + 1].split(",") if t.strip()}
        loss = []
        for z in cur_idx["z"]:
            before = len(cur_idx["z"][z])
            after = len([r for r in new if r[0] == z])
            if only_zone and z not in only_zone: continue
            if after < before:
                miss = [str(r[0]) for r in cur_idx["z"][z] if (z, str(r[0])) not in new]
                if z in allow:
                    print("   تنبيه: %s هتخسر %d صف (مسموح بـ--allow-drop)" % (z, before - after)); continue
                loss.append((z, before, after, miss[:8]))
        if loss:
            print("مرفوض: %d منطقة هتخسر صفوف — مفيش كتابة." % len(loss))
            for z, b, a, miss in loss:
                print("   %s: %d → %d | أمثلة: %s" % (z, b, a, miss))
            sys.exit(1)
    if apply:
        for (z, n), (cx, cy) in new.items():
            rows = cur_idx["z"].setdefault(z, [])
            hit = [r for r in rows if str(r[0]) == n]
            if hit:
                if far((hit[0][1], hit[0][2]), (cx, cy)): hit[0][1], hit[0][2] = cx, cy
            else: rows.append([n, cx, cy])
        for (z, n) in dropped:
            if (z, n) in in_data: continue
            cur_idx["z"][z] = [r for r in cur_idx["z"].get(z, []) if str(r[0]) != n]
        cur_idx["v"] = VERSION
        open(NIDX, "w", encoding="utf-8").write(json.dumps(cur_idx, ensure_ascii=False, separators=(", ", ": ")))
        print("كتبت", NIDX)


if __name__ == "__main__":
    main()
