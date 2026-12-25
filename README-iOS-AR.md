# مواقيت — مشروع iOS

هذا الفرع مخصص لتجهيز نسخة iOS ولا يغيّر فرع main.

## مصدر المشروع
حزمة المشروع الأولية متاحة من محادثة ChatGPT باسم Mawaqeet-iOS-Project.zip. بعد فك الضغط، ارفع محتويات المجلد Mawaqeet-iOS-Project إلى جذر هذا الفرع مع الحفاظ على مجلد .github.

## البناء
يتطلب Capacitor 9 Node.js 24 وXcode 27 وiOS 16 كحد أدنى. سير العمل يستخدم GitHub-hosted macOS runner. بعد اكتمال الملفات في الجذر، شغّل Build Mawaqeet iOS من تبويب Actions.

## تنبيه
الناتج الحالي من workflow هو IPA غير موقع؛ لا يمكن تثبيته حتى يوقّع بحساب Apple. لا تضع بيانات Apple ID أو مفاتيح التوقيع في المستودع.
