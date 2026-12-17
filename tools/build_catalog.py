#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""بيبني catalog.js من ملف كتالوج وكيل البحث (JSON) — البيانات جوّه البرنامج، أوفلاين.

الاستخدام:
    python3 tools/build_catalog.py /downloads/receiver-catalog.json
    python3 tools/build_catalog.py catalog.json catalog.js

مفيش أي ملفات بتستضاف عندنا: الكتالوج لينكات بس (open_url)، والملفات نفسها على مصادرها.
"""
import json
import os
import sys

# contents: فهرس محتويات الأرشيف (اسم/حجم/سجل كل ملف جواه) — لازم يفضل محفوظ عند أي إعادة بناء
# dl اختياري: رابط التحميل المباشر من مكان التخزين بتاعنا. لو مش موجود،
# الكارت بيظهر بـ«افتح المصدر» بس. لو الملف بيتسلّم ZIP، بناخد dl_name +
# dl_sha256 + dl_size (هاش وحجم اللي البرنامج بينزّله فعلًا)، وsha256 يفضل
# هاش الملف الأصلي زي ما هو.
KEEP = ("id", "models", "brand", "chip", "family", "kind", "format", "size",
        "sha256", "level", "link", "source", "source_page", "open_url", "fetched_at",
        "dl", "dl_name", "dl_sha256", "dl_size", "posted", "files", "file_count", "dls", "warn", "flash", "drive", "note", "contents",
        "tags", "convTo")

DL_KEYS = ("dl", "dl_name", "dl_sha256", "dl_size")


def main(src, dst="catalog.js"):
    d = json.load(open(src, encoding="utf-8"))
    items = d["items"] if isinstance(d, dict) and "items" in d else d
    here = os.path.dirname(os.path.abspath(__file__))
    # خريطة id -> {dl, dl_name, dl_sha256, dl_size} من خطوة الرفع على التخزين
    dlmap = {}
    dpath = os.path.join(here, "catalog_dl.json")
    if os.path.exists(dpath):
        raw = json.load(open(dpath, encoding="utf-8"))
        dlmap = raw.get("files", raw) if isinstance(raw, dict) else {}
    # تصحيحات بيانات مسجّلة (tools/catalog_fix.json) — بتتطبق على السجل قبل أي حاجة تانية
    fixes = {}
    fpath = os.path.join(here, "catalog_fix.json")
    if os.path.exists(fpath):
        fixes = json.load(open(fpath, encoding="utf-8")).get("fixes", {})
    recs = []
    for r in items:
        out = {k: r.get(k) for k in KEEP if r.get(k) is not None}
        for k, v in (fixes.get(r.get("id")) or {}).items():
            if k != "why":
                out[k] = v
        extra = dlmap.get(r.get("id")) or {}
        for k in DL_KEYS:
            if extra.get(k) and not out.get(k):
                out[k] = extra[k]
        recs.append(out)
    blocked = []
    bpath = os.path.join(os.path.dirname(os.path.abspath(__file__)), "catalog_blocked.json")
    if os.path.exists(bpath):
        blocked = json.load(open(bpath, encoding="utf-8")).get("blocked", [])
    payload = {
        "schema": 1,
        "blocked": blocked,
        "generated": (d.get("generated") if isinstance(d, dict) else None) or "",
        "count": len(recs),
        "note": (d.get("note") if isinstance(d, dict) else "") or "",
        "records": recs,
    }
    body = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    with open(dst, "w", encoding="utf-8") as f:
        f.write("/* كتالوج ملفات الرسيفرات — مولَّد بـ tools/build_catalog.py — لينك المصدر دايمًا، وdl لو الملف متاح للتحميل من مكان التخزين بتاعنا */\n")
        f.write("self.AJS_CATALOG=" + body + ";\n")
    print("اتكتب %s — %d سجل" % (dst, len(recs)))


if __name__ == "__main__":
    main(*sys.argv[1:])
