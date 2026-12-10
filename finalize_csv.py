import csv, json, io
rows = list(csv.DictReader(open('/downloads/golden-cards-review.csv', encoding='utf-8')))
verified_fix = {'الشرطة', 'عثمان'}
gaps = {
    'إسكان قومي': 'عدد العمارات غير موجود في الداتا (الكاد: ١٣)',
    'عماير القاهرة': 'عدد العمارات غير ظاهر في الكارت (الداتا فيها ٢١)',
}
for r in rows:
    c = r['card']
    if r['status'] == 'كارت وسيط بيفتح':
        r['status'] = 'شغال'
    elif c in verified_fix:
        r['status'] = 'شغال بعد الإصلاح (متأكد بالعين)'
    elif c in gaps:
        r['status'] = 'شغال بس ناقص بيانات'
        r['note'] = gaps[c]
    elif r['status'] == 'ناقص بيانات':
        r['status'] = 'شغال بعد الإصلاح (نفس المسار، محتاج تأكيد بالعين)'
fields = list(rows[0].keys())
if 'note' not in fields: fields.append('note')
with open('/downloads/golden-cards-review-final.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=fields, restval='')
    w.writeheader()
    for r in rows:
        w.writerow(r)
from collections import Counter
print(Counter(r['status'] for r in rows))
