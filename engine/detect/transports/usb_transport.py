"""نقل USB مباشر (pyusb) — هيكل بس، مفيش ادعاء دعم جهاز معين."""
from __future__ import annotations

from typing import List, Optional

from ..model import PortInfo
from .base import Transport, TransportError

try:  # اختياري: pyusb
    import usb.core  # type: ignore
    HAVE_PYUSB = True
except Exception:  # pragma: no cover
    usb = None
    HAVE_PYUSB = False


class UsbTransport(Transport):
    id = "usb"
    label = "USB مباشر"
    kind = "usb"
    tested = False
    documented_protocol = False

    def available(self) -> bool:
        return HAVE_PYUSB

    def list_devices(self) -> List[PortInfo]:
        if not HAVE_PYUSB:
            return []
        out = []
        try:
            for dev in usb.core.find(find_all=True):
                vid = "%04x" % dev.idVendor
                pid = "%04x" % dev.idProduct
                out.append(PortInfo(port_id="%s:%s" % (vid, pid),
                                    label="USB %s:%s" % (vid, pid), transport_id=self.id,
                                    kind="usb", hint="هوية مش مقروءة — محتاج بروتوكول موثق",
                                    tested=False))
        except Exception:
            return []
        return out

    def open(self, port_id: str) -> None:
        raise TransportError("USB المباشر لسه مش مفعّل: محتاج بروتوكول موثق + اختبار على جهاز.")

    def read_identity(self) -> Optional[bytes]:
        return None
