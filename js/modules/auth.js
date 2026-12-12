import { supabase } from "./supabase.js";
const byId = (id) => document.getElementById(id);

function message(text, isError = false) {
  const node = byId("authMessage");
  node.textContent = text;
  node.dataset.state = isError ? "error" : "success";
  node.hidden = !text;
}
function showModal() {
  byId("authModal").hidden = false;
  byId("authEmail").focus();
}
function resetAuthFlow() {
  byId("authForm").reset();
  byId("authEmail").disabled = false;
  byId("authTitle").textContent = "Sign in to Devutills";
  byId("authSubtitle").textContent = "Enter your email and we will send you a secure sign-in link.";
  byId("authSubmit").disabled = false;
  byId("authSubmit").innerHTML = 'Send sign-in link <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
  message("");
}
function hideModal() {
  byId("authModal").hidden = true;
  resetAuthFlow();
}
function renderUser(session) {
  window.dispatchEvent(new CustomEvent("devutills:auth-state", { detail: { user: session?.user || null } }));
  const button = byId("authOpen");
  if (session?.user) {
    button.textContent = "الخروج";
    button.title = session.user.email || "حسابي";
    button.dataset.signedIn = "true";
  } else {
    button.textContent = "تسجيل الدخول";
    button.title = "تسجيل الدخول أو إنشاء حساب";
    button.dataset.signedIn = "false";
  }
}
async function sendMagicLink(email) {
  const submit = byId("authSubmit");
  submit.disabled = true;
  message("جارٍ إرسال رابط التحقق إلى بريدك الإلكتروني...");
  try {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
        emailRedirectTo: window.location.origin + "/"
      }
    });
    if (error) throw error;
    byId("authTitle").textContent = "تحقق من بريدك الإلكتروني";
    byId("authSubtitle").textContent = "أرسلنا رابط تسجيل دخول آمن إلى " + email + ". افتح الرسالة واضغط على الرابط لإكمال الدخول.";
    byId("authEmail").disabled = true;
    submit.innerHTML = 'إعادة تعيين البريد';
    submit.disabled = false;
    message("تحقق من صندوق الوارد، وإذا لم تجد الرسالة فراجع مجلد البريد غير المرغوب فيه.");
  } catch (error) {
    message(error.message || "تعذر إرسال رابط الدخول. حاول مرة أخرى.", true);
    submit.disabled = false;
  }
}
async function submitAuth(event) {
  event.preventDefault();
  const email = byId("authEmail").value.trim();
  if (byId("authEmail").disabled) {
    resetAuthFlow();
    byId("authEmail").focus();
    return;
  }
  if (!email || !byId("authEmail").checkValidity()) {
    byId("authEmail").reportValidity();
    return;
  }
  await sendMagicLink(email);
}
export function initAuth() {
  byId("authOpen").addEventListener("click", async () => {
    if (byId("authOpen").dataset.signedIn === "true") {
      const { error } = await supabase.auth.signOut();
      if (error) message(error.message, true);
      else { renderUser(null); showToastSafe("تم تسجيل الخروج."); }
    } else {
      resetAuthFlow();
      showModal();
    }
  });
  byId("authClose").addEventListener("click", hideModal);
  byId("authModal").addEventListener("click", (event) => {
    if (event.target === byId("authModal")) hideModal();
  });
  byId("authForm").addEventListener("submit", submitAuth);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !byId("authModal").hidden) hideModal();
  });
  supabase.auth.onAuthStateChange((_event, session) => {
    renderUser(session);
    if (session?.user && !byId("authModal").hidden) {
      message("تم التحقق من بريدك الإلكتروني وتسجيل دخولك بنجاح.");
      window.setTimeout(hideModal, 1100);
    }
  });
  supabase.auth.getSession().then(({ data }) => renderUser(data.session));
}
function showToastSafe(text) {
  const toast = byId("toast");
  if (!toast) return;
  toast.textContent = text;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2500);
}
