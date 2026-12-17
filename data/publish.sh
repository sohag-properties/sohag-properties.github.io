#!/usr/bin/env bash
# بوابة النشر الوحيدة (١٦ ديسمبر): فحص صياغة كل بلوكات السكربت + فحص الأقفال، وبعدين push.
# ممنوع أي نشر من بره السكربت ده. لو أي فحص رجع ≠ ٠، مفيش نشر.
# الاستخدام: bash data/publish.sh "رسالة الكوميت"
set -euo pipefail
cd "$(dirname "$0")/.."
# ٥٩٤: ممنوع النشر وريبيس شغّال — الـcommit التلقائي كان بيلقط حالة تعارض ويدفعها.
if [ -d .git/rebase-merge ] || [ -d .git/rebase-apply ]; then
  echo "PUBLISH-BLOCKED — فيه rebase شغّال. خلّصه الأول: git rebase --continue أو --abort"
  exit 1
fi
if grep -qE '^(<<<<<<<|>>>>>>>)' stage-mock1/index.html index.html 2>/dev/null; then
  echo "PUBLISH-BLOCKED — فيه علامات تعارض (<<<<<<<) في ملفات مخدومة"
  exit 1
fi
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

# ٥٩٢ب: رقم بناء الستيدج بيتزوّد تلقائيًا مع أي نشرة فيها ملفات ستيدج (build.txt + SOHAG_BUILD)
STAGE_ANY=$(git status --porcelain | awk '{print $2}' | grep -E '^stage-mock1/' || true)
if [ -n "$STAGE_ANY" ]; then
  python3 - <<'PYBUILD'
import io, re
b = io.open('stage-mock1/build.txt', encoding='utf-8').read().strip()
try:
    n = int(b) + 1
except Exception:
    n = b
io.open('stage-mock1/build.txt', 'w', encoding='utf-8').write(str(n) + '\n')
h = io.open('stage-mock1/index.html', encoding='utf-8').read()
h2 = re.sub(r'var SOHAG_BUILD="[0-9]+"', 'var SOHAG_BUILD="%s"' % n, h, count=1)
if h2 != h:
    io.open('stage-mock1/index.html', 'w', encoding='utf-8').write(h2)
print('↑ stage build → %s' % n)
PYBUILD
fi

# ٥٩٦: رقم بناء اللايف بيتزوّد في نفس الكوميت لو index.html الجذر اتغيّر (عشان الرقم ما يبقاش متأخر عن النشر)
ROOT_IDX_CHANGED=$(git status --porcelain | awk '{print $2}' | grep -x 'index.html' || true)
if [ -n "$ROOT_IDX_CHANGED" ]; then
  python3 - <<'PYROOT'
import io, re
b = io.open('build.txt', encoding='utf-8').read().strip()
try:
    n = int(b) + 1
except Exception:
    n = b
io.open('build.txt', 'w', encoding='utf-8').write(str(n) + '\n')
h = io.open('index.html', encoding='utf-8').read()
h2 = re.sub(r'var SOHAG_BUILD="[0-9]+"', 'var SOHAG_BUILD="%s"' % n, h, count=1)
if h2 != h:
    io.open('index.html', 'w', encoding='utf-8').write(h2)
print('↑ live build → %s' % n)
PYROOT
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
# ٥٩٥: لو الـpush اترفض (الريموت سبق)، البوابة تعمل pull --rebase وتعيد المحاولة مرة واحدة لوحدها.
if ! git push -q "https://x-access-token:$TOK@github.com/sohag-properties/sohag-properties.github.io.git" HEAD:main 2>/tmp/push.err; then
  echo "push اترفض — بحاول rebase وإعادة محاولة واحدة"
  if ! git -c core.editor=true pull --rebase origin main 2>>/tmp/push.err; then
    echo "PUBLISH-BLOCKED — الـrebase فشل (تعارض). حلّه وشغّل البوابة تاني:"
    sed -n '1,12p' /tmp/push.err
    exit 1
  fi
  if ! git push -q "https://x-access-token:$TOK@github.com/sohag-properties/sohag-properties.github.io.git" HEAD:main 2>>/tmp/push.err; then
    echo "PUBLISH-BLOCKED — الـpush فشل مرتين:"
    sed -n '1,12p' /tmp/push.err
    exit 1
  fi
  echo "(اتنشر بعد rebase)"
fi
echo "PUBLISHED $(git rev-parse --short HEAD)"
