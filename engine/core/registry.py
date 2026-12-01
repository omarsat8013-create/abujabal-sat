"""سجل العائلات (Plugins).

قاعدة التصميم: كل عائلة معالج موديول مستقل بيقدم
  - detect(data) -> score 0..1
  - read(data, path) -> ChannelList
  - write(channel_list, original) -> bytes   (اختياري، V1: تعديل أسماء بنفس الطول)
إضافة عائلة جديدة = ملف جديد + سطر تسجيل، من غير أي تغيير في القديم.
"""
from __future__ import annotations

from typing import Callable, Dict, List, Optional


class FamilyPlugin:
    id: str = "unknown"
    label: str = ""
    processor: str = ""
    extensions = (".bin",)

    def detect(self, data: bytes) -> float:
        return 0.0

    def read(self, data: bytes, path: str = ""):
        raise NotImplementedError

    def write_names(self, data: bytes, edits: Dict[int, str]):
        raise NotImplementedError("الكتابة مش مدعومة في العائلة دي بعد")


class Registry:
    def __init__(self) -> None:
        self._families: List[FamilyPlugin] = []

    def register(self, plugin: FamilyPlugin) -> FamilyPlugin:
        self._families.append(plugin)
        return plugin

    def families(self) -> List[FamilyPlugin]:
        return list(self._families)

    def detect(self, data: bytes):
        best, best_score = None, 0.0
        for fam in self._families:
            try:
                score = fam.detect(data)
            except Exception:
                score = 0.0
            if score > best_score:
                best, best_score = fam, score
        return best, best_score

    def read(self, data: bytes, path: str = ""):
        fam, score = self.detect(data)
        if not fam:
            return None, None, 0.0
        cl = fam.read(data, path)
        if cl is not None:
            cl.source.confidence = score
            cl.source.family = fam.id
        return cl, fam, score


registry = Registry()
