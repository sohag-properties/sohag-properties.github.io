#!/usr/bin/env bash
# بوابة الكاش (١٦ ديسمبر، معدّلة ١٧ ديسمبر): أي ملف .js اتغيّر لازم رقم ?v= بتاعه في الـhtml
# اللي بيحمّله يتغيّر في نفس الكوميت.
# ٥٨٩: البوابة بقت تعرف نطاقين منفصلين — جذر الريبو (اللايف) و stage-mock1/ (الستيدج).
# قبل كده كانت بتطابق باسم الملف بس، فتعديل ملف في الستيدج كان بيتقارن بنسخة الجذر (اللايف)
# ويترفض، مع إن الستيدج مالوش علاقة بـ index.html بتاع اللايف.
set -uo pipefail
cd "$(dirname "$0")/.."
CHANGED=$(git status --porcelain | awk '{print $2}' | grep -E '\.js$' | grep -v '^data/' || true)
if [ -z "$CHANGED" ]; then echo "مفيش ملفات js متغيّرة — تمام"; exit 0; fi
FAIL=0

for f in $CHANGED; do
  if [ "${f#stage-mock1/}" != "$f" ]; then
    rel="${f#stage-mock1/}"; HTMLS="stage-mock1/index.html"
  else
    rel="$f"; HTMLS="index.html panel/index.html clients/index.html"
  fi
  base=$(basename "$rel")

  NEWV=""
  for h in $HTMLS; do
    v=$(grep -ho "[^\"' >]*${base}?v=[0-9]*" "$h" 2>/dev/null | sort -u)
    [ -n "$v" ] && NEWV="$v"
  done
  OLDV=""
  for h in $HTMLS; do
    v=$(git show "HEAD:$h" 2>/dev/null | grep -ho "[^\"' >]*${base}?v=[0-9]*" | sort -u)
    [ -n "$v" ] && OLDV="$v"
  done

  if [ -z "$NEWV" ]; then
    echo "• $f (مش متحمّل في html بتاع نطاقه — مفيش رقم يتغيّر)"
    continue
  fi
  if [ "$NEWV" = "$OLDV" ]; then
    echo "✘ $f اتغيّر ورقمه في اللينك زي ما هو ($NEWV) — زوّد ?v= في نطاقه ($HTMLS)"
    FAIL=1
  else
    echo "✓ $f → $NEWV"
  fi
done

if [ "$FAIL" -ne 0 ]; then echo "PUBLISH-BLOCKED — رقم نسخة ملف js ما اتغيّرش"; exit 1; fi
echo "CACHEBUST-OK"
