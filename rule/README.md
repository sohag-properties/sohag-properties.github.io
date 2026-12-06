# main-street rule (drawing-derived)

Pipeline:
1. `clf.load_all()` - street centerlines + مجاورة boundary segments from dxf_subset.json, in app coords (dxf - 673357, -401175).
2. `blocks2.blocks()` - block partition: plots are connected when the gap is <= 25 m and the connecting segment crosses no street line.
3. `final_clf.side()` - per side ray cast: what is in front (street / plot / open), corridor width (plot edge to far plot edge), boundary check.
4. `v3.first_kind()` - adds green/open layer and buildings from dxf_green.json.
5. `v4.analyse()` - corner type: green strip with buildings beyond <= 20 m = ممر, wider/none = صريحة.
6. `render5.classify()` - wording: ناصية/واجهة + directions, على الرئيسي when the side is on a boundary or an upper-mode street, ظهرها الرئيسي when the main is the back, غير مجروحة for a non-main street.
7. Per-area width thresholds from the bimodal corridor distribution (v2_stats.json).

Known gaps: no door/address data in the DXF, so direction order cannot be derived; street layer incomplete in مجاورة 3 and 10.
