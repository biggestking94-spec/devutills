let activeFrame = null;
let bridgeInstalled = false;
function installBridge() {
 if (bridgeInstalled) return;
 bridgeInstalled = true;
 window.addEventListener("message", async event => {
  const frame = activeFrame;
  if (!frame || event.source !== frame.contentWindow || event.origin !== "null") return;
  const msg = event.data || {};
  if (msg.type === "fordev:storage-save") {
   if (msg.key !== "fordev_studio_pro_editor_v1" || typeof msg.value !== "string" || msg.value.length > 1200000) return;
   try { localStorage.setItem(msg.key,msg.value); } catch {}
   return;
  }
  if (msg.type !== "fordev:run" || typeof msg.requestId !== "string") return;
  const reply = payload => frame.contentWindow?.postMessage({type:"fordev:run-result",requestId:msg.requestId,...payload},"*");
  const ext = String(msg.ext || "").toLowerCase();
  const compilers = {js:"nodejs-24",mjs:"nodejs-24",py:"python-3.14",php:"php-8.5",java:"openjdk-25",cpp:"g++-15",cc:"g++-15",c:"gcc-15",cs:"dotnet-csharp-10",ts:"typescript-deno",go:"go-1.26",rs:"rust-1.93",rb:"ruby-4.0",swift:"swift-6.4",kt:"kotlin-2.4",sql:"sqlite-3"};
  if (!compilers[ext] || typeof msg.code !== "string" || msg.code.length > 100000 || typeof msg.stdin !== "string" || msg.stdin.length > 65536) {
   reply({ok:false,data:{error:"INVALID_REQUEST",message:"امتداد أو حجم كود غير مدعوم."}}); return;
  }
  try {
   const {data:{session}} = await (await import("../modules/supabase.js")).supabase.auth.getSession();
   if (!session) {reply({ok:false,data:{error:"AUTH_REQUIRED",message:"سجّل الدخول مجدداً."}});return;}
   const response = await fetch("/api/fordev/run",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+session.access_token},body:JSON.stringify({compiler:compilers[ext],code:msg.code,input:msg.stdin})});
   const data = await response.json().catch(()=>({}));
   if (!response.ok) {reply({ok:false,data});return;}
   const result=data.execution||{};
   const pick=(...values)=>values.find(v=>typeof v==="string"&&v.trim())||"";
   const compile=pick(result.compile_output,result.compile_stderr,result.compileStderr,result.compile?.stderr);
   const stdout=pick(result.stdout,result.output,result.result,result.run?.stdout);
   const stderr=pick(result.stderr,result.run?.stderr,result.error);
   const output=[compile,stdout,stderr].filter(Boolean).join("\\n").trim()||JSON.stringify(result,null,2);
   const exitCode=Number(result.exit_code??result.exitCode??result.run?.code??0);
   reply({ok:true,data:{output,isError:Boolean(compile||stderr||exitCode!==0),status:exitCode?"Exit "+exitCode:"OK",usage:data.usage}});
  } catch(error) {reply({ok:false,data:{error:"RUN_FAILED",message:error.message||"تعذر تشغيل الكود."}});}
 });
}
export default {
 mount({root}) {
  installBridge();
  const shell=document.createElement("div");
  shell.className="fordev-tool-embed";
  shell.innerHTML='<div class="fordev-tool-embed__intro"><span>FORDEV STUDIO</span><p>أدوات التحويل والتغليف ومحرر متعدد الملفات داخل مساحة الأدوات الموحدة.</p></div><iframe title="أدوات ومحرر ForDev" sandbox="allow-scripts allow-downloads allow-modals allow-forms" referrerpolicy="no-referrer" src="/fordev/index.html"></iframe>';
  root.replaceChildren(shell);
  const frame=shell.querySelector("iframe");
  activeFrame=frame;
  frame.addEventListener("load",()=>{
   if(activeFrame!==frame)return;
   let saved=null;
   try{saved=localStorage.getItem("fordev_studio_pro_editor_v1");}catch{}
   frame.contentWindow?.postMessage({type:"fordev:storage-init",value:saved},"*");
  });
 }
};
