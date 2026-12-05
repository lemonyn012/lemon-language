/**
 * Lemon Language Pages Advanced Mode worker.
 * Serves static assets via env.ASSETS, and provides /api + /admin auth.
 */
const COOKIE = "lemon_session";
const SESSION_DAYS = 7;
const PBKDF2_ITERS = 100000;
const SECTIONS = new Set([
  "videos",
  "listening",
  "reading",
  "speaking",
  "writing",
  "resources",
  "exams",
  "morning",
]);
const LANGS = new Set(["en", "ja", "ko", "es", "zh"]);
const LEVELS = new Set(["beginner", "intermediate", "advanced", "all"]);

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      if (url.pathname === "/_worker.js" || url.pathname === "/_worker.js/") {
        return new Response("Not Found", { status: 404 });
      }
      if (url.pathname.startsWith("/api/")) {
        return await handleApi(request, env, url);
      }
      // /admin/ is static admin/index.html; API enforces auth for mutations.
      return env.ASSETS.fetch(request);
    } catch (err) {
      return json({ error: "服务器错误" }, 500);
    }
  },
};

async function handleApi(request, env, url) {
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const method = request.method.toUpperCase();

  if (path === "/api/content" && method === "GET") {
    return await listContent(env, request, url);
  }
  if (path === "/api/auth/status" && method === "GET") {
    return await authStatus(request, env, url);
  }
  if (path === "/api/auth/setup" && method === "POST") {
    return await authSetup(request, env);
  }
  if (path === "/api/auth/login" && method === "POST") {
    return await authLogin(request, env);
  }
  if (path === "/api/auth/logout" && method === "POST") {
    return await authLogout(request, env);
  }
  if (path === "/api/content" && method === "POST") {
    const session = await requireSession(request, env);
    if (session instanceof Response) return session;
    return await createContent(request, env);
  }

  const itemMatch = path.match(/^\/api\/content\/([^/]+)$/);
  if (itemMatch) {
    const id = decodeURIComponent(itemMatch[1]);
    if (method === "PUT") {
      const session = await requireSession(request, env);
      if (session instanceof Response) return session;
      return await updateContent(request, env, id);
    }
    if (method === "DELETE") {
      const session = await requireSession(request, env);
      if (session instanceof Response) return session;
      return await deleteContent(env, id);
    }
  }

  return json({ error: "未找到接口" }, 404);
}

function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...headers,
    },
  });
}

function jsonWithCookie(body, status, cookie) {
  return json(body, status, { "set-cookie": cookie });
}

async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function b64url(bytes) {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromHex(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
  return out;
}

function toHex(bytes) {
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const dig = await crypto.subtle.digest("SHA-256", data);
  return toHex(new Uint8Array(dig));
}

async function pbkdf2Hash(password, saltBytes) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: saltBytes, iterations: PBKDF2_ITERS, hash: "SHA-256" },
    keyMaterial,
    256
  );
  return toHex(new Uint8Array(bits));
}

function parseCookies(request) {
  const header = request.headers.get("cookie") || "";
  const out = {};
  header.split(";").forEach((part) => {
    const i = part.indexOf("=");
    if (i < 0) return;
    const k = part.slice(0, i).trim();
    const v = part.slice(i + 1).trim();
    out[k] = decodeURIComponent(v);
  });
  return out;
}

function sessionCookie(token, maxAgeSec) {
  const secure = "Secure; ";
  return `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; ${secure}SameSite=Lax; Max-Age=${maxAgeSec}`;
}

function clearSessionCookie() {
  return `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}

async function metaGet(env, key) {
  const row = await env.DB.prepare("SELECT value FROM auth_meta WHERE key = ?")
    .bind(key)
    .first();
  return row ? row.value : null;
}

async function metaSet(env, key, value) {
  await env.DB.prepare(
    "INSERT INTO auth_meta(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
  )
    .bind(key, value)
    .run();
}

async function passwordConfigured(env) {
  const hash = await metaGet(env, "password_hash");
  return Boolean(hash);
}

async function authStatus(request, env, url) {
  const hasPassword = await passwordConfigured(env);
  const session = await getSession(request, env);
  const setupToken = url.searchParams.get("setup") || "";
  let setupAllowed = false;
  if (!hasPassword && setupToken) {
    const stored = await metaGet(env, "setup_token_hash");
    const used = await metaGet(env, "setup_token_used");
    if (stored && used !== "1") {
      const given = await sha256Hex(setupToken);
      setupAllowed = given === stored;
    }
  }
  return json({
    authenticated: Boolean(session),
    hasPassword,
    setupAllowed,
  });
}

async function authSetup(request, env) {
  const hasPassword = await passwordConfigured(env);
  if (hasPassword) return json({ error: "密码已设置，请直接登录" }, 400);

  const body = await readJson(request);
  if (!body || typeof body.token !== "string" || typeof body.password !== "string") {
    return json({ error: "请提供一次性令牌和新密码" }, 400);
  }
  const password = body.password;
  if (password.length < 8) return json({ error: "密码至少 8 位" }, 400);

  const stored = await metaGet(env, "setup_token_hash");
  const used = await metaGet(env, "setup_token_used");
  if (!stored || used === "1") return json({ error: "设置令牌无效或已使用" }, 403);
  const given = await sha256Hex(body.token);
  if (given !== stored) return json({ error: "设置令牌不正确" }, 403);

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await pbkdf2Hash(password, salt);
  await metaSet(env, "password_salt", toHex(salt));
  await metaSet(env, "password_hash", hash);
  await metaSet(env, "setup_token_used", "1");
  // wipe token hash so it cannot be reused even if used flag is tampered
  await metaSet(env, "setup_token_hash", "");

  const { token, cookie } = await createSession(env);
  return jsonWithCookie({ ok: true }, 200, cookie);
}

async function authLogin(request, env) {
  const hasPassword = await passwordConfigured(env);
  if (!hasPassword) return json({ error: "尚未完成首次密码设置" }, 400);
  const body = await readJson(request);
  if (!body || typeof body.password !== "string") {
    return json({ error: "请输入密码" }, 400);
  }
  const saltHex = await metaGet(env, "password_salt");
  const hash = await metaGet(env, "password_hash");
  if (!saltHex || !hash) return json({ error: "账户配置不完整" }, 500);
  const candidate = await pbkdf2Hash(body.password, fromHex(saltHex));
  if (candidate !== hash) return json({ error: "密码不正确" }, 401);
  const { cookie } = await createSession(env);
  return jsonWithCookie({ ok: true }, 200, cookie);
}

async function authLogout(request, env) {
  const cookies = parseCookies(request);
  const token = cookies[COOKIE];
  if (token) {
    const th = await sha256Hex(token);
    await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(th).run();
  }
  return jsonWithCookie({ ok: true }, 200, clearSessionCookie());
}

async function createSession(env) {
  const id = b64url(crypto.getRandomValues(new Uint8Array(16)));
  const token = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const tokenHash = await sha256Hex(token);
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_DAYS * 86400000);
  await env.DB.prepare(
    "INSERT INTO sessions(id, token_hash, expires_at, created_at) VALUES(?, ?, ?, ?)"
  )
    .bind(id, tokenHash, expires.toISOString(), now.toISOString())
    .run();
  return {
    token,
    cookie: sessionCookie(token, SESSION_DAYS * 86400),
  };
}

async function getSession(request, env) {
  const cookies = parseCookies(request);
  const token = cookies[COOKIE];
  if (!token) return null;
  const th = await sha256Hex(token);
  const row = await env.DB.prepare(
    "SELECT id, expires_at FROM sessions WHERE token_hash = ?"
  )
    .bind(th)
    .first();
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    await env.DB.prepare("DELETE FROM sessions WHERE id = ?").bind(row.id).run();
    return null;
  }
  return row;
}

async function requireSession(request, env) {
  const session = await getSession(request, env);
  if (!session) return json({ error: "请先登录" }, 401);
  return session;
}

function rowToItem(row) {
  let descriptionI18n = null;
  if (row.description_i18n) {
    try {
      descriptionI18n = JSON.parse(row.description_i18n);
    } catch {
      descriptionI18n = null;
    }
  }
  const item = {
    id: row.id,
    section: row.section,
    targetLanguage: row.target_language,
    level: row.level,
    title: row.title,
    description: row.description || "",
    link: row.link || "待补充",
  };
  if (row.type) item.type = row.type;
  if (row.date) item.date = row.date;
  if (row.day != null) item.day = row.day;
  if (row.duration_sec != null) item.durationSec = row.duration_sec;
  if (row.body) item.body = row.body;
  if (descriptionI18n) item.descriptionI18n = descriptionI18n;
  return item;
}

function expandPublic(items) {
  const out = [];
  for (const item of items) {
    if (item.section === "morning") {
      for (const section of ["reading", "speaking"]) {
        out.push({
          ...item,
          section,
          id: `${item.id}-${section}`,
          type: item.type || "晨读",
        });
      }
    } else {
      out.push(item);
    }
  }
  return out;
}

async function listContent(env, request, url) {
  const { results } = await env.DB.prepare(
    "SELECT * FROM content ORDER BY CASE WHEN date IS NULL THEN 1 ELSE 0 END, date DESC, id ASC"
  ).all();
  const raw = (results || []).map(rowToItem);
  const wantAdmin = url.searchParams.get("admin") === "1";
  if (wantAdmin) {
    const session = await requireSession(request, env);
    if (session instanceof Response) return session;
    return json({ items: raw });
  }
  return json({ items: expandPublic(raw) });
}

function validateLink(link) {
  if (link == null || link === "") return "待补充";
  const s = String(link).trim();
  if (s === "待补充") return s;
  try {
    const u = new URL(s);
    if (u.protocol !== "http:" && u.protocol !== "https:") {
      return { error: "链接必须以 http:// 或 https:// 开头，或填写「待补充」" };
    }
    return s;
  } catch {
    return { error: "链接格式不正确，请填写完整网址或「待补充」" };
  }
}

function normalizeIncoming(body, { requireId }) {
  if (!body || typeof body !== "object") return { error: "无效的数据" };
  const id = typeof body.id === "string" ? body.id.trim() : "";
  if (requireId && !id) return { error: "缺少 id" };
  if (id && !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/.test(id)) {
    return { error: "id 只能包含字母、数字、下划线和短横线，最长 64" };
  }
  const section = String(body.section || "").trim();
  if (!SECTIONS.has(section)) return { error: "分区无效" };
  const targetLanguage = String(body.targetLanguage || "").trim();
  if (!LANGS.has(targetLanguage)) return { error: "学习语言无效" };
  const level = String(body.level || "").trim();
  if (!LEVELS.has(level)) return { error: "难度无效" };
  const title = String(body.title || "").trim();
  if (!title) return { error: "标题不能为空" };
  const description = String(body.description || "").trim();
  const linkCheck = validateLink(body.link);
  if (linkCheck && linkCheck.error) return linkCheck;
  const link = linkCheck;
  const type = body.type != null && String(body.type).trim() ? String(body.type).trim() : null;
  const date = body.date != null && String(body.date).trim() ? String(body.date).trim() : null;
  const day =
    body.day === "" || body.day == null || Number.isNaN(Number(body.day))
      ? null
      : Number(body.day);
  const durationSec =
    body.durationSec === "" || body.durationSec == null || Number.isNaN(Number(body.durationSec))
      ? null
      : Number(body.durationSec);
  const articleBody =
    body.body != null && String(body.body).trim() ? String(body.body) : null;
  let descriptionI18n = null;
  if (body.descriptionI18n && typeof body.descriptionI18n === "object") {
    descriptionI18n = JSON.stringify(body.descriptionI18n);
  } else if (typeof body.descriptionI18n === "string" && body.descriptionI18n.trim()) {
    try {
      JSON.parse(body.descriptionI18n);
      descriptionI18n = body.descriptionI18n;
    } catch {
      return { error: "多语言简介必须是合法 JSON" };
    }
  }
  return {
    id: id || null,
    section,
    targetLanguage,
    level,
    title,
    description,
    link,
    type,
    date,
    day,
    durationSec,
    body: articleBody,
    descriptionI18n,
  };
}

async function createContent(request, env) {
  const body = await readJson(request);
  const data = normalizeIncoming(body, { requireId: false });
  if (data.error) return json({ error: data.error }, 400);
  let id = data.id;
  if (!id) {
    id = "item-" + b64url(crypto.getRandomValues(new Uint8Array(6)));
  }
  const exists = await env.DB.prepare("SELECT id FROM content WHERE id = ?").bind(id).first();
  if (exists) return json({ error: "该 id 已存在" }, 409);
  const now = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO content(
      id, section, target_language, level, title, description, link, type, date, day,
      duration_sec, body, description_i18n, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      id,
      data.section,
      data.targetLanguage,
      data.level,
      data.title,
      data.description,
      data.link,
      data.type,
      data.date,
      data.day,
      data.durationSec,
      data.body,
      data.descriptionI18n,
      now,
      now
    )
    .run();
  const row = await env.DB.prepare("SELECT * FROM content WHERE id = ?").bind(id).first();
  return json({ item: rowToItem(row) }, 201);
}

async function updateContent(request, env, id) {
  const existing = await env.DB.prepare("SELECT * FROM content WHERE id = ?").bind(id).first();
  if (!existing) return json({ error: "内容不存在" }, 404);
  const body = await readJson(request);
  const merged = {
    ...rowToItem(existing),
    ...(body || {}),
    id,
  };
  const data = normalizeIncoming(merged, { requireId: true });
  if (data.error) return json({ error: data.error }, 400);
  const now = new Date().toISOString();
  await env.DB.prepare(
    `UPDATE content SET
      section = ?, target_language = ?, level = ?, title = ?, description = ?, link = ?,
      type = ?, date = ?, day = ?, duration_sec = ?, body = ?, description_i18n = ?, updated_at = ?
     WHERE id = ?`
  )
    .bind(
      data.section,
      data.targetLanguage,
      data.level,
      data.title,
      data.description,
      data.link,
      data.type,
      data.date,
      data.day,
      data.durationSec,
      data.body,
      data.descriptionI18n,
      now,
      id
    )
    .run();
  const row = await env.DB.prepare("SELECT * FROM content WHERE id = ?").bind(id).first();
  return json({ item: rowToItem(row) });
}

async function deleteContent(env, id) {
  const existing = await env.DB.prepare("SELECT id FROM content WHERE id = ?").bind(id).first();
  if (!existing) return json({ error: "内容不存在" }, 404);
  await env.DB.prepare("DELETE FROM content WHERE id = ?").bind(id).run();
  return json({ ok: true });
}
