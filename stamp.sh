#!/bin/sh
# يحدّث بصمة البناء في الصفحة تلقائياً قبل كل كوميت (الوقت + هاش الكوميت)
f=stage-crm-aman/index.html
[ -f "$f" ] || exit 0
S="$(date -u +%Y%m%dT%H%M%SZ)-$(git rev-parse --short HEAD 2>/dev/null || echo new)"
python3 - "$f" "$S" <<'PY'
import re,sys
p,s=sys.argv[1],sys.argv[2]
t=open(p,encoding='utf-8').read()
n=re.sub(r'<meta name="aman-build" content="[^"]*">','<meta name="aman-build" content="%s">'%s,t,1)
if n!=t: open(p,'w',encoding='utf-8').write(n)
PY
