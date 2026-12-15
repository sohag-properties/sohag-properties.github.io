#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""مقارنة الوصف المحسوب (desc-geom-build.py) بالوصف المخدوم — حساب فقط، مفيش كتابة.

بيطلع: لكل منطقة، عدد القطع، اختلاف الاتجاه، اختلاف العرض >١م، وصف ناقص، بلا هندسة.
"""
import json, os, re, sys, io, contextlib, importlib.util, csv
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
AR2 = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")
DIRS = {"قبلي": "ق", "قبلية": "ق", "بحري": "ب", "بحرية": "ب",
        "شرقي": "ش", "شرقية": "ش", "غربي": "غ", "غربية": "غ"}


def parse(txt):
    """يرجّع (مجموعة الاتجاهات، عرض أول رقم بالمتر أو None)."""
    t = (txt or "").translate(AR2)
    ds = set()
    for w, c in DIRS.items():
        if w in t: ds.add(c)
    nums = re.findall(r"(\d+(?:\.\d+)?)\s*م", t)
    return ds, (float(nums[0]) if nums else None)


def main():
    spec = importlib.util.spec_from_file_location("dgb", os.path.join(HERE, "desc-geom-build.py"))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    sys.argv = ["x"]
    with contextlib.redirect_stdout(io.StringIO()):
        m.main()
    gen = json.load(open(os.path.join(HERE, "..", "stage-mock1", "desc-geom-new.json"), encoding="utf-8"))
    os.remove(os.path.join(HERE, "..", "stage-mock1", "desc-geom-new.json"))
    cur = json.load(open(os.path.join(HERE, "..", "stage-mock1", "desc-geom.json"), encoding="utf-8"))

    rows = []
    tot = Counter()
    for z in sorted(set(list(gen) + list(cur))):
        g = gen.get(z, {}); c = cur.get(z, {})
        both = [n for n in g if n in c]
        ddir = dw = 0
        for n in both:
            d1, w1 = parse(g[n]); d2, w2 = parse(c[n])
            if d1 != d2: ddir += 1
            if w1 is not None and w2 is not None and abs(w1 - w2) > 1.0: dw += 1
        miss = len([n for n in g if n not in c])
        nogeo = len([n for n in c if n not in g])
        rows.append((z, len(c), len(g), len(both), ddir, dw, miss, nogeo))
        tot["ddir"] += ddir; tot["dw"] += dw; tot["miss"] += miss; tot["nogeo"] += nogeo

    print("منطقة,في الملف,محسوب,مقارن,اختلاف اتجاه,اختلاف عرض>1م,وصف ناقص,بلا هندسة")
    out = [["zone", "in_file", "computed", "compared", "dir_diff", "width_diff", "missing_desc", "no_geometry"]]
    for r in rows:
        print(",".join(str(x) for x in r))
        out.append(list(r))
    print("الإجمالي: اختلاف اتجاه = %d | اختلاف عرض>١م = %d | وصف ناقص = %d | بلا هندسة = %d" %
          (tot["ddir"], tot["dw"], tot["miss"], tot["nogeo"]))
    with open("/tmp/desc-compare.csv", "w", encoding="utf-8-sig", newline="") as fh:
        csv.writer(fh).writerows(out)
    # جدول «بلا هندسة» مرتب
    ng = sorted([(r[0], r[7]) for r in rows if r[7]], key=lambda t: -t[1])
    print("--- بلا هندسة (منطقة,عدد):")
    for z, k in ng: print("   %s,%d" % (z, k))
    with open("/tmp/no-geometry.csv", "w", encoding="utf-8-sig", newline="") as fh:
        w = csv.writer(fh); w.writerow(["zone", "no_geometry"])
        for z, k in ng: w.writerow([z, k])
    print("ملفات: /tmp/desc-compare.csv , /tmp/no-geometry.csv")


if __name__ == "__main__":
    main()
