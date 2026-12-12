const { send, config, authenticate, rpc } = require("../_lib/supabase");

const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const MAX_CODE_CHARS = 24000;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

async function requirePro(user) {
  const access = await rpc("devutills_get_entitlements", { p_user_id: user.id });
  if (!access?.features?.features?.pro_tools) {
    const error = new Error("هذه الميزة متاحة لمشتركي Pro وBusiness ذوي الاشتراك النشط.");
    error.status = 403;
    throw error;
  }
  return access;
}

async function askOpenAI(messages, maxTokens = 2200) {
  if (!process.env.OPENAI_API_KEY) {
    const error = new Error("خدمة الذكاء الاصطناعي غير مهيأة بعد. أضف OPENAI_API_KEY إلى متغيرات Vercel.");
    error.status = 503;
    throw error;
  }
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + process.env.OPENAI_API_KEY,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.2,
      max_tokens: maxTokens,
      messages
    })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    console.error("OpenAI tool request failed:", response.status, data?.error?.code);
    const error = new Error("تعذر إكمال التحليل الذكي حالياً. حاول لاحقاً.");
    error.status = response.status === 429 ? 429 : 502;
    throw error;
  }
  return data.choices?.[0]?.message?.content?.trim() || "لم يتم إرجاع نتيجة.";
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { error: "METHOD_NOT_ALLOWED" });
  }
  if (!sameOrigin(req)) return send(res, 403, { error: "ORIGIN_NOT_ALLOWED" });
  if (!config(res)) return;

  try {
    const user = await authenticate(req, res);
    if (!user) return;
    await requirePro(user);

    const { action } = req.body || {};
    if (action === "analyze_design") {
      const { imageBase64, mimeType } = req.body || {};
      if (!ALLOWED_IMAGE_TYPES.has(mimeType) || typeof imageBase64 !== "string") {
        return send(res, 400, { error: "INVALID_IMAGE", message: "اختر صورة PNG أو JPEG أو WebP." });
      }
      const estimatedBytes = Math.floor(imageBase64.length * 0.75);
      if (!imageBase64 || estimatedBytes > MAX_IMAGE_BYTES || !/^[A-Za-z0-9+/]+={0,2}$/.test(imageBase64)) {
        return send(res, 413, { error: "IMAGE_TOO_LARGE", message: "الحد الأقصى لحجم الصورة هو 3MB." });
      }
      const result = await askOpenAI([{
        role: "user",
        content: [
          { type: "text", text: "حلّل لقطة واجهة الموقع باللغة العربية في تقرير منظم: 1) لوحة الألوان مع قيم HEX تقريبية، 2) الخطوط أو عائلات الخطوط المحتملة مع التنبيه أنها تقديرات من الصورة، 3) تخطيط الصفحة والمحاذاة والمسافات، 4) العناصر المرئية ومكوّنات الواجهة، 5) تحسينات UX/UI عملية. لا تخترع نصوصاً أو خصائص غير ظاهرة، وميّز بين الملاحظة والتخمين." },
          { type: "image_url", image_url: { url: "data:" + mimeType + ";base64," + imageBase64, detail: "high" } }
        ]
      }], 1800);
      return send(res, 200, { result });
    }

    if (action === "translate_code") {
      const { source, target, code } = req.body || {};
      const supported = new Set(["JavaScript", "Python", "C++", "Java", "C", "PHP", "C#", "Go", "Ruby", "Rust", "TypeScript", "Kotlin", "Swift"]);
      if (!supported.has(source) || !supported.has(target) || source === target || typeof code !== "string" || !code.trim()) {
        return send(res, 400, { error: "INVALID_CODE_REQUEST", message: "تحقق من لغتي المصدر والهدف والكود المدخل." });
      }
      if (code.length > MAX_CODE_CHARS) {
        return send(res, 413, { error: "CODE_TOO_LARGE", message: "الحد الأقصى للكود هو 24,000 حرف." });
      }
      const result = await askOpenAI([{
        role: "system",
        content: "أنت مترجم شيفرات برمجية دقيق. حوّل الكود من لغة المصدر إلى لغة الهدف. أخرج الكود المحوّل أولاً داخل كتلة كود واحدة، ثم أضف ملاحظات موجزة عن الاختلافات أو الأجزاء التي تحتاج مراجعة. لا تدّعِ التكافؤ الكامل إذا كانت المكتبات أو السلوكيات مختلفة."
      }, {
        role: "user",
        content: "لغة المصدر: " + source + "\nلغة الهدف: " + target + "\n\nالكود:\n" + code
      }], 3000);
      return send(res, 200, { result });
    }

    return send(res, 400, { error: "UNKNOWN_ACTION", message: "نوع العملية غير مدعوم." });
  } catch (error) {
    if (error.status) return send(res, error.status, { error: "PAID_TOOL_REQUEST_FAILED", message: error.message });
    console.error("Paid AI tool error:", error.message);
    return send(res, 500, { error: "PAID_TOOL_UNAVAILABLE", message: "تعذر تنفيذ الأداة حالياً." });
  }
};
