#!/usr/bin/env bash
# رجوع اللايف لنسخة 490 — يتنفذ بأمر واحد. الملف ده مكتوب ومتجرّب قبل أي بوش.
# الاستخدام: bash backups/revert-to-490.sh [--apply]
set -uo pipefail
cd "$(dirname "$0")/.."
ARCHIVE=$(ls -1t backups/live-490-*.tar.gz 2>/dev/null | head -1)
MANIFEST=backups/MANIFEST-490.txt
APPLY=0; [ "${1:-}" = "--apply" ] && APPLY=1
[ -f "$ARCHIVE" ] || { echo "REVERT-FAIL: مفيش أرشيف 490"; exit 1; }
[ -f "$MANIFEST" ] || { echo "REVERT-FAIL: مفيش MANIFEST-490.txt"; exit 1; }
echo "archive: $ARCHIVE"
SHA=$(sha256sum "$ARCHIVE" | cut -d' ' -f1)
WANT=$(head -1 "$ARCHIVE.sha256" 2>/dev/null | cut -d' ' -f1 || true)
[ -n "$WANT" ] && { [ "$SHA" = "$WANT" ] && echo "sha256 OK ($SHA)" || { echo "REVERT-FAIL: الأرشيف متغيّر ($SHA != $WANT)"; exit 1; }; }
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
tar -xzf "$ARCHIVE" -C "$TMP" || { echo "REVERT-FAIL: فك الأرشيف فشل"; exit 1; }
# ١) رقم البناء داخل الأرشيف لازم 490
B=$(cat "$TMP/build.txt" 2>/dev/null || echo "?")
echo "build.txt في الأرشيف: $B"
[ "$B" = "490" ] || { echo "REVERT-FAIL: الأرشيف مش 490"; exit 1; }
# ٢) المانيفست: كل ملف في القائمة موجود بنفس الهاش والحجم
BAD=0; N=0
while read -r h s p; do
  [ -z "${p:-}" ] && continue
  f="$TMP/$p"; N=$((N+1))
  if [ ! -f "$f" ]; then echo "✘ ناقص: $p"; BAD=$((BAD+1)); continue; fi
  ah=$(sha256sum "$f" | cut -d' ' -f1); as=$(stat -c%s "$f")
  if [ "$ah" != "$h" ] || [ "$as" != "$s" ]; then echo "✘ مختلف: $p ($as/$ah)"; BAD=$((BAD+1)); fi
done < "$MANIFEST"
echo "checked=$N bad=$BAD"
[ "$BAD" -eq 0 ] || { echo "REVERT-FAIL: المانيفست مش مطابق"; exit 1; }
echo "REVERT-READY: الأرشيف مطابق للمانيفست بالكامل"
if [ "$APPLY" = "1" ]; then
  git rev-parse --verify eaacaf8 >/dev/null 2>&1 || { echo "REVERT-FAIL: كوميت 490 مش موجود"; exit 1; }
  git checkout eaacaf8 -- . && git commit -m "revert: live back to 490 (rollback point)" && git push origin HEAD:main
  echo "REVERT-APPLIED"
else
  echo "للتطبيق الفعلي: bash backups/revert-to-490.sh --apply"
fi
