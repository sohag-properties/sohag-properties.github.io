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

## 2026-12-29 — login button taken over (build 1011)
- The app's own #v3CustGo handler called location.reload() after the click, which killed the
  async server login and every message set before it. The handler's source could not be found:
  the v3 customer screen is built dynamically by a script that is not in the index or in the
  bundles we hold, and Location.prototype.reload cannot be intercepted from page JS.
- What replaces it: a click listener in the CAPTURE phase on `document` (injected script).
  It matches `ev.target.closest('#v3CustGo')`, calls preventDefault + stopImmediatePropagation,
  then reads #v3CustPhone/#v3CustPin and runs custLogin itself.
- Consequence to know: the app's original handler never runs, so anything it did besides the
  visible changes (chip, name, price, state) does not happen. Checked after the change:
  a login no longer navigates and its message survives. Still to check on a signed-in device:
  session after reload, location button, golden section, card chat.
- Login after registration is retried 4 times (250/600 ms) because a new account is not
  immediately readable by cust_login2 (build 1010).

## 2026-12-29 — golden entitlement reads a different source than the chip
- The chip and the golden features do not read the same thing today.
- Chip / auth state: our injected layer, from `cust_login2`'s `golden` field
  (an object `{active:bool}`; normalised by `goldenOf()` in the injected script, build 1004).
- Golden features: `gold()` in `custgate-ds1203-933.js`, which reads `prem_tok`
  (the premium session written by `pmPersist` after `prem_login_v2`), and `priceVisible()`
  in the same file. The location modal and #premModal both gate on it.
- Measured on build 1011: customer 01099990788 is golden on the server (subscription row
  90245560-…, active to 2027-01-28), chip reads ذهبي, yet the location modal shows
  «لمشتركي القسم الذهبي فقط» with no map, and #premModal asks for the premium login.
- Consequence: a customer the server calls golden is still told to subscribe. Do not "fix"
  either side until the owner answers whether a paying subscriber has one account or two.

## 2026-12-29 night — registration and login behaviour (builds 1014, 1016, 1017, 1021, 1022, 1026)
All of these live in the injected script inside index.html, not in a bundle. They exist because the
app's own v3 customer sheet had no message layer and reloaded the document on submit.

- **1014** — the login form no longer writes a local `sohag_cust` record before the server answers.
  Writing it first made every typed number look like a "legacy local account", so an unregistered
  number was silently registered server-side. Now an unregistered number is refused with
  «الرقم ده مش مسجل عندنا — اضغط «التسجيل» واعمل حساب جديد» and nothing is created.
- **1016** — registration reads `#v3CustName` and sends the typed name. Before this,
  `cust_register` was called with `p_name:'عميل'`, so every customer in the panel was called «عميل».
- **1017** — opening the account sheet resets `__lastCustMsg1013`, so the 1015 replay guard cannot
  put a red error on an empty form or carry it onto the registration screen.
- **1021** — after a successful login or registration from the form: remove `abuelhamd_properties`
  from localStorage and reload once. bundle11 used to do this in its own success handler, and the
  1011 capture handler stops that handler from ever running, so without this the customer logs in
  and every card still says the price is for registered customers.
- **1022** — the first map open after a build change ignores the cached polygons synchronously:
  `IDBObjectStore.get('cl_all')` returns a miss while `localStorage.__polyBuild1022` does not match
  the build. Only that one key is affected.
- **1026** — eight second screen timeout: if the login call has not answered, `#v3CustMsg` shows
  «السيرفر بطيء — جرّب تاني» while the request keeps running. A promise-based guarantee is only as
  good as the promise resolving; this was measured at fourteen seconds of «بيتم التحقق من بياناتك…».
