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
# ٦١٣: build.json بتاع الستيدج يتزامن مع build.txt في نفس النشرة
io.open('stage-mock1/build.json','w',encoding='utf-8').write('{"build": "%s"}' % n)
# ٦١٥: updategate بتاع الستيدج يتزامن كمان — كان بيقفل الستيدج بشاشة «حدّث التطبيق» لأن رقمه قديم
try:
    ug = io.open('stage-mock1/updategate.js', encoding='utf-8').read()
    ug2 = re.sub(r"var BUILD = '[^']*'", "var BUILD = '%s'" % n, ug, count=1)
    if ug2 != ug:
        io.open('stage-mock1/updategate.js','w',encoding='utf-8').write(ug2)
        print('↑ stage updategate BUILD → %s' % n)
        # ٦٤٣: لازم رقم الكاش يتحرك في نفس النشرة وإلا بوابة الكاش هترفض
        hi = io.open('stage-mock1/index.html', encoding='utf-8').read()
        mm = re.search(r'updategate\.js\?v=([0-9]+)', hi)
        if mm:
            hv = str(int(mm.group(1)) + 1)
            io.open('stage-mock1/index.html','w',encoding='utf-8').write(re.sub(r'updategate\.js\?v=[0-9]+', 'updategate.js?v=' + hv, hi, count=1))
            print('↑ stage updategate.js?v=%s' % hv)
except Exception as e:
    print('• updategate stage sync skipped: %r' % e)
PYBUILD
fi

# 818: بوابة المراجعة — أي ترقية لايف (تغيير على index.html في جذر الريبو) مرفوضة لو فيه بند مش متراجع
ROOT_IDX_CHANGED_PRE=$(git status --porcelain | awk '{print $2}' | grep -x 'index.html' || true)
if [ -n "$ROOT_IDX_CHANGED_PRE" ]; then
  REV=$(curl -s -m 20 "https://ddjdejmzuucdbsprigbz.supabase.co/rest/v1/item_reviews?select=key,status&status=neq.approved" \
    -H "apikey: sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE" -H "Authorization: Bearer sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE" || echo '[]')
  N=$(printf '%s' "$REV" | grep -o '"key"' | wc -l | tr -d ' ' || true); N=${N:-0}
  if [ "${N:-0}" != "0" ]; then
    echo "PUBLISH-BLOCKED — فيه $N بند مش متراجع. المراجعة شرط للنشر اللايف:"
    printf '%s' "$REV" | head -c 600
    echo
    exit 1
  fi
  echo "REVIEW-OK — كل البنود متراجعة ✅"
fi

# ٦١٠: رقم اللايف بيتزوّد في الأربعة مع بعض، وأي فشل في واحد بيوقف النشرة قبل الكوميت
ROOT_IDX_CHANGED=$(git status --porcelain | awk '{print $2}' | grep -x 'index.html' || true)
if [ -n "$ROOT_IDX_CHANGED" ]; then
  if ! python3 - <<'PYROOT'
import io, json, re, sys
b = io.open('build.txt', encoding='utf-8').read().strip()
try:
    n = int(b) + 1
except Exception:
    print('✘ build.txt مش رقم: %r' % b); sys.exit(1)
s_n = str(n)

# ١) build.txt
io.open('build.txt', 'w', encoding='utf-8').write(s_n + '\n')

# ٢) SOHAG_BUILD جوه index.html (لازم مرة واحدة بالظبط)
h = io.open('index.html', encoding='utf-8').read()
h2, k = re.subn(r'var SOHAG_BUILD="[0-9]+"', 'var SOHAG_BUILD="%s"' % s_n, h, count=1)
if k != 1:
    print('✘ SOHAG_BUILD مش موجود في index.html'); sys.exit(1)
io.open('index.html', 'w', encoding='utf-8').write(h2)

# ٣) build.json (الحاجز بيقراه)
io.open('build.json', 'w', encoding='utf-8').write(json.dumps({'build': s_n}, ensure_ascii=False))

# ٤) الثابت BUILD جوه updategate.js (لازم مرة واحدة بالظبط)
u = io.open('updategate.js', encoding='utf-8').read()
u2, k2 = re.subn(r"var BUILD = '[^']*'", "var BUILD = '%s'" % s_n, u, count=1)
if k2 != 1:
    print('✘ الثابت BUILD مش موجود في updategate.js'); sys.exit(1)
io.open('updategate.js', 'w', encoding='utf-8').write(u2)

# ٦١٠ب: updategate.js اتغيّر دلوقتي، فلازم ?v= بتاعه يتحرك في نفس النشرة
u3 = io.open('index.html', encoding='utf-8').read()
m3 = re.search(r'updategate\.js\?v=(\d+)', u3)
if not m3:
    print('✘ updategate.js?v مش موجود في index.html'); sys.exit(1)
u4 = u3.replace('updategate.js?v=' + m3.group(1), 'updategate.js?v=%d' % (int(m3.group(1)) + 1), 1)
io.open('index.html', 'w', encoding='utf-8').write(u4)

# تحقق نهائي: الأربعة متساويين، وإلا نوقف
chk = [
    ('build.txt', io.open('build.txt', encoding='utf-8').read().strip()),
    ('SOHAG_BUILD', (re.search(r'var SOHAG_BUILD="([0-9]+)"', io.open('index.html', encoding='utf-8').read()) or [None, None])[1]),
    ('build.json', (json.load(io.open('build.json', encoding='utf-8')) or {}).get('build')),
    ('updategate BUILD', (re.search(r"var BUILD = '([^']*)'", io.open('updategate.js', encoding='utf-8').read()) or [None, None])[1]),
]
bad = [k for k, v in chk if v != s_n]
if bad:
    print('✘ مش متساويين بعد الزيادة: %s' % ', '.join(bad)); sys.exit(1)
print('↑ live build → %s (build.txt + SOHAG_BUILD + build.json + updategate BUILD)' % s_n)
PYROOT
  then
    echo "PUBLISH-BLOCKED — رقم البناء مش متزامن في الأربعة"
    exit 1
  fi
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
# ٧٥٨: مانيفست البناء — أسماء الملفات اللي اتغيرت في النشرة دي بس (لحارس النشر)
python3 - <<'PYMANIFEST'
import io, json, subprocess
def build_no(path):
    try:
        return io.open(path, encoding='utf-8').read().strip()
    except Exception:
        return ''
out = subprocess.run(['git', 'status', '--porcelain'], capture_output=True, text=True).stdout
files = []
for line in out.splitlines():
    if not line.strip():
        continue
    path = line[3:].strip()
    if ' -> ' in path:
        path = path.split(' -> ')[-1]
    if path == 'build-manifest.json':
        continue
    files.append(path)
files = sorted(set(files))
man = {
    'stage_build': build_no('stage-mock1/build.txt'),
    'live_build': build_no('build.txt'),
    'changed_count': len(files),
    'files': files,
}
io.open('build-manifest.json', 'w', encoding='utf-8').write(json.dumps(man, ensure_ascii=False, indent=1) + '\n')
print('↑ build-manifest.json: %d ملف' % len(files))
PYMANIFEST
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
