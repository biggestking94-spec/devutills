import { supabase } from "./supabase.js";
import { $, showToast } from "./dom.js";

let currentUser = null;
let loadedProjects = [];
const byId = (id) => document.getElementById(id);
const safe = (value = "") => String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
const dateLabel = (value) => value ? new Date(value).toLocaleDateString(undefined, { year:"numeric", month:"short", day:"numeric" }) : "—";

function setFeedback(id, text, error = false) {
  const node = byId(id);
  if (!node) return;
  node.textContent = text;
  node.dataset.state = error ? "error" : "success";
}

function setDashboardAccess(user) {
  const nav = byId("dashboardNav");
  if (nav) nav.hidden = !user;
  currentUser = user || null;
  if (!user && !byId("dashboardView").classList.contains("hidden")) {
    byId("accountEmail").textContent = "انتهت الجلسة. سجّل الدخول لعرض بياناتك.";
    byId("projectList").innerHTML = '<p class="dashboard-muted">يجب تسجيل الدخول لعرض المشاريع.</p>';
  }
}

async function loadDashboard() {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    setDashboardAccess(null);
    showToast("سجّل الدخول أولاً للوصول إلى لوحة المستخدم.");
    byId("authOpen").click();
    return;
  }
  setDashboardAccess(user);
  byId("accountEmail").textContent = user.email || "—";
  byId("profileName").value = "";
  byId("profileLocale").value = "ar";
  byId("projectList").innerHTML = '<p class="dashboard-muted">جارٍ تحميل المشاريع...</p>';

  const [profileResult, projectsResult, subscriptionResult, plansResult, usageResult] = await Promise.all([
    supabase.from("profiles").select("display_name, preferred_locale, profession, professions").eq("id", user.id).maybeSingle(),
    supabase.from("projects").select("id, name, description, content, created_at, updated_at").eq("user_id", user.id).order("updated_at", { ascending:false }),
    supabase.from("subscriptions").select("status, plan_id, current_period_end").eq("user_id", user.id).order("created_at", { ascending:false }).limit(1).maybeSingle(),
    supabase.from("plans").select("id, name, description").eq("is_active", true),
    supabase.from("usage_events").select("id", { count:"exact", head:true }).eq("user_id", user.id)
  ]);

  if (profileResult.error) setFeedback("profileFeedback", "تعذر تحميل الملف الشخصي: " + profileResult.error.message, true);
  const profile = profileResult.data || {};
  byId("profileName").value = profile.display_name || user.user_metadata?.name || "";
  byId("profileLocale").value = profile.preferred_locale || "ar";
  const selectedProfessions = Array.isArray(profile.professions) && profile.professions.length ? profile.professions : (profile.profession ? [profile.profession] : []);
  document.querySelectorAll('input[name="profileProfessions"]').forEach(input => { input.checked = selectedProfessions.includes(input.value); });

  const projects = projectsResult.data || [];
  if (projectsResult.error) {
    byId("projectList").innerHTML = '<p class="dashboard-error">تعذر تحميل المشاريع. تحقق من اتصال قاعدة البيانات.</p>';
  } else renderProjects(projects);

  const plans = plansResult.data || [];
  const subscription = subscriptionResult.data;
  let entitlements = null;
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) {
      const response = await fetch("/api/account/entitlements", {
        headers: { Authorization: "Bearer " + session.access_token }
      });
      if (response.ok) entitlements = await response.json();
    }
  } catch (error) {
    console.warn("Unable to load server entitlements:", error);
  }

  const selectedPlanId = subscription?.plan_id || "free";
  const plan = entitlements?.plan || plans.find(item => item.id === selectedPlanId) || { id:"free", name:"Free", description:"الوصول الأساسي إلى الأدوات." };
  const activeSubscription = plan.id !== "free";
  const projectUsage = entitlements?.usage?.projects;
  const codeUsage = entitlements?.usage?.code_execution;
  byId("statProjects").textContent = String(projects.length);
  byId("statPlan").textContent = plan.name;
  byId("statSubscription").textContent = activeSubscription ? "نشط" : "مجاني";
  byId("statUsage").textContent = codeUsage ? String(codeUsage.used) : usageResult.count == null ? "—" : String(usageResult.count);
  byId("dashboardPlanBadge").textContent = plan.name + " plan";
  byId("planName").textContent = plan.name;
  byId("planDescription").textContent = plan.description || "الخطة الحالية لحسابك.";
  byId("subscriptionDetail").textContent = activeSubscription
    ? "اشتراك مدفوع نشط."
    : "لا يوجد اشتراك مدفوع نشط.";
  const usageNode = byId("planUsage");
  if (usageNode && projectUsage && codeUsage) {
    const projectLimit = projectUsage.limit < 0 ? "غير محدود" : projectUsage.limit;
    usageNode.innerHTML = "<span>المشاريع: " + projectUsage.used + " / " + projectLimit + "</span><span>تشغيل الأكواد هذا الشهر: " + codeUsage.used + " / " + codeUsage.limit + "</span>";
  } else if (usageNode) {
    usageNode.textContent = "تعذر تحميل حدود الخطة. تحقق من إعداد متغيرات Vercel وتشغيل ترحيل قاعدة البيانات.";
  }
  if (subscriptionResult.error || plansResult.error || usageResult.error || !entitlements) {
    setFeedback("projectFeedback", "تم تحميل البيانات الأساسية. قد لا تظهر حدود الخطة حتى تكتمل إعدادات API على Vercel.", true);
  }
}

function renderProjects(projects) {
  loadedProjects = projects;
  const list = byId("projectList");
  if (!projects.length) {
    list.innerHTML = '<div class="projects-empty"><strong>لا توجد مشاريع بعد</strong><p>أضف مشروعك الأول ليظهر هنا.</p></div>';
    return;
  }
  list.innerHTML = projects.map(project => `
    <article class="project-item" data-project-id="${safe(project.id)}">
      <div class="project-item-main"><strong>${safe(project.name)}</strong><p>${safe(project.description || "لا يوجد وصف لهذا المشروع.")}</p><small>أُنشئ في ${safe(dateLabel(project.created_at))}</small></div>
      <div class="project-item-actions">${project.content?.toolId ? `<button type="button" class="project-open" data-open-project="${safe(project.id)}">فتح</button>` : ""}<button type="button" class="project-delete" data-delete-project="${safe(project.id)}" aria-label="حذف المشروع">حذف</button></div>
    </article>`).join("");
  list.querySelectorAll("[data-delete-project]").forEach(button => button.addEventListener("click", () => deleteProject(button.dataset.deleteProject)));
  list.querySelectorAll("[data-open-project]").forEach(button => button.addEventListener("click", () => { const project = loadedProjects.find(item => item.id === button.dataset.openProject); if (project) window.dispatchEvent(new CustomEvent("devutills:open-project", { detail: { project } })); }));
}

async function saveProfile(event) {
  event.preventDefault();
  if (!currentUser) return;
  const button = byId("saveProfile");
  button.disabled = true;
  const display_name = byId("profileName").value.trim();
  const preferred_locale = byId("profileLocale").value;
  const professions = [...document.querySelectorAll('input[name="profileProfessions"]:checked')].map(input => input.value);
  const profession = professions[0] || null;
  const { error } = await supabase.from("profiles").update({ display_name, preferred_locale, profession, professions }).eq("id", currentUser.id);
  button.disabled = false;
  if (error) setFeedback("profileFeedback", "تعذر حفظ الملف: " + error.message, true);
  else { setFeedback("profileFeedback", "تم حفظ الملف الشخصي."); window.dispatchEvent(new CustomEvent("devutills:profession-changed", { detail: { profession, professions } })); }
}

async function createProject(event) {
  event.preventDefault();
  if (!currentUser) return;
  const name = byId("projectName").value.trim();
  const description = byId("projectDescription").value.trim();
  if (!name) return;
  const button = byId("createProject");
  button.disabled = true;
  const { error } = await supabase.from("projects").insert({ user_id:currentUser.id, name, description, content:{} });
  button.disabled = false;
  if (error) {
    const message = error.message?.includes("PROJECT_LIMIT_REACHED") ? "وصلت إلى الحد الأقصى للمشاريع في خطتك. احذف مشروعاً أو رقِّ خطتك لاحقاً." : "تعذر إضافة المشروع: " + error.message;
    setFeedback("projectFeedback", message, true);
    return;
  }
  byId("projectForm").reset();
  setFeedback("projectFeedback", "تمت إضافة المشروع.");
  await loadDashboard();
}

async function deleteProject(id) {
  if (!currentUser || !id || !window.confirm("هل تريد حذف هذا المشروع؟")) return;
  const { error } = await supabase.from("projects").delete().eq("id", id).eq("user_id", currentUser.id);
  if (error) setFeedback("projectFeedback", "تعذر حذف المشروع: " + error.message, true);
  else {
    setFeedback("projectFeedback", "تم حذف المشروع.");
    await loadDashboard();
  }
}

export async function saveToolProject(tool, root) {
  const feedback = byId("toolProjectFeedback");
  const name = byId("toolProjectName")?.value.trim();
  if (!currentUser) { setFeedback("toolProjectFeedback", "سجّل الدخول أولاً لحفظ المشروع.", true); byId("authOpen")?.click(); return; }
  if (!tool || !root || !name) { setFeedback("toolProjectFeedback", "أدخل اسم المشروع أولاً.", true); byId("toolProjectName")?.focus(); return; }
  const fields = {};
  root.querySelectorAll("input, textarea, select").forEach((node, index) => {
    if (node.type === "password" || node.type === "file" || node.type === "button" || node.type === "submit") return;
    const key = node.id || node.name || `field-${index}`;
    fields[key] = { value: "value" in node ? node.value : "", checked: node.type === "checkbox" || node.type === "radio" ? node.checked : null, type: node.type || node.tagName.toLowerCase() };
  });
  const fieldCount = Object.keys(fields).length;
  if (!fieldCount) { setFeedback("toolProjectFeedback", "لم يتم العثور على حقول لحفظها في هذه الأداة.", true); return; }
  const button = byId("saveToolProject");
  button.disabled = true;
  const { error } = await supabase.from("projects").insert({ user_id: currentUser.id, name, description: "مشروع محفوظ من أداة " + tool.name, content: { version: 2, toolId: tool.id, toolName: tool.name, fields } });
  button.disabled = false;
  if (error) setFeedback("toolProjectFeedback", error.message?.includes("PROJECT_LIMIT_REACHED") ? "وصلت إلى الحد الأقصى للمشاريع في خطتك. احذف مشروعاً أو رقِّ خطتك لاحقاً." : "تعذر حفظ المشروع: " + error.message, true);
  else { setFeedback("toolProjectFeedback", `تم حفظ المشروع مع ${fieldCount} حقل.`); showToast("تم حفظ المشروع وبيانات الأداة بنجاح."); }
}

export function openDashboard() {
  byId("currentSection").textContent = "لوحة المستخدم";
  document.querySelectorAll(".page-view").forEach(view => view.classList.toggle("hidden", view.id !== "dashboardView"));
  document.querySelectorAll(".nav-link").forEach(link => link.classList.toggle("active", link.dataset.view === "dashboard"));
  document.getElementById("sidebar").classList.remove("open");
  window.scrollTo({ top:0, behavior:"smooth" });
  loadDashboard();
}

export function initDashboard() {
  byId("profileForm").addEventListener("submit", saveProfile);
  byId("projectForm").addEventListener("submit", createProject);
  byId("dashboardRefresh").addEventListener("click", loadDashboard);
  window.addEventListener("devutills:auth-state", event => setDashboardAccess(event.detail?.user || null));
  supabase.auth.getSession().then(({ data }) => setDashboardAccess(data.session?.user || null));
}