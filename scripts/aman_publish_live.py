#!/usr/bin/env python3
"""نشر الستيدج على اللايف — خطوة صريحة لوحدها.

بتاخد stage-crm-aman/index.html، تحطّ build id جديد، وتكتب aman/index.html.
مش بتشتغل غير لما AMAN_LIVE_PUBLISH=1 (أمر نشر صريح من صاحب العمل).

  AMAN_LIVE_PUBLISH=1 python3 scripts/aman_publish_live.py 20261212T0300Z-live
"""
import io
import os
import re
import sys

STAGE = 'stage-crm-aman/index.html'
LIVE = 'aman/index.html'


def main():
    if os.environ.get('AMAN_LIVE_PUBLISH') != '1':
        print('مرفوض: النشر على اللايف محتاج أمر صريح من صاحب العمل (AMAN_LIVE_PUBLISH=1)')
        return 1
    if len(sys.argv) != 2:
        print('usage: AMAN_LIVE_PUBLISH=1 python3 scripts/aman_publish_live.py <build-id>')
        return 1
    build_id = sys.argv[1]
    out = io.open(STAGE, encoding='utf-8').read()
    out, n = re.subn(r'(<meta name="aman-build" content=")[^"]*(")',
                     r'\g<1>' + build_id + r'\g<2>', out, count=1)
    if n != 1:
        print('مرفوض: مفيش سطر aman-build في %s' % STAGE)
        return 1
    io.open(LIVE, 'w', encoding='utf-8').write(out)
    print('اتكتب %s — build %s — %d بايت' % (LIVE, build_id, len(out.encode('utf-8'))))
    return 0


if __name__ == '__main__':
    sys.exit(main())
