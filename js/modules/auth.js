import { supabase } from "./supabase.js";
const byId = (id) => document.getElementById(id);
let pendingEmail = "";
let resendTimer = null;
let resendSeconds = 0;

function message(text, isError = false) {
  const node = byId("authMessage");
  node.textContent = text;
  node.dataset.state = isError ? "error" : "success";
  node.hidden = !text;
}
function showModal() {
  byId("authModal").hidden = false;
  if (pendingEmail) byId("authCode").focus();
  else byId("authEmail").focus();
}
function stopResendTimer() {
  if (resendTimer) window.clearInterval(resendTimer);
  resendTimer = null;
  resendSeconds = 0;
}
function resetAuthFlow() {
  stopResendTimer();
  pendingEmail = "";
  byId("authForm").reset();
  byId("authEmailField").hidden = false;
  byId("authCodeField").hidden = true;
  byId("authCodeHint").hidden = true;
  byId("authSecondary").hidden = true;
  byId("authTitle").textContent = "Sign in to Devutills";
  byId("authSubtitle").textContent = "Enter your email to receive a one-time sign-in code.";
  byId("authSubmit").innerHTML = 'Continue with email <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
  byId("authEmail").disabled = false;
  message("");
}
function hideModal() {
  byId("authModal").hidden = true;
  resetAuthFlow();
}
function startResendCountdown() {
  stopResendTimer();
  const button = byId("authResend");
  button.innerHTML = 'Resend code in <span id="authCountdown">60</span>s';
  const counter = byId("authCountdown");
  button.disabled = true;
  resendSeconds = 60;
  counter.textContent = String(resendSeconds);
  resendTimer = window.setInterval(() => {
    resendSeconds -= 1;
    counter.textContent = String(resendSeconds);
    if (resendSeconds <= 0) {
      stopResendTimer();
      button.disabled = false;
      button.textContent = "Resend code";
    }
  }, 1000);
}
function showCodeStep(email) {
  pendingEmail = email;
  byId("authEmailField").hidden = true;
  byId("authCodeField").hidden = false;
  byId("authCodeHint").hidden = false;
  byId("authSecondary").hidden = false;
  byId("authTitle").textContent = "Check your email";
  byId("authSubtitle").textContent = "We sent a one-time code to " + email;
  byId("authSubmit").innerHTML = 'Verify code <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
  byId("authCode").value = "";
  byId("authCode").focus();
  startResendCountdown();
}
function renderUser(session) {\n  window.dispatchEvent(new CustomEvent("devutills:auth-state", { detail: { user: session?.user || null } }));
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
async function sendCode(email, isResend = false) {
  const submit = byId("authSubmit");
  submit.disabled = true;
  message(isResend ? "Sending a new code..." : "Sending your sign-in code...");
  try {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true }
    });
    if (error) throw error;
    if (!isResend) showCodeStep(email);
    message("A verification code has been sent. Check your inbox and spam folder.");
    if (isResend) startResendCountdown();
  } catch (error) {
    message(error.message || "Unable to send the code. Please try again.", true);
  } finally {
    submit.disabled = false;
  }
}
async function submitAuth(event) {
  event.preventDefault();
  if (!pendingEmail) {
    const email = byId("authEmail").value.trim();
    if (!email || !byId("authEmail").checkValidity()) {
      byId("authEmail").reportValidity();
      return;
    }
    await sendCode(email);
    return;
  }
  const token = byId("authCode").value.trim();
  if (!/^\d{6}$/.test(token)) {
    message("Enter the six-digit code from your email.", true);
    return;
  }
  const submit = byId("authSubmit");
  submit.disabled = true;
  message("Verifying your code...");
  try {
    const { data, error } = await supabase.auth.verifyOtp({
      email: pendingEmail,
      token,
      type: "email"
    });
    if (error) throw error;
    stopResendTimer();
    renderUser(data.session);
    message("Your email is verified. You are now signed in.");
    window.setTimeout(hideModal, 900);
  } catch (error) {
    message(error.message || "The code is invalid or expired. Request a new code.", true);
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
      resetAuthFlow();
      showModal();
    }
  });
  byId("authClose").addEventListener("click", hideModal);
  byId("authModal").addEventListener("click", (event) => {
    if (event.target === byId("authModal")) hideModal();
  });
  byId("authForm").addEventListener("submit", submitAuth);
  byId("authResend").addEventListener("click", async () => {
    if (!pendingEmail || resendSeconds > 0) return;
    await sendCode(pendingEmail, true);
  });
  byId("authChangeEmail").addEventListener("click", () => {
    resetAuthFlow();
    byId("authEmail").focus();
  });
  byId("authCode").addEventListener("input", () => {
    byId("authCode").value = byId("authCode").value.replace(/\D/g, "").slice(0, 6);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !byId("authModal").hidden) hideModal();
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
