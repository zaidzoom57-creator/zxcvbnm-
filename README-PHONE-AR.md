# تحويل "ذرة الوزن" إلى تطبيق أندرويد (APK) بدون Android Studio

الفكرة: ترفع هذا المجلد على GitHub، وGitHub يبني لك ملف APK مجانًا في السحابة. تنزّل الملف وتثبّته على جوالك أو ترسله لغيرك.

## 1) الرفع
1. أنشئ حسابًا على github.com ثم مستودعًا جديدًا (Private يكفي).
2. ارفع كل محتويات هذا المجلد (بما فيها المجلد المخفي `.github`) على الفرع `main`.

## 2) تشغيل البناء
تبويب **Actions** > **Build Android APK** > **Run workflow**. بعد 5–10 دقائق ينزّل لك من صفحة التشغيل ملف **dharrat-alwazn-apk** (بداخله `app-debug.apk`).

## 3) التثبيت على الجوال
أرسل الـ APK لجوالك وافتحه، وفعّل "السماح بالتثبيت من هذا المصدر" عندما يُطلب. التطبيق يعمل بدون إنترنت (عدا تحليل الصور والمزامنة).

## 4) تفعيل دخول Google داخل التطبيق (اختياري)
1. أكمل خطوات Firebase في `README-AR.md` (مشروع + Google + Firestore + `FIREBASE_CONFIG`).
2. ولّد مفتاح توقيع ثابت على جهازك (مرة واحدة، يلزمك Java):
```
keytool -genkey -v -keystore debug.keystore -storepass android -alias androiddebugkey -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US"
keytool -list -v -keystore debug.keystore -storepass android | grep SHA1
```
3. في Firebase: Project settings > Your apps > **Add app > Android** باسم الحزمة `com.almansour.dharratalwazn` وألصق بصمة SHA1، ثم نزّل `google-services.json`.
4. في GitHub: Settings > Secrets and variables > Actions، أضف:
   - `GOOGLE_SERVICES_JSON_B64` = محتوى google-services.json بصيغة base64 (`base64 -w0 google-services.json`)
   - `DEBUG_KEYSTORE_B64` = `base64 -w0 debug.keystore`
5. أعد تشغيل البناء. المفتاح الثابت يضمن بقاء البصمة نفسها في كل بناء.

## 5) النشر على Google Play لاحقًا
الـ APK أعلاه للتجربة والتوزيع المباشر. للمتجر تحتاج حساب مطوّر وملف AAB موقّع بمفتاح إصدار (release keystore) خاص بك، وسياسة الخصوصية `PRIVACY-AR.md`، وإضافة بصمة SHA-1 الخاصة بمفتاح الإصدار إلى Firebase.

## ملاحظات
- لم أستطع بناء الـ APK هنا (بيئتي بدون إنترنت أو Android SDK)، لذلك البناء السحابي هو الطريق الأبسط. إن ظهر خطأ في Actions أرسله لي وأصلحه.
- الكاميرا تعمل عبر زر اختيار الصورة وتطلب إذن الكاميرا عند أول استخدام.
- للآيفون يلزم جهاز Mac وحساب Apple Developer: `npx cap add ios`.
