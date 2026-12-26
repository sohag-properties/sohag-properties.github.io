#!/usr/bin/env python3
# build-plot-index.py — يبني فهرس «رقم القطعة → المجاورة» من بيانات الأوتوكاد
# المصدر: desc-geom.json (وصف كل قطعة محسوب من الرسم) — ٨٤ منطقة · ٢٤٧٣١ قطعة
# التشغيل: python3 build-plot-index.py   →  plot-index.json
# التصنيفات (class) متطابقة مع pmLandClass() في bundle05 — أي تغيير هناك يتعمل هنا.
import json, re, collections

def cat_of(n):
    n = n or ''
    if re.search('عمارات الشرطة', n): return 'lands'
    if re.search('مول', n): return 'malls'
    if re.search('حديقة|منتزه', n): return 'parks' if re.search('ميريت|شيخ العرب|الطيور الذهبية|الطور الذهبية', n) else 'lands'
    if re.search('مدرسة|مدارس|نادي|نادى|مستشفى|مسجد|كنيسة|حضانة|ملعب|نقابة|جهاز|مركز خدمات|خدمات|معهد|معاهد|جامعة|جامعات|بنك|مخبز|سوق', n): return 'services'
    return 'lands'

def land_class(n):
    n = n or ''
    if re.search('طرح مسكن', n): return 'hidden'
    if n == 'حديقة - النخيل': return 'hidden'
    if n == 'منطقة الـ 127 فدان': return 'prime_plus'
    if re.match('^خدمات منطقة 127 فدان', n): return 'svc'
    if re.search(' - الحي الثامن( \\(\\d+\\))?$', n) and cat_of(n) == 'services': return 'svc'
    if re.match('^فيلات', n): return 'villas'
    m = re.match('^مجاورة (\\d+)$', n); z = int(m.group(1)) if m else 0
    if re.search('ابني بيتك', n): return 'homes'
    if n == 'إسكان عمارات': return 'homes'
    if re.search('المنازل العائلية', n): return 'family'
    if re.search('المستثمر الصغير', n): return 'investor'
    if re.search('منازل اجتماعي', n): return 'soc_homes'
    if re.search('الاقتصادي المتميز', n): return 'homes'
    if re.search('ديارنا', n): return 'prem_housing'
    if re.search('إسكان المجاورات المتميز|مجاورات المتميز', n): return 'prem_housing'
    if re.search('عمارات الشرطة|عمارات القاهرة|عمارات الإسكان القومي|عمارات عثمان|عماير عثمان|منطقة 138 عمارة|منطقة الـ 50 عمارة', n): return 'housing'
    if z and z in [3, 6, 7, 8, 9, 10]: return 'villas_srv'
    if z and (11 <= z <= 17 or 37 <= z <= 44): return 'villas_unsrv'
    if z and 18 <= z <= 21: return 'prime_plus'
    if z == 36: return 'soc_build'
    if z and (z in [22, 23, 24, 25] or 45 <= z <= 49): return 'mid_unsrv'
    if z and 26 <= z <= 35: return 'mid_srv'
    if z: return 'other'
    if re.search('كمبوند|ريتاج|مدينة بي جاردن', n): return 'compounds'
    if re.search('214 فدان|127 فدان|فيلات', n): return 'villas_srv'
    if n in ('منطقة النخيل', 'حديقة - النخيل') or 'بيت الوطن' in n: return 'prime_plus'
    if re.search('عمارات|عماير|عمارة|اسكان|إسكان|وحدات سكنية|المستثمر الصغير|مسكن|الاقتصادي|منازل اجتماعي', n): return 'housing'
    return 'other'

def build(geom_path='desc-geom.json', out_path='plot-index.json'):
    geom = json.load(open(geom_path, encoding='utf-8'))
    areas, plots = {}, collections.defaultdict(set)
    for a, d in geom.items():
        areas[a] = {'class': land_class(a), 'cat': cat_of(a), 'plots': len(d)}
        for num in d: plots[str(num)].add(a)
    names = sorted(areas)
    ai = {a: i for i, a in enumerate(names)}
    per = {}
    for cls in sorted({v['class'] for v in areas.values()}):
        aset = {a for a in areas if areas[a]['class'] == cls}
        u = m = 0
        for num, alist in plots.items():
            c = sum(1 for a in alist if a in aset)
            if c == 1: u += 1
            elif c > 1: m += 1
        per[cls] = {'areas': len(aset), 'numbers_unique': u, 'numbers_multi': m}
    out = {
        'v': 1, 'built': '2026-12-26', 'source': [geom_path, 'desc-bldg.json'],
        'stats': {
            'areas': len(areas),
            'plot_entries': sum(len(d) for d in geom.values()),
            'distinct_numbers': len(plots),
            'numbers_multi_area': sum(1 for v in plots.values() if len(v) > 1),
            'numbers_unique_area': sum(1 for v in plots.values() if len(v) == 1),
            'per_class': per,
        },
        'areas': [{'n': a, 'c': areas[a]['class'], 'p': areas[a]['plots']} for a in names],
        'plots': {n: [ai[a] for a in v] for n, v in plots.items()},
    }
    json.dump(out, open(out_path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    return out['stats']

if __name__ == '__main__':
    s = build()
    print(json.dumps(s, ensure_ascii=False, indent=1))
