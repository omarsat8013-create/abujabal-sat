"""واجهة سطر الأوامر للمحرك — كل الاختبارات headless على ملفات حقيقية."""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import sys
from typing import List

from .core import registry
from .db.database import Database, default_db_path
from .services.files import FileStore


def _load(path: str) -> bytes:
    with open(path, "rb") as fh:
        return fh.read()


def probe(path: str) -> dict:
    data = _load(path)
    cl, fam, score = registry.read(data, path)
    if cl is None:
        return {"file": os.path.basename(path), "size": len(data), "family": None,
                "error": "عائلة غير معروفة", "sha256": hashlib.sha256(data).hexdigest()}
    out = cl.summary()
    out["sha256"] = hashlib.sha256(data).hexdigest()
    out["file"] = os.path.basename(path)
    out["first_channels"] = [c.name for c in cl.channels[:5]]
    return out


def cmd_probe(args) -> int:
    rows = [probe(p) for p in args.files]
    for r in rows:
        print(json.dumps(r, ensure_ascii=False))
    return 0 if all(r.get("family") for r in rows) else 1


def cmd_dump(args) -> int:
    data = _load(args.file)
    cl, fam, score = registry.read(data, args.file)
    if cl is None:
        print("عائلة غير معروفة", file=sys.stderr)
        return 2
    payload = cl.to_json()
    if args.out:
        with open(args.out, "w", encoding="utf-8") as fh:
            fh.write(payload)
        print(f"اتكتب: {args.out}")
    else:
        print(payload)
    return 0


def cmd_selftest(args) -> int:
    files = sorted(os.path.join(args.dir, f) for f in os.listdir(args.dir) if f.lower().endswith(".bin"))
    ok = bad = 0
    for p in files:
        r = probe(p)
        if r.get("family") and r.get("layout", {}).get("matched"):
            ok += 1
            print(f"OK   {r['file']:<20} {r['variant']:<16} sats={r['satellites']:<2} "
                  f"tps={r['transponders_read']}/{r['transponders']:<4} tv={r['tv']:<4} "
                  f"radio={r['radio']:<4} names={r['named_channels']}")
        else:
            bad += 1
            print(f"FAIL {r['file']:<20} {r.get('error') or r.get('variant','')}")
    print(f"\n{ok} مقروء · {bad} مش مقروء · {len(files)} ملف")
    return 0 if bad == 0 else 1


def _store(root: str):
    db = Database(default_db_path(root))
    return db, FileStore(root, db)


def cmd_import(args) -> int:
    root = args.data or os.path.join(os.path.expanduser("~"), ".shater")
    db, store = _store(root)
    for path in args.files:
        r = probe(path) if args.probe else {}
        res = store.import_file(path, r.get("family"), r.get("variant"))
        rec = None
        if args.probe:
            data = _load(path)
            cl, _fam, _score = registry.read(data, path)
            if cl is not None and cl.layout.get("matched"):
                rec = store.store_records(res["file_version_id"], cl, data)
        print(json.dumps({"file": os.path.basename(path), "store": res, "records": rec,
                          "engine": {k: r.get(k) for k in ("family", "variant", "satellites",
                                                           "transponders_read", "tv", "radio")}},
                         ensure_ascii=False))
    return 0


def cmd_history(args) -> int:
    root = args.data or os.path.join(os.path.expanduser("~"), ".shater")
    db, store = _store(root)
    for row in store.history(args.limit):
        print("%(id)-3d %(original_name)-24s %(size)-8d %(format_code)-14s %(imported_at)s  %(notes)s" % row)
    return 0


def cmd_hex(args) -> int:
    from .services import hexview
    data = _load(args.file)
    cl, fam, score = registry.read(data, args.file)
    if cl is None:
        print("عائلة غير معروفة", file=sys.stderr)
        return 2
    if args.offset is not None:
        print(hexview.hexdump(data, args.offset, args.length))
        return 0
    if args.table == "file":
        print(json.dumps(hexview.annotate(data, cl), ensure_ascii=False, indent=2))
        return 0
    fn = {"channels": hexview.channel_fields,
          "transponders": hexview.transponder_fields,
          "satellites": hexview.satellite_fields}[args.table]
    fields = fn(data, cl, args.index)
    if fields is None:
        print("الجدول مش متاح في الملف ده أو الفهرس خارج النطاق", file=sys.stderr)
        return 2
    print(json.dumps({"table": args.table, "index": args.index, "fields": fields},
                     ensure_ascii=False, indent=2))
    return 0


def cmd_dbcheck(args) -> int:
    root = args.data or os.path.join(os.path.expanduser("~"), ".shater")
    db = Database(default_db_path(root))
    tables = [r["name"] for r in db.rows("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")]
    print("قاعدة البيانات:", db.path)
    print("عدد الجداول:", len(tables))
    for t in tables:
        print("  %-24s %d" % (t, db.scalar("SELECT COUNT(*) FROM %s" % t)))
    return 0


def main(argv: List[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="engine", description="SHATER RECEIVER TOOL engine V1")
    sub = ap.add_subparsers(dest="cmd", required=True)

    p1 = sub.add_parser("probe", help="ملخص سريع لملف أو أكتر")
    p1.add_argument("files", nargs="+")
    p1.set_defaults(func=cmd_probe)

    p2 = sub.add_parser("dump", help="تصدير النموذج الموحد كـJSON")
    p2.add_argument("file")
    p2.add_argument("--out")
    p2.set_defaults(func=cmd_dump)

    p3 = sub.add_parser("selftest", help="اختبار على كل ملفات مجلد")
    p3.add_argument("dir")
    p3.set_defaults(func=cmd_selftest)

    p4 = sub.add_parser("import", help="استيراد ملف لمخزن البرنامج مع نسخة احتياطية")
    p4.add_argument("files", nargs="+")
    p4.add_argument("--data")
    p4.add_argument("--no-probe", dest="probe", action="store_false")
    p4.set_defaults(func=cmd_import)

    p5 = sub.add_parser("history", help="سجل الملفات المستوردة")
    p5.add_argument("--data")
    p5.add_argument("--limit", type=int, default=50)
    p5.set_defaults(func=cmd_history)

    p6 = sub.add_parser("dbcheck", help="فحص جداول قاعدة البيانات")
    p6.add_argument("--data")
    p6.set_defaults(func=cmd_dbcheck)

    p7 = sub.add_parser("hex", help="محلل HEX: حقول معنونة لسجل أو مقطع من الملف")
    p7.add_argument("file")
    p7.add_argument("--table", choices=("file", "channels", "transponders", "satellites"),
                    default="file")
    p7.add_argument("--index", type=int, default=0)
    p7.add_argument("--offset", type=int, default=None)
    p7.add_argument("--length", type=int, default=64)
    p7.set_defaults(func=cmd_hex)

    args = ap.parse_args(argv)
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
