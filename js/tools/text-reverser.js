export default {
  id: "text-reverser",
  mount({ root, copy }) {
    root.innerHTML = `<label class="field-label" for="reverseInput">النص المدخل</label><textarea class="tool-textarea" id="reverseInput"></textarea><div class="tool-actions"><button class="action-button" id="reverseRun">عكس النص</button></div><div class="output-wrap"><label class="field-label" for="reverseOutput">النتيجة</label><textarea class="tool-textarea" id="reverseOutput" readonly></textarea><div class="tool-actions"><button class="secondary-button" id="reverseCopy">نسخ النتيجة</button></div></div>`;
    const input = root.querySelector("#reverseInput"), output = root.querySelector("#reverseOutput");
    root.querySelector("#reverseRun").addEventListener("click", () => output.value = [...input.value].reverse().join(""));
    root.querySelector("#reverseCopy").addEventListener("click", () => copy(output.value));
  }
};