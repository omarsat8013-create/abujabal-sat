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

    def _channel_candidates(self, data: bytes, h: Dict[str, int]):
        """كل التخطيطات الممكنة لجدول القنوات (بيت_filter بعدها بمطابقة الترددات)."""
        n = h["n"]
        out = []
        seen = set()
        for ss in (32, 36):
            for ts in (32, 36, 20, 16):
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
                        for ko in (1, 0, -1):
                            good = 0
                            for i in range(m):
                                if ko == -1:
                                    # نمط Combo: علامة 0x02 عند +2 والاسم عند +3 (نوع القناة من الهيدر)
                                    if data[start + i * cs + 2] == 2:
                                        good += 1
                                elif data[start + i * cs + ko] in (1, 2):
                                    good += 1
                            score = good / m
                            if score >= 0.95:
                                key = (ss, ts, cs, start, ko)
                                if key in seen:
                                    continue
                                seen.add(key)
                                out.append({"ss": ss, "ts": ts, "cs": cs, "start": start,
                                            "kind_off": ko, "score": score,
                                            "tail": len(data) - (start + n * cs)})
        return out

    def _find_channel_table(self, data: bytes, h: Dict[str, int]):
        cands = self._channel_candidates(data, h)
        if not cands:
            return None
        cands.sort(key=lambda c: (-c["score"], c["tail"]))
        return cands[0]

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

    def _pick_layout(self, data: bytes, h: Dict[str, int]):
        """اختيار التخطيط: أعلى مطابقة لجدول الترددات، وبعدها مطابقة الأسماء، وبعدها أقل زيادة.

        ملفات Combo بتخلي أكتر من تخطيط يعدّي فحص بايت النوع، والفيصل الحقيقي
        إن جدول الترددات يتقرا كامل — من غيره القراءة جزئية ومش بنعتبرها ناجحة.
        """
        cands = self._channel_candidates(data, h)
        if not cands:
            return None
        scored = []
        for c in cands[:24]:
            _start, _ts, _fo, _so, tp_score = self._find_tp_table(data, h, c)
            scored.append((tp_score, c["score"], -c["tail"], c))
        scored.sort(key=lambda t: (-t[0], -t[1], -t[2]))
        return scored[0][3]

    def read(self, data: bytes, path: str = "") -> Optional[ChannelList]:
        h = self._header(data)
        if not h:
            return None
        lay = self._pick_layout(data, h)
        if lay is None:
            lay = self._infer_layout(data, h)
        if lay is None:
            cl = ChannelList(source=SourceInfo(path=path, size=len(data)))
            cl.source.warnings.append(
                "الترويسة مقروءة لكن جدول القنوات ما اتطابقش: الملف ممكن يكون عائلة تانية (Combo) أو تخطيط جديد."
            )
            cl.layout = {"header": h, "matched": False}
            return cl

        enc = self._pick_encoding(data, lay, h)
        cl = ChannelList(source=SourceInfo(path=path, size=len(data)))
        cl.layout = {"header": h, "encoding": enc, "sat_record": lay["ss"], "tp_record": lay["ts"],
                     "channel_record": lay["cs"], "channel_table_start": lay["start"],
                     "match_score": round(lay["score"], 3), "tail_bytes": lay["tail"], "matched": True}

        for i in range(h["sats"]):
            off = HEADER_SIZE + i * lay["ss"]
            name, name_off = self._sat_name(data, off, lay["ss"], enc)
            cl.satellites.append(Satellite(index=i, name=name, name_offset=name_off,
                                           position_deg=self._sat_position(data, off, lay["ss"])))

        tp_start, tp_ts, fo, so, tp_score = self._find_tp_table(data, h, lay)
        cl.layout.update({"kind_offset": lay.get("kind_off", 1),
                          "tp_table_start": tp_start, "tp_freq_offset": fo,
                          "tp_sr_offset": so, "tp_match_score": round(tp_score, 3)})
        # اسم النوع: حجم السجل + تخطيط الترددات + الترميز، عشان تخطيطان بنفس حجم السجل ما يتلخبطوش
        variant = VARIANTS.get(lay["cs"], f"record-{lay['cs']}")
        if tp_ts not in (32, 36):
            variant += f"\u00b7tp{tp_ts}"
        if enc == "utf-8":
            variant += "\u00b7UTF-8"
        cl.source.variant = variant
        for i in range(h["tps"]):
            off = tp_start + i * tp_ts
            freq = sr = pol = None
            if off + so + 2 <= len(data):
                f, s = _u16(data, off + fo), _u16(data, off + so)
                if 1000 <= f <= 13000 and 1000 <= s <= 45000:
                    freq, sr = f, s
                    if so == fo + 2:  # النمط العادي: بايت الاستقطاب بعد المعدل
                        pb = data[off + fo + 6] if off + fo + 6 < len(data) else None
                        pol = "H" if pb in (1, 3) else ("V" if pb in (0, 2) else None)
            cl.transponders.append(Transponder(
                index=i, frequency=freq, symbol_rate=sr, polarity=pol,
                name=codec.decode(data[off:off + 16], "iso-8859-6"), offset=off))

        start, cs, n = lay["start"], lay["cs"], h["n"]
        ko = lay.get("kind_off", 1)
        nlen = min(cs - 4, 64) if enc == "utf-8" else 41
        for i in range(n):
            off = start + i * cs
            kind_byte = data[off + ko]
            if ko == 1 and kind_byte in (1, 2):
                # النمط العادي: بايت النوع مثبت (+1)
                kind = "radio" if kind_byte == 2 else "tv"
            else:
                # Combo: معنى بايت النوع مش متأكد منه، فبنستخدم تقسيم الهيدر
                kind = "tv" if i < h["tv"] else "radio"
            noff = self._name_offset(data, off, cs, ko, enc)
            cl.channels.append(Channel(index=i, kind=kind, name_offset=off + noff, name_length=nlen,
                                       name=codec.decode(data[off + noff: off + noff + nlen], enc)))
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

    @staticmethod
    def _pick_encoding(data: bytes, lay: Dict[str, int], h: Dict[str, int]) -> str:
        """ترميز الأسماء: UTF-8 في تخطيطات RedLine، ISO-8859-6 في الباقي.

        الفيصل نمط بايتات UTF-8 العربية (D8/D9/DA متبوعة بـ 80-BF): نمط
        مستحيل في أسماء ISO-8859-6 (مفيهاش بايتات 80-BF أصلا)، وبيشتغل حتى
        لو الريسيفر قصّ آخر حرف في الاسم الطويل، فمفيش تخمين.
        """
        start, cs, n = lay["start"], lay["cs"], h["n"]
        sample = min(n, 40)
        utf8_good = 0
        for i in range(sample):
            chunk = data[start + i * cs + 2: start + i * cs + 46]
            pairs = sum(1 for j in range(len(chunk) - 1)
                        if chunk[j] in (0xD8, 0xD9, 0xDA) and 0x80 <= chunk[j + 1] <= 0xBF)
            if pairs >= 3:
                utf8_good += 1
        return "utf-8" if sample and utf8_good >= sample * 0.8 else "iso-8859-6"

    @staticmethod
    def _name_offset(data: bytes, off: int, cs: int, kind_off: int, enc: str = "iso-8859-6") -> int:
        """مكان الاسم جوه سجل القناة: +2 في النمط العادي، +1 في Combo."""
        if kind_off == -1:      # نمط Combo: الاسم عند +3
            return 3
        deltas = (kind_off + 1, kind_off + 2) if enc == "utf-8" else (kind_off + 2, kind_off + 1)
        best, best_score = deltas[0], -1
        for delta in deltas:
            if off + delta + 41 > len(data):
                continue
            txt = codec.decode(data[off + delta: off + delta + 41], enc)
            score = sum(1 for c in txt if "\u0600" <= c <= "\u06FF" or c.isalnum())
            if score > best_score:
                best, best_score = delta, score
        return best

    def _sat_name(self, data: bytes, off: int, ss: int, enc: str = "iso-8859-6") -> Tuple[str, Optional[int]]:
        # UTF-8 (RedLine): الاسم بيبدأ عند +4 من غير بايت العلامة 0x02 اللي في ISO
        deltas = (4, 5, 6, 3, 0) if enc == "utf-8" else (5, 4, 6, 3, 0)
        for delta in deltas:
            o = off + delta
            if o >= len(data):
                continue
            cand = codec.decode(data[o:o + min(24, max(4, ss - 8))], enc)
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
        """مكان جدول الترددات + إزاحة التردد ومعدل الترميز.

        النمط العادي: التردد والمعدل متجاورين (16/18). نمط Combo: التردد عند 4
        والمعدل عند 8. بنجرّب الأزواج كلها والفيصل عدد الصفوف اللي بتقرا صح.
        """
        best = (HEADER_SIZE + h["sats"] * lay["ss"], lay["ts"], 16, 16, 0.0)
        best_gap = None
        pairs = ((16, 18), (18, 20), (14, 16), (4, 8), (4, 6), (8, 10), (12, 14), (20, 22),
                 (10, 12), (20, 24), (36, 40), (24, 28), (28, 32), (0, 2), (2, 4), (6, 8))
        for ts in (lay["ts"], 32, 36, 40, 52, 34, 20, 16):
            base = lay["start"] - h["tps"] * ts
            for d in range(-8, 41):
                start = base + d
                if start < HEADER_SIZE:
                    continue
                for fo, so in pairs:
                    if so + 2 > ts:
                        continue
                    m = min(h["tps"], 120)
                    good = 0
                    for i in range(m):
                        o = start + i * ts
                        if o + so + 2 > len(data):
                            break
                        f, sr = _u16(data, o + fo), _u16(data, o + so)
                        if 1000 <= f <= 13000 and 1000 <= sr <= 45000:
                            good += 1
                    score = good / m
                    # كسر التعادل: سجلات الترددات فيها حشو صفري، فأكتر من محاذاة
                    # بتدي نفس النتيجة — بنفضّل اللي بتنهي الجدول عند جدول القنوات بالظبط
                    gap = lay["start"] - (start + h["tps"] * ts)
                    better = score > best[4] or (
                        score == best[4] and score >= 0.95 and gap >= 0
                        and (best_gap is None or gap < best_gap))
                    if better:
                        best = (start, ts, fo, so, score)
                        best_gap = gap if gap >= 0 else best_gap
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

    ISO_NAME_LEN = 41        # تخطيطات ISO-8859-6: 41 بايت من مكان الاسم
    UTF8_NAME_LEN = 43       # RedLine: 43 بايت من مكان الاسم
    ISO_NAME_AREA_END = 44   # نهاية منطقة الاسم في السجل (غير شاملة) — ISO
    UTF8_NAME_AREA_END = 45  # نهاية منطقة الاسم في السجل (غير شاملة) — RedLine

    def name_field(self, layout: Optional[Dict] = None, name_off: int = 3) -> Tuple[int, str]:
        """(طول خانة الاسم، الترميز) للتخطيط ده من مكان الاسم الفعلي.

        الأرقام مش تخمين: في ISO أطول خانة 41 بايت (زي ما المحرك بيكتب من
        الأول)، وفي RedLine 43 بايت وبعدها بايت صفر عند +45 وبعده حقول تانية.
        بعض السجلات الاسم فيها بيبدأ عند +2 (أسماء لاتينية أو من غير علامة
        0x02)، فبناخد الطول من نهاية المنطقة مش من رقم ثابت — عشان ما نكتبش
        فوق الحقول اللي بعد الاسم.
        """
        if not layout:
            return self.ISO_NAME_LEN, "iso-8859-6"
        enc = layout.get("encoding", "iso-8859-6")
        if enc == "utf-8":
            return min(self.UTF8_NAME_LEN, self.UTF8_NAME_AREA_END - name_off), enc
        if enc == "iso-8859-6":
            return min(self.ISO_NAME_LEN, self.ISO_NAME_AREA_END - name_off), enc
        raise ValueError("الكتابة مش مدعومة على الترميز %s — محتاجة تحليل الأول." % enc)

    def write_names(self, data: bytes, edits: Dict[int, str],
                    layout: Optional[Dict] = None) -> bytes:
        """كتابة أسماء القنوات في خانتها بالظبط من غير تغيير حجم الملف.

        من غير layout: نفس السلوك القديم (41 بايت ISO-8859-6 بحشو تطويل).
        مع layout: بنجرّب مكان الاسم المعروف للتخطيط، ولو القارئ ما قراش الاسم
        زي ما اتكتب بنجرّب مكان تاني من الأماكن المثبتة، ولو كله فشل بنرفض —
        مفيش ملف بيطلع باسم مش مظبوط. البايتات اللي بعد منطقة الاسم (ومنه بايت
        الصفر في RedLine) ما بتتلمسش.
        """
        out = bytearray(data)
        start = (layout or {}).get("channel_table_start")
        cs = (layout or {}).get("channel_record")
        n = ((layout or {}).get("header") or {}).get("n")
        ko = (layout or {}).get("kind_offset", 1)
        for off, name in edits.items():
            if not layout:
                field_len, enc = self.ISO_NAME_LEN, "iso-8859-6"
                if off < 0 or off + field_len > len(out):
                    raise ValueError(f"إزاحة غير صالحة: {off}")
                out[off:off + field_len] = codec.encode(name, field_len, "iso-8859-6",
                                                        pad="tatweel")
                continue
            if not isinstance(start, int) or not isinstance(cs, int):
                raise ValueError("التخطيط ناقص (بداية الجدول أو حجم السجل) — مفيش كتابة")
            rel = off - start
            if rel < 0:
                raise ValueError("إزاحة الاسم قبل جدول القنوات: %d" % off)
            idx, name_off = divmod(rel, cs)
            if name_off not in (1, 2, 3):
                raise ValueError("إزاحة الاسم (%d) مش من الأماكن المعروفة (1 أو 2 أو 3)" % name_off)
            if isinstance(n, int) and idx >= n:
                raise ValueError("رقم القناة خارج الجدول: %d" % idx)
            rec = start + idx * cs
            cands = [2] if layout.get("encoding") == "utf-8" else [name_off, 2, 3]
            last_err = None
            for cand in dict.fromkeys(cands):
                field_len, enc = self.name_field(layout, cand)
                if field_len < 8 or cand + field_len > cs:
                    continue
                trial = bytearray(out)
                payload = (codec.encode_utf8(name, field_len) if enc == "utf-8"
                           else codec.encode(name, field_len, "iso-8859-6", pad="tatweel"))
                trial[rec + cand: rec + cand + field_len] = payload
                try:
                    self._verify_write(bytes(trial), start, cs, idx, name, enc,
                                       field_len, ko)
                except ValueError as exc:
                    last_err = exc
                    continue
                out = trial
                break
            else:
                raise last_err or ValueError("مفيش مكان آمن للكتابة في السجل ده")
        return bytes(out)

    def _verify_write(self, out: bytes, start: int, cs: int, idx: int, name: str,
                      enc: str, field_len: int, ko: int = 1) -> None:
        """بعد الكتابة: الاسم لازم يتقرا زي ما اتكتب من نفس مكان القارئ.

        لو القراءة رجعت حاجة تانية (زي ما بيحصل لو القارئ اختار إزاحة تانية)،
        بنرفض الكتابة كلها بدل ما نسيب ملف اسمه مش مظبوط على الرسيفر.
        """
        rec = start + idx * cs
        nlen = min(cs - 4, 64) if enc == "utf-8" else self.ISO_NAME_LEN
        noff = self._name_offset(out, rec, cs, ko, enc)
        got = codec.decode(out[rec + noff: rec + noff + nlen], enc)
        payload = (codec.encode_utf8(name, field_len) if enc == "utf-8"
                   else codec.encode(name, field_len, "iso-8859-6", pad="tatweel"))
        want = codec.decode(payload, enc)
        if got.rstrip("\u0640 ") != want.rstrip("\u0640 "):
            raise ValueError("الكتابة مش آمنة على السجل ده: القارئ بيقرا الاسم "
                             "'%s' مش '%s'" % (got, want))


class SunPlusSipsata(FamilyPlugin):
    """GoldenMenu (SIPSATA) — نفس جسم db15 بترويسة 32 بايت مضغوطة.

    الترويسة: "0\\0IS" + طول الجسم u32 @4 + 6 بايت + "SIPSATA\\0" @14
    + أقمار u8 @0x17 + ترددات/تلفزيون/راديو u16 @0x18/0x1A/0x1C.
    الجسم من بايت 32 مطابق لبنية db15 (مثبت بالمقارنة مع PUB_V2 بايت-ببايت)،
    فبنبني ترويسة db15 صناعية ونقرا بالمحرك الأساسي ونرجّع الإزاحات +8.
    """
    id = "sunplus.sipsata"
    label = "SunPlus GoldenMenu (SIPSATA)"
    processor = "SunPlus / GX / Montage (SIPSATA)"

    MAGIC = b"0\x00IS"
    TAG = b"SIPSATA\x00"
    HEADER_SIZE = 32

    def _header(self, data: bytes) -> Optional[Dict[str, int]]:
        if len(data) < 64 or data[:4] != self.MAGIC or data[14:22] != self.TAG:
            return None
        if _u32(data, 4) != len(data) - self.HEADER_SIZE:
            return None
        sats = data[0x17]
        tps, tv, radio = _u16(data, 0x18), _u16(data, 0x1A), _u16(data, 0x1C)
        if not (0 < sats < 300 and 0 < tps < 4000 and 0 <= tv < 20000 and 0 <= radio < 20000):
            return None
        if tv + radio <= 0:
            return None
        return {"tps": tps, "tv": tv, "radio": radio, "sats": sats}

    def _rebase(self, data: bytes, h: Dict[str, int]) -> bytes:
        return (b"db15" + struct.pack("<H", 0x153) + b"\x00\x00"
                + struct.pack("<IIII", h["tps"], h["tv"], h["radio"], h["sats"])
                + data[self.HEADER_SIZE:])

    def name_field(self, layout: Optional[Dict] = None, name_off: int = 3) -> Tuple[int, str]:
        """نفس قواعد db15 — الإزاحات هنا في ملف SIPSATA مطلقة (+32 مش +24)."""
        return SunPlusDB15().name_field(layout, name_off)

    def write_names(self, data: bytes, edits: Dict[int, str],
                    layout: Optional[Dict] = None) -> bytes:
        """الكتابة على جسم GoldenMenu: نفس خانة db15، والترويسة 32 بايت ما بتتلمسش."""
        return SunPlusDB15().write_names(data, edits, layout)

    def detect(self, data: bytes) -> float:
        h = self._header(data)
        if not h:
            return 0.0
        inner = SunPlusDB15()
        synth = self._rebase(data, h)
        ih = inner._header(synth)
        if ih and inner._find_channel_table(synth, ih) is not None:
            return 0.97
        return 0.6

    def read(self, data: bytes, path: str = "") -> Optional[ChannelList]:
        h = self._header(data)
        if not h:
            return None
        cl = SunPlusDB15().read(self._rebase(data, h), path)
        if cl is None:
            return None
        shift = self.HEADER_SIZE - HEADER_SIZE
        for c in cl.channels:
            if c.name_offset is not None:
                c.name_offset += shift
        for t in cl.transponders:
            if t.offset is not None:
                t.offset += shift
        for s in cl.satellites:
            if s.name_offset is not None:
                s.name_offset += shift
        for k in ("channel_table_start", "tp_table_start"):
            if isinstance(cl.layout.get(k), int):
                cl.layout[k] += shift
        cl.source.size = len(data)
        cl.source.variant = "GoldenMenu-V1 (SIPSATA)"
        cl.layout["wrapper"] = "sipsata-32"
        return cl


registry.register(SunPlusDB15())
registry.register(SunPlusSipsata())
