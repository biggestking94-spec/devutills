const { send, config, authenticate, rpc } = require("../_lib/supabase");

const COMPILERS = new Set([
  "nodejs-24", "python-3.14", "g++-15", "openjdk-25", "gcc-15",
  "php-8.5", "go-1.26", "ruby-4.0", "rust-1.93",
  "dotnet-csharp-10", "swift-6.4", "typescript-deno",
  "kotlin-2.4", "sqlite-3"
]);

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { error: "METHOD_NOT_ALLOWED" });
  }
  if (!config(res)) return;
  if (!process.env.ONLINECOMPILER_API_KEY) {
    return send(res, 500, {
      error: "COMPILER_CONFIGURATION_MISSING",
      message: "The code execution service is not configured on the server."
    });
  }

  // Accept browser requests only from this deployment's own origin.
  const origin = req.headers.origin;
  const host = req.headers.host;
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) {
        return send(res, 403, { error: "ORIGIN_NOT_ALLOWED" });
      }
    } catch {
      return send(res, 403, { error: "ORIGIN_NOT_ALLOWED" });
    }
  }

  const user = await authenticate(req, res);
  if (!user) return;

  const body = req.body || {};
  if (!COMPILERS.has(body.compiler) || typeof body.code !== "string" || !body.code.trim()) {
    return send(res, 400, { error: "INVALID_REQUEST", message: "Choose a supported language and provide source code." });
  }
  if (Buffer.byteLength(body.code, "utf8") > 100000) {
    return send(res, 413, { error: "CODE_TOO_LARGE", message: "Source code must be 100 KB or smaller." });
  }
  if (typeof body.input === "string" && Buffer.byteLength(body.input, "utf8") > 65536) {
    return send(res, 413, { error: "INPUT_TOO_LARGE", message: "Program input must be 64 KB or smaller." });
  }

  try {
    // Consume the user's monthly execution allowance before forwarding the run.
    const usage = await rpc("devutills_consume_usage", {
      p_user_id: user.id,
      p_event_key: "code_execution",
      p_quantity: 1,
      p_metadata: { source: "online_code_compiler", compiler: body.compiler }
    });
    if (!usage?.allowed) {
      return send(res, 429, {
        error: usage?.reason || "USAGE_LIMIT_REACHED",
        plan_id: usage?.plan_id,
        used: usage?.used,
        limit: usage?.limit,
        period_start: usage?.period_start
      });
    }

    const upstream = await fetch("https://api.onlinecompiler.io/api/run-code-sync/", {
      method: "POST",
      headers: {
        Authorization: process.env.ONLINECOMPILER_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        compiler: body.compiler,
        code: body.code,
        input: typeof body.input === "string" ? body.input : "",
        time_limit: 15
      })
    });
    const execution = await upstream.json().catch(() => null);
    if (!upstream.ok) {
      console.error("OnlineCompiler response:", upstream.status, execution?.error || "No response body");
      return send(res, upstream.status === 429 ? 503 : 502, {
        error: "CODE_EXECUTION_PROVIDER_ERROR",
        message: "The code execution service could not complete the request. The accepted run attempt was counted."
      });
    }
    return send(res, 200, {
      execution,
      usage: {
        used: usage.used,
        limit: usage.limit,
        remaining: usage.remaining
      }
    });
  } catch (error) {
    console.error("Code execution API error:", error.message);
    return send(res, 500, {
      error: "CODE_EXECUTION_FAILED",
      message: "The code execution request failed. Check the server logs for details."
    });
  }
};
