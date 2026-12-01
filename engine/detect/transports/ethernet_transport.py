"""نقل الشبكة — بس لو الجهاز عنده بروتوكول موثق ومعروف. غير كده مفيش أي محاولة."""
from __future__ import annotations

from typing import List, Optional

from ..model import PortInfo
from .base import Transport, TransportError


class EthernetTransport(Transport):
    id = "ethernet"
    label = "شبكة (Ethernet)"
    kind = "ethernet"
    tested = False
    documented_protocol = False
    default_port = 80

    def available(self) -> bool:
        return True

    def list_devices(self) -> List[PortInfo]:
        # مبنعملش مسح للشبكة: مفيش بروتوكول موثق يعني مفيش كلام.
        return []

    def open(self, port_id: str) -> None:
        raise TransportError("اتصال الشبكة لسه مش مفعّل: مفيش بروتوكول موثق للجهاز.")

    def read_identity(self) -> Optional[bytes]:
        return None
