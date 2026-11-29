# Standards and state saved 2026-11-29 (everything below was told by the owner or built today)

## Release rules
- Staging first (https://sohag-properties.github.io/stage-t4x1/). Nothing live without his explicit go. The premium live push waits for his go after he has seen the final shape.
- Contact number only 01112303616. Aman's number never appears.
- Visitors never see unit status on the city map. Owner/broker phone and the offer (أوفر) are admin-only. Negotiable flag chosen per listing by him.
- citymap.js, pf-t3k9, live admin pages mgr-s5x2 and mgr-k7d2: unchanged. prem_login unchanged. Catalog group names unchanged. No in-app OSRM route. Never invent plot specs.
- الحي الثالث is not مجاورة 3.

## Posting panel (staging-approved path, live URL)
- https://sohag-properties.github.io/panel/ (panel/index.html on main). Feed shows live ads. First load 10 to 15 s. Must adopt the standard map look.

## Cards and sharing
- Home ad cards: 3 buttons (WhatsApp contact, Facebook share, WhatsApp share). Share = ad images + details + app link + call to action (open/download the app and contact).

## Map data
- /tmp/sp/citymap/c/*.json (92 cells, faces f and texts t), meta.json palette. Plot lists: 34 zones, 9,063 plots, 9,062 matched to a CAD number label. No plot list for مجاورات 19 to 48 (22 and 48 have live ads) nor the compounds. Plot numbers repeat across zones, so a zone border from him is needed.

## Categories (his voice 2026-11-29 00:15, see README for wording caveats)
- متميز (navy): مجاورات 3, 6, 7, 8, 9, 10, 11-17, 18-21 (بيت الوطن), 37-44, شريط المطار, 214 فدان, 127 فدان, النخيل.
- متوسط (green): 22 and 23 (210 m2), 24-35, 45-49 (276 m2). Only 49 has a plot list today.
- Undecided palette: social housing (incl. 36), small investor, ابني بيتك, family houses, إسكان عمارات, الاقتصادي المتميز, villas, factories, warehouses, compounds.

## Existing listing images
- 5 dark CAD ads converted on staging (originals kept); 5 cream flyers with baked price not converted (his decision); 3 photo ads untouched.

## Live push plan (not started)
- One release of everything from today; reviewed merge of index.html, premium.js, wholesale.js, sw.js, numhint.js, manifest; rollback = revert one commit.

## Next in queue
- Premium section menu reorder (important first, sub-items under them), arranged with him.
