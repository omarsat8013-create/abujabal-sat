"""إدارة الملفات والنسخ الاحتياطية.

قواعد ثابتة:
- الملف الأصلي لا يتغير أبدًا (بيتقرأ للقراءة فقط).
- مفيش كتابة على ملف قبل نسخة احتياطية مسجلة.
- كل إصدار بيتسجل في file_history و backups.
"""
from __future__ import annotations

import hashlib
import os
import shutil
from typing import Dict, List, Optional

from ..db.database import Database, now_iso


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


class FileStore:
    def __init__(self, data_root: str, db: Database):
        self.root = os.path.abspath(data_root)
        self.files_dir = os.path.join(self.root, "files")
        self.backups_dir = os.path.join(self.root, "backups")
        os.makedirs(self.files_dir, exist_ok=True)
        os.makedirs(self.backups_dir, exist_ok=True)
        self.db = db

    # ---------- الاستيراد ----------
    def import_file(self, path: str, format_code: Optional[str] = None,
                    profile_code: Optional[str] = None, notes: str = "") -> Dict:
        path = os.path.abspath(path)
        if not os.path.isfile(path):
            raise FileNotFoundError(path)
        digest = sha256_file(path)
        size = os.path.getsize(path)
        name = os.path.basename(path)

        existing = self.db.rows("SELECT * FROM file_history WHERE sha256=?", (digest,))
        if existing:
            row = existing[0]
            return {"status": "already_imported", "file_version_id": row["id"],
                    "sha256": digest, "size": size, "stored_path": row["stored_path"],
                    "backup_path": self._backup_path_for(row["id"])}

        stored_dir = os.path.join(self.files_dir, digest[:16])
        os.makedirs(stored_dir, exist_ok=True)
        stored_path = os.path.join(stored_dir, name)
        if not os.path.exists(stored_path):
            shutil.copy2(path, stored_path)
        if sha256_file(stored_path) != digest:
            raise IOError("نسخة التخزين مش مطابقة للهاش — وقفنا الاستيراد")

        fv_id = self.db.insert(
            "INSERT INTO file_history(original_path,original_name,sha256,size,stored_path,"
            "format_code,profile_code,imported_at,notes) VALUES(?,?,?,?,?,?,?,?,?)",
            (path, name, digest, size, stored_path, format_code, profile_code, now_iso(), notes))
        backup_path = self._write_backup(fv_id, "original", stored_path)
        self.log("import", fv_id, "استيراد %s (%d بايت) sha256=%s" % (name, size, digest[:16]))
        return {"status": "imported", "file_version_id": fv_id, "sha256": digest,
                "size": size, "stored_path": stored_path, "backup_path": backup_path}

    # ---------- الكتابة الآمنة ----------
    def store_records(self, file_version_id: int, cl, data: bytes) -> Dict:
        """تخزين سجلات الأقمار/الترددات/القنوات المقروءة في الكتالوج.

        idempotent: بيمسح سجلات الإصدار قبل الإدخال. raw_hex هو سجل القناة
        الخام من الملف نفسه (إزاحات القارئ، ومنها إزاحة +8 في SIPSATA).
        """
        self._version(file_version_id)
        conn = self.db.conn
        for table in ("channel_records", "satellite_records", "transponder_records"):
            conn.execute(f"DELETE FROM {table} WHERE file_version_id=?", (file_version_id,))
        conn.executemany(
            "INSERT INTO satellite_records(file_version_id,index_no,name,position_deg,name_offset) "
            "VALUES(?,?,?,?,?)",
            [(file_version_id, s.index, s.name, s.position_deg, s.name_offset) for s in cl.satellites])
        conn.executemany(
            'INSERT INTO transponder_records(file_version_id,index_no,frequency,symbol_rate,polarity,'
            'satellite_index,name,"offset") VALUES(?,?,?,?,?,?,?,?)',
            [(file_version_id, t.index, t.frequency, t.symbol_rate, t.polarity,
              t.satellite_index, t.name, t.offset) for t in cl.transponders])
        start = cl.layout.get("channel_table_start")
        cs = cl.layout.get("channel_record")
        rows = []
        for c in cl.channels:
            raw_hex = ""
            if isinstance(start, int) and isinstance(cs, int):
                raw_hex = data[start + c.index * cs: start + (c.index + 1) * cs].hex()
            rows.append((file_version_id, c.index, c.name, c.kind, c.transponder_index,
                         c.name_offset, raw_hex))
        conn.executemany(
            "INSERT INTO channel_records(file_version_id,index_no,name,kind,transponder_index,"
            "name_offset,raw_hex) VALUES(?,?,?,?,?,?,?)", rows)
        conn.commit()
        out = {"satellites": len(cl.satellites), "transponders": len(cl.transponders),
               "channels": len(cl.channels)}
        self.log("catalog", file_version_id,
                 "كتالوج: %(satellites)d قمر / %(transponders)d تردد / %(channels)d قناة" % out)
        return out

    def save_edit(self, file_version_id: int, new_bytes: bytes, note: str = "") -> Dict:
        """بيكتب إصدار جديد. الأصلي محفوظ في backups قبل أي كتابة."""
        row = self._version(file_version_id)
        current = row["stored_path"]
        self._write_backup(file_version_id, "before_edit", current)
        digest = sha256_bytes(new_bytes)
        out_dir = os.path.dirname(current)
        out_path = os.path.join(out_dir, row["original_name"])
        tmp = out_path + ".tmp"
        with open(tmp, "wb") as fh:
            fh.write(new_bytes)
        if sha256_file(tmp) != digest:
            os.remove(tmp)
            raise IOError("الكتابة مش مطابقة للهاش — مفيش تعديل اتحفظ")
        os.replace(tmp, out_path)
        new_id = self.db.insert(
            "INSERT INTO file_history(original_path,original_name,sha256,size,stored_path,"
            "format_code,profile_code,imported_at,notes) VALUES(?,?,?,?,?,?,?,?,?)",
            (row["original_path"], row["original_name"], digest, len(new_bytes), out_path,
             row["format_code"], row["profile_code"], now_iso(), note or "إصدار معدّل"))
        self.log("save_edit", new_id, "حفظ إصدار جديد %d بايت (من الإصدار %d)" % (len(new_bytes), file_version_id))
        return {"file_version_id": new_id, "sha256": digest, "size": len(new_bytes), "path": out_path}

    def restore_backup(self, file_version_id: int) -> Dict:
        """بيرجع النسخة الأصلية الأولى للسلسلة (أول إصدار بنفس الملف الأصلي)."""
        backup = self._original_backup_path(file_version_id)
        with open(backup, "rb") as fh:
            data = fh.read()
        res = self.save_edit(file_version_id, data, note="استرجاع نسخة احتياطية")
        self.log("restore", res["file_version_id"], "استرجاع من %s" % os.path.basename(backup))
        return res

    def export_copy(self, file_version_id: int, dest_path: str) -> str:
        row = self._version(file_version_id)
        dest_path = os.path.abspath(dest_path)
        os.makedirs(os.path.dirname(dest_path) or ".", exist_ok=True)
        shutil.copy2(row["stored_path"], dest_path)
        self.log("export", file_version_id, "تصدير إلى %s" % dest_path)
        return dest_path

    # ---------- قراءة ----------
    def history(self, limit: int = 100) -> List[dict]:
        return [dict(r) for r in self.db.rows(
            "SELECT id,original_name,sha256,size,format_code,profile_code,imported_at,notes "
            "FROM file_history ORDER BY id DESC LIMIT ?", (limit,))]

    def backups(self, file_version_id: int) -> List[dict]:
        return [dict(r) for r in self.db.rows(
            "SELECT kind,path,sha256,size,created_at FROM backups WHERE file_version_id=? ORDER BY id",
            (file_version_id,))]

    def verify(self, file_version_id: int) -> Dict:
        row = self._version(file_version_id)
        actual = sha256_file(row["stored_path"])
        return {"file_version_id": file_version_id, "ok": actual == row["sha256"],
                "expected": row["sha256"], "actual": actual}

    def log(self, action: str, file_version_id: Optional[int], detail: str) -> None:
        self.db.insert("INSERT INTO operation_logs(ts,action,file_version_id,detail) VALUES(?,?,?,?)",
                       (now_iso(), action, file_version_id, detail))

    # ---------- داخلي ----------
    def _version(self, file_version_id: int):
        rows = self.db.rows("SELECT * FROM file_history WHERE id=?", (file_version_id,))
        if not rows:
            raise KeyError("إصدار ملف غير موجود: %s" % file_version_id)
        return rows[0]

    def _write_backup(self, file_version_id: int, kind: str, source_path: str) -> str:
        digest = sha256_file(source_path)
        n = self.db.scalar("SELECT COUNT(*) FROM backups WHERE file_version_id=? AND kind=?",
                           (file_version_id, kind)) or 0
        name = "%s-%s-%d-%s" % (file_version_id, kind, n + 1, os.path.basename(source_path))
        dest = os.path.join(self.backups_dir, name)
        shutil.copy2(source_path, dest)
        self.db.insert("INSERT INTO backups(file_version_id,kind,path,sha256,size,created_at) "
                       "VALUES(?,?,?,?,?,?)",
                       (file_version_id, kind, dest, digest, os.path.getsize(dest), now_iso()))
        return dest

    def _original_backup_path(self, file_version_id: int) -> str:
        row = self._version(file_version_id)
        first = self.db.rows(
            "SELECT id FROM file_history WHERE original_path=? ORDER BY id LIMIT 1",
            (row["original_path"],))
        if not first:
            return ""
        return self._backup_path_for(first[0]["id"])

    def _backup_path_for(self, file_version_id: int) -> str:
        rows = self.db.rows("SELECT path FROM backups WHERE file_version_id=? AND kind='original'", (file_version_id,))
        return rows[0]["path"] if rows else ""
