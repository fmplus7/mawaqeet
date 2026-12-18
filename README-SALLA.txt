ربط فرص التبرع من متجر الجمعية على سلة
========================================
الصفحة (المشاريع) تقرأ من الدالة /api/projects التي تعمل على Netlify وتجلب المنتجات من متجر store.tec.org.sa.
المفتاح السري لا يوضع في التطبيق ولا في GitHub ولا يُرسل في أي محادثة؛ يوضع فقط في إعدادات Netlify.

1) Netlify ← Site configuration ← Environment variables ← Add a variable، أضف:
   SALLA_CLIENT_ID       = الرمز التعريفي للتطبيق
   SALLA_CLIENT_SECRET   = المفتاح السري
   SALLA_ACCESS_TOKEN    = رمز الوصول (Access Token)
   SALLA_REFRESH_TOKEN   = رمز التجديد (Refresh Token)
   (اختياري) SALLA_STORE_ID = 486941948

2) الحصول على الرمزين Access/Refresh: من بوابة الشركاء في سلة (تطبيقك الخاص) بعد تفويض المتجر
   ثم اتباع توثيق سلة: https://docs.salla.dev  (OAuth 2.0). صلاحية رمز الوصول محدودة،
   والدالة تجدّده تلقائياً وتحفظ الرموز الجديدة في Netlify Blobs.

3) بعد إضافة المتغيرات: Netlify ← Deploys ← Trigger deploy ← Clear cache and deploy site.

4) للتأكد: افتح  https://رابط-موقعك/api/projects  فيظهر JSON فيه "ok": true وقائمة items.

5) بدون مفاتيح: تحاول الدالة قراءة واجهة المتجر العامة؛ وإن لم تنجح تظهر أزرار متجر التبرعات وطلب المساعدة فقط.

ملاحظة: الدالة مكتوبة وفق توثيق سلة لكنها غير مجرَّبة على متجركم، فأرسل لي نتيجة /api/projects إن ظهر خطأ.
