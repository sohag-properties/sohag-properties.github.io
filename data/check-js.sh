#!/usr/bin/env bash
# حارس الصياغة (١٦ ديسمبر): أي <script> داخلي في index.html أو panel/index.html لازم يعدي node --check قبل أي نشر.
# الاستخدام: bash data/check-js.sh            (بيفحص الاتنين)
#            bash data/check-js.sh FILE...    (بيفحص الملفات المحددة)
set -u
if [ $# -gt 0 ]; then FILES="$*"; else FILES="index.html panel/index.html"; fi
FAIL=0
for FILE in $FILES; do
  if [ ! -f "$FILE" ]; then echo "✗ مش لاقي $FILE"; exit 1; fi
  echo "— $FILE"
  python3 - "$FILE" <<'PY'
import re, subprocess, sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
blocks = re.findall(r'<script(?![^>]*src=)[^>]*>(.*?)</script>', s, re.S)
bad = 0
for i, b in enumerate(blocks):
    if not b.strip():
        continue
    fn = '/tmp/_chk_%d.js' % i
    open(fn, 'w', encoding='utf-8').write(b)
    r = subprocess.run(['node', '--check', fn], capture_output=True, text=True)
    if r.returncode != 0:
        bad += 1
        print('✗ بلوك %d فيه خطأ صياغة:' % i)
        print('\n'.join(r.stderr.strip().split('\n')[:5]))
print('✓ %d بلوك — %d أخطاء' % (len(blocks), bad))
sys.exit(1 if bad else 0)
PY
  if [ $? -ne 0 ]; then FAIL=1; fi
done
if [ $FAIL -ne 0 ]; then echo "PUBLISH-BLOCKED — فيه خطأ صياغة، ممنوع النشر"; else echo "PUBLISH-OK — كل البلوكات سليمة"; fi
exit $FAIL
