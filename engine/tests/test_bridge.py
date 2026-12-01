"""اختبارات جسر أندرويد: نفس المحرك، واجهة JSON، والأصل ما يتغيرش."""
from __future__ import annotations

import json
import os
import unittest

from engine import android_bridge as bridge

SAMPLE = os.path.join(os.path.dirname(__file__), "..", "..", "dl", "chan", "raw", "PUB_V1.bin")
COMBO = os.path.join(os.path.dirname(__file__), "..", "..", "dl", "chan", "raw", "DK_Combo4M.bin")


def _read(path):
    with open(path, "rb") as fh:
        return fh.read()


class BridgeTest(unittest.TestCase):
    def test_probe_json_shape(self):
        data = _read(SAMPLE)
        out = json.loads(bridge.probe_json(data, "PUB_V1.bin"))
        self.assertTrue(out["ok"])
        self.assertEqual(out["tv"] + out["radio"], 999)

    def test_channels_json(self):
        out = json.loads(bridge.channels_json(_read(SAMPLE), limit=5))
        self.assertTrue(out["ok"])
        self.assertEqual(out["count"], 999)
        self.assertEqual(len(out["channels"]), 5)
        self.assertTrue(all("off" in c for c in out["channels"]))

    def test_combo_file_reads_through_bridge(self):
        out = json.loads(bridge.probe_json(_read(COMBO), "DK_Combo4M.bin"))
        self.assertTrue(out["ok"])
        self.assertEqual(out["transponders_read"], 84)
        self.assertEqual(out["satellites"], 27)

    def test_unknown_file_is_honest(self):
        out = json.loads(bridge.probe_json(b"not a channel file at all" * 20))
        self.assertFalse(out["ok"])
        self.assertIn("error", out)

    def test_rename_keeps_size_and_original(self):
        data = _read(SAMPLE)
        new = bridge.rename_channel(data, 0, "اختبار")
        self.assertEqual(len(new), len(data), "حجم الملف اتغير!")
        self.assertEqual(data, _read(SAMPLE), "الأصل اتعدل!")
        self.assertNotEqual(new, data)


if __name__ == "__main__":
    unittest.main()
