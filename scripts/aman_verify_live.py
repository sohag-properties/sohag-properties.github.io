#!/usr/bin/env python3
"""تحقق من اللايف بعد النشر: كل ملف بيرجع 200 و md5 مخدوم = md5 محلي، والصفحة فيها build id.

  python3 scripts/aman_verify_live.py 20261212T0300Z-live

لو أي ملف رجع مش 200 أو md5 مختلف: بيرجع بكود 2 ويطبع STRATEGY: ROLLBACK.
"""
import hashlib
import sys
import time
import urllib.request

BASE = 'https://sohag-properties.github.io/aman/'
FILES = ['index.html', 'aman-chat.js', 'aman-cards.js']
LOCAL = {'index.html': 'aman/index.html', 'aman-chat.js': 'aman/aman-chat.js', 'aman-cards.js': 'aman/aman-cards.js'}


def fetch(url):
    req = urllib.request.Request(url, headers={'Cache-Control': 'no-cache', 'User-Agent': 'aman-verify'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.status, r.read()


def main():
    if len(sys.argv) != 2:
        print('usage: python3 scripts/aman_verify_live.py <build-id>')
        return 1
    build = sys.argv[1]
    bad = []
    for name in FILES:
        cb = str(int(time.time() * 1000))
        try:
            status, body = fetch(BASE + name + '?cb=' + cb)
        except Exception as exc:  # noqa: BLE001
            bad.append('%s: طلب فشل (%s)' % (name, exc))
            continue
        served = hashlib.md5(body).hexdigest()
        local = hashlib.md5(open(LOCAL[name], 'rb').read()).hexdigest()
        ok = (status == 200 and served == local)
        print('%s: HTTP %s · md5 مخدوم %s · md5 محلي %s · %s' % (
            name, status, served, local, 'مطابق' if ok else 'مختلف'))
        if not ok:
            bad.append(name)
    if 'index.html' not in bad:
        _, body = fetch(BASE + '?cb=' + str(int(time.time() * 1000)))
        has = build.encode('utf-8') in body
        print('build %s في الصفحة المخدومة: %s' % (build, 'موجود' if has else 'مش موجود'))
        if not has:
            bad.append('build-id')
    if bad:
        print('فشل: ' + ', '.join(bad))
        print('STRATEGY: ROLLBACK')
        return 2
    print('كل الملفات 200 و md5 مطابق')
    return 0


if __name__ == '__main__':
    sys.exit(main())
