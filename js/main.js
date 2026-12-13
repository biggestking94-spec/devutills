import { TOOLS, CATEGORIES } from "./data/tools.js?v=1.4.0";
import { $, $$, showToast } from "./modules/dom.js";
import { getTheme, setTheme } from "./modules/storage.js";
import { showView, setActiveNavigation, closeSidebar } from "./modules/navigation.js";
import { bindSearch, filterTools } from "./modules/search.js";
import { renderTool, categoryName } from "./modules/tools.js?v=1.4.0";
import { initAuth } from "./modules/auth.js";
import { initOnboarding } from "./modules/onboarding.js?v=1.1.0";
import { initDashboard, openDashboard, saveToolProject } from "./modules/dashboard.js?v=1.3.0";
let activeCategory = "all", searchQuery = "", activeTool = null, userProfessions = [];

const PROFESSION_TOOL_ORDER = {
 entrepreneur: ["currency-converter","web-bundler","web-styler","website-design-explorer","online-code-compiler","code-translator","image-security"],
 designer: ["website-design-explorer","web-styler","image-security","web-bundler","color-picker","currency-converter","code-translator","online-code-compiler"],
 developer: ["online-code-compiler","web-bundler","code-translator","web-styler","website-design-explorer","image-security","json-formatter","timestamp"],
 cybersecurity: ["image-security","online-code-compiler","code-translator","web-bundler","website-design-explorer","web-styler","timestamp","json-formatter"]
};
function prioritizeTools(tools) {
 const combined = [...new Set(userProfessions.flatMap(profession => PROFESSION_TOOL_ORDER[profession] || []))];
 if (!combined.length) return tools;
 const rank = new Map(combined.map((id, index) => [id, index]));
 return [...tools].sort((a, b) => (rank.get(a.id) ?? 1000) - (rank.get(b.id) ?? 1000));
}
async function loadUserProfession(user) {
 userProfessions = [];
 if (user?.id) {
  try {
   const { data, error } = await (await import("./modules/supabase.js")).supabase
    .from("profiles").select("profession, professions").eq("id", user.id).maybeSingle();
   if (!error) userProfessions = Array.isArray(data?.professions) && data.professions.length ? data.professions : (data?.profession ? [data.profession] : []);
  } catch (error) { console.warn("Unable to load profession preference:", error); }
 }
 renderHome();
 if (!$("#toolsView").classList.contains("hidden")) renderAllTools();
}
function iconSvg(kind = "code") {
 const paths = {
  text:'<path d="M4 5h16M12 5v14M8 19h8"/>',
  encoding:'<path d="m8 6-5 6 5 6m8-12 5 6-5 6m-3-14-2 16"/>',
  colors:'<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/>',
  developer:'<path d="m8 6-5 6 5 6m8-12 5 6-5 6m-3-14-2 16"/>',
  home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1z"/>',
  code:'<path d="m8 6-5 6 5 6m8-12 5 6-5 6m-3-14-2 16"/>'
 };
 return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(paths[kind]||paths.code)+'</svg>';
}
function toolCard(tool) { return `<button class="tool-card" data-tool-id="${tool.id}"><div class="tool-card-top"><span class="tool-icon">${iconSvg(tool.category)}</span><span class="tool-tag">${tool.requiresPlan ? "PRO · " : ""}${categoryName(tool.category)}</span></div><strong>${tool.name}</strong><p>${tool.description}</p></button>`; }
function renderCards(container, tools) { container.innerHTML = tools.map(toolCard).join(""); container.querySelectorAll("[data-tool-id]").forEach(card => card.addEventListener("click", () => openTool(card.dataset.toolId))); }
function renderHome() { renderCards($("#featuredTools"), prioritizeTools(TOOLS.filter(tool => tool.featured))); }
function renderAllTools() { const visible = prioritizeTools(filterTools(TOOLS, searchQuery, activeCategory)); renderCards($("#allTools"), visible); $("#emptyState").classList.toggle("hidden", visible.length !== 0); $$(".filter-chip").forEach(chip => chip.classList.toggle("active", chip.dataset.filter === activeCategory)); }
async function openTool(id) { const tool = TOOLS.find(item => item.id === id); if (!tool) return;
 if (tool.requiresPlan === "pro") {
   const { data: { session } } = await (await import("./modules/supabase.js")).supabase.auth.getSession();
   if (!session) { showToast("سجّل الدخول أولاً للوصول إلى أدوات Pro."); $("#authOpen").click(); return; }
   try {
     const response = await fetch("/api/account/entitlements", { headers: { Authorization: "Bearer " + session.access_token } });
     const access = response.ok ? await response.json() : null;
     if (!access?.features?.features?.pro_tools) { showToast("هذه الأداة متاحة لمشتركي Pro وBusiness ذوي الاشتراك النشط."); return; }
   } catch { showToast("تعذر التحقق من صلاحية الاشتراك. حاول مرة أخرى."); return; }
 }
 activeTool = tool; $("#activeToolIcon").innerHTML = iconSvg(tool.category); $("#activeToolTitle").textContent = tool.name; $("#activeToolDescription").textContent = tool.description; $("#activeToolCategory").textContent = categoryName(tool.category); renderTool(tool); $("#currentSection").textContent = tool.name; showView("toolView"); closeSidebar(); }

async function openForDevStudio() {
 const { data: { session } } = await (await import("./modules/supabase.js")).supabase.auth.getSession();
 if (!session) { showToast("سجّل الدخول أولاً للوصول إلى ForDev Studio."); $("#authOpen").click(); return; }
 try {
  const response = await fetch("/api/account/entitlements", { headers: { Authorization: "Bearer " + session.access_token } });
  const access = response.ok ? await response.json() : null;
  if (!access?.features?.features?.pro_tools) { showToast("ForDev Studio والمحرر متاحان لمشتركي Pro وBusiness ذوي الاشتراك النشط."); return; }
  const frame = $("#fordevFrame");
  if (frame && !frame.src) frame.src = "/fordev/index.html";
  $("#currentSection").textContent = "ForDev Studio";
  showView("fordevView");
  setActiveNavigation("fordev");
  closeSidebar();
 } catch { showToast("تعذر التحقق من صلاحية الاشتراك. حاول مرة أخرى."); }
}
function initForDevBridge() {
 const frame = $("#fordevFrame");
 if (!frame) return;
 frame.addEventListener("load", () => {
  let saved = null;
  try { saved = localStorage.getItem("fordev_studio_pro_editor_v1"); } catch {}
  frame.contentWindow?.postMessage({ type: "fordev:storage-init", value: saved }, "*");
 });
 window.addEventListener("message", async (event) => {
  if (event.source !== frame.contentWindow || event.origin !== "null") return;
  const msg = event.data || {};
  if (msg.type === "fordev:storage-save") {
   if (msg.key !== "fordev_studio_pro_editor_v1" || typeof msg.value !== "string" || msg.value.length > 1200000) return;
   try { localStorage.setItem(msg.key, msg.value); } catch {}
   return;
  }
  if (msg.type !== "fordev:run" || typeof msg.requestId !== "string") return;
  const reply = (payload) => frame.contentWindow?.postMessage({ type: "fordev:run-result", requestId: msg.requestId, ...payload }, "*");
  const ext = String(msg.ext || "").toLowerCase();
  const compilers = { js:"nodejs-24", mjs:"nodejs-24", py:"python-3.14", php:"php-8.5", java:"openjdk-25", cpp:"g++-15", cc:"g++-15", c:"gcc-15", cs:"dotnet-csharp-10", ts:"typescript-deno", go:"go-1.26", rs:"rust-1.93", rb:"ruby-4.0", swift:"swift-6.4", kt:"kotlin-2.4", sql:"sqlite-3" };
  if (!compilers[ext] || typeof msg.code !== "string" || msg.code.length > 100000 || typeof msg.stdin !== "string" || msg.stdin.length > 65536) {
   reply({ ok:false, data:{ error:"INVALID_REQUEST", message:"امتداد أو حجم كود غير مدعوم." } }); return;
  }
  try {
   const { data: { session } } = await (await import("./modules/supabase.js")).supabase.auth.getSession();
   if (!session) { reply({ ok:false, data:{ error:"AUTH_REQUIRED", message:"سجّل الدخول مجدداً." } }); return; }
   const response = await fetch("/api/fordev/run", {
    method:"POST", headers:{ "Content-Type":"application/json", Authorization:"Bearer "+session.access_token },
    body:JSON.stringify({ compiler:compilers[ext], code:msg.code, input:msg.stdin })
   });
   const data = await response.json().catch(()=>({}));
   if (!response.ok) { reply({ ok:false, data }); return; }
   const result = data.execution || {};
   const pick = (...values) => values.find(v => typeof v === "string" && v.trim()) || "";
   const compile = pick(result.compile_output, result.compile_stderr, result.compileStderr, result.compile?.stderr);
   const stdout = pick(result.stdout, result.output, result.result, result.run?.stdout);
   const stderr = pick(result.stderr, result.run?.stderr, result.error);
   const output = [compile, stdout, stderr].filter(Boolean).join("\n").trim() || JSON.stringify(result, null, 2);
   const exitCode = Number(result.exit_code ?? result.exitCode ?? result.run?.code ?? 0);
   reply({ ok:true, data:{ output, isError:Boolean(compile || stderr || exitCode !== 0), status:exitCode ? "Exit "+exitCode : "OK", usage:data.usage } });
  } catch (error) { reply({ ok:false, data:{ error:"RUN_FAILED", message:error.message || "تعذر تشغيل الكود." } }); }
 });
}
function openTools(category = "all") { activeCategory = category; searchQuery = ""; $("#globalSearch").value = ""; $("#toolsTitle").textContent = category === "all" ? "جميع الأدوات" : CATEGORIES[category]; $("#toolsDescription").textContent = category === "all" ? "اختر الأداة المناسبة لمهمتك وابدأ العمل مباشرة." : `استكشف أدوات ${CATEGORIES[category]}.`; $("#currentSection").textContent = category === "all" ? "جميع الأدوات" : CATEGORIES[category]; renderAllTools(); showView("toolsView"); setActiveNavigation("all-tools", category === "all" ? null : category); closeSidebar(); }
function initNavigation() { $$("[data-view]").forEach(button => button.addEventListener("click", () => { const view = button.dataset.view; if (view === "all-tools") openTools("all"); else if (view === "fordev") openForDevStudio(); else if (view === "dashboard") openDashboard(); else { showView("homeView"); $("#currentSection").textContent = "الرئيسية"; setActiveNavigation("home"); closeSidebar(); } })); $$("[data-category]").forEach(button => button.addEventListener("click", () => openTools(button.dataset.category))); $$(".filter-chip").forEach(chip => chip.addEventListener("click", () => { activeCategory = chip.dataset.filter; renderAllTools(); })); $("#backToTools").addEventListener("click", () => openTools("all")); const menuButton = $("#menuToggle"); const sidebar = $("#sidebar"); menuButton.setAttribute("aria-expanded", "false"); menuButton.addEventListener("click", () => { const isOpen = sidebar.classList.toggle("open"); menuButton.setAttribute("aria-expanded", String(isOpen)); menuButton.setAttribute("aria-label", isOpen ? "إغلاق القائمة" : "فتح القائمة"); }); document.addEventListener("click", event => { if (sidebar.classList.contains("open") && !sidebar.contains(event.target) && !menuButton.contains(event.target)) { sidebar.classList.remove("open"); menuButton.setAttribute("aria-expanded", "false"); menuButton.setAttribute("aria-label", "فتح القائمة"); } }); document.addEventListener("keydown", event => { if (event.key === "Escape") { sidebar.classList.remove("open"); menuButton.setAttribute("aria-expanded", "false"); menuButton.setAttribute("aria-label", "فتح القائمة"); } }); }
function initTheme() { setTheme(getTheme()); $("#themeToggle").addEventListener("click", () => { const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; setTheme(next); showToast(next === "light" ? "تم تفعيل الوضع الفاتح." : "تم تفعيل الوضع الداكن."); }); }
function init() { renderHome(); initNavigation(); initTheme(); initAuth(); initOnboarding(); window.addEventListener("devutills:auth-state", event => loadUserProfession(event.detail?.user || null)); window.addEventListener("devutills:profession-changed", event => { userProfessions = Array.isArray(event.detail?.professions) ? event.detail.professions : (event.detail?.profession ? [event.detail.profession] : []); renderHome(); if (!$("#toolsView").classList.contains("hidden")) renderAllTools(); }); initDashboard(); initForDevBridge(); $("#saveToolProject").addEventListener("click", () => saveToolProject(activeTool, $("#toolPanel"))); window.addEventListener("devutills:open-project", event => { const project = event.detail?.project; const content = project?.content && typeof project.content === "object" ? project.content : {}; const tool = TOOLS.find(item => item.id === content.toolId); if (!tool) { showToast("هذا المشروع لا يحتوي على حالة أداة قابلة للاستعادة."); return; } openTool(tool.id); $("#toolProjectName").value = project.name || ""; const fields = content.fields && typeof content.fields === "object" ? content.fields : {}; requestAnimationFrame(() => { let restored = 0; Object.entries(fields).forEach(([id, state]) => { const node = document.getElementById(id); if (!node || !$("#toolPanel").contains(node)) return; if (node.type === "checkbox" || node.type === "radio") node.checked = Boolean(state.checked); else if ("value" in node) node.value = state.value ?? ""; restored++; }); $("#toolProjectFeedback").textContent = restored ? `تم استعادة ${restored} حقل من المشروع.` : "هذا المشروع لا يحتوي على مدخلات محفوظة."; showToast(restored ? "تم فتح المشروع واستعادة بيانات الأداة." : "تم فتح المشروع، لكن لم توجد مدخلات محفوظة."); }); }); bindSearch(query => { searchQuery = query; if (!$("#toolsView").classList.contains("hidden")) renderAllTools(); else openTools("all"); searchQuery = query; renderAllTools(); }); }
init();