#!/usr/bin/env bash
# بوابة الكاش (١٦ ديسمبر، معدّلة ١٧ ديسمبر ٥٩٥): أي ملف .js اتغيّر لازم رقم ?v= بتاعه في الـhtml
# اللي بيحمّله يتغيّر في نفس التغيير.
# - نطاقان منفصلان: جذر الريبو (اللايف) و stage-mock1/ (الستيدج).
# - بتفحص حاجتين مع بعض: (أ) تغييرات شجرة العمل قبل الكوميت، (ب) الكوميت الأخير HEAD مقابل HEAD^.
#   السبب: لو الـpush اترفض والبوابة اتعادت، الشجرة بتبقى نضيفة والكوميت هو اللي فيه الـbump،
#   ولازم البوابة تعدّي بدل ما ترفض للأبد.
set -uo pipefail
cd "$(dirname "$0")/.."

TREE=$(git status --porcelain | awk '{print $2}' | grep -E '\.js$' | grep -v '^data/' || true)
HEADCH=$(git diff --name-only HEAD~1 HEAD 2>/dev/null | grep -E '\.js$' | grep -v '^data/' || true)
ALL=$(printf '%s\n%s\n' "$TREE" "$HEADCH" | grep -v '^$' | sort -u || true)
if [ -z "$ALL" ]; then echo "مفيش ملفات js متغيّرة — تمام"; exit 0; fi
FAIL=0

for f in $ALL; do
  if [ "${f#stage-mock1/}" != "$f" ]; then HTML="stage-mock1/index.html"
  elif [ "${f#stage-fix1/}" != "$f" ]; then HTML="stage-fix1/index.html"
  elif [ "${f#stage-cls1/}" != "$f" ]; then HTML="stage-cls1/index.html"
  elif [ "${f#stage-ui1/}" != "$f" ]; then HTML="stage-ui1/index.html"
  elif [ "${f#stage-blank/}" != "$f" ]; then HTML="stage-blank/index.html"
  else HTML="index.html panel/index.html clients/index.html"; fi
  base=$(basename "$f")
  NEWV=""
  for h in $HTML; do v=$(grep -ho "[^\"' >]*${base}?v=[0-9]*" "$h" 2>/dev/null | sort -u); [ -n "$v" ] && NEWV="$v"; done
  # مرجع المقارنة: لو الملف اتغيّر في HEAD → HEAD~1، غير كده HEAD
  if printf '%s\n' "$HEADCH" | grep -qx "$f"; then BASE_REF="HEAD~1"; else BASE_REF="HEAD"; fi
  OLDV=""
  for h in $HTML; do v=$(git show "$BASE_REF:$h" 2>/dev/null | grep -ho "[^\"' >]*${base}?v=[0-9]*" | sort -u); [ -n "$v" ] && OLDV="$v"; done

  if [ -z "$NEWV" ]; then echo "• $f (مش متحمّل في html بتاع نطاقه — مفيش رقم يتغيّر)"; continue; fi
  if [ "$NEWV" = "$OLDV" ]; then
    echo "✘ $f اتغيّر ورقمه زي ما هو ($NEWV) — زوّد ?v= في نطاقه ($HTML)"
    FAIL=1
  else
    echo "✓ $f → $NEWV (كان $OLDV)"
  fi
done

if [ "$FAIL" -ne 0 ]; then echo "PUBLISH-BLOCKED — رقم نسخة ملف js ما اتغيّرش"; exit 1; fi
echo "CACHEBUST-OK"
