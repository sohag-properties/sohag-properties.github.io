#!/usr/bin/env bash
# 516: فحص الأصول — أي ملف بيتحمّل من index.html ولازم يكون موجود، وإلا النشر يفشل.
set -euo pipefail
cd "$(dirname "$0")/.."
fail=0
for html in index.html stage-mock1/index.html; do
  [ -f "$html" ] || continue
  dir="$(dirname "$html")"
  # src="..." و href="..." المحلية (مش روابط خارجية ولا # ولا data:)
  grep -oE '(src|href)="[^"]+"' "$html" | sed -E 's/^(src|href)="//; s/"$//' | while read -r ref; do
    case "$ref" in
      http*|//*|data:*|mailto:*|tel:*|"#"*|"") continue ;;
    esac
    # تجاهل أي قيمة ديناميكية جوه JS (قالب/تجميع نصوص)
    case "$ref" in
      *'$'*|*'{'*|*'}'*|*"'"*|*'+'*|*'`'*|*' '*|*'('*) continue ;;
    esac
    path="${ref%%\?*}"
    case "$path" in /*) full=".$path" ;; *) full="$dir/$path" ;; esac
    if [ ! -e "$full" ]; then echo "MISSING-ASSET: $html -> $ref"; echo x >> /tmp/.assetfail; fi
  done
done
if [ -s /tmp/.assetfail ]; then rm -f /tmp/.assetfail; echo "ASSETS-FAIL — فيه أصول ناقصة، النشر اتوقف"; exit 1; fi
echo "ASSETS-OK"
