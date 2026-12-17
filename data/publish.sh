#!/usr/bin/env bash
# بوابة النشر الوحيدة (١٦ ديسمبر): فحص صياغة كل بلوكات السكربت + فحص الأقفال، وبعدين push.
# ممنوع أي نشر من بره السكربت ده. لو أي فحص رجع ≠ ٠، مفيش نشر.
# الاستخدام: bash data/publish.sh "رسالة الكوميت"
set -euo pipefail
cd "$(dirname "$0")/.."
echo "=== ١) فحص الصياغة ==="
bash data/check-js.sh
echo "=== ٢) فحص الأقفال ==="
bash data/check-locks.sh
echo "=== ٢ج) فحص الأصول (404) ==="
bash data/check-assets.sh
echo "=== ٢ب) فحص أرقام الكاش لملفات js ==="
bash data/check-cachebust.sh
MSG="${1:-publish}"
TOKFILE="/home/sandbox/.vault/github-pat-instinct-agent-repo-push-repo-push-token-not-the-5cc317/password"
TOK="$(cat "$TOKFILE")"
git add -A
if git diff --cached --quiet; then echo "مفيش تغييرات — مفيش كوميت"; else
  git -c user.name="sohag-bot" -c user.email="bot@local" commit -q -m "$MSG"
fi
git push -q "https://x-access-token:$TOK@github.com/sohag-properties/sohag-properties.github.io.git" HEAD:main
echo "PUBLISHED $(git rev-parse --short HEAD)"
