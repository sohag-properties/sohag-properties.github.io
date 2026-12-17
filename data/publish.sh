#!/usr/bin/env bash
# بوابة النشر الوحيدة (١٦ ديسمبر): فحص صياغة كل بلوكات السكربت + فحص الأقفال، وبعدين push.
# ممنوع أي نشر من بره السكربت ده. لو أي فحص رجع ≠ ٠، مفيش نشر.
# الاستخدام: bash data/publish.sh "رسالة الكوميت"
set -euo pipefail
cd "$(dirname "$0")/.."
# ٥٩٢: زوّد ?v= تلقائيًا لأي ملف js اتغيّر تحت stage-mock1/ — المطوّر مايستناش حد يرفع رقمه.
# اللايف (جذر الريبو) مالوش علاقة: مفيش أي تعديل على index.html بتاعه من هنا.
STAGE_JS=$(git status --porcelain | awk '{print $2}' | grep -E '^stage-mock1/.*\.js$' || true)
if [ -n "$STAGE_JS" ]; then
  python3 - $STAGE_JS <<'PYBUMP'
import re, sys, io
html_path = 'stage-mock1/index.html'
html = io.open(html_path, encoding='utf-8').read()
changed = []
for f in sys.argv[1:]:
    rel = f[len('stage-mock1/'):]
    pat = re.compile(r'(' + re.escape(rel) + r'\?v=)([0-9]+)')
    m = pat.search(html)
    if not m:
        print('• %s اتغيّر ومش متحمّل في stage-mock1/index.html — مفيش رقم يتغيّر' % f)
        continue
    new = int(m.group(2)) + 1
    html = pat.sub(lambda mm: mm.group(1) + str(new), html)
    changed.append((rel, m.group(2), new))
if changed:
    io.open(html_path, 'w', encoding='utf-8').write(html)
    for rel, old, new in changed:
        print('↑ %s?v=%s → ?v=%s' % (rel, old, new))
PYBUMP
fi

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
