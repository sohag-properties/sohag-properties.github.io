#!/usr/bin/env python3
"""نشر الستيدج على اللايف — خطوة صريحة لوحدها.

بتاخد stage-crm-aman/index.html، تحطّ build id جديد، وتكتب aman/index.html.
وكمان بتنسخ stage-crm-aman/aman-chat.js → aman/aman-chat.js (موديول الشات ملف منفصل
عن الصفحة، ومن غير نسخه اللايف بيحمل نسخة قديمة مع ?v الجديد).
مش بتشتغل غير لما AMAN_LIVE_PUBLISH=1 (أمر نشر صريح من صاحب العمل).

  AMAN_LIVE_PUBLISH=1 python3 scripts/aman_publish_live.py 20261212T0300Z-live
  python3 scripts/aman_publish_live.py 20261212T0300Z-live --dry-run   # تجربة بدون لمس اللايف

كل ملف بيتحقق منه بعد الكتابة: البايتات اللي اتكتبت = البايتات اللي في الدماغ،
و md5 الشات المكتوب = md5 الستيدج. أي اختلاف = استرجاع النسخة القديمة فورًا وخروج بكود 2.
"""
import hashlib
import io
import os
import re
import sys

STAGE = 'stage-crm-aman/index.html'
LIVE = 'aman/index.html'
STAGE_CHAT = 'stage-crm-aman/aman-chat.js'
LIVE_CHAT = 'aman/aman-chat.js'
REHEARSAL_DIR = '/tmp/aman-publish-rehearsal'


def md5_bytes(b):
    return hashlib.md5(b).hexdigest()


def md5_file(path):
    with open(path, 'rb') as f:
        return md5_bytes(f.read())


def fail(msg):
    print('مرفوض: ' + msg)
    return 2


def main():
    argv = sys.argv[1:]
    dry = '--dry-run' in argv
    rest = [a for a in argv if not a.startswith('--')]
    if len(rest) != 1:
        print('usage: AMAN_LIVE_PUBLISH=1 python3 scripts/aman_publish_live.py <build-id> [--dry-run]')
        return 1
    build_id = rest[0]

    if not dry and os.environ.get('AMAN_LIVE_PUBLISH') != '1':
        print('مرفوض: النشر على اللايف محتاج أمر صريح من صاحب العمل (AMAN_LIVE_PUBLISH=1)')
        return 1

    # 1) الصفحة: نفس ملف الستيدج + build id جديد
    stage_html = io.open(STAGE, encoding='utf-8').read()
    out, n = re.subn(r'(<meta name="aman-build" content=")[^"]*(")',
                     r'\g<1>' + build_id + r'\g<2>', stage_html, count=1)
    if n != 1:
        return fail('مفيش سطر aman-build في %s' % STAGE)
    html_bytes = out.encode('utf-8')

    # 2) موديول الشات: بايت-ببايت من الستيدج
    with open(STAGE_CHAT, 'rb') as f:
        chat_bytes = f.read()

    if dry:
        target_html, target_chat = os.path.join(REHEARSAL_DIR, 'index.html'), os.path.join(REHEARSAL_DIR, 'aman-chat.js')
        if not os.path.isdir(REHEARSAL_DIR):
            os.makedirs(REHEARSAL_DIR)
    else:
        target_html, target_chat = LIVE, LIVE_CHAT

    old_html = open(target_html, 'rb').read() if os.path.exists(target_html) else None
    old_chat = open(target_chat, 'rb').read() if os.path.exists(target_chat) else None

    with open(target_html, 'wb') as f:
        f.write(html_bytes)
    with open(target_chat, 'wb') as f:
        f.write(chat_bytes)

    # 3) تحقق: اللي اتكتب = اللي في الدماغ، والشات = الستيدج
    problems = []
    if md5_file(target_html) != md5_bytes(html_bytes):
        problems.append('md5 الصفحة المكتوبة مش مطابق')
    if md5_file(target_chat) != md5_bytes(chat_bytes):
        problems.append('md5 الشات المكتوب مش مطابق')
    if md5_file(target_chat) != md5_file(STAGE_CHAT):
        problems.append('md5 الشات المكتوب مش مطابق للستيدج')

    if problems:
        # استرجاع فوري
        if old_html is not None:
            with open(target_html, 'wb') as f:
                f.write(old_html)
        elif os.path.exists(target_html):
            os.remove(target_html)
        if old_chat is not None:
            with open(target_chat, 'wb') as f:
                f.write(old_chat)
        elif os.path.exists(target_chat):
            os.remove(target_chat)
        print('استرجعت النسخة القديمة فورًا. المشاكل: ' + ' | '.join(problems))
        return 2

    print('اتكتب %s — build %s — %d بايت — md5 %s' % (
        target_html, build_id, len(html_bytes), md5_bytes(html_bytes)))
    print('اتنسخ  %s — %d بايت — md5 %s' % (
        target_chat, len(chat_bytes), md5_bytes(chat_bytes)))
    if dry:
        print('(تجربة: اللايف ما اتلمسش — الملفات في %s)' % REHEARSAL_DIR)
    return 0


if __name__ == '__main__':
    sys.exit(main())
