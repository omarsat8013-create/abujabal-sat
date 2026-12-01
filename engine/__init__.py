"""SHATER RECEIVER TOOL — محرك قراءة/كتابة ملفات الرسيفرات.

V1: النواة + عائلة SunPlus db15 (المثبتة على ملفات حقيقية) + هيكل Plugins.
كل عائلة معالج = موديول مستقل، وبتتسجل من غير ما تلمس باقي العائلات.
"""
__version__ = "0.1.0"

from . import core  # noqa: F401
from . import families  # noqa: F401  (تسجيل العائلات)
