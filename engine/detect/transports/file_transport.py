"""نقل الملفات: الجهاز بيظهر كذاكرة USB فيها ملفات القنوات — مفيش أوامر ولا بروتوكول.

ده أكتر نقل ممكن يتجرب من غير جهاز (مجلد فيه ملفات)، وعشان كده هو الأول في الترتيب.
"""
from __future__ import annotations

import glob
import os
from typing import List, Optional

from ..model import PortInfo
from .base import Transport

CHANNEL_EXTS = (".bin", ".BIN")


class FileTransport(Transport):
    id = "file"
    label = "ملفات الجهاز (ذاكرة USB)"
    kind = "file"
    tested = True          # القراءة من مجلد/ذاكرة USB متجربة على ملفات حقيقية
    documented_protocol = True   # ملفات، مش بروتوكول أوامر

    def __init__(self, roots: Optional[List[str]] = None) -> None:
        super().__init__()
        self.roots = list(roots or [])

    def available(self) -> bool:
        return True

    def _default_roots(self) -> List[str]:
        roots = list(self.roots)
        for pattern in ("/media/*/*", "/mnt/*", "/run/media/*/*"):
            roots.extend(p for p in glob.glob(pattern) if os.path.isdir(p))
        return [r for r in dict.fromkeys(roots) if os.path.isdir(r)]

    def list_devices(self) -> List[PortInfo]:
        out = []
        for root in self._default_roots():
            files = []
            for ext in CHANNEL_EXTS:
                files.extend(glob.glob(os.path.join(root, "**", "*" + ext), recursive=True))
            if files:
                out.append(PortInfo(port_id=root, label=os.path.basename(root) or root,
                                    transport_id=self.id, kind="file",
                                    hint="%d ملف قنوات" % len(files), tested=True))
        return out

    def open(self, port_id: str) -> None:
        if not os.path.isdir(port_id):
            raise FileNotFoundError(port_id)
        self._port = port_id
        self._open = True

    def channel_files(self) -> List[str]:
        files = []
        for ext in CHANNEL_EXTS:
            files.extend(sorted(glob.glob(os.path.join(self._port, "**", "*" + ext), recursive=True)))
        return files

    def read_channel_file(self) -> Optional[bytes]:
        """بيرجع أكبر ملف قنوات في الذاكرة — القراءة نفسها مش دليل على هوية الجهاز."""
        files = self.channel_files()
        if not files:
            return None
        biggest = max(files, key=os.path.getsize)
        with open(biggest, "rb") as fh:
            return fh.read()
