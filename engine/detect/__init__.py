"""كشف الرسيفر الذكي (V2.0) — هيكل بس، ومفيش أي ادعاء اتصال بجهاز حقيقي.

قواعد مثبتة في الكود:
- أي حقل مش متأكد منه = UNKNOWN (None)، مفيش تخمين.
- مفيش VERIFIED من غير تطابق hardware ID في قاعدة الأجهزة.
- مفيش كتابة على جهاز من غير تحقق هوية + توافق + نسخة احتياطية + موافقة صريحة.
"""
from .model import Confidence, DeviceIdentity, DetectionResult, PortInfo
from .detector import DetectionEngine, detect

__all__ = ["Confidence", "DeviceIdentity", "DetectionResult", "PortInfo",
           "DetectionEngine", "detect"]
