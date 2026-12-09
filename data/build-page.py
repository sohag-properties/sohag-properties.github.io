#!/usr/bin/env python3
"""بيولّد data/index.html من data/INDEX.md — صفحة المالك.

شغّله بعد أي تحديث للفهرس:  python3 data/build-page.py
من غير أي مكتبات خارجية: قراءة INDEX.md وكتابة HTML ثابت.
"""
import html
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
        trs.append('<tr>' + f'<td class="name">{html.escape(name)}</td>'
                   + ''.join(f'<td class="st">{badge(v)}</td>' for v in vals)
                   + f'<td class="date">{html.escape(ar_date(date))}</td></tr>')
        pairs = ''.join(f'<div class="pair"><span class="lbl">{f}</span>{badge(v)}</div>'
                        for f, v in zip(FIELDS, vals))
        cards.append(f'<div class="card"><div class="cname">{html.escape(name)}</div>'
                     f'<div class="pairs">{pairs}</div>'
                     f'<div class="cdate">آخر تحديث: {html.escape(ar_date(date))}</div></div>')

    chips = []
    for f in FIELDS:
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
    with open(OUT, 'w', encoding='utf-8') as fh:
        fh.write(doc)
    print(f'wrote {OUT} — rows shown {len(rows)} / {len(all_rows)} {counts}')


def _last_update():
    with open(INDEX, encoding='utf-8') as fh:
        for line in fh:
            m = re.search(r'آخر تحديث:\**\s*(\d{4}-\d{2}-\d{2})', line.replace(LRM, ''))
            if m:
                return m.group(1)
    return ''


if __name__ == '__main__':
    build()
