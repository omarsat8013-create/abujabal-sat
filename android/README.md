# SHATER RECEIVER TOOL — هيكل أندرويد

هيكل مشروع أندرويد (WebView) بيفتح نفس واجهة الويب اللي شغالة على GitHub Pages،
وبيجهّز مكان للمحرك بعدين.

## الصدق أولًا
- المشروع ده **هيكل**، مش مبني ولا متجرب في الجلسة دي.
- الـ APK اللي بيتبعت لعمر حاليًا مبني من مسار تاني (webview wrapper موجود في `dl/`)،
  والهيكل ده هو الأساس للمرحلة 10.
- مفيش أي ادعاء إن المحرك (بايثون) شغال جوه أندرويد. لو هنحتاجه جوّه، الخيارات
  مكتوبة تحت ومحتاجة قرار.

## الملفات
```
android/
├── settings.gradle
├── build.gradle
├── gradle.properties
└── app/
    ├── build.gradle
    └── src/main/
        ├── AndroidManifest.xml
        ├── java/sat/abujabal/receiver/MainActivity.java
        └── res/values/strings.xml
```

## البناء (على جهاز فيه Android SDK)
```
cd android && ./gradlew assembleDebug
```
محتاج Gradle wrapper (`gradle wrapper`) و Android SDK، ومفيش هنا.

## قرار معماري لسه مفتوح
تشغيل المحرك (بايثون) جوه أندرويد:
1. **WebView + خادم محلي** — نفس منطق الويب، والمحرك يفضل على السيرفر (الأسهل، والأبطأ).
2. **Chaquo/BeeWare** — بايثون جوه التطبيق (أكبر حجمًا، وأعقد في البناء).
3. **إعادة كتابة المحرك في Dart/Kotlin** — أسوأ من ناحية الصيانة (منطق مكرر).
التوصية: (1) للمرحلة 10، والقرار لعمر قبل ما نبدأ.

## بناء APK على CI (مسار Chaquopy)
فيه workflow جاهز: `.github/workflows/android-apk.yml` — بيثبت Android SDK، بينسخ المحرك
بالسكريبت، بيبني `assembleRelease` ويرفع الـAPK كـartifact.
**ما اشتغلش ولا مرة من عندنا** (مفيش SDK في بيئتنا)، فلازم يتشغّل يدويًا أول مرة
(`workflow_dispatch`) ونتأكد من الناتج قبل أي كلام عن APK شغال.
