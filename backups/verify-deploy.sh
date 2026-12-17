#!/usr/bin/env bash
# يتحقق إن اللي اتنشر فعلاً = المانيفست بالهاش، ملف ملف، من الـURL العام.
# الاستخدام: bash backups/verify-deploy.sh <manifest> <base-url>
set -uo pipefail
MAN="${1:?manifest}"; BASE="${2:?base url}"; BASE="${BASE%/}"
BAD=0; N=0; EMPTY=0
while read -r h s p; do
  [ -z "${p:-}" ] && continue
  p=$(echo "$p" | tr -d '\r'); N=$((N+1))
  TMP=$(mktemp)
  code=$(curl -s -m 30 -o "$TMP" -w '%{http_code}' "$BASE/$p?cb=$RANDOM")
  if [ "$code" != "200" ]; then echo "✘ $code $p"; BAD=$((BAD+1)); rm -f "$TMP"; continue; fi
  sz=$(stat -c%s "$TMP"); ah=$(sha256sum "$TMP" | cut -d' ' -f1)
  [ "$sz" -eq 0 ] && { echo "✘ فارغ $p"; EMPTY=$((EMPTY+1)); }
  if [ "$ah" != "$h" ] || [ "$sz" != "$s" ]; then echo "✘ مختلف $p ($sz/$ah)"; BAD=$((BAD+1)); fi
  rm -f "$TMP"
done < "$MAN"
echo "checked=$N bad=$BAD empty=$EMPTY"
[ "$BAD" -eq 0 ] && [ "$EMPTY" -eq 0 ] && echo "DEPLOY-VERIFIED" || echo "DEPLOY-FAILED"
