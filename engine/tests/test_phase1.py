"""اختبارات المرحلة 1: المخطط + إدارة الملفات + النسخ الاحتياطية."""
from __future__ import annotations

import os
import shutil
import tempfile
import unittest

import engine  # noqa: F401  (تسجيل العائلات)
from engine.core import registry
from engine.db.database import Database
from engine.services.files import FileStore, sha256_file

SAMPLE = os.path.join(os.path.dirname(__file__), "..", "..", "dl", "chan", "raw", "PUB_V1.bin")
OMAR = "/downloads/file-d20ea5bf.bin"


class Phase1Test(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="shater-test-")
        self.db = Database(os.path.join(self.tmp, "shater.db"))
        self.store = FileStore(self.tmp, self.db)

    def tearDown(self):
        self.db.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_schema_tables_exist(self):
        want = {"processor_families", "processors", "receiver_brands", "receiver_models",
                "file_formats", "format_signatures", "format_profiles", "conversion_rules",
                "compatibility_matrix", "channel_records", "satellite_records",
                "transponder_records", "remote_codes", "file_history", "backups",
                "operation_logs", "plugin_registry", "test_fixtures"}
        got = {r["name"] for r in self.db.rows("SELECT name FROM sqlite_master WHERE type='table'")}
        self.assertEqual(want - got, set(), "جداول ناقصة")

    def test_seed_only_verified(self):
        rows = self.db.rows("SELECT code,verified FROM file_formats")
        self.assertTrue(rows)
        for r in rows:
            self.assertEqual(r["verified"], 1, "صيغة غير مختبرة اتسجلت كمدعومة")
        self.assertEqual(self.db.scalar("SELECT COUNT(*) FROM format_profiles WHERE verified=1") >= 5, True)

    def test_import_is_readonly_and_backed_up(self):
        self.assertTrue(os.path.isfile(SAMPLE), SAMPLE)
        before = sha256_file(SAMPLE)
        res = self.store.import_file(SAMPLE, "sunplus_db15", "normal_92")
        self.assertEqual(res["status"], "imported")
        self.assertEqual(sha256_file(SAMPLE), before, "الملف الأصلي اتغير!")
        self.assertTrue(os.path.isfile(res["backup_path"]))
        self.assertEqual(sha256_file(res["backup_path"]), before)
        self.assertTrue(self.store.verify(res["file_version_id"])["ok"])
        backups = self.store.backups(res["file_version_id"])
        self.assertEqual([b["kind"] for b in backups], ["original"])

    def test_import_same_file_twice_no_duplicate(self):
        a = self.store.import_file(SAMPLE, "sunplus_db15", "normal_92")
        b = self.store.import_file(SAMPLE, "sunplus_db15", "normal_92")
        self.assertEqual(b["status"], "already_imported")
        self.assertEqual(a["file_version_id"], b["file_version_id"])
        self.assertEqual(self.db.scalar("SELECT COUNT(*) FROM file_history"), 1)

    def test_save_edit_keeps_original_backup(self):
        res = self.store.import_file(SAMPLE, "sunplus_db15", "normal_92")
        fv = res["file_version_id"]
        with open(res["stored_path"], "rb") as fh:
            data = bytearray(fh.read())
        data[-1] ^= 0xFF
        new = self.store.save_edit(fv, bytes(data), "اختبار تعديل")
        self.assertNotEqual(new["sha256"], res["sha256"])
        kinds = [b["kind"] for b in self.store.backups(fv)]
        self.assertIn("original", kinds)
        self.assertIn("before_edit", kinds)
        # الاسترجاع بيرجّع نفس هاش الأصل
        back = self.store.restore_backup(new["file_version_id"])
        self.assertEqual(back["sha256"], res["sha256"])
        self.assertEqual(self.db.scalar("SELECT COUNT(*) FROM operation_logs") >= 3, True)

    def test_engine_reads_imported_file(self):
        res = self.store.import_file(SAMPLE, "sunplus_db15", "normal_92")
        with open(res["stored_path"], "rb") as fh:
            cl, fam, score = registry.read(fh.read(), res["stored_path"])
        self.assertIsNotNone(cl, "المحرك مقدرش يقرا الملف")
        self.assertEqual(fam.id, "sunplus.db15")
        summ = cl.summary()
        self.assertEqual(summ["tv"] + summ["radio"], 999)
        self.assertEqual(summ["transponders_read"], summ["transponders"])
        self.assertEqual(summ["warnings"], [])

    @unittest.skipUnless(os.path.isfile(OMAR), "ملف عمر مش موجود")
    def test_omar_file_full_read(self):
        res = self.store.import_file(OMAR, "sunplus_db15", "normal_92")
        with open(res["stored_path"], "rb") as fh:
            cl, fam, score = registry.read(fh.read(), res["stored_path"])
        s = cl.summary()
        self.assertEqual(s["satellites"], 2)
        self.assertEqual(s["transponders_read"], 143)
        self.assertEqual(s["transponders"], 143)
        self.assertEqual(s["tv"] + s["radio"], 1119)


class PresenterTest(unittest.TestCase):
    def test_modules_have_no_dead_buttons(self):
        from engine.ui import presenter
        rows = presenter.module_rows()
        for r in rows:
            if not r["enabled"]:
                self.assertTrue(r["hint"], "زر معطّل من غير سبب")

    def test_read_result_view_shape(self):
        from engine.ui import presenter
        with open(SAMPLE, "rb") as fh:
            cl, fam, score = registry.read(fh.read(), SAMPLE)
        view = presenter.read_result_view(cl, "PUB_V1.bin")
        self.assertEqual(view["badge"], "متجربتش على جهاز")
        self.assertEqual(len(view["channels"]), 999)
        self.assertEqual(len(view["transponders"]), 84)
        self.assertEqual(len(view["satellites"]), 3)
        self.assertTrue(any(r["label"] == "الترددات" for r in view["structure"]))
        self.assertEqual(view["warnings"], [])


if __name__ == "__main__":
    unittest.main()
