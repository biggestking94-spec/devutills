export default {
  id: "json-formatter",
  mount({ root, copy }) {
    root.innerHTML = `
      <label class="field-label" for="jsonInput">JSON المدخل</label><textarea class="tool-textarea" id="jsonInput" placeholder='{"name":"Devutills"}'></textarea>
      <div class="tool-actions"><button class="action-button" id="jsonFormat">تنسيق JSON</button><button class="secondary-button" id="jsonMinify">ضغط JSON</button><button class="secondary-button" id="jsonClear">مسح</button></div>
      <div class="output-wrap"><label class="field-label" for="jsonOutput">النتيجة</label><textarea class="tool-textarea" id="jsonOutput" readonly></textarea>
      <div class="tool-actions"><button class="secondary-button" id="jsonCopy">نسخ النتيجة</button></div></div><p class="helper-text" id="jsonStatus">يدعم تنسيق JSON والتحقق من صحة البنية.</p>`;
    const input = root.querySelector("#jsonInput"), output = root.querySelector("#jsonOutput"), status = root.querySelector("#jsonStatus");
    const convert = minify => { try { const parsed = JSON.parse(input.value); output.value = JSON.stringify(parsed, null, minify ? 0 : 2); status.textContent = "JSON صالح ✓"; status.style.color = "var(--accent)"; } catch (error) { output.value = ""; status.textContent = `JSON غير صالح: ${error.message}`; status.style.color = "#e58c7a"; } };
    root.querySelector("#jsonFormat").addEventListener("click", () => convert(false));
    root.querySelector("#jsonMinify").addEventListener("click", () => convert(true));
    root.querySelector("#jsonClear").addEventListener("click", () => { input.value = ""; output.value = ""; status.textContent = "يدعم تنسيق JSON والتحقق من صحة البنية."; });
    root.querySelector("#jsonCopy").addEventListener("click", () => copy(output.value));
  }
};