"""نقل السيريال (USB-to-Serial / RS232 عبر محول) — هيكل بس.

مفيش أمر واحد بيتبعت من غير بروتوكول موثق للجهاز. الطبقة دي معلّمة tested=False
لحد ما تتجرب على رسيفر حقيقي في الورشة.
"""
from __future__ import annotations

from typing import List, Optional

from ..model import PortInfo
from .base import Transport, TransportError

try:  # اختياري: pyserial
    import serial  # type: ignore
    from serial.tools import list_ports  # type: ignore
    HAVE_PYSERIAL = True
except Exception:  # pragma: no cover
    serial = None
    list_ports = None
    HAVE_PYSERIAL = False

KNOWN_BAUDRATES = (9600, 19200, 38400, 57600, 115200)


class SerialTransport(Transport):
    id = "serial"
    label = "سيريال (USB / RS232 عبر محول)"
    kind = "serial"
    tested = False
    documented_protocol = False   # لسه مفيش بروتوكول موثق معتمد

    def available(self) -> bool:
        return HAVE_PYSERIAL

    def list_devices(self) -> List[PortInfo]:
        if not HAVE_PYSERIAL:
            return []
        out = []
        for p in list_ports.comports():
            out.append(PortInfo(port_id=p.device, label=p.description or p.device,
                                transport_id=self.id, kind="serial",
                                hint="Baudrate مجهول — محتاج بروتوكول موثق", tested=False))
        return out

    def open(self, port_id: str) -> None:
        raise TransportError("اتصال السيريال لسه مش مفعّل: محتاج بروتوكول موثق + اختبار على جهاز.")

    def read_identity(self) -> Optional[bytes]:
        return None
