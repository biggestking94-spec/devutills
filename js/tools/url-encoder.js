export default {
  id: "url-encoder",
  mount({ root, copy }) {
    root.innerHTML = `
      <label class="field-label" for="urlInput">النص أو الرابط</label><textarea class="tool-textarea" id="urlInput" placeholder="أدخل النص أو الرابط..."></textarea>
      <div class="tool-actions"><button class="action-button" id="urlEncode">Encode URL</button><button class="secondary-button" id="urlDecode">Decode URL</button></div>
      <div class="output-wrap"><label class="field-label" for="urlOutput">النتيجة</label><textarea class="tool-textarea" id="urlOutput" readonly></textarea>
      <div class="tool-actions"><button class="secondary-button" id="urlCopy">نسخ النتيجة</button></div></div>`;
    const input = root.querySelector("#urlInput"), output = root.querySelector("#urlOutput");
    root.querySelector("#urlEncode").addEventListener("click", () => output.value = encodeURIComponent(input.value));
    root.querySelector("#urlDecode").addEventListener("click", () => { try { output.value = decodeURIComponent(input.value); } catch { output.value = "ترميز URL غير صالح."; } });
    root.querySelector("#urlCopy").addEventListener("click", () => copy(output.value));
  }
};