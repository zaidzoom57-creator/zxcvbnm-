# تشغيل "ذرة الوزن" أونلاين مع تحليل الصور وتسجيل Google

ميزة تحليل صور الوجبات تستخدم دالة Netlify الموجودة في `netlify/functions/analyze.js` وتتصل بـ OpenRouter.

## 1. إعداد مفتاح OpenRouter
1. أنشئ مفتاح API من لوحة OpenRouter وأضف رصيدًا أو اختر نموذجًا متاحًا لحسابك.
2. في Netlify افتح: Site configuration > Environment variables.
3. أضف متغيرًا اسمه حرفيًا `OPENROUTER_API_KEY`، وضع المفتاح في خانة Value، وفعّل خيار السرية إن ظهر.
4. اترك All scopes وSame value for all deploy contexts.
5. احفظ المتغير ثم افتح Deploys > Trigger deploy > Deploy site.

النموذج الافتراضي هو `openai/gpt-4o-mini` ويدعم تحليل الصور. يمكن تغييره بإضافة متغير `OPENROUTER_MODEL` بقيمة معرّف نموذج يدعم الصور على OpenRouter.

**مهم:** لا تستخدم `ANTHROPIC_API_KEY` لهذا الإصدار؛ الدالة الآن تتوقع `OPENROUTER_API_KEY` وتتصل بواجهة OpenRouter.

## 2. إعداد تسجيل الدخول بـ Google (اختياري)
1. في Firebase Console فعّل Authentication > Sign-in method > Google.
2. في Authentication > Settings > Authorized domains أضف دومين Netlify.
3. إذا أردت قصر تحليل الصور على المستخدمين المسجلين، أضف `FIREBASE_API_KEY` في متغيرات Netlify. إذا لم تضفه، يعمل تحليل الصور دون التحقق من تسجيل الدخول، لذا راقب استهلاك رصيد OpenRouter.
4. ضع إعدادات Firebase الخاصة بتطبيق الويب في `www/config.js`.

## 3. إعادة النشر والتجربة
بعد أي تغيير في Environment variables، أعد النشر. افتح موقع Netlify، انتقل إلى تبويب الكاميرا، اختر صورة وجبة ثم اضغط "حلّل الوجبة".

## 4. تطبيق Android
في `www/config.js` اترك `API_URL` كما هو إذا كان التطبيق يعمل من نفس نطاق Netlify. إذا كان APK مستقلاً، ضع الرابط الكامل لدالة Netlify مثل:
`https://اسم-موقعك.netlify.app/.netlify/functions/analyze`
ثم أعد بناء APK.

## ملاحظات
- المفتاح يبقى على الخادم ولا يوضع داخل ملفات الواجهة أو APK.
- تقدير السعرات والوزن من الصور تقريبي وقد يخطئ، خصوصًا في حجم الحصة والزيوت والمكونات المخفية.
- يمكن إضافة الوجبات يدويًا إذا تعذر الاتصال بخدمة التحليل.
