const { send, config, authenticate, rpc } = require("../_lib/supabase");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return send(res, 405, { error: "METHOD_NOT_ALLOWED" });
  }
  if (!config(res)) return;

  try {
    const user = await authenticate(req, res);
    if (!user) return;
    const data = await rpc("devutills_get_entitlements", { p_user_id: user.id });
    return send(res, 200, data);
  } catch (error) {
    console.error("Entitlements API error:", error.message);
    return send(res, 500, { error: "ENTITLEMENTS_UNAVAILABLE", message: "Unable to load plan limits right now." });
  }
};
