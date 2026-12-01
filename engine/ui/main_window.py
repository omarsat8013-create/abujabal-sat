"""نافذة ويندوز الرئيسية (PySide6). كل زر معطّل بيقول سبب تعطيله."""
from __future__ import annotations

import os

try:
    from PySide6.QtCore import Qt
    from PySide6.QtWidgets import (
        QApplication, QFileDialog, QHBoxLayout, QLabel, QListWidget, QListWidgetItem,
        QMainWindow, QMessageBox, QPushButton, QTableWidget, QTableWidgetItem, QTabWidget,
        QVBoxLayout, QWidget,
    )
except ImportError:  # pragma: no cover - الجهاز اللي مفيهوش Qt
    Qt = None
    QApplication = None
    QMainWindow = None

import engine  # noqa: F401  (تسجيل العائلات)
from engine.core import registry
from engine.services.files import FileStore, sha256_file
from engine.ui import presenter


def _dash(value):
    return "—" if value is None else value


def _apply_rtl(app):
    app.setLayoutDirection(Qt.RightToLeft)


_BASE = QMainWindow if QMainWindow else object


class MainWindow(_BASE):
    def __init__(self, data_root: str):
        super().__init__()
        self.setWindowTitle("SHATER RECEIVER TOOL — V1")
        self.resize(1100, 720)
        self.store = FileStore(data_root, self._db(data_root))
        self.current = None

        central = QWidget()
        root = QHBoxLayout(central)
        root.setContentsMargins(10, 10, 10, 10)
        root.setSpacing(10)

        # الشريط الجانبي: الموديولات
        self.nav = QListWidget()
        self.nav.setFixedWidth(240)
        self.nav.setSpacing(2)
        for row in presenter.module_rows():
            item = QListWidgetItem(row["title"])
            item.setData(Qt.UserRole, row["id"])
            if not row["enabled"]:
                item.setFlags(item.flags() & ~Qt.ItemIsEnabled)
                item.setToolTip(row["hint"])
            self.nav.addItem(item)
        root.addWidget(self.nav)

        right = QVBoxLayout()
        top = QHBoxLayout()
        self.btn_open = QPushButton("افتح ملف قنوات")
        self.btn_open.clicked.connect(self.open_file)
        top.addWidget(self.btn_open)
        self.lbl_file = QLabel("مفيش ملف مفتوح")
        top.addWidget(self.lbl_file, 1)
        self.lbl_badge = QLabel(presenter.DEVICE_BADGE)
        top.addWidget(self.lbl_badge)
        right.addLayout(top)

        self.tabs = QTabWidget()
        self.tab_structure = self._table(("البند", "القيمة"))
        self.tab_sats = self._table(("رقم", "القمر", "الموضع"), stretch_col=1)
        self.tab_tps = self._table(("رقم", "القمر", "التردد", "معدل الترميز", "الاستقطاب"), stretch_col=None)
        self.tab_chans = self._table(("رقم", "اسم القناة", "النوع"))
        self.tabs.addTab(self.tab_structure, "تحليل الملف")
        self.tabs.addTab(self.tab_sats, "الأقمار")
        self.tabs.addTab(self.tab_tps, "الترددات")
        self.tabs.addTab(self.tab_chans, "القنوات")
        right.addWidget(self.tabs, 1)

        self.lbl_note = QLabel("ملاحظة: ربط القناة بالتردد لسه مش مقروء في V1 — الترددات معروضة في تابها لوحدها.")
        self.lbl_note.setWordWrap(True)
        right.addWidget(self.lbl_note)

        self.lbl_warn = QLabel("")
        self.lbl_warn.setWordWrap(True)
        right.addWidget(self.lbl_warn)

        root.addLayout(right, 1)
        self.setCentralWidget(central)

    def _db(self, data_root):
        from engine.db.database import Database, default_db_path
        return Database(default_db_path(data_root))

    def _table(self, headers, stretch_col=1):
        t = QTableWidget(0, len(headers))
        t.setHorizontalHeaderLabels(list(headers))
        t.setEditTriggers(QTableWidget.NoEditTriggers)
        t.setWordWrap(False)
        t.verticalHeader().setDefaultSectionSize(26)
        hh = t.horizontalHeader()
        hh.setStretchLastSection(False)
        for i in range(len(headers)):
            hh.setSectionResizeMode(i, hh.ResizeMode.Interactive)
        t.setColumnWidth(0, 60)
        if stretch_col is not None and len(headers) > stretch_col:
            hh.setSectionResizeMode(stretch_col, hh.ResizeMode.Stretch)
        if len(headers) > 2:
            t.setColumnWidth(len(headers) - 1, 110)
        return t

    def _fill(self, table, rows):
        table.setRowCount(len(rows))
        for r, row in enumerate(rows):
            for c, val in enumerate(row):
                table.setItem(r, c, QTableWidgetItem("—" if val is None else str(val)))

    def open_file(self):
        path, _ = QFileDialog.getOpenFileName(self, "اختار ملف القنوات", "", "ملفات (*.bin *.BIN);;كل الملفات (*)")
        if not path:
            return
        self.load_path(path)

    def load_path(self, path: str):
        name = os.path.basename(path)
        try:
            imported = self.store.import_file(path)
            with open(imported["stored_path"], "rb") as fh:
                data = fh.read()
            cl, fam, score = registry.read(data, path)
            if cl is None:
                self.lbl_file.setText(name)
                self.lbl_warn.setText("الملف مش معروف للمحرك — مفيش تخمين. ابعته للتحليل.")
                return
            view = presenter.read_result_view(cl, name)
            self.store.log("ui_read", imported["file_version_id"],
                           "قراءة %s من %s" % (name, fam.id))
        except Exception as exc:  # عرض الخطأ بدل ما البرنامج يقع
            view = presenter.error_view(name, "مقدرناش نقرا الملف: %s" % exc)
        self.current = view
        self.lbl_file.setText("%s — %s" % (view["file"], view["summary"].get("variant", "")))
        self._fill(self.tab_structure, [(r["label"], r["value"]) for r in view["structure"]])
        self._fill(self.tab_sats, [(s["index"], s["name"], _dash(s["position"])) for s in view["satellites"]])
        self._fill(self.tab_tps, [(t["index"], _dash(t["satellite"]), t["frequency"], t["symbol_rate"],
                                   t["polarity"]) for t in view["transponders"]])
        self._fill(self.tab_chans, [(c["index"], c["name"], c["kind"]) for c in view["channels"]])
        self.lbl_warn.setText(" · ".join(view["warnings"]))


def run(data_root: str) -> int:
    if QApplication is None:
        raise SystemExit("PySide6 مش متثبت على الجهاز ده — ثبّته: pip install PySide6")
    app = QApplication.instance() or QApplication([])
    _apply_rtl(app)
    win = MainWindow(data_root)
    win.show()
    return app.exec()


if __name__ == "__main__":  # pragma: no cover
    import sys
    sys.exit(run(os.path.join(os.path.expanduser("~"), ".shater")))
