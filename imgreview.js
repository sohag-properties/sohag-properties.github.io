/* imgreview.js: أداة مراجعة الصور في لوحة الطلبات الواردة (staging).
   - تظهر صور كل طلب وارد داخل لوحة المراجعة.
   - تغطية أي بيانات تخص طرفاً ثالثاً بشريط لونه وعليه بياناتنا (اسم الموقع + 01112303616)، أو قص الصورة.
   - الصورة النظيفة تُرفع كنسخة جديدة وتحل محل الأصل في الإعلان، والأصل يتسجل بس للإدارة.
   - الموافقة والنشر ما تشتغلش لو في صورة لسه ما اتراجعتش. */
(function () {
  'use strict';
  var OWN = '01112303616';
  var BRAND = 'سوهاج الجديدة';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(t) { try { showToast(t); } catch (e) { alert(t); } }
  function subById(id) { try { return pendingSubmissions.find(function (s) { return s.id === id; }); } catch (e) { return null; } }
  function persist() { try { safeSaveStorage('abuelhamd_pending', pendingSubmissions); } catch (e) {} }
  function isOk(sub, u) { return (sub.imgOk || []).indexOf(u) > -1; }
  function unchecked(sub) { return (sub.images || []).filter(function (u) { return !isOk(sub, u); }); }

  /* ---------- عرض الصور داخل بطاقة الطلب ---------- */
  function decorate() {
    var grid = document.getElementById('pendingGrid'); if (!grid) return;
    var subs; try { subs = pendingSubmissions; } catch (e) { return; }
    subs.forEach(function (sub) {
      var btn = [].slice.call(grid.querySelectorAll('button[onclick]')).filter(function (b) { return (b.getAttribute('onclick') || '').indexOf("'" + sub.id + "'") > -1; })[0];
      if (!btn) return;
      var bar = btn.parentElement, card = bar.parentElement;
      if (card.querySelector('.imr-box')) return;
      var imgs = sub.images || [];
      var h = '<div class="imr-box" style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:12px;padding:8px">';
      h += '<div style="font-weight:900;font-size:12px;color:#0f172a;margin-bottom:6px"><i class="fa-solid fa-camera" aria-hidden="true"></i> صور الطلب (' + imgs.length + ')' + (imgs.length ? ' • لازم كل صورة تتراجع قبل النشر' : '') + '</div>';
      if (!imgs.length) h += '<div style="font-size:11px;color:#64748b">مفيش صور في الطلب ده.</div>';
      h += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px">';
      imgs.forEach(function (u, i) {
        var ok = isOk(sub, u), cleaned = !!(sub.imgOrig && sub.imgOrig[u]);
        h += '<div style="border:2px solid ' + (ok ? '#16a34a' : '#f59e0b') + ';border-radius:10px;overflow:hidden;background:#fff"><img src="' + esc(u) + '" loading="lazy" style="width:100%;height:84px;object-fit:cover;display:block">' +
          '<div style="padding:4px;font-size:10px;font-weight:900;text-align:center;color:' + (ok ? '#166534' : '#92400e') + '">' + (ok ? (cleaned ? '✓ نظيفة (متعدلة)' : '✓ تمت المراجعة') : 'لسه ما اتراجعتش') + '</div>' +
          '<div style="display:flex;gap:3px;padding:0 4px 4px"><button type="button" onclick="imrOpen(\'' + esc(sub.id) + '\',' + i + ')" style="flex:1;background:#1e293b;color:#fff;border:0;border-radius:6px;font-size:10px;font-weight:900;padding:5px 2px;cursor:pointer">✂ تنظيف</button>' +
          (ok ? '' : '<button type="button" onclick="imrMark(\'' + esc(sub.id) + '\',' + i + ')" style="flex:1;background:#16a34a;color:#fff;border:0;border-radius:6px;font-size:10px;font-weight:900;padding:5px 2px;cursor:pointer">✓ نظيفة</button>') + '</div></div>';
      });
      h += '</div></div>';
      bar.insertAdjacentHTML('beforebegin', h);
    });
  }
  window.imrMark = function (id, i) {
    var sub = subById(id); if (!sub) return; var u = (sub.images || [])[i]; if (!u) return;
    if (!confirm('تأكيد: الصورة دي مفيهاش رقم تليفون أو بيانات تخص حد تاني؟')) return;
    sub.imgOk = sub.imgOk || []; if (sub.imgOk.indexOf(u) < 0) sub.imgOk.push(u); persist(); rerender();
  };
  function rerender() { try { renderPendingSubmissions(); } catch (e) {} }

  /* ---------- منع النشر قبل مراجعة كل الصور ---------- */
  function wrapApprove() {
    if (typeof window.approvePending !== 'function' || window.approvePending.__imr) return;
    var o = window.approvePending;
    var w = function (id) {
      var sub = subById(id);
      if (sub && !sub.hold) { var n = unchecked(sub).length; if (n) { toast('⚠ في ' + n + ' صورة لسه ما اتراجعتش. نظّف الصورة أو اضغط "✓ نظيفة" بعد ما تتأكد إنها بدون بيانات حد تاني'); return; } }
      return o.apply(this, arguments);
    };
    w.__imr = 1; window.approvePending = w;
  }
  function wrapRender() {
    if (typeof window.renderPendingSubmissions !== 'function' || window.renderPendingSubmissions.__imr) return;
    var o = window.renderPendingSubmissions;
    var w = function () { var r = o.apply(this, arguments); try { decorate(); } catch (e) {} return r; };
    w.__imr = 1; window.renderPendingSubmissions = w;
  }

  /* ---------- محرر الصورة ---------- */
  var S = null;
  function css() {
    if (document.getElementById('imrCss')) return;
    var st = document.createElement('style'); st.id = 'imrCss';
    st.textContent = '#imrM{position:fixed;inset:0;z-index:2147483200;background:#0a1220f2;display:flex;flex-direction:column;align-items:center;overflow:auto;padding:10px;direction:rtl;font-family:inherit;color:#fff}#imrM button,#imrM select{font-family:inherit}.imrB{background:#1e3a5f;color:#fff;border:1px solid #c9a24a88;border-radius:10px;font-weight:900;font-size:12px;padding:8px 11px;cursor:pointer}.imrB.on{background:#c9a24a;color:#10243d}.imrB.g{background:#16a34a;border-color:#16a34a}.imrB.r{background:#7f1d1d}';
    document.head.appendChild(st);
  }
  window.imrOpen = function (id, i) {
    var sub = subById(id); if (!sub) return; var u = (sub.images || [])[i]; if (!u) return;
    css(); closeEd();
    var m = document.createElement('div'); m.id = 'imrM';
    m.innerHTML = '<div style="width:100%;max-width:760px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font-size:15px">✂ تنظيف الصورة</b><button class="imrB r" onclick="imrClose()">إلغاء ✕</button></div>' +
      '<div style="font-size:12px;color:#cbd5e1;margin-bottom:8px;line-height:1.7">اسحب على الصورة لتحديد مربع. <b>تغطية</b>: بيتحط شريط عليه بياناتنا (' + esc(BRAND) + ' • ' + OWN + ') مكان أي رقم أو بيانات تخص حد تاني. <b>قص</b>: بيقص الصورة على المربع.</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px"><button id="imrBc" class="imrB on" onclick="imrMode(\'cover\')">▭ تغطية</button><button id="imrBk" class="imrB" onclick="imrMode(\'crop\')">⛶ قص</button><select id="imrCol" class="imrB"><option value="#10243d">لون كحلي</option><option value="#c9a24a">لون ذهبي</option><option value="#ffffff">لون أبيض</option></select><button class="imrB" onclick="imrUndo()">↶ تراجع</button><button class="imrB" onclick="imrReset()">⟲ الأصل</button></div>' +
      '<div id="imrWrap" style="position:relative;width:100%;touch-action:none;background:#000;border-radius:10px;overflow:hidden"><canvas id="imrC" style="width:100%;display:block"></canvas><div id="imrSel" style="position:absolute;border:2px dashed #ffd166;background:#ffd16633;display:none;pointer-events:none"></div><div id="imrLoad" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:900">جاري تحميل الصورة...</div></div>' +
      '<div style="display:flex;gap:8px;margin-top:10px"><button id="imrSave" class="imrB g" style="flex:1;padding:12px" onclick="imrSave()">💾 حفظ الصورة النظيفة</button></div><div id="imrMsg" style="margin-top:8px;font-size:12px;color:#fde68a;min-height:18px"></div></div>';
    document.body.appendChild(m);
    S = { id: id, i: i, url: u, mode: 'cover', hist: [], orig: null, drag: null, changed: false };
    var img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = function () {
      var w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, 1600 / Math.max(w, h));
      var c = document.getElementById('imrC'); if (!c) return; c.width = Math.round(w * k); c.height = Math.round(h * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      S.orig = snap(c); document.getElementById('imrLoad').style.display = 'none'; bind(c);
    };
    img.onerror = function () { var l = document.getElementById('imrLoad'); if (l) l.textContent = 'تعذر تحميل الصورة للتعديل (الصورة محمية أو الرابط مش شغال). نزّلها وارفعها من جديد.'; };
    img.src = u;
  };
  function snap(c) { var t = document.createElement('canvas'); t.width = c.width; t.height = c.height; t.getContext('2d').drawImage(c, 0, 0); return t; }
  function restore(t) { var c = document.getElementById('imrC'); c.width = t.width; c.height = t.height; c.getContext('2d').drawImage(t, 0, 0); }
  function closeEd() { var m = document.getElementById('imrM'); if (m) m.remove(); S = null; }
  window.imrClose = closeEd;
  window.imrMode = function (md) { if (!S) return; S.mode = md; document.getElementById('imrBc').classList.toggle('on', md === 'cover'); document.getElementById('imrBk').classList.toggle('on', md === 'crop'); };
  window.imrUndo = function () { if (!S || !S.hist.length) return; restore(S.hist.pop()); };
  window.imrReset = function () { if (!S || !S.orig) return; S.hist = []; restore(S.orig); S.changed = false; };
  function bind(c) {
    var wrap = document.getElementById('imrWrap'), sel = document.getElementById('imrSel');
    function pt(e) { var r = c.getBoundingClientRect(); return { x: Math.max(0, Math.min(r.width, e.clientX - r.left)), y: Math.max(0, Math.min(r.height, e.clientY - r.top)), r: r }; }
    wrap.addEventListener('pointerdown', function (e) { if (!S || !S.orig) return; var p = pt(e); S.drag = { x0: p.x, y0: p.y, x1: p.x, y1: p.y }; try { wrap.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); });
    wrap.addEventListener('pointermove', function (e) { if (!S || !S.drag) return; var p = pt(e); S.drag.x1 = p.x; S.drag.y1 = p.y; var d = S.drag, wr = wrap.getBoundingClientRect(), cr = c.getBoundingClientRect(); sel.style.display = 'block'; sel.style.left = (Math.min(d.x0, d.x1) + cr.left - wr.left) + 'px'; sel.style.top = (Math.min(d.y0, d.y1) + cr.top - wr.top) + 'px'; sel.style.width = Math.abs(d.x1 - d.x0) + 'px'; sel.style.height = Math.abs(d.y1 - d.y0) + 'px'; });
    function up(e) {
      if (!S || !S.drag) return; var d = S.drag; S.drag = null; sel.style.display = 'none';
      var r = c.getBoundingClientRect(), sx = c.width / r.width, sy = c.height / r.height;
      var x = Math.round(Math.min(d.x0, d.x1) * sx), y = Math.round(Math.min(d.y0, d.y1) * sy), w = Math.round(Math.abs(d.x1 - d.x0) * sx), h = Math.round(Math.abs(d.y1 - d.y0) * sy);
      if (w < 12 || h < 12) return;
      S.hist.push(snap(c)); if (S.hist.length > 20) S.hist.shift(); S.changed = true;
      if (S.mode === 'crop') { var t = document.createElement('canvas'); t.width = w; t.height = h; t.getContext('2d').drawImage(c, x, y, w, h, 0, 0, w, h); restore(t); }
      else cover(c.getContext('2d'), x, y, w, h);
    }
    wrap.addEventListener('pointerup', up); wrap.addEventListener('pointercancel', up);
  }
  function cover(g, x, y, w, h) {
    var col = document.getElementById('imrCol').value; g.fillStyle = col; g.fillRect(x, y, w, h);
    var tc = col === '#10243d' ? '#ffd166' : (col === '#c9a24a' ? '#10243d' : '#10243d');
    g.fillStyle = tc; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
    var two = h >= w * 0.18 && h > 40;
    var fs = Math.max(8, Math.min(h * (two ? 0.34 : 0.62), w / 11));
    g.font = '900 ' + fs + 'px Cairo,Tahoma,sans-serif';
    if (two) { g.fillText(BRAND, x + w / 2, y + h * 0.32, w * 0.94); g.fillText(OWN, x + w / 2, y + h * 0.7, w * 0.94); }
    else g.fillText(BRAND + ' • ' + OWN, x + w / 2, y + h / 2, w * 0.96);
  }
  async function imrUpload(blob) {
    var tok = await cloudToken(); if (!tok || !blob) return null;
    var name = 'clean-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.jpg';
    var r = await fetch(SUPABASE_URL + '/storage/v1/object/photos/' + name, { method: 'POST', headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + tok, 'Content-Type': 'image/jpeg' }, body: blob });
    if (!r.ok) return null;
    return SUPABASE_URL + '/storage/v1/object/public/photos/' + name;
  }
  window.imrSave = async function () {
    if (!S) return; var c = document.getElementById('imrC'), msg = document.getElementById('imrMsg'), btn = document.getElementById('imrSave');
    if (!S.changed) { msg.textContent = 'ما عملتش أي تعديل. لو الصورة نظيفة اقفل المحرر واضغط "✓ نظيفة".'; return; }
    btn.disabled = true; msg.textContent = 'جاري رفع الصورة النظيفة...';
    try {
      var blob = await new Promise(function (res) { c.toBlob(res, 'image/jpeg', 0.88); });
      var url = await imrUpload(blob);
      if (!url) { msg.textContent = 'تعذر الرفع. ادخل بباسورد السحابة الأول وجرّب تاني.'; btn.disabled = false; return; }
      var sub = subById(S.id); if (!sub) { closeEd(); return; }
      var old = sub.images[S.i]; sub.images[S.i] = url;
      sub.imgOrig = sub.imgOrig || {}; sub.imgOrig[url] = sub.imgOrig[old] || old;
      sub.imgOk = (sub.imgOk || []).filter(function (x) { return x !== old; }); sub.imgOk.push(url);
      persist(); closeEd(); rerender(); toast('تم حفظ الصورة النظيفة وبقت بدل الأصل في الإعلان');
    } catch (e) { msg.textContent = 'حصل خطأ أثناء الحفظ، جرّب تاني.'; btn.disabled = false; }
  };

  function init() { wrapRender(); wrapApprove(); try { if (document.getElementById('pendingGrid')) renderPendingSubmissions(); } catch (e) {} }
  if (document.readyState === 'complete') setTimeout(init, 300); else window.addEventListener('load', function () { setTimeout(init, 300); });
})();
