#!/usr/bin/env bash
# بوابة الكاش (١٦ ديسمبر): أي ملف .js اتغيّر لازم رقم ?v= بتاعه في index.html أو panel/index.html يتغيّر في نفس الكوميت.
# السبب: المتصفحات بتحتفظ بالنسخة القديمة لو اللينك زي ما هو، فالإصلاح ما يوصلش للزائر.
set -uo pipefail
cd "$(dirname "$0")/.."
CHANGED=$(git status --porcelain | awk '{print $2}' | grep -E '\.js$' | grep -v '^data/' || true)
if [ -z "$CHANGED" ]; then echo "مفيش ملفات js متغيّرة — تمام"; exit 0; fi
FAIL=0
for f in $CHANGED; do
  base=$(basename "$f")
  # هل رقم النسخة في أي html اتغيّر في نفس التغييرات؟
  NEWV=$(grep -ho "$base?v=[0-9]*" index.html panel/index.html clients/index.html 2>/dev/null | sort -u)
  OLDV=$({ git show HEAD:index.html 2>/dev/null; git show HEAD:clients/index.html 2>/dev/null; } | grep -ho "$base?v=[0-9]*" | sort -u)
  OLDV2=$(git show HEAD:panel/index.html 2>/dev/null | grep -ho "$base?v=[0-9]*" | sort -u)
  if [ -n "$NEWV" ]; then
    if [ "$NEWV" = "$OLDV" ] || { [ -z "$OLDV" ] && [ "$NEWV" = "$OLDV2" ]; }; then
      echo "✘ $f اتغيّر ورقمه في اللينك زي ما هو ($NEWV) — زوّد ?v="
      FAIL=1
    else
      echo "✓ $f → $NEWV"
    fi
  else
    echo "• $f (مش متحمّل في html — مفيش رقم يتغيّر)"
  fi
done
if [ "$FAIL" -ne 0 ]; then echo "PUBLISH-BLOCKED — رقم نسخة ملف js ما اتغيّرش"; exit 1; fi
echo "CACHEBUST-OK"
