# Owner's measuring and plot-description method (video, Nov 28 2026)

Source: owner's video (5:28, Egyptian Arabic) relayed via WhatsApp. Notes below come from an automatic transcript plus the frames, so some plot numbers may be misheard: confirm with him before using any specific number.

## Map directions (his rule)
- Up on the drawing = north = "بحري" (الوجه البحري). Down = south = "قبلي". Right = east = "شرقي". Left = west = "غربي".

## Measuring a plot or zone
- In the DWG viewer, use the polygon/area tool and tap each corner of the boundary (for a plot: its corners at the road junctions). The viewer shows Area and Perimeter. Example in the video: a plot in منطقة النخيل (around plot 105/106) measured 1526 m².
- Each plot can differ from its neighbour, and the measured area is checked against the original data already on the site.
- He also outlines whole zones with the same tool (first frame: an outlined zone with Area 305731.8764 and Perimeter 3205.6880).
- "I will teach you how to know the zone borders yourself": the video does NOT show a rule for finding a مجاورة border. It shows only how he measures a boundary he already knows.

## Describing a plot (what he wants stored per plot)
- Facade (واجهة): which side the front faces, using the directions above (غربية, شرقية, بحرية, قبلية).
- Corner (ناصية): a plot with a street on two sides. "ناصية صريحة" = corner with streets on two sides and no buildings beside it. Name it by the two directions, e.g. ناصية قبلية غربية.
- Three corners (ثلاث نواصي): streets/gardens on three sides, nothing built around it (his example: plot 21 in a مجاورة, with garden around and a square behind). Green on the drawing = garden.
- Double face (دابل فيس): street on one side and only a garden at the back (example: plot 274, east facade, garden behind, close to mosque, nursery, commercial and medical services).
- Landmarks to mention: services (mosque, nursery, commercial, medical), main road, compounds nearby (Venezia compound, to be added; B Garden city near plot 144 in مجاورة 7), Al Ahly club near plot 76 in مجاورة 8.
- Answer format when asked about a plot: its description from the map: area, location, facade, corner type, nearby services. Always based on the drawing.

## Examples he gave (numbers to confirm)
- مجاورة 6 (heard "46" west facade, "69" east facade and corner, "68", "63" corner west-south, "88" north facade).
- مجاورة 8: plot 76, south facade on the main road facing Venezia compound, near Al Ahly club and services.
- مجاورة 7: plot 144, clear corner (south-west) facing B Garden city.

# How to find the borders of a مجاورة (owner's second video, Nov 28 2026, 2:45, "حدود كل المجاورات من خلال الخريطة")
Transcript is automatic; numbers may be misheard.
- Each مجاورة is separated from the next by a main (dividing) street, sometimes a square (ميدان) between two of them. Example in the video: 11 and 13 have a dividing street, 12 has main streets around it, then 14, 15 (its borders are clear), 16, 17; further down 26, 27, 28, 29, 30, 31, each with a main street between them.
- The "مج N" label is written once inside its مجاورة.
- Plot numbers do not repeat inside one مجاورة (numbers repeat only across different مجاورات).
- He says the same method applies to all the new-city maps in Egypt.

## What was tried on the drawing (Nov 28, not solid)
The drawing contains plots, gardens and the "مج N" text, but the dividing streets are empty space: there are no road lines or road layer to follow. Attempts: nearest-label cells (catches all real plots but about half extra, leaks into unlabeled neighbours); growing plot blocks across street gaps (zones 3, 9, 10 either split into pieces or merge into one 921-plot block); chaining plots by consecutive numbers (fragments). None separates zones 3, 9 and 10 correctly, so no border for مجاورة 11 to 51 is marked solid. They stay candidates, owner_confirmed=false.

## Trace method used for مجاورة 11 onward (Nov 29 2026, not owner-measured)
Road lines come from the original drawing's road layer. Instinct hand-traces a border from the long dividing road lines, takes the plots inside, then checks that plot numbers run 1..N once each (no duplicates, none missing). That check is strong: it matched the trusted zones 8 and 12 to 13 exactly. Outline areas in mj_traces_batch1.json are the trace polygon area, approximate, NOT his tap-measured area. All owner_confirmed=false until he says yes.
