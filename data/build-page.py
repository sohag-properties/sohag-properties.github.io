#!/usr/bin/env python3
"""بيولّد data/index.html من data/INDEX.md — صفحة المالك.

شغّله بعد أي تحديث للفهرس:  python3 data/build-page.py
من غير أي مكتبات خارجية: قراءة INDEX.md وكتابة HTML ثابت.
"""
import html
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX = os.path.join(ROOT, 'data', 'INDEX.md')
OUT = os.path.join(ROOT, 'data', 'index.html')

LRM = '\u200e'
MONTHS = {1: 'يناير', 2: 'فبراير', 3: 'مارس', 4: 'أبريل', 5: 'مايو', 6: 'يونيو',
          7: 'يوليو', 8: 'أغسطس', 9: 'سبتمبر', 10: 'أكتوبر', 11: 'نوفمبر', 12: 'ديسمبر'}
AR_DIGITS = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')

FIELDS = ['الحدود', 'أرقام القطع', 'مساحات القطع', 'الواجهات']


def clean(s):
    return s.replace(LRM, '').replace('`', '').strip()


def ar_date(iso):
    m = re.match(r'^(\d{4})-(\d{2})-(\d{2})$', clean(iso))
    if not m:
        return clean(iso)
    y, mo, d = int(m.group(1)), int(m.group(2)), int(m.group(3))
    return f'{str(d).translate(AR_DIGITS)} {MONTHS[mo]} {str(y).translate(AR_DIGITS)}'


def ar_num(n):
    return str(n).translate(AR_DIGITS)


def read_rows():
    rows, inside = [], False
    with open(INDEX, encoding='utf-8') as fh:
        for line in fh:
            s = line.rstrip('\n')
            if s.startswith('## الجدول'):
                inside = True
                continue
            if inside and s.startswith('###'):
                break
            if inside and s.startswith('|'):
                cells = [clean(c) for c in s.strip().strip('|').split('|')]
                if len(cells) < 6:
                    continue
                if cells[0] in ('المجاورة', '') or set(cells[0]) <= set('-: '):
                    continue
                rows.append(cells)
    return rows


def badge(v):
    if v.startswith('تمّت'):
        return '<span class="badge ok">تمّت <span class="tick">✓</span></span>'
    if v.startswith('لسه'):
        return '<span class="badge no">لسه</span>'
    return '<span class="dash">—</span>'


def build():
    all_rows = read_rows()
    counts = {f: sum(1 for r in all_rows if r[1 + FIELDS.index(f)].startswith('تمّت')) for f in FIELDS}
    rows = [r for r in all_rows if r[1].startswith('تمّت') or r[2].startswith('تمّت')]
    hidden = len(all_rows) - len(rows)

    trs, cards = [], []
    for r in rows:
        name, vals, date = r[0], r[1:5], r[5]
        trs.append(f'<tr data-zone="{html.escape(name)}">' + f'<td class="name">{html.escape(name)}</td>'
                   + ''.join(f'<td class="st">{badge(v)}</td>' for v in vals)
                   + f'<td class="date">{html.escape(ar_date(date))}</td></tr>')
        pairs = ''.join(f'<div class="pair"><span class="lbl">{f}</span>{badge(v)}</div>'
                        for f, v in zip(FIELDS, vals))
        cards.append(f'<div class="card" data-zone="{html.escape(name)}"><div class="cname">{html.escape(name)}</div>'
                     f'<div class="pairs">{pairs}</div>'
                     f'<div class="cdate">آخر تحديث: {html.escape(ar_date(date))}</div></div>')

    chips = []
    for f in FIELDS:
        if f == 'الواجهات':
            chips.append('<span class="chip no" id="facChip">الواجهات: بتتحسب من الداتا…</span>')
            continue
        if counts[f]:
            chips.append(f'<span class="chip ok">{f}: تمّت {ar_num(counts[f])}</span>')
        else:
            chips.append(f'<span class="chip no">{f}: لسه</span>')

    doc = f"""<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>حالة المجاورات — بوابة سوهاج العقارية</title>
<style>
:root{{
  --bg:#faf9f6; --card:#fff; --ink:#161616; --muted:#6a6a6a; --line:#e6e2da;
  --ok:#0d6b36; --okbg:#e6f5ec; --nobg:#eeeeee; --noink:#5c5c5c;
}}
*{{box-sizing:border-box}}
html{{-webkit-text-size-adjust:100%}}
body{{
  margin:0; padding:18px 14px 44px; background:var(--bg); color:var(--ink);
  font-family:"Noto Naskh Arabic","Noto Sans Arabic","Segoe UI",Tahoma,"DejaVu Sans",system-ui,sans-serif;
  font-size:17px; line-height:1.6;
}}
header,.wrap{{max-width:820px;margin:0 auto}}
h1{{font-size:1.45rem;margin:0 0 2px;font-weight:700}}
.sub{{margin:0;color:var(--muted);font-size:.95rem}}
.meta{{margin:10px 0 0;font-size:.95rem}}
.chips{{margin:10px 0 0;display:flex;flex-wrap:wrap;gap:8px}}
.chip{{display:inline-block;padding:4px 12px;border-radius:999px;font-size:.88rem;font-weight:600}}
.chip.ok{{background:var(--okbg);color:var(--ok)}}
.chip.no{{background:var(--nobg);color:var(--noink)}}
table{{width:100%;border-collapse:collapse;background:var(--card);border:1px solid var(--line);
  border-radius:14px;overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,.04);margin:14px 0 0}}
thead th{{background:#f1eee7;color:#3d3d3d;font-size:.84rem;font-weight:700;text-align:right;
  padding:11px 9px;border-bottom:1px solid var(--line);white-space:nowrap}}
tbody td{{padding:10px 9px;border-bottom:1px solid var(--line);vertical-align:middle}}
tbody tr:last-child td{{border-bottom:0}}
td.name{{font-weight:700}}
td.st{{white-space:nowrap}}
td.date{{color:var(--muted);font-size:.9rem;white-space:nowrap}}
.badge{{display:inline-block;padding:3px 10px;border-radius:999px;font-size:.85rem;font-weight:700;white-space:nowrap}}
.badge.ok{{background:var(--okbg);color:var(--ok)}}
.badge.no{{background:var(--nobg);color:var(--noink)}}
.tick{{font-weight:900}}
.dash{{color:#a5a5a5}}
.cards{{display:none}}
.more{{max-width:820px;margin:12px auto 0;color:var(--muted);font-size:.92rem}}
footer{{max-width:820px;margin:16px auto 0;color:var(--muted);font-size:.88rem}}
footer p{{margin:6px 0}}
@media (max-width:640px){{
  body{{padding:16px 12px 40px;font-size:18px}}
  h1{{font-size:1.55rem}}
  table{{display:none}}
  .cards{{display:block}}
  .card{{background:var(--card);border:1px solid var(--line);border-radius:14px;
    padding:12px 14px;margin:0 0 10px}}
  .cname{{font-weight:700;font-size:1.1rem;line-height:1.35;margin:0 0 8px}}
  .pairs{{display:grid;grid-template-columns:1fr 1fr;gap:6px 10px}}
  .pair{{display:flex;align-items:center;justify-content:space-between;gap:6px}}
  .pair .lbl{{color:var(--muted);font-size:.88rem}}
  .cdate{{margin-top:8px;color:var(--muted);font-size:.85rem}}
}}
</style>
</head>
<body>
<header>
  <h1>حالة المجاورات</h1>
  <p class="sub">بوابة سوهاج العقارية — سوهاج الجديدة</p>
  <p class="meta">آخر تحديث: <b>{html.escape(ar_date(_last_update()))}</b> · {ar_num(len(rows))} مجاورة/نطاق فيهم شغل</p>
  <div class="chips">{''.join(chips)}</div>
</header>
<div class="wrap">
<table>
  <thead>
    <tr><th>المجاورة</th><th>الحدود</th><th>أرقام القطع</th><th>مساحات القطع</th><th>الواجهات</th><th>آخر تحديث</th></tr>
  </thead>
  <tbody>
    {(chr(10) + '    ').join(trs)}
  </tbody>
</table>
<div class="cards">
  {(chr(10) + '  ').join(cards)}
</div>
<p class="more">وفيه {ar_num(hidden)} مجاورة/نطاق لسه مفيهاش حدود ولا أرقام قطع — مكتوبين في INDEX.md.</p>
<footer>
  <p><b>تمّت ✓</b> = فيه ملف في المشروع بيغطي الحاجة دي. <b>لسه</b> = مفيش ملف بيغطيها لحد دلوقتي.</p>
  <p>المجاورة: شكلها وحدودها. القطعة: رقمها، مساحتها، واجهاتها، مميزاتها.</p>
</footer>
</div>
</body>
</html>
"""
    doc = doc.replace('</div>\n</body>\n</html>', '</div>\n' + live_block(all_rows) + '\n</body>\n</html>')
    with open(OUT, 'w', encoding='utf-8') as fh:
        fh.write(doc)
    print(f'wrote {OUT} — rows shown {len(rows)} / {len(all_rows)} {counts}')


LIVE_CSS = """<style>
.chip.warn{background:#fdf3dc;color:#8a5a00}
#liveSec{max-width:820px;margin:18px auto 0;background:#fff;border:1px solid var(--line);border-radius:14px;padding:14px 16px}
#liveSec h2{font-size:1.05rem;margin:0 0 4px}
.live-note{font-size:.86rem;color:var(--muted);margin:8px 0 0}
.live-note.bad{color:#a52a2a;font-weight:700}
.live-sub{font-size:.9rem;font-weight:700;margin:12px 0 2px}
.live-list{font-size:.9rem;color:#3d3d3d;margin:0}
.live-ul{margin:6px 0 0;padding-inline-start:18px;font-size:.9rem;color:#3d3d3d}
.live-ul li{margin:2px 0}
details{margin-top:10px}
summary{cursor:pointer;font-weight:700;font-size:.92rem}
</style>"""

LIVE_JS = """<script>
(function(){
  var ZONES = __ZONES__;
  function ar(n){ return String(n).replace(/[0-9]/g, function(d){ return '\\u0660\\u0661\\u0662\\u0663\\u0664\\u0665\\u0666\\u0667\\u0668\\u0669'.charAt(+d); }); }
  function norm(s){ return String(s||'').replace(/[\\u0660-\\u0669]/g, function(d){ return String('\\u0660\\u0661\\u0662\\u0663\\u0664\\u0665\\u0666\\u0667\\u0668\\u0669'.indexOf(d)); }).replace(/\\s+/g,' ').trim(); }
  function keyOf(n){ var m = String(n).match(/^(\u0645\u062c\u0627\u0648\u0631\u0629\\s*\\d+)/); return m ? m[1] : String(n); }
  function isFac(v){ v = v || ''; return v.indexOf('\u0648\u0627\u062c\u0647\u0629') >= 0 || v.indexOf('\u0646\u0627\u0635\u064a\u0629') >= 0 || v.indexOf('\u062f\u0628\u0644 \u0641\u064a\u0633') >= 0; }
  var chipsEl = document.getElementById('liveChips');
  var bodyEl = document.getElementById('liveBody');
  var noteEl = document.getElementById('liveNote');
  function fail(msg){ chipsEl.innerHTML=''; bodyEl.innerHTML=''; noteEl.textContent = msg; noteEl.className = 'live-note bad'; }
  function fetchFirst(urls, mode){
    var i = 0;
    function next(){
      if (i >= urls.length) return Promise.reject(new Error('no url'));
      var base = urls[i++];
      var u = base + (base.indexOf('?') >= 0 ? '&' : '?') + 't=' + Date.now();
      return fetch(u, { cache: 'no-store' }).then(function(r){
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return mode === 'json' ? r.json() : r.text();
      }).catch(function(){ return next(); });
    }
    return next();
  }
  Promise.all([
    fetchFirst(['../stage-mock1/desc-geom.json', 'desc-geom.json'], 'json'),
    fetchFirst(['../stage-mock1/sections/land.js', 'sections/land.js'], 'text').catch(function(){ return ''; })
  ]).then(function(res){
    var dg = res[0] || {}, landTxt = res[1] || '';
    var keys = Object.keys(dg);
    if (!keys.length) { fail('تعذّر قراءة داتا الأوصاف (desc-geom) — مفيش أرقام معروضة بدل ما أعرض صفر.'); return; }
    var normKeys = {};
    keys.forEach(function(k){ normKeys[norm(k)] = k; });
    var byZone = {};
    ZONES.forEach(function(name){
      var k = norm(keyOf(name));
      var plots = 0, fac = 0;
      Object.keys(normKeys).forEach(function(dk){
        if (dk === k || dk.indexOf(k + ' ') === 0 || dk.indexOf(k + ' -') === 0) {
          var o = dg[normKeys[dk]] || {};
          Object.keys(o).forEach(function(p){ plots++; if (isFac(o[p])) fac++; });
        }
      });
      byZone[name] = { plots: plots, fac: fac };
    });
    function cnt(re){ var m = landTxt.match(re); if (!m) return null; try { return Object.keys(JSON.parse(m[1])).length; } catch (e) { return null; } }
    var nConf = cnt(/var CONFLICT = (\{[\s\S]*?\});/);
    var nNeed = cnt(/var NEEDCONF = (\{[\s\S]*?\});/);
    var withData = 0, noData = [], totP = 0, totF = 0;
    ZONES.forEach(function(n){ var s = byZone[n]; if (s.plots > 0) { withData++; totP += s.plots; totF += s.fac; } else { noData.push(n); } });
    var fc = document.getElementById('facChip');
    if (fc) { fc.className = 'chip ok'; fc.textContent = '\u0627\u0644\u0648\u0627\u062c\u0647\u0627\u062a: \u0645\u062d\u0633\u0648\u0628\u0629 \u0641\u064a ' + ar(withData) + ' \u0645\u0646 ' + ar(ZONES.length); }
    var chips = [];
    chips.push('<span class="chip ok">' + ar(totF) + ' \u0642\u0637\u0639\u0629 \u0628\u0648\u0627\u062c\u0647\u0629 \u0645\u0646 ' + ar(totP) + '</span>');
    chips.push('<span class="chip no">' + ar(noData.length) + ' \u0646\u0637\u0627\u0642 \u0645\u0641\u064a\u0634 \u0644\u0647\u0627 \u0628\u064a\u0627\u0646\u0627\u062a \u0642\u0637\u0639</span>');
    if (nConf !== null) chips.push('<span class="chip warn">\u062a\u0639\u0627\u0631\u0636 \u0645\u0633\u0627\u062d\u0629: ' + ar(nConf) + '</span>');
    if (nNeed !== null) chips.push('<span class="chip warn">\u0645\u062d\u062a\u0627\u062c \u062a\u0623\u0643\u064a\u062f: ' + ar(nNeed) + '</span>');
    chipsEl.innerHTML = chips.join('');
    var els = document.querySelectorAll('[data-zone]');
    Array.prototype.forEach.call(els, function(el){
      var n = el.getAttribute('data-zone');
      var s = byZone[n] || { plots: 0, fac: 0 };
      var cell = s.plots > 0 ? '<span class="badge ok">\u0645\u062d\u0633\u0648\u0628\u0629 ' + ar(s.fac) + '/' + ar(s.plots) + '</span>' : '<span class="dash">\u0645\u0641\u064a\u0634 \u0628\u064a\u0627\u0646\u0627\u062a \u0642\u0637\u0639</span>';
      if (el.tagName === 'TR') {
        var tds = el.querySelectorAll('td.st');
        if (tds.length >= 4) tds[3].innerHTML = cell;
      } else {
        var pairs = el.querySelectorAll('.pair');
        if (pairs.length >= 4) pairs[3].innerHTML = '<span class="lbl">\u0627\u0644\u0648\u0627\u062c\u0647\u0627\u062a</span>' + cell;
      }
    });
    var h = '';
    if (noData.length) {
      h += '<p class="live-sub">\u0646\u0637\u0627\u0642\u0627\u062a \u0645\u0641\u064a\u0634 \u0644\u0647\u0627 \u0628\u064a\u0627\u0646\u0627\u062a \u0642\u0637\u0639 (' + ar(noData.length) + ') \u2014 \u0645\u0633\u062a\u062d\u064a\u0644 \u064a\u0643\u0648\u0646 \u0644\u0647\u0627 \u0648\u0627\u062c\u0647\u0629 \u0645\u062d\u0633\u0648\u0628\u0629:</p>';
      h += '<p class="live-list">' + noData.join(' \u00b7 ') + '</p>';
    }
    h += '<details><summary>\u0627\u0644\u0646\u0637\u0627\u0642\u0627\u062a \u0627\u0644\u0644\u064a \u0641\u064a\u0647\u0627 \u0642\u0637\u0639 (' + ar(withData) + ') \u2014 \u0639\u062f\u062f \u0627\u0644\u0642\u0637\u0639 \u0648\u0639\u062f\u062f \u0627\u0644\u0644\u064a \u0648\u0627\u062c\u0647\u062a\u0647\u0627 \u0645\u062d\u0633\u0648\u0628\u0629</summary><ul class="live-ul">';
    ZONES.forEach(function(n){
      var s = byZone[n];
      if (s.plots > 0) h += '<li>' + n + ' \u2014 ' + ar(s.fac) + '/' + ar(s.plots) + '</li>';
    });
    h += '</ul></details>';
    bodyEl.innerHTML = h;
    var now = new Date();
    var hh = now.getHours(), mm = now.getMinutes();
    noteEl.textContent = '\u0627\u062a\u062d\u0633\u0628\u062a \u0645\u0646 \u0627\u0644\u062f\u0627\u062a\u0627 \u0646\u0641\u0633\u0647\u0627 \u0648\u0642\u062a \u0641\u062a\u062d \u0627\u0644\u0635\u0641\u062d\u0629 (\u0627\u0644\u0648\u0627\u062c\u0647\u0627\u062a \u0645\u0646 desc-geom\u060c \u0648\u062a\u0639\u0627\u0631\u0636 \u0627\u0644\u0645\u0633\u0627\u062d\u0629 \u0648\u0627\u0644\u0645\u062d\u062a\u0627\u062c \u0644\u062a\u0623\u0643\u064a\u062f \u0645\u0646 land.js) \u2014 \u0622\u062e\u0631 \u062d\u0633\u0627\u0628: ' + ar(hh) + ':' + ar(mm < 10 ? '0' + mm : mm) + '. \u0645\u0641\u064a\u0634 \u0631\u0642\u0645 \u0645\u0643\u062a\u0648\u0628 \u0628\u0627\u064a\u062f.';
  }).catch(function(){ fail('\u062a\u0639\u0630\u0651\u0631 \u0642\u0631\u0627\u0621\u0629 \u0627\u0644\u062f\u0627\u062a\u0627 \u2014 \u0645\u0641\u064a\u0634 \u0623\u0631\u0642\u0627\u0645 \u0645\u0639\u0631\u0648\u0636\u0629 \u0628\u062f\u0644 \u0645\u0627 \u0623\u0639\u0631\u0636 \u0635\u0641\u0631.'); });
})();
</script>"""


def live_block(all_rows):
    zones = json.dumps([r[0] for r in all_rows], ensure_ascii=False)
    return (LIVE_CSS
            + '<section id="liveSec"><h2>الواجهات — محسوبة من الداتا</h2>'
            + '<div class="chips" id="liveChips"></div>'
            + '<div id="liveBody"></div>'
            + '<p class="live-note" id="liveNote">بتتحسب…</p></section>'
            + LIVE_JS.replace('__ZONES__', zones))


def _last_update():
    with open(INDEX, encoding='utf-8') as fh:
        for line in fh:
            m = re.search(r'آخر تحديث:\**\s*(\d{4}-\d{2}-\d{2})', line.replace(LRM, ''))
            if m:
                return m.group(1)
    return ''


if __name__ == '__main__':
    build()
