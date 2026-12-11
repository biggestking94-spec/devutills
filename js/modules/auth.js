import { supabase } from "./supabase.js";
const byId = (id) => document.getElementById(id);
const SAVED_EMAIL_KEY = "devutills_auth_email";
let mode = "signin";
function message(text, isError = false) { const node=byId("authMessage"); node.textContent=text; node.dataset.state=isError?"error":"success"; node.hidden=!text; }
function setMode(nextMode) {
 mode=nextMode;
 byId("authTitle").textContent=mode==="signup"?"Create your Devutills account":"Sign in to Devutills";
 byId("authSubmit").textContent=mode==="signup"?"Create account":"Sign in";
 byId("authSwitch").innerHTML=mode==="signup"?"Already have an account? <b>Sign in</b>":"Don't have an account? <b>Sign up</b>";
 byId("authNameField").hidden=mode!=="signup"; byId("authForgot").hidden=mode!=="signin";
 byId("authPassword").autocomplete=mode==="signup"?"new-password":"current-password"; message("");
}
function showModal(){byId("authModal").hidden=false;byId("authEmail").focus();}
function hideModal(){byId("authModal").hidden=true;message("");}
function renderUser(session){
 const button=byId("authOpen");
 if(session?.user){button.textContent="الخروج";button.title=session.user.email||"حسابي";button.dataset.signedIn="true";}
 else{button.textContent="تسجيل الدخول";button.title="تسجيل الدخول أو إنشاء حساب";button.dataset.signedIn="false";}
}
async function submitAuth(event){
 event.preventDefault(); const email=byId("authEmail").value.trim(),password=byId("authPassword").value,name=byId("authName").value.trim();
 if(!email||!password)return message("Enter your email and password.",true);
 if(password.length<8)return message("Password must contain at least 8 characters.",true);
 const submit=byId("authSubmit");submit.disabled=true;message("Connecting securely...");
 try{
  if(mode==="signup"){
   const {data,error}=await supabase.auth.signUp({email,password,options:{data:{name}}});if(error)throw error;
   if(data.session){renderUser(data.session);message("Your account was created successfully.");}
   else message("A confirmation link has been sent to your email. Confirm your address, then sign in.");
  }else{
   const {data,error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;
   renderUser(data.session);message("You are now signed in.");
  }
  if(byId("authRemember").checked)localStorage.setItem(SAVED_EMAIL_KEY,email);else localStorage.removeItem(SAVED_EMAIL_KEY);
 }catch(error){message(error.message||"Unable to complete the request. Please try again.",true);}
 finally{submit.disabled=false;}
}
async function signInWithProvider(provider){
 message("Redirecting to "+provider+"...");
 const {error}=await supabase.auth.signInWithOAuth({provider,options:{redirectTo:window.location.origin+window.location.pathname}});
 if(error)message(error.message||"Social sign-in is not configured yet.",true);
}
export function initAuth(){
 byId("authOpen").addEventListener("click",async()=>{
  if(byId("authOpen").dataset.signedIn==="true"){const {error}=await supabase.auth.signOut();if(error)message(error.message,true);else{renderUser(null);showToastSafe("تم تسجيل الخروج.");}}
  else{setMode("signin");showModal();}
 });
 byId("authClose").addEventListener("click",hideModal);
 byId("authModal").addEventListener("click",event=>{if(event.target===byId("authModal"))hideModal();});
 byId("authSwitch").addEventListener("click",()=>setMode(mode==="signin"?"signup":"signin"));
 byId("authForm").addEventListener("submit",submitAuth);
 byId("authForgot").addEventListener("click",async()=>{
  const email=byId("authEmail").value.trim();if(!email)return message("Enter your email address first.",true);
  const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+window.location.pathname});
  message(error?error.message:"If this email is registered, a password reset link will be sent.",!!error);
 });
 document.querySelectorAll("[data-provider]").forEach(button=>button.addEventListener("click",()=>signInWithProvider(button.dataset.provider)));
 byId("passwordToggle").addEventListener("click",()=>{
  const input=byId("authPassword"),visible=input.type==="password";input.type=visible?"text":"password";
  byId("passwordToggle").setAttribute("aria-label",visible?"Hide password":"Show password");byId("passwordToggle").textContent=visible?"◉":"◎";
 });
 byId("authSso").addEventListener("click",()=>message("SSO is not enabled for this project yet.",true));
 const savedEmail=localStorage.getItem(SAVED_EMAIL_KEY);if(savedEmail)byId("authEmail").value=savedEmail;else byId("authRemember").checked=false;
 supabase.auth.onAuthStateChange((_event,session)=>renderUser(session));supabase.auth.getSession().then(({data})=>renderUser(data.session));setMode("signin");
}
function showToastSafe(text){const toast=byId("toast");if(!toast)return;toast.textContent=text;toast.classList.add("show");window.setTimeout(()=>toast.classList.remove("show"),2500);}
