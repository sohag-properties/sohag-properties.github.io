#!/usr/bin/env python3
"""build-guard — step one of every build.

Proves the file you are about to build from is byte-for-byte what the live site
serves. If they differ, someone else pushed after you took your copy, and
building on it would silently revert their work.

    python3 build-guard.py <base-file> [--save-live PATH]

Exit 0 = match, safe to build. Exit 1 = mismatch, rebase onto live first.
Prints both md5s so they can go straight into the build report.
"""
import hashlib
import sys
import time
import urllib.request

LIVE = "https://sohag-properties.github.io/index.html"


def md5(data):
    return hashlib.md5(data).hexdigest()


def fetch(url):
    req = urllib.request.Request(
        url, headers={"User-Agent": "sohag-build-guard", "Cache-Control": "no-cache"}
    )
    return urllib.request.urlopen(req, timeout=30).read()


def main(argv):
    if not argv:
        print(__doc__)
        return 2
    base = argv[0]
    save_live = None
    if "--save-live" in argv:
        save_live = argv[argv.index("--save-live") + 1]

    live = fetch("%s?cb=%d" % (LIVE, int(time.time() * 1000)))
    with open(base, "rb") as fh:
        mine = fh.read()

    live_md5, mine_md5 = md5(live), md5(mine)
    print("live index.html md5: %s" % live_md5)
    print("base file    md5: %s" % mine_md5)

    if save_live:
        with open(save_live, "wb") as fh:
            fh.write(live)
        print("live copy saved to: %s" % save_live)

    if live_md5 != mine_md5:
        print("STOP: base is NOT the live file — someone pushed after your copy.")
        print("Rebase onto the live copy before building.")
        return 1

    print("MATCH: base == live. Safe to build.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
