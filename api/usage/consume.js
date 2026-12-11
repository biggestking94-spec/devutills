const { send, config, authenticate, rpc } = require("../_lib/supabase");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { error: "METHOD_NOT_ALLOWED" });
  }
  if (!config(res)) return;

  try {
    const user = await authenticate(req, res);
    if (!user) return;

    const result = await rpc("devutills_consume_usage", {
      p_user_id: user.id,
      p_event_key: "code_execution",
      p_quantity: 1,
      p_metadata: { source: "server_api" }
    });

    if (!result?.allowed) {
      return send(res, 429, {
        error: result?.reason || "USAGE_LIMIT_REACHED",
        plan_id: result?.plan_id,
        used: result?.used,
        limit: result?.limit,
        period_start: result?.period_start
      });
    }
    return send(res, 200, result);
  } catch (error) {
    console.error("Usage API error:", error.message);
    return send(res, 500, { error: "USAGE_METER_UNAVAILABLE", message: "Unable to record usage right now." });
  }
};
