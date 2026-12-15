#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يصلح وصف «دبل فيس» المكرر الاتجاه في scripts/lands-faces.json (ملف تحليل، مش بيتعرض).

القاعدة: أفضل وجهين بنفس الاتجاه = وصف غلط. بناخد أفضل وجهة باتجاه مختلف لو موجودة،
ولو مفيش بنكتب وصف وجه واحد بأعرض واجهة ونعلّمها «محتاج تأكيد».
مفيش كتابة على desc-geom.json ولا على أي شاشة.
"""
import json, sys, collections

FEM = {"قبلي": "قبلية", "بحري": "بحرية", "شرقي": "شرقية", "غربي": "غربية"}
AR = str.maketrans("0123456789.", "٠١٢٣٤٥٦٧٨٩.")


def ar(v):
    return None if v is None else ("%g" % float(v)).translate(AR)


def on_side(x):
    if x.get("is_main"):
        base = "على الشارع الرئيسي"
    elif x.get("type") == "ممر":
        base = "على ممر"
    else:
        base = "على شارع"
    w = ar(x.get("width_m"))
    return base + (" " + w + "م" if w else "")


def main(path, apply=False):
    f = json.load(open(path, encoding="utf-8"))
    two_dir = 0
    single = 0
    ex = []
    for k, r in f.items():
        fac = [x for x in (r.get("facade_types") or []) if x.get("dir") in FEM]
        if len(fac) != 2 or fac[0]["dir"] != fac[1]["dir"]:
            continue
        d = fac[0]["dir"]
        alts = [s for s in (r.get("sides") or [])
                if s.get("type") != "جار_قطعة" and s.get("dir") in FEM and s["dir"] != d]
        alts.sort(key=lambda x: (0 if x.get("is_main") else 1, -(x.get("width_m") or 0)))
        if alts:
            a, b = fac[0], alts[0]
            new = "دبل فيس %s %s — %s %s، %s %s" % (
                a["dir"], b["dir"], FEM[a["dir"]], on_side(a), FEM[b["dir"]], on_side(b))
            fac2 = [a, b]
            two_dir += 1
            conf = bool(r.get("needs_confirm"))
        else:
            x = fac[0]
            new = "واجهة %s %s" % (FEM[x["dir"]], on_side(x))
            fac2 = [x]
            single += 1
            conf = True
        if apply:
            r["desc"] = new
            r["facade_types"] = [{"dir": y["dir"], "type": y.get("type"), "width_m": y.get("width_m"),
                                  "is_main": y.get("is_main")} for y in fac2]
            r["facade_count"] = len(fac2)
            r["needs_confirm"] = conf
            r["dir_fix"] = "2026-12-15"
        if len(ex) < 6:
            ex.append((k, new, "تأكيد" if conf else "ok"))
    print("اتجاهين مختلفين:", two_dir, "| وجه واحد + تأكيد:", single)
    for e in ex:
        print("  ", e[0], "|", e[1], "|", e[2])
    if apply:
        json.dump(f, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True)
        print("كتبت:", path)


if __name__ == "__main__":
    main(sys.argv[1], apply=(len(sys.argv) > 2 and sys.argv[2] == "--apply"))
