#!/usr/bin/env bash
# ١٩ ديسمبر: رقم بناء وكاش موحّد لستيدج stage-ui1 في كل دفعة —
# build.txt + SOHAG_BUILD + build.json + updategate BUILD + sw.js SW_BUILD + ?v= لـv3skin.css/v3skin.js/cacheguard
set -euo pipefail
cd "$(dirname "$0")/.."
python3 - <<'PY'
import io, json, re
d = 'stage-ui1/'
b = io.open(d+'build.txt', encoding='utf-8').read().strip()
m = re.search(r'(\d+)\s*$', b)
n = (int(m.group(1)) + 1) if m else 1

io.open(d+'build.txt','w',encoding='utf-8').write(str(n)+'\n')

h = io.open(d+'index.html', encoding='utf-8').read()
h, k = re.subn(r'var SOHAG_BUILD="[0-9]+"', 'var SOHAG_BUILD="%d"' % n, h, count=1)
assert k == 1, 'SOHAG_BUILD not found'
io.open(d+'index.html','w',encoding='utf-8').write(h)

io.open(d+'build.json','w',encoding='utf-8').write(json.dumps({'build': str(n)}))

u = io.open(d+'updategate.js', encoding='utf-8').read()
u, k2 = re.subn(r"var BUILD = '[^']*'", "var BUILD = '%d'" % n, u, count=1)
assert k2 == 1, 'updategate BUILD not found'
io.open(d+'updategate.js','w',encoding='utf-8').write(u)

s = io.open(d+'sw.js', encoding='utf-8').read()
s2, k3 = re.subn(r"var SW_BUILD = '[^']*'", "var SW_BUILD = 'ui1-%d'" % n, s, count=1)
if k3 == 1:
    io.open(d+'sw.js','w',encoding='utf-8').write(s2)

h = io.open(d+'index.html', encoding='utf-8').read()
for name in ['v3skin.css', 'v3skin.js', 'cacheguard-ds1201.js', 'updategate.js', 'stage-voice.js', 'diag-ds1202.js', 'custgate-ds1203.js', 'wholesale.js']:
    mm = re.search(re.escape(name) + r'\?v=(\d+)', h)
    if mm:
        h = h.replace(name + '?v=' + mm.group(1), name + '?v=%d' % (int(mm.group(1)) + 1), 1)
io.open(d+'index.html','w',encoding='utf-8').write(h)
print('bumped stage-ui1 build -> %d' % n)
PY
