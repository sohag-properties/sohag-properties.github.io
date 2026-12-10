#!/usr/bin/env python3
# Replicates premium.js classification over the cached live prem_zones_light snapshot.
import json, re, sys, os
from collections import OrderedDict

D = json.load(open('/tmp/pmzl.json'))['d']
ZO = [{'n': r[0], 's': r[1], 'a': r[2], 'u': r[3]} for r in D.get('z') or []]
B = D.get('b') or {}
HID = D.get('h') or {}
CMP = D.get('c') or []
AVG = {}
try:
    j = json.load(open('/tmp/repo/data/zone-avg.json'))
    AVG = j.get('z') or {}
except Exception as e:
    pass

def R(p, n):
    return re.search(p, n or '') is not None

def cat_of(n):
    n = n or ''
    if R('عمارات الشرطة', n): return 'lands'
    if R('مول', n): return 'malls'
    if R('حديقة|منتزه', n): return 'lands' if not R('ميريت|شيخ العرب|الطيور الذهبية|الطور الذهبية', n) else 'parks'
    if R('مدرسة|مدارس|نادي|نادى|مستشفى|مسجد|كنيسة|حضانة|ملعب|نقابة|جهاز|مركز خدمات|خدمات|معهد|معاهد|جامعة|جامعات|بريد|شرطة|إطفاء|اطفاء|محطة|صيدلية|بنك|موقف', n): return 'services'
    return 'lands'

def land_class(n):
    n = n or ''
    if R('طرح مسكن', n): return 'hidden'
    if re.match(r'^حديقة - النخيل$', n): return 'hidden'
    if re.match(r'^منطقة الـ 127 فدان$', n): return 'prime_plus'
    if R('^خدمات منطقة 127 فدان', n): return 'svc'
    if re.search(r' - الحي الثامن( \(\d+\))?$', n) and cat_of(n) == 'services': return 'svc'
    if R('^فيلات', n): return 'villas'
    if R('بيت الوطن الحي الثامن - بلوك', n): return 'hidden'
    m = re.match(r'^مجاورة (\d+)$', n); z = int(m.group(1)) if m else 0
    if R('ابني بيتك', n): return 'homes'
    if re.match(r'^إسكان عمارات$', n): return 'homes'
    if R('المنازل العائلية', n): return 'family'
    if R('المستثمر الصغير', n): return 'investor'
    if R('منازل اجتماعي', n): return 'soc_homes'
    if R('الاقتصادي المتميز', n): return 'homes'
    if R('ديارنا', n): return 'prem_housing'
    if R('عمارات الشرطة|عمارات القاهرة|عمارات الإسكان القومي|عمارات عثمان|عماير عثمان|منطقة 138 عمارة|منطقة الـ 50 عمارة|منطقة 41 عمارة|عماير البندق|عماير الشريف|عمارات الشريف|استكمال عمارات البنا', n): return 'soc_build'
    if z and z in (3,6,7,8,9,10): return 'villas_srv'
    if z and ((11 <= z <= 17) or (37 <= z <= 44)): return 'villas_unsrv'
    if z and 18 <= z <= 21: return 'prime_plus'
    if z == 36: return 'soc_build'
    if z and (z in (22,23,24,25) or 45 <= z <= 49): return 'mid_unsrv'
    if z and 26 <= z <= 35: return 'mid_srv'
    if z: return 'other'
    if R('كمبوند|ريتاج|مدينة بي جاردن', n): return 'compounds'
    if R('214 فدان|127 فدان|فيلات', n): return 'villas_srv'
    if R('^منطقة النخيل$|^حديقة - النخيل$|بيت الوطن', n): return 'prime_plus'
    if R('عمارات|عماير|عمارة|اسكان|إسكان|وحدات سكنية|المستثمر الصغير|مسكن|الاقتصادي|منازل اجتماعي', n): return 'housing'
    return 'other'

def group_of(n):
    n = n or ''
    if R('كمبوند|ريتاج|مدينة بي جاردن|بي فالي', n): return 'compounds'
    if R('تجاري مستقبلي|شريط المطار التجاري|خدمات إدارية|خدمات تجارية إدارية', n): return 'malls_future'
    if R('مول', n): return 'malls'
    if R('منطقة المصانع|منطقة المخازن', n): return 'factories'
    if R('عمارات الشرطة|عمارات القاهرة|عمارات الإسكان القومي|عمارات عثمان|عماير عثمان|منطقة 138 عمارة|منطقة الـ 50 عمارة|منطقة 41 عمارة|عماير البندق|عماير الشريف|عمارات الشريف|استكمال عمارات البنا|إسكان عمارات|منازل اجتماعي|^مجاورة 36$', n): return 'social'
    if R('حديقة|منتزه|مدرسة|مدارس|نادي|مستشفى|مسجد|جامعة|جامعات|معاهد|خدمات|محطة|بنك|البنوك|موقف|مقابر|المينا الجاف|جهاز|^شريط المطار$', n): return 'services'
    return 'lands_plots'

def uniq(rows):
    seen = set(); out = []
    for z in rows:
        if not z or z['n'] in seen: continue
        seen.add(z['n']); out.append(z)
    return out

def nums(lst):
    byn = {}
    for z in ZO:
        m = re.match(r'^مجاورة (\d+)$', z['n'])
        if m: byn[int(m.group(1))] = z
    return [byn[k] for k in lst if k in byn]

def N(pat):
    return [z for z in ZO if re.search(pat, z['n'])]

def land_table():
    return [
      {'id':'t1s','g':'أكثر تميّزاً','t':'مرفق','d':'منطقة النخيل','zs':uniq(N(r'^منطقة النخيل$'))},
      {'id':'t1u','g':'أكثر تميّزاً','t':'غير مرفق','d':'مجاورات ١٨–٢١','zs':uniq(nums([18,19,20,21]))},
      {'id':'t2s','g':'متميّزة','t':'مرفق','d':'مجاورات ٣، ٦–١٠ + ٢١٤ فدان + شريط المطار','zs':uniq(nums([3,6,7,8,9,10])+N(r'^214 فدان')+N(r'^شريط المطار$'))},
      {'id':'t2u','g':'متميّزة','t':'غير مرفق','d':'مجاورات ١١–١٧ و٣٧–٤٤','zs':uniq(nums([11,12,13,14,15,16,17,37,38,39,40,41,42,43,44]))},
      {'id':'t3s','g':'متوسّط','t':'مرفق','d':'مجاورات ٢٦–٣٥','zs':uniq(nums([26,27,28,29,30,31,32,33,34,35]))},
      {'id':'t3u','g':'متوسّط','t':'غير مرفق','d':'مجاورات ٢٢–٢٥ و٤٥–٤٩','zs':uniq(nums([22,23,24,25,45,46,47,48,49]))},
      {'id':'watan','g':'أراضي بيت الوطن','t':'','d':'١٢٧ فدان + الحي الثامن A/B/C/D + أرض المستقبل','zs':[z for z in uniq(N(r'127 فدان')) if not R('^فيلات', z['n'])]},
    ]

def card(z):
    n = z['n']; cl = land_class(n)
    cnt = B.get(n)
    avg = AVG.get(n)
    return {'name': n, 'class': cl, 'area': z['a'], 'bldg': cnt, 'avg': avg,
            'hidden': bool(HID.get(n))}

# lands tree
print('=== GROUPS (golden section tree) ===')
byC = {}
seenN = set()
for z in ZO:
    if cat_of(z['n']) == 'lands' and z['n'] not in seenN:
        seenN.add(z['n']); c = land_class(z['n'])
        if c == 'hidden': continue
        byC.setdefault(c, []).append(z)

groups = [('g_land', ['prime_plus','villas_srv','villas_unsrv','mid_srv','mid_unsrv','investor']),
          ('g_home', ['homes','family','soc_homes','housing']),
          ('g_villa', ['villas','prem_housing']),
          ('g_soc', ['soc_build'])]
for gk, cls in groups:
    tot = sum(len(byC.get(c, [])) for c in cls)
    print(f'{gk}: {tot} zone cards')
    for c in cls:
        print(f'   {c}: {len(byC.get(c, []))}')

print()
print('=== LANDS GRADES ===')
T = land_table()
for row in T:
    pieces = sum((B.get(z['n']) or 0) for z in row['zs'])
    print(f"{row['id']}: {row['g']} {row['t']} — {len(row['zs'])} zones, {pieces} pieces")
    for z in row['zs']:
        print('     -', z['n'], '| area', z['a'], '| bldg', B.get(z['n']), '| hidden', HID.get(z['n']))

print()
print('=== ALL ZONE CARDS BY CLASS (non-lands-tree classes) ===')
for c in ['homes','family','soc_homes','housing','villas','prem_housing','soc_build','investor','compounds','other','svc']:
    rows = byC.get(c, [])
    print(f'-- {c} ({len(rows)})')
    for z in sorted(rows, key=lambda x: x['n']):
        print('   ', z['n'], '| area', z['a'], '| bldg', B.get(z['n']), '| avg', AVG.get(z['n']), '| hidden', bool(HID.get(z['n'])))

print()
print('=== SPECIAL CARD CHECKS ===')
for nm in ['منازل اجتماعي أول','منازل اجتماعي ٢','منازل اجتماعي ٣','المنازل العائلية - عائلي أول','المنازل العائلية - عائلي ثاني','المستثمر الصغير القديم','المستثمر الصغير الجديد','إسكان عمارات','الاقتصادي المتميز','وحدات سكنية مشروع ديارنا']:
    found = [z for z in ZO if z['n'] == nm]
    print(f'{nm}: in data={bool(found)} area={found[0]["a"] if found else None} bldg={B.get(nm)} hidden={bool(HID.get(nm))}')

print()
print('hidden zones:', HID)
print('compounds:', [c.get('n') for c in CMP])
print('zone names with no area and no bldg count (sample):')
cnt = 0
for z in ZO:
    if HID.get(z['n']): continue
    if not z['a'] and not B.get(z['n']):
        cnt += 1
        if cnt <= 25: print('   ', z['n'])
print('   total such zones:', cnt, 'of', len([z for z in ZO if not HID.get(z['n'])]))
