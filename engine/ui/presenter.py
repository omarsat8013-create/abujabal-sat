"""منطق العرض: بيحوّل نتيجة المحرك لهيكل جاهز للواجهة (قابل للاختبار بدون Qt)."""
from __future__ import annotations

from typing import Dict, List, Optional

DEVICE_BADGE = "متجربتش على جهاز"

MODULES = [
    ("open", "فتح ملف", "ready"),
    ("structure", "تحليل الملف", "ready"),
    ("channels", "قائمة القنوات", "ready"),
    ("analyzer", "محلل HEX", "soon"),
    ("converter", "التحويل بين الصيغ", "soon"),
    ("repair", "إصلاح الملفات", "soon"),
    ("remote", "أكواد الريموت", "soon"),
    ("assistant", "المساعد الذكي", "soon"),
    ("updates", "التحديثات", "soon"),
]


def module_rows() -> List[Dict]:
    return [{"id": m, "title": t, "state": s,
             "enabled": s == "ready",
             "hint": "" if s == "ready" else "لسه مش متاح في V1"}
            for m, t, s in MODULES]


def structure_rows(summary: Dict) -> List[Dict]:
    lay = summary.get("layout", {})
    head = lay.get("header", {})
    return [
        {"label": "العائلة", "value": summary.get("family", "—")},
        {"label": "النمط", "value": summary.get("variant", "—")},
        {"label": "حجم الملف", "value": "%d بايت" % summary.get("size", 0)},
        {"label": "الأقمار", "value": str(summary.get("satellites", 0))},
        {"label": "الترددات", "value": "%d / %d مقروءة" % (
            summary.get("transponders_read", 0), summary.get("transponders", 0))},
        {"label": "قنوات التلفزيون", "value": str(summary.get("tv", 0))},
        {"label": "قنوات الراديو", "value": str(summary.get("radio", 0))},
        {"label": "أسماء مقروءة", "value": str(summary.get("named_channels", 0))},
        {"label": "سجل القناة", "value": "%s بايت" % lay.get("channel_record", "—")},
        {"label": "سجل التردد", "value": "%s بايت" % lay.get("tp_record", "—")},
    ]


def read_result_view(channel_list, file_name: str) -> Dict:
    """بيرجّع dict جاهز للعرض: ملخص + صفوف + تحذيرات + شارة الجهاز."""
    summary = channel_list.summary()
    sats = [{"index": s.index, "name": s.name or "بدون اسم",
             "position": getattr(s, "position", None)} for s in channel_list.satellites]
    tps = [{"index": t.index, "satellite": getattr(t, "satellite_index", None),
            "frequency": getattr(t, "frequency", None),
            "symbol_rate": getattr(t, "symbol_rate", None),
            "polarity": getattr(t, "polarity", None)} for t in channel_list.transponders]
    chans = [{"index": c.index, "name": c.name or "بدون اسم", "kind": c.kind,
              "transponder": getattr(c, "transponder_index", None)}
             for c in channel_list.channels]
    return {
        "file": file_name,
        "badge": DEVICE_BADGE,
        "summary": summary,
        "structure": structure_rows(summary),
        "satellites": sats,
        "transponders": tps,
        "channels": chans,
        "warnings": summary.get("warnings", []),
    }


def error_view(file_name: str, message: str) -> Dict:
    return {"file": file_name, "badge": DEVICE_BADGE, "summary": {}, "structure": [],
            "satellites": [], "transponders": [], "channels": [],
            "warnings": [message]}
