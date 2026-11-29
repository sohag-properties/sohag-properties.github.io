Owner-taught zone registry (from his DWG-viewer screenshots, Nov 28 2026). All owner_confirmed=false until he confirms. Internal only, not part of the app; kept on this branch so GitHub Pages does not serve it.

Naming: in the city drawing, the label "مج" followed by a number means مجاورة (neighbourhood), e.g. "مج 49" = مجاورة 49 (owner, Nov 28 2026).

mj_candidates.json: zones derived from the drawing's "مج N" labels (11 to 51). zone_area_m2 is left empty on purpose: no area is invented. Every row is ambiguous and owner_confirmed=false. Each row only says which plots sit nearest to that label; the zone borders are not known until the owner outlines them (his measuring method, to be saved here when he sends the video).

## Owner-taught area rule (recorded 2026-11-29 00:10, relayed by main; owner_confirmed for the rule itself = taught by owner by voice)
- The "متوسط" (average) plots in every مجاورة are 276 m2.
- Only مجاورة 22 and 23 have 210 m2 average plots.
- Some plots (corner, parking) differ by a metre or two.
- Do not change these rules. Use them as a sanity check on every area produced; flag any plot far from 276 (210 in 22/23).
- Bug found 00:09: plot area must come from the plots-layer rectangle (layer 1), not the "smallest outline around the label" (plot 49/115 gave 169.87 instead of 276.2).

## Owner-taught classification of مجاورات (voice 2026-11-29 00:15, automatic transcript, some words "to confirm")
- 11 to 17: متميز غير مرفق (premium, unserviced). Plots really 500s and 600s m2. Sizes of 11 to 15 are correct per owner (area owner_confirmed still false until he measures).
- 18 to 21: بيت الوطن "الأكثر تميزا", mixed areas, average about 500.
- 22 and 23: average 210 m2, متوسط غير مرفق.
- 24 and 25: 276 m2 average, unserviced so far.
- 26 to 35: متوسط واجتماعي مرفق (serviced), mostly paid up (installments paid, or cash and settled).
- 37 to 44: متميز غير مرفق, big plots 500s and 600s (not all measured by him).
- 45 to 49: متوسط غير مرفق, one installment paid. 49 = 276 consistent.
- 36: not mentioned, to ask. 
- Cross-check with app admin dropdown (index.html ~line 873-905): 11-17 listed "متميز تحت الترفيق" (11 = 500/600, 12-13 = 500, 14-17 = 600) vs owner "غير مرفق" (wording differs, to confirm); 36-44 "متميز غير مرفق (500م)" (so 36 IS in the app, as premium unserviced 500); 18-21 "بيت الوطن أكثر تميزاً (500م)"; 3,6,7,8,9,10 premium serviced. Dropdown has no entries for 22-35 and 45-49.

## Owner-taught: مجاورة 36 (voice 2026-11-29 00:17, relayed by main)
- مجاورة 36 is إسكان اجتماعي (social-housing buildings, 90 m2 units). Owner says the app already classifies it so.
- App check (not changed): the app has BOTH. LOCATION_META "عماير مجاورة 36" = إسكان اجتماعي 90م, listed in the الإسكان الاجتماعي group (index.html ~2049 and ~2165, same in stage and mgr pages). AND "مجاورة 36" as a land zone "متميز غير مرفق (500م)": admin dropdown (~889), the filter list "المجاورات المتميزة تحت الترفيق" (~1383) and the land group "أراضي متميز — غير مرفقة / تحت الترفيق" (~2131). Not in the map data (premium_map / stage have no مجاورة 36).

## Owner measurements (his own, from his CAD screenshots)
- مجاورة 6, plot 88: area 630.0000 m2, perimeter 102.0000 (photo 2026-11-29 01:04). Matches the drawing rectangle (630.0).
- مجاورة 8, plot 1: 459.333 (his CAD measure). Drawing rectangle gives 459.97.
- مجاورة 3 (as matched by layout; he did not state the zone), plot 18: area 560.0000 m2, perimeter 96.0000 (photo 2026-11-29 01:05). Matches the drawing rectangle (560.0, 20 x 28 m). Zone 3 itself stays UNCONFIRMED; only this plot's area is his measurement.

## Area rule clarification (owner, 2026-11-29 01:08)
The area rule is about each مجاورة's AVERAGE area. Single plots differ by a metre or two. Use the zone average as the sanity check, not each plot.
## Passage (ممر) rule (owner, 01:07)
A ممر is the green strip between a row of plots on one side and a row on the other. A corner plot whose side faces a green strip = "ناصية ممر" + sides in his order (قبلية/بحرية first, then غربية/شرقية). Example: zone 3 plot 18 = ناصية ممر قبلية غربية; plot 13 = ناصية ممر بحرية غربية.

## Side order in names (owner, 2026-11-29 01:21)
- ناصية ممر: start from the STREET side (facing the street), then the passage side. 9/10 = غربية قبلية; 3/18 = قبلية غربية.
- ناصية صريحة: بحرية/قبلية first, then شرقية/غربية. Example: بحرية شرقية (he corrected plot 15 from شرقية بحرية).

## 01:42 correction (green strip rule)
A corner next to a green strip is "ناصية ممر" only if plots exist on the other side of the strip (plots within 8 m past the strip end). If nothing is built beyond it, it is "ناصية صريحة" (code suffix `v`). 607 plots now have a `v` edge; 471 keep a passage edge. The plots that flipped are listed in flipped-passage-to-explicit-2026-11-29.json. Zone 10 plot 131 has only a west street edge, no green edge detected, so it reads "واجهة واحدة" (owner calls it صريحة, pending).

## الحي الثالث فيلات, second outline (owner image 2026-11-29 02:16)
Owner CAD measure: area 168436.7647 m2, perimeter 1643.2431. His earlier outline for the same name (Nov 28 11:23pm) measured 155925.75 m2, so the two outlines differ by 12511 m2 (8%). Which one is the zone is the owner's call. Not yet located in our drawing data (no assigned zone, no coordinates), so nothing placed on staging. Plot examples from his video to keep for this zone: 57, 92, 94, 125. owner_confirmed=false.
Search done 2:17am: among plots in the drawing that no app zone owns, no cluster had a hull near 168k with plot numbers 57/92/94/125 all present and a clean 1..N numbering; best look-alikes (hull 164k, 322 plots, avg 276 m2, centre DXF 9649,7871) had duplicate numbers and lacked 57 and 125, so I do not trust it.

## 02:17-02:19 additions (owner images, relayed by main; owner_confirmed=false)
- الحي الثالث فيلات: CORRECTION 2:21. The numbers he used (57, 92, 94, 97, 99, 125, 147, 194, 195, 198, 200) exist in our app zone "فيلات منطقة 55 فدان" (200 plots, ~599 m2, 20x30 m). But only 125 fits his description there; 57, 92, 94 do NOT (ours have different fronts), so I do NOT treat that zone as الحي الثالث. The 55 فدان examples he gave (198, 194, 195, 200) do fit our data; 97 and 99 do not (we say corner, he says double face). Unplaced; needs his anchor.
- سوق الجملة: 196834.97 m2, perimeter 1952.23. Not placed (image only, no coordinates).
- موقع الميناء الجاف: 181202.17 m2, perimeter 1774.58; CAD label 44.17 feddan = 185514 m2 (4200 m2/feddan), so his outline is 4312 m2 (2.3%) smaller. Site boundary, not a plot layout. Not placed.

## 02:23 مج 1 / كمبوند جاردن سيتي 4 (owner image, owner_confirmed=false)
Name corrected by the owner at 02:23: Garden City 4 (not 3). Owner CAD measure 75371.7035 m2, perimeter 1051.3745. CAD label says 22 feddan (= 92400 m2 at 4200), so his outline is 17028 m2 (18%) smaller. Not placed (image has no coordinates). The app landmark "كمبوند جاردن سيتي 3" (26.43119, 31.68428) is a different compound, so it is NOT an anchor for this one; the app has no landmark for Garden City 4.

## 02:27 سوق الجملة ground anchor (owner_confirmed=false)
Owner link resolves to 26.427531, 31.680428 = DXF about (9349.5, 13071). Area 196834.97 m2 gives about 1.277 m per image pixel (outline traced roughly from his screenshot, about 5 vertices, long side about 900 m). Anchor sits 223 m from the nearest app plot (المستثمر الصغير الجديد), 251 m from 55 فدان villas. Pinning either the east vertex or the top vertex to it, north-up, covers hundreds of plots of already assigned zones (المصانع, المخازن, 138/50/41 عمارة, 55 فدان). So not placed. Needs a second anchor or his exact vertex.

## 02:28-02:31 owner location links (owner_confirmed=false)
- سوق الجملة: 2 anchors (26.427531,31.680428 bahari-east) and (26.42146,31.681915 qibli-west). Placed on staging coverage v34. Rough area 161k m2 vs his 196,835 m2.
- Garden City 4 (مج 1): 26.41799,31.680484 (DXF 9361,12014). One point only.
- مجاورة 2 خدمات: 26.4175208,31.6767121 (DXF 8985,11960). Waiting for outline.

## 02:34 owner voice note: accuracy tiers (owner_confirmed=false, relayed by main)
- Non-plot zones (wholesale market, services such as مجاورة 2): approximate boundary is fine. Entrance and general shape only. The 18% area gap on the wholesale outline is not a blocker.
- Plots inside neighborhoods must be exact (nobody should land at the wrong plot).
- Zones whose contents are unknown: draw the shape from the CAD as a plain drawing, no label. Anything he records later goes on the real map with nothing extra added. A location on a plot is enough.

## 02:36-02:41 anchors (owner_confirmed=false)
- GC4 (مج 1): 2 corner points fit well, see zones.taught.json. Screenshot traces/garden_city4_placed_v36.png.
- الحي الثالث: SE anchor 26.416079,31.672093. Drawn north-up on staging v37, unverified.
- مجاورة 26 plot 213: 26.391492,31.679875, DXF (9315.5, 9077.6). Lands on 275-276 m2 plots, consistent with zone 26 average 276 and the fitted map transform.
- CORRECTION: the point-in-polygon helper in /tmp/geo.py was wrong (sets true instead of toggling). The overlap statements made for the wholesale and GC4 placements at 02:27-02:36 were wrong: with a correct test neither overlaps any app plot. The earlier 'unassigned plots' cluster search for الحي الثالث also used it and is not reliable.

## 02:41 مجاورة 27 plot 42 anchor (owner_confirmed=false)
26.388436,31.682609 = DXF (9590.0, 8740.3), on 276 m2 plots. With zone 26 plot 213 (209 m east of the 26 label) and this one (282 m east of the 27 label), both owner plots sit 200-280 m east of the dim label positions, 17 plots within 60 m each average 276.

## 02:42 مجاورة 28 plot 1 anchor (owner_confirmed=false)
26.388097,31.682859 = DXF (9615.2, 8702.9), on a 276 m2 plot, about 45 m from the 27/42 anchor (zones adjoin, as in the border rule). The dim marker for 28 is about 380 m away from it.

## 02:44 الحي الثالث placement rejected by the owner (photo). Hidden on staging v38, UNPLACED until a second anchor.

## 02:47 owner voice note (owner-stated, unconfirmed until placed)
الحي الثالث فيلات is a separate zone in the heart of the city. It is NOT مجاورة 3 and must not be linked to it. The neighbourhoods near the coverage-map area (3, 9, 10) are other, smaller villa areas. He will send the location of الحي الثالث and of مجاورة 3 separately. الحي الثالث stays UNPLACED (hidden on staging v38) until his points arrive. Earlier notes here that guessed a link between the two are withdrawn.

## 02:48 villa 177 (الحي الثالث) and re-tag of the 02:38 point
Villa 177: 26.438426,31.670956 = DXF (8398.1, 14273.3), 495 m from the nearest app plot (open ground), 2.48 km north of the 02:38 point. The 02:38 point (26.416079,31.672093) is 28 m from app مجاورة 3 plot 55, the SE-most plot of the app's مجاورة 3. So it most likely belongs to مجاورة 3 ("villas of neighbourhood 3"), not الحي الثالث. Owner has not confirmed. مجاورة 3 stays UNCONFIRMED. الحي الثالث: one interior point only, unplaced.

## 02:49 villa 115 (الحي الثالث) 26.436037,31.674683 = DXF (8771.3,14010.5). 456 m from villa 177. Outline (scale 1.089 m/px from area) is 571 x 537 m, longest diagonal 613 m, so 456 m is consistent. Placed on staging v39 north-up, both points inside, zero app plots covered, but only +-80 m / +-50 m certain and rotation unchecked. (My earlier 'about 900 m' estimate for this zone was wrong.)

## 02:50 villa 26 (الحي الثالث) 26.434944,31.672741 = DXF (8578.2,13888.4). 425 m from villa 177 and 228 m from villa 115. All three fit inside the 571x537 m outline north-up with zero app plots covered; feasible offsets +-75 m / +-50 m. Staging v39 stays.

## 02:53 مجاورة 3 villa 58 (owner point) 26.416118,31.671815 vs app plot 58 of مجاورة 3 (26.41614,31.67181): about 2.5 m apart, same number. Supports the app position of مجاورة 3. Status stays UNCONFIRMED until the owner says so. The 02:38 point (28 m SE of it) fits as 'last villa SE' of مجاورة 3.

## 02:55 مجاورة 3: owner_confirmed=true (owner voice note, main's reading, see zones.taught.json). Dashed outline removed on staging v40. If he meant the opposite, revert v40 and set false.

## 03:06 Garden City 3 NE corner 26.434908,31.672728 = DXF (8576.9,13884.5). Only 4 m from the 02:50 'villa 26 of الحي الثالث' point, 1224 m from the app landmark for Garden City 3. Not placed, flagged to main.

## 03:08 Garden City 3 SW corner 26.42976891,31.68360926 = DXF (9665.7,13320.6). Distance to the NE point 1226 m, implausible (CAD area on file 60,072 m2). SW is 171 m from the app GC3 landmark. NE point probably wrong. Not placed.

## 03:14 Garden City 2: 4 owner corners, quadrilateral 82,377 m2 (sides 451/144/492/208 m), convex, no app plots covered, nearest app zone 395 m (127 فدان villas). Staging v41, no CAD area to check.

## 03:15 Garden City 3: re-sent NE 26.432105,31.685644 + SW 26.429769,31.683609. Box 202x260 m = 52,421 m2 vs CAD 60,072 on file (box 13% smaller), app GC3 landmark inside, no app plots covered. Staging v42, bounding box only.

## 03:22 Garden City 3 = owner CAD area 52,574.29 m2, perimeter 885.61, label 15.2 feddan (owner confirmed the screenshot is GC3 at 03:22). Replaces 60,072. Staging v43 draws the real outline fitted to his 2 corners, fitted area 49,082 (-6.6%).

## STANDARD: ad/listing map images (owner decision, voice 2026-11-29 04:23 and 04:26, relayed by main). PERMANENT, do not re-ask.
- Built from OUR data (CAD faces and plot list), not from the client's uploaded image. Fall back to the uploaded image (recolored) only when the zone has no plot list.
- Two palettes by category: NAVY (his brand color) for كل قطعة متميز; LIGHT GREEN for كل قطعة متوسط. Navy: ground #1b3a5e, cells #eaf2fb. Green: ground #dfe9d3, cells #ffffff. Amber service blocks.
- Header: app logo + "سوهاج الجديدة", zone name only (e.g. مجاورة 8) and a small category line. NEVER the plot number in the header.
- Plot is NOT marked or highlighted (the viewer finds it by the number), centred in a window about 240 x 280 m (zoomed out, surroundings visible), plot numbers drawn, small overview of the whole zone as an inset (position pending his answer; it now covers some neighbours). Orientation = the drawing as is (north-up vs drawing: still open).
- Footer: sohag-properties.github.io and 01112303616 only (never Aman's number).
- Apply in: app listing images, the posting panel, and everything shared from the app. Live release only on his explicit go.
- Workflow: he says "plot X in zone Y, premium (or middle) style" -> we answer with the image. One step: `python3 registry/tools/adimage.py "<zone as in plot data>" <plot> premium|middle out.png` (needs the city data checkout at /tmp/sp/citymap and plot data pms_now.json; adapt the two paths).
- Category map: see registry/STANDARDS_2026-11-29.md.
- Pending from him: inset position; palette for social housing, small investor, villas, family houses, factories, warehouses, compounds; مجاورة 36; the 5 cream flyer ads; north-up question.

## Palettes by category (owner, 2026-11-29 04:23 to 04:37, relayed by main)
- Navy = المتميز (premium). Light green = المتوسط. Charcoal + gold (v3_charcoal) = all villas (فيلات الحي الأول, 55 فدان, 127 فدان; the owner said "for all villas"). Emerald (v2_emerald) = المستثمر الصغير (old + new).
- RESOLVED 04:38: charcoal/gold is ONLY for villas: الحي الثالث, الحي الأول, فيلات 127 فدان, فيلات 55 فدان. Navy stays for serviced AND unserviced premium. (Earlier open note: he also said "and everything serviced (مرفق) in the premium category" about the charcoal/gold sample. Ambiguous: may mean serviced premium plots also use charcoal/gold instead of navy. Navy for premium is NOT changed until he confirms.)
- Villa layout: villa picture beside the plot location from afar (illustrative image labelled as sample, not the real villa; generated, he may supply his own). Overview strip on top. Which 127 فدان he meant (villas zone vs land zone) is not confirmed. Still undecided palettes: social housing, family houses, factories, warehouses, compounds.
- Posting panel is being moved into the app (admin-only button "لوحة النشر" in the staging app, opens the panel inside the app; panel auto-unlocks when embedded under an admin session, direct link shows its own PIN sign-in). Old standalone URL stays.

## FINAL palette map (owner 2026-11-29 04:38): navy = premium (serviced and unserviced), light green = middle, charcoal/gold = villas (الحي الثالث, الحي الأول, 127 فدان, 55 فدان), emerald = المستثمر الصغير. الحي الثالث has no plot list in our data yet. Social housing, family houses, factories, warehouses, compounds: palette still undecided.

## Palette added 2026-11-29 04:39 (owner): sand/terracotta (v1_sand) = المولات التجارية (commercial malls). FINAL map: navy premium, light green middle, charcoal/gold villas, emerald المستثمر الصغير, sand/terracotta commercial malls. No mall plot data in our registry yet.
