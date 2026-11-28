const encoder = new TextEncoder();
const SESSION_SECONDS = 60 * 60 * 24 * 30;
const CHALLENGE_SECONDS = 5 * 60;
const MAX_DATA_BYTES = 2 * 1024 * 1024;

function b64u(bytes) {
  let bin = "";
  for (const byte of bytes) bin += String.fromCharCode(byte);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function unb64u(text) {
  const normalized = String(text).replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}
function randomBytes(length) {
  return crypto.getRandomValues(new Uint8Array(length));
}
async function sha256(value) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", typeof value === "string" ? encoder.encode(value) : value));
}
async function hmac(keyBytes, messageBytes) {
  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, messageBytes));
}
function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
function json(data, status = 200, request = null, env = null) {
  const headers = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
  if (request) {
    const origin = request.headers.get("Origin");
    const allowed = env?.ALLOWED_ORIGINS || "*";
    const list = allowed.split(",").map((x) => x.trim()).filter(Boolean);
    headers["Access-Control-Allow-Origin"] = list.includes("*") ? "*" : (origin && list.includes(origin) ? origin : "null");
    headers["Vary"] = "Origin";
    headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization, X-Setup-Key";
    headers["Access-Control-Max-Age"] = "86400";
  }
  return new Response(status === 204 ? null : JSON.stringify(data), { status, headers });
}
function error(message, status, request, env) { return json({ error: message }, status, request, env); }
async function bodyJson(request) {
  const length = Number(request.headers.get("Content-Length") || 0);
  if (length > MAX_DATA_BYTES) throw new Error("Request body is too large.");
  return await request.json();
}
function validUsername(value) { return typeof value === "string" && /^[A-Za-z0-9_.-]{3,32}$/.test(value); }
function validEncoded(value, bytes) {
  try { return typeof value === "string" && unb64u(value).length === bytes; } catch { return false; }
}
async function clientIpHash(request) {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  return b64u(await sha256(ip));
}
async function isRateLimited(request, env) {
  const ipHash = await clientIpHash(request);
  const now = Math.floor(Date.now() / 1000);
  await env.DB.prepare("DELETE FROM auth_failures WHERE created_at < ?").bind(now - 3600).run();
  const row = await env.DB.prepare("SELECT COUNT(*) AS count FROM auth_failures WHERE ip_hash = ? AND created_at > ?").bind(ipHash, now - 900).first();
  return { limited: (row?.count || 0) >= 10, ipHash };
}
async function recordFailure(env, ipHash) {
  await env.DB.prepare("INSERT INTO auth_failures (ip_hash, created_at) VALUES (?, ?)").bind(ipHash, Math.floor(Date.now() / 1000)).run();
}
async function getSession(request, env) {
  const auth = request.headers.get("Authorization") || "";
  const match = auth.match(/^Bearer ([A-Za-z0-9_-]{30,})$/);
  if (!match) return null;
  const tokenHash = b64u(await sha256(match[1]));
  const now = Math.floor(Date.now() / 1000);
  const row = await env.DB.prepare("SELECT s.user_id, u.username FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?").bind(tokenHash, now).first();
  return row ? { ...row, tokenHash } : null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (request.method === "OPTIONS") return json({}, 204, request, env);
    if (!path.startsWith("/api/")) return error("Not found.", 404, request, env);

    try {
      if (path === "/api/status" && request.method === "GET") {
        const row = await env.DB.prepare("SELECT username FROM users WHERE id = 1").first();
        return json({ configured: !!row }, 200, request, env);
      }

      if (path === "/api/setup" && request.method === "POST") {
        if (!env.SETUP_KEY) return error("Initial setup is locked. Configure SETUP_KEY in Worker secrets before creating your account.", 503, request, env);
        const setupKey = request.headers.get("X-Setup-Key") || "";
        if (!safeEqual(encoder.encode(setupKey), encoder.encode(env.SETUP_KEY))) return error("The one-time setup key is incorrect.", 403, request, env);
        const input = await bodyJson(request);
        if (!validUsername(input.username)) return error("Username must be 3–32 characters using letters, numbers, period, underscore or hyphen.", 400, request, env);
        if (!validEncoded(input.salt, 16) || !validEncoded(input.verifier, 32)) return error("Invalid password setup data.", 400, request, env);
        const existing = await env.DB.prepare("SELECT id FROM users LIMIT 1").first();
        if (existing) return error("The private account has already been created. Public registration is disabled.", 409, request, env);
        try {
          await env.DB.prepare("INSERT INTO users (id, username, salt, verifier, created_at) VALUES (1, ?, ?, ?, ?)").bind(input.username, input.salt, input.verifier, Math.floor(Date.now() / 1000)).run();
        } catch (e) {
          return error("Account setup was already completed or the username is unavailable.", 409, request, env);
        }
        return json({ ok: true }, 201, request, env);
      }

      if (path === "/api/challenge" && request.method === "POST") {
        const limit = await isRateLimited(request, env);
        if (limit.limited) return error("Too many unsuccessful login attempts. Try again in 15 minutes.", 429, request, env);
        const input = await bodyJson(request);
        if (!validUsername(input.username)) return error("Invalid username or password.", 401, request, env);
        const user = await env.DB.prepare("SELECT username, salt FROM users WHERE username = ?").bind(input.username).first();
        const salt = user?.salt || b64u(randomBytes(16));
        const nonce = b64u(randomBytes(32));
        const challengeId = b64u(randomBytes(24));
        const now = Math.floor(Date.now() / 1000);
        await env.DB.prepare("DELETE FROM auth_challenges WHERE expires_at < ?").bind(now).run();
        await env.DB.prepare("INSERT INTO auth_challenges (challenge_id, username, nonce, salt, expires_at) VALUES (?, ?, ?, ?, ?)").bind(challengeId, input.username, nonce, salt, now + CHALLENGE_SECONDS).run();
        return json({ challengeId, nonce, salt }, 200, request, env);
      }

      if (path === "/api/verify" && request.method === "POST") {
        const input = await bodyJson(request);
        if (typeof input.challengeId !== "string" || !validEncoded(input.proof, 32)) return error("Invalid username or password.", 401, request, env);
        const challenge = await env.DB.prepare("SELECT username, nonce, expires_at FROM auth_challenges WHERE challenge_id = ?").bind(input.challengeId).first();
        await env.DB.prepare("DELETE FROM auth_challenges WHERE challenge_id = ?").bind(input.challengeId).run();
        const now = Math.floor(Date.now() / 1000);
        const limit = await isRateLimited(request, env);
        if (limit.limited) return error("Too many unsuccessful login attempts. Try again in 15 minutes.", 429, request, env);
        const user = challenge && challenge.expires_at > now ? await env.DB.prepare("SELECT id, username, verifier FROM users WHERE username = ?").bind(challenge.username).first() : null;
        let valid = false;
        if (user && challenge) {
          const expected = await hmac(unb64u(user.verifier), unb64u(challenge.nonce));
          valid = safeEqual(expected, unb64u(input.proof));
        }
        if (!valid) {
          await recordFailure(env, limit.ipHash);
          return error("Invalid username or password.", 401, request, env);
        }
        await env.DB.prepare("DELETE FROM auth_failures WHERE ip_hash = ?").bind(limit.ipHash).run();
        const token = b64u(randomBytes(32));
        const tokenHash = b64u(await sha256(token));
        await env.DB.prepare("INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)").bind(tokenHash, user.id, now + SESSION_SECONDS, now).run();
        await env.DB.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(now).run();
        return json({ token, username: user.username, expiresAt: now + SESSION_SECONDS }, 200, request, env);
      }

      if (path === "/api/data" && (request.method === "GET" || request.method === "PUT")) {
        const session = await getSession(request, env);
        if (!session) return error("Your session expired. Please log in again.", 401, request, env);
        if (request.method === "GET") {
          const row = await env.DB.prepare("SELECT data, updated_at FROM user_data WHERE user_id = ?").bind(session.user_id).first();
          return json({ data: row ? JSON.parse(row.data) : null, updatedAt: row?.updated_at || null }, 200, request, env);
        }
        const input = await bodyJson(request);
        if (!input || typeof input.data !== "object" || input.data === null || Array.isArray(input.data)) return error("Invalid data document.", 400, request, env);
        const serialized = JSON.stringify(input.data);
        if (encoder.encode(serialized).length > MAX_DATA_BYTES) return error("Your data backup is larger than the 2 MB sync limit.", 413, request, env);
        const now = Math.floor(Date.now() / 1000);
        await env.DB.prepare("INSERT INTO user_data (user_id, data, updated_at) VALUES (?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at").bind(session.user_id, serialized, now).run();
        return json({ ok: true, updatedAt: now }, 200, request, env);
      }

      if (path === "/api/logout" && request.method === "POST") {
        const session = await getSession(request, env);
        if (session) await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(session.tokenHash).run();
        return json({ ok: true }, 200, request, env);
      }

      return error("Not found.", 404, request, env);
    } catch (err) {
      return error("The account service encountered an error. Check Worker logs for details.", 500, request, env);
    }
  }
};
