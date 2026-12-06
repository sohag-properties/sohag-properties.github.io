# State — premium map main-street rule (task agent, run 1, 2026-12-06 15:10 EET)

## Environment (STEP 0) — RESOLVED
- Vault items restored via `tools vault write-file` (they appear in both boxes):
  - /home/sandbox/.vault/supabase-database-sohag-properties-project-postgres-db-passw-454951/password
  - /home/sandbox/.vault/github-pat-instinct-agent-repo-push-repo-push-token-not-the-5cc317/password
  - /home/sandbox/.vault/supabase-management-token-instinct-agent-management-api-toke-b7d8a5/password
- DB: psql in workspace box, host aws-1-eu-west-1.pooler.supabase.com:6543 user postgres.ddjdejmzuucdbsprigbz db postgres. premium_map id=1 = 2,516,192 bytes jsonb.
- Repo: /home/sandbox/work/repo (depth-1 clone of sohag-properties.github.io).

## Data facts
- premium_map row1 keys: t (6 sections), fp (17 footprint sets), xf (affine), zo (816 zone boundaries), cmp, hid, boundary.
- Plot record in t[].s[].l[].p[]: [num, lat, lon, area_m2, x_cad, y_cad, "spec"]  (x,y = CAD metres, +y = بحري, +x = شرقي)
- spec token: dir(ب/ق/ش/غ) + width_m + flags; M = main street, s = street, v = open space, g = green, h = garden, k = parking, p = ممر, x = services. Renderer = premium.js line 9 (premSpecHtml).
- CAD geometry: repo/citymap/c/*.json {f: delta-encoded fills /10 = metres, t: plot-number texts}. 42,130 unique fills after dedup.
- Binding: 23,412 / 23,859 plots bind to exactly one fill by point-in-polygon; polygon area matches plot area for 100% (0 mismatches >25%). 242 unbound (no polygon), 204 ambiguous (resolved by area).
- Ground truth set: "المنازل العائلية - عائلي أول" = 660 plots, 651 with spec, 801 side tokens, 187 M sides. M is NOT width-based (M and non-M both median 10 m, range 6-25).

## Calibration so far (عائلي أول, 799 tokens with a bound side)
- different labelled zone across a street => M : 29/29 correct.
- gap threshold (main if gap >= T m): best 86.2% at T=35 (min-gap), 85.5% (median, filtered).
- Remaining error is concentrated on sides facing empty space: the fills export has NO street polygons, so the drawing's street layer (which the M flags were annotated from) is not directly available.
- 18,593 unlabelled fills exist (odd leftover parcels, crescents, strips) - not streets.

## NOT DONE (nothing written, nothing published)
- Need better street detection (corridor/void discrimination) or the DWG street layer.
- Then: city-wide rewrite of M flags, backup premium_map_bak_..., publish, verify live, count changed plots / M sides before-after.
- اجتماعي أول 275: polygons exist in fp["منازل اجتماعي أول"] (275 keys) AND in CAD fills; no spec codes; derive and REPORT ONLY.

## Files
- /home/sandbox/work/pmap.json (live payload), plots2.json (plots + poly binding), fills.json (decoded polygons)
- /home/sandbox/work/s/geo.py, s/eng2.py (geometry engine: edges_of, sides_by_dir, Index.ray)
- /home/sandbox/work/fam_M.png (ground-truth M sides visual), unlab.png, cases.png

## Run 1 late additions (2026-12-06 15:13)
- Coverage: 22,624 / 23,859 plots have a spec string (94.8%). 13,454 of them are in subsection «مجاورات مضافة من الكاد — (الواجهات تقريبية والوصف فاضي)» = app's own label says façades approximate.
- Drawing hunt: repo full history (719 commits, main only, unshallowed) has no dxf/dwg/zip; Supabase storage 4 buckets / 27 objects, none; citymap texts are plot numbers only (1,309 distinct, no spec strings).
- Coordinate frames: zo P points are [lon,lat]; fp polygons are [lat,lon]. cad_of(lon,lat) uses xf + kx=1.0029065e-05, ky=8.9831471e-06.
- منازل اجتماعي أول draft (frame fixed): 275/275 plots have fp polygons; 1,100 sides = 533 neighbour / 493 street / 74 open; only 10 sides within 10 m of the zo perimeter. The zo polygon for this area (229,467 m²) is much larger than the plot cluster (bbox 7612-8121 x 12249-12555) and does not hug the plots, so the perimeter anchor is unreliable for this area.
- Scripts: s/geo.py, s/eng2.py (edges_of, Index.ray), s/block.py (poly_gap, blocks union-find, unused yet).

## Run 1 final (15:14)
- Branch work/main-street pushed (commit e642c57, updated below).
- Safe-subset boundary: KEEP = 9 subsections / 10,354 plots; REWRITE = «مجاورات مضافة من الكاد — الواجهات تقريبية» 31 areas / 13,454 plots.
- Rewrite engine (rule = different-labelled-zone across OR within 10 m of zo perimeter), run only, nothing written:
  - REWRITE: 13,448 plots, 20,206 tokens, M_before=5,251 -> M_after=1,724, plots_changed=3,660
  - KEEP:     9,176 plots, 12,367 tokens, M_before=3,152 -> M_after=3,200, plots_changed=1,985 (evidence for not touching KEEP)
- The 8 "no polygon" plots in منازل اجتماعي أول (12,93,144,156,234,256,262,275): ALL have polygons in the payload fp layer. They have no CAD fill polygon, which is what the previous agent was looking at. data/no-boundary.json actually lists only مجاورة 28|188 and 28|358.
- اجتماعي أول zo polygon is coarse (229,467 m2 vs 153,000 m2 of plots) - perimeter anchor unreliable there.
