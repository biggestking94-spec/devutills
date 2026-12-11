const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY =
  process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;
const SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY;

function send(res, status, body) {
  res.status(status).json(body);
}

function config(res) {
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY || !SUPABASE_SECRET_KEY) {
    send(res, 500, {
      error: "SERVER_CONFIGURATION_MISSING",
      message: "Supabase server environment variables are not configured."
    });
    return false;
  }
  return true;
}

async function authenticate(req, res) {
  const header = req.headers.authorization || "";
  const token = header.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) {
    send(res, 401, { error: "AUTH_REQUIRED", message: "Sign in is required." });
    return null;
  }

  // The user's access token identifies the signed-in user.
  // The publishable key identifies this application to Supabase.
  const response = await fetch(\`${SUPABASE_URL}/auth/v1/user\`, {
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      Authorization: \`Bearer \${token}\`
    }
  });
  if (!response.ok) {
    send(res, 401, { error: "INVALID_SESSION", message: "Your session is invalid or expired." });
    return null;
  }

  const user = await response.json();
  if (!user?.id) {
    send(res, 401, { error: "INVALID_SESSION", message: "Unable to identify the signed-in user." });
    return null;
  }
  return user;
}

async function rpc(name, body) {
  const response = await fetch(\`${SUPABASE_URL}/rest/v1/rpc/\${name}\`, {
    method: "POST",
    headers: {
      // Secret API keys are opaque keys, not JWTs.
      // Send them only in the apikey header; do not use Authorization: Bearer.
      apikey: SUPABASE_SECRET_KEY,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.message || data?.hint || "Supabase request failed.");
    error.status = response.status;
    throw error;
  }
  return data;
}

module.exports = { send, config, authenticate, rpc };
