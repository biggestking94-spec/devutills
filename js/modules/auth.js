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
    byId("passwordToggle").innerHTML = visible
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.1 0 9.5 7 9.5 7a16 16 0 0 1-3.1 3.8M6.2 6.2C3.8 7.8 2.5 12 2.5 12s3.4 7 9.5 7c1 0 1.9-.2 2.7-.5"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.7"/></svg>';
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
