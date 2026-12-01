"""اختبارات التخطيطات الجديدة: GoldenMenu (SIPSATA) و RedLine (UTF-8) و PUB_V2 (tp16).

كل التوقعات هنا مأخوذة من تحليل بايت-ببايت للملفات الحقيقية، ومثبتة بإن
الترددات المقروءة هي ترددات نايل سات المعروفة (10727/27500 ...).
"""
from __future__ import annotations

import os
import unittest

import engine  # noqa: F401  (تسجيل العائلات)
from engine.core import registry

RAW = os.path.join(os.path.dirname(__file__), "..", "..", "dl", "chan", "raw")


def _read(name):
    path = os.path.join(RAW, name)
    with open(path, "rb") as fh:
        data = fh.read()
    cl, fam, score = registry.read(data, path)
    return cl, fam, score


class NewLayoutsTest(unittest.TestCase):
    def test_goldenmenu_sipsata(self):
        cl, fam, score = _read("GoldenMenu_V1.bin")
        self.assertIsNotNone(cl, "GoldenMenu لسه مش مقروء")
        self.assertEqual(fam.id, "sunplus.sipsata")
        self.assertTrue(cl.layout.get("matched"))
        self.assertEqual(cl.layout.get("wrapper"), "sipsata-32")
        # الإزاحات بترجع لإحداثيات الملف الأصلي (الجسم +32 مش +24)
        self.assertEqual(cl.layout["channel_table_start"], 1484)
        self.assertEqual(len(cl.tv_channels()), 725)
        self.assertEqual(len(cl.radio_channels()), 274)
        tps = [t for t in cl.transponders if t.frequency]
        self.assertEqual(len(tps), 84)
        self.assertEqual((tps[0].frequency, tps[0].symbol_rate), (10727, 27500))
        self.assertEqual(cl.channels[0].name, "(الـمـجــــ 3 ـــــــــد)")

    def test_pub_v2_tp16(self):
        cl, fam, score = _read("PUB_V2.bin")
        self.assertIsNotNone(cl)
        self.assertTrue(cl.layout.get("matched"))
        self.assertEqual(cl.layout["tp_record"], 16)
        tps = [t for t in cl.transponders if t.frequency]
        self.assertEqual(len(tps), 84)
        self.assertEqual((tps[0].frequency, tps[0].symbol_rate), (10727, 27500))
        self.assertEqual(cl.channels[0].name, "(الـمـجــــ 3 ـــــــــد)")

    def test_redline_utf8(self):
        for name in ("RedLine_128.bin", "RedLine_256.bin"):
            cl, fam, score = _read(name)
            self.assertIsNotNone(cl, name)
            self.assertTrue(cl.layout.get("matched"), name)
            self.assertEqual(cl.layout.get("encoding"), "utf-8", name)
            self.assertEqual(cl.layout["tp_record"], 20, name)
            tps = [t for t in cl.transponders if t.frequency]
            self.assertEqual(len(tps), 84, name)
            self.assertEqual((tps[0].frequency, tps[0].symbol_rate), (10727, 27500), name)
            self.assertTrue(cl.channels[0].name.startswith("الـمـج"), name)
            self.assertEqual(len(cl.tv_channels()), 725, name)
            self.assertEqual(len(cl.radio_channels()), 274, name)

    def test_all_samples_matched(self):
        files = sorted(f for f in os.listdir(RAW) if f.endswith(".bin"))
        self.assertEqual(len(files), 18)
        failed = []
        for f in files:
            cl, fam, score = _read(f)
            if cl is None or not cl.layout.get("matched"):
                failed.append(f)
        self.assertEqual(failed, [], f"ملفات رجعت تفشل: {failed}")


if __name__ == "__main__":
    unittest.main()
