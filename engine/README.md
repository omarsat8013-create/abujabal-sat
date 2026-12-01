# SHATER RECEIVER TOOL — المحرك V1

محرك بايثون مستقل بيقرا ملفات قنوات الرسيفرات. كل عائلة معالج = موديول لوحده،
والواجهة (ويندوز/ويب) بتتكلم مع نفس المحرك.

## التركيب

```
engine/
  core/            النموذج الموحد (Canonical Data Model) + السجل + الترميزات
    model.py       ChannelList / Satellite / Transponder / Channel
    registry.py    FamilyPlugin + Registry (detect / read / write_names)
    codec.py       ISO-8859-6 / UTF-16LE / UTF-8
  families/        عائلة لكل معالج (Plugin)
    sunplus_db15.py   SunPlus db15 — مثبتة على ملفات حقيقية
  db/
    schema.sql     18 جدول (عائلات/معالجات/موديلات/صيغ/قواعد/سجلات/نسخ/سجلات عمليات)
    database.py    إنشاء + تحديث + بذرة المعرفة المثبتة فقط
  services/
    files.py       مخزن الملفات + النسخ الاحتياطية + سجل الإصدارات
  detect/          كشف الرسيفر (V2.0): نموذج UNKNOWN-safe + طبقات نقل (ملفات/سيريال/USB/شبكة)
  ui/
    presenter.py   منطق العرض (بيتختبر من غير Qt)
    main_window.py نافذة PySide6 عربية RTL
  cli.py           probe / dump / selftest / import / history / dbcheck
  tests/           اختبارات المرحلة 1 (9 اختبارات)
```

## قواعد ثابتة في الكود

- الملف الأصلي بيتقرأ بس، ومفيش كتابة عليه أبدًا.
- أي كتابة على ملف بتحصل بعد نسخة احتياطية متسجلة في `backups`، والإصدار الجديد بيتسجل في `file_history`.
- مفيش صيغة أو معالج بيتسجل `verified=1` غير لو في ملف اختبار حقيقي.
- مفيش تخمين في تحليل الملف: لو التخطيط مش متأكد منه، بيرجع تحذير صريح.
- كل شاشة فيها شارة «متجربتش على جهاز» لحد ما يحصل اختبار على رسيفر حقيقي.

## التشغيل

```
python3 -m engine.cli probe file.bin
python3 -m engine.cli selftest dl/chan/raw
python3 -m engine.cli import file.bin --data ~/.shater
python3 -m engine.cli history --data ~/.shater
python3 -m engine.cli dbcheck --data ~/.shater
python3 -m unittest discover -s engine/tests -t .   # 16 اختبار
python3 -m engine.ui.app                          # واجهة ويندوز (محتاجة PySide6)
```

## حالة الدعم (الحقيقة مش الاسم)

| العائلة | الحالة | الملفات |
|---|---|---|
| SunPlus db15 | مقروء ومختبر | 10 ملفات كاملة + ملف عمر (2 قمر / 143 تردد / 1119 قناة) |
| SunPlus db15 Combo (نمط 112) | مقروء كامل | HSP_Combo8M: 4 أقمار / 84 من 86 تردد / 999 قناة |
| SunPlus db15 Combo (أنماط 108/148/88) | جزئي: القنوات مقروءة، الترددات لسه | DK_Combo4M, DK_Combo8M, HSP_Combo2517, PUB_V2 |
| GoldenMenu / RedLine | مش مدعوم — التحليل شغال | 3 ملفات |

التحويل بين الصيغ: **مش مدعوم** لحد ما يبقى فيه ملفين متأكدين لنفس الجهاز.
