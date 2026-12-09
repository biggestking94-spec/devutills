export default {
  id: "html-escape",
  mount({ root, copy }) {
    root.innerHTML = `<label class="field-label" for="escapeInput">HTML أو النص</label><textarea class="tool-textarea" id="escapeInput" placeholder="<div>Hello & welcome</div>"></textarea><div class="tool-actions"><button class="action-button" id="escapeRun">Escape HTML</button><button class="secondary-button" id="unescapeRun">Unescape HTML</button></div><div class="output-wrap"><label class="field-label" for="escapeOutput">النتيجة</label><textarea class="tool-textarea" id="escapeOutput" readonly></textarea><div class="tool-actions"><button class="secondary-button" id="escapeCopy">نسخ النتيجة</button></div></div>`;
    const input = root.querySelector("#escapeInput"), output = root.querySelector("#escapeOutput");
    root.querySelector("#escapeRun").addEventListener("click", () => output.value = input.value.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])));
    root.querySelector("#unescapeRun").addEventListener("click", () => { const el = document.createElement("textarea"); el.innerHTML = input.value; output.value = el.value; });
    root.querySelector("#escapeCopy").addEventListener("click", () => copy(output.value));
  }
};