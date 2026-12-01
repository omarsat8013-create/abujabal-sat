"""قاعدة البيانات: SQLite، والمخطط بيتحدث من غير إصدار محرك جديد."""
from __future__ import annotations

import os
import sqlite3
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

SCHEMA_PATH = os.path.join(os.path.dirname(__file__), "schema.sql")
SCHEMA_VERSION = 1

# بذرة المعرفة المؤكدة على ملفات حقيقية (تتحدث هنا أو من داخل البرنامج)
SEED_FAMILIES = [
    ("sunplus", "صن بلص", "SunPlus", "قاعدة db15 — مقروءة ومختبرة على ملفات حقيقية", 1),
]
SEED_PROCESSORS = [
    ("sunplus", "sunplus.db15", "صن بلص db15", "SunPlus db15", 1),
]
SEED_FORMATS = [
    ("sunplus", "sunplus_db15", "ملف قنوات صن بلص db15", "SunPlus db15 channel database", 0, 1),
]
SEED_PROFILES = [
    # (format, code, header, sat, tp, ch, name_off, name_len, encoding)
    ("sunplus_db15", "legacy_88", 24, 32, 32, 88, 3, 41, "iso-8859-6"),
    ("sunplus_db15", "normal_92", 24, 32, 36, 92, 3, 41, "iso-8859-6"),
    ("sunplus_db15", "multistream_v1_96", 24, 32, 36, 96, 3, 41, "iso-8859-6"),
    ("sunplus_db15", "multistream_v2_100", 24, 32, 36, 100, 3, 41, "iso-8859-6"),
    ("sunplus_db15", "multistream_v3_104", 24, 32, 36, 104, 3, 41, "iso-8859-6"),
    # مثبتة بالبايت على ملفات حقيقية (ديسمبر 2026) — لسه مش متجربة على جهاز
    ("sunplus_db15", "pub_v2_tp16", 24, 32, 16, 88, 3, 41, "iso-8859-6"),
    ("sunplus_db15", "redline_utf8_104", 24, 32, 20, 104, 2, 43, "utf-8"),
    ("sunplus_db15", "goldenmenu_sipsata_88", 32, 32, 16, 88, 3, 41, "iso-8859-6"),
]
SEED_SIGNATURES = [("sunplus_db15", 0, "64623135", None, 4096, None, 1.0),
                   ("sunplus_db15", 14, "5349505341544100", None, 4096, None, 0.9)]


def default_db_path(data_root: str) -> str:
    return os.path.join(data_root, "shater.db")


class Database:
    def __init__(self, path: str):
        self.path = path
        os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
        self.conn = sqlite3.connect(path)
        self.conn.row_factory = sqlite3.Row
        self.conn.execute("PRAGMA foreign_keys = ON")
        self._migrate()

    def _migrate(self) -> None:
        with open(SCHEMA_PATH, "r", encoding="utf-8") as fh:
            self.conn.executescript(fh.read())
        self.conn.execute("PRAGMA user_version = %d" % SCHEMA_VERSION)
        self._seed()
        self.conn.commit()

    def _seed(self) -> None:
        for code, ar, en, notes, ver in SEED_FAMILIES:
            self.conn.execute(
                "INSERT OR IGNORE INTO processor_families(code,name_ar,name_en,notes,verified) VALUES(?,?,?,?,?)",
                (code, ar, en, notes, ver))
        for fam, code, ar, en, ver in SEED_PROCESSORS:
            fam_id = self.scalar("SELECT id FROM processor_families WHERE code=?", (fam,))
            self.conn.execute(
                "INSERT OR IGNORE INTO processors(family_id,code,name_ar,name_en,verified) VALUES(?,?,?,?,?)",
                (fam_id, code, ar, en, ver))
        for fam, code, ar, en, container, ver in SEED_FORMATS:
            proc_id = self.scalar("SELECT id FROM processors WHERE code=?", (fam + ".db15",))
            self.conn.execute(
                "INSERT OR IGNORE INTO file_formats(code,name_ar,name_en,processor_id,container,verified) "
                "VALUES(?,?,?,?,?,?)", (code, ar, en, proc_id, container, ver))
        for fmt, code, h, s, t, c, noff, nlen, enc in SEED_PROFILES:
            fmt_id = self.scalar("SELECT id FROM file_formats WHERE code=?", (fmt,))
            self.conn.execute(
                "INSERT OR IGNORE INTO format_profiles(format_id,code,header_size,satellite_record,"
                "transponder_record,channel_record,channel_name_offset,channel_name_length,encoding,verified) "
                "VALUES(?,?,?,?,?,?,?,?,?,1)", (fmt_id, code, h, s, t, c, noff, nlen, enc))
        for fmt, off, magic, mask, mins, maxs, w in SEED_SIGNATURES:
            fmt_id = self.scalar("SELECT id FROM file_formats WHERE code=?", (fmt,))
            self.conn.execute(
                "INSERT INTO format_signatures(format_id,offset,magic_hex,mask_hex,min_size,max_size,weight) "
                "SELECT ?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM format_signatures WHERE format_id=? AND magic_hex=?)",
                (fmt_id, off, magic, mask, mins, maxs, w, fmt_id, magic))

    # ---- helpers ----
    def scalar(self, sql: str, params: tuple = ()):
        cur = self.conn.execute(sql, params)
        row = cur.fetchone()
        return row[0] if row else None

    def rows(self, sql: str, params: tuple = ()) -> List[sqlite3.Row]:
        return list(self.conn.execute(sql, params))

    def insert(self, sql: str, params: tuple = ()) -> int:
        cur = self.conn.execute(sql, params)
        self.conn.commit()
        return int(cur.lastrowid)

    def close(self) -> None:
        self.conn.close()


def now_iso() -> str:
    return datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds")
