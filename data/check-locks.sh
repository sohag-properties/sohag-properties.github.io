#!/usr/bin/env bash
# بيتأكد إن ملفات المناطق المقفولة ما اتغيرتش. شغّله قبل أي كوميت على data/.
set -u
cd "$(dirname "$0")/.." || exit 2
fail=0
while read -r want path; do
  [ -n "${path:-}" ] || continue
  if [ ! -f "$path" ]; then echo "ناقص: $path"; fail=1; continue; fi
  got=$(sha256sum "$path" | cut -d' ' -f1)
  if [ "$got" != "$want" ]; then echo "اتغير: $path"; fail=1; fi
done < data/locks.sha256
if [ "$fail" -ne 0 ]; then
  echo "وقف: ملف مقفول اتغيّر. مفيش كوميت — الطلب بيترفع للمالك الأول."
  exit 1
fi
echo "كل الملفات المقفولة زي ما هي ✅"

# --- سجل أقفال المناطق (٩ ديسمبر): أي منطقة مقفولة ممنوع تتعدل ---
if [ "${1:-}" = "--zone" ]; then
  z="${2:-}"
  if [ -z "$z" ]; then echo "استخدم: check-locks.sh --zone \"اسم المنطقة\""; exit 2; fi
  st=$(python3 - "$z" <<'PY'
import json,sys
z=sys.argv[1]
d=json.load(open('data/zone-locks.json',encoding='utf-8'))
for e in d['zones']:
    if e['zone']==z:
        print(e['status']); raise SystemExit
print('unknown')
PY
)
  case "$st" in
    locked) echo "مقفولة: $z — ممنوع التعديل. الطلب بيترفع للمالك الأول."; exit 3;;
    open)   echo "مفتوحة: $z — الكتابة مسموحة."; exit 0;;
    *)      echo "مش مسجّلة: $z — سجّلها في data/zone-locks.json الأول."; exit 4;;
  esac
fi
if [ "${1:-}" = "--list" ]; then
  python3 - <<'PY'
import json
d=json.load(open('data/zone-locks.json',encoding='utf-8'))
for e in d['zones']:
    print(('🔒 ' if e['status']=='locked' else '🔓 ')+e['zone']+' — '+str(e['numbers'])+' رقم — '+e['source'])
PY
  exit 0
fi
