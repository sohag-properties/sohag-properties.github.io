# Honest fallback (no street layer needed) + DXF readiness — 2026-12-06 15:17

## A. What the fallback does
Keeps every description built only from what the geometry proves:
- façade direction(s) and width per side
- corner type: ناصية صريحة / ثلاث نواصي / دابل فيس / واجهتان / واجهة / ناصية ممر / ناصية باركينج
- neighbour vs street vs open space per side
Removes ONLY the unproven claim «تطل على الشارع الرئيسي <اتجاه>» (the M flag).
Nothing else in the string changes; corner type does not depend on M in premium.js.

## B. Delta counts (measured, nothing written)
REWRITE set (مجاورات مضافة من الكاد — الواجهات تقريبية):
  coded plots 13,448 | side tokens 20,411 | M sides today 5,298 | plots carrying >=1 main claim 5,231 (39%) | with 2+ main sides 66
KEEP set (annotated, untouched):
  coded plots 9,176 | tokens 12,751 | M sides 3,260 | plots with main claim 3,130
Whole city today: 22,624 coded plots, 33,162 tokens, 8,558 M sides, 8,361 plots (37%) carry a main claim.

So the fallback changes 5,231 plots, all inside the rewrite set, and leaves the 10,354 annotated plots alone.

## C. DXF readiness
s/dxfread.py (ezdxf 1.4.5, installed) reads: layers, LINE, LWPOLYLINE, POLYLINE, TEXT, MTEXT.
Verified end-to-end on a synthetic DXF generated here (2 street lines, 3 closed plot polylines, 1 TEXT, 1 MTEXT; all parsed with correct layer, closed flag, text and insertion point).
DWG is NOT readable: no ODA File Converter / dwg2dxf in the sandbox and DWG is a closed binary format. Must ask for DXF.
Coordinate frame: the app's xf affine + kx/ky fit maps lat/lon <-> CAD metres; the DXF's own units/insertion point still need one calibration pass against 2-3 known plots (e.g. الحي الثالث 118, مجاورة 3 plot 28, شريط المطار 40).

## D. Rule agreement varies by area (gap-35 / perimeter-10)
عائلي أول 86.2 / 85.9 | عائلي ثاني 81.8 / 84.3 | ابني بيتك مرحلة ثانية 67.8 / 76.9 | إسكان عمارات 72.3 / 67.8 | الاقتصادي المتميز 75.5 / 83.2 | فيلات الحي الأول 69.9 / 75.5
=> no single geometric rule holds across areas; the annotation is area-specific.

## E. Fallback strings generated (not applied)
fallback_rewrite.json: 5,231 entries {area, num, old, new}, 5,298 M flags removed. 419 KB.
Rendered with a Python replication of premium.js premSpecHtml (v250):
  مجاورة 16 plot 1: ناصية صريحة بحرية شرقية تطل على الشارع الرئيسي البحري والشرقي
                 -> ناصية صريحة بحرية شرقية
  مجاورة 17 plot 1: ناصية صريحة بحرية غربية تطل على الشارع الرئيسي البحري والغربي تطل على الخدمات
                 -> ناصية صريحة بحرية غربية تطل على الخدمات
  مجاورة 20 plot 1: واجهتان بحرية شرقية تطل على الشارع الرئيسي الشرقي -> واجهتان بحرية شرقية

## F. CONSERVATIVE OPTION (third path) — confident cases only, nothing else touched
Rule: side whose far side is a labelled plot of a DIFFERENT مجاورة/بلوك -> رئيسي;
side whose far side is a labelled plot of the SAME area -> internal (no main claim);
every other side (open space, unlabelled polygon) left exactly as today.
REWRITE set: 13,447 plots / 20,206 tokens -> 220 plots touched, 81 main claims ADDED, 139 REMOVED,
  11,952 labelled sides already correct (unchanged), 8,034 sides left alone.
KEEP set:     8,957 plots / 12,367 tokens -> 214 plots touched, 105 added, 111 removed.
Files: conservative_result.json, conservative_rewrite.json, conservative_keep.json
