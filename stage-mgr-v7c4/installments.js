/* "وحدات سكنية بالتقسيط": نظام حجز تديره الإدارة (دخول الإدارة فقط للإضافة). staging فقط. */
(function () {
  'use strict';
  var URL_ = 'https://ddjdejmzuucdbsprigbz.supabase.co', KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE', PHONE = '201112303616';
  var TITLE = '🏢 وحدات سكنية بالتقسيط';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(n) { return (n == null || n === '' || isNaN(n)) ? '-' : Number(n).toLocaleString('en-US'); }
  function num(v) { v = String(v == null ? '' : v).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[,\s]/g, ''); return v === '' || isNaN(v) ? null : Number(v); }
  var C = 'background:#13233b;border:1px solid #c9a24a55;border-radius:16px;padding:14px;margin:10px 0';
  var B = 'background:linear-gradient(90deg,#c9a24a,#e6c36a);color:#0b1626;font-weight:900;border:0;border-radius:12px;padding:10px 16px;cursor:pointer;font-size:14px;text-decoration:none;display:inline-block';
  var B2 = 'background:#1d3354;color:#e6c36a;font-weight:800;border:1px solid #c9a24a66;border-radius:12px;padding:9px 14px;cursor:pointer;font-size:13px;text-decoration:none;display:inline-block';
  var IN = 'width:100%;box-sizing:border-box;background:#0b1626;color:#fff;border:1px solid #c9a24a66;border-radius:10px;padding:10px;font-size:14px;margin:4px 0 8px';
  var N = [], admin = false, tok = null, gid = null, pid = null, E = null, hist = false;
  function root() { var m = document.getElementById('instModal'); if (!m) { m = document.createElement('div'); m.id = 'instModal'; m.style.cssText = 'position:fixed;inset:0;z-index:9986;background:#0b1626;overflow:auto;direction:rtl;color:#fff;display:none'; document.body.appendChild(m); } return m; }
  function shell(h) { var m = root(); var top = m.scrollTop; m.style.display = 'block'; document.body.style.overflow = 'hidden'; m.innerHTML = '<div style="max-width:560px;margin:0 auto;padding:14px 14px 60px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div style="font-weight:900;font-size:19px;color:#e6c36a">' + TITLE + '</div><button onclick="instClose()" style="' + B2 + '">إغلاق ✕</button></div>' + h + '</div>'; m.scrollTop = top; }
  function rpc(fn, body, t) { return fetch(URL_ + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + (t || KEY), 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }); }
  function pushLayer() { if (hist) return; try { history.pushState({ inst: 1 }, '', location.pathname + location.search + '#inst'); hist = true; } catch (e) { } }
  window.instClose = function () { root().style.display = 'none'; document.body.style.overflow = ''; gid = pid = E = null; if (hist) { hist = false; try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) { } } };
  window.instOpen = function () { gid = pid = E = null; load(); pushLayer(); };
  function load() {
    shell('<div style="' + C + '">...</div>');
    Promise.resolve(window.cloudGetToken ? window.cloudGetToken() : null).catch(function () { return null; }).then(function (t) {
      tok = t; admin = !!t && (typeof isAdminMode !== 'undefined' && isAdminMode === true);
      return rpc(admin ? 'admin_inst_list' : 'inst_public', {}, admin ? tok : null);
    }).then(function (r) { N = r || []; draw(); }).catch(function () { shell('<div style="' + C + '">تعذر التحميل، جرّب تاني</div>'); });
  }
  function kids(p, k) { return N.filter(function (x) { return x.parent === p && (!k || x.kind === k); }); }
  function byId(i) { return N.filter(function (x) { return x.id === i; })[0]; }
  function draw() { if (E) return drawForm(); if (pid) return drawProject(); if (gid) return drawGroup(); drawHome(); }
  function sampleBadge(n) { return n && n.sample ? '<span style="background:#7f1d1d;color:#fff;border-radius:8px;padding:2px 8px;font-size:11px;font-weight:900;margin-inline-start:6px">نموذج تجريبي - أرقام وهمية</span>' : ''; }
  function refresh() { return rpc(admin ? 'admin_inst_list' : 'inst_public', {}, admin ? tok : null).then(function (r) { N = r || []; }); }
  function save(id, parent, kind, name, data, active, sort) { return rpc('admin_inst_save', { p_id: id, p_parent: parent, p_kind: kind, p_name: name, p_data: data, p_active: active, p_sort: sort }, tok); }

  /* ---------- الرئيسية: الأقسام الفرعية ---------- */
  function drawHome() {
    var gs = kids(null, 'group'), h = '<div style="color:#cbd5e1;font-size:13px;margin:10px 0">اختار المنطقة، وبعدين المشروع أو العمارة. الحجز بيتم عن طريق الإدارة.</div>';
    if (admin) h += '<button onclick="instGrpEdit(0)" style="' + B + ';width:100%;margin-bottom:6px">+ إضافة منطقة / قسم فرعي</button>';
    h += gs.map(function (g, i) {
      var c = kids(g.id, 'project').length;
      return '<div style="' + C + ';display:flex;align-items:center;gap:8px;' + (g.active === false ? 'opacity:.55' : '') + '"><button onclick="instGo(' + g.id + ')" style="flex:1;background:none;border:0;color:#fff;text-align:right;cursor:pointer;font-weight:900;font-size:15px">📍 ' + esc(g.name) + '<div style="font-weight:400;font-size:12px;color:#cbd5e1;margin-top:2px">' + (c ? c + ' مشروع' : 'قريباً') + (g.active === false ? ' - مخفي' : '') + '</div></button>' +
        (admin ? '<button onclick="instMove(' + g.id + ',-1)" style="' + B2 + '">↑</button><button onclick="instMove(' + g.id + ',1)" style="' + B2 + '">↓</button><button onclick="instGrpEdit(' + g.id + ')" style="' + B2 + '">✎</button>' : '<span style="color:#e6c36a">◀</span>') + '</div>';
    }).join('') || '<div style="' + C + '">لسه مفيش أقسام</div>';
    shell(h);
  }
  window.instGo = function (g) { gid = g; pid = null; draw(); root().scrollTop = 0; };
  window.instBack = function () { if (pid) { pid = null; } else gid = null; draw(); root().scrollTop = 0; };
  window.instGrpEdit = function (id) {
    var g = id ? byId(id) : null, a = g ? prompt('اسم القسم (سيب فاضي واضغط موافق للإلغاء):', g.name) : prompt('اسم المنطقة / القسم الجديد:', '');
    if (a == null) return; a = a.trim(); if (a.length < 2) return;
    var act = g ? g.active : true;
    if (g) { var s = prompt('الإجراء: اكتب 1 للحفظ بالاسم، 2 لإخفاء/إظهار القسم، 3 للحذف نهائي (مع مشاريعه)', '1'); if (s === '2') act = g.active === false; else if (s === '3') { if (!confirm('حذف "' + g.name + '" وكل مشاريعه؟')) return; return rpc('admin_inst_delete', { p_id: g.id }, tok).then(refresh).then(draw).catch(function () { alert('تعذر الحذف'); }); } else if (s !== '1') return; }
    save(g ? g.id : null, null, 'group', a, g ? null : {}, act, g ? g.sort : (N.reduce(function (m, x) { return Math.max(m, x.sort || 0); }, 0) + 1)).then(refresh).then(draw).catch(function () { alert('تعذر الحفظ'); });
  };
  window.instMove = function (id, d) {
    var gs = kids(null, 'group'), i = gs.map(function (x) { return x.id; }).indexOf(id), j = i + d; if (j < 0 || j >= gs.length) return;
    var a = gs[i], b = gs[j], sa = a.sort, sb = b.sort; if (sa === sb) { sa = j; sb = i; }
    Promise.all([save(a.id, null, 'group', a.name, null, null, sb), save(b.id, null, 'group', b.name, null, null, sa)]).then(refresh).then(draw).catch(function () { alert('تعذر الترتيب'); });
  };

  /* ---------- قائمة مشاريع القسم ---------- */
  function drawGroup() {
    var g = byId(gid), ps = kids(gid, 'project'), h = '<div style="display:flex;gap:8px;align-items:center;margin:14px 0"><button onclick="instBack()" style="' + B2 + '">◀ كل الأقسام</button><div style="font-weight:900;font-size:16px">' + esc(g ? g.name : '') + '</div></div>';
    if (admin) h += '<button onclick="instProjEdit(0)" style="' + B + ';width:100%;margin-bottom:6px">+ إضافة مشروع / عمارة / فيلا</button>';
    h += ps.map(function (p) {
      var d = p.data || {}, im = (d.photos || [])[0] || d.plan || '', from = d.price_from || minPrice(d.units), nu = (d.units || []).length;
      return '<button onclick="instProj(' + p.id + ')" style="' + C + ';display:flex;gap:12px;width:100%;text-align:right;color:#fff;cursor:pointer;align-items:center;' + (p.active === false ? 'opacity:.55' : '') + '"><div style="width:76px;height:76px;border-radius:12px;background:#0b1626;flex:none;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:30px">' + (im ? '<img src="' + esc(im) + '" style="width:100%;height:100%;object-fit:cover">' : '🏢') + '</div><div style="flex:1"><div style="font-weight:900">' + esc(p.name) + sampleBadge(p) + '</div><div style="font-size:12px;color:#cbd5e1;margin-top:3px">' + esc(d.type || '') + (nu ? ' • ' + nu + ' وحدة' : '') + (p.active === false ? ' • مخفي' : '') + '</div>' + (from ? '<div style="color:#e6c36a;font-weight:900;margin-top:4px">يبدأ من ' + money(from) + ' ج.م</div>' : '') + '</div></button>';
    }).join('') || '<div style="' + C + ';text-align:center">قريباً، مفيش مشاريع هنا لسه</div>';
    shell(h);
  }
  function minPrice(us) { var m = null; (us || []).forEach(function (u) { if (u.price && (m == null || u.price < m)) m = u.price; }); return m; }
  window.instProj = function (id) { pid = id; draw(); root().scrollTop = 0; };

  /* ---------- صفحة المشروع ---------- */
  function table(rows) { rows = (rows || []).filter(function (r) { return r && (r[0] || r[1]); }); if (!rows.length) return ''; return '<table style="width:100%;border-collapse:collapse;font-size:13px">' + rows.map(function (r, i) { return '<tr style="background:' + (i % 2 ? '#0f1d33' : '#162a47') + '"><td style="padding:8px 10px;color:#cbd5e1;width:42%">' + esc(r[0]) + '</td><td style="padding:8px 10px;font-weight:800">' + esc(r[1]) + '</td></tr>'; }).join('') + '</table>'; }
  function video(v) {
    var u = String(v.u || '').trim(); if (!u) return '<div style="color:#94a3b8;font-size:12px">(الفيديو هيتضاف هنا)</div>'; var m;
    if ((m = /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/.exec(u))) return '<iframe src="https://www.youtube.com/embed/' + m[1] + '" allowfullscreen style="width:100%;aspect-ratio:16/9;border:0;border-radius:12px"></iframe>';
    if (/\.(mp4|webm)(\?|$)/i.test(u)) return '<video controls playsinline src="' + esc(u) + '" style="width:100%;border-radius:12px;background:#000"></video>';
    if (/^https?:\/\//i.test(u)) return '<a href="' + esc(u) + '" target="_blank" rel="noopener" style="' + B2 + '">▶ شغّل الفيديو</a>';
    return '';
  }
  function unitHtml(p, u, i) {
    var d = p.data || {}, ppm = u.ppm || (u.price && u.area ? Math.round(u.price / u.area) : null), fq = d.freq || 'شهري';
    var h = '<div style="' + C + '"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div style="font-weight:900;font-size:15px">' + esc(u.no || ('وحدة ' + (i + 1))) + '</div><div style="color:#e6c36a;font-weight:900">' + money(u.price) + ' ج.م</div></div>' +
      table([['المساحة الكلية', u.area ? u.area + ' م²' : ''], ['الدور', u.floor], ['سعر المتر', ppm ? money(ppm) + ' ج.م' : ''], ['المقدم', (u.down_amt ? money(u.down_amt) + ' ج.م' : '') + (u.down_pct ? ' (' + u.down_pct + '%)' : '')], ['المميزات', u.features]]);
    if ((u.plans || []).length) h += '<div style="margin-top:8px;font-weight:900;font-size:13px;color:#e6c36a">خطط التقسيط (القسط ' + esc(fq) + ')</div><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">' + u.plans.map(function (x) { return '<div style="background:#0b1626;border:1px solid #c9a24a66;border-radius:10px;padding:6px 10px;font-size:13px"><b>' + esc(x.y) + ' سنين</b> ← ' + money(x.v) + ' ج.م</div>'; }).join('') + '</div>';
    h += '<button onclick="instReserve(' + p.id + ',' + i + ')" style="' + B + ';width:100%;margin-top:10px">📩 طلب حجز الوحدة</button></div>';
    return h;
  }
  function drawProject() {
    var p = byId(pid), g = p && byId(p.parent); if (!p) { pid = null; return draw(); }
    var d = p.data || {}, h = '<div style="display:flex;gap:8px;align-items:center;margin:14px 0"><button onclick="instBack()" style="' + B2 + '">◀ ' + esc(g ? g.name : 'رجوع') + '</button>' + (admin ? '<button onclick="instProjEdit(' + p.id + ')" style="' + B2 + '">✎ تعديل</button>' : '') + '</div>';
    h += '<div style="font-weight:900;font-size:19px">' + esc(p.name) + '</div><div style="margin:4px 0">' + sampleBadge(p) + '</div>';
    if (p.sample) h += '<div style="background:#7f1d1d33;border:1px solid #ef4444;border-radius:12px;padding:8px 10px;font-size:12px;margin:8px 0">ده نموذج للمراجعة بس. كل الأسعار والمساحات والأرقام وهمية.</div>';
    if ((d.photos || []).length) h += '<div style="display:flex;gap:8px;overflow-x:auto;margin:8px 0">' + d.photos.map(function (s, i) { return '<img onclick="instZoom(' + p.id + ',' + i + ')" src="' + esc(s) + '" style="height:180px;border-radius:12px;flex:none;cursor:pointer">'; }).join('') + '</div>';
    if (d.summary) h += '<div style="color:#e2e8f0;font-size:14px;margin:8px 0;line-height:1.7">' + esc(d.summary) + '</div>';
    var from = d.price_from || minPrice(d.units); if (from) h += '<div style="' + C + ';display:flex;justify-content:space-between"><span>السعر يبدأ من</span><b style="color:#e6c36a;font-size:17px">' + money(from) + ' ج.م</b></div>';
    if (table(d.rows)) h += '<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px">📋 تفاصيل المشروع</div>' + table(d.rows) + '</div>';
    if (table(d.plot) || d.plan) h += '<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px">📐 تفاصيل القطعة والمخطط</div>' + table(d.plot) + (d.plan ? '<img onclick="instZoom(' + p.id + ',-1)" src="' + esc(d.plan) + '" style="width:100%;border-radius:12px;margin-top:8px;cursor:pointer">' : '') + '</div>';
    (d.videos || []).forEach(function (v) { if (v.u || admin || p.sample) h += '<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px">🎬 ' + esc(v.t || 'فيديو القطعة') + '</div>' + video(v) + '</div>'; });
    h += '<div style="font-weight:900;font-size:16px;margin:14px 0 4px">🏠 الوحدات المتاحة (' + (d.units || []).length + ')</div>' + ((d.units || []).map(function (u, i) { return unitHtml(p, u, i); }).join('') || '<div style="' + C + '">هتتضاف قريباً</div>');
    h += '<div style="font-size:11px;color:#94a3b8;margin-top:10px">الأسعار والأقساط استرشادية وتخضع لتأكيد الإدارة وقت الحجز.</div>';
    shell(h);
  }
  window.instZoom = function (id, i) { var p = byId(id), s = i < 0 ? (p.data || {}).plan : ((p.data || {}).photos || [])[i]; if (!s) return; var z = document.createElement('div'); z.style.cssText = 'position:fixed;inset:0;z-index:9990;background:#000e;display:flex;align-items:center;justify-content:center'; z.onclick = function () { z.remove(); }; z.innerHTML = '<img src="' + esc(s) + '" style="max-width:100%;max-height:100%">'; document.body.appendChild(z); };
  window.instReserve = function (id, i) {
    var p = byId(id), g = byId(p.parent), u = (p.data.units || [])[i] || {};
    var t = 'طلب حجز وحدة بالتقسيط\nالمنطقة: ' + (g ? g.name : '') + '\nالمشروع: ' + p.name + '\nالوحدة: ' + (u.no || '') + (u.area ? ' (' + u.area + ' م²)' : '') + '\nالاسم:\nرقم التليفون:';
    window.open('https://wa.me/' + PHONE + '?text=' + encodeURIComponent(t), '_blank');
  };

  /* ---------- نموذج الإدارة ---------- */
  function ev(i) { var e = document.getElementById(i); return e ? e.value : ''; }
  function collect() {
    if (!E) return; var d = E.data;
    E.name = ev('ipName'); E.parent = Number(ev('ipGrp')) || E.parent; d.type = ev('ipType'); d.freq = ev('ipFreq'); d.price_from = num(ev('ipFrom')); d.summary = ev('ipSum'); E.active = ev('ipAct') !== '0';
    d.rows = d.rows.map(function (r, i) { return [ev('ipR' + i + 'a'), ev('ipR' + i + 'b')]; });
    d.plot = d.plot.map(function (r, i) { return [ev('ipP' + i + 'a'), ev('ipP' + i + 'b')]; });
    d.videos = d.videos.map(function (v, i) { return { t: ev('ipV' + i + 't'), u: ev('ipV' + i + 'u') }; });
    d.units = d.units.map(function (u, i) {
      var o = { no: ev('iu' + i + 'no'), area: num(ev('iu' + i + 'ar')), floor: ev('iu' + i + 'fl'), features: ev('iu' + i + 'ft'), price: num(ev('iu' + i + 'pr')), down_amt: num(ev('iu' + i + 'da')), down_pct: num(ev('iu' + i + 'dp')), plans: [] };
      (u.plans || []).forEach(function (x, j) { o.plans.push({ y: num(ev('iu' + i + 'y' + j)), v: num(ev('iu' + i + 'v' + j)) }); });
      return o;
    });
  }
  window.instProjEdit = function (id) {
    var p = id ? byId(id) : null;
    E = p ? JSON.parse(JSON.stringify(p)) : { id: null, parent: gid, kind: 'project', name: '', active: true, data: { type: 'عمارة', freq: 'شهري', rows: [['', '']], plot: [['', '']], videos: [{ t: 'فيديو القطعة', u: '' }], photos: [], plan: '', units: [] } };
    var d = E.data; d.rows = d.rows || [['', '']]; d.plot = d.plot || [['', '']]; d.videos = d.videos || []; d.photos = d.photos || []; d.units = d.units || []; draw(); root().scrollTop = 0;
  };
  function f(label, id, val, ph, type) { return '<label style="font-size:12px;color:#cbd5e1">' + label + '</label><input id="' + id + '" value="' + esc(val) + '" placeholder="' + esc(ph || '') + '" inputmode="' + (type || 'text') + '" style="' + IN + '">'; }
  function drawForm() {
    var d = E.data, gs = kids(null, 'group'), h = '<div style="display:flex;gap:8px;align-items:center;margin:14px 0"><div style="font-weight:900;font-size:16px;flex:1">' + (E.id ? 'تعديل مشروع' : 'إضافة مشروع') + '</div></div><div style="' + C + '">';
    h += f('اسم المشروع / العمارة *', 'ipName', E.name, 'مثال: عمارة ...');
    h += '<label style="font-size:12px;color:#cbd5e1">القسم (المنطقة)</label><select id="ipGrp" style="' + IN + '">' + gs.map(function (g) { return '<option value="' + g.id + '"' + (g.id === E.parent ? ' selected' : '') + '>' + esc(g.name) + '</option>'; }).join('') + '</select>';
    h += '<label style="font-size:12px;color:#cbd5e1">النوع</label><select id="ipType" style="' + IN + '">' + ['عمارة', 'فيلا', 'مجموعة فيلات'].map(function (t) { return '<option' + (d.type === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select>';
    h += '<label style="font-size:12px;color:#cbd5e1">نظام القسط</label><select id="ipFreq" style="' + IN + '">' + ['شهري', 'ربع سنوي', 'نصف سنوي', 'سنوي'].map(function (t) { return '<option' + (d.freq === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select>';
    h += f('السعر يبدأ من (اختياري، بيتحسب من أقل وحدة)', 'ipFrom', d.price_from || '', '', 'numeric') + '<label style="font-size:12px;color:#cbd5e1">نبذة</label><textarea id="ipSum" rows="3" style="' + IN + '">' + esc(d.summary || '') + '</textarea>';
    h += '<label style="font-size:12px;color:#cbd5e1">الحالة</label><select id="ipAct" style="' + IN + '"><option value="1">ظاهر للجمهور</option><option value="0"' + (E.active === false ? ' selected' : '') + '>مخفي</option></select></div>';
    h += '<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px">📋 جدول تفاصيل المشروع</div>' + d.rows.map(function (r, i) { return '<div style="display:flex;gap:6px"><input id="ipR' + i + 'a" value="' + esc(r[0]) + '" placeholder="البند" style="' + IN + '"><input id="ipR' + i + 'b" value="' + esc(r[1]) + '" placeholder="القيمة" style="' + IN + '"><button onclick="instDel(\'rows\',' + i + ')" style="' + B2 + ';height:42px;margin-top:4px">✕</button></div>'; }).join('') + '<button onclick="instAdd(\'rows\')" style="' + B2 + '">+ بند</button></div>';
    h += '<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px">📐 تفاصيل القطعة</div>' + d.plot.map(function (r, i) { return '<div style="display:flex;gap:6px"><input id="ipP' + i + 'a" value="' + esc(r[0]) + '" placeholder="البند" style="' + IN + '"><input id="ipP' + i + 'b" value="' + esc(r[1]) + '" placeholder="القيمة" style="' + IN + '"><button onclick="instDel(\'plot\',' + i + ')" style="' + B2 + ';height:42px;margin-top:4px">✕</button></div>'; }).join('') + '<button onclick="instAdd(\'plot\')" style="' + B2 + '">+ بند</button>' +
      '<div style="margin-top:10px;font-weight:800;font-size:13px">صورة المخطط / النموذج</div>' + (d.plan ? '<img src="' + esc(d.plan) + '" style="width:100%;border-radius:10px;margin:6px 0"><button onclick="instPlanDel()" style="' + B2 + '">حذف الصورة</button>' : '<input type="file" accept="image/*" onchange="instPic(this,\'plan\')" style="color:#cbd5e1;margin:6px 0">') + '</div>';
    h += '<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px">🖼 صور المشروع</div><div style="display:flex;gap:6px;flex-wrap:wrap">' + d.photos.map(function (s, i) { return '<div style="position:relative"><img src="' + esc(s) + '" style="width:80px;height:80px;object-fit:cover;border-radius:8px"><button onclick="instDel(\'photos\',' + i + ')" style="position:absolute;top:2px;left:2px;background:#000a;color:#fff;border:0;border-radius:6px">✕</button></div>'; }).join('') + '</div><input type="file" accept="image/*" multiple onchange="instPic(this,\'photos\')" style="color:#cbd5e1;margin-top:8px"></div>';
    h += '<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px">🎬 فيديو لكل قطعة (لينك يوتيوب أو ملف mp4)</div>' + d.videos.map(function (v, i) { return '<div style="display:flex;gap:6px"><input id="ipV' + i + 't" value="' + esc(v.t) + '" placeholder="اسم الفيديو / رقم القطعة" style="' + IN + '"><input id="ipV' + i + 'u" value="' + esc(v.u) + '" placeholder="https://..." style="' + IN + ';direction:ltr"><button onclick="instDel(\'videos\',' + i + ')" style="' + B2 + ';height:42px;margin-top:4px">✕</button></div>'; }).join('') + '<button onclick="instAdd(\'videos\')" style="' + B2 + '">+ فيديو</button></div>';
    h += '<div style="font-weight:900;font-size:16px;margin:14px 0 4px">🏠 الوحدات</div>' + d.units.map(function (u, i) {
      return '<div style="' + C + '"><div style="display:flex;justify-content:space-between"><b>وحدة ' + (i + 1) + '</b><button onclick="instDel(\'units\',' + i + ')" style="' + B2 + '">حذف الوحدة</button></div>' + f('اسم / رقم الوحدة', 'iu' + i + 'no', u.no) + f('المساحة الكلية (م²)', 'iu' + i + 'ar', u.area || '', '', 'numeric') + f('الدور', 'iu' + i + 'fl', u.floor) + f('المميزات', 'iu' + i + 'ft', u.features) + f('السعر الكلي (ج.م)', 'iu' + i + 'pr', u.price || '', '', 'numeric') +
        '<div style="display:flex;gap:6px"><div style="flex:1">' + f('المقدم (ج.م)', 'iu' + i + 'da', u.down_amt || '', '', 'numeric') + '</div><div style="flex:1">' + f('المقدم %', 'iu' + i + 'dp', u.down_pct || '', '', 'numeric') + '</div></div><div style="font-size:11px;color:#94a3b8;margin:-4px 0 6px">اكتب واحد منهم والتاني بيتحسب لوحده. سعر المتر بيتحسب لوحده.</div>' +
        '<div style="font-weight:800;font-size:13px">خطط التقسيط</div>' + (u.plans || []).map(function (x, j) { return '<div style="display:flex;gap:6px"><input id="iu' + i + 'y' + j + '" value="' + esc(x.y == null ? '' : x.y) + '" placeholder="عدد السنين" inputmode="numeric" style="' + IN + '"><input id="iu' + i + 'v' + j + '" value="' + esc(x.v == null ? '' : x.v) + '" placeholder="قيمة القسط" inputmode="numeric" style="' + IN + '"><button onclick="instDelPlan(' + i + ',' + j + ')" style="' + B2 + ';height:42px;margin-top:4px">✕</button></div>'; }).join('') + '<button onclick="instAddPlan(' + i + ')" style="' + B2 + '">+ خطة تقسيط</button></div>';
    }).join('') + '<button onclick="instAdd(\'units\')" style="' + B2 + ';width:100%">+ إضافة وحدة</button>';
    h += '<div id="ipErr" style="color:#fca5a5;font-size:13px;margin-top:8px"></div><div style="display:flex;gap:8px;margin-top:12px"><button onclick="instSave()" style="' + B + ';flex:1">حفظ</button><button onclick="instCancel()" style="' + B2 + '">إلغاء</button>' + (E.id ? '<button onclick="instProjDel()" style="' + B2 + ';color:#fca5a5">حذف</button>' : '') + '</div>';
    shell(h);
  }
  window.instAdd = function (k) { collect(); var d = E.data; if (k === 'rows' || k === 'plot') d[k].push(['', '']); else if (k === 'videos') d.videos.push({ t: '', u: '' }); else if (k === 'units') d.units.push({ no: '', plans: [{ y: 3, v: null }] }); draw(); };
  window.instDel = function (k, i) { collect(); E.data[k].splice(i, 1); draw(); };
  window.instAddPlan = function (i) { collect(); E.data.units[i].plans.push({ y: null, v: null }); draw(); };
  window.instDelPlan = function (i, j) { collect(); E.data.units[i].plans.splice(j, 1); draw(); };
  window.instPlanDel = function () { collect(); E.data.plan = ''; draw(); };
  function shrink(file) { return new Promise(function (ok) { var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () { var s = Math.min(1, 1000 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.72)); }; im.onerror = function () { ok(null); }; im.src = r.result; }; r.readAsDataURL(file); }); }
  window.instPic = function (inp, k) { collect(); var fs = Array.prototype.slice.call(inp.files || []).slice(0, 8); Promise.all(fs.map(shrink)).then(function (a) { a = a.filter(Boolean); if (k === 'plan') E.data.plan = a[0] || ''; else E.data.photos = E.data.photos.concat(a).slice(0, 12); draw(); }); };
  window.instCancel = function () { E = null; draw(); };
  window.instSave = function () {
    collect(); var d = E.data, err = document.getElementById('ipErr');
    if ((E.name || '').trim().length < 2) { err.textContent = 'اكتب اسم المشروع'; return; }
    d.rows = d.rows.filter(function (r) { return r[0] || r[1]; }); d.plot = d.plot.filter(function (r) { return r[0] || r[1]; }); d.videos = d.videos.filter(function (v) { return v.u || v.t; });
    d.units = d.units.filter(function (u) { return u.no || u.price || u.area; });
    d.units.forEach(function (u) {
      if (u.price && u.area) u.ppm = Math.round(u.price / u.area); else delete u.ppm;
      if (u.price && u.down_amt && !u.down_pct) u.down_pct = Math.round(u.down_amt / u.price * 1000) / 10;
      else if (u.price && u.down_pct && !u.down_amt) u.down_amt = Math.round(u.price * u.down_pct / 100);
      u.plans = (u.plans || []).filter(function (x) { return x.y && x.v; });
    });
    save(E.id, E.parent, 'project', E.name, d, E.active, E.id ? (byId(E.id) || {}).sort : (N.length + 1)).then(function (r) { gid = E.parent; E = null; pid = r && r.id || null; return refresh(); }).then(draw).catch(function () { err.textContent = 'تعذر الحفظ (تأكد إنك داخل أدمن)'; });
  };
  window.instProjDel = function () { if (!confirm('حذف المشروع نهائياً؟')) return; var i = E.id; rpc('admin_inst_delete', { p_id: i }, tok).then(function () { E = null; pid = null; return refresh(); }).then(draw).catch(function () { alert('تعذر الحذف'); }); };

  /* ---------- زر في القائمة الجانبية ---------- */
  (function btn() {
    function add() {
      if (document.getElementById('instBtn')) return true;
      var anchor = document.getElementById('wsBtn') || document.querySelector('#flexibleMenuDrawer button[onclick*="selectSectionFromDrawer(\'factories\')"]'); if (!anchor) return false;
      var b = document.createElement('button'); b.id = 'instBtn'; b.type = 'button'; b.className = 'bg-navy-800 hover:bg-gold-500 hover:text-navy-950 text-white px-3 py-2.5 rounded-xl flex items-center gap-2 transition cursor-pointer';
      b.onclick = function () { try { if (typeof toggleFlexibleMenuDrawer === 'function') toggleFlexibleMenuDrawer(); } catch (e) { } window.instOpen(); };
      b.innerHTML = '<span>🏢</span> وحدات سكنية بالتقسيط'; anchor.insertAdjacentElement('afterend', b); return true;
    }
    var n = 0, t = setInterval(function () { if (add() || ++n > 40) clearInterval(t); }, 300);
  })();
  window.addEventListener('popstate', function () { if (hist && document.getElementById('instModal') && root().style.display !== 'none') { hist = false; root().style.display = 'none'; document.body.style.overflow = ''; } });
})();
