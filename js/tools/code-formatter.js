export default {
 id:"code-formatter",
 mount({root,copy}) {
  root.innerHTML=`<label class="field-label" for="fmtLanguage">نوع الكود</label><select class="tool-input" id="fmtLanguage"><option value="json">JSON</option><option value="html">HTML</option><option value="css">CSS</option></select><label class="field-label" for="fmtInput">الكود</label><textarea class="tool-textarea" id="fmtInput" spellcheck="false" placeholder="الصق الكود هنا..."></textarea><div class="tool-actions"><button class="action-button" id="fmtBeautify">تنسيق وترتيب</button><button class="secondary-button" id="fmtMinify">ضغط الكود</button><button class="secondary-button" id="fmtCopy">نسخ النتيجة</button></div><label class="field-label output-wrap" for="fmtOutput">النتيجة</label><textarea class="tool-textarea" id="fmtOutput" readonly spellcheck="false"></textarea><p class="helper-text" id="fmtStatus">يدعم JSON وHTML وCSS. لا يغيّر منطق JavaScript.</p>`;
  const $=s=>root.querySelector(s), input=$("#fmtInput"),output=$("#fmtOutput"),status=$("#fmtStatus");
  function htmlFormat(source,minify=false){
   const doc=new DOMParser().parseFromString(source,"text/html");let lines=[];
   const voids=new Set(["area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr"]);
   function walk(node,depth){
    const pad=minify?"":"  ".repeat(depth);
    if(node.nodeType===3){const t=node.nodeValue.trim();if(t)lines.push((minify?"":pad)+t);return;}
    if(node.nodeType!==1)return;
    const tag=node.tagName.toLowerCase(),attrs=[...node.attributes].map(a=>a.name+"=\""+a.value.replace(/&/g,"&amp;").replace(/"/g,"&quot;")+"\"").join(" ");
    const open="<"+tag+(attrs?" "+attrs:"")+">";
    if(voids.has(tag)){lines.push((minify?"":pad)+open);return;}
    const children=[...node.childNodes];
    if(children.length===1&&children[0].nodeType===3){lines.push((minify?"":pad)+open+children[0].nodeValue.trim()+"</"+tag+">");return;}
    lines.push((minify?"":pad)+open);children.forEach(n=>walk(n,depth+1));lines.push((minify?"":pad)+"</"+tag+">");
   }
   walk(doc.documentElement,0);const doctype=/^\\s*<!doctype\\b/i.test(source)?"<!DOCTYPE html>"+(minify?"":"\\n"):"";return doctype+(minify?lines.join(""):lines.join("\n"));
  }
  function cssFormat(source,minify=false){
   const clean=source.replace(/\/\*[\s\S]*?\*\//g,"").replace(/\s+/g," ").trim();
   if(minify)return clean.replace(/\s*([{}:;,])\s*/g,"$1").replace(/;}/g,"}");
   return clean.replace(/\s*\{\s*/g," {\n  ").replace(/;\s*/g,";\n  ").replace(/\s*:\s*/g,": ").replace(/\s*}\s*/g,"\n}\n").replace(/\n  \n/g,"\n").trim();
  }
  function run(minify){try{const lang=$("#fmtLanguage").value,src=input.value;if(!src.trim())throw Error("أدخل الكود أولاً.");let result;if(lang==="json")result=JSON.stringify(JSON.parse(src),null,minify?0:2);else if(lang==="html")result=htmlFormat(src,minify);else result=cssFormat(src,minify);output.value=result;status.textContent="تمت معالجة الكود. راجع النتيجة قبل استخدامها."; }catch(e){output.value="";status.textContent="تعذر التنسيق: "+e.message;}}
  $("#fmtBeautify").addEventListener("click",()=>run(false));$("#fmtMinify").addEventListener("click",()=>run(true));$("#fmtCopy").addEventListener("click",()=>copy(output.value));
 }
};