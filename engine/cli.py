"""واجهة سطر الأوامر للمحرك — كل الاختبارات headless على ملفات حقيقية."""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import sys
from typing import List

from .core import registry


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

    args = ap.parse_args(argv)
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
