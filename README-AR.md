# ذرة الوزن — دليل النشر

## محتويات الحزمة
- `www/` التطبيق (صفحة + PWA + أيقونات)
- `server/server.js` خادم تحليل صور الوجبات عبر OpenRouter (اختياري لكن لازم لميزة الكاميرا)
- `capacitor.config.json` و `package.json` لتحويله إلى تطبيق أندرويد/آيفون
- `firestore.rules` قواعد أمان قاعدة البيانات
- `PRIVACY-AR.md` سياسة خصوصية جاهزة للتعديل
- `www/icons/store-icon-1024.png` أيقونة المتجر

## الخطوة 1: خادم تحليل الصور
1. احصل على مفتاح API من OpenRouter.
2. انشر `server/server.js` على أي استضافة Node (Render أو Railway أو VPS).
3. اضبط المتغير `OPENROUTER_API_KEY` (ويمكن ضبط `OPENROUTER_MODEL` اختياريًا).
4. افتح `www/index.html` وضع رابط الخادم في `API_URL`، مثال `https://your-server.com/analyze`.
بدون هذه الخطوة يعمل كل شيء ما عدا التحليل بالكاميرا (تبقى الإضافة اليدوية).

## تسجيل الدخول بـ Google والمزامنة (Firebase)
1. أنشئ مشروعًا في console.firebase.google.com (مجاني للبداية).
2. Authentication > Sign-in method > فعّل **Google**.
3. Firestore Database > Create database، ثم افتح Rules والصق محتوى `firestore.rules` ثم Publish.
4. Project settings > Your apps > Web، وانسخ القيم (apiKey, authDomain, projectId, appId) إلى `FIREBASE_CONFIG` في أعلى سكربت `www/index.html`.
5. Authentication > Settings > Authorized domains: أضف دومين استضافتك (مثل `yourapp.netlify.app`).
بعدها يظهر زر "دخول بحساب Google" في أعلى التطبيق، ويتزامن النظام والسجل والوزن بين أجهزة المستخدم. بدون ملء الإعدادات يختفي الزر ويعمل التطبيق محليًا.

**مهم للأندرويد/الآيفون عبر Capacitor:** نافذة Google المنبثقة لا تعمل داخل التطبيق الأصلي. استخدم إضافة `@capacitor-firebase/authentication` (وأضف بصمة SHA-1 في Firebase للأندرويد). أسهل بداية: انشر نسخة الويب وثبّتها كـ PWA.

## الخطوة 2أ: نشره كتطبيق ويب (بدون متاجر)
ارفع مجلد `www` على أي استضافة HTTPS (Netlify أو GitHub Pages). يفتح الرابط على الجوال ثم "إضافة إلى الشاشة الرئيسية".

## الخطوة 2ب: أندرويد (Google Play)
```
npm install
npx cap add android
npx cap sync
npx cap open android      # يفتح Android Studio
```
من Android Studio: Build > Generate Signed Bundle (AAB) ثم ارفعه في Google Play Console. تحتاج حساب مطوّر (رسم مرة واحدة)، وسياسة الخصوصية، وصور شاشة. استبدل الأيقونة الافتراضية بـ `icons/store-icon-1024.png` عبر Image Asset.
لتوزيع APK بدون المتجر: Build > Build APK ثم أرسل الملف مباشرة.

## الخطوة 2ج: آيفون (App Store)
تحتاج جهاز Mac وحساب Apple Developer (رسم سنوي):
```
npx cap add ios && npx cap sync && npx cap open ios
```
ثم Archive ورفع عبر Xcode إلى App Store Connect. للتوزيع الخاص استخدم TestFlight.

## قبل النشر
- عدّل `PRIVACY-AR.md` ببريد التواصل واستضفه على رابط عام.
- التطبيق تثقيفي وليس جهازًا طبيًا؛ أبقِ التنبيه الموجود أسفل الصفحة.
- إذا كان المستخدمون طلابًا دون 18 فراجع شروط المتاجر الخاصة بالقاصرين وبيانات الصحة.
- تأكد أن إعادة استخدام شعار المدرسة مصرّح بها من إدارتها.
