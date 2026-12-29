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

## 2026-12-29 — PIN length
- Rule: one validation, 4 to 6 digits, and every visible label says the same.
- Source of the old rule: `custgate-ds1203-933.js`, `window.custRegister`:
  `if (!/^[0-9]{6,64}$/.test(k)) return { ok:false, msg:'الرقم السري ٦ أرقام على الأقل' };`
- The registration screen renders its own hint («PIN ٦ أرقام أو أكثر») when it opens, from the bundle,
  so the hint is corrected at render time (MutationObserver in the injected script, build 1007).
- Still wrong at the source: custgate-ds1203-933.js. Whoever rebuilds that bundle must change the
  regex to {4,6} and the message to «من ٤ لـ ٦ أرقام». Do not rebuild it just for this.
