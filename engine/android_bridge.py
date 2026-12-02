"""جسر أندرويد: دوال بسيطة بترجع JSON، عشان Chaquopy يقدر يناديها من Java/Kotlin.

مفيش Qt ولا واجهة هنا — المحرك بس. أي واجهة على أندرويد (WebView أو native)
بتتكلم مع الدوال دي، وده اللي بيخلي نفس المحرك يشتغل في التلات منصات.
"""
from __future__ import annotations

import json
from typing import Optional

import engine  # noqa: F401  (تسجيل العائلات)
from engine.core import registry


def probe_json(data: bytes, path: str = "") -> str:
    """ملخص الملف كـJSON — نفس اللي بيظهر في شاشة «تحليل الملف»."""
    cl, fam, score = registry.read(data, path)
    if cl is None:
        return json.dumps({"ok": False, "error": "عائلة غير معروفة",
                           "size": len(data)}, ensure_ascii=False)
    out = cl.summary()
    out["ok"] = bool(cl.layout.get("matched", False))
    return json.dumps(out, ensure_ascii=False)


def channels_json(data: bytes, limit: int = 0) -> str:
    """قائمة القنوات (اسم + نوع + إزاحة الاسم للتعديل). limit=0 يعني الكل."""
    cl, fam, score = registry.read(data)
    if cl is None:
        return json.dumps({"ok": False, "channels": []}, ensure_ascii=False)
    chans = [{"i": c.index, "name": c.name, "kind": c.kind, "off": c.name_offset}
             for c in (cl.channels if not limit else cl.channels[:limit])]
    return json.dumps({"ok": True, "count": len(cl.channels), "channels": chans},
                      ensure_ascii=False)


def transponders_json(data: bytes, limit: int = 0) -> str:
    cl, fam, score = registry.read(data)
    if cl is None:
        return json.dumps({"ok": False, "transponders": []}, ensure_ascii=False)
    rows = [{"i": t.index, "freq": t.frequency, "sr": t.symbol_rate, "pol": t.polarity}
            for t in (cl.transponders if not limit else cl.transponders[:limit])]
    return json.dumps({"ok": True, "count": len(cl.transponders), "transponders": rows},
                      ensure_ascii=False)


def rename_channel(data: bytes, index: int, new_name: str) -> bytes:
    """تعديل اسم قناة بنفس عدد البايتات. بيرجع نسخة جديدة — الأصل مش بيتلمس."""
    cl, fam, score = registry.read(data)
    if cl is None:
        raise ValueError("عائلة غير معروفة")
    if index < 0 or index >= len(cl.channels):
        raise ValueError("رقم القناة غلط")
    ch = cl.channels[index]
    fam_obj = registry.detect(data)[0]
    return fam_obj.write_names(data, {ch.name_offset: new_name}, cl.layout)
