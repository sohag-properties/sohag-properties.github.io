/* "الشركات داخل المدينة": public section. Data comes from the companies_public() function. */
(function () {
  'use strict';
  var URL_ = 'https://ddjdejmzuucdbsprigbz.supabase.co', KEY = 'sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var C = 'background:#13233b;border:1px solid #c9a24a55;border-radius:16px;padding:14px;margin:10px 0';
  var B = 'background:linear-gradient(90deg,#c9a24a,#e6c36a);color:#0b1626;font-weight:900;border:0;border-radius:12px;padding:10px 16px;cursor:pointer;font-size:14px;text-decoration:none;display:inline-block';
  var B2 = 'background:#1d3354;color:#e6c36a;font-weight:800;border:1px solid #c9a24a66;border-radius:12px;padding:9px 14px;cursor:pointer;font-size:13px;text-decoration:none;display:inline-block';
  var D = null, cur = null;
  function root() { var m = document.getElementById('coModal'); if (!m) { m = document.createElement('div'); m.id = 'coModal'; m.style.cssText = 'position:fixed;inset:0;z-index:9980;background:#0b1626;overflow:auto;direction:rtl;color:#fff;display:none'; document.body.appendChild(m); var st = document.createElement('style'); st.textContent = '@keyframes coIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}#coModal>div{animation:coIn .28s ease both}#coModal{scroll-behavior:smooth}#coTrack::-webkit-scrollbar{display:none}'; document.head.appendChild(st); } return m; }
  /* history layers: each screen inside the companies modal is one back step */
  var coDepth = 0, coStack = [], coSkip = 0, coNP = false;
  function coHide() { root().style.display = 'none'; document.body.style.overflow = ''; }
  window.coClose = function () { var n = coDepth; coDepth = 0; coStack = []; coHide(); if (n) { coSkip = n; try { history.go(-n); } catch (e) { coSkip = 0; } } };
  window.__coBack = function () {
    if (coSkip > 0) { coSkip--; return true; }
    var m = document.getElementById('coModal');
    if (!m || m.style.display === 'none' || !coDepth) return false;
    coDepth--;
    if (coDepth <= 0 || !coStack.length) { coDepth = 0; coStack = []; coHide(); }
    else { m.innerHTML = coStack.pop(); m.scrollTop = 0; }
    return true;
  };
  function shell(h) { var m = root(); if (m.style.display !== 'none' && m.innerHTML) { if (!coNP) { coStack.push(m.innerHTML); coDepth++; try { history.pushState({ co: coDepth }, ''); } catch (e) { } } } else { coStack = []; coDepth = 1; try { history.pushState({ co: 1 }, ''); } catch (e) { } } m.style.display = 'block'; document.body.style.overflow = 'hidden'; m.innerHTML = '<div style="max-width:560px;margin:0 auto;padding:14px"><div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:900;font-size:19px;color:#e6c36a">الشركات داخل المدينة</div><button onclick="coClose()" style="' + B2 + '">إغلاق ✕</button></div>' + h + '</div>'; }
  function img(b, w, r) { if (!b) return ''; var t = b.charAt(0) === 'i' ? 'image/png' : 'image/jpeg'; return '<img src="data:' + t + ';base64,' + b + '" style="width:' + w + 'px;height:' + w + 'px;object-fit:contain;border-radius:' + r + 'px;background:#fff">'; }
  /* v411: قرار المالك — القسم على اللايف «قريباً» بس. القسم الكامل على الستيدج (stage-goldbiz). */
  window.CO_SOON = false;
  window.coSoon = function () {
    var m = root();
    coStack = []; coDepth = 1; try { history.pushState({ co: 1 }, ''); } catch (e) { }
    m.style.display = 'block'; document.body.style.overflow = 'hidden';
    m.innerHTML = '<div style="max-width:560px;margin:0 auto;padding:14px"><div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:900;font-size:19px;color:#e6c36a">الشركات داخل المدينة</div><button onclick="coClose()" style="' + B2 + '">إغلاق ✕</button></div>'
      + '<div style="' + C + ';margin-top:26px;text-align:center;padding:26px 16px">'
      + '<div style="font-size:38px;line-height:1">🏢</div>'
      + '<div style="font-weight:900;font-size:20px;color:#e6c36a;margin-top:10px">قريباً</div>'
      + '<div style="font-size:13px;color:#cbd5e1;margin-top:8px;line-height:1.9">قسم الشركات داخل المدينة هيفتح قريب — الشركات ومشروعاتها ووحداتها في مكان واحد.</div>'
      + '</div></div>';
  };
  /* v412: زر الرجوع في الأندرويد/السحب كان بيقفل القسم ويطلّع للرئيسية — بقى خطوة واحدة */
  window.addEventListener('popstate', function (ev) {
    if (ev && ev.__pmHandled) return;
    try { if (window.__coBack && window.__coBack()) { if (ev) ev.__pmHandled = true; } } catch (e) { }
  });
  window.coOpen = function () {
    if (window.CO_SOON) { window.coSoon(); return; }
    shell('<div style="' + C + '">...</div>');
    fetch(URL_ + '/rest/v1/rpc/companies_public', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: '{}' }).then(function (r) { return r.json(); }).then(function (l) { D = (Array.isArray(l) ? l : []).concat(window.STAGE_CO || []); /* v18: منع تكرار نفس الشركة بالاسم (رد السيرفر + STAGE_CO) — بنسيب أول ظهور */ var _seen = {}; D = D.filter(function (c) { var n = String((c && c.name) || '').replace(/\s+/g, ' ').trim(); if (_seen[n]) return false; _seen[n] = 1; return true; }); try { window.CO_LIST = D; } catch (e) {} coNP = true; try { list(); } finally { coNP = false; } }).catch(function () { coNP = true; shell('<div style="' + C + '">تعذر التحميل. حاول تاني</div>'); coNP = false; });
  };
  function list() {
    shell(D.length ? '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:10px;margin-top:30px">' + D.map(function (c, i) { return '<div style="display:flex;flex-direction:column;align-items:center">' +
      '<div style="width:116px;height:116px;border-radius:50%;border:3px solid #c9a24a;box-shadow:0 6px 18px #0008;overflow:hidden;background:' + (c.logo ? '#fff' : 'linear-gradient(135deg,#0b1626,#1d3354)') + ';display:flex;align-items:center;justify-content:center;font-size:44px;position:relative;z-index:1;margin-bottom:-26px">' + (c.logo ? '<img src="data:image/jpeg;base64,' + c.logo + '" style="width:84%;height:84%;object-fit:contain">' : '🏢') + '</div>' +
      '<div style="width:100%;background:#13233b;border:1px solid #c9a24a55;border-radius:16px;overflow:hidden">' +
      '<button onclick="coIntro(' + i + ')" style="background:none;border:0;padding:32px 10px 10px;color:#fff;width:100%;text-align:center;cursor:pointer;font-family:inherit"><div style="font-weight:900;font-size:14px;line-height:1.5">' + esc(c.name) + '</div><div style="font-size:11px;color:#cbd5e1;margin-top:3px">' + (c.projects.length ? c.projects.length + ' مشروع' : '') + '</div><div style="margin-top:6px;color:#4ade80;font-size:11px;font-weight:800">اضغط للدخول ◀</div></button>' +
      '</div></div>'; }).join('') + '</div>' : '<div style="' + C + ';text-align:center;color:#cbd5e1">قريبًا: الشركات العاملة داخل مدينة سوهاج الجديدة ومشروعاتها</div>');
  }
  var WA = '201112303616'; function waNum() { var w = D && D[cur] && D[cur].whatsapp; return w ? String(w).replace(/\D/g, '') : WA; }
  function fm(n) { var _x = Number(n); return isFinite(_x) ? _x.toLocaleString('en-US') : '—'; }
  function has(n) { return n !== null && n !== undefined && n !== '' && isFinite(Number(n)); }
  function rowIf(k, v, hl) { return (v === '' || v === null || v === undefined) ? '' : row(k, v, hl); }
  function soon() { return '<div style="margin:8px;padding:26px 10px;text-align:center;background:#0f1f35;border:1px dashed #c9a24a66;border-radius:12px;color:#cbd5e1;font-weight:800;font-size:13px">🖼️ الصور قريباً</div>'; }
  /* v22: حالة الوحدة (مباع/محجوز) بتيجي من لوحة الإدارة وتظهر شارة على كارت الوحدة */
  function ustat(u) { return u && u.status === 'sold' ? ' <span style="background:#b91c1c;color:#fff;border-radius:8px;padding:2px 8px;font-size:12px">مباع</span>' : u && u.status === 'reserved' ? ' <span style="background:#b45309;color:#fff;border-radius:8px;padding:2px 8px;font-size:12px">محجوز</span>' : ''; }
  window.coImgFall = function (el) { if (!el || el.__fb) return; el.__fb = 1; el.onerror = null; var d = document.createElement('div'); d.style.cssText = 'margin:8px;padding:26px 10px;text-align:center;background:#0f1f35;border:1px dashed #c9a24a66;border-radius:12px;color:#cbd5e1;font-weight:800;font-size:13px'; d.textContent = '🖼️ الصور قريباً'; if (el.parentNode) el.parentNode.replaceChild(d, el); };
  /* v25: خطة التقسيط بيانات لكل مشروع (extra.installment): نسبة المقدم + عدد السنوات + دورية القسط */
  var COFREQ = { monthly: { per: 12, lbl: 'القسط الشهري', short: 'شهري', one: 'شهر' }, quarterly: { per: 4, lbl: 'القسط الربع سنوي', short: 'ربع سنوي', one: 'قسط' }, semi: { per: 2, lbl: 'القسط النصف سنوي', short: 'نصف سنوي', one: 'قسط' }, annual: { per: 1, lbl: 'القسط السنوي', short: 'سنوي', one: 'قسط' } };
  function coYears(y) { return y === 1 ? 'سنة' : y === 2 ? 'سنتين' : y + ' سنوات'; }
  function coPlan(e) { var q = e && e.installment; if (!q || q.years == null || q.down_pct == null || !COFREQ[q.freq]) return null; var y = Number(q.years), pc = Number(q.down_pct); if (!(y > 0) || isNaN(pc)) return null; var f = COFREQ[q.freq], n = Math.round(y * f.per); if (!(n > 0)) return null; return { pc: pc, years: y, f: f, n: n, note: q.note || '' }; }
  function coInst(u, e) {
    var pl = coPlan(e);
    if (!pl) return row('التقسيط', 'التقسيط عند الاستفسار');
    var head = row('نظام التقسيط', pl.pc + '% مقدم — ' + coYears(pl.years) + ' — ' + pl.f.short + ' (' + pl.n + ' ' + pl.f.one + ')') + (pl.note ? row('ملاحظة الخطة', esc(pl.note)) : '');
    if (u.review || !has(u.total)) return head;
    var tot = Number(u.total), dn = Math.ceil(tot * pl.pc / 100 / 1000) * 1000, inst = Math.round((tot - dn) / pl.n);
    if (!isFinite(tot) || tot <= 0 || !isFinite(dn) || !isFinite(inst) || inst <= 0) return row('التقسيط', 'التقسط عند الاستفسار') + head;
    return row('المقدم (' + pl.pc + '%)', fm(dn) + ' ج') + row(pl.f.lbl + ' (' + pl.n + ' ' + pl.f.one + ')', fm(inst) + ' ج') + head;
  }
  function sec(t) { return '<div style="font-weight:900;margin:16px 0 6px;color:#e6c36a;font-size:15px">' + t + '</div>'; }
  function pimg(p, r) { if (!p) return soon(); return '<img loading="lazy" onerror="coImgFall(this)" src="' + esc(p) + '" style="width:100%;border-radius:' + (r || 12) + 'px;display:block">'; }
  window.coShow = function (i) {
    var c = D[i], x = c.extra || {}; cur = i;
    var works = (x.works || []).map(function (w) { return '<div style="display:flex;gap:10px;margin:8px 0"><div style="min-width:48px;height:48px;border-radius:50%;border:2px solid #c9a24a;color:#e6c36a;font-weight:900;font-size:13px;display:flex;align-items:center;justify-content:center">' + esc(w.year) + '</div><div style="flex:1;font-size:13px;line-height:1.7">' + esc(w.text) + (w.img ? '<div style="display:flex;gap:6px;margin-top:6px">' + w.img.map(function (u) { return '<div style="flex:1">' + pimg(u, 10) + '</div>'; }).join('') + '</div>' : '') + '</div></div>'; }).join('');
    shell('<button onclick="coList()" style="' + B2 + ';margin-top:8px">◀ كل الشركات</button>' +
      '<div style="display:flex;flex-direction:column;align-items:center;margin:14px 0 14px"><div style="width:110px;height:110px;border-radius:50%;background:' + (c.logo ? '#fff' : 'radial-gradient(circle at 30% 28%,#f3d98a,#a8801f)') + ';box-shadow:0 0 0 4px #0b1626,0 0 0 7px #c9a24a,0 10px 30px #c9a24a55;display:flex;align-items:center;justify-content:center;overflow:hidden;font-size:50px">' + (c.logo ? '<img src="data:image/jpeg;base64,' + c.logo + '" style="width:84%;height:84%;object-fit:contain">' : '🏢') + '</div><div style="font-weight:900;font-size:21px;color:#e6c36a;margin-top:14px;text-align:center">' + esc(c.name) + '</div>' + (x.tagline ? '<div style="color:#cbd5e1;font-size:12px;margin-top:4px;text-align:center">' + esc(x.tagline) + '</div>' : '') + (x.since ? '<div style="color:#cbd5e1;font-size:12px;text-align:center">منذ ' + x.since + '</div>' : '') + '</div>' +
      (x.cover ? '<div style="margin-top:4px">' + pimg(x.cover, 16) + '</div>' : '') +
      '<div style="' + C + '">' + (c.about ? '<div style="margin-top:10px;font-size:13px;color:#e2e8f0;line-height:1.8;white-space:pre-wrap">' + esc(c.about) + '</div>' : '') +
      '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">' + (c.phone ? '<a href="tel:' + esc(c.phone) + '" style="' + B + '">اتصال</a>' : '') + (c.whatsapp ? '<a target="_blank" rel="noopener" href="https://wa.me/' + String(c.whatsapp).replace(/\D/g, '') + '" style="' + B2 + '">واتساب</a>' : '') + (c.website ? '<a target="_blank" rel="noopener" href="' + esc(/^https?:/.test(c.website) ? c.website : 'https://' + c.website) + '" style="' + B2 + '">الموقع</a>' : '') + '</div></div>' +
      (c.video ? sec('فيديو من أعمال الشركة') + vid(c.video) : '') + (x.features ? sec('ما يميزنا') + '<div style="display:flex;gap:6px;flex-wrap:wrap">' + x.features.map(function (f) { return '<span style="background:#1d3354;border:1px solid #c9a24a66;border-radius:10px;padding:6px 10px;font-size:12px">' + esc(f) + '</span>' }).join('') + '</div>' : '') +
      (x.vision ? sec('رؤيتنا') + '<div style="font-size:13px;line-height:1.8">' + esc(x.vision) + '</div>' : '') + (x.mission ? sec('رسالتنا') + '<div style="font-size:13px;line-height:1.8">' + esc(x.mission) + '</div>' : '') +
      (x.values ? sec('قيمنا') + '<div style="font-size:13px">' + x.values.map(esc).join(' • ') + '</div>' : '') +
      (works ? sec('أعمالنا السابقة') + '<div style="' + C + '">' + works + '</div>' : '') +
      sec('المشروعات') +
      (c.projects.length ? c.projects.map(function (p, j) { var e = p.extra || {}; return '<button onclick="coProj(' + i + ',' + j + ')" style="' + C + ';width:100%;text-align:right;color:#fff;cursor:pointer;display:block">' + (e.hero ? pimg(e.hero, 12) : (p.photo ? '<img src="data:image/jpeg;base64,' + p.photo + '" style="width:100%;border-radius:12px">' : '')) + '<div style="font-weight:900;margin-top:8px;font-size:16px">' + esc(p.name) + '</div><div style="font-size:12px;color:#e6c36a">' + esc([p.kind, p.status].filter(Boolean).join(' - ')) + '</div><div style="margin-top:8px;color:#e6c36a;font-size:13px;font-weight:800">عرض المشروع ◀</div></button>'; }).join('') : '<div style="' + C + ';color:#cbd5e1;font-size:13px">لا توجد مشروعات مضافة بعد</div>'));
  };
  function vid(u) { var t = /tiktok\.com\/(?:@[\w.\-]+\/video|embed\/v2)\/(\d{8,25})/.exec(u || ''); if (t) return '<div style="display:flex;justify-content:center"><iframe src="https://www.tiktok.com/embed/v2/' + t[1] + '" style="width:100%;max-width:340px;height:600px;border:0;border-radius:12px" allowfullscreen loading="lazy"></iframe></div><div style="text-align:center;margin-top:8px"><a target="_blank" rel="noopener" href="' + esc(u) + '" style="' + B2 + '">افتح الفيديو على تيك توك</a></div>'; if (/tiktok\.com/.test(u || '')) return '<a target="_blank" rel="noopener" href="' + esc(u) + '" style="' + B + '">▶ شاهد الفيديو على تيك توك</a>'; return vid0(u); }
  function vid0(u) { if (/\.(mp4|webm|mov)(\?|$)/i.test(u || '') || /^co\//.test(u || '')) return '<video controls playsinline preload="metadata" poster="co/aman/mall-poster.jpg" style="width:100%;max-height:70vh;border-radius:12px;background:#000" src="' + esc(u) + '"></video>'; var m = /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/.exec(u || ''); if (m) return '<iframe src="https://www.youtube.com/embed/' + m[1] + '" style="width:100%;aspect-ratio:16/9;border:0;border-radius:12px" allowfullscreen></iframe>'; return u ? '<a target="_blank" rel="noopener" href="' + esc(u) + '" style="' + B + '">▶ مشاهدة الفيديو</a>' : ''; }
  function bookUrl(p, u) { var t = 'السلام عليكم، عايز أحجز ' + (u ? (u.type === 'shop' ? 'محل رقم ' : 'مكتب رقم ') + u.no + ' في ' : '') + p.name + ' (' + D[cur].name + ')'; return 'https://wa.me/' + waNum() + '?text=' + encodeURIComponent(t); }
  function row(k, v, hl) { return '<div style="display:flex;justify-content:space-between;gap:8px;padding:7px 10px;border-top:1px solid #ffffff14;font-size:13px' + (hl ? ';background:#c9a24a22;font-weight:900;color:#e6c36a' : '') + '"><span style="color:#cbd5e1' + (hl ? ';color:#e6c36a' : '') + '">' + k + '</span><span>' + v + '</span></div>'; }

  window.coCalc = function (i, j, type, no) {
    var p = D[i].projects[j], u = (p.extra.units || []).filter(function (x) { return x.type === type && x.no === no; })[0], k = type + no;
    var el = document.getElementById('cc-' + k), sel = document.getElementById('ccm-' + k), mode = sel ? sel.value : 'q';
    if (!u || !has(u.total) || !has(u.qsT)) { if (el) el.innerHTML = '<div style="font-size:12px;color:#cbd5e1">حاسبة الأقساط مش متاحة للوحدة دي.</div>'; return; }
    var down = Math.round(u.total * 0.05), rest = u.total - down, n = (mode === 's') ? 10 : Math.round(rest / u.qsT), per = Math.round(rest / n);
    var rows = '', left = rest;
    for (var a = 1; a <= n; a++) { var amt = (a === n) ? left : per; left -= amt; rows += '<tr style="border-top:1px solid #ffffff14"><td style="padding:5px">' + a + '</td><td>' + fm(amt) + '</td><td>' + fm(left) + '</td></tr>'; }
    el.innerHTML = '<div style="display:flex;gap:8px;flex-wrap:wrap;font-size:12px;margin-bottom:8px"><div style="flex:1;min-width:110px;background:#1d3354;border-radius:10px;padding:8px">المقدم (5%)<br><b style="color:#e6c36a;font-size:15px">' + fm(down) + ' ج</b></div><div style="flex:1;min-width:110px;background:#1d3354;border-radius:10px;padding:8px">قيمة القسط ' + (mode === 's' ? '(كل 6 شهور)' : '(كل 3 شهور)') + '<br><b style="color:#e6c36a;font-size:15px">' + fm(per) + ' ج</b></div><div style="flex:1;min-width:110px;background:#1d3354;border-radius:10px;padding:8px">عدد الأقساط<br><b style="color:#e6c36a;font-size:15px">' + n + '</b></div></div>' +
      '<div style="max-height:260px;overflow:auto;border-radius:10px"><table style="width:100%;font-size:12px;text-align:center;border-collapse:collapse"><tr style="background:#1d3354;color:#e6c36a;position:sticky;top:0"><td style="padding:6px">رقم القسط</td><td>القسط</td><td>المتبقي</td></tr>' + rows + '</table></div>' +
      '<div style="font-size:10px;color:#94a3b8;margin-top:6px">جدول استرشادي لتوضيح المبالغ فقط، غير مرتبط بتواريخ. المقدم 5% من السعر والباقي يتقسم على الأقساط.</div>';
  };
  function calcBox(i, j, u) {
    var k = u.type + u.no, f = 'coCalc(' + i + ',' + j + ',\'' + u.type + '\',' + u.no + ')';
    return '<details ontoggle="if(this.open)' + f + '" style="margin:0 10px 10px;background:#0f1f35;border:1px solid #c9a24a55;border-radius:12px;padding:8px"><summary style="cursor:pointer;font-weight:900;color:#e6c36a;font-size:13px">🧮 حاسبة الأقساط</summary><div style="margin-top:8px;font-size:12px"><label>اختار نظام القسط<select id="ccm-' + k + '" onchange="' + f + '" style="width:100%;padding:7px;border-radius:8px;color:#000;margin-top:3px"><option value="q">ربع سنوي (كل 3 شهور)</option><option value="s">نصف سنوي (كل 6 شهور)</option></select></label></div><div id="cc-' + k + '" style="margin-top:8px"></div></details>';
  }
  var coIdx = 0;
  function coCur() { var t = document.getElementById('coTrack'); if (!t) return -1; var c = t.children, m = t.getBoundingClientRect(), mid = m.left + m.width / 2, b = 0, bd = 1e9; for (var k = 0; k < c.length; k++) { var r = c[k].getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid); if (d < bd) { bd = d; b = k; } } return b; }
  var syncT = 0;
  window.coSync = function () { if (syncT) return; syncT = requestAnimationFrame(function () { syncT = 0; var t = document.getElementById('coTrack'), n = document.getElementById('coCnt'); if (!t || !n) return; n.textContent = (coCur() + 1) + ' / ' + t.children.length; }); };
  window.coGo = function (d) { var t = document.getElementById('coTrack'); if (!t) return; var k = Math.max(0, Math.min(t.children.length - 1, coCur() + d)); t.children[k].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); };
  var TAB = 'shop';
  window.coTab = function (i, j, t) { TAB = t; coNP = true; try { coProj(i, j, true); } finally { coNP = false; } };
  /* جدول أقساط ربع سنوي: 20 قسط على 5 سنين، الباقي بعد المقدم ÷ 20، مبالغ بدون تواريخ */
  function instTable(u) {
    if (!has(u.total) || !has(u.down)) return '';
    var rest = Number(u.total) - Number(u.down), n = 20;
    if (!(rest > 0)) return '';
    var per = Math.round(rest / n), rows = '', left = rest;
    for (var i = 1; i <= n; i++) { var amt = (i === n) ? left : per; left -= amt; rows += '<tr style="border-top:1px solid #ffffff14"><td style="padding:5px">' + i + '</td><td>' + fm(amt) + '</td><td>' + fm(left) + '</td></tr>'; }
    return '<div style="margin:0 10px 10px;background:#0f1f35;border:1px solid #c9a24a55;border-radius:12px;padding:8px">' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;font-size:12px;margin-bottom:6px">' +
      '<div style="flex:1;min-width:100px;background:#1d3354;border-radius:10px;padding:8px">المقدم<br><b style="color:#e6c36a;font-size:14px">' + fm(u.down) + ' ج</b></div>' +
      '<div style="flex:1;min-width:100px;background:#1d3354;border-radius:10px;padding:8px">القسط الربع سنوي<br><b style="color:#e6c36a;font-size:14px">' + fm(per) + ' ج</b></div>' +
      '<div style="flex:1;min-width:100px;background:#1d3354;border-radius:10px;padding:8px">عدد الأقساط<br><b style="color:#e6c36a;font-size:14px">' + n + ' (5 سنين)</b></div></div>' +
      '<details style="background:#0b1626;border:1px solid #c9a24a33;border-radius:10px;padding:6px"><summary style="cursor:pointer;font-weight:900;color:#e6c36a;font-size:13px">📋 جدول الأقساط (20 قسط ربع سنوي)</summary>' +
      '<div style="max-height:240px;overflow:auto;border-radius:8px;margin-top:6px"><table style="width:100%;font-size:12px;text-align:center;border-collapse:collapse"><tr style="background:#1d3354;color:#e6c36a;position:sticky;top:0"><td style="padding:6px">القسط</td><td>المبلغ</td><td>المتبقي</td></tr>' + rows + '</table></div>' +
      '<div style="font-size:10px;color:#94a3b8;margin-top:6px">جدول استرشادي للمبالغ فقط بدون تواريخ. الباقي بعد المقدم مقسوم على 20 قسط ربع سنوي (5 سنين).</div></details></div>';
  }
  /* staging: plain project (no plan images, no installment row). Used by Diyar / Iconic Mall. */
  function coProjPlain(i, j, keep, c, p, e, us) {
    var nS = us.filter(function (u) { return u.type === 'shop'; }).length, nP = us.length - nS, gone = e.gone || [];
    var cards = us.filter(function (u) { return u.type === TAB; }).map(function (u) {
      var nm = (u.type === 'shop' ? 'محل رقم ' : 'صيدلية رقم ') + u.no;
      return '<div class="co-slide" style="' + C + ';padding:0;overflow:hidden;flex:0 0 88%;scroll-snap-align:center;margin:0;align-self:flex-start">' +
        '<div class="cocard" id="card-' + u.no + '" style="padding:8px;background:#fff"><img loading="lazy" onclick="coZoom(this.src)" onload="coCardOk(this)" onerror="coCardFall(this)" src="cards/icon-' + u.no + '.jpg?v=7" alt="كرت الوحدة ' + u.no + '" style="width:100%;display:block;border-radius:8px;cursor:zoom-in"><div class="cardcap" style="display:none;font-size:11px;color:#475569;text-align:center;margin-top:4px">كرت الوحدة — اضغط للتكبير</div></div>' +
        (u.img ? '<div class="coplan" style="padding:8px;background:#fff"><img loading="lazy" onclick="coZoom(this.src)" onerror="coImgFall(this)" src="' + esc(u.img) + '" style="width:100%;display:block"><div style="font-size:11px;color:#475569;text-align:center">مخطط المول كما في ملف المطور: موقع ' + (u.type === 'shop' ? 'المحل' : 'الصيدلية') + ' موضّح في المخطط (اضغط للتكبير)</div></div>' : '') +
        (has(u.inner) ? row('المساحة الداخلية', u.inner + ' م') : '') + (has(u.open) ? row('الأوبن إيريا', u.open + ' م') : '') + row('الواجهة', u.front ? esc(u.front) : 'غير مذكورة') + (has(u.down) ? row('المقدم 5%', fm(u.down) + ' ج') : '') + row('التقسيط', 'حتى 5 سنوات') + (has(u.total) ? row('إجمالي السعر', fm(u.total) + ' ج', 1) : '') +
        instTable(u) +
        '<div style="padding:10px"><a target="_blank" rel="noopener" href="' + 'https://wa.me/' + waNum() + '?text=' + encodeURIComponent('السلام عليكم، عايز أحجز ' + nm + ' في ' + p.name + ' (' + c.name + ')') + '" style="' + B + ';width:100%;text-align:center;box-sizing:border-box">احجز الان</a></div></div>';
    }).join('');
    var n = TAB === 'shop' ? nS : nP;
    var tb = function (t, k, l) { return '<button onclick="coTab(' + i + ',' + j + ',\'' + t + '\')" style="' + (TAB === t ? B : B2) + ';flex:1">' + l + ' (' + k + ')</button>'; };
    shell('<button onclick="coShow(' + i + ')" style="' + B2 + ';margin-top:8px">◀ ' + esc(c.name) + '</button>' +
      (e.hero ? '<div style="margin-top:10px">' + pimg(e.hero, 16) + '</div>' : '') +
      '<div style="' + C + '"><div style="font-weight:900;font-size:19px">' + esc(p.name) + '</div><div style="font-size:12px;color:#cbd5e1;margin-top:4px">' + esc(p.kind) + '</div>' +
      (e.offer ? '<div style="margin-top:8px;background:#c9a24a22;border:1px solid #c9a24a66;border-radius:10px;padding:8px;font-size:13px;font-weight:800">' + esc(e.offer) + '</div>' : '') +
      '<div style="font-size:13px;margin-top:8px;color:#cbd5e1">' + esc(p.status) + '</div></div>' +
      sec('الوحدات') + '<div style="display:flex;gap:8px">' + tb('shop', nS, 'المحلات') + tb('pharm', nP, 'الصيدليات') + '</div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;margin:10px 2px 6px"><button onclick="coGo(-1)" style="' + B2 + '">السابق ▶</button><span id="coCnt" style="font-weight:900;color:#e6c36a;font-size:13px">1 / ' + n + '</span><button onclick="coGo(1)" style="' + B2 + '">◀ التالي</button></div><div id="coTrack" onscroll="coSync()" style="display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;-webkit-overflow-scrolling:touch;padding:2px 6% 10px;margin:0 -14px;scrollbar-width:none;overscroll-behavior-x:contain">' + cards + '</div><div style="text-align:center;font-size:11px;color:#94a3b8">اسحب يمين وشمال للتنقل بين الوحدات</div>' +
      (gone.length ? sec('وحدات غير متاحة') + '<div style="display:flex;gap:6px;flex-wrap:wrap">' + gone.map(function (g) { return '<span style="background:#1d3354;border:1px solid #c9a24a66;border-radius:10px;padding:7px 10px;font-size:12px">محل رقم ' + g + ' — تم الحجز أو تم البيع</span>'; }).join('') + '</div>' : '') +
      '<div style="position:sticky;bottom:0;padding:10px 0;background:linear-gradient(transparent,#0b1626 40%)"><a target="_blank" rel="noopener" href="https://wa.me/' + waNum() + '?text=' + encodeURIComponent('السلام عليكم، عايز أستفسر عن ' + p.name + ' (' + c.name + ')') + '" style="' + B + ';width:100%;text-align:center;box-sizing:border-box;font-size:17px;padding:14px">احجز الان</a></div>');
  }
  window.coProj = function (i, j, keep) {
    var c = D[i], p = c.projects[j], e = p.extra || {}, us = e.units || []; cur = i; if (!keep) TAB = 'shop';
    if (e.plain) return coProjPlain(i, j, keep, c, p, e, us);
    var nS = us.filter(function (u) { return u.type === 'shop'; }).length, nO = us.length - nS;
    var cards = us.filter(function (u) { return u.type === TAB; }).map(function (u) {
      var area = (has(u.inner) ? u.inner + ' م داخلي' : '') + (has(u.open) ? (has(u.inner) ? ' + ' : '') + u.open + ' م أوبن إيريا' : '');
      var down = (u.type === 'shop' && u.no === 3) ? 'يُؤكد عند الحجز' : (has(u.down) ? fm(u.down) + ' ج' : '');
      return '<div class="co-slide" style="' + C + ';padding:0;overflow:hidden;flex:0 0 88%;scroll-snap-align:center;margin:0;align-self:flex-start"><div style="background:linear-gradient(90deg,#c9a24a,#e6c36a);color:#0b1626;font-weight:900;padding:9px 12px;font-size:15px">' + (u.type === 'shop' ? 'محل رقم ' : 'مكتب رقم ') + u.no + (u.desc ? ' <span style="font-size:12px;font-weight:700">(' + esc(u.desc) + ')</span>' : '') + ustat(u) + '</div>' +
        (u.img ? '<div style="padding:8px;background:#fff"><img loading="lazy" onclick="coZoom(this.src)" onerror="coImgFall(this)" src="' + esc(u.img) + '" style="width:100%;display:block"><div style="font-size:11px;color:#475569;text-align:center">' + (u.type === 'shop' ? 'المربع المظلل في المخطط = موقع المحل داخل المول' : 'المربع المظلل = موقع المكتب داخل الدور') + ' (اضغط للتكبير)</div></div>' : soon()) +
        rowIf('المساحة', area) + rowIf('المقدم 5%', down) + (has(u.qsT) ? row('القسط ربع السنوي', fm(u.qsT) + ' ج') : '') + (u.type === 'shop' ? row('التقسيط حتى', '5 سنوات') : (has(u.qsT) ? row('وديعة الصيانة', fm(u.qsT) + ' ج') : '')) + (has(u.total) ? row('إجمالي السعر', fm(u.total) + ' ج', 1) : '') +
        ((has(u.qsT) && has(u.total)) ? calcBox(i, j, u) : '') + '<div style="padding:10px"><a target="_blank" rel="noopener" href="' + bookUrl(p, u) + '" style="' + B + ';width:100%;text-align:center;box-sizing:border-box">احجز الان</a></div></div>';
    }).join('');
    var tb = function (t, n, l) { return '<button onclick="coTab(' + i + ',' + j + ',\'' + t + '\')" style="' + (TAB === t ? B : B2) + ';flex:1">' + l + ' (' + n + ')</button>'; };
    shell('<button onclick="coShow(' + i + ')" style="' + B2 + ';margin-top:8px">◀ ' + esc(c.name) + '</button>' + (e.hero ? '<div style="margin-top:10px">' + pimg(e.hero, 16) + '</div>' : '') +
      '<div style="' + C + '"><div style="font-weight:900;font-size:19px">' + esc(p.name) + '</div>' + (e.tagline ? '<div style="color:#e6c36a;font-size:13px">' + esc(e.tagline) + '</div>' : '') + '<div style="font-size:12px;color:#cbd5e1;margin-top:4px">' + esc([p.kind, p.status].filter(Boolean).join(' - ')) + '</div>' + (p.location ? '<div style="font-size:13px;margin-top:6px">📍 ' + esc(p.location) + '</div>' : '') + (e.offer ? '<div style="margin-top:8px;background:#c9a24a22;border:1px solid #c9a24a66;border-radius:10px;padding:8px;font-size:13px;font-weight:800">' + esc(e.offer) + '</div>' : '') + (p.details ? '<div style="font-size:13px;margin-top:8px;white-space:pre-wrap">' + esc(p.details) + '</div>' : '') + (e.amenities ? '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">' + e.amenities.map(function (f) { return '<span style="background:#1d3354;border-radius:8px;padding:5px 9px;font-size:11px">' + esc(f) + '</span>' }).join('') + '</div>' : '') + '</div>' +
      (p.video ? sec('فيديو المشروع') + vid(p.video) : '') +
      (us.length ? sec('الوحدات المتاحة') + '<div style="display:flex;gap:8px">' + tb('shop', nS, 'المحلات') + tb('office', nO, 'المكاتب (الدور الأول)') + '</div>' + '<div style="display:flex;align-items:center;justify-content:space-between;margin:10px 2px 6px"><button onclick="coGo(-1)" style="' + B2 + '">السابق ▶</button><span id="coCnt" style="font-weight:900;color:#e6c36a;font-size:13px">1 / ' + (TAB === 'shop' ? nS : nO) + '</span><button onclick="coGo(1)" style="' + B2 + '">◀ التالي</button></div><div id="coTrack" onscroll="coSync()" style="display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;-webkit-overflow-scrolling:touch;padding:2px 6% 10px;margin:0 -14px;scrollbar-width:none;overscroll-behavior-x:contain">' + cards + '</div><div style="text-align:center;font-size:11px;color:#94a3b8">اسحب يمين وشمال للتنقل بين الوحدات</div>' : '') +
      '<div style="position:sticky;bottom:0;padding:10px 0;background:linear-gradient(transparent,#0b1626 40%)"><a target="_blank" rel="noopener" href="' + bookUrl(p) + '" style="' + B + ';width:100%;text-align:center;box-sizing:border-box;font-size:17px;padding:14px">احجز الان</a></div>');
  };
  /* card slot: cards/icon-<n>.jpg — لو الصورة موجودة نخفي المخطط القديم، ولو مش موجودة نشيل البلوك */
  window.coCardOk = function (im) { try { var w = im.closest('.cocard'), cp = w && w.querySelector('.cardcap'); if (cp) cp.style.display = 'block'; var s = im.closest('.co-slide'), p = s && s.querySelector('.coplan'); if (p) p.style.display = 'none'; } catch (e) {} };
  window.coCardFall = function (im) { try { var w = im.closest('.cocard'); if (w && w.parentNode) w.parentNode.removeChild(w); } catch (e) {} };
  window.coZoom = function (src) { var z = document.createElement('div'); z.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#000e;display:flex;align-items:center;justify-content:center;padding:8px'; z.onclick = function () { z.remove(); }; z.innerHTML = '<img src="' + src + '" style="max-width:100%;max-height:100%;background:#fff">'; document.body.appendChild(z); };
  window.coIntro = function (i) {
    var c = D[i]; coShow(i);
    if (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    var o = document.createElement('div'); o.id = 'coIntro';
    o.style.cssText = 'position:fixed;inset:0;z-index:9985;background:radial-gradient(circle at 50% 42%,#1b3a6b 0%,#0b1626 55%,#050b14 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;direction:rtl;overflow:hidden;animation:coOut .45s ease 1.7s forwards';
    var st = document.getElementById('coIntroCss'); if (!st) { st = document.createElement('style'); st.id = 'coIntroCss'; st.textContent = '@keyframes coOut{to{opacity:0;visibility:hidden}}@keyframes coZoom{0%{transform:scale(.4) rotate(-6deg);opacity:0;filter:blur(8px)}55%{transform:scale(1.08);opacity:1;filter:blur(0)}100%{transform:scale(1)}}@keyframes coGlow{0%,100%{box-shadow:0 0 18px 2px #c9a24a66}50%{box-shadow:0 0 52px 12px #e6c36acc}}@keyframes coRing{0%{transform:scale(.6);opacity:.9}100%{transform:scale(2.4);opacity:0}}@keyframes coTxt{from{opacity:0;transform:translateY(14px);letter-spacing:6px}to{opacity:1;transform:none;letter-spacing:0}}@keyframes coLine{from{width:0}to{width:150px}}@keyframes coSheen{from{transform:translateX(-160%) skewX(-20deg)}to{transform:translateX(260%) skewX(-20deg)}}'; document.head.appendChild(st); }
    var lg = c.logo ? 'data:image/jpeg;base64,' + c.logo : '';
    o.innerHTML = '<div style="position:relative;width:210px;height:210px;display:flex;align-items:center;justify-content:center"><i style="position:absolute;inset:0;border:2px solid #e6c36a;border-radius:50%;animation:coRing 1.5s ease-out .25s both"></i><i style="position:absolute;inset:0;border:2px solid #c9a24a;border-radius:50%;animation:coRing 1.5s ease-out .65s both"></i>' + (lg ? '<div style="position:relative;width:190px;border-radius:22px;overflow:hidden;border:2px solid #c9a24a;animation:coZoom .9s cubic-bezier(.2,1.2,.3,1) both,coGlow 1.6s ease-in-out .5s 1"><img src="' + lg + '" style="width:100%;display:block"><b style="position:absolute;top:0;bottom:0;width:40%;background:linear-gradient(90deg,transparent,#ffffff66,transparent);animation:coSheen 1s ease .7s both"></b></div>' : '<div style="font-size:70px;animation:coZoom .9s both">🏢</div>') + '</div>' +
      '<div style="margin-top:26px;font-weight:900;font-size:21px;color:#e6c36a;text-align:center;padding:0 20px;animation:coTxt .8s ease .55s both">' + esc(c.name) + '</div><div style="height:2px;margin-top:12px;background:linear-gradient(90deg,transparent,#e6c36a,transparent);animation:coLine .8s ease .8s both"></div>' + ((c.extra && c.extra.tagline) ? '<div style="margin-top:12px;font-size:13px;color:#cbd5e1;animation:coTxt .8s ease .95s both">' + esc(c.extra.tagline) + '</div>' : '') + '<div style="position:absolute;bottom:22px;font-size:11px;color:#94a3b8">اضغط للتخطي</div>';
    function done() { if (o.parentNode) o.remove(); }
    o.onclick = done; o.addEventListener('animationend', function (e) { if (e.animationName === 'coOut') done(); });
    document.body.appendChild(o); setTimeout(done, 2400);
  };
  window.coList = list;
  (function btn() { function add() { if (document.getElementById('coBtn')) return; var h = document.querySelector('header .flex.flex-wrap.items-center.gap-1\\.5'); if (!h) return; var b = document.createElement('button'); b.id = 'coBtn'; b.type = 'button'; b.onclick = window.coSoon; b.style.cssText = 'background:#1d3354;color:#e6c36a;border:1px solid #c9a24a99;font-weight:900;font-size:12px;border-radius:12px;padding:8px 12px;cursor:pointer'; b.textContent = '🏢 الشركات · قريباً'; h.insertBefore(b, h.firstChild); } if (document.readyState !== 'loading') add(); else document.addEventListener('DOMContentLoaded', add); })();
})();
