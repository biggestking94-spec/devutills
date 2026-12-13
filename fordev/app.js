(() => {
  const STORAGE_KEY = "fordev_studio_state_v2";
  const WEB3_STORAGE_KEY = "fordev_v2_web3_files_v1";
  const EDITOR_STORAGE_KEY = "fordev_studio_pro_editor_v1";
  const WEB3_SUPPORTED_TOOLS = new Set(["web-to-app", "web-pack"]);
  const JSON_ONLY_TOOLS = new Set(["web-to-app", "web-pack"]);
  const DOT_WEBSITE_URL = "https://dot-website-poi.vercel.app/";

  const RUNNER_LANG_MAP = {
    py: { language: "python", version: "3.14" },\n    c: { language: "c", version: "15" },\n    rb: { language: "ruby", version: "4.0" },\n    swift: { language: "swift", version: "6.4" },\n    kt: { language: "kotlin", version: "2.4" },
    php: { language: "php", version: "8.5" },
    java: { language: "java", version: "25" },
    cpp: { language: "c++", version: "15" },
    cc: { language: "c++", version: "15" },
    cs: { language: "csharp", version: "10" },
    ts: { language: "typescript", version: "deno" },
    go: { language: "go", version: "1.26" },
    rs: { language: "rust", version: "1.93" },
    sql: { language: "sqlite3", version: "3" },
    js: { language: "javascript", version: "24" }
  };

  const activeToolBadge = document.getElementById("activeToolBadge");
  const activeToolHint = document.getElementById("activeToolHint");

  const sourceLangEl = document.getElementById("sourceLang");
  const targetLangEl = document.getElementById("targetLang");
  const sourceCodeEl = document.getElementById("sourceCode");
  const targetCodeEl = document.getElementById("targetCode");
  const highlightedOutputEl = document.getElementById("highlightedOutput");

  const sourceLinesEl = document.getElementById("sourceLines");
  const targetLinesEl = document.getElementById("targetLines");
  const sourceStatsEl = document.getElementById("sourceStats");
  const targetStatsEl = document.getElementById("targetStats");
  const notesContentEl = document.getElementById("notesContent");

  const convertBtn = document.getElementById("convertBtn");
  const swapBtn = document.getElementById("swapBtn");
  const sampleBtn = document.getElementById("sampleBtn");
  const resetToolBtn = document.getElementById("resetToolBtn");
  const previewBtn = document.getElementById("previewBtn");
  const closePreviewBtn = document.getElementById("closePreviewBtn");
  const previewBox = document.getElementById("previewBox");
  const previewFrame = document.getElementById("previewFrame");

  const pasteBtn = document.getElementById("pasteBtn");
  const clearBtn = document.getElementById("clearBtn");
  const copyBtn = document.getElementById("copyBtn");
  const downloadBtn = document.getElementById("downloadBtn");

  const themeToggle = document.getElementById("themeToggle");
  const langToggle = document.getElementById("langToggle");
  const sunIcon = document.getElementById("sunIcon");
  const moonIcon = document.getElementById("moonIcon");
  const toastEl = document.getElementById("toast");

  const web3Panel = document.getElementById("web3FilesMode");
  const web3Tabs = web3Panel ? web3Panel.querySelectorAll(".w3-tab") : [];
  const web3NameInput = document.getElementById("w3FileName");
  const web3Editor = document.getElementById("w3Editor");
  const web3SampleBtn = document.getElementById("w3LoadSample");
  const web3PackBtn = document.getElementById("w3PackBtn");

  const defaultWeb3Files = () => [
    { name: "index.html", code: "" },
    { name: "style.css", code: "" },
    { name: "script.js", code: "" }
  ];

  let web3Files = defaultWeb3Files();
  let web3ActiveIndex = 0;
  let isToolPageOpen = false;

  const searchQueries = {
    templates: "",
    designs: "",
    motion3d: ""
  };

  let proEditorView = null;
  let proEditorFiles = {};
  let proActiveFile = "";
  let parentEditorFiles = null;

  window.addEventListener("message", (event) => {
    if (event.source !== window.parent || event.data?.type !== "fordev:storage-init") return;
    try { parentEditorFiles = event.data.value ? JSON.parse(event.data.value) : {}; } catch { parentEditorFiles = {}; }
    if (parentEditorFiles && typeof parentEditorFiles === "object") {
      proEditorFiles = parentEditorFiles;
      if (!proActiveFile || !(proActiveFile in proEditorFiles)) proActiveFile = Object.keys(proEditorFiles)[0] || "";
      renderProEditorTabs();
      mountCodeEditorInstance(document.getElementById("fdProEditorHost"), proActiveFile);
    }
  });

  let state = {
    toolId: "syntax",
    uiLang: "ar",
    theme: "dark",
    toolData: {}
  };

  const I18N = {
    ar: {
      subtitle: "Developer Conversion & Packaging Hub",
      badge: "ForDev Studio v1.0",
      heroTitle: "أدوات عملية لتحويل الأكواد وتجهيز التطبيقات للمطورين",
      heroDesc: "منصة متكاملة للمطورين تجمع بين تحويل صيغ الأكواد ونقل واجهات الويب إلى أطر التطبيقات، مع القوالب والتصاميم الجاهزة، ومعاينة حية، وحفظ تلقائي.",
      toolsHeading: "اختر الأداة المطلوبة",
      loadSample: "مثال جاهز",
      resetTool: "إعادة ضبط",
      previewBtn: "معاينة",
      sourceLabel: "المدخل:",
      targetLabel: "المخرج:",
      convertBtn: "تنفيذ",
      previewTitle: "المعاينة المباشرة (Live Preview)",
      notesTitle: "ملاحظات وإرشادات تقنية",
      copied: "تم نسخ الكود إلى الحافظة",
      pasted: "تم لصق الكود",
      cleared: "تم مسح المحرر",
      resetDone: "تمت إعادة ضبط الأداة",
      downloaded: "تم تنزيل الملف بنجاح",
      navTools: "الأدوات",
      navTemplates: "القوالب",
      navDesigns: "التصاميم الجاهزة",
      navEditor: "المحرر",
      navMotion3d: "3D & Motion",
      backToTools: "← رجوع إلى الأدوات",
      jsonOnlyBtn: "إنشاء وتنزيل ملف JSON",
      edTitle: "محرر ForDev البرمجي",
      edNewFile: "+ ملف",
      edRun: "▶ تشغيل",
      edCopy: "نسخ",
      edDownload: "تنزيل",
      edBack: "← رجوع إلى المحرر",
      edPreviewTitle: "نتيجة التشغيل والمعاينة",
      edEmpty: "لا يوجد ملف معروض حاليًا. اضغط «+ ملف» لإنشاء ملف جديد أو «إدراج» من القوالب والتصاميم و3D."
    },
    en: {
      subtitle: "Developer Conversion & Packaging Hub",
      badge: "ForDev Studio v1.0",
      heroTitle: "Practical Tools for Code Conversion & App Packaging",
      heroDesc: "A unified developer hub for converting code syntax, migrating web UI to Kivy, Tkinter, and Flutter, and packaging templates and ready designs.",
      toolsHeading: "Select a Tool",
      loadSample: "Load Sample",
      resetTool: "Reset",
      previewBtn: "Preview",
      sourceLabel: "Input:",
      targetLabel: "Output:",
      convertBtn: "Run",
      previewTitle: "Live Preview",
      notesTitle: "Technical Notes & Guidelines",
      copied: "Code copied to clipboard",
      pasted: "Code pasted",
      cleared: "Editor cleared",
      resetDone: "Tool reset to default",
      downloaded: "File downloaded successfully",
      navTools: "Tools",
      navTemplates: "Templates",
      navDesigns: "Ready Designs",
      navEditor: "Editor",
      navMotion3d: "3D & Motion",
      backToTools: "← Back to Tools",
      jsonOnlyBtn: "Generate & Download JSON File",
      edTitle: "ForDev Code Editor",
      edNewFile: "+ File",
      edRun: "▶ Run",
      edCopy: "Copy",
      edDownload: "Download",
      edBack: "← Back to Editor",
      edPreviewTitle: "Run & Preview Output",
      edEmpty: "No file is open right now. Click «+ File» to create one or «Insert» from Templates, Designs, or 3D."
    }
  };

  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) {
      console.info(msg);
      return;
    }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2300);
  }

  window.showToast = showToast;

  function closeForDevEditor() {
    closeStandalonePreviewPage();
  }

  function openForDevEditor() {
    initForDevProEditor();
    const centerMount = document.getElementById("fordevCenterEditorMount");
    const slot = document.getElementById("fordevEditorSlot");
    if (centerMount && slot && slot.parentElement !== centerMount) {
      centerMount.appendChild(slot);
    }
    if (slot) slot.classList.add("editor-slot-open");
    applyEditorLanguage(state.uiLang);
    window.setForDevNavActive?.("editor");
  }

  function buildDevelopedByHtml(lang = state.uiLang) {
    if (lang === "en") {
      return `Developed by <a href="${DOT_WEBSITE_URL}" target="_blank" rel="noopener noreferrer" class="dot-author-link">DOT</a>`;
    }
    return `طور بواسطة <a href="${DOT_WEBSITE_URL}" target="_blank" rel="noopener noreferrer" class="dot-author-link">DOT</a>`;
  }

  function refreshAllFooters() {
    document.querySelectorAll(".section-end-footer, .site-footer").forEach((el) => {
      el.innerHTML = buildDevelopedByHtml(state.uiLang);
    });
  }

  function ensureBottomNavWithoutBackgrounds() {
    const existingItem = document.querySelector("[data-bnav]");
    const navBar =
      (existingItem && existingItem.parentElement) ||
      document.querySelector(".bottom-nav, nav.bottom-bar, .mobile-nav, footer nav");
    if (!navBar) return;

    navBar.classList.add("fordev-4-nav");
    navBar
      .querySelectorAll('[data-bnav="fonts"], [data-bnav="icons"], [data-bnav="backgrounds"]')
      .forEach((oldBtn) => oldBtn.remove());

    const dict = I18N[state.uiLang] || I18N.ar;

    const getOrCreateNavBtn = (key, label, svgInner) => {
      let btn = navBar.querySelector(`[data-bnav="${key}"]`);
      if (!btn) {
        btn = document.createElement("button");
        btn.type = "button";
        btn.className = existingItem
          ? existingItem.className.replace(/\bactive\b/g, "").trim()
          : "bnav-item";
        btn.dataset.bnav = key;
        btn.innerHTML = `
          <span class="bnav-icon">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              ${svgInner}
            </svg>
          </span>
          <span class="bnav-label">${label}</span>
        `;
      } else {
        btn.classList.remove("hidden");
        btn.style.display = "";
        const labelEl = btn.querySelector(".bnav-label") || btn.querySelector("span:last-child");
        if (labelEl) labelEl.textContent = label;
      }
      return btn;
    };

    const templatesBtn = getOrCreateNavBtn(
      "templates",
      dict.navTemplates,
      `<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="8" height="6" rx="2"/><path d="M15 14h6"/><path d="M15 18h6"/>`
    );

    const designsBtn = getOrCreateNavBtn(
      "designs",
      dict.navDesigns,
      `<path d="M12 2l2.6 5.4L20 10l-5.4 2.6L12 18l-2.6-5.4L4 10l5.4-2.6L12 2z"/><path d="M19 16v4"/><path d="M21 18h-4"/>`
    );

    const editorBtn = getOrCreateNavBtn(
      "editor",
      dict.navEditor,
      `<path d="m8 8-4 4 4 4"/><path d="m16 8 4 4-4 4"/><path d="m14 5-4 14"/>`
    );

    const motion3dBtn = getOrCreateNavBtn(
      "motion3d",
      dict.navMotion3d,
      `<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="m12 12 8-4.5"/><path d="M12 12v9"/><path d="m12 12-8-4.5"/>`
    );

    const toolsBtn = getOrCreateNavBtn(
      "tools",
      dict.navTools,
      `<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>`
    );

    [templatesBtn, designsBtn, editorBtn, motion3dBtn, toolsBtn].forEach((btn) => {
      navBar.appendChild(btn);
    });

    if (!document.getElementById("fordevEditorSlot")) {
      const emptySlot = document.createElement("div");
      emptySlot.id = "fordevEditorSlot";
      emptySlot.className = "fordev-editor-empty-slot";
      document.body.appendChild(emptySlot);
    }
  }

  function triggerFileDownload(filename, content, mime = "text/html;charset=utf-8") {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function buildJsonOnlyPayload() {
    const htmlCode = (web3Files?.[0]?.code ?? sourceCodeEl?.value ?? "").trim();
    const cssCode = (web3Files?.[1]?.code ?? "").trim();
    const jsCode = (web3Files?.[2]?.code ?? "").trim();

    return JSON.stringify(
      {
        studio: "ForDev Studio",
        developer: "DOT",
        tool: state.toolId,
        files: {
          "index.html": htmlCode,
          "style.css": cssCode,
          "script.js": jsCode
        }
      },
      null,
      2
    );
  }

  function exportJsonOnlyFile() {
    if (!JSON_ONLY_TOOLS.has(state.toolId)) return;
    const jsonText = buildJsonOnlyPayload();
    renderOutput(jsonText);
    renderNotes([
      state.uiLang === "ar"
        ? "تم إنشاء ملف JSON وتنزيله (fordev-build.json)."
        : "JSON file generated and downloaded (fordev-build.json)."
    ]);
    triggerFileDownload("fordev-build.json", jsonText, "application/json;charset=utf-8");
    showToast(
      state.uiLang === "ar" ? "تم إنشاء وتنزيل ملف JSON" : "JSON file downloaded"
    );
  }

  function syncJsonOnlyVisibility(toolId) {
    document.getElementById("fordevRealBuildPanel")?.remove();
    const box = document.getElementById("fordevJsonOnlyBox");
    if (!box) return;
    const allowed = JSON_ONLY_TOOLS.has(toolId);
    box.classList.toggle("hidden", !allowed);
    box.style.display = allowed ? "flex" : "none";
  }

  function ensureJsonOnlyBox(workspaceSec) {
    document.getElementById("fordevRealBuildPanel")?.remove();
    if (!workspaceSec || workspaceSec.querySelector("#fordevJsonOnlyBox")) return;

    const dict = I18N[state.uiLang] || I18N.ar;
    const box = document.createElement("div");
    box.id = "fordevJsonOnlyBox";
    box.className = "fordev-json-only-box";
    box.style.marginTop = "12px";
    box.style.justifyContent = "center";
    box.innerHTML = `<button type="button" id="fdJsonOnlyBtn" class="btn btn-primary">${dict.jsonOnlyBtn}</button>`;

    const notesSec = workspaceSec.querySelector(".notes-section");
    if (notesSec) workspaceSec.insertBefore(box, notesSec);
    else workspaceSec.appendChild(box);

    box.querySelector("#fdJsonOnlyBtn")?.addEventListener("click", exportJsonOnlyFile);
    syncJsonOnlyVisibility(state.toolId);
  }

  function applyJsonOnlyLanguage(lang) {
    const dict = I18N[lang] || I18N.ar;
    const btn = document.getElementById("fdJsonOnlyBtn");
    if (btn) btn.textContent = dict.jsonOnlyBtn;
  }

  function applyEditorLanguage(lang = state.uiLang) {
    const dict = I18N[lang] || I18N.ar;
    const slot = document.getElementById("fordevEditorSlot");
    if (!slot) return;

    const titleEl = slot.querySelector(".fd-pro-editor-title span");
    if (titleEl) titleEl.textContent = dict.edTitle;

    const newBtn = slot.querySelector("#fdEdNewFileBtn");
    if (newBtn) newBtn.textContent = dict.edNewFile;

    const runBtn = slot.querySelector("#fdEdRunBtn");
    if (runBtn) runBtn.textContent = dict.edRun;

    const copyBtnEl = slot.querySelector("#fdEdCopyBtn");
    if (copyBtnEl) copyBtnEl.textContent = dict.edCopy;

    const dlBtn = slot.querySelector("#fdEdDownloadBtn");
    if (dlBtn) dlBtn.textContent = dict.edDownload;

    const closePrevBtn = slot.querySelector("#fdEdClosePreviewBtn");
    if (closePrevBtn) closePrevBtn.textContent = dict.edBack;

    const prevTitle = slot.querySelector(".fd-preview-bar span");
    if (prevTitle) prevTitle.textContent = dict.edPreviewTitle;

    const emptyEl = slot.querySelector(".fd-empty-editor-state");
    if (emptyEl) emptyEl.textContent = dict.edEmpty;
  }

  function syncHybridToolView() {
    const toolsPage =
      document.querySelector('.fordev-page-section[data-page-key="tools"]') ||
      document.getElementById("fordevHorizontalStage")?.firstElementChild;
    if (!toolsPage) return;
    toolsPage.classList.toggle("tool-detail-open", isToolPageOpen);
    toolsPage.scrollTop = 0;
  }

  function openToolSeparatePage(toolId, autoRun = true) {
    if (!toolId) return;
    closeForDevEditor();
    selectTool(toolId, autoRun);
    isToolPageOpen = true;
    syncHybridToolView();
    const toolsPage = document.querySelector('.fordev-page-section[data-page-key="tools"]');
    if (toolsPage) {
      toolsPage.classList.add("tool-detail-open");
      toolsPage.scrollTop = 0;
    }
    if (typeof window.goToForDevSection === "function") {
      window.goToForDevSection("tools");
    }
  }

  function closeToolSeparatePage() {
    isToolPageOpen = false;
    syncHybridToolView();
  }

  window.openForDevToolPage = openToolSeparatePage;
  window.closeForDevToolPage = closeToolSeparatePage;

  function loadSavedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        state = {
          toolId: parsed.toolId || "syntax",
          uiLang: parsed.uiLang || "ar",
          theme: parsed.theme || "dark",
          toolData: parsed.toolData && typeof parsed.toolData === "object" ? parsed.toolData : {}
        };
      }
    } catch {}
  }

  function saveState() {
    state.toolData[state.toolId] = {
      sourceLang: sourceLangEl.value,
      targetLang: targetLangEl.value,
      sourceCode: sourceCodeEl.value,
      targetCode: targetCodeEl.value
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  function saveWeb3Files() {
    try {
      localStorage.setItem(WEB3_STORAGE_KEY, JSON.stringify(web3Files));
    } catch {}
  }

  function loadWeb3Files() {
    try {
      const raw = localStorage.getItem(WEB3_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length === 3) {
        web3Files = parsed.map((item, idx) => ({
          name: typeof item?.name === "string" ? item.name : defaultWeb3Files()[idx].name,
          code: typeof item?.code === "string" ? item.code : ""
        }));
      }
    } catch {}
  }

  function updateLineNumbers(text, linesEl) {
    const count = text ? text.split("\n").length : 1;
    linesEl.textContent = Array.from({ length: count }, (_, i) => i + 1).join("\n");
  }

  function updateStats(text, statsEl) {
    const lines = text ? text.split("\n").length : 0;
    const chars = text ? text.length : 0;
    statsEl.textContent =
      state.uiLang === "ar" ? `${lines} أسطر | ${chars} حرف` : `${lines} lines | ${chars} chars`;
  }

  function renderOutput(code) {
    const safeCode = code || "";
    targetCodeEl.value = safeCode;
    highlightedOutputEl.innerHTML = CodeConverter.highlightSyntax(safeCode);
    updateLineNumbers(safeCode, targetLinesEl);
    updateStats(safeCode, targetStatsEl);
  }

  function renderNotes(notes) {
    if (!notes || !notes.length) {
      notesContentEl.innerHTML = "";
      return;
    }
    notesContentEl.innerHTML = `<ul>${notes.map((n) => `<li>${n}</li>`).join("")}</ul>`;
  }

  function populateSelect(selectEl, options, selectedValue) {
    selectEl.innerHTML = options
      .map((opt) => `<option value="${opt.value}">${opt.label}</option>`)
      .join("");
    if (selectedValue && options.some((o) => o.value === selectedValue)) {
      selectEl.value = selectedValue;
    }
  }

  function canPreviewCurrentTool() {
    return (
      state.toolId === "web-to-app" ||
      state.toolId === "web-pack" ||
      sourceLangEl.value === "html" ||
      sourceLangEl.value === "html-site"
    );
  }

  function syncPreviewAvailability() {
    const allowed = canPreviewCurrentTool();
    previewBtn.classList.toggle("hidden", !allowed);
    if (!allowed) previewBox.classList.add("hidden");
  }

  function syncWeb3Visibility(toolId) {
    if (!web3Panel) return;
    const isWebTool = WEB3_SUPPORTED_TOOLS.has(toolId);
    web3Panel.classList.toggle("hidden", !isWebTool);
    web3Panel.style.display = isWebTool ? "block" : "none";
  }

  function renderWeb3Slot(index) {
    if (!web3Panel || !web3NameInput || !web3Editor) return;
    web3ActiveIndex = index;
    web3Tabs.forEach((tab, i) => tab.classList.toggle("active", i === index));
    web3NameInput.value = web3Files[index].name;
    web3Editor.value = web3Files[index].code;
  }

  function resetWeb3Files() {
    web3Files = defaultWeb3Files();
    try {
      localStorage.removeItem(WEB3_STORAGE_KEY);
    } catch {}
    renderWeb3Slot(0);
  }

  function selectTool(toolId, autoRun = true) {
    state.toolId = toolId;
    syncWeb3Visibility(toolId);
    syncJsonOnlyVisibility(toolId);

    const cfg = TOOLS_CONFIG[toolId] || TOOLS_CONFIG.syntax;

    document.querySelectorAll(".tool-card").forEach((card) => {
      card.classList.toggle("active", card.dataset.tool === toolId);
    });

    activeToolBadge.textContent = state.uiLang === "ar" ? cfg.titleAr : cfg.titleEn;
    activeToolHint.textContent = state.uiLang === "ar" ? cfg.hintAr : cfg.hintEn;

    const savedTool = state.toolData[toolId];
    populateSelect(sourceLangEl, cfg.sources, savedTool?.sourceLang || cfg.defaultSource);
    populateSelect(targetLangEl, cfg.targets, savedTool?.targetLang || cfg.defaultTarget);

    sourceCodeEl.value = savedTool?.sourceCode !== undefined ? savedTool.sourceCode : cfg.sample;
    updateLineNumbers(sourceCodeEl.value, sourceLinesEl);
    updateStats(sourceCodeEl.value, sourceStatsEl);

    syncPreviewAvailability();

    if (autoRun) runTool();
    else if (savedTool?.targetCode !== undefined) renderOutput(savedTool.targetCode);

    saveState();
  }

  function runTool() {
    const result = CodeConverter.process({
      toolId: state.toolId,
      sourceLang: sourceLangEl.value,
      targetLang: targetLangEl.value,
      code: sourceCodeEl.value
    });

    renderOutput(result.code);
    renderNotes(result.notes);
    saveState();

    if (!previewBox.classList.contains("hidden")) updatePreviewFrame();
  }

  function updatePreviewFrame() {
    const code = sourceCodeEl.value || "";
    const wrappedHtml = /<html[\s>]/i.test(code)
      ? code
      : `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>body{font-family:system-ui,sans-serif;padding:16px;background:#f8fafc;color:#0f172a;}.card{background:#ffffff;padding:16px;border-radius:10px;box-shadow:0 2px 8px rgba(0,0,0,0.08);}button{background:#2563eb;color:#ffffff;border:none;padding:8px 14px;border-radius:6px;cursor:pointer;}</style></head><body>${code}</body></html>`;
    previewFrame.srcdoc = wrappedHtml;
  }

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    if (theme === "light") {
      sunIcon?.classList.remove("hidden");
      moonIcon?.classList.add("hidden");
    } else {
      sunIcon?.classList.add("hidden");
      moonIcon?.classList.remove("hidden");
    }
    if (proEditorView && proActiveFile && proActiveFile in proEditorFiles) {
      mountCodeEditorInstance(document.getElementById("fdProEditorHost"), proActiveFile);
    }
    saveState();
  }

  function applyUiLanguage(lang) {
    state.uiLang = lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    if (langToggle) langToggle.textContent = lang === "ar" ? "EN" : "عربي";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (I18N[lang] && I18N[lang][key]) el.textContent = I18N[lang][key];
    });

    const cfg = TOOLS_CONFIG[state.toolId];
    if (cfg) {
      activeToolBadge.textContent = lang === "ar" ? cfg.titleAr : cfg.titleEn;
      activeToolHint.textContent = lang === "ar" ? cfg.hintAr : cfg.hintEn;
    }

    const backBtn = document.getElementById("backToToolsBtn");
    if (backBtn) backBtn.textContent = (I18N[lang] || I18N.ar).backToTools;

    const navLabelMap = {
      templates: (I18N[lang] || I18N.ar).navTemplates,
      designs: (I18N[lang] || I18N.ar).navDesigns,
      editor: (I18N[lang] || I18N.ar).navEditor,
      motion3d: (I18N[lang] || I18N.ar).navMotion3d,
      tools: (I18N[lang] || I18N.ar).navTools
    };

    document.querySelectorAll("[data-bnav]").forEach((item) => {
      const key = item.dataset.bnav;
      const labelEl = item.querySelector(".bnav-label");
      if (labelEl && navLabelMap[key]) labelEl.textContent = navLabelMap[key];
    });

    applyJsonOnlyLanguage(lang);
    applyEditorLanguage(lang);
    refreshAllFooters();
    updateStats(sourceCodeEl.value, sourceStatsEl);
    updateStats(targetCodeEl.value, targetStatsEl);
    ensureBottomNavWithoutBackgrounds();
    saveState();
  }

  function getDownloadFilename() {
    const map = {
      javascript: "fordev-output.js",
      python: "fordev-output.py",
      "python-dict": "fordev-dict.py",
      kivy: "main.py",
      tkinter: "app_gui.py",
      flutter: "fordev_widget.dart",
      "react-native": "ForDevScreen.jsx",
      "apk-buildozer": "buildozer.spec",
      "briefcase-app": "pyproject.toml",
      "pwa-bundle": "manifest.json",
      "android-webview": "MainActivity.kt",
      formatted: "formatted-output.txt"
    };
    return map[targetLangEl.value] || "fordev-output.txt";
  }

  convertBtn?.addEventListener("click", runTool);

  swapBtn?.addEventListener("click", () => {
    const src = sourceLangEl.value;
    const tgt = targetLangEl.value;
    const hasSrcInTgt = [...targetLangEl.options].some((o) => o.value === src);
    const hasTgtInSrc = [...sourceLangEl.options].some((o) => o.value === tgt);

    if (hasSrcInTgt && hasTgtInSrc) {
      sourceLangEl.value = tgt;
      targetLangEl.value = src;
      if (targetCodeEl.value.trim()) {
        sourceCodeEl.value = targetCodeEl.value;
        updateLineNumbers(sourceCodeEl.value, sourceLinesEl);
        updateStats(sourceCodeEl.value, sourceStatsEl);
      }
      runTool();
    }
  });

  sampleBtn?.addEventListener("click", () => {
    const cfg = TOOLS_CONFIG[state.toolId];
    if (!cfg) return;
    sourceCodeEl.value = cfg.sample;
    updateLineNumbers(sourceCodeEl.value, sourceLinesEl);
    updateStats(sourceCodeEl.value, sourceStatsEl);
    runTool();
  });

  resetToolBtn?.addEventListener("click", () => {
    delete state.toolData[state.toolId];
    if (WEB3_SUPPORTED_TOOLS.has(state.toolId)) resetWeb3Files();
    selectTool(state.toolId, true);
    showToast(I18N[state.uiLang].resetDone);
  });

  previewBtn?.addEventListener("click", () => {
    if (!canPreviewCurrentTool()) return;
    previewBox.classList.remove("hidden");
    updatePreviewFrame();
  });

  closePreviewBtn?.addEventListener("click", () => {
    previewBox.classList.add("hidden");
  });

  sourceCodeEl?.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const start = sourceCodeEl.selectionStart;
      const end = sourceCodeEl.selectionEnd;
      const indent = "    ";
      sourceCodeEl.value =
        sourceCodeEl.value.substring(0, start) + indent + sourceCodeEl.value.substring(end);
      sourceCodeEl.selectionStart = sourceCodeEl.selectionEnd = start + indent.length;
      updateLineNumbers(sourceCodeEl.value, sourceLinesEl);
      updateStats(sourceCodeEl.value, sourceStatsEl);
      saveState();
    }
  });

  sourceCodeEl?.addEventListener("input", () => {
    updateLineNumbers(sourceCodeEl.value, sourceLinesEl);
    updateStats(sourceCodeEl.value, sourceStatsEl);
    saveState();
    if (!previewBox.classList.contains("hidden")) updatePreviewFrame();
  });

  sourceCodeEl?.addEventListener("scroll", () => {
    sourceLinesEl.scrollTop = sourceCodeEl.scrollTop;
  });

  highlightedOutputEl?.addEventListener("scroll", () => {
    targetLinesEl.scrollTop = highlightedOutputEl.scrollTop;
  });

  sourceLangEl?.addEventListener("change", () => {
    syncPreviewAvailability();
    saveState();
  });

  targetLangEl?.addEventListener("change", runTool);

  pasteBtn?.addEventListener("click", async () => {
    try {
      const text = await navigator.clipboard.readText();
      sourceCodeEl.value = text;
      updateLineNumbers(sourceCodeEl.value, sourceLinesEl);
      updateStats(sourceCodeEl.value, sourceStatsEl);
      saveState();
      showToast(I18N[state.uiLang].pasted);
    } catch {
      sourceCodeEl.focus();
    }
  });

  clearBtn?.addEventListener("click", () => {
    sourceCodeEl.value = "";
    renderOutput("");
    updateLineNumbers("", sourceLinesEl);
    updateStats("", sourceStatsEl);
    saveState();
    showToast(I18N[state.uiLang].cleared);
  });

  copyBtn?.addEventListener("click", async () => {
    if (!targetCodeEl.value) return;
    try {
      await navigator.clipboard.writeText(targetCodeEl.value);
      showToast(I18N[state.uiLang].copied);
    } catch {
      showToast("تعذر النسخ تلقائيًا");
    }
  });

  downloadBtn?.addEventListener("click", () => {
    if (!targetCodeEl.value) return;
    const blob = new Blob([targetCodeEl.value], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = getDownloadFilename();
    a.click();
    URL.revokeObjectURL(url);
    showToast(I18N[state.uiLang].downloaded);
  });

  themeToggle?.addEventListener("click", () => {
    applyTheme(state.theme === "dark" ? "light" : "dark");
  });

  langToggle?.addEventListener("click", () => {
    applyUiLanguage(state.uiLang === "ar" ? "en" : "ar");
  });

  if (web3Panel) {
    web3Tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        renderWeb3Slot(Number(tab.dataset.w3));
      });
    });

    web3NameInput?.addEventListener("input", (e) => {
      web3Files[web3ActiveIndex].name = e.target.value;
      saveWeb3Files();
    });

    web3Editor?.addEventListener("input", (e) => {
      web3Files[web3ActiveIndex].code = e.target.value;
      saveWeb3Files();
    });

    web3SampleBtn?.addEventListener("click", () => {
      web3Files = [
        { name: "index.html", code: '<div class="card">\n  <h3>ForDev Studio</h3>\n  <button>Start</button>\n</div>' },
        { name: "style.css", code: ".card {\n  padding: 16px;\n  border-radius: 12px;\n}" },
        { name: "script.js", code: "console.log('3 web files bundled');" }
      ];
      saveWeb3Files();
      renderWeb3Slot(web3ActiveIndex);
    });

    web3PackBtn?.addEventListener("click", () => {
      const htmlCode = web3Files[0]?.code || "";
      const cssCode = web3Files[1]?.code || "";
      const jsCode = web3Files[2]?.code || "";

      const combined =
        state.toolId === "web-pack"
          ? [
              "<!DOCTYPE html>",
              '<html lang="ar" dir="rtl">',
              "<head>",
              '  <meta charset="UTF-8" />',
              '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
              "  <title>ForDev Web App</title>",
              "  <style>",
              cssCode,
              "  </style>",
              "</head>",
              "<body>",
              htmlCode,
              "  <script>",
              jsCode,
              "  </script>",
              "</body>",
              "</html>"
            ].join("\n")
          : web3Files
              .map((f, i) => `/* --- FILE ${i + 1}: ${f.name || `file_${i + 1}`} --- */\n${f.code}`)
              .join("\n\n");

      sourceCodeEl.value = combined;
      updateLineNumbers(sourceCodeEl.value, sourceLinesEl);
      updateStats(sourceCodeEl.value, sourceStatsEl);
      runTool();
    });

    loadWeb3Files();
    renderWeb3Slot(0);
  }

  function insertAssetIntoEditor(snippet, label = "العنصر", fileName = "index.html") {
    if (!snippet) return;
    initForDevProEditor();

    const targetFile = fileName || "index.html";
    proEditorFiles = { [targetFile]: snippet };
    proActiveFile = targetFile;
    saveProEditorFiles();

    closeStandalonePreviewPage();
    renderProEditorTabs();
    mountCodeEditorInstance(document.getElementById("fdProEditorHost"), proActiveFile);
    applyEditorLanguage(state.uiLang);
    openForDevEditor();
    window.goToForDevSection?.("editor");
    showToast(
      state.uiLang === "ar"
        ? `تم فتح ${label} في المحرر (${proActiveFile})`
        : `Opened ${label} in Editor (${proActiveFile})`
    );
  }

  function runTemplateCodePreview(code, title = "قالب ويب", ext = "html") {
    if (!code) return;
    initForDevProEditor();

    const targetFile = "index.html";
    proEditorFiles = { [targetFile]: code };
    proActiveFile = targetFile;
    saveProEditorFiles();

    closeStandalonePreviewPage();
    renderProEditorTabs();
    mountCodeEditorInstance(document.getElementById("fdProEditorHost"), proActiveFile);
    applyEditorLanguage(state.uiLang);
    openForDevEditor();
    window.goToForDevSection?.("editor");
    showToast(
      state.uiLang === "ar"
        ? `تم تحميل ${title} في المحرر (${targetFile})`
        : `Loaded ${title} in Editor (${targetFile})`
    );
  }

  function updateSectionCountBadge(sectionKey, count) {
    const badge = document.querySelector(`[data-search-count="${sectionKey}"]`);
    if (badge) badge.textContent = `${count} عنصر`;
  }

  function buildSafeTemplatePreview(tpl = {}) {
    if (tpl.previewHtml && !String(tpl.previewHtml).includes("undefined")) {
      return tpl.previewHtml;
    }
    const name = String(tpl.brandName || tpl.title || "قالب ويب").trim();
    const p = tpl.primaryColor || "#38bdf8";
    const s = tpl.secondaryColor || "#818cf8";
    const sections = Array.isArray(tpl.sections) ? tpl.sections : [];
    const chips = sections
      .slice(0, 3)
      .map(
        (sec) =>
          `<div style="padding:5px 8px;border-radius:7px;background:rgba(15,23,42,0.85);border-right:3px solid ${p};color:#e2e8f0;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${String(sec || "")}</div>`
      )
      .join("");

    return `
      <div style="background:#090d16;border:1px solid rgba(148,163,184,0.22);border-radius:11px;padding:8px;display:flex;flex-direction:column;gap:6px;">
        <div style="padding:6px 10px;border-radius:8px;background:linear-gradient(135deg,${p},${s});color:#fff;font-size:11px;font-weight:800;display:flex;justify-content:space-between;align-items:center;">
          <span>${name}</span>
          <span style="font-size:9px;opacity:0.9;">${sections.length} عناصر</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:4px;">
          ${chips || `<div style="font-size:10px;color:#94a3b8;">جاهز للتخصيص</div>`}
        </div>
      </div>
    `;
  }

  function ensureTemplateLangFilterBar(templatesSec) {
    if (!templatesSec) return;
    templatesSec.querySelector("#fdTplLangFilterBar")?.remove();
  }

  function renderTemplatesSection() {
    const templatesSec = document.querySelector('[data-page-key="templates"]');
    const gridEl = templatesSec?.querySelector(".asset-grid");
    if (!gridEl) return;

    ensureTemplateLangFilterBar(templatesSec);

    const tplLib = window.ForDevTemplatesLibrary;
    const rawItems = tplLib ? tplLib.search(searchQueries.templates || "") : [];

    const items = rawItems.map((tpl) => {
      const safeTitle = String(tpl.title || tpl.brandName || "قالب ويب").trim();
      const safeBrand = String(tpl.brandName || "").trim();
      const safeCategory = String(tpl.category || "قالب ويب").trim();
      const safePrimary = tpl.primaryColor || "#38bdf8";
      const safeSecondary = tpl.secondaryColor || "#818cf8";
      const safeSections = Array.isArray(tpl.sections) ? tpl.sections : [];

      const generatedCode =
        typeof tplLib?.generate === "function"
          ? tplLib.generate(tpl.id)
          : typeof tpl.buildCode === "function"
          ? tpl.buildCode()
          : tpl.code;

      const safeCode =
        generatedCode && !String(generatedCode).includes("undefined")
          ? generatedCode
          : `<div class="template-box"><h3>${safeBrand || safeTitle}</h3></div>`;

      const safePreview = buildSafeTemplatePreview({
        ...tpl,
        title: safeTitle,
        brandName: safeBrand || safeTitle,
        primaryColor: safePrimary,
        secondaryColor: safeSecondary,
        sections: safeSections
      });

      return {
        ...tpl,
        title: safeTitle,
        brandName: safeBrand,
        category: safeCategory,
        primaryColor: safePrimary,
        secondaryColor: safeSecondary,
        sections: safeSections,
        fileExt: "html",
        runnable: true,
        previewHtml: safePreview,
        code: safeCode
      };
    });

    updateSectionCountBadge("templates", items.length);

    gridEl.innerHTML = items.length
      ? items
          .map((tpl) => {
            const secListHtml = tpl.sections
              .map((secText) => `<li class="tpl-sec-item"><span>${String(secText || "")}</span></li>`)
              .join("");

            const codeSnippet = tpl.code.split("\n").slice(0, 14).join("\n");
            const highlightedSnippet = colorizeCodeText(codeSnippet, "template.html");

            return `
          <div class="asset-card tpl-customizer-card" data-tpl-card="${tpl.id}">
            <div class="tpl-card-top">
              <span class="asset-meta">${tpl.category}</span>
            </div>
            <div class="asset-preview">${tpl.previewHtml}</div>
            <div class="asset-title">${tpl.title}</div>

            <div class="tpl-controls">
              <input type="text" class="tpl-name-input" data-tpl-name="${tpl.id}" value="${tpl.brandName}" placeholder="اسم الموقع أو صفحة الويب" />
              <div class="tpl-colors-row">
                <label>أساسي <input type="color" data-tpl-pcolor="${tpl.id}" value="${tpl.primaryColor}" /></label>
                <label>ثانوي <input type="color" data-tpl-scolor="${tpl.id}" value="${tpl.secondaryColor}" /></label>
              </div>
              <ul class="tpl-sec-list">${secListHtml}</ul>
            </div>

            <div class="tpl-syntax-box">
              <pre class="tpl-syntax-pre">${highlightedSnippet}</pre>
            </div>

            <div class="asset-actions">
              <button type="button" class="asset-run-btn" data-run-code="${encodeURIComponent(tpl.code)}" data-run-title="${tpl.title}" data-run-ext="html" data-encoded="1">▶ فتح في المحرر</button>
              <button type="button" class="asset-copy-btn" data-copy="${encodeURIComponent(tpl.code)}" data-encoded="1">نسخ الكود</button>
              <button type="button" class="asset-insert-btn" data-insert="${encodeURIComponent(tpl.code)}" data-label="${tpl.title}" data-file="index.html" data-encoded="1">إدراج</button>
              <button type="button" class="asset-download-html-btn" data-download-html="${encodeURIComponent(tpl.code)}" data-filename="${tpl.id || "template"}.html" data-encoded="1">تنزيل HTML</button>
            </div>
          </div>
        `;
          })
          .join("")
      : `<p class="empty-search-msg">لا توجد قوالب مطابقة للبحث.</p>`;

    gridEl.querySelectorAll('[data-encoded="1"]').forEach((btn) => {
      if (btn.dataset.copy) btn.dataset.copy = decodeURIComponent(btn.dataset.copy);
      if (btn.dataset.insert) btn.dataset.insert = decodeURIComponent(btn.dataset.insert);
      if (btn.dataset.runCode) btn.dataset.runCode = decodeURIComponent(btn.dataset.runCode);
      if (btn.dataset.downloadHtml) btn.dataset.downloadHtml = decodeURIComponent(btn.dataset.downloadHtml);
      btn.removeAttribute("data-encoded");
    });

    gridEl.querySelectorAll(".asset-run-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        runTemplateCodePreview(
          btn.dataset.runCode || "",
          btn.dataset.runTitle || "قالب ويب",
          "html"
        );
      });
    });

    gridEl.querySelectorAll(".asset-copy-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const text = btn.dataset.copy || "";
        if (!text) return;
        try {
          await navigator.clipboard.writeText(text);
          showToast(I18N[state.uiLang]?.copied || "تم النسخ");
        } catch {
          showToast("تعذر النسخ تلقائيًا");
        }
      });
    });

    gridEl.querySelectorAll(".asset-insert-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const text = btn.dataset.insert || "";
        const label = btn.dataset.label || "القالب";
        const fname = btn.dataset.file || "index.html";
        insertAssetIntoEditor(text, label, fname);
      });
    });

    gridEl.querySelectorAll(".asset-download-html-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const htmlContent = btn.dataset.downloadHtml || "";
        const fname = btn.dataset.filename || "template.html";
        if (!htmlContent) return;
        triggerFileDownload(fname, htmlContent, "text/html;charset=utf-8");
        showToast(I18N[state.uiLang]?.downloaded || "تم تنزيل الملف بنجاح");
      });
    });
  }

  function renderDesignsSection() {
    const gridEl = document.querySelector('[data-page-key="designs"] .asset-grid');
    if (!gridEl) return;

    const dsnLib = window.ForDevDesignsLibrary;
    const items = dsnLib ? dsnLib.search(searchQueries.designs || "") : [];
    updateSectionCountBadge("designs", items.length);

    gridEl.innerHTML = items.length
      ? items
          .map(
            (dsn) => `
          <div class="asset-card">
            <div class="asset-preview">${dsn.previewHtml || ""}</div>
            <div class="asset-title">${dsn.title || "تصميم جاهز"}</div>
            <div class="asset-meta">${dsn.category || ""}</div>
            <div class="asset-actions">
              <button type="button" class="asset-copy-btn" data-copy="${encodeURIComponent(dsn.code || "")}" data-encoded="1">نسخ الكود</button>
              <button type="button" class="asset-insert-btn" data-insert="${encodeURIComponent(dsn.code || "")}" data-label="${dsn.label || dsn.title || "التصميم"}" data-encoded="1">إدراج</button>
            </div>
          </div>
        `
          )
          .join("")
      : `<p class="empty-search-msg">لا توجد تصاميم جاهزة مطابقة للبحث.</p>`;

    gridEl.querySelectorAll('[data-encoded="1"]').forEach((btn) => {
      if (btn.dataset.copy) btn.dataset.copy = decodeURIComponent(btn.dataset.copy);
      if (btn.dataset.insert) btn.dataset.insert = decodeURIComponent(btn.dataset.insert);
      btn.removeAttribute("data-encoded");
    });

    gridEl.querySelectorAll(".asset-copy-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const text = btn.dataset.copy || "";
        if (!text) return;
        try {
          await navigator.clipboard.writeText(text);
          showToast(I18N[state.uiLang]?.copied || "تم النسخ");
        } catch {
          showToast("تعذر النسخ تلقائيًا");
        }
      });
    });

    gridEl.querySelectorAll(".asset-insert-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const text = btn.dataset.insert || "";
        const label = btn.dataset.label || "التصميم";
        insertAssetIntoEditor(text, label, "index.html");
      });
    });
  }

  function render3DAnimationSection() {
    const gridEl = document.querySelector('[data-page-key="motion3d"] .asset-grid');
    if (!gridEl) return;

    const lib = window.ForDev3DAnimationLibrary;
    const items = lib ? lib.search(searchQueries.motion3d || "") : [];
    updateSectionCountBadge("motion3d", items.length);

    gridEl.innerHTML = items.length
      ? items
          .map(
            (item) => `
          <div class="asset-card">
            <div class="asset-preview">${item.previewHtml || ""}</div>
            <div class="asset-title">${item.title || "عنصر 3D / Animation"}</div>
            <div class="asset-meta">${item.category || "3D & Animation"}</div>
            <div class="asset-actions">
              <button type="button" class="asset-run-btn" data-run-code="${encodeURIComponent(item.code || "")}" data-run-title="${item.title || "معاينة 3D"}" data-run-ext="${item.extension || "html"}" data-encoded="1">▶ تجربة</button>
              <button type="button" class="asset-copy-btn" data-copy="${encodeURIComponent(item.code || "")}" data-encoded="1">نسخ الكود</button>
              <button type="button" class="asset-insert-btn" data-insert="${encodeURIComponent(item.code || "")}" data-label="${item.title || "عنصر 3D"}" data-file="index.html" data-encoded="1">إدراج</button>
            </div>
          </div>
        `
          )
          .join("")
      : `<p class="empty-search-msg">لا توجد عناصر 3D أو أنيميشن مطابقة للبحث.</p>`;

    gridEl.querySelectorAll('[data-encoded="1"]').forEach((btn) => {
      if (btn.dataset.copy) btn.dataset.copy = decodeURIComponent(btn.dataset.copy);
      if (btn.dataset.insert) btn.dataset.insert = decodeURIComponent(btn.dataset.insert);
      if (btn.dataset.runCode) btn.dataset.runCode = decodeURIComponent(btn.dataset.runCode);
      btn.removeAttribute("data-encoded");
    });

    gridEl.querySelectorAll(".asset-run-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        runTemplateCodePreview(
          btn.dataset.runCode || "",
          btn.dataset.runTitle || "معاينة 3D",
          btn.dataset.runExt || "html"
        );
      });
    });

    gridEl.querySelectorAll(".asset-copy-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const text = btn.dataset.copy || "";
        if (!text) return;
        try {
          await navigator.clipboard.writeText(text);
          showToast(I18N[state.uiLang]?.copied || "تم النسخ");
        } catch {
          showToast("تعذر النسخ تلقائيًا");
        }
      });
    });

    gridEl.querySelectorAll(".asset-insert-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const text = btn.dataset.insert || "";
        const label = btn.dataset.label || "عنصر 3D";
        insertAssetIntoEditor(text, label, "index.html");
      });
    });
  }

  function renderLibraries() {
    renderTemplatesSection();
    renderDesignsSection();
    render3DAnimationSection();
    refreshAllFooters();
  }

  function escapeCodeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function colorizeCodeText(code, filename = "") {
    const src = String(code || "");
    const ext = (filename.split(".").pop() || "").toLowerCase();
    const isHtml = ext === "html" || ext === "htm" || ext === "xml";
    const keywords = new Set([
      "const", "let", "var", "function", "return", "if", "else",
      "for", "while", "import", "from", "def", "class", "async",
      "await", "try", "catch", "new", "export", "default",
      "public", "private", "static", "void", "int", "string", "struct",
      "interface", "package", "func", "use", "mut", "SELECT", "FROM", "WHERE"
    ]);

    let out = "";
    let i = 0;
    const len = src.length;

    while (i < len) {
      if ((src[i] === "/" && src[i + 1] === "/") || src[i] === "#") {
        let end = src.indexOf("\n", i);
        if (end === -1) end = len;
        out += `<span class="tok-comment">${escapeCodeHtml(src.slice(i, end))}</span>`;
        i = end;
        continue;
      }

      if (src[i] === "/" && src[i + 1] === "*") {
        let end = src.indexOf("*/", i + 2);
        end = end === -1 ? len : end + 2;
        out += `<span class="tok-comment">${escapeCodeHtml(src.slice(i, end))}</span>`;
        i = end;
        continue;
      }

      if (src[i] === '"' || src[i] === "'" || src[i] === "`") {
        const quote = src[i];
        let j = i + 1;
        while (j < len) {
          if (src[j] === "\\") {
            j += 2;
            continue;
          }
          if (src[j] === quote) {
            j += 1;
            break;
          }
          j++;
        }
        out += `<span class="tok-str">${escapeCodeHtml(src.slice(i, j))}</span>`;
        i = j;
        continue;
      }

      if (isHtml && src[i] === "<") {
        let j = i + 1;
        if (src[j] === "/") j++;
        while (j < len && /[a-zA-Z0-9:-]/.test(src[j])) j++;
        if (j > i + 1) {
          out += `<span class="tok-tag">${escapeCodeHtml(src.slice(i, j))}</span>`;
          i = j;
          continue;
        }
      }

      if (/[a-zA-Z_$]/.test(src[i])) {
        let j = i + 1;
        while (j < len && /[a-zA-Z0-9_$-]/.test(src[j])) j++;
        const word = src.slice(i, j);
        if (keywords.has(word)) {
          out += `<span class="tok-kw">${escapeCodeHtml(word)}</span>`;
        } else {
          out += escapeCodeHtml(word);
        }
        i = j;
        continue;
      }

      if (/[0-9]/.test(src[i])) {
        let j = i + 1;
        while (j < len && /[0-9.]/.test(src[j])) j++;
        out += `<span class="tok-num">${escapeCodeHtml(src.slice(i, j))}</span>`;
        i = j;
        continue;
      }

      out += escapeCodeHtml(src[i]);
      i++;
    }

    return out + "\n";
  }

  function syncColoredEditorOverlay(code, filename) {
    const highlightLayer = document.getElementById("fdProEditorHighlight");
    if (!highlightLayer) return;
    highlightLayer.innerHTML = colorizeCodeText(code, filename);
  }

  function loadProEditorFiles() {
    try {
      const saved = localStorage.getItem(EDITOR_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object" && Object.keys(parsed).length) {
          proEditorFiles = parsed;
          if (!proActiveFile || !(proActiveFile in proEditorFiles)) {
            proActiveFile = Object.keys(proEditorFiles)[0];
          }
          return;
        }
      }
    } catch {}
    proEditorFiles = parentEditorFiles && typeof parentEditorFiles === "object" ? parentEditorFiles : {};
    proActiveFile = Object.keys(proEditorFiles)[0] || "";
  }

  function saveProEditorFiles() {
    try {
      if (Object.keys(proEditorFiles).length) {
        localStorage.setItem(EDITOR_STORAGE_KEY, JSON.stringify(proEditorFiles));
      } else {
        localStorage.removeItem(EDITOR_STORAGE_KEY);
      }
    } catch {
      try {
        window.parent.postMessage({
          type: "fordev:storage-save",
          key: EDITOR_STORAGE_KEY,
          value: JSON.stringify(proEditorFiles)
        }, "*");
      } catch {}
    }
  }

  function getLangExtensionForFile(filename) {
    const engine = window.ForDevCodeEngine;
    if (!engine) return [];
    const ext = filename.split(".").pop().toLowerCase();
    if (ext === "html" || ext === "htm") return [engine.langs.html()];
    if (ext === "css") return [engine.langs.css()];
    if (ext === "js") return [engine.langs.javascript()];
    if (ext === "py") return [engine.langs.python()];
    return [];
  }

  function mountCodeEditorInstance(hostEl, filename) {
    if (!hostEl) return;

    if (proEditorView) {
      proEditorView.destroy();
      proEditorView = null;
    }

    hostEl.innerHTML = "";

    if (!filename || !(filename in proEditorFiles)) {
      const dict = I18N[state.uiLang] || I18N.ar;
      hostEl.innerHTML = `<div class="fd-empty-editor-state">${dict.edEmpty}</div>`;
      return;
    }

    const code = proEditorFiles[filename] ?? "";
    const engine = window.ForDevCodeEngine;

    if (engine) {
      const extensions = [
        engine.basicSetup,
        ...getLangExtensionForFile(filename),
        engine.EditorView.updateListener.of((update) => {
          if (update.docChanged && proActiveFile) {
            proEditorFiles[proActiveFile] = update.state.doc.toString();
            saveProEditorFiles();
          }
        })
      ];
      if (state.theme !== "light") extensions.push(engine.oneDark);
      proEditorView = new engine.EditorView({ doc: code, extensions, parent: hostEl });
    } else {
      const wrapper = document.createElement("div");
      wrapper.className = "fd-colored-editor-wrap";

      const pre = document.createElement("pre");
      pre.id = "fdProEditorHighlight";
      pre.className = "fd-colored-highlight";
      pre.setAttribute("aria-hidden", "true");

      const ta = document.createElement("textarea");
      ta.className = "fordev-fallback-textarea fd-colored-textarea";
      ta.value = code;
      ta.spellcheck = false;

      pre.innerHTML = colorizeCodeText(code, filename);

      ta.addEventListener("input", () => {
        if (!proActiveFile) return;
        proEditorFiles[proActiveFile] = ta.value;
        saveProEditorFiles();
        syncColoredEditorOverlay(ta.value, proActiveFile);
      });

      ta.addEventListener("scroll", () => {
        pre.scrollTop = ta.scrollTop;
        pre.scrollLeft = ta.scrollLeft;
      });

      wrapper.appendChild(pre);
      wrapper.appendChild(ta);
      hostEl.appendChild(wrapper);
    }
  }

  function renderProEditorTabs() {
    const tabsHost = document.getElementById("fdProEditorTabs");
    if (!tabsHost) return;
    const keys = Object.keys(proEditorFiles);
    if (!keys.length) {
      tabsHost.innerHTML = "";
      return;
    }
    tabsHost.innerHTML = keys
      .map(
        (fname) => `
        <button type="button" class="fd-ed-tab ${fname === proActiveFile ? "active" : ""}" data-ed-file="${fname}">
          ${fname}
        </button>
      `
      )
      .join("");
  }

  function buildPreviewHtmlFromEditor() {
    const activeCode = (proActiveFile && proEditorFiles[proActiveFile]) || "";
    const htmlCode = proEditorFiles["index.html"] || (activeCode.includes("<") ? activeCode : "");
    const cssCode = proEditorFiles["style.css"] || "";
    const jsCode = proEditorFiles["script.js"] || "";

    if (/<!doctype html|<html[\s>]/i.test(activeCode)) {
      return activeCode;
    }
    if (/<!doctype html|<html[\s>]/i.test(htmlCode)) {
      return htmlCode;
    }

    const bodyContent = htmlCode || activeCode || "";

    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 18px;
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      background: #0b1120;
      color: #f8fafc;
      line-height: 1.6;
    }
    ${cssCode}
  </style>
</head>
<body>
  ${bodyContent}
  <script>
    try {
      ${jsCode}
    } catch (e) {
      console.error(e);
    }
  <\/script>
</body>
</html>`;
  }

  function isWebPreviewFile(filename = "", code = "") {
    const ext = (filename.split(".").pop() || "").toLowerCase();
    if (ext === "html" || ext === "htm" || ext === "css") return true;
    if (ext === "js" && (proEditorFiles["index.html"] || /document\.|window\./.test(code))) return true;
    return /<!doctype html|<html[\s>]/i.test(code);
  }

  function buildConsoleOutputHtml(filename, langName, outputText, isError = false) {
    const safeOut = escapeCodeHtml(outputText || "(لا توجد مخرجات نصية)");
    const badgeColor = isError ? "#ef4444" : "#10b981";
    const statusLabel = isError ? "خطأ في التنفيذ" : "تم التنفيذ بنجاح";

    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <style>
    body {
      margin: 0;
      padding: 18px;
      background: #070c17;
      color: #f8fafc;
      font-family: system-ui, -apple-system, sans-serif;
    }
    .console-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 14px;
      border-radius: 12px;
      background: #10192d;
      border: 1px solid rgba(148, 163, 184, 0.2);
      margin-bottom: 14px;
      font-size: 13px;
    }
    .status-pill {
      padding: 4px 10px;
      border-radius: 999px;
      background: ${badgeColor}22;
      color: ${badgeColor};
      border: 1px solid ${badgeColor}55;
      font-weight: 700;
      font-size: 12px;
    }
    pre.console-out {
      margin: 0;
      padding: 16px;
      border-radius: 14px;
      background: #04070e;
      border: 1px solid rgba(148, 163, 184, 0.18);
      color: ${isError ? "#fca5a5" : "#e2e8f0"};
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 13px;
      line-height: 1.65;
      white-space: pre-wrap;
      word-break: break-word;
      direction: ltr;
      text-align: left;
    }
  </style>
</head>
<body>
  <div class="console-header">
    <span>الملف: <strong>${escapeCodeHtml(filename)}</strong> (${escapeCodeHtml(langName)})</span>
    <span class="status-pill">${statusLabel}</span>
  </div>
  <pre class="console-out">${safeOut}</pre>
</body>
</html>`;
  }

  async function runCodeInMultiLangEngine(filename, code, stdinText = "") {
    const ext = (filename.split(".").pop() || "").toLowerCase();
    const target = RUNNER_LANG_MAP[ext];
    const langLabel = target?.language || ext.toUpperCase() || "غير معروف";

    if (ext === "js") {
      const logs = [];
      const fakeConsole = {
        log: (...args) => logs.push(args.map((a) => (typeof a === "object" ? JSON.stringify(a, null, 2) : String(a))).join(" ")),
        error: (...args) => logs.push("Error: " + args.map(String).join(" ")),
        warn: (...args) => logs.push("Warn: " + args.map(String).join(" "))
      };
      try {
        const fn = new Function("console", "stdin", code);
        const ret = fn(fakeConsole, stdinText);
        if (ret !== undefined) logs.push(String(ret));
        return buildConsoleOutputHtml(filename, "javascript (browser)", logs.join("\n"), false);
      } catch (err) {
        return buildConsoleOutputHtml(filename, "javascript (browser)", err.stack || err.message, true);
      }
    }

    if (ext === "ts") {
      try {
        if (!window.ts) {
          await new Promise((resolve, reject) => {
            const s = document.createElement("script");
            s.src = "https://cdn.jsdelivr.net/npm/typescript@5.4.5/lib/typescript.min.js";
            s.onload = resolve;
            s.onerror = () => reject(new Error("تعذر تحميل مترجم TypeScript"));
            document.head.appendChild(s);
          });
        }

        const transpiled = window.ts.transpileModule(code, {
          compilerOptions: {
            target: window.ts.ScriptTarget.ES2020,
            module: window.ts.ModuleKind.CommonJS
          }
        });

        const logs = [];
        const fakeConsole = {
          log: (...args) => logs.push(args.map((a) => (typeof a === "object" ? JSON.stringify(a, null, 2) : String(a))).join(" ")),
          error: (...args) => logs.push("Error: " + args.map(String).join(" ")),
          warn: (...args) => logs.push("Warn: " + args.map(String).join(" "))
        };
        const exportsObj = {};
        const moduleObj = { exports: exportsObj };
        const fn = new Function("console", "exports", "module", "stdin", transpiled.outputText);
        const ret = fn(fakeConsole, exportsObj, moduleObj, stdinText);
        if (ret !== undefined) logs.push(String(ret));

        const output = logs.length
          ? logs.join("\n")
          : `تمت ترجمة TypeScript بنجاح.\n\n--- Compiled JS ---\n${transpiled.outputText}`;

        return buildConsoleOutputHtml(filename, "typescript (browser)", output, false);
      } catch (err) {
        return buildConsoleOutputHtml(filename, "typescript (browser)", err.stack || err.message, true);
      }
    }

    if (ext === "sql") {
      try {
        if (!window.initSqlJs) {
          await new Promise((resolve, reject) => {
            const s = document.createElement("script");
            s.src = "https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-wasm.js";
            s.onload = resolve;
            s.onerror = () => reject(new Error("تعذر تحميل محرك SQLite"));
            document.head.appendChild(s);
          });
        }

        const SQL = await window.initSqlJs({
          locateFile: (file) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/${file}`
        });
        const db = new SQL.Database();
        const results = db.exec(code);
        db.close();

        if (!results.length) {
          return buildConsoleOutputHtml(filename, "sqlite (browser)", "تم تنفيذ استعلامات SQL بنجاح (بدون صفوف مُرجعة).", false);
        }

        const formatted = results
          .map((res) => {
            const header = res.columns.join(" | ");
            const rows = res.values.map((r) => r.join(" | ")).join("\n");
            return `${header}\n${"-".repeat(Math.max(header.length, 10))}\n${rows}`;
          })
          .join("\n\n");

        return buildConsoleOutputHtml(filename, "sqlite (browser)", formatted, false);
      } catch (err) {
        return buildConsoleOutputHtml(filename, "sqlite (browser)", err.message || String(err), true);
      }
    }

    if (!target) {
      return buildConsoleOutputHtml(
        filename,
        langLabel,
        "هذا الامتداد غير مدعوم للتشغيل المباشر.",
        true
      );
    }

    try {
      const requestId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random();
      const data = await new Promise((resolve, reject) => {
        const onMessage = (event) => {
          if (event.source !== window.parent || event.data?.type !== "fordev:run-result" || event.data?.requestId !== requestId) return;
          window.removeEventListener("message", onMessage);
          if (event.data.ok) resolve(event.data.data || {});
          else resolve({ error: event.data.data?.error || "RUN_FAILED", message: event.data.data?.message || "تعذر تشغيل الكود." });
        };
        window.addEventListener("message", onMessage);
        window.parent.postMessage({ type: "fordev:run", requestId, ext, code, stdin: stdinText }, "*");
        window.setTimeout(() => {
          window.removeEventListener("message", onMessage);
          reject(new Error("انتهت مهلة انتظار خادم التشغيل."));
        }, 35000);
      });

      if (data?.error) {
        return buildConsoleOutputHtml(
          filename,
          langLabel,
          data?.message || data?.error || "فشل التشغيل",
          true
        );
      }

      return buildConsoleOutputHtml(
        filename,
        langLabel,
        data.output || "",
        Boolean(data.isError)
      );
    } catch (err) {
      return buildConsoleOutputHtml(
        filename,
        langLabel,
        `تعذر الوصول إلى جسر التشغيل الآمن داخل Devutills.\nالتفاصيل: ${err.message}`,
        true
      );
    }
  }

  function promptForInputsModal(filename, activeCode) {
    return new Promise((resolve) => {
      const existing = document.getElementById("fdStdinModal");
      if (existing) existing.remove();

      const lines = String(activeCode || "").split("\n");
      const inputHints = [];
      lines.forEach((line, idx) => {
        if (/\b(input\s*\(|Scanner|cin\s*>>|Console\.ReadLine|read_line|fgets\s*\()/i.test(line)) {
          inputHints.push(`السطر ${idx + 1}: ${line.trim()}`);
        }
      });

      const overlay = document.createElement("div");
      overlay.id = "fdStdinModal";
      overlay.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 99999;
        background: rgba(2, 6, 23, 0.78);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      `;

      const card = document.createElement("div");
      card.style.cssText = `
        width: 100%;
        max-width: 460px;
        background: #0b1222;
        color: #f8fafc;
        border: 1px solid rgba(148, 163, 184, 0.25);
        border-radius: 16px;
        padding: 18px;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.55);
        display: flex;
        flex-direction: column;
        gap: 12px;
        font-family: system-ui, -apple-system, sans-serif;
      `;

      const hintsHtml = inputHints.length
        ? `<div style="background:#060a14;border:1px solid rgba(56,189,248,0.25);border-radius:10px;padding:10px;font-size:12px;color:#cbd5e1;max-height:110px;overflow:auto;">
             <div style="font-weight:700;color:#38bdf8;margin-bottom:6px;">مواضع طلب الإدخال المكتشفة (${inputHints.length}):</div>
             ${inputHints.map((h) => `<div style="direction:ltr;text-align:left;font-family:monospace;margin-bottom:3px;">${escapeCodeHtml(h)}</div>`).join("")}
           </div>`
        : "";

      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-size:15px;">إدخال بيانات التشغيل (stdin)</strong>
          <span style="font-size:12px;color:#94a3b8;">${escapeCodeHtml(filename)}</span>
        </div>
        <p style="margin:0;font-size:12.5px;color:#94a3b8;line-height:1.6;">
          اكتب كل قيمة في سطر مستقل حسب ترتيب طلبها في الكود (السطر الأول للمدخل الأول، والسطر الثاني للمدخل الثاني وهكذا).
        </p>
        ${hintsHtml}
        <textarea id="fdStdinTextarea" rows="5" placeholder="مثال:\nأحمد\n25" style="
          width:100%;
          box-sizing:border-box;
          background:#04070e;
          color:#f8fafc;
          border:1px solid rgba(148,163,184,0.28);
          border-radius:12px;
          padding:12px;
          font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
          font-size:13px;
          direction:ltr;
          text-align:left;
          resize:vertical;
          outline:none;
        "></textarea>
        <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:4px;">
          <button type="button" id="fdStdinCancel" style="padding:8px 14px;border-radius:10px;border:1px solid rgba(148,163,184,0.3);background:transparent;color:#e2e8f0;cursor:pointer;font-size:13px;">إلغاء</button>
          <button type="button" id="fdStdinRunEmpty" style="padding:8px 14px;border-radius:10px;border:1px solid rgba(56,189,248,0.4);background:rgba(56,189,248,0.12);color:#7dd3fc;cursor:pointer;font-size:13px;">تشغيل بدون مدخلات</button>
          <button type="button" id="fdStdinSubmit" style="padding:8px 16px;border-radius:10px;border:none;background:#2563eb;color:#ffffff;font-weight:700;cursor:pointer;font-size:13px;">▶ تشغيل بالمدخلات</button>
        </div>
      `;

      overlay.appendChild(card);
      document.body.appendChild(overlay);

      const textarea = card.querySelector("#fdStdinTextarea");
      setTimeout(() => textarea?.focus(), 30);

      const cleanup = (val) => {
        overlay.remove();
        resolve(val);
      };

      card.querySelector("#fdStdinCancel")?.addEventListener("click", () => cleanup(null));
      card.querySelector("#fdStdinRunEmpty")?.addEventListener("click", () => cleanup(""));
      card.querySelector("#fdStdinSubmit")?.addEventListener("click", () => cleanup(textarea?.value ?? ""));
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) cleanup(null);
      });
    });
  }

  async function openStandalonePreviewPage() {
    const previewPage = document.getElementById("fdStandalonePreviewPage");
    const iframe = document.getElementById("fdStandalonePreviewFrame");
    if (!previewPage || !iframe) return;

    const filename = proActiveFile || "index.html";
    const activeCode = proEditorFiles[filename] || "";

    if (!isWebPreviewFile(filename, activeCode) && /\b(input\s*\(|Scanner|cin\s*>>|Console\.ReadLine|read_line|fgets\s*\()/i.test(activeCode)) {
      const userIn = await promptForInputsModal(filename, activeCode);
      if (userIn === null) return;

      previewPage.classList.remove("hidden");
      previewPage.style.display = "flex";
      iframe.srcdoc = buildConsoleOutputHtml(
        filename,
        "جاري التشغيل...",
        "⏳ يتم تنفيذ الكود الآن، يرجى الانتظار..."
      );
      const resultHtml = await runCodeInMultiLangEngine(filename, activeCode, userIn);
      iframe.srcdoc = resultHtml;
      return;
    }

    previewPage.classList.remove("hidden");
    previewPage.style.display = "flex";

    if (isWebPreviewFile(filename, activeCode)) {
      iframe.srcdoc = buildPreviewHtmlFromEditor();
      return;
    }

    iframe.srcdoc = buildConsoleOutputHtml(
      filename,
      "جاري التشغيل...",
      "⏳ يتم تنفيذ الكود الآن، يرجى الانتظار..."
    );
    const resultHtml = await runCodeInMultiLangEngine(filename, activeCode, "");
    iframe.srcdoc = resultHtml;
  }

  function closeStandalonePreviewPage() {
    const previewPage = document.getElementById("fdStandalonePreviewPage");
    if (!previewPage) return;
    previewPage.classList.add("hidden");
    previewPage.style.display = "none";
  }

  function initForDevProEditor() {
    const slot = document.getElementById("fordevEditorSlot");
    if (!slot) return;
    if (slot.dataset.initialized === "1") return;
    slot.dataset.initialized = "1";

    loadProEditorFiles();
    const dict = I18N[state.uiLang] || I18N.ar;

    slot.innerHTML = `
      <div class="fd-pro-editor-shell">
        <div class="fd-pro-editor-topbar">
          <div class="fd-pro-editor-title">
            <span>${dict.edTitle}</span>
          </div>
          <div class="fd-pro-editor-actions">
            <button type="button" id="fdEdNewFileBtn" title="${dict.edNewFile}">${dict.edNewFile}</button>
            <button type="button" id="fdEdRunBtn" class="primary">${dict.edRun}</button>
            <button type="button" id="fdEdCopyBtn">${dict.edCopy}</button>
            <button type="button" id="fdEdDownloadBtn">${dict.edDownload}</button>
          </div>
        </div>

        <div class="fd-pro-editor-tabs" id="fdProEditorTabs"></div>

        <div class="fd-pro-editor-body">
          <div id="fdProEditorHost" class="fd-pro-editor-host"></div>
        </div>

        <div id="fdStandalonePreviewPage" class="fd-standalone-preview-page hidden">
          <div class="fd-preview-bar">
            <span>${dict.edPreviewTitle}</span>
            <button type="button" id="fdEdClosePreviewBtn">${dict.edBack}</button>
          </div>
          <iframe id="fdStandalonePreviewFrame" sandbox="allow-scripts allow-modals"></iframe>
        </div>
      </div>
    `;

    renderProEditorTabs();
    mountCodeEditorInstance(document.getElementById("fdProEditorHost"), proActiveFile);
    applyEditorLanguage(state.uiLang);

    slot.querySelector("#fdProEditorTabs")?.addEventListener("click", (e) => {
      const tab = e.target.closest("[data-ed-file]");
      if (!tab) return;
      proActiveFile = tab.dataset.edFile;
      renderProEditorTabs();
      mountCodeEditorInstance(document.getElementById("fdProEditorHost"), proActiveFile);
    });

    slot.querySelector("#fdEdNewFileBtn")?.addEventListener("click", () => {
      const name = prompt(
        state.uiLang === "ar"
          ? "أدخل اسم الملف الجديد (مثال: index.html أو style.css أو script.js):"
          : "Enter new file name (e.g. index.html, style.css, script.js):",
        "index.html"
      );
      if (!name || !name.trim()) return;
      const clean = name.trim();
      if (!(clean in proEditorFiles)) {
        proEditorFiles[clean] = "";
        saveProEditorFiles();
      }
      proActiveFile = clean;
      renderProEditorTabs();
      mountCodeEditorInstance(document.getElementById("fdProEditorHost"), proActiveFile);
    });

    slot.querySelector("#fdEdRunBtn")?.addEventListener("click", () => {
      openStandalonePreviewPage();
    });

    slot.querySelector("#fdEdClosePreviewBtn")?.addEventListener("click", () => {
      closeStandalonePreviewPage();
    });

    slot.querySelector("#fdEdCopyBtn")?.addEventListener("click", async () => {
      if (!proActiveFile || !(proActiveFile in proEditorFiles)) return;
      const text = proEditorFiles[proActiveFile] || "";
      try {
        await navigator.clipboard.writeText(text);
        showToast((I18N[state.uiLang]?.copied || "تم النسخ") + ": " + proActiveFile);
      } catch {
        showToast("تعذر النسخ");
      }
    });

    slot.querySelector("#fdEdDownloadBtn")?.addEventListener("click", () => {
      if (!proActiveFile || !(proActiveFile in proEditorFiles)) return;
      const text = proEditorFiles[proActiveFile] || "";
      triggerFileDownload(proActiveFile, text, "text/plain;charset=utf-8");
      showToast((I18N[state.uiLang]?.downloaded || "تم التنزيل") + ": " + proActiveFile);
    });
  }

  (() => {
    let stageEl = null;
    const sectionMap = {};

    function appendSectionFooter(sectionEl, extraClass = "") {
      if (!sectionEl) return;
      const selector = extraClass ? `.section-end-footer.${extraClass}` : ".section-end-footer:not(.tool-detail-footer)";
      if (sectionEl.querySelector(selector)) return;
      const footer = document.createElement("footer");
      footer.className = extraClass ? `section-end-footer ${extraClass}` : "section-end-footer";
      footer.innerHTML = buildDevelopedByHtml(state.uiLang);
      sectionEl.appendChild(footer);
    }

    function placeWeb3InsideToolsPage(toolsPage) {
      if (!web3Panel || !toolsPage) return;
      const ws = toolsPage.querySelector(".workspace-wrapper") || toolsPage;
      if (web3Panel.parentElement !== ws) ws.appendChild(web3Panel);
      syncWeb3Visibility(state.toolId);
    }

    function ensureToolBackBar(workspaceSec) {
      if (!workspaceSec || workspaceSec.querySelector(".tool-back-bar")) return;
      const bar = document.createElement("div");
      bar.className = "tool-back-bar";
      bar.innerHTML = `<button type="button" id="backToToolsBtn" class="btn btn-secondary">← رجوع إلى الأدوات</button>`;
      workspaceSec.insertBefore(bar, workspaceSec.firstChild);
    }

    function createSearchBar(key, placeholder) {
      const bar = document.createElement("div");
      bar.className = "section-search-bar";
      bar.innerHTML = `
        <input type="search" class="section-search-input" data-section-search="${key}" placeholder="${placeholder}" aria-label="${placeholder}" />
        <button type="button" class="section-search-clear" data-clear-search="${key}" title="مسح البحث">✕</button>
        <span class="section-search-count" data-search-count="${key}">0 عنصر</span>
      `;
      return bar;
    }

    function createCustomSection(key, titleAr, searchPlaceholder) {
      const sec = document.createElement("section");
      sec.className = "fordev-page-section";
      sec.dataset.pageKey = key;

      const box = document.createElement("div");
      box.className = "design-assets-section";

      const head = document.createElement("div");
      head.className = "section-head";
      head.innerHTML = `<h2>${titleAr}</h2>`;
      box.appendChild(head);

      box.appendChild(createSearchBar(key, searchPlaceholder));

      const grid = document.createElement("div");
      grid.className = "asset-grid";
      box.appendChild(grid);

      sec.appendChild(box);
      appendSectionFooter(sec);
      return sec;
    }

    function createCenterEditorPage() {
      const sec = document.createElement("section");
      sec.className = "fordev-page-section fordev-center-editor-page";
      sec.dataset.pageKey = "editor";

      const box = document.createElement("div");
      box.className = "design-assets-section center-editor-box";
      box.innerHTML = `
        <div class="section-head">
          <h2>محرر ForDev المركزي</h2>
        </div>
        <div id="fordevCenterEditorMount" class="fordev-center-editor-mount"></div>
      `;

      sec.appendChild(box);
      appendSectionFooter(sec);
      return sec;
    }

    function syncEditorSlotIntoCenter() {
      const centerMount = document.getElementById("fordevCenterEditorMount");
      const slot = document.getElementById("fordevEditorSlot");
      if (!centerMount || !slot) return;
      if (slot.parentElement !== centerMount) {
        centerMount.appendChild(slot);
      }
      slot.classList.add("editor-slot-open");
    }

    function initHorizontalPages() {
      if (stageEl && stageEl.isConnected) {
        placeWeb3InsideToolsPage(sectionMap.tools);
        syncEditorSlotIntoCenter();
        return stageEl;
      }

      const navbar = document.querySelector(".navbar");
      const hero = document.querySelector(".hero-section");
      const toolsSec = document.querySelector(".tools-section");
      const workspaceSec = document.querySelector(".workspace-wrapper");
      const assetsSec = document.getElementById("designAssetsSection");

      const stage = document.createElement("div");
      stage.id = "fordevHorizontalStage";
      stage.style.display = "flex";
      stage.style.overflowX = "auto";
      stage.style.scrollSnapType = "x mandatory";

      const templatesPage = createCustomSection(
        "templates",
        "قوالب الويب الجاهزة والقابلة للتخصيص",
        "ابحث في قوالب الويب (بورتفوليو، متجر، تعليم، لوحة تحكم)..."
      );
      ensureTemplateLangFilterBar(templatesPage);

      const designsPage = createCustomSection(
        "designs",
        "التصاميم الجاهزة والمنسقة",
        "ابحث في التصاميم الجاهزة..."
      );

      const editorPage = createCenterEditorPage();

      const toolsPage = document.createElement("section");
      toolsPage.className = "fordev-page-section";
      toolsPage.dataset.pageKey = "tools";

      if (hero) toolsPage.appendChild(hero);
      if (toolsSec) toolsPage.appendChild(toolsSec);
      if (workspaceSec) {
        ensureToolBackBar(workspaceSec);
        ensureJsonOnlyBox(workspaceSec);
        toolsPage.appendChild(workspaceSec);
      }
      placeWeb3InsideToolsPage(toolsPage);
      appendSectionFooter(toolsPage);
      appendSectionFooter(toolsPage, "tool-detail-footer");

      const motion3dPage = createCustomSection(
        "motion3d",
        "3D & Animation Website",
        "ابحث في عناصر 3D والأنيميشن (مكعب، حركة، بطاقة، انتقالات)..."
      );

      stage.appendChild(templatesPage);
      stage.appendChild(designsPage);
      stage.appendChild(editorPage);
      stage.appendChild(toolsPage);
      stage.appendChild(motion3dPage);

      stage.querySelectorAll(".fordev-page-section").forEach((p) => {
        p.style.minWidth = "100%";
        p.style.flexShrink = "0";
        p.style.scrollSnapAlign = "start";
      });

      document.querySelectorAll('[data-page-key="backgrounds"], #assetPanelBackgrounds').forEach((el) => el.remove());
      if (assetsSec && assetsSec.parentElement) assetsSec.remove();
      document.querySelectorAll("body > .site-footer").forEach((f) => f.remove());

      if (navbar && navbar.nextSibling) navbar.parentElement.insertBefore(stage, navbar.nextSibling);
      else document.body.insertBefore(stage, document.body.firstChild);

      sectionMap.templates = templatesPage;
      sectionMap.designs = designsPage;
      sectionMap.editor = editorPage;
      sectionMap.tools = toolsPage;
      sectionMap.motion3d = motion3dPage;

      stageEl = stage;
      initForDevProEditor();
      syncEditorSlotIntoCenter();
      return stage;
    }

    function setNavActive(key) {
      document.querySelectorAll("[data-bnav]").forEach((item) => {
        item.classList.toggle("active", item.dataset.bnav === key);
      });
    }

    function goToSectionHorizontal(key) {
      const stage = initHorizontalPages();
      const targetSec = sectionMap[key];
      if (!stage || !targetSec) {
        setNavActive(key);
        return;
      }

      if (key === "editor") {
        initForDevProEditor();
        syncEditorSlotIntoCenter();
      }

      setNavActive(key);
      targetSec.scrollTop = 0;

      requestAnimationFrame(() => {
        targetSec.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
          inline: "start"
        });
      });
    }

    window.initForDevPages = initHorizontalPages;
    window.setForDevNavActive = setNavActive;
    window.goToForDevSection = goToSectionHorizontal;
  })();

  document.addEventListener("input", (e) => {
    const tplLib = window.ForDevTemplatesLibrary;

    const nameInput = e.target.closest("[data-tpl-name]");
    if (nameInput && tplLib) {
      tplLib.update(nameInput.dataset.tplName, { brandName: nameInput.value });
      renderTemplatesSection();
      return;
    }

    const pColor = e.target.closest("[data-tpl-pcolor]");
    if (pColor && tplLib) {
      tplLib.update(pColor.dataset.tplPcolor, { primaryColor: pColor.value });
      renderTemplatesSection();
      return;
    }

    const sColor = e.target.closest("[data-tpl-scolor]");
    if (sColor && tplLib) {
      tplLib.update(sColor.dataset.tplScolor, { secondaryColor: sColor.value });
      renderTemplatesSection();
      return;
    }

    const searchInput = e.target.closest("[data-section-search]");
    if (!searchInput) return;
    const secKey = searchInput.dataset.sectionSearch;
    searchQueries[secKey] = searchInput.value;

    if (secKey === "templates") renderTemplatesSection();
    else if (secKey === "designs") renderDesignsSection();
    else if (secKey === "motion3d") render3DAnimationSection();
  });

  document.addEventListener("click", (e) => {
    const clearSearchBtn = e.target.closest("[data-clear-search]");
    if (clearSearchBtn) {
      const secKey = clearSearchBtn.dataset.clearSearch;
      searchQueries[secKey] = "";
      const inputEl = document.querySelector(`[data-section-search="${secKey}"]`);
      if (inputEl) inputEl.value = "";
      if (secKey === "templates") renderTemplatesSection();
      else if (secKey === "designs") renderDesignsSection();
      else if (secKey === "motion3d") render3DAnimationSection();
      return;
    }

    const navItem = e.target.closest("[data-bnav]");
    if (navItem) {
      const key = navItem.dataset.bnav;
      if (!key) return;

      if (key === "editor") {
        openForDevEditor();
        window.goToForDevSection?.("editor");
        return;
      }

      if (key === "tools") closeToolSeparatePage();
      window.goToForDevSection?.(key);
      return;
    }

    const card = e.target.closest("[data-tool]");
    if (card && card.dataset.tool) {
      e.preventDefault();
      openToolSeparatePage(card.dataset.tool, true);
      return;
    }

    if (e.target.closest("#backToToolsBtn")) {
      closeToolSeparatePage();
    }
  });

  loadSavedState();
  applyTheme(state.theme);
  ensureBottomNavWithoutBackgrounds();
  closeForDevEditor();
  applyUiLanguage(state.uiLang);
  selectTool(state.toolId, true);
  window.initForDevPages();
  window.setForDevNavActive("tools");
  isToolPageOpen = false;
  syncHybridToolView();
  renderLibraries();
})();