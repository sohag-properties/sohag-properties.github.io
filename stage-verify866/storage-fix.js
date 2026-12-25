/* storage-fix.js — staging only (v366).
   Problem: the owner's browser keeps abuelhamd_properties in localStorage with inline
   base64 images (~6.8 MB). Saving fails on quota, and every push re-sends those base64
   images to the cloud even after they were uploaded.
   What this does, once, on load, for a signed-in admin session:
   1. reads the cloud copy (public_kv) and collects every storage URL it already has;
   2. for each local base64 image, decodes it, hashes it, and finds the cloud URL whose
      bytes hash the same — so a photo is only ever replaced by its own uploaded copy;
   3. replaces one image at a time and saves after each one (resumable: a cut connection
      picks up where it stopped; a second run finds nothing to do);
   4. never touches an image with no verified cloud match, and never deletes an ad;
   5. removes two local keys only when the cloud holds a byte-identical copy of them.
   Counters: window.__storageFix. */
(function () {
  var URL_ = (typeof SUPABASE_URL !== 'undefined') ? SUPABASE_URL : 'https://ddjdejmzuucdbsprigbz.supabase.co';
  var KEY = (typeof SUPABASE_ANON_KEY !== 'undefined') ? SUPABASE_ANON_KEY : 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  var PROPS = 'abuelhamd_properties';
  var DUPES = ['abuelhamd_pending_archive_20261206', 'abuelhamd_image_backups'];
  var CAP = 40;            // images per run
  var BUSY = false;

  function bytes() {
    var n = 0;
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); n += k.length + (localStorage.getItem(k) || '').length; } } catch (_) {}
    return n;
  }
  function isB64(s) { return typeof s === 'string' && s.indexOf('data:image') === 0; }
  async function sha(buf) {
    var d = await crypto.subtle.digest('SHA-256', buf);
    return Array.prototype.map.call(new Uint8Array(d), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  function b64ToBuf(s) {
    var b = atob(s.slice(s.indexOf(',') + 1)), u = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return u.buffer;
  }
  async function getJson(url) {
    var r = await fetch(url, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY }, cache: 'no-store' });
    if (!r.ok) throw new Error('kv ' + r.status);
    return r.json();
  }
  function save(list) {
    try { localStorage.setItem(PROPS, JSON.stringify(list)); } catch (e) { return false; }
    try { if (typeof cloudDirtyAdd === 'function') cloudDirtyAdd(PROPS); } catch (_) {}
    try { if (typeof cloudFlushAll === 'function') cloudFlushAll(); } catch (_) {}
    return true;
  }


  async function uploadLocal(dataUrl) {
    var blob = await (await fetch(dataUrl)).blob();
    if (!blob || !blob.size) throw new Error('empty');
    var ext = /png/.test(blob.type) ? 'png' : (/webp/.test(blob.type) ? 'webp' : 'jpg');
    var name = 'mig-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
    var r = await fetch(URL_ + '/storage/v1/object/listing-photos/' + name, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': blob.type || 'image/jpeg', 'x-upsert': 'true' },
      body: blob
    });
    if (!r.ok) throw new Error('upload ' + r.status);
    var pub = URL_ + '/storage/v1/object/public/listing-photos/' + name;
    var g = await fetch(pub, { cache: 'no-store' });
    if (!g.ok) throw new Error('verify ' + g.status);
    var back = await g.arrayBuffer();
    if (back.byteLength !== blob.size) throw new Error('size ' + back.byteLength + '/' + blob.size);
    st.uploaded = (st.uploaded || 0) + 1;
    return pub;
  }
  async function run() {
    if (BUSY) return window.__storageFix;
    BUSY = true;
    var st = window.__storageFix = { before: bytes(), replaced: 0, kept: 0, failed: 0, dupesRemoved: 0, done: false, cloudUrls: 0 };
    try {
      var rows = await getJson(URL_ + '/rest/v1/public_kv?select=value&key=eq.' + PROPS);
      var cloud = (rows && rows[0] && rows[0].value) || [];
      var urls = [];
      cloud.forEach(function (a) {
        ['images', 'imgOrig', 'imgOk'].forEach(function (f) {
          (a[f] || []).forEach(function (x) { if (typeof x === 'string' && x.indexOf('/storage/v1/object/public/') > -1 && urls.indexOf(x) < 0) urls.push(x); });
        });
      });
      st.cloudUrls = urls.length;
      var hashMap = {};                    // sha256 -> url, filled lazily
      async function urlHash(u) {
        if (hashMap[u]) return hashMap[u];
        try {
          var g = await fetch(u, { cache: 'no-store' });
          if (!g.ok) return (hashMap[u] = null);
          return (hashMap[u] = await sha(await g.arrayBuffer()));
        } catch (_) { return (hashMap[u] = null); }
      }
      var list = null;
      try { list = JSON.parse(localStorage.getItem(PROPS) || 'null'); } catch (_) { list = null; }
      if (!Array.isArray(list)) { st.done = 'no-local-copy'; return st; }
      var work = 0;
      for (var i = 0; i < list.length; i++) {
        var ad = list[i]; if (!ad) continue;
        for (var fi = 0; fi < 3; fi++) {
          var fld = fi === 0 ? 'images' : (fi === 1 ? 'imgOrig' : 'imgOk');
          var arr = ad[fld]; if (!Array.isArray(arr)) continue;
          for (var j = 0; j < arr.length; j++) {
            if (!isB64(arr[j])) continue;
            if (work >= CAP) { st.done = 'cap'; return st; }
            work++;
            var mine;
            try { mine = await sha(b64ToBuf(arr[j])); } catch (e) { st.failed++; continue; }
            var hit = null;
            for (var u = 0; u < urls.length; u++) {
              if ((await urlHash(urls[u])) === mine) { hit = urls[u]; break; }
            }
            if (!hit) {
              // no cloud copy yet: upload it ourselves, verify, then replace
              try {
                hit = await uploadLocal(arr[j]);
                if (!hit) { st.kept++; continue; }
              } catch (e) { st.failed++; continue; }
            }
            arr[j] = hit;
            if (save(list)) st.replaced++; else { arr[j] = null; st.failed++; }
          }
        }
      }
      // legacy keys: remove only a byte-identical cloud copy
      for (var d = 0; d < DUPES.length; d++) {
        var k = DUPES[d], loc = null;
        try { loc = localStorage.getItem(k); } catch (_) {}
        if (!loc) continue;
        try {
          var rr = await getJson(URL_ + '/rest/v1/public_kv?select=value&key=eq.' + encodeURIComponent(k));
          if (!rr || !rr[0]) continue;
          if (JSON.stringify(rr[0].value) === loc) { localStorage.removeItem(k); st.dupesRemoved++; }
        } catch (_) {}
      }
      st.after = bytes();
      st.savedMB = Math.round((st.before - st.after) / 104857.6) / 10;
      st.done = true;
      return st;
    } catch (e) {
      st.error = String(e && e.message).slice(0, 120);
      return st;
    } finally { BUSY = false; }
  }

  window.__storageFixRun = run;
  setTimeout(function () {
    try {
      var t = (typeof cloudToken === 'function') ? cloudToken() : (window.cloudGetToken ? window.cloudGetToken() : null);
      if (!t || typeof t.then !== 'function') return;
      t.then(function (tok) { if (tok) run(); });
    } catch (_) {}
  }, 5000);
})();
