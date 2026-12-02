"""الترميزات: ISO-8859-6 (العربي 8-بت في ملفات صن بلص)، UTF-16LE، UTF-8.

بنستخدم جدول مبني جوه المحرك، مش أي مكتبة خارجية، عشان نفس النتيجة على
ويندوز وأندرويد والويب.
"""
from __future__ import annotations

from typing import Optional

_ISO6_DEC = {}
_ISO6_ENC = {}


def _build():
    if _ISO6_DEC:
        return
    for i in range(256):
        try:
            ch = bytes([i]).decode("iso8859-6")
        except Exception:
            ch = ""
        _ISO6_DEC[i] = ch
        if ch and ch not in _ISO6_ENC:
            _ISO6_ENC[ch] = i
    _ISO6_ENC[" "] = 0x20
    _ISO6_ENC["\u0640"] = 0xE0  # التطويل


_build()

TATWEEL = "\u0640"


def decode(data: bytes, encoding: str = "iso-8859-6", stop_at_nul: bool = True) -> str:
    if stop_at_nul:
        cut = data.find(b"\x00")
        if cut >= 0:
            data = data[:cut]
    if not data:
        return ""
    if encoding == "utf-16le":
        text = data[: len(data) // 2 * 2].decode("utf-16le", "ignore")
    elif encoding == "iso-8859-6":
        text = "".join(_ISO6_DEC.get(b, "") for b in data)
    else:
        text = data.decode("utf-8", "ignore")
    text = "".join(" " if ord(c) < 32 else c for c in text)
    return " ".join(text.split())


def encode(text: str, length: int, encoding: str = "iso-8859-6", pad: str = "nul") -> bytes:
    """بيكتب الاسم في خانة بطول ثابت من غير ما يغيّر حجم الملف."""
    if encoding == "utf-16le":
        raw = text.encode("utf-16le")[: length // 2 * 2]
        return raw + b"\x00" * (length - len(raw))
    if encoding == "iso-8859-6":
        out = bytearray()
        for ch in text:
            b = _ISO6_ENC.get(ch)
            if b is None:
                continue
            out.append(b)
            if len(out) >= length:
                break
        if pad == "tatweel" and len(out) < length:
            while len(out) < length - 1:
                out.append(0xE0)
        return bytes(out) + b"\x00" * (length - len(out))
    raw = text.encode("utf-8")[:length]
    return raw + b"\x00" * (length - len(raw))

def encode_utf8(text: str, length: int, pad: str = "tatweel") -> bytes:
    """UTF-8 في خانة بطول ثابت من غير ما يقطع حرف في النص.

    أسماء RedLine بتتخزن UTF-8 في 43 بايت وبعدها بايت صفر، والريسيفر نفسه
    بيقطع على البايت (شفنا أسماء بتنتهي بنص حرف). إحنا بنقطع على حدود الحرف
    وبعدين نحشو تطويل (D9 80) وباقي الخانة مسافات — نفس شكل الأسماء الأصلية.
    """
    out = bytearray()
    for ch in text:
        raw = ch.encode("utf-8")
        if len(out) + len(raw) > length:
            break
        out += raw
    if pad == "tatweel":
        tat = "\u0640".encode("utf-8")
        while len(out) + len(tat) <= length:
            out += tat
    while len(out) < length:
        out += b" "
    return bytes(out)
