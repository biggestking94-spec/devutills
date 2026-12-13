export const CATEGORIES = { text:"أدوات النصوص", encoding:"الترميز والتحويل", colors:"الألوان والتصميم", developer:"أدوات المطورين", design:"التصميم والوسائط", business:"أدوات الأعمال" };
export const TOOLS = [
{id:"word-counter",name:"عداد الكلمات",description:"احسب الكلمات والأحرف والأسطر في النص.",category:"text",icon:"Aa",featured:true},
{id:"case-converter",name:"تحويل حالة الأحرف",description:"حوّل النص إلى uppercase أو lowercase.",category:"text",icon:"Aa",featured:true},
{id:"remove-spaces",name:"تنظيف المسافات",description:"إزالة المسافات الزائدة وترتيب النص.",category:"text",icon:"↔",featured:true},
{id:"base64",name:"Base64 Encoder / Decoder",description:"ترميز النص وفك ترميزه باستخدام Base64.",category:"encoding",icon:"64",featured:true},
{id:"url-encoder",name:"URL Encoder",description:"ترميز النصوص لتناسب عناوين URL.",category:"encoding",icon:"％"},
{id:"json-formatter",name:"JSON Formatter",description:"تنسيق JSON والتحقق من صحته.",category:"developer",icon:"{ }",featured:true},
{id:"color-picker",name:"منتقي الألوان",description:"اختر لوناً واعرض قيم HEX وRGB.",category:"colors",icon:"◉",featured:true},
{id:"text-reverser",name:"عكس النص",description:"اعكس ترتيب أحرف النص بسرعة.",category:"text",icon:"↶"},
{id:"html-escape",name:"HTML Escape",description:"تحويل الرموز الخاصة إلى HTML entities.",category:"encoding",icon:"</>"},
{id:"timestamp",name:"Unix Timestamp",description:"تحويل الوقت إلى Unix timestamp والعكس.",category:"developer",icon:"◷"},
{id:"online-code-compiler",name:"Online Code Compiler",description:"اكتب وشغّل الأكواد البرمجية في عدة لغات واعرض المخرجات والأخطاء.",category:"developer",icon:"</>",featured:true},
{id:"website-design-explorer",name:"مستكشف تصميم الموقع",description:"حلّل صورة واجهة الموقع واستخرج الألوان والخطوط والتخطيط والعناصر.",category:"design",icon:"▧",requiresPlan:"pro"},
{id:"image-security",name:"أداة أمن الصورة",description:"افحص بيانات الصورة الوصفية وخصائص الملف محلياً.",category:"design",icon:"◈",requiresPlan:"pro"},
{id:"web-bundler",name:"مجمع ملفات ويب",description:"ادمج HTML وCSS وJavaScript في ملف HTML واحد.",category:"developer",icon:"{ }",requiresPlan:"pro"},
{id:"web-styler",name:"منسق الويب",description:"عاين صفحة HTML مع أنماط جاهزة وأنشئ ملف CSS.",category:"design",icon:"✧",requiresPlan:"pro"},
{id:"currency-converter",name:"محول العملات",description:"اعرض أسعار الصرف المرجعية وحوّل بين العملات.",category:"business",icon:"⇄",requiresPlan:"pro"},
{id:"code-translator",name:"محول اللغات البرمجية",description:"حوّل الشيفرة بين لغات برمجية مع توضيح الفروقات.",category:"developer",icon:"⇆",requiresPlan:"pro"},,{id:"code-formatter",name:"منسّق الأكواد",description:"نسّق واضغط ملفات JSON وHTML وCSS.",category:"developer",icon:"{}"},{id:"web-ui-converter",name:"محوّل واجهات الويب",description:"حوّل عناصر HTML الشائعة إلى هياكل أولية لـ Flutter وReact Native وTkinter وKivy.",category:"developer",icon:"⇄",requiresPlan:"pro"},{id:"python-app-config",name:"مجهّز تطبيقات Python",description:"أنشئ ملف Buildozer وإعدادات أولية لتجهيز مشروع Kivy لنظام Android.",category:"developer",icon:"Py",requiresPlan:"pro"},{id:"pwa-generator",name:"منشئ تطبيقات PWA",description:"ولّد manifest وservice worker ومقطع الربط لتحويل موقعك إلى تطبيق ويب قابل للتثبيت.",category:"developer",icon:"▣",requiresPlan:"pro"}];