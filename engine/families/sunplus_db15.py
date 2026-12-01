"""عائلة SunPlus db15 — المحرك المثبت على ملفات حقيقية.

البنية المؤكدة بالبايت (بتتحقق لكل ملف، مش ثابتة):
  ترويسة 24 بايت: "db15" + كلمة 0x153 + عدد الترددات@8 + تلفزيون@12 + راديو@16 + أقمار@20
  جدول أقمار: سجلات 32 أو 36 بايت، الاسم 20 بايت عند +5 (ISO-8859-6)
  جدول ترددات: سجلات 32 أو 36 بايت، التردد u16 عند +16، الترميز u16 عند +18، الاستقطاب +24
  جدول قنوات: سجل 88/92/96/100/104 بايت، النوع@+1 (1 تلفزيون، 2 راديو)، الاسم 41 بايت عند +3

أحجام السجل وبداية الجداول بتتحدد بالتحقق من بايت النوع (>= 0.95) ومن حساب
طول الملف — أي ملف مايتطابقش بيرجع None مع سبب، مش تخمين.
"""
from __future__ import annotations

import struct
from typing import Dict, List, Optional, Tuple

from ..core import codec
from ..core.model import Channel, ChannelList, Satellite, SourceInfo, Transponder
from ..core.registry import FamilyPlugin, registry

HEADER_SIZE = 24
MAGIC = b"db15"
VARIANTS = {88: "Legacy-88", 92: "Normal", 96: "Multistream-V1", 100: "Multistream-V2", 104: "Multistream-V3"}


def _u16(b: bytes, o: int) -> int:
    return struct.unpack_from("<H", b, o)[0]


def _u32(b: bytes, o: int) -> int:
    return struct.unpack_from("<I", b, o)[0]


class SunPlusDB15(FamilyPlugin):
    id = "sunplus.db15"
    label = "SunPlus db15 (Normal / Multistream)"
    processor = "SunPlus / GX / Montage (db15S)"

    def detect(self, data: bytes) -> float:
        if len(data) < 128 or data[:4] != MAGIC:
            return 0.0
        h = self._header(data)
        if not h:
            return 0.0
        if self._find_channel_table(data, h) is not None:
            return 0.97
        return 0.55

    def _header(self, data: bytes) -> Optional[Dict[str, int]]:
        tps, tv, radio, sats = _u32(data, 8), _u32(data, 12), _u32(data, 16), _u32(data, 20)
        if not (0 < sats < 300 and 0 < tps < 4000 and 0 <= tv < 20000 and 0 <= radio < 20000):
            return None
        if tv + radio <= 0:
            return None
        return {"tps": tps, "tv": tv, "radio": radio, "sats": sats, "n": tv + radio}

    def _find_channel_table(self, data: bytes, h: Dict[str, int]):
        n = h["n"]
        best = None
        for ss in (32, 36):
            for ts in (32, 36):
                base = HEADER_SIZE + h["sats"] * ss + h["tps"] * ts
                if base >= len(data):
                    continue
                for cs in range(40, 241):
                    if base + n * cs > len(data):
                        break
                    for ph in range(min(cs - 1, 160) + 1):
                        start = base + ph
                        if start + n * cs > len(data):
                            break
                        m = min(n, 80)
                        good = 0
                        for i in range(m):
                            if data[start + i * cs + 1] in (1, 2):
                                good += 1
                        score = good / m
                        if score >= 0.95:
                            cand = {"ss": ss, "ts": ts, "cs": cs, "start": start,
                                    "score": score, "tail": len(data) - (start + n * cs)}
                            if best is None or score > best["score"] or (
                                score == best["score"] and cand["tail"] < best["tail"]):
                                best = cand
        return best

    @staticmethod
    def _name_runs(data: bytes):
        """كل مقاطع الأسماء العربية بطول >= 6 — أساس استنتاج التخطيط."""
        runs = []
        i, ln = 0, len(data)
        while i < ln - 6:
            j = i
            chars = 0
            arabic = False
            while j < ln and (0x20 <= data[j] <= 0x7E or 0xC1 <= data[j] <= 0xDA or 0xE0 <= data[j] <= 0xFA):
                if 0xC1 <= data[j] <= 0xDA or 0xE0 <= data[j] <= 0xFA:
                    arabic = True
                chars += 1
                j += 1
            if chars >= 6 and arabic:
                runs.append((i, chars))
                i = j
            else:
                i += 1
        return runs

    def _infer_layout(self, data: bytes, h: Dict[str, int]):
        """استنتاج تخطيط جدول القنوات من مسافات الأسماء نفسها.

        لما بايت النوع مايتطابقش (ملفات Combo)، بناخد المسافة الأغلب بين
        الأسماء المتتالية كحجم سجل، وبداية الجدول من أول اسم قناة، وبنتحقق
        من الحساب على طول الملف — لو ما اتطابقش بنرفض، مش بنخمن.
        """
        n = h["n"]
        runs = self._name_runs(data)
        if len(runs) < 50:
            return None
        gaps: Dict[int, int] = {}
        for k in range(len(runs) - 1):
            g = runs[k + 1][0] - runs[k][0]
            gaps[g] = gaps.get(g, 0) + 1
        for cs, cnt in sorted(gaps.items(), key=lambda kv: -kv[1])[:5]:
            if not (40 <= cs <= 240) or cnt < 40:
                continue
            for off0, _ in runs:
                start = off0 - 3
                if start < HEADER_SIZE:
                    continue
                aligned = sum(1 for o, _l in runs if (o - 3 - start) % cs == 0)
                if aligned < 40:
                    continue
                tail = len(data) - (start + n * cs)
                if 0 <= tail <= 256:
                    return {"ss": 32, "ts": 32, "cs": cs, "start": start,
                            "score": round(aligned / max(1, len(runs)), 3), "tail": tail,
                            "inferred": True}
        return None

    def read(self, data: bytes, path: str = "") -> Optional[ChannelList]:
        h = self._header(data)
        if not h:
            return None
        lay = self._find_channel_table(data, h)
        if lay is None:
            lay = self._infer_layout(data, h)
        if lay is None:
            cl = ChannelList(source=SourceInfo(path=path, size=len(data)))
            cl.source.warnings.append(
                "الترويسة مقروءة لكن جدول القنوات ما اتطابقش: الملف ممكن يكون عائلة تانية (Combo) أو تخطيط جديد."
            )
            cl.layout = {"header": h, "matched": False}
            return cl

        cl = ChannelList(source=SourceInfo(path=path, size=len(data)))
        cl.source.variant = VARIANTS.get(lay["cs"], f"record-{lay['cs']}")
        cl.layout = {"header": h, "sat_record": lay["ss"], "tp_record": lay["ts"],
                     "channel_record": lay["cs"], "channel_table_start": lay["start"],
                     "match_score": round(lay["score"], 3), "tail_bytes": lay["tail"], "matched": True}

        for i in range(h["sats"]):
            off = HEADER_SIZE + i * lay["ss"]
            name, name_off = self._sat_name(data, off, lay["ss"])
            cl.satellites.append(Satellite(index=i, name=name, name_offset=name_off,
                                           position_deg=self._sat_position(data, off, lay["ss"])))

        tp_start, tp_ts, fo, tp_score = self._find_tp_table(data, h, lay)
        cl.layout.update({"tp_table_start": tp_start, "tp_freq_offset": fo,
                          "tp_match_score": round(tp_score, 3)})
        for i in range(h["tps"]):
            off = tp_start + i * tp_ts
            freq = sr = pol = None
            if off + fo + 4 <= len(data):
                f, s = _u16(data, off + fo), _u16(data, off + fo + 2)
                if 1000 <= f <= 13000 and 1000 <= s <= 45000:
                    freq, sr = f, s
                    pb = data[off + fo + 6] if off + fo + 6 < len(data) else None
                    pol = "H" if pb in (1, 3) else ("V" if pb in (0, 2) else None)
            cl.transponders.append(Transponder(
                index=i, frequency=freq, symbol_rate=sr, polarity=pol,
                name=codec.decode(data[off:off + 16], "iso-8859-6"), offset=off))

        start, cs, n = lay["start"], lay["cs"], h["n"]
        for i in range(n):
            off = start + i * cs
            kind_byte = data[off + 1]
            if kind_byte in (1, 2):
                kind = "radio" if kind_byte == 2 else "tv"
            else:
                kind = "tv" if i < h["tv"] else "radio"
            cl.channels.append(Channel(index=i, kind=kind, name_offset=off + 3, name_length=41,
                                       name=codec.decode(data[off + 3: off + 3 + 41], "iso-8859-6")))
        # التحقق النهائي: القراءة ما تتقبلش كـ"ناجحة" غير لو الترددات والأسماء اتقرت
        tp_ok = sum(1 for t in cl.transponders if t.frequency)
        named = sum(1 for c in cl.channels if c.name)
        if h["tps"] and tp_ok < h["tps"] * 0.5:
            cl.source.warnings.append(
                f"جدول الترددات ما اتطابقش ({tp_ok} من {h['tps']}) — القراءة جزئية، محتاج تحليل تخطيط."
            )
            cl.layout["matched"] = False
        if cl.channels and named < len(cl.channels) * 0.5:
            cl.source.warnings.append(f"أسماء القنوات ناقصة ({named} من {len(cl.channels)}).")
            cl.layout["matched"] = False
        return cl

    def _sat_name(self, data: bytes, off: int, ss: int) -> Tuple[str, Optional[int]]:
        for delta in (5, 4, 6, 3, 0):
            o = off + delta
            if o >= len(data):
                continue
            cand = codec.decode(data[o:o + min(24, max(4, ss - 8))], "iso-8859-6")
            if sum(1 for c in cand if c.isalpha()) >= 3:
                if any("\u0600" <= c <= "\u06FF" for c in cand):
                    cand = cand.rstrip("0123456789").strip()
                return cand, o
        return "", None

    def _sat_position(self, data: bytes, off: int, ss: int) -> Optional[float]:
        for k in range(max(0, ss - 14), ss - 2):
            if off + k + 2 > len(data):
                break
            v = _u16(data, off + k)
            if 100 <= v <= 3600:
                return round(v / 10.0, 1)
        return None

    def _find_tp_table(self, data: bytes, h: Dict[str, int], lay: Dict[str, int]):
        best = (HEADER_SIZE + h["sats"] * lay["ss"], lay["ts"], 16, 0.0)
        for ts in (lay["ts"], 32, 36):
            base = lay["start"] - h["tps"] * ts
            for d in range(0, 41):
                start = base - d
                if start < HEADER_SIZE:
                    continue
                for fo in (16, 18, 14, 20, 12, 22, 10, 24):
                    if fo + 4 > ts:
                        continue
                    m = min(h["tps"], 120)
                    good = 0
                    for i in range(m):
                        o = start + i * ts
                        if o + fo + 4 > len(data):
                            break
                        f, s = _u16(data, o + fo), _u16(data, o + fo + 2)
                        if 1000 <= f <= 13000 and 1000 <= s <= 45000:
                            good += 1
                    score = good / m
                    if score > best[3]:
                        best = (start, ts, fo, score)
        return best

    @staticmethod
    def _sanity(cl: ChannelList) -> List[str]:
        warn = []
        named = sum(1 for c in cl.channels if c.name)
        if cl.channels and named < len(cl.channels) * 0.5:
            warn.append(f"أسماء القنوات ناقصة: {named} من {len(cl.channels)} بس مقروءة.")
        if cl.transponders and not any(t.frequency for t in cl.transponders):
            warn.append("الترددات ما اتقرتش: جدول الترددات ما اتطابقش في الملف ده.")
        return warn

    def write_names(self, data: bytes, edits: Dict[int, str]) -> bytes:
        out = bytearray(data)
        for off, name in edits.items():
            if off < 0 or off + 41 > len(out):
                raise ValueError(f"إزاحة غير صالحة: {off}")
            out[off:off + 41] = codec.encode(name, 41, "iso-8859-6", pad="tatweel")
        return bytes(out)


registry.register(SunPlusDB15())
