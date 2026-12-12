#!/usr/bin/env python3
"""حارس النشر — يمنع تغيير اللايف من غير أمر نشر صريح.

اللايف (aman/index.html) والستيدج (stage-crm-aman/index.html) ملفين مستقلين.
أي بوش بيلمس aman/index.html لازم يكون نشرة لايف مقصودة بأمر صريح من صاحب العمل،
وبتتعلّم للنظام بالمتغيّر AMAN_LIVE_PUBLISH=1.

  python3 scripts/aman_guard.py        # فحص يدوي
  AMAN_LIVE_PUBLISH=1 git push         # نشرة لايف صريحة
"""
import os
import subprocess
import sys

LIVE = 'aman/index.html'


def changed_files():
    r = subprocess.run(['git', 'diff', '--name-only', 'origin/main...HEAD'],
                       capture_output=True, text=True)
    if r.returncode != 0:
        # لو أوريجين مش متاح، نقارن بالـ HEAD السابق بدل ما نعدّي على العميان
        r = subprocess.run(['git', 'diff', '--name-only', 'HEAD~1...HEAD'],
                           capture_output=True, text=True)
    return [x.strip() for x in r.stdout.splitlines() if x.strip()]


def main():
    files = changed_files()
    if LIVE not in files:
        print('guard: %s مش متغيّر — البوش تمام' % LIVE)
        return 0
    if os.environ.get('AMAN_LIVE_PUBLISH') == '1':
        print('guard: نشرة لايف صريحة (AMAN_LIVE_PUBLISH=1) — مسموح')
        return 0
    print('guard: مرفوض — %s متغيّر في البوش من غير AMAN_LIVE_PUBLISH=1.' % LIVE)
    print('guard: اللايف بيتغيّر بس بأمر صريح من صاحب العمل. للستيدج عدّل stage-crm-aman/index.html.')
    return 1


if __name__ == '__main__':
    sys.exit(main())
