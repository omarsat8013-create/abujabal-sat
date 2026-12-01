"""اختبارات الكتالوج: تخزين سجلات الأقمار/الترددات/القنوات المقروءة في قاعدة البيانات."""
from __future__ import annotations

import os
import shutil
import tempfile
import unittest

import engine  # noqa: F401  (تسجيل العائلات)
from engine.core import registry
from engine.db.database import Database
from engine.services.files import FileStore

RAW = os.path.join(os.path.dirname(__file__), "..", "..", "dl", "chan", "raw")


class CatalogTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="shater-catalog-")
        self.db = Database(os.path.join(self.tmp, "shater.db"))
        self.store = FileStore(self.tmp, self.db)

    def tearDown(self):
        self.db.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def _import_with_records(self, name):
        path = os.path.join(RAW, name)
        with open(path, "rb") as fh:
            data = fh.read()
        cl, fam, score = registry.read(data, path)
        self.assertIsNotNone(cl, name)
        self.assertTrue(cl.layout.get("matched"), name)
        res = self.store.import_file(path, cl.source.family or "sunplus_db15", cl.source.variant)
        counts = self.store.store_records(res["file_version_id"], cl, data)
        return res["file_version_id"], counts, cl

    def test_redline_records_stored(self):
        fv, counts, cl = self._import_with_records("RedLine_128.bin")
        self.assertEqual(counts, {"satellites": 3, "transponders": 84, "channels": 999})
        sats = self.db.rows("SELECT * FROM satellite_records WHERE file_version_id=? ORDER BY index_no", (fv,))
        self.assertEqual(len(sats), 3)
        self.assertTrue(sats[0]["name"].startswith("نـايـل"))
        tps = self.db.rows("SELECT * FROM transponder_records WHERE file_version_id=? ORDER BY index_no", (fv,))
        self.assertEqual(len(tps), 84)
        self.assertEqual((tps[0]["frequency"], tps[0]["symbol_rate"]), (10727, 27500))
        chs = self.db.rows("SELECT * FROM channel_records WHERE file_version_id=? ORDER BY index_no", (fv,))
        self.assertEqual(len(chs), 999)
        self.assertTrue(chs[0]["name"].startswith("الـمـج"))
        self.assertEqual(chs[0]["kind"], "tv")
        # السجل الخام محفوظ بالطول الصحيح (104 بايت = 208 هيكس)
        self.assertEqual(len(chs[0]["raw_hex"]), 208)
        self.assertTrue(chs[0]["raw_hex"].startswith("0101"))

    def test_goldenmenu_raw_hex_uses_file_offsets(self):
        fv, counts, cl = self._import_with_records("GoldenMenu_V1.bin")
        chs = self.db.rows("SELECT * FROM channel_records WHERE file_version_id=? ORDER BY index_no LIMIT 1", (fv,))
        # أول سجل قناة في الملف الأصلي عند 1484 ويبدأ بـ 01 01 02
        self.assertTrue(chs[0]["raw_hex"].startswith("010102"))
        with open(os.path.join(RAW, "GoldenMenu_V1.bin"), "rb") as fh:
            data = fh.read()
        self.assertEqual(chs[0]["raw_hex"], data[1484:1484 + 88].hex())

    def test_store_records_idempotent(self):
        fv, counts, cl = self._import_with_records("PUB_V2.bin")
        path = os.path.join(RAW, "PUB_V2.bin")
        with open(path, "rb") as fh:
            data = fh.read()
        cl2, _f, _s = registry.read(data, path)
        self.store.store_records(fv, cl2, data)
        n = self.db.scalar("SELECT COUNT(*) FROM channel_records WHERE file_version_id=?", (fv,))
        self.assertEqual(n, 999)

    def test_new_profiles_seeded(self):
        codes = {r["code"] for r in self.db.rows("SELECT code FROM format_profiles")}
        for want in ("pub_v2_tp16", "redline_utf8_104", "goldenmenu_sipsata_88"):
            self.assertIn(want, codes)
        sigs = [r["magic_hex"] for r in self.db.rows("SELECT magic_hex FROM format_signatures")]
        self.assertIn("5349505341544100", sigs)  # SIPSATA


if __name__ == "__main__":
    unittest.main()
