const VERSION = "0.1.0";

const PLANS = [
  {
    id: "free",
    name: "Free",
    description: "ابدأ باستخدام أدوات Devutills الأساسية.",
    price: null,
    currency: "USD",
    interval: null,
    active: true,
    features: ["الأدوات الأساسية", "استخدام محدود للميزات السحابية", "مساحة عمل شخصية"]
  },
  {
    id: "pro",
    name: "Pro",
    description: "للمطورين الذين يحتاجون إلى أدوات وسير عمل أكثر تقدماً.",
    price: null,
    currency: "USD",
    interval: "month",
    active: false,
    availability: "payment_provider_required",
    features: ["كل مزايا Free", "أدوات احترافية", "حدود استخدام أعلى", "حفظ المشاريع"]
  },
  {
    id: "premium",
    name: "Premium",
    description: "مجموعة موسعة للفرق وسير العمل المكثف.",
    price: null,
    currency: "USD",
    interval: "month",
    active: false,
    availability: "payment_provider_required",
    features: ["كل مزايا Pro", "حدود استخدام موسعة", "ميزات متقدمة", "أولوية في المعالجة"]
  }
];

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "referrer-policy": "strict-origin-when-cross-origin",
      ...extraHeaders
    }
  });
}

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin");
  if (!origin) return {};
  if (env.APP_ORIGIN && origin === env.APP_ORIGIN) {
    return {
      "access-control-allow-origin": env.APP_ORIGIN,
      "vary": "Origin",
      "access-control-allow-methods": "GET, OPTIONS",
      "access-control-allow-headers": "Content-Type, Authorization"
    };
  }
  return null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = corsHeaders(request, env);

    if (cors === null) return json({ error: "origin_not_allowed" }, 403);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors || {} });
    }
    if (request.method !== "GET") {
      return json({ error: "method_not_allowed" }, 405, cors || {});
    }

    if (url.pathname === "/api/health") {
      return json({
        ok: true,
        service: "devutills-api",
        version: VERSION,
        timestamp: new Date().toISOString()
      }, 200, cors || {});
    }

    if (url.pathname === "/api/plans") {
      return json({
        plans: PLANS,
        billing: {
          enabled: false,
          reason: "payment_provider_not_configured"
        }
      }, 200, {
        ...(cors || {}),
        "cache-control": "public, max-age=300"
      });
    }

    return json({ error: "not_found" }, 404, cors || {});
  }
};
