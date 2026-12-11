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
function hideModal() {
  byId("authModal").hidden = true;
  message("");
}
function renderUser(session) {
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
async function submitAuth(event) {
  event.preventDefault();
  const email = byId("authEmail").value.trim();
  const password = byId("authPassword").value;
  if (!email || !password) return message("Enter your email and password.", true);
  if (password.length < 8) return message("Password must contain at least 8 characters.", true);
  const submit = byId("authSubmit");
  submit.disabled = true;
  message("Connecting securely...");
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    renderUser(data.session);
    message("You are now signed in.");
  } catch (error) {
    message(error.message || "Unable to complete the request. Please try again.", true);
  } finally {
    submit.disabled = false;
  }
}
async function signInWithProvider(provider) {
  message("Redirecting to " + provider + "...");
  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: window.location.origin + window.location.pathname }
  });
  if (error) message(error.message || "Social sign-in is not configured yet.", true);
}
export function initAuth() {
  byId("authOpen").addEventListener("click", async () => {
    if (byId("authOpen").dataset.signedIn === "true") {
      const { error } = await supabase.auth.signOut();
      if (error) message(error.message, true);
      else { renderUser(null); showToastSafe("تم تسجيل الخروج."); }
    } else {
      showModal();
    }
  });
  byId("authClose").addEventListener("click", hideModal);
  byId("authModal").addEventListener("click", (event) => {
    if (event.target === byId("authModal")) hideModal();
  });
  byId("authForm").addEventListener("submit", submitAuth);
  document.querySelectorAll("[data-provider]").forEach((button) => {
    button.addEventListener("click", () => signInWithProvider(button.dataset.provider));
  });
  byId("passwordToggle").addEventListener("click", () => {
    const input = byId("authPassword");
    const visible = input.type === "password";
    input.type = visible ? "text" : "password";
    byId("passwordToggle").setAttribute("aria-label", visible ? "Hide password" : "Show password");
    byId("passwordToggle").textContent = visible ? "◉" : "◎";
  });
  supabase.auth.onAuthStateChange((_event, session) => renderUser(session));
  supabase.auth.getSession().then(({ data }) => renderUser(data.session));
}
function showToastSafe(text) {
  const toast = byId("toast");
  if (!toast) return;
  toast.textContent = text;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2500);
}
