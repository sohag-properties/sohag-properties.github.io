#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""بيلد واحد لكل الأصول المحلية في stage-mock1/index.html.

الرقم بيتكتب في متغير واحد جوه index.html:  var SOHAG_BUILD="NNN";
والسكربت ده بيحطه في كل (src|href) لملف js/css محلي، سواء كان عليه ?v= قديم
أو من غير نسخة خالص. الأصول الخارجية (http/https/data) مش بتتلمس.

الاستخدام:
    python3 data/set-build.py 389     # يكتب رقم بيلد جديد ويطبّقه
    python3 data/set-build.py         # يعيد تطبيق الرقم اللي في الملف
"""
import glob
import re
import sys

PATH = 'stage-mock1/index.html'
MARK = re.compile(r'var\s+SOHAG_BUILD\s*=\s*"([^"]*)"')
JS_REF = re.compile(r'(?:desc-geom|desc-bldg)\.json\?v=[0-9A-Za-z._-]*')
ASSET = re.compile(r'(?P<attr>\b(?:src|href))="(?P<url>(?![a-zA-Z]+:|//|#)[^"]*?\.(?:js|css))(?:\?[^"]*)?"')


def main():
    html = open(PATH, encoding='utf-8').read()
    m = MARK.search(html)
    if not m:
        sys.exit('SOHAG_BUILD مش موجود في %s' % PATH)
    build = sys.argv[1].strip() if len(sys.argv) > 1 else m.group(1)
    if not re.fullmatch(r'[0-9A-Za-z._-]+', build):
        sys.exit('رقم بيلد غير صالح: %r' % build)

    html = MARK.sub('var SOHAG_BUILD="%s"' % build, html, count=1)
    html, n = ASSET.subn(lambda a: '%s="%s?v=%s"' % (a.group('attr'), a.group('url'), build), html)
    open(PATH, 'w', encoding='utf-8').write(html)
    js = 0
    for f in glob.glob('stage-mock1/*.js'):
        src = open(f, encoding='utf-8').read()
        new, k = JS_REF.subn(lambda m: m.group(0).split('?')[0] + '?v=%s' % build, src)
        if k:
            open(f, 'w', encoding='utf-8').write(new)
            js += k
    print('build=%s assets=%d jsrefs=%d' % (build, n, js))


if __name__ == '__main__':
    main()
