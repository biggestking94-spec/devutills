export default {
  id: "remove-spaces",
  mount({ root, copy }) {
    root.innerHTML = `
      <label class="field-label" for="spaceInput">النص المدخل</label>
      <textarea class="tool-textarea" id="spaceInput" placeholder="الصق النص المراد تنظيفه..."></textarea>
      <div class="tool-actions"><button class="action-button" id="cleanSpaces">تنظيف النص</button><button class="secondary-button" id="clearSpaces">مسح</button></div>
      <div class="output-wrap"><label class="field-label" for="spaceOutput">النتيجة</label><textarea class="tool-textarea" id="spaceOutput" readonly></textarea>
      <div class="tool-actions"><button class="secondary-button" id="copySpaces">نسخ النتيجة</button></div></div>`;
    const input = root.querySelector("#spaceInput"), output = root.querySelector("#spaceOutput");
    root.querySelector("#cleanSpaces").addEventListener("click", () => { output.value = input.value.replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim(); });
    root.querySelector("#clearSpaces").addEventListener("click", () => { input.value = ""; output.value = ""; input.focus(); });
    root.querySelector("#copySpaces").addEventListener("click", () => copy(output.value));
  }
};