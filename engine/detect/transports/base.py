"""عقد طبقة النقل: أي وسيلة اتصال بتعمل نفس الواجهة، والمحرك مش بيعرف تفاصيلها."""
from __future__ import annotations

from typing import List, Optional

from ..model import PortInfo


class TransportError(RuntimeError):
    pass


class Transport:
    id = "base"
    label = "نقل أساسي"
    kind = ""
    #: هل الطبقة دي اتجربت على جهاز حقيقي؟ بتفضل False لحد ما يبقى فيه اختبار موثق.
    tested = False
    #: هل الطبقة دي بتتكلم بروتوكول موثق؟ لو False مبنبعتش أي أمر.
    documented_protocol = False

    def __init__(self) -> None:
        self._open = False

    def available(self) -> bool:
        """هل المتطلبات موجودة على الجهاز (مكتبة/درايفر)؟"""
        return True

    def list_devices(self) -> List[PortInfo]:
        return []

    def open(self, port_id: str) -> None:
        raise TransportError("النقل %s لسه مش منفذ" % self.id)

    def close(self) -> None:
        self._open = False

    def read_identity(self) -> Optional[bytes]:
        """قراءة هوية الجهاز — None معناها مفيش دليل، مش خطأ."""
        return None

    def read_channel_file(self) -> Optional[bytes]:
        return None

    def write(self, data: bytes) -> None:
        raise TransportError("الكتابة مش مسموحة في طبقة النقل دي")
