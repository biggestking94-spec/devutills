import { supabase } from "./supabase.js";

const choices = [
  ["entrepreneur", "رائد أعمال", "أعمل على بناء مشروع أو منتج."],
  ["designer", "مصمم", "أهتم بتصميم الواجهات والتجربة البصرية."],
  ["developer", "مطور", "أكتب الأكواد وأبني المواقع والتطبيقات."],
  ["cybersecurity", "أمن سيبراني", "أهتم بأمن المعلومات واختبار الحماية بشكل مسؤول."],
  ["other", "أخرى", "مجال مختلف أو متعدد الاهتمامات."]
];

let activeUserId = null;
let saving = false;

const byId = id => document.getElementById(id);
const setMessage = (text, error = false) => {
  const node = byId("professionMessage");
  if (!node) return;
  node.textContent = text;
  node.dataset.state = error ? "error" : "success";
};

function renderChoices() {
  const root = byId("professionChoices");
  if (!root || root.dataset.ready) return;
  root.innerHTML = choices.map(([value, label, description]) => `
    <label class="profession-option">
      <input type="checkbox" name="profession" value="${value}">
      <span class="profession-option-copy"><strong>${label}</strong><small>${description}</small></span>
      <span class="profession-option-check" aria-hidden="true">✓</span>
    </label>`).join("");
  root.dataset.ready = "true";
}

function show() {
  const modal = byId("professionModal");
  if (modal) modal.hidden = false;
}
function hide() {
  const modal = byId("professionModal");
  if (modal) modal.hidden = true;
}

async function checkProfile(user) {
  activeUserId = user?.id || null;
  if (!user) { hide(); return; }
  try {
    const { data, error } = await supabase
      .from("profiles").select("profession, professions").eq("id", user.id).maybeSingle();
    if (error) throw error;
    if (!(Array.isArray(data?.professions) && data.professions.length) && !data?.profession) {
      document.querySelectorAll('input[name="profession"]').forEach(input => { input.checked = false; });
      setMessage("");
      show();
    } else hide();
  } catch (error) {
    console.error("Profession profile check failed:", error);
    setMessage("تعذر تحميل مجال الحساب. تأكد من تشغيل ترحيل قاعدة البيانات ثم أعد تحميل الصفحة.", true);
    show();
  }
}

async function saveProfession(event) {
  event.preventDefault();
  if (!activeUserId || saving) return;
  const selected = [...document.querySelectorAll('input[name="profession"]:checked')].map(input => input.value);
  if (!selected.length) { setMessage("اختر مجالاً واحداً على الأقل.", true); return; }
  saving = true;
  const button = byId("saveProfession");
  button.disabled = true;
  setMessage("جارٍ حفظ اختيارك...");
  try {
    const { error } = await supabase.from("profiles")
      .update({ professions: selected, profession: selected[0] }).eq("id", activeUserId);
    if (error) throw error;
    setMessage("تم حفظ مجالاتك بنجاح.");
    window.dispatchEvent(new CustomEvent("devutills:profession-changed", { detail: { professions: selected, profession: selected[0] } }));
    window.setTimeout(hide, 500);
  } catch (error) {
    setMessage("تعذر حفظ المجالات: " + (error.message || "خطأ غير معروف"), true);
  } finally {
    saving = false;
    button.disabled = false;
  }
}

export function initOnboarding() {
  renderChoices();
  byId("professionForm")?.addEventListener("submit", saveProfession);
  byId("skipProfession")?.addEventListener("click", hide);
  window.addEventListener("devutills:auth-state", event => checkProfile(event.detail?.user || null));
  supabase.auth.getSession().then(({ data }) => checkProfile(data.session?.user || null));
}
