// عارض خريطة مدينة سوهاج الجديدة داخل التطبيق (Canvas) — بيانات متجهة محوّلة من ملف الـ DWG
(function () {
  var BASE = 'citymap/';
  var host, cv, ctx, meta, overview, chunks = {}, loading = {}, pal = [];
  var view = { x: 0, y: 0, s: 0.02 }; // x,y = مركز الشاشة بالمتر (نسبةً لنقطة الأصل)، s = بكسل لكل متر
  var minS = 0.01, maxS = 12, dpr = 1, raf = 0, ready = false, started = false, drag = null, pointers = {}, pinch = null;

  /* 1226: ستايل مذهب — كل ألوان الخريطة بتتحول لتدرج ذهبي على كحلي، مع الحفاظ على تباين السماكة والأهمية */
  function fixColor(c) {
    var n = parseInt(c.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    var lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    var l = 30 + lum * 46;            /* ٣٠٪ لـ٧٦٪ إضاءة */
    var s2 = 62 - lum * 18;           /* الأغمق أشد تشبع */
    var a = s2 / 100, k = (1 - Math.abs(2 * l / 100 - 1)) * a;
    var x = k * (1 - Math.abs(((43 / 60) % 2) - 1)), m = l / 100 - k / 2;
    var rr = Math.round((k + m) * 255), gg = Math.round((x + m) * 255), bb = Math.round(m * 255);
    return 'rgb(' + rr + ',' + gg + ',' + bb + ')';
  }
  function decode(rec, start) { // [ci, dx,dy,...] بوحدة 0.1 متر
    var pts = [], x = 0, y = 0, minx = 1e12, miny = 1e12, maxx = -1e12, maxy = -1e12;
    for (var i = start; i < rec.length; i += 2) { x += rec[i]; y += rec[i + 1]; var mx = x / 10, my = y / 10; pts.push(mx, my); if (mx < minx) minx = mx; if (mx > maxx) maxx = mx; if (my < miny) miny = my; if (my > maxy) maxy = my; }
    return { c: pal[rec[0]], p: pts, b: [minx, miny, maxx, maxy] };
  }
  function prep(data) {
    var f = (data.f || []).map(function (r) { return decode(r, 1); });
    var t = (data.t || []).map(function (r) { return { s: r[0], x: r[1] / 10, y: r[2] / 10, h: r[3] / 10, r: r[4], c: pal[r[5]], al: r[6] }; });
    return { f: f, t: t };
  }
  function getJSON(u) { return window.SPMapGet(u); }

  function resize() {
    if (!cv) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    var W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    cv.style.width = '100%'; cv.style.height = '100%';
    draw();
  }
  function w2sx(x) { return (x - view.x) * view.s + host.clientWidth / 2; }
  function w2sy(y) { return (view.y - y) * view.s + host.clientHeight / 2; }
  function visibleRect() {
    var w = host.clientWidth / view.s, h = host.clientHeight / view.s;
    return [view.x - w / 2, view.y - h / 2, view.x + w / 2, view.y + h / 2];
  }
  function request() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; draw(); }); }

  function needChunks(r) {
    if (view.s < 0.45 || !meta) return [];
    var C = meta.cell, out = [], x0 = Math.max(0, Math.floor(r[0] / C)), x1 = Math.min(meta.nx - 1, Math.floor(r[2] / C)), y0 = Math.max(0, Math.floor(r[1] / C)), y1 = Math.min(meta.ny - 1, Math.floor(r[3] / C));
    for (var i = x0; i <= x1; i++) for (var j = y0; j <= y1; j++) { var k = i + '_' + j; if (meta.cells.indexOf(k) !== -1) out.push(k); }
    return out;
  }
  function loadChunk(k) {
    if (chunks[k] || loading[k]) return;
    loading[k] = true;
    getJSON(BASE + 'c/' + k + '.json').then(function (d) { chunks[k] = prep(d); loading[k] = false; request(); }).catch(function () { loading[k] = false; });
  }

  function drawFeatures(list, r, lw) {
    var byColor = {};
    for (var i = 0; i < list.length; i++) {
      var f = list[i], b = f.b;
      if (b[2] < r[0] || b[0] > r[2] || b[3] < r[1] || b[1] > r[3]) continue;
      (byColor[f.c] = byColor[f.c] || []).push(f);
    }
    ctx.lineWidth = lw; ctx.lineJoin = 'round';
    for (var c in byColor) {
      ctx.beginPath(); ctx.strokeStyle = fixColor(c);
      var arr = byColor[c];
      for (var k = 0; k < arr.length; k++) {
        var p = arr[k].p;
        if ((arr[k].b[2] - arr[k].b[0]) * view.s < 0.6 && (arr[k].b[3] - arr[k].b[1]) * view.s < 0.6) continue;
        ctx.moveTo(w2sx(p[0]), w2sy(p[1]));
        for (var m = 2; m < p.length; m += 2) ctx.lineTo(w2sx(p[m]), w2sy(p[m + 1]));
      }
      ctx.stroke();
    }
  }

  /* 1226: أسماء المناطق على الخريطة نفسها — لافتات ذهبية بدون أي نقاط وبدون أي تفاعل */
  var zones = [], zReady = false, numBoxes = [], zLoad = 0;
  function zHull(pts) {
    if (!pts || pts.length < 3) return pts || [];
    var p = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    function cr(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
    var lo = [], up = [], i;
    for (i = 0; i < p.length; i++) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p[i]) <= 0) lo.pop(); lo.push(p[i]); }
    for (i = p.length - 1; i >= 0; i--) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p[i]) <= 0) up.pop(); up.push(p[i]); }
    lo.pop(); up.pop(); return lo.concat(up);
  }
  function loadZones() {
    if (zLoad) return; zLoad = 1;
    fetch(BASE + 'nidx.json').then(function (r) { return r.json(); }).then(function (d) {
      var z = (d && d.z) || {}, out = [], k, i;
      for (k in z) {
        var arr = z[k] || [], sx = 0, sy = 0, n = 0, pts = [];
        for (i = 0; i < arr.length; i++) { var p = arr[i]; if (p && p.length >= 3 && isFinite(p[1]) && isFinite(p[2])) { sx += +p[1]; sy += +p[2]; n++; pts.push([+p[1], +p[2]]); } }
        if (!n) continue;
        out.push({ n: k, count: arr.length, cx: sx / n, cy: sy / n, h: zHull(pts) });
      }
      out.sort(function (a, b) { return b.count - a.count; });
      zones = out; zReady = true;
      try { var _l = document.querySelectorAll('#autoCadViewerContainer *, #rdMapHost *'); for (var _i = 0; _i < _l.length; _i++) { var _t = (_l[_i].textContent || '').trim(); if (_t === 'جاري التح...' || _t === 'جاري تحميل الخريطة...') _l[_i].style.display = 'none'; } } catch (e) { }
      request();
    }).catch(function (e) { zLoad = 0; window.__rdZoneErr = String(e && e.message || e); });
  }
  function zBoxHit(b, list) {
    for (var i = 0; i < list.length; i++) { var o = list[i]; if (b[0] < o[0] + o[2] && b[0] + b[2] > o[0] && b[1] < o[1] + o[3] && b[1] + b[3] > o[1]) return true; }
    return false;
  }
  function drawZoneHulls(r) {
    if (!zReady) return;
    ctx.save();
    ctx.lineWidth = 1.1; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(230,195,106,.42)';
    ctx.fillStyle = 'rgba(201,162,74,.05)';
    for (var i = 0; i < zones.length; i++) {
      var h = zones[i].h; if (!h || h.length < 3) continue;
      var minx = 1e12, miny = 1e12, maxx = -1e12, maxy = -1e12;
      for (var k = 0; k < h.length; k++) { if (h[k][0] < minx) minx = h[k][0]; if (h[k][0] > maxx) maxx = h[k][0]; if (h[k][1] < miny) miny = h[k][1]; if (h[k][1] > maxy) maxy = h[k][1]; }
      if (maxx < r[0] || minx > r[2] || maxy < r[1] || miny > r[3]) continue;
      ctx.beginPath();
      for (var m = 0; m < h.length; m++) { var X = w2sx(h[m][0]), Y = w2sy(h[m][1]); if (m === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function zInside(pt, hull) {
    var x = pt[0], y = pt[1], inside = false;
    for (var i = 0, j = hull.length - 1; i < hull.length; j = i++) {
      var xi = hull[i][0], yi = hull[i][1], xj = hull[j][0], yj = hull[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  /* 1226: على الزوم التفصيلي اسم المنطقة اللي انت جواها يفضل ظاهر فوق */
  function drawPinnedZone() {
    if (!zReady || !zones.length || view.s < 0.45) return;
    var W = host.clientWidth, pick = null, q;
    for (q = 0; q < zones.length; q++) { if (zones[q].h && zones[q].h.length > 2 && zInside([view.x, view.y], zones[q].h)) { pick = zones[q]; break; } }
    if (!pick) { var bd = 1e12; for (q = 0; q < zones.length; q++) { var d = Math.hypot(zones[q].cx - view.x, zones[q].cy - view.y); if (d < bd) { bd = d; pick = zones[q]; } } }
    if (!pick) return;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '700 12px Cairo, Tahoma, sans-serif';
    var tw = ctx.measureText(pick.n).width + 18, th = 22, bx = (W - tw) / 2, by = 8, k;
    for (k = 0; k < 4; k++) { if (!zBoxHit([bx, by, tw, th], numBoxes)) break; by += 24; }
    var rr = 8, x0 = bx, y0 = by, x1 = bx + tw, y1 = by + th;
    ctx.beginPath();
    ctx.moveTo(x0 + rr, y0); ctx.lineTo(x1 - rr, y0); ctx.quadraticCurveTo(x1, y0, x1, y0 + rr);
    ctx.lineTo(x1, y1 - rr); ctx.quadraticCurveTo(x1, y1, x1 - rr, y1);
    ctx.lineTo(x0 + rr, y1); ctx.quadraticCurveTo(x0, y1, x0, y1 - rr);
    ctx.lineTo(x0, y0 + rr); ctx.quadraticCurveTo(x0, y0, x0 + rr, y0); ctx.closePath();
    ctx.fillStyle = 'rgba(11,22,38,.92)'; ctx.fill();
    ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(230,195,106,.85)'; ctx.stroke();
    ctx.fillStyle = '#f2d67c'; ctx.fillText(pick.n, bx + tw / 2, by + th / 2 + 0.5);
    window.__rdPinned = pick.n;
  }

  function drawZoneLabels() {
    if (!zReady || !zones.length) return;
    var W = host.clientWidth, H = host.clientHeight;
    var boxes = [], drawnLabels = 0;
    var OFF = [[0, 0], [0, -16], [0, 16], [-26, 0], [26, 0], [-22, -16], [22, -16], [-22, 16], [22, 16], [0, -30], [0, 30], [-34, -26], [34, -26], [-34, 26], [34, 26]];
    var minCount = view.s < 0.45 ? 50 : (view.s < 1.2 ? 18 : 0);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '700 11px Cairo, Tahoma, sans-serif';
    for (var i = 0; i < zones.length; i++) {
      var a = zones[i], sx = w2sx(a.cx), sy = w2sy(a.cy);
      if (a.count < minCount) continue;
      if (sx < -140 || sx > W + 140 || sy < -60 || sy > H + 60) continue;
      var tw = ctx.measureText(a.n).width + 12, th = 16, ok = false, bx = 0, by = 0;
      for (var k = 0; k < OFF.length; k++) {
        var cxb = sx + OFF[k][0] - tw / 2, cyb = sy + OFF[k][1] - th / 2;
        if (cxb < 3 || cyb < 3 || cxb + tw > W - 3 || cyb + th > H - 3) continue;
        var b = [cxb, cyb, tw, th];
        if (zBoxHit(b, boxes) || zBoxHit(b, numBoxes)) continue;
        bx = cxb; by = cyb; ok = true; break;
      }
      if (!ok) continue;
      boxes.push([bx, by, tw, th]);
      var rr = 7, x0 = bx, y0 = by, x1 = bx + tw, y1 = by + th;
      ctx.beginPath();
      ctx.moveTo(x0 + rr, y0); ctx.lineTo(x1 - rr, y0); ctx.quadraticCurveTo(x1, y0, x1, y0 + rr);
      ctx.lineTo(x1, y1 - rr); ctx.quadraticCurveTo(x1, y1, x1 - rr, y1);
      ctx.lineTo(x0 + rr, y1); ctx.quadraticCurveTo(x0, y1, x0, y1 - rr);
      ctx.lineTo(x0, y0 + rr); ctx.quadraticCurveTo(x0, y0, x0 + rr, y0); ctx.closePath();
      ctx.fillStyle = 'rgba(11,22,38,.82)'; ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(230,195,106,.65)'; ctx.stroke();
      ctx.fillStyle = '#f0d488'; ctx.fillText(a.n, bx + tw / 2, by + th / 2 + 0.5);
      drawnLabels++;
    }
    window.__rdLabelBoxes = boxes; window.__rdLabelsDrawn = drawnLabels;
    drawPinnedZone();
  }
  window.__rdZoneStats = function () { return { zones: zones.length, numbers: numBoxes.length }; };

  function drawTexts(list, r) {
    ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    for (var i = 0; i < list.length; i++) {
      var t = list[i], px = t.h * view.s;
      if (px < 5 || t.x < r[0] - 20 || t.x > r[2] + 20 || t.y < r[1] - 20 || t.y > r[3] + 20) continue;
      /* v207: التسميات ممنوع تغطي أرقام القطع — سقف صغير + تصغير وتخفيت مع التقريب */
      var fade = 1;
      if (view.s >= 2.2) { px = Math.min(px, 15); fade = 0.55; }
      else if (px > 26) px = 26;
      if (px > 26) px = 26;
      ctx.save(); ctx.globalAlpha = fade; ctx.translate(w2sx(t.x), w2sy(t.y)); if (t.r) ctx.rotate(-t.r * Math.PI / 180);
      ctx.font = '600 ' + px + 'px Cairo, Tahoma, sans-serif'; ctx.fillStyle = fixColor(t.c);
      if (t.s && /^[0-9\u0660-\u0669]/.test(String(t.s))) { var _tw = ctx.measureText(String(t.s)).width; numBoxes.push([w2sx(t.x) - _tw / 2 - 1, w2sy(t.y) - px * 0.8, _tw + 2, px * 1.6]); }
      if (!t.al) ctx.textAlign = 'left'; else ctx.textAlign = 'center';
      ctx.fillText(t.s, 0, -px * 0.4 * (t.al ? 0 : -1));
      ctx.restore();
    }
  }
  function draw() {
    if (!ctx || !host.clientWidth) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0b1626'; ctx.fillRect(0, 0, host.clientWidth, host.clientHeight);
    if (!ready) return;
    var r = visibleRect();
    numBoxes = [];
    window.__rdNumBoxes = numBoxes;
    drawZoneHulls(r);
    drawFeatures(overview.f, r, view.s > 1.5 ? 1.2 : 1);
    var keys = needChunks(r);
    var lw = view.s > 3 ? 1.1 : 0.8;
    for (var i = 0; i < keys.length; i++) {
      var ch = chunks[keys[i]];
      if (!ch) { loadChunk(keys[i]); continue; }
      drawFeatures(ch.f, r, lw);
      if (view.s >= 1.2) drawTexts(ch.t, r);
    }
    drawZoneLabels();
    var z = document.getElementById('rdMapZoomInfo'); if (z) z.textContent = 'المقياس: ' + (view.s < 0.45 ? 'عام' : view.s < 1.2 ? 'متوسط (قطع الأراضي)' : 'تفصيلي (أرقام القطع)');
    if (window.__rdMapDraw) { try { window.__rdMapDraw({ x: view.x, y: view.y, s: view.s, w: host.clientWidth, h: host.clientHeight }); } catch (e) { } }
  }

  function clampView() {
    if (!meta) return;
    view.s = Math.max(minS, Math.min(maxS, view.s));
    view.x = Math.max(-500, Math.min(meta.w + 500, view.x));
    view.y = Math.max(-500, Math.min(meta.h + 500, view.y));
  }
  function fit() {
    if (!meta || !host.clientWidth) return;
    var fw = host.clientWidth / meta.w, fh = host.clientHeight / meta.h;
    /* 1102: على الديسكتوب الخريطة تاخد العرض المتاح (cover) مش شريط رفيع في فراغ أسود */
    view.s = (host.clientWidth >= 640 ? Math.max(fw, fh) : Math.min(fw, fh)) * 0.95;
    minS = Math.min(fw, fh) * 0.8;
    view.x = meta.w / 2; view.y = meta.h / 2;
    if (overview && overview.f && overview.f.length) {
      var sx = 0, sy = 0, n = 0;
      for (var i = 0; i < overview.f.length; i++) { var b = overview.f[i].b; if (!b) continue; sx += (b[0] + b[2]) / 2; sy += (b[1] + b[3]) / 2; n++; }
      if (n) { view.x = sx / n; view.y = sy / n; }
    }
    request();
  }
  function zoomAt(sx, sy, factor) {
    var wx = (sx - host.clientWidth / 2) / view.s + view.x, wy = view.y - (sy - host.clientHeight / 2) / view.s;
    view.s = Math.max(minS, Math.min(maxS, view.s * factor));
    view.x = wx - (sx - host.clientWidth / 2) / view.s; view.y = wy + (sy - host.clientHeight / 2) / view.s;
    clampView(); request();
  }
  function pos(e) { var b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; }

  function bind() {
    cv.style.touchAction = 'none';
    cv.addEventListener('pointerdown', function (e) { cv.setPointerCapture(e.pointerId); pointers[e.pointerId] = pos(e); if (Object.keys(pointers).length === 2) { var a = Object.values(pointers); pinch = { d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) }; } });
    cv.addEventListener('pointermove', function (e) {
      if (!pointers[e.pointerId]) return;
      var p = pos(e), old = pointers[e.pointerId]; pointers[e.pointerId] = p;
      var ids = Object.keys(pointers);
      if (ids.length >= 2 && pinch) {
        var a = Object.values(pointers), d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y);
        if (pinch.d > 0) zoomAt((a[0].x + a[1].x) / 2, (a[0].y + a[1].y) / 2, d / pinch.d);
        pinch.d = d;
      } else {
        view.x -= (p.x - old.x) / view.s; view.y += (p.y - old.y) / view.s; clampView(); request();
      }
    });
    function up(e) { delete pointers[e.pointerId]; if (Object.keys(pointers).length < 2) pinch = null; }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', function (e) { e.preventDefault(); var p = pos(e); zoomAt(p.x, p.y, e.deltaY < 0 ? 1.25 : 0.8); }, { passive: false });
    cv.addEventListener('dblclick', function (e) { var p = pos(e); zoomAt(p.x, p.y, 2); });
    window.addEventListener('resize', resize);
    if (window.ResizeObserver) { try { new ResizeObserver(function () { resize(); }).observe(host); } catch (e) { } }
  }

  window.rdCityMapInit = function () {
    host = document.getElementById('rdMapCanvasHost');
    if (!host) return;
    if (started) { resize(); return; }
    started = true;
    cv = document.createElement('canvas'); cv.style.display = 'block'; host.appendChild(cv); ctx = cv.getContext('2d');
    bind(); resize();
    var st = document.getElementById('rdMapStatus'); if (st) st.textContent = 'جاري تحميل الخريطة...';
    loadZones();
    Promise.all([getJSON(BASE + 'meta.json'), getJSON(BASE + 'overview.json')]).then(function (res) {
      meta = res[0]; pal = meta.pal; overview = prep(res[1]); ready = true;
      if (st) st.style.display = 'none';
      fit(); resize();
    }).catch(function () { if (st) st.textContent = 'تعذر تحميل الخريطة. تأكد من الاتصال وأعد المحاولة.'; started = false; });
  };
  /* ١٥ ديسمبر: إعادة قياس صلبة — بتقيس بالمستطيل الفعلي، بتثبت مقاس الكانفس بالبكسل
     (مش نسبة مئوية)، وبتحافظ على نفس نقطة العالم في منتصف الشاشة بعد أي تغيير مقاس. */
  window.rdCityMapResizeHard = function () {
    if (!cv || !host) return;
    var r = host.getBoundingClientRect();
    var w = Math.round(r.width), h = Math.round(r.height);
    if (!w || !h) { setTimeout(function () { window.rdCityMapResizeHard(); }, 120); return; }
    var cx = view.x, cy = view.y;                 // نقطة العالم في المنتصف قبل التغيير
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    view.x = cx; view.y = cy;
    clampView(); draw();
  };
  window.rdCityMapZoom = function (f) { zoomAt(host.clientWidth / 2, host.clientHeight / 2, f); };
  window.rdCityMapReset = function () { fit(); };
  window.rdCityMapResize = function () { if (window.rdCityMapResizeHard) window.rdCityMapResizeHard(); else resize(); };
})();
