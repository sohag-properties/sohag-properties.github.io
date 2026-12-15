#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يكتب وصف هندسي لقطع محددة في stage-mock1/desc-geom.json من مخرَج مولّد الواجهات.

المصدر: scripts/lands-faces.json (مولّد lands-faces-build.py) — الوصف هنا بيتصاغ
بنفس أسلوب باقي ملف desc-geom.json (وصف مؤنّث + أرقام عربية-هندية)، ومفيش نص مكتوب بإيد.

التشغيل:  python3 scripts/desc-geom-fill.py "مجاورة 3|121" "مجاورة 10|17"
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
FACES = os.path.join(HERE, "lands-faces.json")
DESC = os.path.join(HERE, "..", "stage-mock1", "desc-geom.json")

FEM = {"قبلي": "قبلية", "بحري": "بحرية", "شرقي": "شرقية", "غربي": "غربية"}
AR = str.maketrans("0123456789.", "٠١٢٣٤٥٦٧٨٩.")


def ar(v):
    if v is None:
        return None
    s = ("%g" % float(v)).translate(AR)
    return s


def on_side(x):
    """الجزء اللي بعد «على» لجهة واحدة."""
    if x.get("is_main"):
        base = "على الشارع الرئيسي"
    elif x.get("type") == "ممر":
        base = "على ممر"
    else:
        base = "على شارع"
    w = ar(x.get("width_m"))
    return base + (" " + w + "م" if w else "")


def build(rec):
    fac = [x for x in (rec.get("facade_types") or []) if x.get("dir") in FEM]
    if not fac:
        return None, True
    fac = sorted(fac, key=lambda x: (0 if x.get("is_main") else 1, -(x.get("width_m") or 0)))
    two = fac[:2]
    # قاعدة: مفيش «دبل فيس» بجهتين بنفس الاتجاه — بناخد أفضل جهة باتجاه مختلف
    if len(two) == 2 and two[0]["dir"] == two[1]["dir"]:
        alt = [x for x in fac if x["dir"] != two[0]["dir"]]
        two = [two[0], alt[0]] if alt else [two[0]]
    if len(two) == 1:
        x = two[0]
        return "واجهة %s %s" % (FEM[x["dir"]], on_side(x)), bool(rec.get("needs_confirm"))
    a, b = two
    return "دبل فيس %s %s — %s %s، %s %s" % (
        a["dir"], b["dir"], FEM[a["dir"]], on_side(a), FEM[b["dir"]], on_side(b)
    ), bool(rec.get("needs_confirm"))


def main(keys):
    faces = json.load(open(FACES, encoding="utf-8"))
    geom = json.load(open(DESC, encoding="utf-8"))
    out = []
    for k in keys:
        z, n = k.split("|", 1)
        rec = faces.get(k)
        if not rec:
            out.append((k, None, "مش موجود في lands-faces.json"))
            continue
        d, conf = build(rec)
        if not d:
            out.append((k, None, "مفيش واجهات محسوبة"))
            continue
        geom.setdefault(z, {})[n] = d
        out.append((k, d, "يحتاج تأكيد" if conf else "ok"))
    with open(DESC, "w", encoding="utf-8") as fh:
        json.dump(geom, fh, ensure_ascii=False)
    for k, d, st in out:
        print(k, "|", d, "|", st)


if __name__ == "__main__":
    main(sys.argv[1:])
