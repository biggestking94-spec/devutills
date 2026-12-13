export default {id:"web-styler",mount({root}){
root.innerHTML=`<label class="field-label" for="stylerHtml">ارفع ملف HTML</label><input class="tool-input" id="stylerHtml" type="file" accept=".html,.htm,text/html"><label class="field-label" for="stylePreset">النمط المقترح</label><select class="tool-input" id="stylePreset"><option value="modern">Modern</option><option value="minimal">Minimal</option><option value="glass">Glass</option><option value="editorial">Editorial</option></select><div class="tool-actions"><button class="action-button" id="applyStyle" type="button">تطبيق النمط</button><button class="secondary-button" id="openStylePreview" type="button">فتح المعاينة والنتيجة</button></div><p class="helper-text" id="stylerStatus" role="status">ارفع HTML ثم طبّق النمط. ستظهر المعاينة وCSS في صفحة مستقلة.</p>`;
const $=s=>root.querySelector(s),presets={
modern:"body{font-family:system-ui,sans-serif;background:#f1f5f9;color:#172033;padding:32px}h1,h2{letter-spacing:-.03em}button,a{border-radius:10px}img{max-width:100%;height:auto}",
minimal:"body{font-family:Arial,sans-serif;max-width:760px;margin:48px auto;padding:0 22px;line-height:1.8;color:#222}button{padding:10px 18px;border:1px solid #bbb;background:white}img{max-width:100%}",
glass:"body{font-family:system-ui,sans-serif;background:linear-gradient(135deg,#0f172a,#334155);color:#f8fafc;padding:36px}main,section,article,form{background:#ffffff18;backdrop-filter:blur(14px);border:1px solid #ffffff35;border-radius:18px;padding:22px}button{border:0;border-radius:12px;padding:11px 18px}",
editorial:"body{font-family:Georgia,serif;max-width:820px;margin:50px auto;padding:0 24px;color:#28231e;line-height:1.9}h1{font-size:clamp(2.4rem,7vw,5rem);line-height:1.05}img{max-width:100%}button{padding:10px 16px;border:1px solid currentColor;background:transparent}"};
let source="",styled="",cssResult="";
$("#stylerHtml").addEventListener("change",async e=>{
 const f=e.target.files?.[0];source="";styled="";cssResult="";
 if(!f)return;
 if(f.size>2*1024*1024){$("#stylerStatus").textContent="الحد الأقصى لحجم HTML هو 2MB.";e.target.value="";return;}
 if(!/\.html?$/i.test(f.name)&&f.type!=="text/html"){ $("#stylerStatus").textContent="اختر ملف HTML صالحاً.";e.target.value="";return;}
 try{source=await f.text();$("#stylerStatus").textContent="تم تحميل الملف. اختر نمطاً ثم اضغط تطبيق النمط.";}
 catch{$("#stylerStatus").textContent="تعذرت قراءة الملف. جرّب ملفاً آخر.";}
});
$("#applyStyle").addEventListener("click",()=>{
 if(!source){$("#stylerStatus").textContent="ارفع ملف HTML أولاً.";return;}
 cssResult=presets[$("#stylePreset").value]||presets.modern;
 try{
  const parsed=new DOMParser().parseFromString(source,"text/html");
  const style=parsed.createElement("style");style.setAttribute("data-devutills-generated","true");style.textContent=cssResult;
  parsed.head.append(style);
  styled="<!doctype html>\n"+parsed.documentElement.outerHTML;
  $("#stylerStatus").textContent="تم تطبيق التنسيق على المستند. افتح صفحة المعاينة لمراجعة النتيجة وCSS.";
 }catch{$("#stylerStatus").textContent="تعذر تحليل HTML. تحقق من الملف وحاول مجدداً.";styled="";cssResult="";}
});
$("#openStylePreview").addEventListener("click",()=>{
 if(!styled||!cssResult){$("#stylerStatus").textContent="طبّق النمط أولاً.";return;}
 const token=crypto.randomUUID(),key="devutills:preview:"+token;
 try{localStorage.setItem(key,JSON.stringify({type:"html",html:styled,css:cssResult,title:"معاينة ونتيجة منسق الويب"}));}
 catch{$("#stylerStatus").textContent="تعذر تجهيز المعاينة؛ قد تكون مساحة التخزين ممتلئة.";return;}
 const w=window.open("/preview.html?token="+encodeURIComponent(token),"_blank");
 if(!w){localStorage.removeItem(key);$("#stylerStatus").textContent="اسمح بالنوافذ المنبثقة لفتح صفحة النتيجة.";}
 else {w.opener=null;$("#stylerStatus").textContent="تم فتح صفحة المعاينة والنتيجة."; }
});
}};