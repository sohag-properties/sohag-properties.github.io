/* "وحدات سكنية بالتقسيط": نظام حجز تديره الإدارة (دخول الإدارة فقط للإضافة). staging فقط. */
(function () {
  'use strict';
  var URL_ = 'https://ddjdejmzuucdbsprigbz.supabase.co', KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE', PHONE = '201112303616';
  var TITLE = '<i class="fa-solid fa-building" aria-hidden="true"></i> وحدات سكنية بالتقسيط';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(n) { return (n == null || n === '' || isNaN(n)) ? '-' : Number(n).toLocaleString('en-US'); }
  function num(v) { v = String(v == null ? '' : v).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[,\s]/g, ''); return v === '' || isNaN(v) ? null : Number(v); }
  var C = 'background:#13233b;border:1px solid #c9a24a55;border-radius:16px;padding:14px;margin:10px 0';
  var B = 'background:linear-gradient(90deg,#c9a24a,#e6c36a);color:#0b1626;font-weight:900;border:0;border-radius:12px;padding:10px 16px;cursor:pointer;font-size:14px;text-decoration:none;display:inline-block';
  var B2 = 'background:#1d3354;color:#e6c36a;font-weight:800;border:1px solid #c9a24a66;border-radius:12px;padding:9px 14px;cursor:pointer;font-size:13px;text-decoration:none;display:inline-block';
  var IN = 'width:100%;box-sizing:border-box;background:#0b1626;color:#fff;border:1px solid #c9a24a66;border-radius:10px;padding:10px;font-size:14px;margin:4px 0 8px';
  var ZS = [], lastVK = null, lastNav = false, PV = /[?&]instpreview=1/.test(location.search), PVW = 0;
  if (PV) setTimeout(function () { try { window.instOpen(); } catch (e) {} }, 2500);
  function zref(s) { ZS.push(s); return ZS.length - 1; }
  window.instZ = function (i) { var s = ZS[i]; if (!s) return; var z = document.createElement('div'); z.id = 'instZoom'; try { history.pushState({ inst: 1, d: dep() + 1, g: gid, p: pid, f: 'z' }, '', location.href); } catch (e) { } z.style.cssText = 'position:fixed;inset:0;z-index:9990;background:#000e;display:flex;align-items:center;justify-content:center'; z.onclick = function () { try { history.back(); } catch (e) { z.remove(); } }; z.innerHTML = '<div style="position:absolute;top:12px;left:12px;background:#0b1626;color:#e6c36a;border:1px solid #c9a24a;border-radius:10px;padding:6px 12px;font-weight:900">✕ رجوع</div><img src="' + esc(s) + '" style="max-width:100%;max-height:100%;background:#fff">'; document.body.appendChild(z); };
  (function css() { var st = document.createElement('style'); st.textContent = '@keyframes instUp{from{opacity:0;transform:translateY(38px) scale(.96)}to{opacity:1;transform:none}}@keyframes instPop{from{opacity:0;transform:scale(.4)}60%{transform:scale(1.12)}to{opacity:1;transform:none}}@keyframes instSlide{from{opacity:0;transform:translateX(-40px)}to{opacity:1;transform:none}}@keyframes instGlow{0%,100%{box-shadow:0 0 0 0 #c9a24a00}50%{box-shadow:0 0 14px 2px #c9a24a66}}.ia{opacity:0;animation:instUp .95s cubic-bezier(.2,.8,.2,1) forwards;animation-delay:calc(var(--i,0)*110ms)}.iap{opacity:0;animation:instPop .7s ease-out forwards;animation-delay:calc(var(--i,0)*35ms + 250ms)}.ias{opacity:0;animation:instSlide .9s ease-out forwards;animation-delay:calc(var(--i,0)*90ms)}.iar{opacity:0;transform:translateY(30px);transition:opacity .95s ease,transform .95s cubic-bezier(.22,.8,.2,1)}.iar.in{opacity:1;transform:none}.iag{animation:instGlow 2.6s ease-in-out infinite}@keyframes instEnter{0%{opacity:0;transform:scale(.45) translateY(30px) rotate(-8deg)}60%{opacity:1;transform:scale(1.07) rotate(2deg)}100%{opacity:1;transform:none}}@keyframes instRing{0%{box-shadow:0 0 0 0 #e6c36a99}100%{box-shadow:0 0 0 26px #e6c36a00}}.ien{animation:instEnter 1.1s cubic-bezier(.2,.8,.25,1) both,instRing 1.6s ease-out .9s 1}@media (prefers-reduced-motion:reduce){.ien{animation:none}.ia,.iap,.ias{animation:none;opacity:1}.iar{opacity:1;transform:none;transition:none}.iag{animation:none}}'; document.head.appendChild(st); })();
  function reveal() {
    var m = root(), els = [].slice.call(m.querySelectorAll('.iar'));
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var k = 0, io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { var e = x.target; e.style.transitionDelay = (Math.min(k++, 5) * 110) + 'ms'; e.classList.add('in'); io.unobserve(e); setTimeout(function () { e.style.transitionDelay = ''; }, 1600); } }); setTimeout(function () { k = 0; }, 700); }, { root: m, threshold: 0, rootMargin: '0px 0px -3% 0px' });
    requestAnimationFrame(function () { requestAnimationFrame(function () { els.forEach(function (e) { io.observe(e); }); }); });
    setTimeout(function () { els.forEach(function (e) { if (!e.classList.contains('in')) { var r = e.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) e.classList.add('in'); } }); }, 2500);
  }
  function AI(i, c) { return ' class="' + (c || 'ia') + '" style="--i:' + Math.min(i, 14) + ';'; }
  var N = [], admin = false, tok = null, gid = null, pid = null, uid = null, E = null;
  function root() { var m = document.getElementById('instModal'); if (!m) { m = document.createElement('div'); m.id = 'instModal'; m.style.cssText = 'position:fixed;inset:0;z-index:9986;background:#0b1626;overflow:auto;direction:rtl;color:#fff;display:none'; document.body.appendChild(m); } return m; }
  function shell(h, o) { o = o || {}; var m = root(); var top = m.scrollTop; m.style.display = 'block'; document.body.style.overflow = 'hidden'; var vk = [gid, pid, uid, E ? 'e' : '', RQ ? 'r' : ''].join('/'), nav = vk !== lastVK; lastVK = vk; lastNav = nav; m.innerHTML = '<div' + (nav ? ' class="ia" style="--i:0;max-width:1000px;margin:0 auto;padding:14px 14px 60px"' : ' style="max-width:1000px;margin:0 auto;padding:14px 14px 60px"') + '><div style="display:flex;justify-content:' + (o.notitle ? 'flex-end' : 'space-between') + ';align-items:center;gap:8px">' + (o.notitle ? '' : '<div style="font-weight:900;font-size:19px;color:#e6c36a">' + TITLE + '</div>') + '<button onclick="instClose()" style="' + B2 + '">إغلاق ✕</button></div>' + (o.wide ? h : '<div style="max-width:620px;margin:0 auto">' + h + '</div>') + '</div>'; m.scrollTop = top; reveal(); }
  function rpc(fn, body, t) { return fetch(URL_ + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + (t || KEY), 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }); }
  function base() { return location.pathname + location.search; }
  function modalOpen() { var m = document.getElementById('instModal'); return !!m && m.style.display !== 'none' && m.style.display !== ''; }
  function dep() { return history.state && history.state.inst ? (history.state.d || 1) : 0; }
  function push(f) { try { history.pushState({ inst: 1, d: dep() + 1, g: gid, p: pid, u: uid, f: f || null }, '', base() + '#inst/' + (gid || 0) + '/' + (pid || 0) + (f ? '/' + f : '')); } catch (e) { } }
  function hideModal() { var m = root(); m.style.display = 'none'; document.body.style.overflow = ''; gid = pid = uid = E = RQ = null; var z = document.getElementById('instZoom'); if (z) z.remove(); try { if (/#inst/.test(location.hash)) history.replaceState(history.state, '', base()); } catch (e) { } }
  var closing = false;
  window.instClose = function () { if (!modalOpen()) return; var d = dep(); hideModal(); if (d) { closing = true; try { history.go(-d); } catch (e) { closing = false; } } };
  window.instOpen = function () { gid = pid = uid = E = RQ = null; load(); push(); };
  window.__instBack = function () {
    if (closing) { closing = false; return true; }
    var z = document.getElementById('instZoom'); if (z) { z.remove(); return true; }
    var st = history.state, open = modalOpen();
    if (st && st.inst) {
      gid = st.g || null; pid = st.p || null; uid = st.u == null ? null : st.u; RQ = null;
      if (!open) { load(); return true; }
      if (st.f === 'e' && E) { draw(); return true; }
      if (st.f === 'q') { renderReqs(); return true; }
      E = null; draw(); root().scrollTop = 0; return true;
    }
    if (open) { hideModal(); return true; }
    return false;
  };
  function load() {
    shell('<div style="' + C + '">...</div>');
    Promise.resolve(window.cloudGetToken ? window.cloudGetToken() : null).catch(function () { return null; }).then(function (t) {
      tok = t; admin = !!t && (typeof isAdminMode !== 'undefined' && isAdminMode === true);
      if (PV) {
        admin = false;
        if (!t) { PVW = 1; shell('<div style="' + C + ';text-align:center;margin-top:30px"><div style="font-weight:900;margin-bottom:8px">معاينة الإدارة (شكل الزبون)</div><div style="font-size:13px;color:#cbd5e1;margin-bottom:12px">اكتب كلمة سر الإدارة لعرض المشروع المخفي كما يراه الزبون. المشروع يفضل مخفي عن الجمهور.</div><button onclick="instPvLogin()" style="' + B + '">دخول المعاينة</button></div>'); return 'stop'; }
        return rpc('admin_inst_list', {}, tok).then(function (r) { return (r || []).filter(function (x) { return !x.sample; }).map(function (x) { x.active = true; return x; }); });
      }
      return rpc(admin ? 'admin_inst_list' : 'inst_public', {}, admin ? tok : null);
    }).then(function (r) { if (r === 'stop') return 'stop'; N = r || []; if (PV && !pid) { var q19 = byId(19); if (q19) { gid = q19.parent; pid = 19; } } return loadReqs(); }).then(function (z) { if (z === 'stop') return; return z; }).then(function () { if (!PVW) draw(); PVW = 0; }).catch(function () { shell('<div style="' + C + '">تعذر التحميل، جرّب تاني</div>'); });
  }
  window.instPvLogin = function () { try { window.showCloudLogin(); var f = setInterval(function () { var ok = false; try { ok = cloudHasSession(); } catch (e) {} if (ok) { clearInterval(f); load(); } }, 700); setTimeout(function () { clearInterval(f); }, 120000); } catch (e) { alert('تعذر فتح تسجيل الدخول'); } };
  function kids(p, k) { return N.filter(function (x) { return x.parent === p && (!k || x.kind === k); }); }
  function byId(i) { return N.filter(function (x) { return x.id === i; })[0]; }
  function draw() { if (E) return drawForm(); if (pid && uid != null) return drawUnit(); if (pid) return drawProject(); drawBrowse(); }
  function sampleBadge(n) { return n && n.sample ? '<span style="background:#7f1d1d;color:#fff;border-radius:8px;padding:2px 8px;font-size:11px;font-weight:900;margin-inline-start:6px">نموذج تجريبي - أرقام وهمية</span>' : ''; }
  function refresh() { return rpc(admin ? 'admin_inst_list' : 'inst_public', {}, admin ? tok : null).then(function (r) { N = r || []; }); }
  function save(id, parent, kind, name, data, active, sort) { return rpc('admin_inst_save', { p_id: id, p_parent: parent, p_kind: kind, p_name: name, p_data: data, p_active: active, p_sort: sort }, tok); }

  /* ---------- الرئيسية: الأقسام الفرعية ---------- */
  var S1 = 'padding:5px 9px;font-size:12px';
  function bdg(t, c) { return '<span style="background:' + c + ';color:#fff;border-radius:8px;padding:2px 7px;font-size:10px;font-weight:900;margin-inline-end:4px;display:inline-block;margin-top:3px">' + t + '</span>'; }
  function projCard(p, i) {
    var d = p.data || {}, im = (d.facade || [])[0] || '', from = minPrice(d.units) || d.price_from, c = cnt(d.units), nu = (d.units || []).length, g = byId(p.parent), bd = '';
    if (d.frozen) bd += bdg('❄ مجمّد', '#0284c7'); if (p.active === false) bd += bdg('مخفي', '#d97706'); if (p.sample) bd += bdg('نموذج تجريبي - أرقام وهمية', '#7f1d1d');
    return '<div class="iar" style="display:flex;flex-direction:column;align-items:center;' + (p.active === false ? 'opacity:.7;' : '') + '">' +
      '<div style="width:116px;height:116px;border-radius:50%;border:3px solid #c9a24a;box-shadow:0 6px 18px #0008;overflow:hidden;background:linear-gradient(135deg,#0b1626,#1d3354);display:flex;align-items:center;justify-content:center;font-size:44px;position:relative;z-index:1;margin-bottom:-26px">' + (im ? '<img src="' + esc(im) + '" style="width:100%;height:100%;object-fit:cover">' : '<i class="fa-solid fa-building" aria-hidden="true"></i>') + (d.frozen ? '<div style="position:absolute;inset:0;background:#0c4a6e77;display:flex;align-items:center;justify-content:center;font-size:30px">❄</div>' : '') + '</div>' +
      '<div style="width:100%;background:#13233b;border:1px solid #c9a24a55;border-radius:16px;overflow:hidden">' +
      '<button onclick="instProj(' + p.id + ')" style="background:none;border:0;padding:32px 10px 10px;color:#fff;width:100%;text-align:center;cursor:pointer;font-family:inherit"><div style="font-weight:900;font-size:14px;line-height:1.5">' + esc(p.name) + '</div><div style="font-size:11px;color:#cbd5e1;margin-top:3px">' + (g ? esc(g.name) + ' • ' : '') + (nu ? nu + ' وحدة (متاح ' + c.available + ')' : 'قريباً') + '</div>' + (from ? '<div style="color:#e6c36a;font-weight:900;font-size:13px;margin-top:4px">يبدأ من ' + money(from) + ' ج.م</div>' : '') + (bd ? '<div>' + bd + '</div>' : '') + '<div style="margin-top:6px;color:#4ade80;font-size:11px;font-weight:800">اضغط للدخول ◀</div></button>' +
      (admin ? '<div style="display:flex;gap:4px;padding:0 8px 8px;flex-wrap:wrap;justify-content:center"><button onclick="instCardAct(' + p.id + ',\'edit\')" style="' + B2 + ';' + S1 + '">✎ تعديل</button><button onclick="instCardAct(' + p.id + ',\'freeze\')" style="' + B2 + ';' + S1 + '">' + (d.frozen ? '☀ فك التجميد' : '❄ تجميد') + '</button><button onclick="instCardAct(' + p.id + ',\'hide\')" style="' + B2 + ';' + S1 + '">' + (p.active === false ? '<i class="fa-solid fa-eye" aria-hidden="true"></i> إظهار' : '🙈 إخفاء') + '</button><button onclick="instCardAct(' + p.id + ',\'del\')" style="' + B2 + ';' + S1 + ';color:#fca5a5">🗑 حذف</button></div>' : '') + '</div></div>';
  }
  window.instCardAct = function (id, a) {
    var p = byId(id); if (!p) return;
    if (a === 'edit') return instProjEdit(id);
    if (a === 'freeze') { var d = JSON.parse(JSON.stringify(p.data || {})); d.frozen = !d.frozen; return upd(p, d, null); }
    if (a === 'hide') return save(p.id, null, 'project', p.name, null, p.active === false, null).then(refresh).then(draw).catch(function () { alert('تعذر التنفيذ'); });
    if (a === 'del') { if (!confirm('حذف المشروع "' + p.name + '" بكل وحداته نهائياً؟')) return; rpc('admin_inst_delete', { p_id: p.id }, tok).then(refresh).then(draw).catch(function () { alert('تعذر الحذف'); }); }
  };
  function drawBrowse() {
    var gs = kids(null, 'group'), ps = gid ? kids(gid, 'project') : N.filter(function (x) { return x.kind === 'project';
    }), g = gid ? byId(gid) : null, h = '';
    if (!admin) gs = gs.filter(function (x) { return kids(x.id, 'project').length > 0 || kids(x.id, 'group').some(function (g) { return kids(g.id, 'project').length > 0; }); });
    h += '<div style="display:flex;flex-direction:column;align-items:center;margin:6px 0 14px"><div class="iap" style="--i:0;width:96px;height:96px;border-radius:50%;background:radial-gradient(circle at 30% 28%,#f3d98a,#a8801f);box-shadow:0 0 0 4px #0b1626,0 0 0 7px #c9a24a,0 10px 30px #c9a24a55;display:flex;align-items:center;justify-content:center;font-size:50px"><i class="fa-solid fa-building" aria-hidden="true"></i></div><div style="font-weight:900;font-size:21px;color:#e6c36a;margin-top:14px;text-align:center">وحدات سكنية بالتقسيط</div><div style="color:#cbd5e1;font-size:12px;margin-top:4px;text-align:center">اختار المشروع وشوف الوحدات والأقساط. الحجز بيتم عن طريق الإدارة.</div></div>';
    h += '<div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;margin-bottom:6px"><button onclick="instGo(0)" style="' + (gid ? B2 : B) + ';flex:none">الكل</button>' + gs.map(function (x) { return '<button onclick="instGo(' + x.id + ')" style="' + (x.id === gid ? B : B2) + ';flex:none;' + (x.active === false ? 'opacity:.55' : '') + '"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ' + esc(x.name) + '</button>'; }).join('') + '</div>';
    if (admin) {
      var nw = REQS.filter(function (r) { return r.status === 'new'; }).length;
      h += '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px"><button onclick="instReqs()" style="' + (nw ? B : B2) + '"><i class="fa-solid fa-bell" aria-hidden="true"></i> طلبات الحجز' + (nw ? ' (' + nw + ' جديد)' : '') + '</button><button onclick="instProjEdit(0)" style="' + B + '">+ مشروع / عمارة / فيلا</button><button onclick="instGrpEdit(0)" style="' + B2 + '">+ منطقة</button>' + (g ? '<button onclick="instMove(' + g.id + ',-1)" style="' + B2 + '">↑</button><button onclick="instMove(' + g.id + ',1)" style="' + B2 + '">↓</button><button onclick="instGrpEdit(' + g.id + ')" style="' + B2 + '">✎ المنطقة: ' + esc(g.name) + '</button>' : '') + '</div>';
    }
    h += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:10px">' + (ps.map(projCard).join('') || '<div style="' + C + ';grid-column:1/-1;text-align:center">قريباً، مفيش مشاريع هنا لسه</div>') + '</div>';
    shell(h, { wide: true, notitle: true });
  }
  window.instGo = function (g) { gid = g || null; pid = null; uid = null; push(); draw(); root().scrollTop = 0; };
  window.instBack = function () { try { history.back(); } catch (e) { if (pid) pid = null; else gid = null; draw(); } };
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

  /* ---------- حسابات الوحدة ---------- */
  var ST = { available: ['متاح', '#16a34a'], reserved: ['تم الحجز', '#d97706'], sold: ['تم البيع', '#dc2626'], unavailable: ['غير متاح', '#64748b'], frozen: ['مجمّد', '#38bdf8'] };
  var DST = ['على الطوب', 'متشطب', 'نص تشطيب'];
  function stOf(u) { return ST[u.status] ? u.status : 'available'; }
  function tag(u) { var s = ST[stOf(u)]; return '<span style="background:' + s[1] + ';color:#fff;border-radius:8px;padding:2px 9px;font-size:12px;font-weight:900">' + s[0] + '</span>'; }
  function floorLbl(f) { return f === '0' || f === 0 ? 'الدور الأرضي' : (f == null || f === '' ? '' : 'الدور ' + f); }
  function calc(u) {
    var area = u.area || 0, ppm = u.ppm || (u.price && area ? u.price / area : 0), base = Math.round(area * ppm), ga = 0, gp = 0, g = 0;
    if (String(u.floor) === '0' && u.garden_area) { ga = u.garden_area; gp = u.garden_ppm || Math.round(ppm / 4); g = Math.round(ga * gp); }
    var ra = u.roof_area || 0, rp = ra ? (u.roof_ppm || 0) : 0, rf = Math.round(ra * rp);
    var total = base + g + rf, pct = u.down_pct, da = u.down_amt;
    if (pct != null && pct !== '' && total) da = Math.round(total * pct / 100); else if (da && total) pct = Math.round(da / total * 1000) / 10;
    return { ppm: ppm, area: area, base: base, ga: ga, gp: gp, g: g, ra: ra, rp: rp, rf: rf, total: total, pct: pct, da: da || 0, rest: total - (da || 0) };
  }
  var PER = { 'شهري': 12, 'ربع سنوي': 4, 'نصف سنوي': 2, 'سنوي': 1 };
  function yrLbl(y) { return y === 2 ? 'سنتين' : y + ' سنوات'; }
  function planCalc(u, pl, fq) {
    var u2 = {}; for (var k in u) u2[k] = u[k];
    if (pl.ppm) u2.ppm = pl.ppm; if (pl.gp) u2.garden_ppm = pl.gp; if (pl.rp) u2.roof_ppm = pl.rp;
    var c = calc(u2), per = PER[fq] || 12, n = pl.y * per; c.y = pl.y; c.n = n; c.v = n ? Math.round(c.rest / n) : 0; c.last = c.rest - c.v * (n - 1); return c;
  }
  function planTable(c, fq) {
    var T = 'border-bottom:1px solid #1e3a5f;padding:4px', rows = [['الوحدة', c.area, c.ppm, c.base]];
    if (c.g) rows.push(['الحديقة', c.ga, c.gp, c.g]); if (c.rf) rows.push(['الروف', c.ra, c.rp, c.rf]);
    var h = '<table style="width:100%;border-collapse:collapse;font-size:12px"><tr style="color:#94a3b8"><td style="' + T + '">البند</td><td style="' + T + '">المساحة م²</td><td style="' + T + '">سعر المتر</td><td style="' + T + '">المبلغ</td></tr>' + rows.map(function (r) { return '<tr><td style="' + T + '">' + r[0] + '</td><td style="' + T + '">' + r[1] + '</td><td style="' + T + '">' + money(Math.round(r[2])) + '</td><td style="' + T + ';font-weight:800">' + money(r[3]) + '</td></tr>'; }).join('') + '</table>';
    h += '<div style="line-height:1.9;margin-top:4px">الإجمالي = <b>' + money(c.total) + '</b>' + (c.da ? '<br>المقدم' + (c.pct ? ' (' + c.pct + '%)' : '') + ' = <b>' + money(c.da) + '</b><br>المتبقي للتقسيط = ' + money(c.total) + ' − ' + money(c.da) + ' = <b>' + money(c.rest) + '</b>' : '') + '<br>عدد الأقساط = ' + yrLbl(c.y) + ' × ' + (PER[fq] || 12) + ' = <b>' + c.n + ' قسط ' + esc(fq) + '</b>' + '<br>قيمة القسط = ' + money(c.rest) + ' ÷ ' + c.n + ' = <b style="color:#e6c36a">' + money(c.v) + ' ج.م</b></div>';
    var cells = ''; for (var k = 1; k <= c.n; k++) cells += '<div style="background:#0b1626;border:1px solid #1e3a5f;border-radius:8px;padding:3px 6px;display:flex;justify-content:space-between"><span style="color:#94a3b8">القسط ' + k + '</span><b>' + money(k === c.n ? c.last : c.v) + '</b></div>';
    h += '<div style="margin-top:6px;font-weight:800;color:#e6c36a">جدول الأقساط</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-top:4px;font-size:12px">' + cells + '</div>' + (c.last !== c.v ? '<div style="font-size:11px;color:#94a3b8;margin-top:3px">القسط الأخير ' + money(c.last) + ' بسبب تقريب الكسور.</div>' : '');
    return h;
  }
  function minPrice(us) { var m = null; (us || []).forEach(function (u) { var t = calc(u).total; if (t && stOf(u) === 'available' && (m == null || t < m)) m = t; }); return m; }
  function cnt(us) { var c = { available: 0, reserved: 0, sold: 0, unavailable: 0, frozen: 0 }; (us || []).forEach(function (u) { c[stOf(u)]++; }); return c; }

  window.instProj = function (id) { pid = id; uid = null; push(); draw(); root().scrollTop = 0; };

  /* ---------- صفحة المشروع ---------- */
  function table(rows) { rows = (rows || []).filter(function (r) { return r && (r[0] || r[1]); }); if (!rows.length) return ''; return '<table style="width:100%;border-collapse:collapse;font-size:13px">' + rows.map(function (r, i) { return '<tr style="background:' + (i % 2 ? '#0f1d33' : '#162a47') + '"><td style="padding:8px 10px;color:#cbd5e1;width:42%">' + esc(r[0]) + '</td><td style="padding:8px 10px;font-weight:800">' + esc(r[1]) + '</td></tr>'; }).join('') + '</table>'; }
  function video(v) {
    var u = String(v.u || '').trim(); if (!u) return '<div style="color:#94a3b8;font-size:12px">(الفيديو هيتضاف هنا)</div>'; var m;
    if ((m = /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/.exec(u))) return '<iframe src="https://www.youtube.com/embed/' + m[1] + '" allowfullscreen style="width:100%;aspect-ratio:16/9;border:0;border-radius:12px"></iframe>';
    if ((m = /tiktok\.com\/(?:@[\w.\-]+\/video|embed\/v2)\/(\d{8,25})/.exec(u))) return '<div style="display:flex;justify-content:center"><iframe src="https://www.tiktok.com/embed/v2/' + m[1] + '" allowfullscreen style="width:100%;max-width:340px;height:600px;border:0;border-radius:12px"></iframe></div><div style="text-align:center;margin-top:6px"><a href="' + esc(u) + '" target="_blank" rel="noopener" style="' + B2 + '">فتح على تيك توك</a></div>';
    if (/^https?:\/\//i.test(u)) return '<a href="' + esc(u) + '" target="_blank" rel="noopener" style="' + B2 + '">▶ افتح الفيديو' + (/tiktok\.com/i.test(u) ? ' على تيك توك' : '') + '</a>';
    return '';
  }
  function layoutOf(p, u) { var L = (p.data || {}).layouts || []; if (u.layout_url) return { img: u.layout_url, t: '' }; var l = L.filter(function (x) { return x.k === u.layout; })[0]; return l && l.img ? l : null; }
  function unitHtml(p, u, i) {
    var d = p.data || {}, c = calc(u), fq = d.freq || 'شهري', st = stOf(u), dd = u.delivery_date || d.delivery_date, ds = u.delivery_status || d.delivery_status;
    var h = '<div id="iuc' + i + '" class="iar" style="' + C + ';' + (st === 'available' ? '' : 'border-color:' + ST[st][1] + ';') + (u.hidden ? 'opacity:.6;border-style:dashed;' : '') + '">' + (admin ? '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px"><button onclick="instUnitEdit(' + i + ')" style="' + B2 + '">✎ تعديل</button><button onclick="instUnitHide(' + i + ')" style="' + B2 + '">' + (u.hidden ? '<i class="fa-solid fa-eye" aria-hidden="true"></i> إظهار' : '🙈 إخفاء') + '</button><button onclick="instUnitDel(' + i + ')" style="' + B2 + ';color:#fca5a5">🗑 حذف</button>' + (u.hidden ? '<span style="color:#fbbf24;font-size:12px;align-self:center">مخفية عن الزبائن</span>' : '') + '</div>' : '') + '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div style="font-weight:900;font-size:16px">وحدة رقم ' + esc(u.no || (i + 1)) + '</div>' + tag(u) + '</div>';
    h += '<div style="color:#e6c36a;font-weight:900;font-size:17px;margin:6px 0">' + money(c.total) + ' ج.م <span style="font-size:11px;color:#cbd5e1;font-weight:400">' + (c.g && c.rf ? 'الإجمالي (شامل الحديقة والروف)' : (c.g ? 'الإجمالي (شامل الحديقة)' : (c.rf ? 'الإجمالي (شامل الروف)' : 'الإجمالي'))) + '</span></div>';
    var ly = layoutOf(p, u); if (ly) h += '<div style="margin:6px 0"><div style="font-size:12px;color:#cbd5e1;margin-bottom:4px">📐 تقسيمة الوحدة' + (ly.t ? ' (' + esc(ly.t) + ')' : '') + ' <span style="color:#94a3b8">- اضغط للتكبير</span></div><img src="' + esc(ly.img) + '" onclick="instZ(' + zref(ly.img) + ')" style="width:100%;max-height:220px;object-fit:contain;background:#fff;border-radius:10px;cursor:pointer"></div>';
    h += table([['الدور', floorLbl(u.floor)], ['المساحة', c.area ? c.area + ' م²' + (String(u.floor) === '0' && c.ga ? ' + حديقة ' + c.ga + ' م²' : '') + (c.ra ? ' + روف ' + c.ra + ' م²' : '') : ''], ['موعد الاستلام', dd], ['حالة التشطيب', ds], ['المميزات', u.features], ['ملاحظات', u.notes]]);
    h += '<div style="margin-top:8px;background:#0b1626;border-radius:12px;padding:8px 10px;font-size:13px;line-height:1.9"><div style="font-weight:900;color:#e6c36a">🧮 الحساب</div>' +
      '<div>' + c.area + ' م² × ' + money(Math.round(c.ppm)) + ' (سعر المتر) = <b>' + money(c.base) + '</b></div>' +
      (c.g ? '<div>حديقة ' + c.ga + ' م² × ' + money(c.gp) + ' (سعر متر الحديقة) = <b>' + money(c.g) + '</b></div>' : '') + (c.rf ? '<div>روف ' + c.ra + ' م² × ' + money(c.rp) + ' (سعر متر الروف) = <b>' + money(c.rf) + '</b></div>' : '') + ((c.g || c.rf) ? '<div>الإجمالي = ' + money(c.base) + (c.g ? ' + ' + money(c.g) : '') + (c.rf ? ' + ' + money(c.rf) : '') + ' = <b>' + money(c.total) + '</b></div>' : '') +
      (c.da ? '<div>المقدم' + (c.pct ? ' (' + c.pct + '%)' : '') + ' = <b>' + money(c.da) + '</b></div><div>المتبقي للتقسيط = ' + money(c.total) + ' − ' + money(c.da) + ' = <b>' + money(c.rest) + '</b></div>' : '') + '</div>';
    if ((u.plans || []).length) h += '<div style="margin-top:8px;font-weight:900;font-size:13px;color:#e6c36a">خطط التقسيط (القسط ' + esc(fq) + ')</div>' + u.plans.map(function (x) { var pc = planCalc(u, x, fq); return '<details open style="background:#0b1626;border:1px solid #c9a24a66;border-radius:12px;padding:8px 10px;margin-top:6px"><summary style="cursor:pointer;font-weight:900;font-size:13px">' + yrLbl(x.y) + ' ← ' + pc.n + ' قسط ' + esc(fq) + ' × ' + money(pc.v) + ' ج.م</summary><div style="font-size:12px;margin-top:6px">' + planTable(pc, fq) + '</div></details>'; }).join('');
    h += (st === 'available' && !d.frozen) ? '<button onclick="instReserve(' + p.id + ',' + i + ')" style="' + B + ';width:100%;margin-top:10px">📩 احجز الآن</button>' : '<div style="margin-top:10px;text-align:center;font-weight:900;color:' + (d.frozen && st === 'available' ? ST.frozen[1] : ST[st][1]) + '">' + (d.frozen && st === 'available' ? 'المشروع مجمّد مؤقتاً' : ST[st][0]) + ' - الحجز غير متاح حالياً</div>';
    return h + '</div>';
  }
  function drawProject() {
    var p = byId(pid), g = p && byId(p.parent); if (!p) { pid = null; return draw(); }
    var d = p.data || {}, us = d.units || [], h = '<div style="display:flex;gap:8px;align-items:center;margin:14px 0"><button onclick="instBack()" style="' + B2 + '">◀ ' + esc(g ? g.name : 'رجوع') + '</button>' + (admin ? '<button onclick="instProjEdit(' + p.id + ')" style="' + B2 + '">✎ تعديل</button><button onclick="instCardAct(' + p.id + ',\'freeze\')" style="' + B2 + '">' + (d.frozen ? '☀ فك التجميد' : '❄ تجميد') + '</button><button onclick="instProjToggle()" style="' + B2 + '">' + (p.active === false ? '<i class="fa-solid fa-eye" aria-hidden="true"></i> إظهار للزبائن' : '🙈 إخفاء عن الزبائن') + '</button><button onclick="instProjDel2()" style="' + B2 + ';color:#fca5a5">🗑 حذف</button>' : '') + '</div>' + (admin && p.active === false ? '<div style="background:#78350f55;border:1px solid #d97706;border-radius:12px;padding:6px 10px;font-size:12px;margin-bottom:6px">المشروع ده مخفي، الزبائن مش شايفينه. انت بس اللي شايفه.</div>' : '');
    var fim = (d.facade || [])[0] || '';
    h += '<div class="iar" style="display:flex;flex-direction:column;align-items:center;margin-top:8px"><div class="' + (lastNav ? 'ien' : '') + '" style="width:150px;height:150px;border-radius:50%;border:3px solid #c9a24a;box-shadow:0 8px 22px #0009;overflow:hidden;background:linear-gradient(135deg,#0b1626,#1d3354);display:flex;align-items:center;justify-content:center;font-size:56px;margin-bottom:-30px;position:relative;z-index:1">' + (fim ? '<img onclick="instZ(' + zref(fim) + ')" src="' + esc(fim) + '" style="width:100%;height:100%;object-fit:cover">' : '<i class="fa-solid fa-building" aria-hidden="true"></i>') + '</div><div style="width:100%;background:#13233b;border:1px solid #c9a24a55;border-radius:16px;padding:38px 12px 12px;text-align:center"><div style="font-weight:900;font-size:18px;line-height:1.5">' + esc(p.name) + '</div><div style="font-size:12px;color:#cbd5e1;margin-top:3px">' + (g ? esc(g.name) : '') + '</div><div style="margin:4px 0">' + sampleBadge(p) + '</div></div></div>';
    if (p.sample) h += '<div style="background:#7f1d1d33;border:1px solid #ef4444;border-radius:12px;padding:8px 10px;font-size:12px;margin:8px 0">ده نموذج للمراجعة بس. كل الأسعار والمساحات والأرقام وهمية.</div>';
    function gal(t, arr, ic) { return (arr || []).length ? '<div class="ias" style="--i:' + (gi++) + ';margin:10px 0"><div style="font-weight:900;margin-bottom:4px">' + ic + ' ' + t + '</div><div style="display:flex;gap:8px;overflow-x:auto">' + arr.map(function (s) { return '<img onclick="instZ(' + zref(s) + ')" src="' + esc(s) + '" style="height:190px;border-radius:12px;flex:none;cursor:pointer;background:#fff">'; }).join('') + '</div></div>' : ''; }
    var gi = 1; h += gal('الماكيت', d.maquette, '🧱') + gal('صور المشروع', d.photos, '🖼');
    if (d.summary) h += '<div style="color:#e2e8f0;font-size:14px;margin:8px 0;line-height:1.7">' + esc(d.summary) + '</div>';
    var from = minPrice(us) || d.price_from; if (from) h += '<div class="ias" style="--i:3;' + C + ';display:flex;justify-content:space-between"><span>أقل إجمالي متاح يبدأ من</span><b style="color:#e6c36a;font-size:17px">' + money(from) + ' ج.م</b></div>';
    var rows = [['موعد الاستلام', d.delivery_date], ['حالة التشطيب', d.delivery_status]].concat(d.rows || []);
    if (table(rows)) h += '<div class="iar" style="' + C + '"><div style="font-weight:900;margin-bottom:6px">📋 تفاصيل المشروع</div>' + table(rows) + '</div>';
    if (table(d.plot) || d.plan) h += '<div class="iar" style="' + C + '"><div style="font-weight:900;margin-bottom:6px">📐 تفاصيل القطعة والمخطط</div>' + table(d.plot) + (d.plan ? '<img onclick="instZ(' + zref(d.plan) + ')" src="' + esc(d.plan) + '" style="width:100%;border-radius:12px;margin-top:8px;cursor:pointer">' : '') + '</div>';
    (d.videos || []).forEach(function (v) { if (v.u || admin || p.sample) h += '<div class="iar" style="' + C + '"><div style="font-weight:900;margin-bottom:6px"><i class="fa-solid fa-film" aria-hidden="true"></i> ' + esc(v.t || 'فيديو القطعة') + '</div>' + video(v) + '</div>'; });
    var c = cnt(us), fq = d.freq || 'شهري';
    if (d.frozen) h += '<div style="background:#0c4a6e55;border:1px solid #38bdf8;border-radius:12px;padding:8px 10px;font-size:13px;margin:8px 0">❄ المشروع مجمّد مؤقتاً، الحجز متوقف لحد ما الإدارة تفعّله.</div>';
    h = '<div style="max-width:620px;margin:0 auto">' + h + '</div>';
    h += '<div style="font-weight:900;font-size:17px;margin:18px 0 4px;text-align:center"><i class="fa-solid fa-house" aria-hidden="true"></i> وحدات المبنى (' + us.length + ')</div><div style="font-size:12px;color:#cbd5e1;margin-bottom:8px;text-align:center"><span style="color:#4ade80">● متاح ' + c.available + '</span> &nbsp; <span style="color:#fbbf24">● تم الحجز ' + c.reserved + '</span> &nbsp; <span style="color:#f87171">● تم البيع ' + c.sold + '</span>' + (c.unavailable + c.frozen ? ' &nbsp; <span style="color:#94a3b8">● غير متاح/مجمّد ' + (c.unavailable + c.frozen) + '</span>' : '') + '</div>';
    var last = null, cards = '';
    us.forEach(function (u, i) {
      if (String(u.floor) !== last) { last = String(u.floor); cards += '<div class="iar" style="grid-column:1/-1;margin:10px 0 0;font-weight:900;color:#e6c36a;border-bottom:1px solid #c9a24a55;padding-bottom:4px">' + esc(floorLbl(u.floor) || 'وحدات') + (String(u.floor) === '0' ? ' (حديقة / دوبلكس)' : '') + '</div>'; }
      cards += unitCard(p, u, i, fq);
    });
    h += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px">' + (cards || '<div style="' + C + ';grid-column:1/-1">هتتضاف قريباً</div>') + '</div>';
    h += '<div style="font-size:11px;color:#94a3b8;margin-top:12px;text-align:center">الأسعار والأقساط استرشادية وتخضع لتأكيد الإدارة وقت الحجز.</div>';
    shell(h, { wide: true });
  }
  function unitCard(p, u, i, fq) {
    var c = calc(u), st = stOf(u), s = ST[st], mv = null, d = p.data || {};
    (u.plans || []).forEach(function (x) { var v = planCalc(u, x, fq).v; if (v && (mv == null || v < mv)) mv = v; });
    var off = st !== 'available';
    return '<div class="ia" style="--i:' + Math.min(i % 12, 12) + ';background:#13233b;border:1px solid ' + s[1] + (off ? '' : '88') + ';border-radius:16px;overflow:hidden;display:flex;flex-direction:column;' + (u.hidden ? 'opacity:.6;border-style:dashed;' : '') + '">' +
      '<button onclick="instUnit(' + i + ')" style="background:none;border:0;padding:10px;color:#fff;width:100%;text-align:right;cursor:pointer;font-family:inherit;flex:1"><div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><b style="font-size:15px">وحدة ' + esc(u.no || (i + 1)) + '</b>' + tag(u) + '</div>' +
      '<div style="font-size:12px;color:#cbd5e1;margin-top:6px">' + esc(floorLbl(u.floor)) + ' • ' + (c.area || '؟') + ' م²' + (c.ga ? ' + حديقة ' + c.ga : '') + (c.ra ? ' + روف ' + c.ra : '') + '</div>' +
      '<div style="color:' + (off ? '#94a3b8' : '#e6c36a') + ';font-weight:900;font-size:15px;margin-top:6px">' + money(c.total) + ' ج.م</div>' +
      (mv ? '<div style="font-size:11px;color:#cbd5e1;margin-top:2px">قسط من ' + money(mv) + ' ج.م (' + esc(fq) + ')</div>' : '') +
      '<div style="margin-top:8px;font-size:12px;font-weight:900;color:' + (off ? s[1] : '#4ade80') + '">' + (off ? s[0] : (d.frozen ? '❄ الحجز متوقف' : 'اضغط للتفاصيل والحجز ◀')) + '</div></button>' +
      (admin ? '<div style="display:flex;gap:4px;padding:0 8px 8px;flex-wrap:wrap"><select onchange="instUnitStatus(' + i + ',this.value)" style="' + IN + ';margin:0;padding:5px;font-size:12px;flex:1;min-width:90px">' + Object.keys(ST).map(function (k) { return '<option value="' + k + '"' + (k === st ? ' selected' : '') + '>' + ST[k][0] + '</option>'; }).join('') + '</select><button onclick="instUnitEdit(' + i + ')" style="' + B2 + ';' + S1 + '">✎</button><button onclick="instUnitHide(' + i + ')" style="' + B2 + ';' + S1 + '">' + (u.hidden ? '<i class="fa-solid fa-eye" aria-hidden="true"></i>' : '🙈') + '</button></div>' : '') + '</div>';
  }
  window.instUnit = function (i) { uid = i; push('u'); draw(); root().scrollTop = 0; };
  window.instUnitStatus = function (i, v) { var p = byId(pid); if (!p || !ST[v]) return; var d = JSON.parse(JSON.stringify(p.data)); d.units[i].status = v; upd(p, d, null); };
  function drawUnit() {
    var p = byId(pid), d = p && p.data || {}, u = (d.units || [])[uid]; if (!p || !u) { uid = null; return draw(); }
    var st = stOf(u), h = '<div style="display:flex;gap:8px;align-items:center;margin:14px 0"><button onclick="instBack()" style="' + B2 + '">◀ ' + esc(p.name) + '</button></div>';
    if (d.frozen) h += '<div style="background:#0c4a6e55;border:1px solid #38bdf8;border-radius:12px;padding:8px 10px;font-size:13px;margin-bottom:8px">❄ المشروع مجمّد مؤقتاً، الحجز متوقف.</div>';
    if (admin) h += '<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px">حالة الوحدة (بتظهر للزبائن فوراً)</div><div style="display:flex;gap:6px;flex-wrap:wrap">' + Object.keys(ST).map(function (k) { return '<button onclick="instUnitStatus(' + uid + ',\'' + k + '\')" style="' + (k === st ? B : B2) + '">' + ST[k][0] + '</button>'; }).join('') + '</div></div>';
    h += unitHtml(p, u, uid);
    h += '<div style="font-size:11px;color:#94a3b8;margin-top:10px">الأسعار والأقساط استرشادية وتخضع لتأكيد الإدارة وقت الحجز.</div>';
    shell(h);
  }
  function upd(p, d, act) { return save(p.id, null, 'project', p.name, d, act, null).then(refresh).then(draw).catch(function () { alert('تعذر الحفظ (تأكد إنك داخل أدمن)'); }); }
  window.instProjToggle = function () { var p = byId(pid); if (!p) return; save(p.id, null, 'project', p.name, null, p.active === false, null).then(refresh).then(draw).catch(function () { alert('تعذر التنفيذ'); }); };
  window.instProjDel2 = function () { var p = byId(pid); if (!p || !confirm('حذف المشروع "' + p.name + '" بكل وحداته نهائياً؟')) return; rpc('admin_inst_delete', { p_id: p.id }, tok).then(function () { return refresh(); }).then(function () { try { history.back(); } catch (e) { pid = null; draw(); } }).catch(function () { alert('تعذر الحذف'); }); };
  window.instUnitHide = function (i) { var p = byId(pid), d = JSON.parse(JSON.stringify(p.data)); d.units[i].hidden = !d.units[i].hidden; upd(p, d, null); };
  window.instUnitDel = function (i) { var p = byId(pid), d = JSON.parse(JSON.stringify(p.data)), u = d.units[i]; if (!confirm('حذف الوحدة رقم ' + (u.no || (i + 1)) + ' نهائياً؟')) return; d.units.splice(i, 1); uid = null; upd(p, d, null); };
  window.instUnitEdit = function (i) { instProjEdit(pid); E.data.units.forEach(function (u) { u._open = false; }); if (E.data.units[i]) E.data.units[i]._open = true; draw(); var e = document.getElementById('iu' + i + 'no'); if (e) e.scrollIntoView(); };
  window.instUnitGo = function (i) { var e = document.getElementById('iuc' + i); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  window.instZoom = function (id, i) { var p = byId(id), s = i < 0 ? (p.data || {}).plan : ((p.data || {}).photos || [])[i]; if (!s) return; var z = document.createElement('div'); z.style.cssText = 'position:fixed;inset:0;z-index:9990;background:#000e;display:flex;align-items:center;justify-content:center'; z.onclick = function () { z.remove(); }; z.innerHTML = '<img src="' + esc(s) + '" style="max-width:100%;max-height:100%">'; document.body.appendChild(z); };

  /* ---------- طلب الحجز ---------- */
  var RQ = null;
  window.instReserve = function (id, i) {
    var p = byId(id), u = (p.data.units || [])[i] || {}; RQ = { pid: id, i: i };
    var c = calc(u); push('r');
    shell('<div style="' + C + '"><div style="font-weight:900;font-size:16px">📩 طلب حجز وحدة رقم ' + esc(u.no || (i + 1)) + '</div><div style="font-size:13px;color:#cbd5e1;margin:6px 0">' + esc(p.name) + ' • ' + floorLbl(u.floor) + ' • ' + c.area + ' م² • ' + money(c.total) + ' ج.م</div>' +
      '<label style="font-size:12px;color:#cbd5e1">الاسم *</label><input id="rqName" style="' + IN + '"><label style="font-size:12px;color:#cbd5e1">رقم التليفون *</label><input id="rqPhone" inputmode="tel" style="' + IN + ';direction:ltr;text-align:right"><label style="font-size:12px;color:#cbd5e1">ملاحظة (اختياري، مثلاً خطة التقسيط اللي تناسبك)</label><textarea id="rqNote" rows="2" style="' + IN + '"></textarea><div id="rqErr" style="color:#fca5a5;font-size:13px"></div>' +
      '<div style="display:flex;gap:8px;margin-top:8px"><button onclick="instReqSend()" style="' + B + ';flex:1">إرسال الطلب</button><button onclick="instReqBack()" style="' + B2 + '">رجوع</button></div><div style="font-size:11px;color:#94a3b8;margin-top:8px">الطلب بيوصل للإدارة وهنتواصل معاك. الحجز مش مؤكد غير بعد رد الإدارة.</div></div>');
  };
  window.instReqBack = function () { try { history.back(); } catch (e) { RQ = null; draw(); } };
  window.instReqSend = function () {
    var n = ev('rqName').trim(), ph = ev('rqPhone').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[^\d+]/g, ''), er = document.getElementById('rqErr');
    if (n.length < 2) { er.textContent = 'اكتب اسمك'; return; } if (ph.replace(/\D/g, '').length < 10) { er.textContent = 'اكتب رقم تليفون صحيح'; return; }
    var p = byId(RQ.pid), g = byId(p.parent), u = p.data.units[RQ.i], c = calc(u);
    rpc('inst_request', { p_project: p.id, p_unit_no: String(u.no || (RQ.i + 1)), p_name: n, p_phone: ph, p_note: ev('rqNote') || null }).then(function (r) {
      var t = 'طلب حجز وحدة بالتقسيط\nالمنطقة: ' + (g ? g.name : '') + '\nالمشروع: ' + p.name + '\nالوحدة رقم: ' + (u.no || '') + ' (' + c.area + ' م²)\nالاسم: ' + n + '\nالتليفون: ' + ph;
      shell('<div style="' + C + ';text-align:center;margin-top:20px"><div style="font-size:34px">✅</div><div style="font-weight:900;font-size:17px;margin:8px 0">طلبك وصل للإدارة</div><div style="font-size:13px;color:#cbd5e1">هنتواصل معاك على ' + esc(ph) + ' قريباً.</div><div style="margin-top:12px"><a href="https://wa.me/' + PHONE + '?text=' + encodeURIComponent(t) + '" target="_blank" rel="noopener" style="' + B2 + '">تواصل معانا على واتساب كمان</a></div><div style="margin-top:12px"><button onclick="instReqBack()" style="' + B + '">رجوع للمشروع</button></div></div>');
    }).catch(function () { er.textContent = 'تعذر الإرسال، جرّب تاني أو كلمنا واتساب'; });
  };

  /* ---------- طلبات الحجز (للإدارة) ---------- */
  var REQS = [];
  function loadReqs() { return admin ? rpc('admin_inst_requests', {}, tok).then(function (r) { REQS = r || []; }).catch(function () { REQS = []; }) : Promise.resolve(); }
  function renderReqs() { loadReqs().then(function () { var h = '<div style="display:flex;gap:8px;align-items:center;margin:14px 0"><button onclick="instBack()" style="' + B2 + '">◀ رجوع</button><div style="font-weight:900;font-size:16px"><i class="fa-solid fa-bell" aria-hidden="true"></i> طلبات الحجز</div></div>';
    h += REQS.map(function (r) { var d = new Date(r.created_at), stl = { new: ['جديد', '#dc2626'], seen: ['اتشاف', '#d97706'], done: ['تم الرد', '#16a34a'] }[r.status] || ['', '#555'];
      return '<div style="' + C + '"><div style="display:flex;justify-content:space-between"><b>' + esc(r.client_name) + '</b><span style="background:' + stl[1] + ';border-radius:8px;padding:2px 8px;font-size:12px;font-weight:900">' + stl[0] + '</span></div><div style="font-size:13px;margin:4px 0">' + esc(r.group_name) + ' • ' + esc(r.project_name) + ' • وحدة ' + esc(r.unit_no) + '</div>' + (r.note ? '<div style="font-size:12px;color:#cbd5e1">' + esc(r.note) + '</div>' : '') + '<div style="font-size:12px;color:#94a3b8">' + d.toLocaleString('ar-EG') + '</div><div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap"><a href="tel:' + esc(r.client_phone) + '" style="' + B2 + '"><i class="fa-solid fa-phone" aria-hidden="true"></i> ' + esc(r.client_phone) + '</a><button onclick="instReqSet(' + r.id + ',\'seen\')" style="' + B2 + '">اتشاف</button><button onclick="instReqSet(' + r.id + ',\'done\')" style="' + B2 + '">تم الرد</button></div></div>'; }).join('') || '<div style="' + C + '">مفيش طلبات</div>'; shell(h); }); }
  window.instReqs = function () { push('q'); renderReqs(); };
  window.instReqSet = function (id, st) { rpc('admin_inst_request_set', { p_id: id, p_status: st }, tok).then(function () { return renderReqs(); }); };

  /* ---------- نموذج الإدارة ---------- */
  function ev(i) { var e = document.getElementById(i); return e ? e.value : ''; }
  function chk(i) { var e = document.getElementById(i); return !!(e && e.checked); }
  function collect() {
    if (!E) return; var d = E.data; if (!document.getElementById('ipName')) return;
    E.name = ev('ipName'); E.parent = Number(ev('ipGrp')) || E.parent; d.type = ev('ipType'); d.freq = ev('ipFreq'); d.delivery_date = ev('ipDD'); d.delivery_status = ev('ipDS'); d.summary = ev('ipSum'); d.frozen = ev('ipFrz') === '1'; E.active = ev('ipAct') !== '0';
    d.rows = d.rows.map(function (r, i) { return [ev('ipR' + i + 'a'), ev('ipR' + i + 'b')]; });
    d.plot = d.plot.map(function (r, i) { return [ev('ipP' + i + 'a'), ev('ipP' + i + 'b')]; });
    d.videos = d.videos.map(function (v, i) { return { t: ev('ipV' + i + 't'), u: ev('ipV' + i + 'u') }; });
    d.layouts = (d.layouts || []).map(function (l, i) { return { k: l.k, t: ev('ipL' + i + 't'), area: num(ev('ipL' + i + 'a')), img: l.img }; });
    d.units = d.units.map(function (u, i) {
      if (!document.getElementById('iu' + i + 'no')) return u;
      var o = { no: ev('iu' + i + 'no'), floor: ev('iu' + i + 'fl'), status: ev('iu' + i + 'st') || 'available', area: num(ev('iu' + i + 'ar')), ppm: num(ev('iu' + i + 'pm')), garden_area: num(ev('iu' + i + 'ga')), garden_ppm: num(ev('iu' + i + 'gp')), features: ev('iu' + i + 'ft'), notes: ev('iu' + i + 'nt'), delivery_date: ev('iu' + i + 'dd'), delivery_status: ev('iu' + i + 'ds'), layout: ev('iu' + i + 'ly'), hidden: ev('iu' + i + 'hd') === '1', layout_url: ev('iu' + i + 'lu').trim(), plans: [], _open: u._open, roof_area: document.getElementById('iu' + i + 'ra') ? num(ev('iu' + i + 'ra')) : u.roof_area, roof_ppm: document.getElementById('iu' + i + 'rp') ? num(ev('iu' + i + 'rp')) : u.roof_ppm };
      var np = num(ev('iu' + i + 'dp')), na = num(ev('iu' + i + 'da'));
      if (na !== (u.down_amt == null ? null : u.down_amt) && np === (u.down_pct == null ? null : u.down_pct)) { o.down_amt = na; o.down_pct = null; } else { o.down_pct = np; o.down_amt = na; }
      var fqc = d.freq || 'شهري'; [2, 3, 4].forEach(function (y) { if (chk('iu' + i + 'c' + y)) { var pl = { y: y, ppm: num(ev('iu' + i + 'p' + y)), gp: num(ev('iu' + i + 'g' + y)), rp: num(ev('iu' + i + 'r' + y)) }; var pn = { down_pct: num(ev('iu' + i + 'dp')), down_amt: num(ev('iu' + i + 'da')) }; var uu = {}; for (var kk in o) uu[kk] = o[kk]; uu.down_pct = o.down_pct; uu.down_amt = o.down_amt; pl.v = planCalc(uu, pl, fqc).v; o.plans.push(pl); } });
      return o;
    });
  }
  window.instProjEdit = function (id) {
    var p = id ? byId(id) : null;
    E = p ? JSON.parse(JSON.stringify(p)) : { id: null, parent: gid, kind: 'project', name: '', active: true, data: { type: 'عمارة', freq: 'شهري', rows: [['', '']], plot: [['', '']], videos: [{ t: 'فيديو القطعة', u: '' }], photos: [], plan: '', units: [] } };
    var d = E.data; d.rows = d.rows || [['', '']]; d.plot = d.plot || [['', '']]; d.videos = d.videos || []; d.photos = d.photos || []; d.units = d.units || []; d.layouts = d.layouts || []; d.facade = d.facade || []; d.maquette = d.maquette || []; push('e'); draw(); root().scrollTop = 0;
  };
  function f(label, id, val, ph, type, ex) { return '<label style="font-size:12px;color:#cbd5e1">' + label + '</label><input id="' + id + '" value="' + esc(val == null ? '' : val) + '" placeholder="' + esc(ph || '') + '" inputmode="' + (type || 'text') + '" ' + (ex || '') + ' style="' + IN + '">'; }
  function sel(label, id, opts, cur, ex) { return '<label style="font-size:12px;color:#cbd5e1">' + label + '</label><select id="' + id + '" ' + (ex || '') + ' style="' + IN + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(cur) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; }
  var FL = [['', '— اختار الدور —'], ['0', 'الدور الأرضي (حديقة / دوبلكس)']].concat([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (n) { return [String(n), 'الدور ' + n]; }));
  function unitForm(u, i) {
    var c = calc(u), gr = String(u.floor) === '0', pl = {}; (u.plans || []).forEach(function (x) { pl[x.y] = x.v; });
    var sm = (u.layout || u.layout_url ? '' : '⚠ ') + (u.no || ('#' + (i + 1))) + ' • ' + (floorLbl(u.floor) || 'بدون دور') + ' • ' + (u.area || '؟') + ' م² • ' + ST[stOf(u)][0];
    var h = '<details ' + (u._open ? 'open' : '') + ' style="' + C + ';padding:10px"><summary style="cursor:pointer;font-weight:900">وحدة ' + esc(sm) + '</summary>';
    h += '<div style="display:flex;gap:6px"><div style="flex:1">' + f('رقم الوحدة *', 'iu' + i + 'no', u.no) + '</div><div style="flex:1">' + sel('الحالة', 'iu' + i + 'st', Object.keys(ST).map(function (k) { return [k, ST[k][0]]; }), stOf(u)) + '</div></div>';
    h += sel('الدور *', 'iu' + i + 'fl', FL, u.floor == null ? '' : u.floor, 'onchange="instFloor(' + i + ')"');
    h += '<div style="display:flex;gap:6px"><div style="flex:1">' + f('مساحة الوحدة م² *', 'iu' + i + 'ar', u.area, '', 'decimal', 'oninput="instPrev(' + i + ')"') + '</div><div style="flex:1">' + f('سعر المتر *', 'iu' + i + 'pm', u.ppm || (c.ppm ? Math.round(c.ppm) : ''), '', 'numeric', 'oninput="instPrev(' + i + ')"') + '</div></div>';
    if (gr) h += '<div style="background:#0b1626;border-radius:10px;padding:8px;margin-bottom:6px"><div style="font-weight:800;font-size:13px">🌿 الحديقة (دور أرضي)</div><div style="display:flex;gap:6px"><div style="flex:1">' + f('مساحة الحديقة م² *', 'iu' + i + 'ga', u.garden_area, '', 'decimal', 'oninput="instPrev(' + i + ')"') + '</div><div style="flex:1">' + f('سعر متر الحديقة', 'iu' + i + 'gp', u.garden_ppm, 'الافتراضي ربع سعر المتر = ' + money(Math.round((c.ppm || 0) / 4)), 'numeric', 'oninput="instPrev(' + i + ')"') + '</div></div><div style="font-size:11px;color:#94a3b8">سيب سعر الحديقة فاضي = ربع سعر متر الوحدة. تقدر تغيره لكل عميل.</div></div>';
    if (!gr && u.floor != null && u.floor !== '') h += '<div style="background:#0b1626;border-radius:10px;padding:8px;margin-bottom:6px"><div style="font-weight:800;font-size:13px"><i class="fa-solid fa-house" aria-hidden="true"></i> الروف (اختياري، للدور الأخير)</div><div style="display:flex;gap:6px"><div style="flex:1">' + f('مساحة الروف م²', 'iu' + i + 'ra', u.roof_area, '', 'decimal', 'oninput="instPrev(' + i + ')"') + '</div><div style="flex:1">' + f('سعر متر الروف', 'iu' + i + 'rp', u.roof_ppm, '', 'numeric', 'oninput="instPrev(' + i + ')"') + '</div></div><div style="font-size:11px;color:#94a3b8">سيب المساحة فاضية لو الوحدة مفيهاش روف.</div></div>';
    h += '<div style="display:flex;gap:6px"><div style="flex:1">' + f('المقدم %', 'iu' + i + 'dp', u.down_pct, '', 'decimal', 'oninput="instPrev(' + i + ')"') + '</div><div style="flex:1">' + f('أو المقدم بالمبلغ', 'iu' + i + 'da', u.down_amt, '', 'numeric', 'oninput="instPrev(' + i + ')"') + '</div></div>';
    h += '<div id="iu' + i + 'pv" style="background:#0b1626;border-radius:10px;padding:8px;font-size:12px;line-height:1.8;margin-bottom:8px">' + prevHtml(c, gr) + '</div>';
    var rfq = (E && E.data && E.data.freq) || 'شهري', hasRoof = !gr && u.floor != null && u.floor !== '';
    h += '<div style="font-weight:800;font-size:13px;margin-top:4px">خطط التقسيط (اختار المدة، ولكل مدة سعر متر خاص لو عايز)</div><div style="font-size:11px;color:#94a3b8;margin-bottom:4px">سيب سعر المتر فاضي لخطة = نفس سعر المتر فوق. الإجمالي والمقدم والمتبقي والأقساط بتتحسب لكل خطة لوحدها.</div>';
    h += [2, 3, 4].map(function (y) { var x = (u.plans || []).filter(function (q) { return q.y === y; })[0]; var on = !!x; x = x || {};
      return '<div style="border:1px solid #c9a24a33;border-radius:12px;padding:8px;margin:6px 0"><label style="display:flex;gap:6px;align-items:center;font-weight:900"><input type="checkbox" id="iu' + i + 'c' + y + '"' + (on ? ' checked' : '') + ' onchange="instPrev(' + i + ')"> ' + yrLbl(y) + '</label><div style="display:flex;gap:6px"><div style="flex:1">' + f('سعر المتر لهذه الخطة', 'iu' + i + 'p' + y, x.ppm, 'نفس السعر: ' + money(Math.round(c.ppm || 0)), 'numeric', 'oninput="instPrev(' + i + ')"') + '</div>' + (gr ? '<div style="flex:1">' + f('سعر متر الحديقة', 'iu' + i + 'g' + y, x.gp, c.gp ? 'نفس السعر: ' + money(c.gp) : '', 'numeric', 'oninput="instPrev(' + i + ')"') + '</div>' : '') + (hasRoof ? '<div style="flex:1">' + f('سعر متر الروف', 'iu' + i + 'r' + y, x.rp, c.rp ? 'نفس السعر: ' + money(c.rp) : '', 'numeric', 'oninput="instPrev(' + i + ')"') + '</div>' : '') + '</div><div id="iu' + i + 't' + y + '" style="background:#0b1626;border-radius:10px;padding:8px;font-size:12px">' + (on ? planTable(planCalc(u, x, rfq), rfq) : '') + '</div></div>'; }).join('');
    h += sel('الظهور للزبائن', 'iu' + i + 'hd', [['0', 'ظاهرة'], ['1', 'مخفية']], u.hidden ? '1' : '0');
    h += sel('📐 تقسيمة الوحدة (من التقسيمات المضافة فوق)', 'iu' + i + 'ly', [['', '— من غير —']].concat((E.data.layouts || []).map(function (l) { return [l.k, (l.t || l.k) + (l.area ? ' - ' + l.area + ' م²' : '')]; })), u.layout || '') + f('أو لينك صورة تقسيمة لهذه الوحدة فقط', 'iu' + i + 'lu', u.layout_url, 'https://...', 'url', 'dir="ltr"');
    h += f('المميزات', 'iu' + i + 'ft', u.features) + f('ملاحظات (صيانة / دفعات إضافية / أي حاجة)', 'iu' + i + 'nt', u.notes);
    h += '<div style="display:flex;gap:6px"><div style="flex:1">' + f('موعد استلام مختلف (اختياري)', 'iu' + i + 'dd', u.delivery_date) + '</div><div style="flex:1">' + sel('تشطيب مختلف', 'iu' + i + 'ds', [['', 'زي المشروع']].concat(DST.map(function (x) { return [x, x]; })), u.delivery_status || '') + '</div></div>';
    h += '<div style="display:flex;gap:6px"><button onclick="instDup(' + i + ')" style="' + B2 + '">⧉ تكرار</button><button onclick="instDel(\'units\',' + i + ')" style="' + B2 + ';color:#fca5a5">حذف الوحدة</button></div></details>';
    return h;
  }
  function prevHtml(c, gr) {
    if (!c.total) return 'اكتب المساحة وسعر المتر عشان الحساب يظهر';
    var T = 'border-bottom:1px solid #1e3a5f;padding:3px 4px', rows = [['الوحدة', c.area, money(Math.round(c.ppm)), money(c.base)]];
    if (c.g) rows.push(['الحديقة', c.ga, money(c.gp), money(c.g)]);
    if (c.rf) rows.push(['الروف', c.ra, money(c.rp), money(c.rf)]);
    return '<table style="width:100%;border-collapse:collapse;font-size:12px"><tr style="color:#94a3b8"><td style="' + T + '">البند</td><td style="' + T + '">المساحة م²</td><td style="' + T + '">سعر المتر</td><td style="' + T + '">المبلغ</td></tr>' + rows.map(function (r) { return '<tr><td style="' + T + '">' + r[0] + '</td><td style="' + T + '">' + r[1] + '</td><td style="' + T + '">' + r[2] + '</td><td style="' + T + ';font-weight:800">' + r[3] + '</td></tr>'; }).join('') + '</table><b>الإجمالي ' + money(c.total) + '</b>' + (c.da ? '<br>المقدم ' + money(c.da) + (c.pct ? ' (' + c.pct + '%)' : '') + ' • المتبقي للتقسيط ' + money(c.rest) : ''); }
  function formUnit(i) { return { floor: ev('iu' + i + 'fl'), area: num(ev('iu' + i + 'ar')), ppm: num(ev('iu' + i + 'pm')), garden_area: num(ev('iu' + i + 'ga')), garden_ppm: num(ev('iu' + i + 'gp')), roof_area: num(ev('iu' + i + 'ra')), roof_ppm: num(ev('iu' + i + 'rp')), down_pct: num(ev('iu' + i + 'dp')), down_amt: num(ev('iu' + i + 'da')) }; }
  window.instPrev = function (i) {
    var u = formUnit(i), e = document.getElementById('iu' + i + 'pv'); if (e) e.innerHTML = prevHtml(calc(u));
    var fq = ev('ipFreq') || (E && E.data && E.data.freq) || 'شهري';
    [2, 3, 4].forEach(function (y) { var t = document.getElementById('iu' + i + 't' + y); if (!t) return; if (!chk('iu' + i + 'c' + y)) { t.innerHTML = ''; return; } var c = planCalc(u, { y: y, ppm: num(ev('iu' + i + 'p' + y)), gp: num(ev('iu' + i + 'g' + y)), rp: num(ev('iu' + i + 'r' + y)) }, fq); t.innerHTML = c.total ? planTable(c, fq) : 'اكتب المساحة وسعر المتر'; });
  };
  window.instFloor = function (i) { collect(); E.data.units[i]._open = true; draw(); };
  window.instDup = function (i) { collect(); var u = JSON.parse(JSON.stringify(E.data.units[i])); var n = parseInt(u.no, 10); u.no = isNaN(n) ? '' : String(n + 1); u._open = true; E.data.units[i]._open = false; E.data.units.splice(i + 1, 0, u); draw(); };
  function drawForm() {
    var d = E.data, gs = kids(null, 'group'), h = '<div style="display:flex;gap:8px;align-items:center;margin:14px 0"><div style="font-weight:900;font-size:16px;flex:1">' + (E.id ? 'تعديل مشروع' : 'إضافة مشروع') + '</div></div><div style="' + C + '">';
    h += f('اسم المشروع / العمارة *', 'ipName', E.name, 'مثال: عمارة ...');
    h += '<label style="font-size:12px;color:#cbd5e1">القسم (المنطقة)</label><select id="ipGrp" style="' + IN + '">' + gs.map(function (g) { return '<option value="' + g.id + '"' + (g.id === E.parent ? ' selected' : '') + '>' + esc(g.name) + '</option>'; }).join('') + '</select>';
    h += sel('النوع', 'ipType', ['عمارة', 'فيلا', 'مجموعة فيلات'].map(function (x) { return [x, x]; }), d.type) + sel('نظام القسط', 'ipFreq', ['شهري', 'ربع سنوي', 'نصف سنوي', 'سنوي'].map(function (x) { return [x, x]; }), d.freq, 'onchange="E.data.freq=this.value;Array.prototype.forEach.call(document.querySelectorAll(\'[id^=iu][id$=pv]\'),function(e){instPrev(e.id.slice(2,-2))})"');
    h += f('موعد الاستلام *', 'ipDD', d.delivery_date, 'مثال: ديسمبر 2028') + sel('حالة التشطيب *', 'ipDS', [['', '— اختار —']].concat(DST.map(function (x) { return [x, x]; })), d.delivery_status || '');
    h += '<label style="font-size:12px;color:#cbd5e1">نبذة</label><textarea id="ipSum" rows="3" style="' + IN + '">' + esc(d.summary || '') + '</textarea>';
    h += sel('الحالة', 'ipAct', [['1', 'ظاهر للجمهور'], ['0', 'مخفي']], E.active === false ? '0' : '1') + sel('التجميد (الحجز يقف والمشروع يفضل ظاهر)', 'ipFrz', [['0', 'شغال'], ['1', 'مجمّد']], d.frozen ? '1' : '0') + '</div>';
    h += '<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px">📋 جدول تفاصيل المشروع</div>' + d.rows.map(function (r, i) { return '<div style="display:flex;gap:6px"><input id="ipR' + i + 'a" value="' + esc(r[0]) + '" placeholder="البند" style="' + IN + '"><input id="ipR' + i + 'b" value="' + esc(r[1]) + '" placeholder="القيمة" style="' + IN + '"><button onclick="instDel(\'rows\',' + i + ')" style="' + B2 + ';height:42px;margin-top:4px">✕</button></div>'; }).join('') + '<button onclick="instAdd(\'rows\')" style="' + B2 + '">+ بند</button></div>';
    h += '<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px">📐 تفاصيل القطعة</div>' + d.plot.map(function (r, i) { return '<div style="display:flex;gap:6px"><input id="ipP' + i + 'a" value="' + esc(r[0]) + '" placeholder="البند" style="' + IN + '"><input id="ipP' + i + 'b" value="' + esc(r[1]) + '" placeholder="القيمة" style="' + IN + '"><button onclick="instDel(\'plot\',' + i + ')" style="' + B2 + ';height:42px;margin-top:4px">✕</button></div>'; }).join('') + '<button onclick="instAdd(\'plot\')" style="' + B2 + '">+ بند</button>' +
      '<div style="margin-top:10px;font-weight:800;font-size:13px">صورة المخطط / النموذج</div>' + (d.plan ? '<img src="' + esc(d.plan) + '" style="width:100%;border-radius:10px;margin:6px 0"><button onclick="instPlanDel()" style="' + B2 + '">حذف الصورة</button>' : '<input type="file" accept="image/*" onchange="instPic(this,\'plan\')" style="color:#cbd5e1;margin:6px 0">') + '</div>';
    h += imgSec('<i class="fa-solid fa-building" aria-hidden="true"></i> واجهة المبنى', 'facade', d.facade) + imgSec('🧱 الماكيت', 'maquette', d.maquette) + imgSec('🖼 صور المشروع', 'photos', d.photos);
    h += '<div style="' + C + '"><div style="font-weight:900;margin-bottom:4px">📐 تقسيمات الشقق (صورة لكل مساحة، وبعدين تربطها بالوحدات)</div><div style="font-size:11px;color:#94a3b8;margin-bottom:6px">الصورة بتتخزن مرة واحدة وتتربط بأكتر من وحدة، عشان التخزين يفضل خفيف. تقدر ترفع صورة (بتتصغّر لوحدها) أو تحط لينك صورة.</div>' + (d.layouts || []).map(function (l, i) { return '<div style="border:1px solid #c9a24a33;border-radius:12px;padding:8px;margin-bottom:8px"><div style="display:flex;gap:6px"><input id="ipL' + i + 't" value="' + esc(l.t) + '" placeholder="اسم التقسيمة مثلاً: 110 م² نموذج أ" style="' + IN + '"><input id="ipL' + i + 'a" value="' + esc(l.area == null ? '' : l.area) + '" placeholder="المساحة" inputmode="decimal" style="' + IN + ';max-width:90px"><button onclick="instLDel(' + i + ')" style="' + B2 + ';height:42px;margin-top:4px">✕</button></div>' + (l.img ? '<img src="' + esc(l.img) + '" style="width:100%;max-height:160px;object-fit:contain;background:#fff;border-radius:8px">' : '<input type="file" accept="image/*" onchange="instPic(this,\'L' + i + '\')" style="color:#cbd5e1"><div style="display:flex;gap:6px"><input id="ipL' + i + 'u" placeholder="أو لينك صورة https://..." dir="ltr" style="' + IN + '"><button onclick="instLLink(' + i + ')" style="' + B2 + ';height:42px;margin-top:4px">إضافة</button></div>') + '</div>'; }).join('') + '<button onclick="instLAdd()" style="' + B2 + '">+ تقسيمة</button></div>';
    h += '<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px"><i class="fa-solid fa-film" aria-hidden="true"></i> فيديو لكل قطعة (لينك يوتيوب أو تيك توك فقط)</div>' + d.videos.map(function (v, i) { return '<div style="display:flex;gap:6px"><input id="ipV' + i + 't" value="' + esc(v.t) + '" placeholder="اسم الفيديو / رقم القطعة" style="' + IN + '"><input id="ipV' + i + 'u" value="' + esc(v.u) + '" placeholder="لينك يوتيوب أو تيك توك" style="' + IN + ';direction:ltr"><button onclick="instDel(\'videos\',' + i + ')" style="' + B2 + ';height:42px;margin-top:4px">✕</button></div>'; }).join('') + '<button onclick="instAdd(\'videos\')" style="' + B2 + '">+ فيديو</button></div>';
    h += '<div style="font-weight:900;font-size:16px;margin:14px 0 4px"><i class="fa-solid fa-house" aria-hidden="true"></i> الوحدات (' + d.units.length + ')</div>';
    h += '<details style="' + C + ';padding:10px"><summary style="cursor:pointer;font-weight:900"><i class="fa-solid fa-bolt" aria-hidden="true"></i> إنشاء وحدات بسرعة</summary><div style="font-size:12px;color:#cbd5e1;margin:6px 0">مثال: 6 أدوار × 4 شقق = 24 وحدة. تتضاف بأرقام متتالية وبعدين تعدّل مساحة كل وحدة.</div>' +
      '<div style="display:flex;gap:6px"><div style="flex:1">' + f('عدد الأدوار', 'gF', '6', '', 'numeric') + '</div><div style="flex:1">' + f('شقق في الدور', 'gP', '4', '', 'numeric') + '</div></div><div style="display:flex;gap:6px"><div style="flex:1">' + f('أول دور (0 = أرضي)', 'gS', '1', '', 'numeric') + '</div><div style="flex:1">' + f('أول رقم وحدة', 'gN', '1', '', 'numeric') + '</div></div><div style="display:flex;gap:6px"><div style="flex:1">' + f('مساحة افتراضية م²', 'gA', '', '', 'decimal') + '</div><div style="flex:1">' + f('سعر المتر', 'gM', '', '', 'numeric') + '</div></div><button onclick="instGen()" style="' + B + ';width:100%">إنشاء</button></details>';
    h += '<details style="' + C + ';padding:10px"><summary style="cursor:pointer;font-weight:900">🧰 تطبيق على كل الوحدات</summary><div style="display:flex;gap:6px;margin-top:6px"><div style="flex:1">' + f('سعر المتر', 'bM', '', '', 'numeric') + '</div><div style="flex:1">' + f('المقدم %', 'bD', '', '', 'decimal') + '</div></div>' + sel('الحالة', 'bS', [['', '— من غير تغيير —']].concat(Object.keys(ST).map(function (k) { return [k, ST[k][0]]; })), '') +
      '<div style="font-size:11px;color:#94a3b8">التطبيق كمان بيربط التقسيمة بالوحدات اللي ليها نفس المساحة.</div><div style="font-weight:800;font-size:13px">حساب الأقساط تلقائياً = (الإجمالي − المقدم) ÷ عدد الشهور، بدون فوائد. عدّل بعدها لو فيه زيادة.</div><div style="display:flex;gap:10px;margin:6px 0">' + [2, 3, 4].map(function (y) { return '<label><input type="checkbox" id="bC' + y + '" checked> ' + y + ' سنين</label>'; }).join('') + '</div><button onclick="instBulk()" style="' + B + ';width:100%">طبّق</button></details>';
    h += d.units.map(unitForm).join('') + '<button onclick="instAdd(\'units\')" style="' + B2 + ';width:100%">+ إضافة وحدة</button>';
    h += '<div id="ipErr" style="color:#fca5a5;font-size:13px;margin-top:8px"></div><div style="display:flex;gap:8px;margin-top:12px"><button onclick="instSave()" style="' + B + ';flex:1">حفظ</button><button onclick="instCancel()" style="' + B2 + '">إلغاء</button>' + (E.id ? '<button onclick="instProjDel()" style="' + B2 + ';color:#fca5a5">حذف</button>' : '') + '</div>';
    shell(h);
  }
  function closeAll() { E.data.units.forEach(function (u) { u._open = false; }); }
  window.instAdd = function (k) { collect(); var d = E.data; if (k === 'rows' || k === 'plot') d[k].push(['', '']); else if (k === 'videos') d.videos.push({ t: '', u: '' }); else if (k === 'units') { closeAll(); var last = d.units[d.units.length - 1] || {}; d.units.push({ no: '', floor: last.floor == null ? '' : last.floor, status: 'available', ppm: last.ppm || null, plans: [], _open: true }); } draw(); };
  window.instDel = function (k, i) { collect(); E.data[k].splice(i, 1); draw(); };
  window.instGen = function () {
    collect(); var F = num(ev('gF')) || 0, P = num(ev('gP')) || 0, S = num(ev('gS')), N0 = num(ev('gN')) || 1, A = num(ev('gA')), M = num(ev('gM')); if (!F || !P || F * P > 120) { alert('اكتب عدد أدوار وشقق صحيح'); return; } closeAll();
    for (var fl = 0; fl < F; fl++) for (var k = 0; k < P; k++) E.data.units.push({ no: String(N0++), floor: String((S == null ? 1 : S) + fl), status: 'available', area: A, ppm: M, plans: [] });
    draw(); };
  window.instBulk = function () {
    collect(); var M = num(ev('bM')), D = num(ev('bD')), S = ev('bS'), ys = [2, 3, 4].filter(function (y) { return chk('bC' + y); });
    E.data.units.forEach(function (u) { if (M) u.ppm = M; if (D != null) { u.down_pct = D; u.down_amt = null; } if (S) u.status = S; if (!u.layout) { var ml = (E.data.layouts || []).filter(function (l) { return l.area && u.area && Math.abs(l.area - u.area) < 0.5; })[0]; if (ml) u.layout = ml.k; } var c = calc(u); if (c.total && ys.length) u.plans = ys.map(function (y) { return { y: y, v: planCalc(u, { y: y }, E.data.freq || 'شهري').v }; }); });
    draw(); };
  window.instPlanDel = function () { collect(); E.data.plan = ''; draw(); };
  function shrink(file) { return new Promise(function (ok) { var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () { var s = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.66)); }; im.onerror = function () { ok(null); }; im.src = r.result; }; r.readAsDataURL(file); }); }
  function imgSec(t, k, arr) { return '<div style="' + C + '"><div style="font-weight:900;margin-bottom:6px">' + t + '</div><div style="display:flex;gap:6px;flex-wrap:wrap">' + (arr || []).map(function (x, i) { return '<div style="position:relative"><img src="' + esc(x) + '" style="width:80px;height:80px;object-fit:cover;border-radius:8px"><button onclick="instDel(\'' + k + '\',' + i + ')" style="position:absolute;top:2px;left:2px;background:#000a;color:#fff;border:0;border-radius:6px">✕</button></div>'; }).join('') + '</div><input type="file" accept="image/*" multiple onchange="instPic(this,\'' + k + '\')" style="color:#cbd5e1;margin-top:8px"><div style="display:flex;gap:6px"><input id="lk_' + k + '" placeholder="أو لينك صورة https://..." dir="ltr" style="' + IN + '"><button onclick="instLink(\'' + k + '\')" style="' + B2 + ';height:42px;margin-top:4px">إضافة</button></div></div>'; }
  function okUrl(u) { return /^https:\/\/[^\s]+$/i.test((u || '').trim()); }
  window.instLink = function (k) { collect(); var u = ev('lk_' + k).trim(); if (!okUrl(u)) { alert('اكتب لينك صورة يبدأ بـ https://'); return; } E.data[k].push(u); draw(); };
  window.instLAdd = function () { collect(); var L = E.data.layouts; L.push({ k: 'L' + Date.now().toString(36), t: '', area: null, img: '' }); draw(); };
  window.instLDel = function (i) { collect(); var k = E.data.layouts[i].k; E.data.layouts.splice(i, 1); E.data.units.forEach(function (u) { if (u.layout === k) u.layout = ''; }); draw(); };
  window.instLLink = function (i) { collect(); var u = ev('ipL' + i + 'u').trim(); if (!okUrl(u)) { alert('اكتب لينك صورة يبدأ بـ https://'); return; } E.data.layouts[i].img = u; draw(); };
  window.instPic = function (inp, k) { collect(); var fs = Array.prototype.slice.call(inp.files || []).slice(0, 8); Promise.all(fs.map(shrink)).then(function (a) { a = a.filter(Boolean); if (k === 'plan') E.data.plan = a[0] || ''; else if (/^L/.test(k)) E.data.layouts[Number(k.slice(1))].img = a[0] || ''; else E.data[k] = (E.data[k] || []).concat(a).slice(0, 12); draw(); }); };
  window.instCancel = function () { try { history.back(); } catch (e) { E = null; draw(); } };
  window.instSave = function () {
    collect(); var d = E.data, err = document.getElementById('ipErr');
    if ((E.name || '').trim().length < 2) { err.textContent = 'اكتب اسم المشروع'; return; }
    if (!d.delivery_date || !d.delivery_status) { err.textContent = 'موعد الاستلام وحالة التشطيب مطلوبين'; return; }
    d.rows = d.rows.filter(function (r) { return r[0] || r[1]; }); d.plot = d.plot.filter(function (r) { return r[0] || r[1]; }); d.videos = d.videos.filter(function (v) { return v.u || v.t; }); for (var vi = 0; vi < d.videos.length; vi++) { var vu = (d.videos[vi].u || '').trim(); if (vu && !/^https?:\/\/(www\.|m\.|vm\.|vt\.)?(youtube\.com|youtu\.be|tiktok\.com)\//i.test(vu)) { err.textContent = 'الفيديو لازم لينك يوتيوب أو تيك توك'; return; } d.videos[vi].u = vu; }
    d.units = d.units.filter(function (u) { return u.no || u.area || u.ppm; });
    for (var i = 0; i < d.units.length; i++) { var u = d.units[i], t = 'وحدة ' + (i + 1) + ': ';
      if (!u.no) { err.textContent = t + 'اكتب رقم الوحدة'; return; } if (u.floor == null || u.floor === '') { err.textContent = t + 'اختار الدور'; return; } if (!u.area || !u.ppm) { err.textContent = t + 'اكتب المساحة وسعر المتر'; return; }
      if (String(u.floor) === '0' && !u.garden_area) { err.textContent = t + 'الدور الأرضي: اكتب مساحة الحديقة'; return; }
      if (!u.roof_area || String(u.floor) === '0') { delete u.roof_area; delete u.roof_ppm; } else if (!u.roof_ppm) { err.textContent = t + 'اكتب سعر متر الروف'; return; }
      if (String(u.floor) !== '0') { delete u.garden_area; delete u.garden_ppm; } else if (!u.garden_ppm) u.garden_ppm = Math.round(u.ppm / 4);
      var c = calc(u); u.down_pct = c.pct == null ? null : c.pct; u.down_amt = c.da || null; u.total = c.total;
      u.plans = (u.plans || []).filter(function (x) { return x.y && x.v; }); delete u._open; delete u.price;
    }
    var bad = (d.facade || []).concat(d.maquette || [], d.photos || []).concat((d.layouts || []).map(function (l) { return l.img; }), d.units.map(function (u) { return u.layout_url; })).filter(function (x) { return x && !/^(data:image\/|https:\/\/)/i.test(x); }); if (bad.length) { err.textContent = 'في لينك صورة مش https'; return; }
    d.layouts = (d.layouts || []).filter(function (l) { return l.img; });
    var nol = d.units.filter(function (u) { return !(u.layout || u.layout_url); }).length; if (nol && !confirm(nol + ' وحدة من غير تقسيمة. تحفظ كده؟')) return;
    save(E.id, E.parent, 'project', E.name, d, E.active, E.id ? (byId(E.id) || {}).sort : (N.length + 1)).then(function (r) { var was = E.id; gid = E.parent; pid = was || (r && r.id) || null; return refresh().then(function () { E = null; if (was) { try { history.back(); } catch (e) { draw(); } } else { try { history.replaceState({ inst: 1, d: dep(), g: gid, p: pid, f: null }, '', base() + '#inst/' + (gid || 0) + '/' + (pid || 0)); } catch (e) { } draw(); } }); }).catch(function () { err.textContent = 'تعذر الحفظ (تأكد إنك داخل أدمن)'; });
  };
  window.instProjDel = function () { if (!confirm('حذف المشروع نهائياً؟')) return; var i = E.id; rpc('admin_inst_delete', { p_id: i }, tok).then(function () { E = null; return refresh(); }).then(function () { try { history.go(-2); } catch (e) { pid = null; draw(); } }).catch(function () { alert('تعذر الحذف'); }); };

  /* ---------- إشعار الأدمن بطلبات الحجز الجديدة (فحص دوري والصفحة مفتوحة) ---------- */
  function badge(n) { var b = document.getElementById('instBtn'); if (!b) return; var e = document.getElementById('instBadge'); if (!n) { if (e) e.remove(); return; } if (!e) { e = document.createElement('span'); e.id = 'instBadge'; e.style.cssText = 'background:#dc2626;color:#fff;border-radius:999px;padding:0 7px;font-size:11px;font-weight:900;margin-inline-start:6px'; b.appendChild(e); } e.textContent = n; }
  function watch() {
    if (typeof isAdminMode === 'undefined' || isAdminMode !== true) return;
    Promise.resolve(window.cloudGetToken ? window.cloudGetToken() : null).then(function (t) { return t ? rpc('admin_inst_requests', {}, t) : null; }).then(function (r) {
      if (!r) return; REQS = r; var nw = r.filter(function (x) { return x.status === 'new'; }); badge(nw.length);
      var seen = 0; try { seen = Number(localStorage.getItem('inst_req_notified') || 0); } catch (e) { }
      var fresh = nw.filter(function (x) { return x.id > seen; }), mx = r.reduce(function (m, x) { return Math.max(m, x.id); }, seen);
      try { localStorage.setItem('inst_req_notified', String(mx)); } catch (e) { }
      if (fresh.length) { var x = fresh[0]; try { showToast('📩 طلب حجز جديد: ' + x.group_name + ' - وحدة ' + x.unit_no + ' (' + x.client_name + ')' + (fresh.length > 1 ? ' +' + (fresh.length - 1) : '')); } catch (e) { } try { playListingChime(); } catch (e) { } if (document.getElementById('instModal') && root().style.display !== 'none' && !gid && !pid && !E) draw(); }
    }).catch(function () { });
  }
  setTimeout(watch, 6000); setInterval(watch, 45000);
  /* ---------- زر في القائمة الجانبية ---------- */
  (function btn() {
    function add() {
      if (document.getElementById('instBtn')) return true;
      var anchor = document.getElementById('wsBtn') || document.querySelector('#flexibleMenuDrawer button[onclick*="selectSectionFromDrawer(\'factories\')"]'); if (!anchor) return false;
      var b = document.createElement('button'); b.id = 'instBtn'; b.type = 'button'; b.className = 'bg-navy-800 hover:bg-gold-500 hover:text-navy-950 text-white px-3 py-2.5 rounded-xl flex items-center gap-2 transition cursor-pointer';
      b.onclick = function () { try { if (typeof toggleFlexibleMenuDrawer === 'function') toggleFlexibleMenuDrawer(); } catch (e) { } window.instOpen(); };
      b.innerHTML = '<span><i class="fa-solid fa-building" aria-hidden="true"></i></span> وحدات سكنية بالتقسيط'; anchor.insertAdjacentElement('afterend', b); return true;
    }
    var n = 0, t = setInterval(function () { if (add() || ++n > 40) clearInterval(t); }, 300);
  })();
  /* زر في الصف العلوي للصفحة الرئيسية (جنب الشركات) */
  (function topBtn() {
    function add() {
      if (document.getElementById('instTopBtn')) return true;
      var h = document.querySelector('header .flex.flex-wrap.items-center.gap-1\\.5'); if (!h) return false;
      var co = document.getElementById('coBtn'); if (!co) return false;
      var trio = document.getElementById('hdrTrio');
      if (!trio) { trio = document.createElement('div'); trio.id = 'hdrTrio'; trio.style.cssText = 'display:flex;align-items:stretch;gap:8px;width:100%;box-sizing:border-box'; h.insertBefore(trio, h.firstChild); }
      co.style.cssText = 'background:#1d3354;color:#e6c36a;border:1px solid #c9a24a99;font-weight:900;cursor:pointer';
      trio.appendChild(co);
      var opp = document.getElementById('tab-opportunity');
      if (opp) { opp.className = 'opp-blink'; opp.style.cssText = 'background:#dc2626;color:#fff;border:0;cursor:pointer'; trio.appendChild(opp); }
      var b = document.createElement('button'); b.id = 'instTopBtn'; b.type = 'button'; b.onclick = function () { window.instOpen(); };
      b.style.cssText = 'background:#1d3354;color:#e6c36a;border:1px solid #c9a24a99;font-weight:900;cursor:pointer';
      b.innerHTML = '<i class="fa-solid fa-building" aria-hidden="true"></i> وحدات سكنية بالتقسيط';
      trio.appendChild(b); return true;
    }
    var n = 0, t = setInterval(function () { if (add() || ++n > 40) clearInterval(t); }, 300);
  })();
  /* استرجاع الشاشة بعد إعادة تحميل التطبيق (الحالة في الـ hash) */
  window.addEventListener('load', function () { setTimeout(function () {
    var m = /^#inst\/(\d+)\/(\d+)/.exec(location.hash); if (!m || modalOpen()) return; var g = Number(m[1]) || null, p = Number(m[2]) || null;
    try { history.replaceState(history.state, '', base()); } catch (e) { }
    gid = pid = E = RQ = null; push(); if (g) { gid = g; push(); } if (p) { pid = p; push(); } load();
  }, 1200); });
})();
