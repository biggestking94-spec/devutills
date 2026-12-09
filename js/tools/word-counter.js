export default {
  id: "word-counter",
  mount({ root }) {
    root.innerHTML = `
      <label class="field-label" for="toolInput">النص المدخل</label>
      <textarea class="tool-textarea" id="toolInput" placeholder="اكتب النص هنا..."></textarea>
      <div class="stats-grid" id="wordStats">
        <div class="stat-card"><small>الكلمات</small><strong>0</strong></div>
        <div class="stat-card"><small>الأحرف</small><strong>0</strong></div>
        <div class="stat-card"><small>بدون مسافات</small><strong>0</strong></div>
        <div class="stat-card"><small>الأسطر</small><strong>0</strong></div>
      </div>`;
    const input = root.querySelector("#toolInput");
    const values = root.querySelectorAll(".stat-card strong");
    const update = () => { const text = input.value; values[0].textContent = (text.trim().match(/\S+/g) || []).length; values[1].textContent = text.length; values[2].textContent = text.replace(/\s/g, "").length; values[3].textContent = text ? text.split(/\r\n|\r|\n/).length : 0; };
    input.addEventListener("input", update);
  }
};