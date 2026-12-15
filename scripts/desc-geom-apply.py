#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يطبّق قرار المالك ١٥ ديسمبر على الستيدج فقط:

(١) يضيف الأوصاف الناقصة (٤٨١) والمناطق الناقصة (٩) من المولّد، ويسجّلها في desc-needs-confirm.csv.
(٢) يصلّح ٢٦ حالة «قلب ١٨٠° نظيف» بتغيير كلمات الاتجاه بس (نفس العرض ونفس الشكل).
(٣) ما يلمسش أي مدخل تاني (٢٬٢٠٩ اختلاف هيكلي مسجّل بند للمالك).

بيكتب على stage-mock1/desc-geom.json بس. الجذر (اللايف) ما يتلمسش.
"""
import json, os, re, sys, io, contextlib, importlib.util, csv

HERE = os.path.dirname(os.path.abspath(__file__))
STAGE = os.path.join(HERE, "..", "stage-mock1", "desc-geom.json")
AR2 = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")
DIRS = {"قبلي": "ق", "قبلية": "ق", "بحري": "ب", "بحرية": "ب",
        "شرقي": "ش", "شرقية": "ش", "غربي": "غ", "غربية": "غ"}
FLIP = {"ق": "ب", "ب": "ق", "ش": "غ", "غ": "ش"}
WORD_FLIP = {"قبلي": "بحري", "بحري": "قبلي", "قبلية": "بحرية", "بحرية": "قبلية",
             "شرقي": "غربي", "غربي": "شرقي", "شرقية": "غربية", "غربية": "شرقية"}


def dirs(t):
    t = (t or "").translate(AR2)
    return frozenset(c for w, c in DIRS.items() if w in t)


def flip_text(t):
    return re.sub(r"(قبلية|بحرية|شرقية|غربية|قبلي|بحري|شرقي|غربي)",
                  lambda m: WORD_FLIP[m.group(1)], t)


def main():
    apply = "--apply" in sys.argv
    do_flip = "--flip" in sys.argv
    spec = importlib.util.spec_from_file_location("dgb", os.path.join(HERE, "desc-geom-build.py"))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    sys.argv = ["x", "--write"]
    with contextlib.redirect_stdout(io.StringIO()):
        m.main()
    gen = json.load(open(os.path.join(HERE, "..", "stage-mock1", "desc-geom-new.json"), encoding="utf-8"))
    os.remove(os.path.join(HERE, "..", "stage-mock1", "desc-geom-new.json"))
    cur = json.load(open(STAGE, encoding="utf-8"))
    new = json.loads(json.dumps(cur))

    added, flipped, skipped = [], [], 0
    for z, plots in gen.items():
        for n, g in plots.items():
            old = (cur.get(z) or {}).get(n)
            if old is None:
                new.setdefault(z, {})[n] = g
                added.append((z, n, g))
                continue
            d1, d2 = dirs(old), dirs(g)
            if d1 == d2:
                continue
            if do_flip and d1 == frozenset(FLIP.get(x, x) for x in d2):
                nw = flip_text(old)
                assert dirs(nw) == d2, (z, n)
                new[z][n] = nw
                flipped.append((z, n, old, nw))
            else:
                skipped += 1

    print("إضافة:", len(added), "| مناطق جديدة:", len({z for z, _, _ in added if z not in cur}),
          "| قلب نظيف اتصلح:", len(flipped), "| اتساب زي ما هو (هيكلي):", skipped)
    print("--- عينات الإضافة (٦):")
    for z, n, d in added[:6]:
        print("   %s / %s → %s" % (z, n, d))
    print("--- عينات القلب (٦):")
    for z, n, o, w in flipped[:6]:
        print("   %s / %s\n      قبل: %s\n      بعد: %s" % (z, n, o, w))

    if apply:
        with open(STAGE, "w", encoding="utf-8") as fh:
            json.dump(new, fh, ensure_ascii=False)
        with open("/downloads/desc-needs-confirm.csv", "w", encoding="utf-8-sig", newline="") as fh:
            w = csv.writer(fh); w.writerow(["zone", "plot", "desc"])
            for z, n, d in added: w.writerow([z, n, d])
        with open("/downloads/desc-dir-flips.csv", "w", encoding="utf-8-sig", newline="") as fh:
            w = csv.writer(fh); w.writerow(["zone", "plot", "before", "after"])
            for z, n, o, nw in flipped: w.writerow([z, n, o, nw])
        print("كتبت", STAGE, "| إجمالي المدخلات:", sum(len(v) for v in new.values()))


if __name__ == "__main__":
    main()
