"""اختبارات الكتابة على التخطيطات الجديدة (تعديل أسماء القنوات).

كل توقع هنا بايت-ببايت على الملفات الحقيقية: نفس الحجم، والتغيير محصور في
خانة الاسم بس، وباقي السجل (ومنه بايت الصفر اللي بعد خانة RedLine) زي ما هو.
الحشو تطويل زي ما الريسيفرات نفسها بتعمل في أسماء الملفات دي، فالمقارنة
بتشيل التطويل من آخر الاسم.
"""
from __future__ import annotations

import hashlib
import os
import shutil
import tempfile
import unittest

import engine  # noqa: F401  (تسجيل العائلات)
from engine.core import registry
from engine.db.database import Database
from engine.services.files import FileStore

RAW = os.path.join(os.path.dirname(__file__), "..", "..", "dl", "chan", "raw")
TATWEEL = "\u0640"


def _load(name):
    path = os.path.join(RAW, name)
    with open(path, "rb") as fh:
        data = fh.read()
    cl, fam, _score = registry.read(data, path)
    assert cl is not None and cl.layout.get("matched"), name
    return data, cl, fam


def _changed(old, new):
    return [i for i in range(len(old)) if old[i] != new[i]]


def _clean(name):
    return name.rstrip(TATWEEL + " ")


class WriteLayoutsTest(unittest.TestCase):
    def _rename(self, name, new_name, index=0):
        """بيعدّل اسم قناة وبيتحقق من كل حاجة بايت-ببايت."""
        data, cl, fam = _load(name)
        ch = cl.channels[index]
        start, cs = cl.layout["channel_table_start"], cl.layout["channel_record"]
        rec = start + index * cs
        out = fam.write_names(data, {ch.name_offset: new_name}, cl.layout)
        self.assertEqual(len(out), len(data), "حجم الملف اتغير")
        changed = _changed(data, out)
        self.assertTrue(changed, "مفيش أي بايت اتغير")
        self.assertGreaterEqual(min(changed), rec + 1, "فيه بايت قبل منطقة الاسم اتغير")
        self.assertLess(max(changed), rec + 45, "فيه بايت بعد منطقة الاسم اتغير")
        cl2, _f, _ = registry.read(out, name)
        self.assertEqual(_clean(cl2.channels[index].name), new_name)
        for i in (1, 2, 500, len(cl.channels) - 1):
            if i == index:
                continue
            self.assertEqual(cl2.channels[i].name, cl.channels[i].name, f"قناة {i} اتغيرت")
        self.assertEqual([t.frequency for t in cl2.transponders],
                         [t.frequency for t in cl.transponders])
        self.assertEqual([s.name for s in cl2.satellites], [s.name for s in cl.satellites])
        return data, out, cl

    # ---------- RedLine (UTF-8) ----------
    def test_redline_utf8_keeps_terminator_and_next_fields(self):
        data, out, cl = self._rename("RedLine_128.bin", "قناة اختبار", 1)
        self.assertEqual(cl.layout.get("encoding"), "utf-8")
        start, cs = cl.layout["channel_table_start"], cl.layout["channel_record"]
        rec = start + 1 * cs
        self.assertEqual(data[rec + 45], 0)
        self.assertEqual(out[rec + 45], 0)
        for k in range(46, cs):
            self.assertEqual(out[rec + k], data[rec + k], f"بايت {k} جوه السجل اتغير")
        raw = out[rec + 2:rec + 45]
        raw.decode("utf-8")  # لو اتقطع في نص حرف هيرمي استثناء

    def test_redline_first_channel(self):
        """أول قناة في RedLine اسمها بيبدأ بقوس — لازم تتعدل وتتقرا صح."""
        data, out, cl = self._rename("RedLine_256.bin", "قناة أولى", 0)
        rec = cl.layout["channel_table_start"]
        self.assertEqual(out[rec + 45], data[rec + 45])

    def test_redline_long_name_not_split(self):
        data, cl, fam = _load("RedLine_256.bin")
        ch = cl.channels[1]
        long_name = "قناة عربية طويلة جدا للاختبار" * 2
        out = fam.write_names(data, {ch.name_offset: long_name}, cl.layout)
        rec = cl.layout["channel_table_start"] + 1 * cl.layout["channel_record"]
        raw = out[rec + 2:rec + 45]
        self.assertEqual(len(raw), 43)
        text = raw.decode("utf-8")
        self.assertTrue(text.startswith("قناة عربية"))
        cl2, _f, _ = registry.read(out, "RedLine_256.bin")
        self.assertTrue(_clean(cl2.channels[1].name).startswith("قناة عربية"))

    # ---------- ISO-8859-6 ----------
    def test_pub_v2_iso_41_bytes(self):
        data, out, cl = self._rename("PUB_V2.bin", "قناة تجربة")
        self.assertEqual(cl.layout.get("encoding"), "iso-8859-6")
        ch = cl.channels[0]
        # البايت اللي بعد الخانة (حقل تاني في السجل) ما اتلمسش
        self.assertEqual(out[ch.name_offset + 41], data[ch.name_offset + 41])

    def test_goldenmenu_wrapper_header_untouched(self):
        data, out, cl = self._rename("GoldenMenu_V1.bin", "قناة سات")
        self.assertEqual(cl.layout.get("wrapper"), "sipsata-32")
        self.assertEqual(out[:32], data[:32], "ترويسة SIPSATA اتغيرت")
        self.assertEqual(out[4:8], data[4:8])

    def test_combo_layout_write(self):
        data, out, cl = self._rename("DK_Combo8M.bin", "قناة كومبو")
        self.assertEqual(cl.layout["channel_record"], 112)

    def test_every_layout_can_write_first_channel(self):
        """تخطيط من كل عائلة: الكتابة على أول قناة بترجع نفس الحجم والاسم يتقرا تاني.

        (6 ملفات تمثّل التخطيطات كلها: 88/92/104 ISO وSIPSATA وRedLine UTF-8
        وCombo — بدل 18 ملف عشان الاختبار يفضل سريع.)
        """
        files = ["GrayMenu_V1.bin", "DK_Normal.bin", "DK_V3.bin", "GoldenMenu_V1.bin",
                 "RedLine_128.bin", "DK_Combo8M.bin"]
        for f in files:
            data, cl, fam = _load(f)
            for idx in (0, 1, 2):
                ch = cl.channels[idx]
                out = fam.write_names(data, {ch.name_offset: "اختبار"}, cl.layout)
                self.assertEqual(len(out), len(data), f)
                cl2, _f, _ = registry.read(out, f)
                self.assertEqual(_clean(cl2.channels[idx].name), "اختبار", f"{f} قناة {idx}")

    # ---------- الرفض ----------
    def test_refuses_unknown_encoding(self):
        data, cl, fam = _load("PUB_V2.bin")
        lay = dict(cl.layout)
        lay["encoding"] = "utf-16le"
        with self.assertRaises(ValueError):
            fam.write_names(data, {cl.channels[0].name_offset: "x"}, lay)

    def test_refuses_without_channel_record(self):
        data, cl, fam = _load("PUB_V2.bin")
        lay = {k: v for k, v in cl.layout.items() if k != "channel_record"}
        with self.assertRaises(ValueError):
            fam.write_names(data, {cl.channels[0].name_offset: "x"}, lay)

    def test_refuses_misaligned_offset(self):
        data, cl, fam = _load("PUB_V2.bin")
        with self.assertRaises(ValueError):
            fam.write_names(data, {cl.channels[0].name_offset + 5: "x"}, cl.layout)

    def test_refuses_offset_outside_file(self):
        data, cl, fam = _load("PUB_V2.bin")
        with self.assertRaises(ValueError):
            fam.write_names(data, {len(data) + 10: "x"})

    def test_legacy_call_without_layout_still_works(self):
        """النداء القديم (من غير تخطيط) لازم يفضل زي ما هو: 41 بايت ISO."""
        data, cl, fam = _load("DK_Normal.bin")
        ch = cl.channels[0]
        out = fam.write_names(data, {ch.name_offset: "قناة"})
        self.assertEqual(len(out), len(data))
        # 41 بايت: 40 تطويل + بايت صفر (زي كوديك المحرك من الأول)
        self.assertEqual(max(_changed(data, out)), ch.name_offset + 39)


class SaveEditTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="shater-write-")
        self.db = Database(os.path.join(self.tmp, "shater.db"))
        self.store = FileStore(self.tmp, self.db)

    def tearDown(self):
        self.db.close()
        shutil.rmtree(self.tmp, ignore_errors=True)

    def test_save_edit_writes_new_version_with_backup(self):
        path = os.path.join(RAW, "RedLine_128.bin")
        data, cl, fam = _load("RedLine_128.bin")
        res = self.store.import_file(path, "sunplus_db15", cl.source.variant)
        fv = res["file_version_id"]
        ch = cl.channels[1]
        new_bytes = fam.write_names(data, {ch.name_offset: "اسم جديد"}, cl.layout)
        saved = self.store.save_edit(fv, new_bytes, note="اختبار تعديل اسم")
        self.assertNotEqual(saved["file_version_id"], fv)
        self.assertEqual(saved["sha256"], hashlib.sha256(new_bytes).hexdigest())
        self.assertEqual(saved["size"], len(data))
        with open(saved["path"], "rb") as fh:
            self.assertEqual(fh.read(), new_bytes)
        self.assertTrue(os.listdir(self.store.backups_dir),
                        "مفيش نسخة احتياطية اتكتبت قبل التعديل")
        # الأصلي محفوظ في النسخة الاحتياطية بنفس هاش الاستيراد
        first = self.db.rows("SELECT * FROM file_history WHERE id=?", (fv,))[0]
        backup = self.store._backup_path_for(fv)
        self.assertTrue(os.path.exists(backup), "مفيش نسخة احتياطية للأصل")
        with open(backup, "rb") as fh:
            self.assertEqual(hashlib.sha256(fh.read()).hexdigest(), first["sha256"])


if __name__ == "__main__":
    unittest.main()
