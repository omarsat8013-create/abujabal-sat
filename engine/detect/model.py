"""نموذج بيانات الكشف — كل حقل مجهول بيفضل None (UNKNOWN) لحد ما يتأكد."""
from __future__ import annotations

from dataclasses import dataclass, field, asdict
from enum import Enum
from typing import Any, Dict, List, Optional


class Confidence(str, Enum):
    VERIFIED = "VERIFIED"      # اتطابق مع قاعدة الأجهزة + دليل من الجهاز نفسه
    PROBABLE = "PROBABLE"      # فيه دليل جزئي، مش كفاية للكتابة
    UNKNOWN = "UNKNOWN"        # مفيش دليل


UNKNOWN_TEXT = "غير معروف"


@dataclass
class DeviceIdentity:
    """هوية الجهاز. كل حقل None = UNKNOWN، وده مقصود مش نقص بيانات."""
    manufacturer: Optional[str] = None
    device_name: Optional[str] = None
    model: Optional[str] = None
    processor_family: Optional[str] = None
    processor: Optional[str] = None
    hardware_id: Optional[str] = None
    bootloader_version: Optional[str] = None
    firmware_version: Optional[str] = None
    memory_size: Optional[str] = None
    channel_db_version: Optional[str] = None
    connection_type: Optional[str] = None
    device_state: Optional[str] = None
    read_capable: Optional[bool] = None
    write_capable: Optional[bool] = None

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)

    def unknown_fields(self) -> List[str]:
        return [k for k, v in asdict(self).items() if v is None]

    def as_display_rows(self) -> List[Dict[str, str]]:
        """صفوف جاهزة للعرض: كل حقل مجهول بيظهر «غير معروف» مش فاضي."""
        out = []
        for key, value in asdict(self).items():
            if value is None:
                shown = UNKNOWN_TEXT
            elif isinstance(value, bool):
                shown = "متاح" if value else "غير متاح"
            else:
                shown = str(value)
            out.append({"field": key, "value": shown, "known": value is not None})
        return out


@dataclass
class PortInfo:
    """منفذ/جهاز مرشح للاتصال."""
    port_id: str
    label: str
    transport_id: str
    kind: str = ""              # serial / usb / ethernet / file
    hint: str = ""              # ملاحظة للمستخدم، مش دليل هوية
    tested: bool = False        # هل النقل ده اتجرب على جهاز حقيقي؟


@dataclass
class DetectionResult:
    identity: DeviceIdentity
    confidence: Confidence = Confidence.UNKNOWN
    transport_id: Optional[str] = None
    port_id: Optional[str] = None
    evidence: List[str] = field(default_factory=list)
    warnings: List[str] = field(default_factory=list)
    available_operations: List[str] = field(default_factory=list)

    @property
    def can_write(self) -> bool:
        """الكتابة مستحيلة إلا لو الهوية VERIFIED. الموافقة بتتطلب بعد كده كمان."""
        return self.confidence is Confidence.VERIFIED and bool(self.identity.write_capable)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "identity": self.identity.to_dict(),
            "confidence": self.confidence.value,
            "transport_id": self.transport_id,
            "port_id": self.port_id,
            "evidence": list(self.evidence),
            "warnings": list(self.warnings),
            "available_operations": list(self.available_operations),
            "can_write": self.can_write,
        }


def unknown_result(reason: str = "") -> DetectionResult:
    warnings = ["مفيش جهاز متأكد منه — كل الحقول غير معروفة."]
    if reason:
        warnings.append(reason)
    return DetectionResult(identity=DeviceIdentity(), confidence=Confidence.UNKNOWN,
                           warnings=warnings,
                           available_operations=["read_device_info", "read_channel_file"])
