"""اختبارات كشف الرسيفر: المجهول بيفضل مجهول، ومفيش كتابة من غير تحقق."""
from __future__ import annotations

import os
import shutil
import tempfile
import unittest

from engine.detect import Confidence, DetectionEngine, DeviceIdentity, PortInfo
from engine.detect.transports.base import Transport

SAMPLE = os.path.join(os.path.dirname(__file__), "..", "..", "dl", "chan", "raw", "PUB_V1.bin")


class FakeTransport(Transport):
    id = "fake"
    label = "نقل وهمي"
    kind = "fake"
    tested = False

    def __init__(self, documented=False, identity=b"", data=b""):
        super().__init__()
        self.documented_protocol = documented
        self._identity = identity
        self._data = data
        self.read_calls = 0

    def list_devices(self):
        return [PortInfo(port_id="fake0", label="جهاز وهمي", transport_id=self.id, kind="fake")]

    def open(self, port_id):
        self._open = True

    def read_identity(self):
        self.read_calls += 1
        return self._identity

    def read_channel_file(self):
        return self._data


class FakeDeviceDB:
    def __init__(self, row=None):
        self.row = row

    def match_hardware_id(self, hw):
        return self.row


class DetectTest(unittest.TestCase):
    def test_identity_defaults_are_unknown(self):
        ident = DeviceIdentity()
        self.assertTrue(all(v is None for v in ident.to_dict().values()))
        rows = ident.as_display_rows()
        self.assertTrue(all(r["value"] == "غير معروف" for r in rows))
        self.assertTrue(all(not r["known"] for r in rows))

    def test_no_device_gives_unknown_and_no_write(self):
        res = DetectionEngine(transports=[]).detect()
        self.assertIs(res.confidence, Confidence.UNKNOWN)
        self.assertFalse(res.can_write)
        self.assertIsNone(res.identity.model)
        self.assertIsNone(res.identity.processor)

    def test_undocumented_transport_reads_nothing(self):
        t = FakeTransport(documented=False, identity=b"ID1234")
        res = DetectionEngine(transports=[t]).detect()
        self.assertEqual(t.read_calls, 0, "اتقرأت هوية من طبقة بروتوكولها مش موثق!")
        self.assertIs(res.confidence, Confidence.UNKNOWN)
        self.assertFalse(res.can_write)
        self.assertTrue(any("بروتوكول" in w for w in res.warnings))

    def test_file_transport_reads_channel_file_but_stays_unverified(self):
        if not os.path.isfile(SAMPLE):
            self.skipTest("ملف العينة مش موجود")
        tmp = tempfile.mkdtemp(prefix="shater-det-")
        try:
            shutil.copy2(SAMPLE, os.path.join(tmp, "PUB_V1.bin"))
            from engine.detect.transports import FileTransport
            res = DetectionEngine(transports=[FileTransport([tmp])]).detect()
            self.assertIs(res.confidence, Confidence.UNKNOWN, "من غير قاعدة أجهزة مفيش تأكيد")
            self.assertFalse(res.can_write)
            self.assertEqual(res.identity.channel_db_version, "Legacy-88")
            self.assertTrue(any("ملف قنوات" in e for e in res.evidence))
            self.assertIsNone(res.identity.model)
        finally:
            shutil.rmtree(tmp, ignore_errors=True)

    def test_verified_requires_db_match_and_hardware_id(self):
        t = FakeTransport(documented=True, identity=b"HW-42")
        db = FakeDeviceDB({"manufacturer": "شركة", "model": "موديل", "processor_family": "sunplus",
                           "processor": "sunplus.db15", "firmware_version": "1.2"})
        res = DetectionEngine(transports=[t], device_db=db).detect()
        self.assertIs(res.confidence, Confidence.VERIFIED)
        self.assertEqual(res.identity.model, "موديل")
        # حتى مع VERIFIED، الكتابة محتاجة write_capable متأكد من الجهاز نفسه
        self.assertFalse(res.can_write)

    def test_no_db_means_no_verified(self):
        t = FakeTransport(documented=True, identity=b"HW-42")
        res = DetectionEngine(transports=[t]).detect()
        self.assertIsNot(res.confidence, Confidence.VERIFIED)
        self.assertFalse(res.can_write)

    def test_all_real_transports_flagged_untested(self):
        from engine.detect.transports import SerialTransport, UsbTransport, EthernetTransport
        for cls in (SerialTransport, UsbTransport, EthernetTransport):
            self.assertFalse(cls.tested, "%s مدعية إنها متجربة!" % cls.id)
            self.assertFalse(cls.documented_protocol, "%s مدعية بروتوكول موثق!" % cls.id)


if __name__ == "__main__":
    unittest.main()
