import { supabase } from "./supabase.js";

const byId = (id) => document.getElementById(id);
let mode = "signin";

function message(text, isError = false) {
  const node = byId("authMessage");
  node.textContent = text;
  node.dataset.state = isError ? "error" : "success";
  node.hidden = !text;
}

function setMode(nextMode) {
  mode = nextMode;
  byId("authTitle").textContent = mode === "signup" ? "إنشاء حساب جديد" : "تسجيل الدخول";
  byId("authSubmit").textContent = mode === "signup" ? "إنشاء الحساب" : "تسجيل الدخول";
  byId("authSwitch").textContent = mode === "signup" ? "لديك حساب؟ تسجيل الدخول" : "ليس لديك حساب؟ إنشاء حساب";
  byId("authNameField").hidden = mode !== "signup";
  byId("authForgot").hidden = mode !== "signin";
  message("");
}

function showModal() {
  byId("authModal").hidden = false;
  byId("authEmail").focus();
}
function hideModal() {
  byId("authModal").hidden = true;
  message("");
}

function renderUser(session) {
  const button = byId("authOpen");
  if (session?.user) {
    const email = session.user.email || "حسابي";
    button.textContent = "الخروج";
    button.title = email;
    button.dataset.signedIn = "true";
  } else {
    button.textContent = "تسجيل الدخول";
    button.title = "تسجيل الدخول أو إنشاء حساب";
    button.dataset.signedIn = "false";
  }
}

async function submitAuth(event) {
  event.preventDefault();
  const email = byId("authEmail").value.trim();
  const password = byId("authPassword").value;
  const name = byId("authName").value.trim();
  if (!email || !password) return message("أدخل البريد الإلكتروني وكلمة المرور.", true);
  if (password.length < 8) return message("يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.", true);

  const submit = byId("authSubmit");
  submit.disabled = true;
  message("جارٍ الاتصال بـ Supabase...");
  try {
    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email, password, options: { data: { name } }
      });
      if (error) throw error;
      if (data.session) {
        message("تم إنشاء الحساب وتسجيل الدخول بنجاح.");
        renderUser(data.session);
      } else {
        message("تم إرسال رسالة تأكيد إلى بريدك الإلكتروني. افتح الرسالة لتأكيد الحساب، ثم سجّل الدخول.");
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      renderUser(data.session);
      message("تم تسجيل الدخول بنجاح.");
    }
  } catch (error) {
    message(error.message || "تعذر إكمال العملية. حاول مرة أخرى.", true);
  } finally {
    submit.disabled = false;
  }
}

export function initAuth() {
  byId("authOpen").addEventListener("click", async () => {
    if (byId("authOpen").dataset.signedIn === "true") {
      const { error } = await supabase.auth.signOut();
      if (error) message(error.message, true);
      else { renderUser(null); showToastSafe("تم تسجيل الخروج."); }
    } else {
      setMode("signin");
      showModal();
    }
  });
  byId("authClose").addEventListener("click", hideModal);
  byId("authModal").addEventListener("click", (event) => {
    if (event.target === byId("authModal")) hideModal();
  });
  byId("authSwitch").addEventListener("click", () => setMode(mode === "signin" ? "signup" : "signin"));
  byId("authForm").addEventListener("submit", submitAuth);
  byId("authForgot").addEventListener("click", async () => {
    const email = byId("authEmail").value.trim();
    if (!email) return message("أدخل بريدك الإلكتروني أولاً.", true);
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    message(error ? error.message : "إذا كان البريد مسجلاً، فستصلك رسالة لإعادة تعيين كلمة المرور.", !!error);
  });
  supabase.auth.onAuthStateChange((_event, session) => renderUser(session));
  supabase.auth.getSession().then(({ data }) => renderUser(data.session));
  setMode("signin");
}

function showToastSafe(text) {
  const toast = byId("toast");
  if (!toast) return;
  toast.textContent = text;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2500);
}
