# Devutills v1.2

واجهة منصة أدوات للمطورين باستخدام HTML وCSS وJavaScript ES Modules، مع بداية بنية SaaS قابلة للتوسع.

## تشغيل الواجهة الحالية
افتح المجلد في VS Code أو Acode وشغّل `index.html` عبر خادم محلي يدعم ES Modules (مثل Live Server). لا تفتح الملف مباشرة عبر `file://`.

## بنية المشروع الحالية
- `index.html`: نقطة الدخول.
- `css/`: الثيمات والتصميم والاستجابة.
- `js/main.js`: تهيئة التطبيق والتنقل والبحث.
- `js/data/tools.js`: بيانات الأدوات والتصنيفات.
- `js/modules/`: وحدات DOM والتخزين والبحث وعرض الأدوات.
- `js/tools/`: تنفيذ كل أداة في ملف مستقل.
- `platform/worker/`: واجهة Cloudflare Worker الأولية.
- `platform/database/schema.sql`: مخطط قاعدة بيانات Supabase وسياسات RLS.

## بنية SaaS الأولية
راجع [platform/README.md](platform/README.md) لمعرفة تشغيل API وإعداد قاعدة البيانات.

المسارات المتاحة حالياً:
- `GET /api/health`
- `GET /api/plans`

الخطط المدفوعة غير مفعلة بعد. لا توجد حالياً مصادقة مستخدمين أو معالجة مدفوعات في الإنتاج.

## إضافة أداة جديدة
1. أنشئ ملفاً جديداً داخل `js/tools/`.
2. صدّر كائناً يحتوي `id` و `mount({ root, copy })`.
3. استورد الوحدة في `js/tools/registry.js` وأضفها إلى `TOOL_MODULES`.
4. أضف بياناتها في `js/data/tools.js` مع `id` مطابقاً تماماً.

## الأدوات المضمنة
Word Counter، Case Converter، Remove Spaces، Base64 Encoder/Decoder، URL Encoder/Decoder، JSON Formatter/Minifier، Color Picker، Text Reverser، HTML Escape/Unescape، Unix Timestamp.

## ملاحظات
- الوضعان الفاتح والداكن محفوظان في localStorage.
- الأدوات الحالية تعمل محلياً في المتصفح ولا تحتاج API.
- Base64 ترميز وليس تشفيراً آمناً.
