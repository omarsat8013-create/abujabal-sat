#!/usr/bin/env python3
"""يفحص إن أرقام النسخة متطابقة في كل الملفات قبل أي نشر.

سبب وجوده: في 3.5.2 الصفحة اتظبطت على v58 و version.js فضل v57، فالبرنامج على
أجهزة الفنيين فضل يعيد تحميل نفسه في حلقة (2 ديسمبر 2026).

الاستخدام:  python3 tools/check_web_version.py   (كود خروج 0 = متطابق)
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


def main():
    html = read("index.html")
    sw = read("sw.js")
    vjs = read("version.js")
    vjson = json.loads(read("version.json"))

    ajs_build = re.search(r"var AJS_BUILD='([^']+)'", html)
    app_ver = re.search(r"const APP_VER='([^']+)'", html)
    app_build = re.search(r"const APP_BUILD='([^']*)'", html)
    remote_build = re.search(r"build:'([^']+)'", vjs)
    remote_ver = re.search(r"ver:'([^']+)'", vjs)
    cache = re.search(r"const CACHE='abujabal-sat-([^']+)'", sw)

    missing = [n for n, m in [("AJS_BUILD@index.html", ajs_build), ("APP_VER@index.html", app_ver),
                              ("APP_BUILD@index.html", app_build), ("build@version.js", remote_build),
                              ("ver@version.js", remote_ver), ("CACHE@sw.js", cache)] if not m]
    if missing:
        print("مش لاقي: " + ", ".join(missing))
        return 2

    builds = {
        "index.html AJS_BUILD": ajs_build.group(1),
        "version.js build": remote_build.group(1),
        "version.json build": vjson.get("build"),
        "sw.js CACHE": cache.group(1),
    }
    vers = {
        "index.html APP_VER": app_ver.group(1),
        "version.js ver": remote_ver.group(1),
        "version.json ver": vjson.get("ver"),
    }
    ok = True
    for group, name in ((builds, "رقم البنية (build)"), (vers, "رقم النسخة (ver)")):
        values = set(group.values())
        print(name + ": " + ", ".join(f"{k}={v}" for k, v in group.items()))
        if len(values) != 1:
            print("  ✗ مش متطابقين — لازم كلهم نفس الرقم قبل النشر")
            ok = False
    if builds["index.html AJS_BUILD"] not in app_build.group(1):
        print(f"  ✗ APP_BUILD ({app_build.group(1)}) مش فيه رقم البنية {builds['index.html AJS_BUILD']}")
        ok = False
    print("متطابق ✓" if ok else "فيه تعارض ✗")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
