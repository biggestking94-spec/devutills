# Devutills v1.1

واجهة منصة أدوات للمطورين باستخدام HTML وCSS وJavaScript ES Modules.

## التشغيل
افتح المجلد في VS Code أو Acode وشغّل `index.html` عبر خادم محلي يدعم ES Modules (مثل Live Server). لا تفتح الملف مباشرة عبر `file://`.

## بنية المشروع
- `index.html`: نقطة الدخول.
- `css/`: الثيمات والتصميم والاستجابة.
- `js/main.js`: تهيئة التطبيق والتنقل والبحث.
- `js/data/tools.js`: بيانات الأدوات والتصنيفات التي تظهر في الواجهة.
- `js/modules/`: وحدات عامة مثل DOM والتخزين والبحث وعرض الأداة.
- `js/tools/`: تنفيذ كل أداة في ملف JavaScript مستقل.
- `js/tools/registry.js`: سجل يربط معرف الأداة بوحدتها.

## إضافة أداة جديدة
1. أنشئ ملفاً جديداً داخل `js/tools/`، مثلاً `my-tool.js`.
2. صدّر كائناً يحتوي `id` و `mount({ root, copy })`.
3. استورد الوحدة في `js/tools/registry.js` وأضفها إلى `TOOL_MODULES`.
4. أضف بياناتها في `js/data/tools.js` مع `id` مطابقاً تماماً.
5. أضف التصنيف إذا كان جديداً داخل `CATEGORIES`.

مثال مختصر:
```js
export default {
  id: "my-tool",
  mount({ root, copy }) {
    root.innerHTML = `<button id="copy">نسخ</button>`;
    root.querySelector("#copy").addEventListener("click", () => copy("Hello"));
  }
};
```

## الأدوات المضمنة
Word Counter، Case Converter، Remove Spaces، Base64 Encoder/Decoder،
URL Encoder/Decoder، JSON Formatter/Minifier، Color Picker، Text Reverser،
HTML Escape/Unescape، Unix Timestamp.

## ملاحظات
- الوضعان الفاتح والداكن محفوظان في localStorage.
- الأدوات تعمل محلياً في المتصفح ولا تحتاج API.
- Base64 ترميز وليس تشفيراً آمناً.
