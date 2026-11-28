Owner-taught zone registry (from his DWG-viewer screenshots, Nov 28 2026). All owner_confirmed=false until he confirms. Internal only, not part of the app; kept on this branch so GitHub Pages does not serve it.

Naming: in the city drawing, the label "مج" followed by a number means مجاورة (neighbourhood), e.g. "مج 49" = مجاورة 49 (owner, Nov 28 2026).

mj_candidates.json: zones derived from the drawing's "مج N" labels (11 to 51). zone_area_m2 is left empty on purpose: no area is invented. Every row is ambiguous and owner_confirmed=false. Each row only says which plots sit nearest to that label; the zone borders are not known until the owner outlines them (his measuring method, to be saved here when he sends the video).

## Owner-taught area rule (recorded 2026-11-29 00:10, relayed by main; owner_confirmed for the rule itself = taught by owner by voice)
- The "متوسط" (average) plots in every مجاورة are 276 m2.
- Only مجاورة 22 and 23 have 210 m2 average plots.
- Some plots (corner, parking) differ by a metre or two.
- Do not change these rules. Use them as a sanity check on every area produced; flag any plot far from 276 (210 in 22/23).
- Bug found 00:09: plot area must come from the plots-layer rectangle (layer 1), not the "smallest outline around the label" (plot 49/115 gave 169.87 instead of 276.2).
