# مسار Chaquopy — تشغيل نفس محرك بايثون جوه APK

**الحالة: هيكل جاهز، ومبنيش ولا اتجرب.** البناء محتاج Android SDK + Gradle + إنترنت
لمستودعات Maven. البيئة اللي بنشتغل فيها فيها Java بس، فمفيش APK اتبني هنا.
الملف ده بيوصف بالظبط إيه اللي محتاج يتعمل على جهاز/CI فيه SDK.

## الفكرة
Chaquopy بيحط CPython جوه الـAPK، فالملفات دي بتشتغل زي ما هي من غير أي إعادة كتابة:
`engine/core` · `engine/families` · `engine/detect` · `engine/services` · `engine/db` · `engine/android_bridge.py`.
**مش بينفع** نستخدم `engine/ui` (PySide6) على أندرويد — الواجهة هناك WebView أو native.

## الخطوات على جهاز فيه SDK
1. `pip install chaquopy` مش مطلوب؛ الإضافة بتيجي من Gradle plugin:
   ```gradle
   // android/build.gradle
   plugins { id 'com.chaquo.python' version '16.0.0' apply false }
   ```
2. انسخ `android/app/build.gradle.chaquopy` فوق `android/app/build.gradle`.
3. حط كود المحرك جوه الموديول:
   ```
   android/app/src/main/python/engine/   ← نسخة من engine/ بدون ui/
   ```
   (سكريبت `tools/sync_engine_to_android.sh` بيعمل النسخة دي، وبيشيل `ui/` و`tests/`.)
4. `cd android && gradle wrapper && ./gradlew assembleRelease`
5. الناتج: `android/app/build/outputs/apk/release/app-release.apk`

## من Java/Kotlin
```java
Python py = Python.getInstance();
PyObject bridge = py.getModule("engine.android_bridge");
String json = bridge.callAttr("probe_json", bytes, "file.bin").toString();
```

## اللي لازم يتأكد بعد البناء (مش قبل)
- إن المحرك بيقرا ملف حقيقي جوه التطبيق (نفس الـ18 ملف اختبار).
- إن حجم الـAPK معقول (CPython بيضيف ~15–25 ميجا).
- إن التطبيق شغال أوفلاين تمامًا (مفيش أي طلب نت وقت القراءة).
- **مفيش أي ادعاء إن ده شغال قبل ما يتبني ويتجرب على جهاز أندرويد حقيقي.**
