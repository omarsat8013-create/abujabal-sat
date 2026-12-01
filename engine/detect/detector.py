"""محرك الكشف: بيجمع الطبقات، بيلاقي الأجهزة، وبيقرر مستوى الثقة.

الترتيب المتعمد:
1. enumerate  — كل الطبقات بتقول عندها إيه.
2. pick       — بنختار طبقة/منفذ (الأولوية للطبقة اللي بروتوكولها موثق).
3. read       — قراءة الهوية من بروتوكول موثق بس.
4. match      — مطابقة مع قاعدة الأجهزة (لو موجودة).
5. confidence — VERIFIED / PROBABLE / UNKNOWN، والمجهول بيفضل مجهول.
"""
from __future__ import annotations

from typing import Dict, Iterable, List, Optional

from .model import Confidence, DetectionResult, DeviceIdentity, PortInfo, unknown_result
from .transports import ALL_TRANSPORTS, Transport


class DetectionEngine:
    def __init__(self, transports: Optional[Iterable[Transport]] = None,
                 device_db=None) -> None:
        self.transports: List[Transport] = list(transports) if transports is not None \
            else [cls() for cls in ALL_TRANSPORTS]
        self.device_db = device_db

    # ---------- 1) التعداد ----------
    def enumerate_ports(self) -> List[PortInfo]:
        ports: List[PortInfo] = []
        for t in self.transports:
            try:
                if not t.available():
                    continue
                ports.extend(t.list_devices())
            except Exception:
                continue
        ports.sort(key=lambda p: (not p.tested, p.transport_id))
        return ports

    def transport_by_id(self, transport_id: str) -> Optional[Transport]:
        for t in self.transports:
            if t.id == transport_id:
                return t
        return None

    # ---------- 2..5) الكشف ----------
    def detect(self, port: Optional[PortInfo] = None) -> DetectionResult:
        ports = [port] if port else self.enumerate_ports()
        if not ports:
            return unknown_result("مفيش منفذ أو جهاز ظاهر. وصّل الرسيفر أو اختار ملف من الجهاز.")

        chosen = ports[0]
        transport = self.transport_by_id(chosen.transport_id)
        if transport is None:
            return unknown_result("طبقة النقل غير معروفة: %s" % chosen.transport_id)

        result = DetectionResult(identity=DeviceIdentity(connection_type=transport.label),
                                 transport_id=transport.id, port_id=chosen.port_id,
                                 available_operations=["read_device_info"])
        if not transport.documented_protocol:
            result.warnings.append(
                "طبقة %s لسه من غير بروتوكول موثق، فمفيش أي قراءة اتعملت." % transport.label)
            result.warnings.append("الطبقة دي متجربتش على جهاز حقيقي (tested=False).")
            return result

        try:
            transport.open(chosen.port_id)
        except Exception as exc:
            result.warnings.append("مقدرناش نفتح المنفذ: %s" % exc)
            return result

        evidence: List[str] = []
        raw_identity = None
        try:
            raw_identity = transport.read_identity()
        except Exception as exc:
            result.warnings.append("قراءة الهوية فشلت: %s" % exc)

        if raw_identity:
            evidence.append("الجهاز رجّع بيانات هوية (%d بايت)." % len(raw_identity))
            result.identity.hardware_id = raw_identity[:32].hex()
        else:
            result.warnings.append("الجهاز مرجّعش أي بيانات هوية — الهوية UNKNOWN.")

        # قراءة ملف القنوات (لو الطبقة بتدعمها) بتدي دليل على الصيغة مش على الموديل
        try:
            data = transport.read_channel_file()
        except Exception:
            data = None
        if data:
            from ..core import registry  # استيراد متأخر: تجنب دورة استيراد
            cl, fam, score = registry.read(data, chosen.port_id)
            if cl is not None:
                evidence.append("ملف قنوات مقروء: عائلة %s بنمط %s." %
                                (cl.source.family, cl.source.variant))
                result.identity.channel_db_version = cl.source.variant
                result.available_operations.extend(["read_channel_file", "backup"])

        result.confidence, matched = self._match(result.identity, evidence)
        result.evidence = evidence
        if matched:
            result.available_operations.extend(["compatibility_check", "find_compatible_files"])
        if not transport.tested:
            result.warnings.append("الطبقة دي متجربتش على جهاز حقيقي — النتيجة للعرض بس.")
        transport.close()
        return result

    def _match(self, identity: DeviceIdentity, evidence: List[str]):
        """مطابقة مع قاعدة الأجهزة. مفيش قاعدة أو مفيش hardware ID = مفيش VERIFIED."""
        if self.device_db is None or not identity.hardware_id:
            return Confidence.UNKNOWN, False
        try:
            row = self.device_db.match_hardware_id(identity.hardware_id)
        except Exception:
            row = None
        if not row:
            return Confidence.PROBABLE if evidence else Confidence.UNKNOWN, False
        identity.manufacturer = row.get("manufacturer")
        identity.model = row.get("model")
        identity.processor_family = row.get("processor_family")
        identity.processor = row.get("processor")
        identity.firmware_version = row.get("firmware_version")
        evidence.append("تطابق hardware ID مع قاعدة الأجهزة.")
        return Confidence.VERIFIED, True


def detect(transports=None, device_db=None) -> DetectionResult:
    return DetectionEngine(transports=transports, device_db=device_db).detect()
