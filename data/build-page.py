#!/usr/bin/env python3
"""بيولّد data/index.html من data/INDEX.md — الصفحة اللي بتتعرض للمالك.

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


def clean(s):
    return s.replace(LRM, '').replace('`', '').strip()


def ar_date(iso):
    m = re.match(r'^(\d{4})-(\d{2})-(\d{2})$', clean(iso))
    if not m:
        return clean(iso)
    y, mo, d = int(m.group(1)), int(m.group(2)), int(m.group(3))
    return f'{str(d).translate(AR_DIGITS)} {MONTHS[mo]} {str(y).translate(AR_DIGITS)}'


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
                if len(cells) < 5:
                    continue
                if cells[0] in ('المنطقة', '') or set(cells[0]) <= set('-: '):
                    continue
                rows.append(cells)
    return rows


RANK = {'مقفول': 0, 'للمراجعة': 1, 'مسودة': 2}


def status_kind(st):
    for k in RANK:
        if st.startswith(k):
            return k
    return 'مسودة'


def build():
    rows = read_rows()
    rows.sort(key=lambda r: (RANK[status_kind(r[3])], 0))
    counts = {k: sum(1 for r in rows if status_kind(r[3]) == k) for k in RANK}

    body = []
    for r in rows:
        name, area, count, status, date = r[0], r[1], r[2], r[3], r[4]
        kind = status_kind(status)
        cls = {'مقفول': 'ok', 'للمراجعة': 'rev', 'مسودة': 'draft'}[kind]
        badge = html.escape(status).replace('\u2705', '\u2713')
        body.append(
            f'<tr class="{cls}">'
            f'<td class="name">{html.escape(name)}</td>'
            f'<td class="num" data-label="المساحة م²"><span dir="ltr">{html.escape(area)}</span></td>'
            f'<td data-label="المباني/القطع">{html.escape(count)}</td>'
            f'<td data-label="الحالة"><span class="badge {cls}">{badge}</span></td>'
            f'<td class="date" data-label="آخر تحديث">{html.escape(ar_date(date))}</td>'
            f'</tr>')

    chips = []
    if counts['مقفول']:
        chips.append(f'<span class="chip ok">مقفول {str(counts["مقفول"]).translate(AR_DIGITS)}</span>')
    if counts['للمراجعة']:
        chips.append(f'<span class="chip rev">للمراجعة {str(counts["للمراجعة"]).translate(AR_DIGITS)}</span>')
    if counts['مسودة']:
        chips.append(f'<span class="chip draft">مسودة {str(counts["مسودة"]).translate(AR_DIGITS)}</span>')

    doc = f"""<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>بيانات المناطق — بوابة سوهاج العقارية</title>
<style>
:root{{
  --bg:#faf9f6; --card:#fff; --ink:#161616; --muted:#6a6a6a; --line:#e6e2da;
  --ok:#0d6b36; --okbg:#e6f5ec; --rev:#4a4a4a; --revbg:#ececec; --draft:#7a7a7a; --draftbg:#f4f4f4;
}}
*{{box-sizing:border-box}}
html{{-webkit-text-size-adjust:100%}}
body{{
  margin:0; padding:18px 14px 44px; background:var(--bg); color:var(--ink);
  font-family:"Noto Naskh Arabic","Noto Sans Arabic","Segoe UI",Tahoma,"DejaVu Sans",system-ui,sans-serif;
  font-size:17px; line-height:1.6;
}}
header{{max-width:760px;margin:0 auto 14px}}
h1{{font-size:1.5rem;margin:0 0 2px;font-weight:700;letter-spacing:0}}
.sub{{margin:0;color:var(--muted);font-size:.95rem}}
.meta{{margin:10px 0 0;font-size:.95rem}}
.meta b{{font-weight:700}}
.chips{{margin:10px 0 0;display:flex;flex-wrap:wrap;gap:8px}}
.chip{{display:inline-block;padding:4px 12px;border-radius:999px;font-size:.9rem;font-weight:600}}
.chip.ok{{background:var(--okbg);color:var(--ok)}}
.chip.rev{{background:var(--revbg);color:var(--rev)}}
.chip.draft{{background:var(--draftbg);color:var(--draft)}}
table{{
  width:100%; max-width:760px; margin:0 auto; border-collapse:collapse;
  background:var(--card); border:1px solid var(--line); border-radius:14px; overflow:hidden;
  box-shadow:0 1px 2px rgba(0,0,0,.04);
}}
thead th{{
  background:#f1eee7; color:#3d3d3d; font-size:.85rem; font-weight:700; text-align:right;
  padding:11px 10px; border-bottom:1px solid var(--line); white-space:nowrap;
}}
tbody td{{padding:11px 10px;border-bottom:1px solid var(--line);vertical-align:top}}
tbody tr:last-child td{{border-bottom:0}}
td.name{{font-weight:700;font-size:1.02rem}}
td.num{{white-space:nowrap;font-variant-numeric:tabular-nums;font-weight:600}}
td.date{{color:var(--muted);font-size:.92rem;white-space:nowrap}}
.badge{{display:inline-block;padding:3px 10px;border-radius:999px;font-size:.86rem;font-weight:700;white-space:nowrap}}
.badge.ok{{background:var(--okbg);color:var(--ok)}}
.badge.rev{{background:var(--revbg);color:var(--rev)}}
.badge.draft{{background:var(--draftbg);color:var(--draft)}}
footer{{max-width:760px;margin:18px auto 0;color:var(--muted);font-size:.88rem}}
footer p{{margin:6px 0}}
@media (max-width:620px){{
  body{{padding:16px 12px 40px;font-size:18px}}
  h1{{font-size:1.55rem}}
  table{{border:0;background:transparent;box-shadow:none;border-radius:0}}
  thead{{display:none}}
  table,tbody,tr,td{{display:block;width:100%}}
  tr{{
    background:var(--card); border:1px solid var(--line); border-radius:14px;
    padding:12px 14px; margin:0 0 10px;
  }}
  tr.ok{{border-inline-start:4px solid var(--ok)}}
  tbody td{{border:0;padding:2px 0;display:flex;justify-content:space-between;align-items:baseline;gap:14px;font-size:1rem}}
  td.name{{display:block;font-size:1.12rem;padding:0 0 8px;line-height:1.35}}
  td[data-label]::before{{content:attr(data-label);color:var(--muted);font-size:.9rem;font-weight:400}}
  td.num,td.date{{white-space:normal}}
}}
</style>
</head>
<body>
<header>
  <h1>بيانات المناطق</h1>
  <p class="sub">بوابة سوهاج العقارية — سوهاج الجديدة</p>
  <p class="meta">آخر تحديث: <b>{html.escape(ar_date(_last_update()))}</b></p>
  <div class="chips">{''.join(chips)}</div>
</header>
<table>
  <thead>
    <tr><th>المنطقة</th><th>المساحة م²</th><th>المباني/القطع</th><th>الحالة</th><th>آخر تحديث</th></tr>
  </thead>
  <tbody>
{chr(10).join('    ' + r for r in body)}
  </tbody>
</table>
<footer>
  <p><b>مقفول ✅</b> = المنطقة خلصت والمالك وافق عليها، ومفيش تعديل عليها إلا بأمره. <b>للمراجعة</b> = مقاسة ولسه محتاجة تأكيده.</p>
  <p>الأرقام دي من ملفات المشروع نفسها، وأي منطقة مش موجودة هنا يبقى مفيش لها بيانات معتمدة.</p>
</footer>
</body>
</html>
"""
    with open(OUT, 'w', encoding='utf-8') as fh:
        fh.write(doc)
    print(f'wrote {OUT} — rows {len(rows)} {counts}')


def _last_update():
    with open(INDEX, encoding='utf-8') as fh:
        for line in fh:
            m = re.search(r'آخر تحديث:\**\s*' + LRM + r'?(\d{4}-\d{2}-\d{2})', line.replace(LRM, ''))
            if m:
                return m.group(1)
    return ''


if __name__ == '__main__':
    build()
