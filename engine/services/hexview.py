"""محلل HEX: تقسيم سجلات الملف لحقول معنونة فوق التخطيط المقروء.

قاعدة صارمة: أي بايتات مش مثبت معناها بالتحليل بتتعلم «مجهول» — ممنوع
تخمين أسماء حقول. الحقول المعروفة بس اللي بتتفك (النوع، الاسم، التردد،
الترميز، الاستقطاب، العدادات في الترويسة).
"""
from __future__ import annotations

import struct
from typing import Any, Dict, List, Optional

from ..core import codec

UNKNOWN = "مجهول"


def _u16(b: bytes, o: int) -> int:
    return struct.unpack_from("<H", b, o)[0]


def _u32(b: bytes, o: int) -> int:
    return struct.unpack_from("<I", b, o)[0]


def _fill_unknown(fields: List[Dict[str, Any]], start: int, end: int) -> List[Dict[str, Any]]:
    """يكمّل الفراغات بين الحقول المعروفة بشرائح «مجهول»، ويرتب بالإزاحة."""
    out: List[Dict[str, Any]] = []
    cur = start
    for f in sorted(fields, key=lambda x: x["offset"]):
        if f["offset"] > cur:
            out.append({"offset": cur, "length": f["offset"] - cur, "label": UNKNOWN, "value": None})
        out.append(f)
        cur = max(cur, f["offset"] + f["length"])
    if cur < end:
        out.append({"offset": cur, "length": end - cur, "label": UNKNOWN, "value": None})
    return out


def header_fields(data: bytes, cl) -> List[Dict[str, Any]]:
    """حقول الترويسة: db15 (24 بايت) أو SIPSATA (32 بايت)."""
    lay = cl.layout
    h = lay.get("header") or {}
    if lay.get("wrapper") == "sipsata-32":
        fields = [
            {"offset": 0, "length": 4, "label": "التوقيع", "value": "0\\0IS"},
            {"offset": 4, "length": 4, "label": "طول الجسم", "value": _u32(data, 4)},
            {"offset": 14, "length": 8, "label": "علامة SIPSATA", "value": "SIPSATA"},
            {"offset": 0x17, "length": 1, "label": "عدد الأقمار", "value": data[0x17]},
            {"offset": 0x18, "length": 2, "label": "عدد الترددات", "value": _u16(data, 0x18)},
            {"offset": 0x1A, "length": 2, "label": "قنوات التلفزيون", "value": _u16(data, 0x1A)},
            {"offset": 0x1C, "length": 2, "label": "قنوات الراديو", "value": _u16(data, 0x1C)},
        ]
        return _fill_unknown(fields, 0, 32)
    fields = [
        {"offset": 0, "length": 4, "label": "التوقيع", "value": "db15"},
        {"offset": 8, "length": 4, "label": "عدد الترددات", "value": h.get("tps", _u32(data, 8))},
        {"offset": 12, "length": 4, "label": "قنوات التلفزيون", "value": h.get("tv", _u32(data, 12))},
        {"offset": 16, "length": 4, "label": "قنوات الراديو", "value": h.get("radio", _u32(data, 16))},
        {"offset": 20, "length": 4, "label": "عدد الأقمار", "value": h.get("sats", _u32(data, 20))},
    ]
    return _fill_unknown(fields, 0, 24)


def channel_fields(data: bytes, cl, index: int) -> Optional[List[Dict[str, Any]]]:
    lay = cl.layout
    if not lay.get("matched"):
        return None
    start, cs, n = lay["channel_table_start"], lay["channel_record"], len(cl.channels)
    if not (0 <= index < n):
        return None
    base = start + index * cs
    enc = lay.get("encoding", "iso-8859-6")
    ko = lay.get("kind_offset", 1)
    c = cl.channels[index]
    nlen = c.name_length or 41
    kind_label = {1: "النوع: تلفزيون", 2: "النوع: راديو"}.get(data[base + ko], "النوع") if ko >= 0 else "علامة Combo"
    name_off = (c.name_offset - base) if c.name_offset is not None else ko + 2
    fields = [
        {"offset": base + ko, "length": 1, "label": kind_label, "value": data[base + ko]},
        {"offset": base + name_off, "length": min(nlen, cs - name_off),
         "label": "الاسم", "value": codec.decode(data[base + name_off: base + name_off + nlen], enc)},
    ]
    return _fill_unknown(fields, base, base + cs)


def transponder_fields(data: bytes, cl, index: int) -> Optional[List[Dict[str, Any]]]:
    lay = cl.layout
    if not lay.get("matched") or "tp_table_start" not in lay:
        return None
    ts = lay.get("tp_record") or 32
    tp_start = lay["tp_table_start"]
    tps = cl.layout.get("header", {}).get("tps", len(cl.transponders))
    if not (0 <= index < tps):
        return None
    base = tp_start + index * ts
    fo, so = lay["tp_freq_offset"], lay["tp_sr_offset"]
    t = cl.transponders[index] if index < len(cl.transponders) else None
    fields = [
        {"offset": base + fo, "length": 2, "label": "التردد (MHz)",
         "value": t.frequency if t else _u16(data, base + fo)},
        {"offset": base + so, "length": 2, "label": "معدل الترميز",
         "value": t.symbol_rate if t else _u16(data, base + so)},
    ]
    if t and t.polarity and so == fo + 2 and base + fo + 6 < len(data):
        fields.append({"offset": base + fo + 6, "length": 1, "label": "الاستقطاب", "value": t.polarity})
    return _fill_unknown(fields, base, base + ts)


def satellite_fields(data: bytes, cl, index: int) -> Optional[List[Dict[str, Any]]]:
    lay = cl.layout
    if not lay.get("matched"):
        return None
    ss = lay.get("sat_record", 32)
    header = 32 if lay.get("wrapper") == "sipsata-32" else 24
    if not (0 <= index < len(cl.satellites)):
        return None
    base = header + index * ss
    s = cl.satellites[index]
    fields = []
    if s.name_offset is not None:
        enc = lay.get("encoding", "iso-8859-6")
        name_len = max(4, ss - (s.name_offset - base) - 8)
        fields.append({"offset": s.name_offset, "length": min(name_len, ss - (s.name_offset - base)),
                       "label": "اسم القمر", "value": s.name})
    if s.position_deg is not None:
        fields.append({"offset": base, "length": 2, "label": "الموقع المداري (تقريبي)", "value": s.position_deg})
    return _fill_unknown(fields, base, base + ss)


def annotate(data: bytes, cl) -> Dict[str, Any]:
    """خريطة الملف كاملة: الترويسة + حدود الجداول، للعرض في واجهة HEX."""
    lay = cl.layout
    tables: List[Dict[str, Any]] = []
    if lay.get("matched"):
        header = 32 if lay.get("wrapper") == "sipsata-32" else 24
        h = lay.get("header", {})
        ss, ts = lay.get("sat_record", 32), lay.get("tp_record", 32)
        if h.get("sats"):
            tables.append({"table": "satellites", "start": header,
                           "record_size": ss, "count": h["sats"]})
        if "tp_table_start" in lay and h.get("tps"):
            tables.append({"table": "transponders", "start": lay["tp_table_start"],
                           "record_size": ts, "count": h["tps"]})
        tables.append({"table": "channels", "start": lay["channel_table_start"],
                       "record_size": lay["channel_record"], "count": len(cl.channels)})
    return {
        "size": len(data),
        "family": cl.source.family,
        "variant": cl.source.variant,
        "matched": bool(lay.get("matched")),
        "header": header_fields(data, cl),
        "tables": tables,
        "note": "الشرائح المعنونة «مجهول» بايتات مش مثبت معناها — مش بتتفك ولا بتتعدل.",
    }


def hexdump(data: bytes, offset: int, length: int, width: int = 16) -> str:
    """عرض HEX كلاسيكي (إزاحة + هيكس + ASCII) لأي مقطع."""
    lines = []
    end = min(len(data), offset + length)
    for row in range(offset - offset % width, end, width):
        chunk = data[row: row + width]
        hex_part = " ".join(f"{b:02x}" for b in chunk)
        ascii_part = "".join(chr(b) if 32 <= b < 127 else "." for b in chunk)
        lines.append(f"{row:08x}  {hex_part:<{width * 3}} {ascii_part}")
    return "\n".join(lines)
