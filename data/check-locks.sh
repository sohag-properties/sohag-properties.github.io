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
