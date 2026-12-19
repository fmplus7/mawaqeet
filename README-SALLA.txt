ربط فرص التبرع من متجر الجمعية على سلة
========================================

الموقع المنشور: https://monumental-selkie-6e9873.netlify.app/
واجهة عرض فرص التبرع: /api/projects
عنوان استقبال تفويض سلة: https://monumental-selkie-6e9873.netlify.app/api/salla-webhook

آلية الربط
----------
عند تفويض التطبيق في سلة، يرسل حدث app.store.authorize إلى رابط الاستقبال.
يحتوي الحدث على data.access_token و data.refresh_token. تستقبل الدالة الرمزين
وتحفظهما في Netlify Blobs على الخادم، ولا ترسلهما إلى المتصفح أو تسجلهما في GitHub.

إعدادات Netlify
---------------
في Netlify افتح Site configuration ← Environment variables وأضف:

SALLA_CLIENT_ID       = معرّف التطبيق من بوابة شركاء سلة
SALLA_CLIENT_SECRET   = سر التطبيق من بوابة شركاء سلة
SALLA_WEBHOOK_SECRET  = نفس قيمة سر التحقق/Token المضبوطة في إعدادات تنبيهات التطبيق بسلة
SALLA_STORE_ID        = 486941948  (اختياري، القيمة الافتراضية لهذا المتجر)

لا تضع أي قيمة سرية في ملفات GitHub أو في التطبيق أو في المحادثات.
لا تحتاج إلى إدخال SALLA_ACCESS_TOKEN أو SALLA_REFRESH_TOKEN يدوياً بعد نجاح
حدث التفويض؛ تحفظ الدالة الرموز تلقائياً. ويستخدم SALLA_CLIENT_ID و
SALLA_CLIENT_SECRET عند تجديد رمز الوصول.

إعداد سلة
---------
في إعدادات التطبيق لدى شركاء سلة، اجعل رابط استقبال التنبيهات:
https://monumental-selkie-6e9873.netlify.app/api/salla-webhook

اترك استراتيجية الحماية Token كما هي. يجب أن يصل طلب التفويض مع ترويسة
Authorization التي تحمل قيمة Token نفسها، ويمكن أن تكون بصيغة Bearer.
لا ترسل قيمة Token إلى أي شخص.

النشر والتحقق
-------------
بعد إضافة متغيرات البيئة أو تعديلها، أعد نشر الموقع من Netlify.
اختبر واجهة المنتجات بفتح:
https://monumental-selkie-6e9873.netlify.app/api/projects

بعد تفويض التطبيق في سلة، يجب أن تستقبل الدالة الحدث وتحفظ الرموز.
الفتح المباشر لرابط webhook في المتصفح ليس اختباراً صالحاً لأنه يقبل POST فقط.
