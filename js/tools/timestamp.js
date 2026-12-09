export default {
  id: "timestamp",
  mount({ root, copy }) {
    root.innerHTML = `<label class="field-label" for="dateInput">التاريخ والوقت</label><input class="tool-input" type="datetime-local" id="dateInput"><div class="tool-actions"><button class="action-button" id="toTimestamp">إلى Unix Timestamp</button><button class="secondary-button" id="fromTimestamp">من Timestamp</button><button class="secondary-button" id="timestampNow">الوقت الحالي</button></div><div class="output-wrap"><label class="field-label" for="timestampOutput">النتيجة</label><input class="tool-input" id="timestampOutput" readonly><div class="tool-actions"><button class="secondary-button" id="timestampCopy">نسخ</button></div></div><p class="helper-text">القيمة الافتراضية بالثواني (Unix seconds). أدخل رقماً بالثواني أو بالمللي ثانية للتحويل العكسي.</p>`;
    const date = root.querySelector("#dateInput"), output = root.querySelector("#timestampOutput");
    const now = new Date(); date.value = new Date(now.getTime() - now.getTimezoneOffset()*60000).toISOString().slice(0,16);
    root.querySelector("#toTimestamp").addEventListener("click", () => { const parsed = new Date(date.value).getTime(); output.value = Number.isNaN(parsed) ? "تاريخ غير صالح" : Math.floor(parsed/1000); });
    root.querySelector("#fromTimestamp").addEventListener("click", () => { const value = Number(output.value || date.value); const ms = value > 1e12 ? value : value*1000; output.value = Number.isFinite(ms) ? new Date(ms).toLocaleString() : "قيمة غير صالحة"; });
    root.querySelector("#timestampNow").addEventListener("click", () => output.value = Math.floor(Date.now()/1000));
    root.querySelector("#timestampCopy").addEventListener("click", () => copy(output.value));
  }
};