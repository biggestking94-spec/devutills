(()=> {
 const params=new URLSearchParams(location.search),token=params.get("token");
 const key=token==="result"?"devutills:preview:result":token?"devutills:preview:"+token:null;
 let data=null;
 try{if(key)data=JSON.parse(localStorage.getItem(key)||"null");}catch{}
 if(token&&token!=="result")localStorage.removeItem(key);
 const stage=document.getElementById("stage");
 if(!data){stage.textContent="لا توجد بيانات معاينة صالحة لهذا الرابط.";return;}
 document.getElementById("title").textContent=data.title||"معاينة Devutills";
 if(data.type==="html"){
  const frame=document.createElement("iframe");frame.title="معاينة معزولة";frame.setAttribute("sandbox","allow-scripts allow-forms allow-modals");frame.referrerPolicy="no-referrer";frame.srcdoc=String(data.html||"");stage.append(frame);
  if(data.css){
   const section=document.createElement("section");section.className="css-result";
   const heading=document.createElement("h2");heading.textContent="CSS الناتج";section.append(heading);
   const actions=document.createElement("div");actions.className="css-actions";
   const copy=document.createElement("button");copy.type="button";copy.textContent="نسخ CSS";
   const download=document.createElement("button");download.type="button";download.textContent="تنزيل CSS";
   const code=document.createElement("pre");code.textContent=String(data.css);
   copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(String(data.css));copy.textContent="تم النسخ";}catch{copy.textContent="تعذر النسخ";}});
   download.addEventListener("click",()=>{const url=URL.createObjectURL(new Blob([String(data.css)],{type:"text/css;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="devutills-style.css";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
   actions.append(copy,download);section.append(actions,code);stage.append(section);
  }
 }else{
  const pre=document.createElement("pre");pre.textContent=String(data.output||"");stage.append(pre);
  document.getElementById("meta").textContent=[data.status||"",data.exitCode!=null?"Exit code: "+data.exitCode:"",data.metrics||""].filter(Boolean).join(" · ");
 }
})();