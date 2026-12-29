# Sohag live app — instruction log

One entry per owner/parent instruction that changes code, with the exact string or number,
where it lives, and what was done. Newest last.

## 2026-12-29 — header name
- Wrong (live):  «محمد على ابوالحمد»   (على = alef maqsura; «ابوالحمد» one word)
- Correct:       «محمد علي أبو الحمد»  (ي; space between أبو and الحمد)
- Owner of the string: `bundle11-ds1204-962.js`, the brand header template:
  `<div class="brand-sub">إدارة أ / محمد على ابوالحمد</div>` — 1 occurrence.
- Same wrong spelling (no space, but correct letters) also in `app-core-983.js`:
  `{ id: 'admin-owner', name: 'أ / محمد علي أبوالحمد', ... }` — 6 occurrences.
- Done in build 1002: a display-layer replacement in the injected script (bad -> good, text nodes only).
  This is a workaround, not the source fix. If index.html is rebuilt from another template
  without the injected line, the wrong name comes back. Fix belongs in bundle11 + app-core.
