import { supabase } from "../modules/supabase.js";

const LANGUAGES = [
  ["javascript", "JavaScript (Node.js 24)", "nodejs-24"],
  ["python", "Python 3.14", "python-3.14"],
  ["cpp", "C++ (G++ 15)", "g++-15"],
  ["java", "Java (OpenJDK 25)", "openjdk-25"],
  ["c", "C (GCC 15)", "gcc-15"],
  ["php", "PHP 8.5", "php-8.5"],
  ["go", "Go 1.26", "go-1.26"],
  ["ruby", "Ruby 4.0", "ruby-4.0"],
  ["rust", "Rust 1.93", "rust-1.93"],
  ["csharp", "C# (.NET 10)", "dotnet-csharp-10"],
  ["swift", "Swift 6.4", "swift-6.4"],
  ["typescript", "TypeScript (Deno)", "typescript-deno"],
  ["kotlin", "Kotlin 2.4", "kotlin-2.4"],
  ["sql", "SQL (SQLite 3)", "sqlite-3"]
];

const STARTERS = {
  javascript: 'console.log("Hello, Devutills!");',
  python: 'print("Hello, Devutills!")',
  cpp: '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, Devutills!" << endl;\n    return 0;\n}',
  java: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, Devutills!");\n    }\n}',
  c: '#include <stdio.h>\n\nint main(void) {\n    printf("Hello, Devutills!\\n");\n    return 0;\n}',
  php: '<?php\necho "Hello, Devutills!";',
  go: 'package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Hello, Devutills!")\n}',
  ruby: 'puts "Hello, Devutills!"',
  rust: 'fn main() {\n    println!("Hello, Devutills!");\n}',
  csharp: 'Console.WriteLine("Hello, Devutills!");',
  swift: 'print("Hello, Devutills!")',
  typescript: 'const message: string = "Hello, Devutills!";\nconsole.log(message);',
  kotlin: 'fun main() {\n    println("Hello, Devutills!")\n}',
  sql: 'CREATE TABLE demo (id INTEGER, name TEXT);\nINSERT INTO demo VALUES (1, \'Devutills\');\nSELECT * FROM demo;'
};

export default {
  id: "online-code-compiler",
  mount({ root, copy }) {
    root.innerHTML = `
      <div class="compiler-toolbar">
        <label class="compiler-control">لغة البرمجة
          <select class="tool-input compiler-language" id="compilerLanguage">
            ${LANGUAGES.map(([key, label]) => `<option value="${key}">${label}</option>`).join("")}
          </select>
        </label>
        <span class="compiler-provider">Powered by OnlineCompiler.io</span>
      </div>
      <label class="field-label" for="compilerCode">محرر الكود</label>
      <textarea class="tool-textarea compiler-editor" id="compilerCode" dir="ltr" spellcheck="false" autocapitalize="off" autocomplete="off">${STARTERS.javascript}</textarea>
      <label class="field-label compiler-input-label" for="compilerStdin">مدخلات البرنامج (اختياري)</label>
      <textarea class="tool-textarea compiler-stdin" id="compilerStdin" dir="ltr" spellcheck="false" placeholder="اكتب المدخلات هنا..."></textarea>
      <div class="tool-actions compiler-actions">
        <button class="action-button" id="compilerRun" type="button">▶ تشغيل الكود</button>
        <button class="secondary-button" id="compilerClear" type="button">مسح الكود</button>
        <button class="secondary-button" id="compilerCopy" type="button">نسخ الكود</button>
      </div>
      <div class="compiler-result-wrap">
        <div class="compiler-result-head"><strong>نتيجة التنفيذ</strong><span id="compilerStatus">جاهز للتشغيل</span></div>
        <pre class="compiler-output" id="compilerOutput" dir="ltr">ستظهر نتيجة التنفيذ هنا...</pre>
        <div class="compiler-metrics" id="compilerMetrics"></div>
      </div>
      <p class="helper-text">يتم تشغيل الكود داخل بيئة معزولة. كل محاولة تشغيل مقبولة تحتسب من حد الاستخدام الشهري، بما في ذلك أخطاء الكود.</p>`;
    const language = root.querySelector("#compilerLanguage");
    const code = root.querySelector("#compilerCode");
    const stdin = root.querySelector("#compilerStdin");
    const runButton = root.querySelector("#compilerRun");
    const output = root.querySelector("#compilerOutput");
    const status = root.querySelector("#compilerStatus");
    const metrics = root.querySelector("#compilerMetrics");

    language.addEventListener("change", () => {
      code.value = STARTERS[language.value] || "";
      output.textContent = "تم تحميل مثال اللغة المختارة. اضغط تشغيل لبدء التنفيذ.";
      status.textContent = "جاهز للتشغيل";
      metrics.textContent = "";
    });

    runButton.addEventListener("click", async () => {
      const source = code.value;
      if (!source.trim()) {
        status.textContent = "أدخل كوداً أولاً";
        output.textContent = "لا يمكن تشغيل كود فارغ.";
        return;
      }
      if (new TextEncoder().encode(source).length > 100000) {
        status.textContent = "حجم الكود كبير";
        output.textContent = "الحد الأقصى لحجم الكود هو 100 KB.";
        return;
      }
      const selected = LANGUAGES.find(item => item[0] === language.value);
      runButton.disabled = true;
      runButton.textContent = "جارٍ التشغيل...";
      status.textContent = "جارٍ إرسال الكود إلى بيئة التنفيذ";
      output.textContent = "يرجى الانتظار...";
      metrics.textContent = "";
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.access_token) throw new Error("AUTH_REQUIRED");
        const response = await fetch("/api/code/run", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + session.access_token
          },
          body: JSON.stringify({
            compiler: selected[2],
            code: source,
            input: stdin.value
          })
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
          if (response.status === 429) {
            const remaining = result.limit != null ? ` الحد: ${result.limit}، المستخدم: ${result.used}.` : "";
            throw new Error("USAGE_LIMIT_REACHED" + remaining);
          }
          throw new Error(result.message || result.error || "تعذر تنفيذ الكود.");
        }
        const execution = result.execution || {};
        const hasError = execution.status !== "success" || Number(execution.exit_code) !== 0;
        output.textContent = [execution.output, execution.error ? "stderr:\\n" + execution.error : ""].filter(Boolean).join("\\n") || (hasError ? "انتهى التنفيذ مع خطأ دون مخرجات." : "تم التنفيذ بنجاح دون مخرجات.");
        status.textContent = hasError ? "انتهى التنفيذ مع خطأ" : "اكتمل التنفيذ بنجاح";
        metrics.textContent = [
          execution.time ? "وقت التنفيذ: " + execution.time + "s" : "",
          execution.memory ? "الذاكرة: " + execution.memory + " KB" : "",
          execution.exit_code != null ? "Exit code: " + execution.exit_code : "",
          result.usage?.remaining != null ? "المتبقي هذا الشهر: " + result.usage.remaining : ""
        ].filter(Boolean).join(" · ");
      } catch (error) {
        const message = error.message === "AUTH_REQUIRED"
          ? "سجّل الدخول أولاً لاستخدام مشغل الأكواد."
          : error.message.startsWith("USAGE_LIMIT_REACHED")
            ? "وصلت إلى حد تشغيل الأكواد في خطتك." + error.message.replace("USAGE_LIMIT_REACHED", "")
            : error.message;
        status.textContent = "تعذر إكمال الطلب";
        output.textContent = message;
      } finally {
        runButton.disabled = false;
        runButton.textContent = "▶ تشغيل الكود";
      }
    });

    root.querySelector("#compilerClear").addEventListener("click", () => {
      code.value = "";
      stdin.value = "";
      output.textContent = "تم مسح المحرر.";
      status.textContent = "جاهز للتشغيل";
      metrics.textContent = "";
    });
    root.querySelector("#compilerCopy").addEventListener("click", () => copy(code.value));
  }
};
