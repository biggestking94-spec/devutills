const dict={"الرئيسية":"Home","جميع الأدوات":"All tools","لوحة المستخدم":"Dashboard","أدوات النصوص":"Text tools","الترميز والتحويل":"Encoding","الألوان والتصميم":"Colors & design","أدوات المطورين":"Developer tools","تسجيل الدخول":"Sign in","ابحث عن أداة...":"Search tools...","كل أدواتك البرمجية،":"Your developer tools,","في مساحة واحدة.":"in one workspace.","مجموعة عملية من الأدوات التي تساعدك على الكتابة والتحويل والتنسيق وإنجاز مهام التطوير بسرعة.":"A practical toolkit to write, convert, format, and build faster.","استكشف الأدوات":"Explore tools","ابدأ من هنا":"Get started","عرض كل الأدوات ←":"View all tools ←","تصفح حسب التصنيف":"Browse categories","اختر الأداة المناسبة لمهمتك وابدأ العمل مباشرة.":"Choose a tool and start working.","الكل":"All","النصوص":"Text","الترميز":"Encoding","الألوان":"Colors","المطورين":"Developers","التصميم والوسائط":"Design & media","الأعمال":"Business","العودة إلى الأدوات":"Back to tools","اسم المشروع":"Project name","حفظ الأداة كمشروع":"Save tool as project","مساحة المطور":"Developer workspace","أدواتك اليومية في مكان واحد.":"Your daily tools in one place.","اسأل المساعد":"Ask assistant","اسأل عن Devutills وأدواتها...":"Ask about Devutills and its tools...","مساعد ذكي للإجابة عن أسئلتك حول المنصة فقط.":"AI assistant for questions about this platform only."};
const navEn={"home":"Home","all-tools":"All tools","dashboard":"Dashboard","text":"Text tools","encoding":"Encoding","colors":"Colors & design","developer":"Developer tools"};
let locale=localStorage.getItem("devutills_locale")||"ar";
export function getLocale(){return locale;}
export function initI18n(){
 const btn=document.getElementById("languageToggle");
 function apply(){
  const en=locale==="en";document.documentElement.lang=locale;document.documentElement.dir=en?"ltr":"rtl";
  document.querySelectorAll("[data-i18n]").forEach(n=>{const key=n.dataset.i18n;n.textContent=en?(dict[key]||key):key;});
  document.querySelectorAll(".nav-link").forEach(n=>{const key=n.dataset.view||n.dataset.category;if(!key)return;const text=navEn[key];const node=[...n.childNodes].find(x=>x.nodeType===3&&x.textContent.trim());if(node)node.textContent=" "+(en?(text||key):({"home":"الرئيسية","all-tools":"جميع الأدوات","dashboard":"لوحة المستخدم","text":"أدوات النصوص","encoding":"الترميز والتحويل","colors":"الألوان والتصميم","developer":"أدوات المطورين"}[key]||key));});
  const hero=document.querySelector(".hero h1");if(hero)hero.innerHTML=en?"Your developer tools,<br><em>in one workspace.</em>":"كل أدواتك البرمجية،<br><em>في مساحة واحدة.</em>";
  const heroP=document.querySelector(".hero-copy p");if(heroP)heroP.textContent=en?dict["مجموعة عملية من الأدوات التي تساعدك على الكتابة والتحويل والتنسيق وإنجاز مهام التطوير بسرعة."]:"مجموعة عملية من الأدوات التي تساعدك على الكتابة والتحويل والتنسيق وإنجاز مهام التطوير بسرعة.";
  const primary=document.querySelector(".hero-copy .primary-button");if(primary){const n=[...primary.childNodes].find(x=>x.nodeType===3);if(n)n.textContent=en?"Explore tools ":"استكشف الأدوات ";}
  const headings=[...document.querySelectorAll(".section-heading h2")];const ar=["ابدأ من هنا","تصفح حسب التصنيف"];const enH=["Get started","Browse categories"];headings.forEach((n,i)=>n.textContent=en?(enH[i]||n.textContent):(ar[i]||n.textContent));
  document.querySelectorAll(".filter-chip").forEach(n=>{const arText=n.dataset.filter==="all"?"الكل":n.dataset.filter==="text"?"النصوص":n.dataset.filter==="encoding"?"الترميز":n.dataset.filter==="colors"?"الألوان":n.dataset.filter==="developer"?"المطورين":n.dataset.filter==="design"?"التصميم والوسائط":"الأعمال";n.textContent=en?(dict[arText]||arText):arText;});
  document.querySelectorAll(".category-card").forEach((n,i)=>{const a=["أدوات النصوص","الترميز والتحويل","الألوان والتصميم","أدوات المطورين"],b=["Text tools","Encoding","Colors & design","Developer tools"];const title=n.querySelector("strong");if(title)title.textContent=en?b[i]:a[i];});
  const current=document.getElementById("currentSection");if(current&&en){const view=document.querySelector(".page-view:not(.hidden)")?.id;current.textContent=view==="toolsView"?"All tools":view==="dashboardView"?"Dashboard":view==="homeView"?"Home":current.textContent;}
  const toolsTitle=document.getElementById("toolsTitle");if(toolsTitle&&en)toolsTitle.textContent="All tools";
  const toolsDescription=document.getElementById("toolsDescription");if(toolsDescription&&en)toolsDescription.textContent="Choose a tool and start working.";
  const search=document.getElementById("globalSearch");if(search)search.placeholder=en?"Search tools...":"ابحث عن أداة...";
  const ask=document.getElementById("platformAsk");if(ask)ask.placeholder=en?"Ask about Devutills and its tools...":"اسأل عن Devutills وأدواتها...";
  const askBtn=document.querySelector("#platformAskForm button");if(askBtn)askBtn.textContent=en?"Ask assistant":"اسأل المساعد";
  const auth=document.getElementById("authOpen");if(auth)auth.textContent=auth.dataset.signedIn==="true"?(en?"Sign out":"الخروج"):(en?"Sign in":"تسجيل الدخول");
  if(btn)btn.textContent=en?"عربي":"EN";
 }
 btn?.addEventListener("click",()=>{locale=locale==="ar"?"en":"ar";localStorage.setItem("devutills_locale",locale);apply();window.dispatchEvent(new CustomEvent("devutills:locale-changed",{detail:{locale}}));});
 window.addEventListener("devutills:auth-state",apply);apply();
}