#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""مولّد صفحات OG لكل إعلان (لينك مباشر بمعاينة على واتساب).
بيقرأ public_kv.abuelhamd_properties ويكتب <root>/<id>/index.html بوسوم og:* ثابتة
+ تحويل فوري لصفحة التطبيق ?ad=<id>. شغّله بعد أي نشر إعلان جديد:
  python3 scripts/ad-og-build.py --root stage-adlink/ad --base https://sohag-properties.github.io/stage-adlink/
"""
import json, os, html, argparse, sys
sys.path.insert(0, '/tmp')
from dbconn import q  # helper pooler

ap = argparse.ArgumentParser()
ap.add_argument('--root', default='stage-adlink/ad')
ap.add_argument('--base', default='https://sohag-properties.github.io/stage-adlink/')
a = ap.parse_args()

c, r = q("select value from public_kv where key='abuelhamd_properties'")
items = r[0][0]
if isinstance(items, str): items = json.loads(items)
n = 0
for it in items:
    pid = str(it.get('id') or '')
    if not pid: continue
    title = str(it.get('title') or '')
    loc = str(it.get('location') or '')
    area = it.get('area'); price = it.get('totalPrice') or 0
    img = (it.get('images') or [''])[0]
    desc = ('المساحة: %s م² · ' % area if area else '') + ('السعر: %s ج.م · ' % format(int(price), ',')) + loc
    u = a.base + '?ad=' + pid
    h = ('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">\n<title>%s</title>\n'
         '<meta property="og:type" content="website">\n<meta property="og:site_name" content="بوابة سوهاج العقارية">\n'
         '<meta property="og:title" content="%s">\n<meta property="og:description" content="%s">\n'
         '<meta property="og:image" content="%s">\n<meta property="og:url" content="%s">\n'
         '<meta name="twitter:card" content="summary_large_image">\n<meta http-equiv="refresh" content="0;url=%s">\n'
         '</head><body style="font-family:Tahoma;padding:20px"><a href="%s">%s</a></body></html>') % (
        html.escape(title), html.escape(title), html.escape(desc), html.escape(img), html.escape(u), html.escape(u), html.escape(u), html.escape(title))
    d = os.path.join(a.root, pid); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(h)
    n += 1
print('shells written', n)
