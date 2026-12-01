"""اختبارات محلل HEX: الحقول المعنونة فوق التخطيطات المقروءة."""
from __future__ import annotations

import os
import unittest

import engine  # noqa: F401
from engine.core import registry
from engine.services import hexview

RAW = os.path.join(os.path.dirname(__file__), "..", "..", "dl", "chan", "raw")


def _read(name):
    path = os.path.join(RAW, name)
    with open(path, "rb") as fh:
        data = fh.read()
    cl, fam, score = registry.read(data, path)
    return data, cl


def _field(fields, label_part):
    for f in fields:
        if label_part in f["label"]:
            return f
    return None


class HexViewTest(unittest.TestCase):
    def test_header_db15_counts(self):
        data, cl = _read("RedLine_128.bin")
        fields = hexview.header_fields(data, cl)
        self.assertEqual(_field(fields, "التوقيع")["value"], "db15")
        self.assertEqual(_field(fields, "الترددات")["value"], 84)
        self.assertEqual(_field(fields, "التلفزيون")["value"], 725)
        self.assertEqual(_field(fields, "الراديو")["value"], 274)
        self.assertEqual(_field(fields, "الأقمار")["value"], 3)
        # التغطية كاملة من غير فجوات ولا تداخل
        self.assertEqual(sum(f["length"] for f in fields), 24)

    def test_header_sipsata(self):
        data, cl = _read("GoldenMenu_V1.bin")
        fields = hexview.header_fields(data, cl)
        self.assertEqual(_field(fields, "SIPSATA")["value"], "SIPSATA")
        self.assertEqual(_field(fields, "طول الجسم")["value"], len(data) - 32)
        self.assertEqual(sum(f["length"] for f in fields), 32)

    def test_channel_record_fields(self):
        data, cl = _read("RedLine_128.bin")
        fields = hexview.channel_fields(data, cl, 0)
        self.assertEqual(_field(fields, "تلفزيون")["value"], 1)
        self.assertTrue(_field(fields, "الاسم")["value"].startswith("الـمـج"))
        # 104 بايت متغطين كلهم، والبايتات غير المفكوكة معنونة «مجهول» صراحة
        self.assertEqual(sum(f["length"] for f in fields), 104)
        self.assertTrue(any(f["label"] == hexview.UNKNOWN for f in fields))
        self.assertEqual(fields[0]["offset"], 1800)

    def test_transponder_record_fields(self):
        data, cl = _read("RedLine_128.bin")
        fields = hexview.transponder_fields(data, cl, 0)
        self.assertEqual(_field(fields, "التردد")["value"], 10727)
        self.assertEqual(_field(fields, "الترميز")["value"], 27500)
        self.assertEqual(sum(f["length"] for f in fields), 20)
        self.assertEqual(fields[0]["offset"], 120)  # بداية الجدول المظبوطة بكسر التعادل

    def test_annotate_tables(self):
        data, cl = _read("PUB_V2.bin")
        ann = hexview.annotate(data, cl)
        self.assertTrue(ann["matched"])
        by_table = {t["table"]: t for t in ann["tables"]}
        self.assertEqual(by_table["channels"]["start"], 1476)
        self.assertEqual(by_table["transponders"]["record_size"], 16)
        self.assertIn("مجهول", ann["note"])

    def test_hexdump_format(self):
        data, _ = _read("PUB_V2.bin")
        out = hexview.hexdump(data, 0, 16).splitlines()[0]
        self.assertTrue(out.startswith("00000000"))
        self.assertIn("64 62 31 35", out)


if __name__ == "__main__":
    unittest.main()
