"""الصيغة الداخلية الموحدة (Unified Model) اللي كل العائلات بتحول إليها.

أي عائلة معالج بتقرا ملفها وترجع ChannelList، وأي واجهة (ويب/ويندوز/أندرويد)
بتشتغل على النموذج ده بس — مش على بايتات الملف.
"""
from __future__ import annotations

import json
from dataclasses import dataclass, field, asdict
from typing import Any, Dict, List, Optional


@dataclass
class SourceInfo:
    path: str = ""
    size: int = 0
    sha256: str = ""
    family: str = ""
    variant: str = ""
    confidence: float = 0.0
    warnings: List[str] = field(default_factory=list)


@dataclass
class Satellite:
    index: int
    name: str
    position_deg: Optional[float] = None
    name_offset: Optional[int] = None


@dataclass
class Transponder:
    index: int
    frequency: Optional[int] = None      # MHz
    symbol_rate: Optional[int] = None    # kSym/s
    polarity: Optional[str] = None       # 'H' / 'V'
    name: str = ""
    satellite_index: Optional[int] = None
    offset: Optional[int] = None


@dataclass
class Channel:
    index: int
    name: str
    kind: str = "tv"                     # 'tv' / 'radio'
    transponder_index: Optional[int] = None
    name_offset: Optional[int] = None
    name_length: int = 0


@dataclass
class ChannelList:
    source: SourceInfo = field(default_factory=SourceInfo)
    satellites: List[Satellite] = field(default_factory=list)
    transponders: List[Transponder] = field(default_factory=list)
    channels: List[Channel] = field(default_factory=list)
    layout: Dict[str, Any] = field(default_factory=dict)

    # --- استعلامات ---
    def tv_channels(self) -> List[Channel]:
        return [c for c in self.channels if c.kind == "tv"]

    def radio_channels(self) -> List[Channel]:
        return [c for c in self.channels if c.kind == "radio"]

    def summary(self) -> Dict[str, Any]:
        return {
            "file": self.source.path,
            "size": self.source.size,
            "family": self.source.family,
            "variant": self.source.variant,
            "confidence": round(self.source.confidence, 3),
            "satellites": len(self.satellites),
            "transponders": len(self.transponders),
            "transponders_read": sum(1 for t in self.transponders if t.frequency),
            "tv": len(self.tv_channels()),
            "radio": len(self.radio_channels()),
            "named_channels": sum(1 for c in self.channels if c.name),
            "layout": self.layout,
            "warnings": self.source.warnings,
        }

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)

    def to_json(self, indent: int = 2) -> str:
        return json.dumps(self.to_dict(), ensure_ascii=False, indent=indent)
