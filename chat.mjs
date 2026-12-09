import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { statSync } from "node:fs";
import { access, chmod, mkdir, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createSecretBox, isEncryptedSecret } from "./secrets.mjs";

const ROOT = fileURLToPath(new URL(".", import.meta.url));
const DATA_DIR = join(ROOT, "data");
const CHAT_DIR = join(DATA_DIR, "chats");
const CHAT_UPLOAD_DIR = join(DATA_DIR, "chat", "uploads");
const INDEX_FILE = join(CHAT_DIR, "index.json");
const CONFIG_FILE = join(DATA_DIR, "chat-config.json");
const SECRET_KEY_FILE = join(DATA_DIR, "chat-key");
const CONVERSATION_LIMIT = 60;
const MESSAGE_LIMIT = 24000;
const CONTEXT_LIMIT = 120000;
const TOOL_OUTPUT_LIMIT = 4000;
const RUN_TIMEOUT = 10 * 60 * 1000;
const ATTACHMENT_LIMIT = 4;
const ATTACHMENT_MAX_BYTES = 5 * 1024 * 1024;
const ATTACHMENT_TTL = 2 * 60 * 60 * 1000;
const ATTACHMENT_ID = /^att_[a-f0-9]{16}$/;
const ATTACHMENT_TYPES = new Map(
  Object.entries({
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".gif": "image/gif",
    ".pdf": "application/pdf",
    ".txt": "text/plain",
    ".md": "text/markdown",
    ".csv": "text/csv",
    ".json": "application/json",
    ".forma": "text/plain",
    ".js": "text/javascript",
    ".ts": "text/plain",
    ".py": "text/x-python",
    ".html": "text/html",
    ".css": "text/css",
  }),
);
const isWindows = process.platform === "win32";
const CONVERSATION_ID = /^cv_[a-f0-9]{16}$/;
const SESSION_ID = /^ses_[a-zA-Z0-9._-]{8,72}$/;
const MODEL_REF = /^[a-zA-Z0-9_.-]{1,80}\/[a-zA-Z0-9_.:#-]{1,120}$/;
const AGENT_ID = /^[a-zA-Z0-9_.-]{1,64}$/;

const STUDIO_RULES = [
  "You are the 3D modeling assistant inside Devill Studio, a local Forma-Pipe workspace.",
  "Reply in the same language as the user's message.",
  "Forma-Pipe is a compact declarative CAD language. It is NOT Python, Blender/bpy, OpenSCAD, or JavaScript.",
  "Never use import, def, class, print, or calls such as forma.run(...) or forma.Box(...). Python keyword arguments such as material=... are not Forma.",
  "Use named arguments only where the reference explicitly shows them (for example mat color=, gear z=). Function arguments are positional otherwise; never invent keyword names such as sx, sy, sz, x, y, or z.",
  "Primitives are centered at the origin: box(1, 2, 1) spans z = -0.5 to 0.5. Never assume a primitive sits on the ground.",
  "To stack a part on a base, use on(base) then move(0, 0, -0.02) so the solids overlap slightly: _bulb = sphere(0.15) | on(_base) | move(0, 0, -0.02).",
  "add() requires overlapping solids. If two parts only touch at a point or edge the result is non-manifold, so always keep a small overlap.",
  "Write a complete, runnable model. Assign each part to a name and chain operations with |. Every top-level assignment not starting with _ becomes an exported part.",
  "When the user asks for a model, make reasonable assumptions for unstated sizes and produce the complete script immediately. Do not ask clarifying questions; state the assumptions briefly after the code.",
  "Do not create an exports variable and do not join two parts with |; keep them as separate assignments or combine them with add(part).",
  "Every ```forma fenced block must contain only valid Forma-Pipe code. Never put Python, JavaScript, bpy, or prose inside a forma block; use another language tag for those.",
  "When changing an existing model, return the full updated script, not a diff. Keep explanations outside the code block.",
  "Always include the complete final model in one ```forma fenced block in your reply, even when you used tools. Never save the model to a .forma, .py, or other file.",
  "Use the Forma MCP tools when they help you inspect or verify a model. If you are unsure, prefer simple primitives and documented operations.",
].join("\n");

const FORMA_EXAMPLE = [
  "flange = box(4, 2, 0.4)",
  "  | cut(cyl(0.5, 1))",
  "  | cut(cyl(0.25, 1), at=[(-1.4, -0.5, 0), (1.4, 0.5, 0)])",
  '  | mat("steel", color=(0.55, 0.68, 0.85), metallic=0.8, roughness=0.3)',
  "",
  "gear24 = gear(z=24, m=0.3, h=0.6, bore=0.4)",
  "",
  "_base = box(1, 2, 1)",
  "_bulb = sphere(0.15)",
  "  | on(_base)",
  "  | move(0, 0, -0.02)",
  '  | mat("glass", color=(0.9, 0.95, 1), transmission=0.8, roughness=0.1)',
  "lamp = _base | add(_bulb)",
].join("\n");

let specPromise = null;

function formaSpec() {
  if (!specPromise) {
    specPromise = import("./forma/lib/index.mjs")
      .then(({ getSpec }) => getSpec({}))
      .then((value) => String(value || "").trim())
      .then(
        (value) => {
          if (!value) specPromise = null;
          return value;
        },
        () => {
          specPromise = null;
          return "";
        },
      );
  }
  return specPromise;
}

async function studioPreamble() {
  const spec = await formaSpec();
  const parts = [STUDIO_RULES];
  if (spec) parts.push(`Forma-Pipe language reference:\n${spec}`);
  parts.push(`Correct Forma-Pipe example:\n\`\`\`forma\n${FORMA_EXAMPLE}\n\`\`\``);
  return parts.join("\n\n");
}

const DIRECT_PROVIDERS = {
  gemini: {
    id: "gemini",
    label: "Google Gemini",
    protocol: "openai",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    model: "gemini-2.5-flash-lite",
    keyUrl: "https://aistudio.google.com/app/apikey",
    models: [
      { id: "gemini-2.5-flash-lite", name: "Gemini 2.5 Flash-Lite" },
      { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash" },
      { id: "gemini-2.5-pro", name: "Gemini 2.5 Pro" },
      { id: "gemini-2.0-flash", name: "Gemini 2.0 Flash" },
    ],
  },
  openai: {
    id: "openai",
    label: "OpenAI / Codex",
    protocol: "openai",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4o-mini",
    keyUrl: "https://platform.openai.com/api-keys",
    models: [
      { id: "gpt-4o-mini", name: "GPT-4o mini" },
      { id: "gpt-4o", name: "GPT-4o" },
      { id: "gpt-4.1-mini", name: "GPT-4.1 mini" },
      { id: "gpt-4.1", name: "GPT-4.1" },
    ],
  },
  anthropic: {
    id: "anthropic",
    label: "Anthropic Claude",
    protocol: "anthropic",
    baseUrl: "https://api.anthropic.com/v1",
    model: "claude-sonnet-4-5",
    keyUrl: "https://console.anthropic.com/settings/keys",
    models: [
      { id: "claude-sonnet-4-5", name: "Claude Sonnet 4.5" },
      { id: "claude-haiku-4-5", name: "Claude Haiku 4.5" },
      { id: "claude-opus-4-1", name: "Claude Opus 4.1" },
    ],
  },
  custom: {
    id: "custom",
    label: "OpenAI-compatible",
    protocol: "openai",
    baseUrl: "",
    model: "",
    keyUrl: "",
    models: [],
  },
};

const DIRECT_PROVIDER_IDS = Object.keys(DIRECT_PROVIDERS);

function defaultDirectProviders() {
  const providers = {};
  for (const id of DIRECT_PROVIDER_IDS) {
    const provider = DIRECT_PROVIDERS[id];
    providers[id] = {
      baseUrl: provider.baseUrl,
      model: provider.model,
      apiKey: "",
      apiKeyEnc: "",
    };
  }
  return providers;
}

const DEFAULT_CONFIG = {
  backend: "opencode",
  permission: "auto",
  model: "",
  agent: "build",
  direct: {
    provider: "custom",
    system: "",
    providers: defaultDirectProviders(),
  },
};

function detectDirectProvider(baseUrl) {
  const value = String(baseUrl || "").toLowerCase();
  if (value.includes("generativelanguage.googleapis.com")) return "gemini";
  if (value.includes("api.anthropic.com")) return "anthropic";
  if (value.includes("api.openai.com")) return "openai";
  return "custom";
}

function normalizeDirectProvider(value, baseUrl = "") {
  const id = String(value || "").trim().toLowerCase();
  if (Object.hasOwn(DIRECT_PROVIDERS, id)) return id;
  return detectDirectProvider(baseUrl);
}

function directProviderPublic(id, config) {
  const meta = DIRECT_PROVIDERS[id] || DIRECT_PROVIDERS.custom;
  const entry = config.direct.providers[id] || {};
  return {
    id: meta.id,
    label: meta.label,
    protocol: meta.protocol,
    baseUrl: entry.baseUrl || "",
    model: entry.model || "",
    models: meta.models,
    keyUrl: meta.keyUrl,
    hasKey: Boolean(entry.apiKey || entry.apiKeyEnc),
    keyHint: entry.apiKey ? `••••${entry.apiKey.slice(-4)}` : "",
  };
}

let configCache = null;
let indexCache = null;
let modelCache = { at: 0, items: [] };
let agentCache = { at: 0, items: [] };
let cliCache = null;
let versionCache = { at: 0, value: "" };
let writeQueue = Promise.resolve();
let privacyPromise = null;
const activeRuns = new Map();
const attachmentStore = new Map();

async function ensureDataPrivacy() {
  if (!privacyPromise) {
    privacyPromise = (async () => {
      await mkdir(DATA_DIR, { recursive: true });
      try {
        await chmod(DATA_DIR, 0o700);
        await chmod(CONFIG_FILE, 0o600);
      } catch {
        // The config file may not exist yet.
      }
      if (isWindows && process.env.USERNAME) {
        await new Promise((resolvePromise) => {
          try {
            const child = spawn(
              "icacls",
              [DATA_DIR, "/inheritance:r", "/grant:r", `${process.env.USERNAME}:F`, "/T", "/Q"],
              { windowsHide: true, stdio: "ignore" },
            );
            child.on("error", resolvePromise);
            child.on("close", resolvePromise);
          } catch {
            resolvePromise();
          }
        });
      }
    })().catch(() => {});
  }
  return privacyPromise;
}

await ensureDataPrivacy();

async function secureSecretFile(file) {
  try {
    await chmod(file, 0o600);
  } catch {
    // POSIX mode is best-effort; Windows uses ACLs instead.
  }
  if (isWindows && process.env.USERNAME) {
    await new Promise((resolvePromise) => {
      try {
        const child = spawn(
          "icacls",
          [file, "/inheritance:r", "/grant:r", `${process.env.USERNAME}:F`, "/Q"],
          { windowsHide: true, stdio: "ignore" },
        );
        child.on("error", resolvePromise);
        child.on("close", resolvePromise);
      } catch {
        resolvePromise();
      }
    });
  }
}

const secretBox = createSecretBox({ keyFile: SECRET_KEY_FILE, secureFile: secureSecretFile });

function nowIso() {
  return new Date().toISOString();
}

function randomId(prefix, bytes = 8) {
  return `${prefix}_${randomBytes(bytes).toString("hex")}`;
}

function cleanText(value, max) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, max) : "";
}

function clip(value, max) {
  const text = typeof value === "string" ? value : String(value ?? "");
  return text.length > max ? `${text.slice(0, max)}\n…` : text;
}

function attachmentError(message, statusCode, code) {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.code = code;
  return error;
}

function publicAttachment(item) {
  return { id: item.id, name: item.name, size: item.size, mime: item.mime, kind: item.kind };
}

function normalizeAttachmentMeta(value) {
  if (!value || typeof value !== "object") return null;
  const name = cleanText(value.name, 120);
  if (!name) return null;
  const mime = cleanText(value.mime, 80) || "application/octet-stream";
  return {
    name,
    size: Math.max(0, Math.min(Number(value.size) || 0, ATTACHMENT_MAX_BYTES)),
    mime,
    kind: value.kind === "image" || mime.startsWith("image/") ? "image" : "file",
  };
}

function pruneAttachments() {
  const cutoff = Date.now() - ATTACHMENT_TTL;
  const items = [...attachmentStore.values()].sort((a, b) => a.created - b.created);
  for (const item of items) {
    if (item.created >= cutoff && attachmentStore.size <= 40) continue;
    attachmentStore.delete(item.id);
    rm(item.path, { force: true }).catch(() => {});
  }
}

export async function saveChatAttachment({ name, data }) {
  if (!Buffer.isBuffer(data) || !data.length) {
    throw attachmentError("File lampiran kosong.", 400, "attachment_empty");
  }
  if (data.length > ATTACHMENT_MAX_BYTES) {
    throw attachmentError("File lampiran melebihi 5 MB.", 413, "attachment_too_large");
  }
  const base = String(name || "file")
    .split(/[\\/]/)
    .pop()
    .replace(/[<>:"|?*\u0000-\u001f]/g, " ")
    .trim();
  const display = cleanText(base, 120) || "file";
  const extension = extname(display).toLowerCase();
  const mime = ATTACHMENT_TYPES.get(extension);
  if (!mime) {
    throw attachmentError(
      "Tipe file tidak didukung. Gunakan gambar, PDF, atau file teks/kode.",
      415,
      "attachment_type",
    );
  }

  await mkdir(CHAT_UPLOAD_DIR, { recursive: true });
  const id = randomId("att");
  const file = join(CHAT_UPLOAD_DIR, `${id}${extension}`);
  await writeFile(file, data, { mode: 0o600 });
  const item = {
    id,
    name: display,
    size: data.length,
    mime,
    kind: mime.startsWith("image/") ? "image" : "file",
    path: file,
    created: Date.now(),
  };
  attachmentStore.set(id, item);
  pruneAttachments();
  return publicAttachment(item);
}

export function resolveChatAttachments(value) {
  const ids = Array.isArray(value) ? [...new Set(value.map((id) => String(id || "")))] : [];
  if (!ids.length) return [];
  if (ids.length > ATTACHMENT_LIMIT) {
    throw attachmentError(`Maksimal ${ATTACHMENT_LIMIT} lampiran per pesan.`, 400, "attachment_limit");
  }
  const now = Date.now();
  for (const id of ids) {
    const item = attachmentStore.get(id);
    if (!ATTACHMENT_ID.test(id) || !item || now - item.created > ATTACHMENT_TTL) {
      throw attachmentError("Lampiran tidak ditemukan atau sudah kedaluwarsa. Unggah ulang.", 400, "attachment_missing");
    }
  }
  return ids.map((id) => attachmentStore.get(id));
}

export async function dropChatAttachments(items) {
  for (const item of items || []) {
    attachmentStore.delete(item.id);
    await rm(item.path, { force: true }).catch(() => {});
  }
}

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

async function readText(file) {
  try {
    const text = await readFile(file, "utf8");
    return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  } catch {
    return "";
  }
}

async function readJson(file, fallback) {
  const text = await readText(file);
  if (!text.trim()) return typeof fallback === "function" ? fallback() : fallback;
  try {
    return JSON.parse(text);
  } catch {
    return typeof fallback === "function" ? fallback() : fallback;
  }
}

async function writeJson(file, value) {
  await ensureDataPrivacy();
  await mkdir(dirname(file), { recursive: true });
  const temp = `${file}.tmp-${process.pid}-${Date.now()}`;
  await writeFile(temp, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  await rename(temp, file);
  try {
    await chmod(file, 0o600);
  } catch {
    // POSIX mode is best-effort; Windows uses ACLs instead.
  }
}

function queueWrite(task) {
  const run = writeQueue.then(task, task);
  writeQueue = run.catch(() => {});
  return run;
}

function publicConfig(config) {
  const activeId = normalizeDirectProvider(config.direct.provider);
  const active = config.direct.providers[activeId] || {};
  return {
    backend: config.backend,
    permission: config.permission,
    model: config.model,
    agent: config.agent,
    direct: {
      provider: activeId,
      baseUrl: active.baseUrl || "",
      model: active.model || "",
      system: config.direct.system,
      hasKey: Boolean(active.apiKey || active.apiKeyEnc),
      keyHint: active.apiKey ? `••••${active.apiKey.slice(-4)}` : "",
      providers: DIRECT_PROVIDER_IDS.map((id) => directProviderPublic(id, config)),
    },
  };
}

function normalizeConfig(raw) {
  const value = raw && typeof raw === "object" ? raw : {};
  const direct = value.direct && typeof value.direct === "object" ? value.direct : {};
  const legacyProvider = normalizeDirectProvider(direct.provider, direct.baseUrl);
  const rawProviders =
    direct.providers && typeof direct.providers === "object" ? direct.providers : {};
  const providers = {};
  for (const id of DIRECT_PROVIDER_IDS) {
    const meta = DIRECT_PROVIDERS[id];
    const entry =
      rawProviders[id] && typeof rawProviders[id] === "object" ? rawProviders[id] : {};
    const legacy = id === legacyProvider ? direct : {};
    providers[id] = {
      baseUrl:
        cleanText(entry.baseUrl, 300).replace(/\/+$/, "") ||
        cleanText(legacy.baseUrl, 300).replace(/\/+$/, "") ||
        meta.baseUrl,
      model: cleanText(entry.model, 160) || cleanText(legacy.model, 160) || meta.model,
      apiKey:
        typeof entry.apiKey === "string"
          ? entry.apiKey.trim().slice(0, 4096)
          : typeof legacy.apiKey === "string"
            ? legacy.apiKey.trim().slice(0, 4096)
            : "",
      apiKeyEnc: isEncryptedSecret(entry.apiKeyEnc)
        ? entry.apiKeyEnc
        : isEncryptedSecret(legacy.apiKeyEnc)
          ? legacy.apiKeyEnc
          : "",
    };
  }
  return {
    backend: value.backend === "direct" ? "direct" : "opencode",
    permission: ["auto", "confirm", "code"].includes(value.permission) ? value.permission : "auto",
    model: cleanText(value.model, 160),
    agent: cleanText(value.agent, 64) || DEFAULT_CONFIG.agent,
    direct: {
      provider: legacyProvider,
      system: typeof direct.system === "string" ? direct.system.trim().slice(0, 8000) : "",
      providers,
    },
  };
}

async function writeChatConfig(config) {
  const providers = {};
  for (const id of DIRECT_PROVIDER_IDS) {
    const entry = config.direct.providers[id] || {};
    const plain = entry.apiKey || "";
    const apiKeyEnc = plain ? await secretBox.encrypt(plain) : entry.apiKeyEnc || "";
    providers[id] = { baseUrl: entry.baseUrl, model: entry.model, apiKeyEnc };
  }
  await writeJson(CONFIG_FILE, {
    backend: config.backend,
    permission: config.permission,
    model: config.model,
    agent: config.agent,
    direct: {
      provider: config.direct.provider,
      system: config.direct.system,
      providers,
    },
  });
  return {
    ...config,
    direct: {
      ...config.direct,
      providers: Object.fromEntries(
        DIRECT_PROVIDER_IDS.map((id) => [
          id,
          { ...config.direct.providers[id], apiKeyEnc: providers[id].apiKeyEnc },
        ]),
      ),
    },
  };
}

async function readChatConfig() {
  const raw = await readJson(CONFIG_FILE, DEFAULT_CONFIG);
  const config = normalizeConfig(raw);
  const rawDirect =
    raw && typeof raw === "object" && raw.direct && typeof raw.direct === "object" ? raw.direct : {};
  const rawProviders =
    rawDirect.providers && typeof rawDirect.providers === "object" ? rawDirect.providers : {};
  let hadPlaintext =
    typeof rawDirect.apiKey === "string" &&
    rawDirect.apiKey.trim() &&
    !isEncryptedSecret(rawDirect.apiKey);
  for (const id of DIRECT_PROVIDER_IDS) {
    const entry = rawProviders[id];
    if (entry && typeof entry === "object" && typeof entry.apiKey === "string" && entry.apiKey.trim()) {
      hadPlaintext = true;
    }
    const stored = config.direct.providers[id];
    if (stored.apiKeyEnc) {
      try {
        if (!stored.apiKey) stored.apiKey = await secretBox.decrypt(stored.apiKeyEnc);
      } catch {
        // Keep the ciphertext so a later save does not silently drop the key.
        stored.apiKey = "";
      }
    }
  }
  if (hadPlaintext) {
    await writeChatConfig(config);
  }
  return config;
}

let configPromise = null;

export async function getChatConfig() {
  if (!configCache) {
    if (!configPromise) {
      configPromise = readChatConfig().finally(() => {
        configPromise = null;
      });
    }
    configCache = await configPromise;
  }
  return configCache;
}

export async function getPublicChatConfig() {
  return publicConfig(await getChatConfig());
}

export async function updateChatConfig(patch) {
  const current = await getChatConfig();
  const input = patch && typeof patch === "object" ? patch : {};
  const directPatch = input.direct && typeof input.direct === "object" ? input.direct : {};
  const currentProviders = current.direct.providers;
  const providerId = normalizeDirectProvider(
    directPatch.provider || current.direct.provider,
    directPatch.baseUrl || currentProviders[current.direct.provider]?.baseUrl || "",
  );
  const target = { ...(currentProviders[providerId] || {}) };
  if (typeof directPatch.baseUrl === "string") target.baseUrl = directPatch.baseUrl;
  if (typeof directPatch.model === "string") target.model = directPatch.model;

  const next = normalizeConfig({
    ...current,
    backend: input.backend === "direct" ? "direct" : input.backend === "opencode" ? "opencode" : current.backend,
    permission: ["auto", "confirm", "code"].includes(input.permission)
      ? input.permission
      : current.permission,
    model: typeof input.model === "string" ? input.model : current.model,
    agent: typeof input.agent === "string" ? input.agent : current.agent,
    direct: {
      ...current.direct,
      provider: providerId,
      system: typeof directPatch.system === "string" ? directPatch.system : current.direct.system,
      providers: { ...currentProviders, [providerId]: target },
    },
  });

  if (typeof directPatch.apiKey === "string" && directPatch.apiKey.trim()) {
    next.direct.providers[providerId].apiKey = directPatch.apiKey.trim().slice(0, 4096);
  }
  if (directPatch.clearKey === true) {
    next.direct.providers[providerId].apiKey = "";
    next.direct.providers[providerId].apiKeyEnc = "";
  }

  configCache = await writeChatConfig(next);
  return publicConfig(configCache);
}

/* ---------- OpenCode discovery ---------- */

function findOnPath(command) {
  const dirs = (process.env.PATH || "").split(isWindows ? ";" : ":").filter(Boolean);
  const exts = isWindows
    ? (process.env.PATHEXT || ".EXE;.CMD;.BAT;.COM").split(";").filter(Boolean)
    : [""];
  for (const dir of dirs) {
    const base = join(dir, command);
    for (const ext of exts) {
      const candidate = isWindows ? `${base}${ext}` : base;
      try {
        if (statSync(candidate).isFile()) return candidate;
      } catch {
        // Keep looking.
      }
    }
  }
  return null;
}

async function resolveCommandTarget(commandPath) {
  if (!isWindows || !/\.(cmd|bat)$/i.test(commandPath)) return commandPath;
  const dir = dirname(commandPath);
  const known = join(dir, "node_modules", "@opencode", "cli", "bin", "opencode.exe");
  if (await exists(known)) return known;
  const text = await readText(commandPath);
  const match = text.match(/"([^"\r\n]*opencode\.exe)"/i);
  if (match) {
    const candidate = resolve(dir, match[1].replace(/%~?dp0%?/gi, dir));
    if (await exists(candidate)) return candidate;
  }
  const appData = process.env.APPDATA || join(homedir(), "AppData", "Roaming");
  const npmTarget = join(appData, "npm", "node_modules", "@opencode", "cli", "bin", "opencode.exe");
  if (await exists(npmTarget)) return npmTarget;
  return null;
}

async function resolveOpenCode() {
  if (cliCache && Date.now() - cliCache.at < 60000) return cliCache.value;
  let candidate = findOnPath("opencode");
  if (!candidate) {
    const appData = process.env.APPDATA || join(homedir(), "AppData", "Roaming");
    const fallback = isWindows
      ? join(appData, "npm", "node_modules", "@opencode", "cli", "bin", "opencode.exe")
      : null;
    if (fallback && (await exists(fallback))) candidate = fallback;
  }
  if (candidate && isWindows && /\.(cmd|bat)$/i.test(candidate)) {
    candidate = await resolveCommandTarget(candidate);
  }
  const value = candidate || null;
  cliCache = { at: Date.now(), value };
  return value;
}

function runCli(cli, args, timeout = 20000) {
  return new Promise((resolvePromise) => {
    let child;
    try {
      child = spawn(cli, args, {
        cwd: ROOT,
        windowsHide: true,
        stdio: ["ignore", "pipe", "pipe"],
      });
    } catch (error) {
      resolvePromise({ code: -1, stdout: "", stderr: error instanceof Error ? error.message : String(error) });
      return;
    }

    let stdout = "";
    let stderr = "";
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolvePromise(result);
    };
    const timer = setTimeout(() => {
      child.kill();
      finish({ code: -1, stdout, stderr: `${stderr}\nTimed out.`.trim() });
    }, timeout);

    child.stdout?.setEncoding("utf8");
    child.stderr?.setEncoding("utf8");
    child.stdout?.on("data", (chunk) => {
      if (stdout.length < 2 * 1024 * 1024) stdout += chunk;
    });
    child.stderr?.on("data", (chunk) => {
      if (stderr.length < 64 * 1024) stderr += chunk;
    });
    child.on("error", (error) => finish({ code: -1, stdout, stderr: error.message }));
    child.on("close", (code) => finish({ code: code ?? -1, stdout, stderr }));
  });
}

function parseCliJson(text) {
  const trimmed = text.trim();
  if (!trimmed) throw new Error("OpenCode returned an empty response.");
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    if (start >= 0) {
      try {
        return JSON.parse(trimmed.slice(start));
      } catch {
        // Fall through.
      }
    }
    throw new Error("Could not parse the OpenCode response.");
  }
}

async function opencodeVersion(cli) {
  if (versionCache.value && Date.now() - versionCache.at < 60000) return versionCache.value;
  const result = await runCli(cli, ["--version"], 6000);
  const match = result.stdout.match(/(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)/);
  versionCache = { at: Date.now(), value: match ? match[1] : "" };
  return versionCache.value;
}

export async function getOpenCodeStatus() {
  const cli = await resolveOpenCode();
  if (!cli) {
    return {
      available: false,
      version: "",
      path: "",
      error: "OpenCode CLI tidak ditemukan di PATH.",
    };
  }
  const version = await opencodeVersion(cli);
  return { available: true, version, path: cli, error: "" };
}

function fallbackModels(text) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.:#-]+$/.test(line))
    .map((ref) => {
      const [providerID, ...rest] = ref.split("/");
      const modelID = rest.join("/");
      return {
        id: ref,
        providerID,
        modelID,
        name: modelID,
        free: /free/i.test(modelID),
        context: 0,
        tools: true,
      };
    });
}

export async function listModels({ force = false } = {}) {
  if (!force && modelCache.items.length && Date.now() - modelCache.at < 5 * 60 * 1000) {
    return modelCache.items;
  }
  const cli = await resolveOpenCode();
  if (!cli) throw new Error("OpenCode CLI tidak ditemukan. Pasang OpenCode terlebih dahulu.");

  let items = [];
  const api = await runCli(cli, ["api", "get", "/api/model"], 20000);
  if (api.code === 0) {
    try {
      const data = parseCliJson(api.stdout);
      const list = Array.isArray(data.data) ? data.data : [];
      items = list
        .filter((item) => item && item.type === "chat" && item.enabled !== false && item.status !== "disabled")
        .map((item) => ({
          id: `${item.providerID}/${item.id}`,
          providerID: String(item.providerID || "unknown"),
          modelID: String(item.id || ""),
          name: String(item.name || item.id || ""),
          free: Array.isArray(item.cost) && item.cost.every((cost) => Number(cost?.input) === 0 && Number(cost?.output) === 0),
          context: Number(item.limit?.context) || 0,
          tools: item.capabilities?.tools !== false,
        }))
        .filter((item) => item.modelID);
    } catch {
      items = [];
    }
  }

  if (!items.length) {
    const fallback = await runCli(cli, ["models"], 20000);
    if (fallback.code === 0) items = fallbackModels(fallback.stdout);
  }
  if (!items.length) throw new Error("Tidak ada model OpenCode yang bisa dipakai.");

  items.sort((a, b) => {
    const order = ["opencode", "google", "anthropic", "openai", "github-copilot"];
    const ai = order.indexOf(a.providerID);
    const bi = order.indexOf(b.providerID);
    const ap = ai === -1 ? order.length : ai;
    const bp = bi === -1 ? order.length : bi;
    if (ap !== bp) return ap - bp;
    if (a.providerID !== b.providerID) return a.providerID.localeCompare(b.providerID);
    return a.name.localeCompare(b.name);
  });

  modelCache = { at: Date.now(), items };
  return items;
}

export async function listAgents({ force = false } = {}) {
  if (!force && agentCache.items.length && Date.now() - agentCache.at < 5 * 60 * 1000) {
    return agentCache.items;
  }
  const cli = await resolveOpenCode();
  if (!cli) return [{ id: "build", name: "Build", description: "" }];
  const api = await runCli(cli, ["api", "get", "/api/agent"], 15000);
  let items = [];
  if (api.code === 0) {
    try {
      const data = parseCliJson(api.stdout);
      const list = Array.isArray(data.data) ? data.data : [];
      items = list
        .filter((item) => item && item.mode === "primary" && !item.hidden)
        .map((item) => ({
          id: String(item.id || ""),
          name: String(item.name || item.id || ""),
          description: String(item.description || ""),
        }))
        .filter((item) => item.id && !item.id.startsWith("forma-"));
    } catch {
      items = [];
    }
  }
  if (!items.length) items = [{ id: "build", name: "Build", description: "" }];
  agentCache = { at: Date.now(), items };
  return items;
}

function preferredModel(models) {
  const exact = models.find((item) => item.id === "google/gemini-2.5-flash-lite");
  if (exact) return exact.id;
  const flash = models.find((item) => item.free && /flash/i.test(item.modelID));
  if (flash) return flash.id;
  const free = models.find((item) => item.free);
  if (free) return free.id;
  return models[0]?.id || "";
}

/* ---------- Conversation storage ---------- */

function conversationPath(id) {
  return join(CHAT_DIR, `${id}.json`);
}

function indexEntry(conv) {
  const last = [...conv.messages].reverse().find((message) => message && (message.text || message.attachments?.length));
  return {
    id: conv.id,
    title: conv.title || "Chat baru",
    backend: conv.backend,
    provider: conv.provider || "",
    model: conv.model || "",
    created: conv.created,
    updated: conv.updated,
    messageCount: conv.messages.length,
    preview: cleanText(last?.text || last?.attachments?.map((item) => item.name).join(", ") || "", 150),
  };
}

function normalizeMessage(message) {
  if (!message || typeof message !== "object") return null;
  const role = message.role === "assistant" ? "assistant" : "user";
  const text = typeof message.text === "string" ? message.text : "";
  const tools = Array.isArray(message.tools)
    ? message.tools
        .filter((tool) => tool && typeof tool === "object")
        .slice(0, 24)
        .map((tool) => ({
          id: String(tool.id || randomId("tool")),
          name: cleanText(tool.name, 80) || "tool",
          status: cleanText(tool.status, 40) || "completed",
          input: clip(tool.input, 6000),
          output: clip(tool.output, TOOL_OUTPUT_LIMIT),
          title: cleanText(tool.title, 160),
        }))
    : [];
  const attachments = Array.isArray(message.attachments)
    ? message.attachments.slice(0, ATTACHMENT_LIMIT).map(normalizeAttachmentMeta).filter(Boolean)
    : [];
  return {
    id: String(message.id || randomId("msg")),
    role,
    text: clip(text, 120000),
    context: role === "user" ? clip(message.context || "", CONTEXT_LIMIT) : "",
    attachments,
    created: String(message.created || nowIso()),
    model: cleanText(message.model, 160),
    tools,
    error: cleanText(message.error, 2000),
    stopped: message.stopped === true,
    usage: message.usage && typeof message.usage === "object" ? message.usage : null,
  };
}

function normalizeConversation(raw) {
  if (!raw || typeof raw !== "object" || !CONVERSATION_ID.test(String(raw.id || ""))) return null;
  const messages = Array.isArray(raw.messages)
    ? raw.messages.map(normalizeMessage).filter(Boolean).slice(-200)
    : [];
  return {
    id: String(raw.id),
    title: cleanText(raw.title, 80) || "Chat baru",
    backend: raw.backend === "direct" ? "direct" : "opencode",
    provider: Object.hasOwn(DIRECT_PROVIDERS, String(raw.provider || "")) ? String(raw.provider) : "",
    model: cleanText(raw.model, 160),
    agent: cleanText(raw.agent, 64) || "build",
    sessionID: SESSION_ID.test(String(raw.sessionID || "")) ? String(raw.sessionID) : "",
    created: String(raw.created || nowIso()),
    updated: String(raw.updated || raw.created || nowIso()),
    messages,
  };
}

async function rebuildIndex() {
  const entries = [];
  try {
    const files = await readdir(CHAT_DIR);
    for (const file of files) {
      if (!/^cv_[a-f0-9]{16}\.json$/i.test(file)) continue;
      const conv = normalizeConversation(await readJson(join(CHAT_DIR, file), null));
      if (conv) entries.push(indexEntry(conv));
    }
  } catch {
    // Empty chat directory.
  }
  entries.sort((a, b) => b.updated.localeCompare(a.updated));
  indexCache = entries;
  await writeJson(INDEX_FILE, { version: 1, items: entries });
  return entries;
}

async function getIndex() {
  if (indexCache) return indexCache;
  const raw = await readJson(INDEX_FILE, null);
  if (raw && Array.isArray(raw.items)) {
    indexCache = raw.items
      .filter((item) => item && CONVERSATION_ID.test(String(item.id || "")))
      .map((item) => ({
        id: String(item.id),
        title: cleanText(item.title, 80) || "Chat baru",
        backend: item.backend === "direct" ? "direct" : "opencode",
        provider: Object.hasOwn(DIRECT_PROVIDERS, String(item.provider || "")) ? String(item.provider) : "",
        model: cleanText(item.model, 160),
        created: String(item.created || nowIso()),
        updated: String(item.updated || item.created || nowIso()),
        messageCount: Number(item.messageCount) || 0,
        preview: cleanText(item.preview, 150),
      }))
      .sort((a, b) => b.updated.localeCompare(a.updated));
    return indexCache;
  }
  return rebuildIndex();
}

export async function listConversations() {
  return await getIndex();
}

export async function getConversation(id) {
  if (!CONVERSATION_ID.test(String(id || ""))) return null;
  return normalizeConversation(await readJson(conversationPath(id), null));
}

async function saveConversation(conv) {
  conv.updated = nowIso();
  conv.messageCount = conv.messages.length;
  await writeJson(conversationPath(conv.id), conv);
  await queueWrite(async () => {
    const index = await getIndex();
    const entry = indexEntry(conv);
    const position = index.findIndex((item) => item.id === conv.id);
    if (position >= 0) index[position] = entry;
    else index.unshift(entry);
    index.sort((a, b) => b.updated.localeCompare(a.updated));
    await writeJson(INDEX_FILE, { version: 1, items: index });
  });
  return conv;
}

export async function createConversation(input = {}) {
  await mkdir(CHAT_DIR, { recursive: true });
  const config = await getChatConfig();
  const backend = input.backend === "direct" ? "direct" : input.backend === "opencode" ? "opencode" : config.backend;
  const provider =
    backend === "direct"
      ? normalizeDirectProvider(input.provider || config.direct.provider)
      : "";
  const providerConfig = backend === "direct" ? config.direct.providers[provider] || {} : {};
  let model = cleanText(input.model, 160);
  if (!model) {
    if (backend === "direct") model = providerConfig.model || "";
    else {
      try {
        model = config.model || preferredModel(await listModels());
      } catch {
        model = config.model;
      }
    }
  }
  const conv = {
    id: `cv_${randomBytes(8).toString("hex")}`,
    title: cleanText(input.title, 80) || "Chat baru",
    backend,
    provider,
    model,
    agent: cleanText(input.agent, 64) || config.agent || "build",
    sessionID: `ses_forma${randomBytes(10).toString("hex")}`,
    created: nowIso(),
    updated: nowIso(),
    messages: [],
  };
  await saveConversation(conv);
  const index = await getIndex();
  if (index.length > CONVERSATION_LIMIT) {
    const dropped = index.splice(CONVERSATION_LIMIT);
    for (const item of dropped) await rm(conversationPath(item.id), { force: true });
    await writeJson(INDEX_FILE, { version: 1, items: index });
  }
  return conv;
}

export async function updateConversation(id, patch = {}) {
  const conv = await getConversation(id);
  if (!conv) return null;
  if (typeof patch.title === "string") conv.title = cleanText(patch.title, 80) || conv.title;
  if (typeof patch.model === "string" && patch.model.trim()) conv.model = cleanText(patch.model, 160);
  if (typeof patch.agent === "string" && patch.agent.trim()) conv.agent = cleanText(patch.agent, 64);
  if (typeof patch.provider === "string" && Object.hasOwn(DIRECT_PROVIDERS, patch.provider)) {
    conv.provider = patch.provider;
  }
  if ((patch.backend === "opencode" || patch.backend === "direct") && conv.messages.length === 0) {
    conv.backend = patch.backend;
    if (patch.backend === "opencode") conv.provider = "";
  }
  await saveConversation(conv);
  return conv;
}

async function deleteOpenCodeSession(sessionID) {
  if (!SESSION_ID.test(String(sessionID || ""))) return;
  const cli = await resolveOpenCode();
  if (!cli) return;
  await runCli(cli, ["session", "delete", sessionID], 8000).catch(() => {});
}

export async function deleteConversation(id) {
  const conv = await getConversation(id);
  if (!conv) return false;
  const run = activeRuns.get(id);
  if (run) {
    run.deleted = true;
    run.stopped = true;
    stopRun(run);
  }
  await rm(conversationPath(id), { force: true });
  await queueWrite(async () => {
    const index = await getIndex();
    indexCache = index.filter((item) => item.id !== id);
    await writeJson(INDEX_FILE, { version: 1, items: indexCache });
  });
  await deleteOpenCodeSession(conv.sessionID);
  return true;
}

/* ---------- Chat streaming ---------- */

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(body),
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
  });
  res.end(body);
}

function startStream(res) {
  res.writeHead(200, {
    "content-type": "application/x-ndjson; charset=utf-8",
    "cache-control": "no-store",
    "connection": "keep-alive",
    "x-accel-buffering": "no",
    "x-content-type-options": "nosniff",
  });
  res.flushHeaders?.();
  res.socket?.setNoDelay?.(true);
}

function writeEvent(res, event) {
  if (!res || res.writableEnded || res.destroyed) return;
  try {
    res.write(`${JSON.stringify(event)}\n`);
  } catch {
    // The client went away.
  }
}

function stopRun(run) {
  if (!run) return;
  run.stopped = true;
  run.controller?.abort();
  const child = run.child;
  if (!child || child.killed) return;
  try {
    child.kill();
  } catch {
    // Ignore.
  }
  if (isWindows && child.pid) {
    try {
      const killer = spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
        windowsHide: true,
        stdio: "ignore",
      });
      killer.on("error", () => {});
    } catch {
      // Ignore.
    }
  }
}

export function stopChat(id) {
  const run = activeRuns.get(id);
  if (!run) return false;
  stopRun(run);
  return true;
}

function toolValue(value) {
  if (value == null) return "";
  if (typeof value === "string") return clip(value, TOOL_OUTPUT_LIMIT);
  try {
    return clip(JSON.stringify(value, null, 2), TOOL_OUTPUT_LIMIT);
  } catch {
    return clip(String(value), TOOL_OUTPUT_LIMIT);
  }
}

async function openCodePrompt(message, context, permission) {
  const parts = [await studioPreamble()];
  if (permission === "code") {
    parts.push(
      "Tool use is disabled for this run. Do not call any tool. Reply with the complete Forma script in one fenced block tagged forma.",
    );
  } else if (permission === "confirm") {
    parts.push(
      "Tool use is disabled for this run. Do not call any tool. Reply with the complete Forma script in one fenced block tagged forma; the user will confirm before it is applied.",
    );
  } else {
    parts.push(
      "Reply with the complete Forma script in one fenced block tagged forma. You may use read-only tools to inspect or verify the model, but do not write files and do not end the turn without the forma block.",
    );
  }
  if (context) parts.push(`Current studio script:\n\`\`\`forma\n${context}\n\`\`\``);
  parts.push(message);
  parts.push("Reminder: your reply must include the complete final model in one ```forma fenced block, using only valid Forma-Pipe syntax.");
  return parts.join("\n\n");
}

function usageFromStep(part) {
  const tokens = part?.tokens;
  if (!tokens) return null;
  return {
    input: Number(tokens.input) || 0,
    output: Number(tokens.output) || 0,
    reasoning: Number(tokens.reasoning) || 0,
    cacheRead: Number(tokens.cache?.read) || 0,
    cacheWrite: Number(tokens.cache?.write) || 0,
    cost: Number(part.cost) || 0,
  };
}

function addUsage(total, next) {
  if (!next) return total;
  const current = total || { input: 0, output: 0, reasoning: 0, cacheRead: 0, cacheWrite: 0, cost: 0 };
  current.input += next.input;
  current.output += next.output;
  current.reasoning += next.reasoning;
  current.cacheRead += next.cacheRead;
  current.cacheWrite += next.cacheWrite;
  current.cost += next.cost;
  return current;
}

async function runOpenCode({ res, conv, assistant, run, model, agent, permission, message, context, isFirst, files = [] }) {
  const cli = await resolveOpenCode();
  if (!cli) throw new Error("OpenCode CLI tidak ditemukan. Pasang OpenCode lalu coba lagi.");

  // Restricted modes use dedicated agents whose permissions deny every tool, so
  // the run cannot block on an interactive approval request. --auto is safe for
  // those agents because explicit deny rules always win.
  const effectiveAgent = permission === "auto" ? agent : permission === "code" ? "forma-code" : "forma-confirm";
  const prompt = await openCodePrompt(message, context, permission);
  const args = [
    "run",
    "--format",
    "json",
    "--session",
    conv.sessionID,
    "--model",
    model,
    "--agent",
    effectiveAgent,
    "--auto",
  ];
  if (isFirst) args.push("--title", conv.title);
  for (const file of files) args.push("--file", file);

  const child = spawn(cli, args, {
    cwd: ROOT,
    windowsHide: true,
    stdio: ["pipe", "pipe", "pipe"],
  });
  run.child = child;
  run.effectiveAgent = effectiveAgent;

  let buffer = "";
  let stderr = "";
  let error = "";
  const texts = new Map();
  const tools = new Map();

  const stdinError = (err) => {
    if (!error) error = cleanText(err?.message || "OpenCode prompt stream failed.", 2000);
  };
  child.stdin?.on("error", stdinError);
  try {
    child.stdin?.end(`${prompt}\n`);
  } catch (err) {
    stdinError(err);
  }
  if (run.stopped) stopRun(run);

  const handleLine = (line) => {
    if (!line.trim()) return;
    let event;
    try {
      event = JSON.parse(line);
    } catch {
      return;
    }
    if (event.type === "error") {
      error = cleanText(event.error?.message || event.error?.type || "OpenCode error.", 2000);
      assistant.error = error;
      writeEvent(res, { type: "error", error });
      return;
    }
    if (event.type === "step_finish") {
      const usage = addUsage(assistant.usage, usageFromStep(event.part));
      if (usage) {
        assistant.usage = usage;
        writeEvent(res, { type: "usage", usage });
      }
      return;
    }
    const part = event.part;
    if (!part || typeof part !== "object") return;

    if (part.type === "text" && typeof part.text === "string") {
      const key = String(part.id || part.partID || texts.size);
      texts.set(key, part.text);
      assistant.text = Array.from(texts.values()).join("");
      writeEvent(res, { type: "text", text: assistant.text });
      return;
    }
    if (part.type === "tool") {
      const id = String(part.id || part.partID || randomId("tool"));
      const tool = {
        id,
        name: cleanText(part.tool || part.name || "tool", 80),
        status: cleanText(part.state?.status || "completed", 40),
        input: toolValue(part.state?.input),
        output: toolValue(part.state?.output),
        title: cleanText(part.state?.title || "", 160),
      };
      tools.set(id, tool);
      assistant.tools = Array.from(tools.values());
      writeEvent(res, { type: "tool", tool });
    }
  };

  child.stdout?.setEncoding("utf8");
  child.stderr?.setEncoding("utf8");
  child.stdout?.on("data", (chunk) => {
    buffer += chunk;
    let index;
    while ((index = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, index).trim();
      buffer = buffer.slice(index + 1);
      handleLine(line);
    }
  });
  child.stderr?.on("data", (chunk) => {
    if (stderr.length < 64 * 1024) stderr += chunk;
  });

  const closed = new Promise((resolvePromise) => {
    child.on("error", (err) => {
      error = error || err.message;
      resolvePromise(-1);
    });
    child.on("close", (code) => resolvePromise(code ?? -1));
  });

  const code = await closed;
  run.child = null;
  if (buffer.trim()) handleLine(buffer.trim());
  if (run.stopped) assistant.stopped = true;
  if (code !== 0 && !error && !run.stopped) {
    const tail = cleanText(stderr.split(/\r?\n/).filter(Boolean).slice(-3).join(" "), 800);
    error = tail || `OpenCode berhenti dengan kode ${code}.`;
  }
  if (error) assistant.error = error;
}

function buildDirectEndpoint(base, protocol) {
  const suffix = protocol === "anthropic" ? "/messages" : "/chat/completions";
  try {
    return new URL(base.endsWith(suffix) ? base : `${base}${suffix}`);
  } catch {
    return null;
  }
}

async function runDirect({ res, conv, assistant, run, config, providerId, model, attachments = [] }) {
  if (attachments.length) {
    throw new Error("Lampiran file hanya didukung oleh backend OpenCode.");
  }
  const meta = DIRECT_PROVIDERS[providerId] || DIRECT_PROVIDERS.custom;
  const provider = config.direct.providers[providerId] || {};
  const base = String(provider.baseUrl || meta.baseUrl || "").replace(/\/+$/, "");
  if (!base) throw new Error(`Base URL ${meta.label} belum diatur di Pengaturan.`);
  if (!model) throw new Error(`Model ${meta.label} belum diatur di Pengaturan.`);
  if (!provider.apiKey) {
    throw new Error(`API key ${meta.label} belum diatur di Pengaturan → Chat.`);
  }

  const target = buildDirectEndpoint(base, meta.protocol);
  if (!target) throw new Error(`Base URL ${meta.label} tidak valid.`);
  if (!["http:", "https:"].includes(target.protocol)) {
    throw new Error(`Base URL ${meta.label} harus http atau https.`);
  }

  const controller = new AbortController();
  run.controller = controller;
  const history = [];
  let budget = 90000;
  for (const message of [...conv.messages].reverse()) {
    if (message.role !== "user" && message.role !== "assistant") continue;
    if (!message.text) continue;
    let content = message.text;
    if (message.role === "user" && message.context) {
      content += `\n\nCurrent studio script:\n\`\`\`forma\n${message.context}\n\`\`\``;
    }
    if (content.length > budget) break;
    budget -= content.length;
    history.unshift({ role: message.role, content });
  }

  const system = [await studioPreamble(), config.direct.system].filter(Boolean).join("\n\n");
  if (meta.protocol === "anthropic") {
    await runAnthropic({
      res,
      assistant,
      run,
      provider,
      meta,
      model,
      system,
      history,
      target,
      controller,
    });
    return;
  }

  const headers = {
    "content-type": "application/json",
    accept: "text/event-stream",
    authorization: `Bearer ${provider.apiKey}`,
  };

  const body = {
    model,
    messages: [{ role: "system", content: system }, ...history],
    stream: true,
  };
  // Gemini's OpenAI-compatible endpoint rejects unknown stream options.
  if (providerId !== "gemini") body.stream_options = { include_usage: true };

  const response = await fetch(target, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    signal: controller.signal,
  });

  if (!response.ok) {
    const raw = await response.text().catch(() => "");
    let detail = raw;
    try {
      const parsed = JSON.parse(raw);
      detail = parsed.error?.message || parsed.message || raw;
    } catch {
      // Keep raw text.
    }
    throw new Error(`API ${meta.label} menolak permintaan (HTTP ${response.status}): ${clip(detail, 600)}`);
  }

  const type = response.headers.get("content-type") || "";
  if (!type.includes("text/event-stream")) {
    const data = await response.json().catch(() => null);
    const text = data?.choices?.[0]?.message?.content || data?.choices?.[0]?.text || "";
    if (typeof text === "string" && text) {
      assistant.text = text;
      writeEvent(res, { type: "text", text });
    }
    if (data?.usage) {
      assistant.usage = {
        input: Number(data.usage.prompt_tokens) || 0,
        output: Number(data.usage.completion_tokens) || 0,
        reasoning: 0,
        cacheRead: 0,
        cacheWrite: 0,
        cost: 0,
      };
      writeEvent(res, { type: "usage", usage: assistant.usage });
    }
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let full = "";
  let usage = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let index;
    while ((index = buffer.indexOf("\n")) >= 0) {
      let line = buffer.slice(0, index).trim();
      buffer = buffer.slice(index + 1);
      if (!line.startsWith("data:")) continue;
      line = line.slice(5).trim();
      if (!line || line === "[DONE]") continue;
      let event;
      try {
        event = JSON.parse(line);
      } catch {
        continue;
      }
      const delta = event.choices?.[0]?.delta?.content || event.choices?.[0]?.text || "";
      if (typeof delta === "string" && delta) {
        full += delta;
        assistant.text = full;
        writeEvent(res, { type: "delta", text: delta });
      }
      if (event.usage) {
        usage = {
          input: Number(event.usage.prompt_tokens) || 0,
          output: Number(event.usage.completion_tokens) || 0,
          reasoning: Number(event.usage.completion_tokens_details?.reasoning_tokens) || 0,
          cacheRead: Number(event.usage.prompt_tokens_details?.cached_tokens) || 0,
          cacheWrite: 0,
          cost: 0,
        };
      }
    }
    if (run.stopped) break;
  }

  assistant.text = full;
  if (usage) {
    assistant.usage = usage;
    writeEvent(res, { type: "usage", usage });
  }
}

async function runAnthropic({ res, assistant, run, provider, meta, model, system, history, target, controller }) {
  const headers = {
    "content-type": "application/json",
    accept: "text/event-stream",
    "x-api-key": provider.apiKey,
    "anthropic-version": "2023-06-01",
  };
  const response = await fetch(target, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model,
      max_tokens: 8192,
      system,
      messages: history,
      stream: true,
    }),
    signal: controller.signal,
  });

  if (!response.ok) {
    const raw = await response.text().catch(() => "");
    let detail = raw;
    try {
      const parsed = JSON.parse(raw);
      detail = parsed.error?.message || parsed.message || raw;
    } catch {
      // Keep raw text.
    }
    throw new Error(`API ${meta.label} menolak permintaan (HTTP ${response.status}): ${clip(detail, 600)}`);
  }

  const type = response.headers.get("content-type") || "";
  if (!type.includes("text/event-stream")) {
    const data = await response.json().catch(() => null);
    const text = Array.isArray(data?.content)
      ? data.content
          .filter((block) => block && block.type === "text" && typeof block.text === "string")
          .map((block) => block.text)
          .join("")
      : "";
    if (text) {
      assistant.text = text;
      writeEvent(res, { type: "text", text });
    }
    if (data?.usage) {
      assistant.usage = {
        input: Number(data.usage.input_tokens) || 0,
        output: Number(data.usage.output_tokens) || 0,
        reasoning: 0,
        cacheRead: Number(data.usage.cache_read_input_tokens) || 0,
        cacheWrite: Number(data.usage.cache_creation_input_tokens) || 0,
        cost: 0,
      };
      writeEvent(res, { type: "usage", usage: assistant.usage });
    }
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let full = "";
  let usage = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let index;
    while ((index = buffer.indexOf("\n")) >= 0) {
      let line = buffer.slice(0, index).trim();
      buffer = buffer.slice(index + 1);
      if (!line.startsWith("data:")) continue;
      line = line.slice(5).trim();
      if (!line || line === "[DONE]") continue;
      let event;
      try {
        event = JSON.parse(line);
      } catch {
        continue;
      }
      if (event.type === "content_block_delta") {
        const delta = event.delta?.text || "";
        if (typeof delta === "string" && delta) {
          full += delta;
          assistant.text = full;
          writeEvent(res, { type: "delta", text: delta });
        }
      } else if (event.type === "message_start") {
        usage = {
          ...(usage || { reasoning: 0, cacheRead: 0, cacheWrite: 0, cost: 0 }),
          input: Number(event.message?.usage?.input_tokens) || 0,
          output: Number(event.message?.usage?.output_tokens) || 0,
          cacheRead: Number(event.message?.usage?.cache_read_input_tokens) || 0,
          cacheWrite: Number(event.message?.usage?.cache_creation_input_tokens) || 0,
        };
      } else if (event.type === "message_delta") {
        usage = {
          ...(usage || { input: 0, reasoning: 0, cacheRead: 0, cacheWrite: 0, cost: 0 }),
          output: Number(event.usage?.output_tokens) || usage?.output || 0,
        };
      } else if (event.type === "error") {
        throw new Error(cleanText(event.error?.message || "Anthropic stream error.", 800));
      }
    }
    if (run.stopped) break;
  }

  assistant.text = full;
  if (usage) {
    assistant.usage = usage;
    writeEvent(res, { type: "usage", usage });
  }
}

export async function testChatProvider(providerId = "") {
  const config = await getChatConfig();
  const id = normalizeDirectProvider(providerId || config.direct.provider);
  const meta = DIRECT_PROVIDERS[id];
  const provider = config.direct.providers[id] || {};
  const base = String(provider.baseUrl || meta.baseUrl || "").replace(/\/+$/, "");
  if (!base) throw new Error(`Base URL ${meta.label} belum diatur.`);
  if (!provider.apiKey) throw new Error(`API key ${meta.label} belum disimpan.`);
  const model = provider.model || meta.model;
  if (!model) throw new Error(`Model ${meta.label} belum diatur.`);
  const target = buildDirectEndpoint(base, meta.protocol);
  if (!target) throw new Error(`Base URL ${meta.label} tidak valid.`);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    let headers;
    let body;
    if (meta.protocol === "anthropic") {
      headers = {
        "content-type": "application/json",
        "x-api-key": provider.apiKey,
        "anthropic-version": "2023-06-01",
      };
      body = {
        model,
        max_tokens: 1,
        messages: [{ role: "user", content: "Reply with OK." }],
      };
    } else {
      headers = {
        "content-type": "application/json",
        authorization: `Bearer ${provider.apiKey}`,
      };
      body = {
        model,
        max_tokens: 1,
        messages: [{ role: "user", content: "Reply with OK." }],
      };
    }
    const response = await fetch(target, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const raw = await response.text().catch(() => "");
    let data = null;
    try {
      data = JSON.parse(raw);
    } catch {
      // Keep raw.
    }
    if (!response.ok) {
      const detail = data?.error?.message || data?.message || raw;
      throw new Error(`HTTP ${response.status}: ${clip(detail, 400)}`);
    }
    const reply =
      data?.choices?.[0]?.message?.content ||
      data?.content?.filter?.((block) => block?.type === "text").map((block) => block.text).join("") ||
      "";
    return {
      provider: id,
      label: meta.label,
      model,
      reply: clip(typeof reply === "string" ? reply : "", 200),
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function getOpenCodeAuthStatus() {
  const cli = await resolveOpenCode();
  if (!cli) {
    return {
      available: false,
      accounts: [],
      error: "OpenCode CLI tidak ditemukan di PATH.",
    };
  }
  const result = await runCli(cli, ["auth", "list"], 15000);
  const text = `${result.stdout || ""}\n${result.stderr || ""}`.replace(/\x1b\[[0-9;]*m/g, "");
  const accounts = [];
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || /^provider\b/i.test(trimmed)) continue;
    const parts = trimmed.split(/\s{2,}/).filter(Boolean);
    if (parts.length < 3) continue;
    accounts.push({
      provider: cleanText(parts[0], 60),
      account: cleanText(parts[1], 120),
      source: cleanText(parts.slice(2).join(" "), 60),
    });
  }
  return {
    available: true,
    accounts: accounts.slice(0, 40),
    error: result.code === 0 ? "" : cleanText(result.stderr || "Gagal membaca akun OpenCode.", 300),
  };
}

const ACCOUNT_LOGIN = {
  opencode: {
    label: "OpenCode",
    command: "opencode auth login",
    probe: "opencode",
  },
  claude: {
    label: "Claude Code",
    command: "claude auth login",
    probe: "claude",
  },
  codex: {
    label: "Codex",
    command: "codex login",
    probe: "codex",
  },
};

function parseClaudeAuth(text) {
  try {
    const data = JSON.parse(String(text || "").trim());
    if (typeof data?.loggedIn !== "boolean") return null;
    const method = cleanText(data?.authMethod, 40);
    return {
      loggedIn: data.loggedIn,
      method: method && !/^(none|unknown)$/i.test(method) ? method : "",
    };
  } catch {
    return null;
  }
}

async function getClaudeAccountStatus() {
  const cli = findOnPath("claude");
  if (!cli) {
    return {
      id: "claude",
      label: "Claude Code",
      available: false,
      loggedIn: false,
      method: "",
      command: ACCOUNT_LOGIN.claude.command,
      error: "Claude Code CLI tidak ditemukan.",
    };
  }
  const result = await runCli(cli, ["auth", "status", "--json"], 10000);
  const parsed = parseClaudeAuth(result.stdout);
  return {
    id: "claude",
    label: "Claude Code",
    available: true,
    loggedIn: parsed?.loggedIn === true,
    method: parsed?.method || "",
    command: ACCOUNT_LOGIN.claude.command,
    error: parsed ? "" : cleanText(result.stderr || "Gagal membaca status Claude Code.", 300),
  };
}

async function getCodexAccountStatus() {
  const cli = findOnPath("codex");
  const authFile = join(homedir(), ".codex", "auth.json");
  const hasAuth = await exists(authFile);
  if (!cli) {
    return {
      id: "codex",
      label: "Codex",
      available: false,
      loggedIn: hasAuth,
      method: hasAuth ? "stored" : "",
      command: ACCOUNT_LOGIN.codex.command,
      error: hasAuth
        ? "CLI codex tidak ditemukan; auth tersimpan di ~/.codex/auth.json."
        : "Codex CLI tidak ditemukan.",
    };
  }
  const result = await runCli(cli, ["login", "status"], 10000);
  const text = `${result.stdout || ""}\n${result.stderr || ""}`.toLowerCase();
  return {
    id: "codex",
    label: "Codex",
    available: true,
    loggedIn: result.code === 0 && !/not logged|signed out|belum/.test(text),
    method: hasAuth ? "stored" : "",
    command: ACCOUNT_LOGIN.codex.command,
    error: result.code === 0 ? "" : cleanText(result.stderr || "Gagal membaca status Codex.", 300),
  };
}

async function getAntigravityAccountStatus() {
  const appData = process.env.LOCALAPPDATA || join(homedir(), "AppData", "Local");
  const candidates = [
    join(appData, "Programs", "Antigravity IDE", "Antigravity IDE.exe"),
    join(appData, "Programs", "Antigravity", "Antigravity.exe"),
    join(homedir(), ".gemini", "antigravity"),
  ];
  let available = false;
  for (const candidate of candidates) {
    if (await exists(candidate)) {
      available = true;
      break;
    }
  }
  return {
    id: "antigravity",
    label: "Antigravity",
    available,
    loggedIn: null,
    method: "",
    command: "",
    error: "",
    note: "Antigravity tidak menyediakan OAuth/API chat publik. Gunakan integrasi MCP Forma.",
  };
}

export async function getChatAccountStatuses() {
  const [opencode, claude, codex, antigravity] = await Promise.all([
    getOpenCodeAuthStatus(),
    getClaudeAccountStatus(),
    getCodexAccountStatus(),
    getAntigravityAccountStatus(),
  ]);
  return [
    {
      id: "opencode",
      label: "OpenCode",
      available: opencode.available,
      loggedIn: opencode.available && opencode.accounts.length > 0,
      method: opencode.accounts.length ? `${opencode.accounts.length} akun` : "",
      command: ACCOUNT_LOGIN.opencode.command,
      error: opencode.error || "",
      detail: opencode.accounts.map((item) => `${item.provider}: ${item.account}`).join("\n").slice(0, 400),
    },
    claude,
    codex,
    antigravity,
  ];
}

export async function openAccountLogin(id) {
  const key = String(id || "");
  const entry = ACCOUNT_LOGIN[key];
  if (!entry) {
    throw Object.assign(new Error("Provider login tidak dikenal."), { statusCode: 400 });
  }
  if (key === "opencode") {
    if (!(await resolveOpenCode())) {
      throw Object.assign(new Error("OpenCode CLI tidak ditemukan di PATH."), { statusCode: 400 });
    }
  } else if (!findOnPath(entry.probe)) {
    throw Object.assign(new Error(`${entry.label} CLI tidak ditemukan di PATH.`), { statusCode: 400 });
  }

  if (isWindows) {
    const child = spawn(process.env.ComSpec || "cmd.exe", ["/d", "/s", "/c", `start "" cmd.exe /k ${entry.command}`], {
      cwd: ROOT,
      detached: true,
      stdio: "ignore",
      windowsHide: false,
    });
    child.unref();
    return { id: key, command: entry.command, launched: true };
  }
  return { id: key, command: entry.command, launched: false };
}

export async function streamChat({ req, res, payload }) {
  const message = typeof payload?.message === "string" ? payload.message.trim() : "";
  if (message.length > MESSAGE_LIMIT) {
    sendJson(res, 413, {
      ok: false,
      code: "chat_too_long",
      error: `Pesan terlalu panjang (maks. ${MESSAGE_LIMIT} karakter).`,
    });
    return;
  }
  const context = typeof payload?.context === "string" ? payload.context.trim() : "";
  if (context.length > CONTEXT_LIMIT) {
    sendJson(res, 413, {
      ok: false,
      code: "context_too_long",
      error: `Konteks studio terlalu besar (maks. ${CONTEXT_LIMIT} karakter).`,
    });
    return;
  }

  const conversationId = String(payload?.conversationId || "");
  const conv = await getConversation(conversationId);
  if (!conv) {
    sendJson(res, 404, { ok: false, code: "chat_not_found", error: "Chat tidak ditemukan." });
    return;
  }
  if (activeRuns.has(conv.id)) {
    sendJson(res, 409, { ok: false, code: "chat_busy", error: "Chat ini masih berjalan." });
    return;
  }
  if (activeRuns.size >= 4) {
    sendJson(res, 429, {
      ok: false,
      code: "chat_limit",
      error: "Terlalu banyak chat berjalan. Tunggu salah satunya selesai.",
    });
    return;
  }

  const config = await getChatConfig();
  let backend = payload?.backend === "direct" || payload?.backend === "opencode" ? payload.backend : conv.backend;
  if (conv.messages.length === 0 && backend !== conv.backend) conv.backend = backend;
  if (conv.messages.length > 0) backend = conv.backend;
  const providerId =
    backend === "direct"
      ? normalizeDirectProvider(payload?.provider || conv.provider || config.direct.provider)
      : "";
  const providerMeta = backend === "direct" ? DIRECT_PROVIDERS[providerId] : null;
  const providerConfig = backend === "direct" ? config.direct.providers[providerId] || {} : {};

  let model = cleanText(payload?.model, 160) || conv.model;
  if (backend === "opencode") {
    if (!model) {
      try {
        model = config.model || preferredModel(await listModels());
      } catch {
        model = "";
      }
    }
    if (!MODEL_REF.test(model)) {
      sendJson(res, 400, { ok: false, code: "model_invalid", error: "Model OpenCode belum dipilih atau tidak valid." });
      return;
    }
  } else {
    model = model || providerConfig.model || providerMeta.model;
    if (!model) {
      sendJson(res, 400, {
        ok: false,
        code: "model_missing",
        error: `Model ${providerMeta.label} belum diatur di Pengaturan.`,
      });
      return;
    }
    if (!providerConfig.apiKey) {
      sendJson(res, 400, {
        ok: false,
        code: "key_missing",
        error: `API key ${providerMeta.label} belum diatur di Pengaturan → Chat.`,
      });
      return;
    }
  }

  const agent = cleanText(payload?.agent, 64) || conv.agent || config.agent;
  if (!AGENT_ID.test(agent)) {
    sendJson(res, 400, { ok: false, code: "agent_invalid", error: "Agent tidak valid." });
    return;
  }

  let attachments = [];
  try {
    attachments = resolveChatAttachments(payload?.attachments);
  } catch (error) {
    sendJson(res, error.statusCode || 400, {
      ok: false,
      code: error.code || "attachment_invalid",
      error: error.message,
    });
    return;
  }
  if (!message && !attachments.length) {
    sendJson(res, 400, { ok: false, code: "chat_empty", error: "Pesan tidak boleh kosong." });
    return;
  }
  if (attachments.length && backend !== "opencode") {
    sendJson(res, 400, {
      ok: false,
      code: "attachment_backend",
      error: "Lampiran file hanya didukung oleh backend OpenCode.",
    });
    return;
  }

  const isFirst = conv.messages.length === 0;
  const userMessage = normalizeMessage({
    id: randomId("msg"),
    role: "user",
    text: message,
    context,
    attachments: attachments.map(publicAttachment),
    created: nowIso(),
  });
  conv.messages.push(userMessage);
  if (isFirst || /^(chat baru|new chat|untitled)$/i.test(conv.title)) {
    const titleSource =
      message.replace(/```[\s\S]*?```/g, " ").trim() ||
      attachments.map((item) => item.name).join(", ") ||
      message;
    conv.title = cleanText(titleSource, 60) || "Chat baru";
  }
  conv.backend = backend;
  conv.provider = backend === "direct" ? providerId : "";
  conv.model = model;
  conv.agent = agent;
  if (!conv.sessionID) conv.sessionID = `ses_forma${randomBytes(10).toString("hex")}`;
  await saveConversation(conv);

  const assistant = normalizeMessage({
    id: randomId("msg"),
    role: "assistant",
    text: "",
    created: nowIso(),
    model,
    tools: [],
  });

  const run = {
    id: conv.id,
    child: null,
    controller: null,
    stopped: false,
    deleted: false,
    timedOut: false,
    timer: null,
    error: "",
  };
  activeRuns.set(conv.id, run);

  startStream(res);
  writeEvent(res, {
    type: "start",
    conversation: indexEntry(conv),
    userMessage,
    message: assistant,
    backend,
    provider: providerId,
    model,
    agent,
    permission: config.permission,
  });

  let finished = false;
  const cleanup = () => {
    if (finished) return;
    finished = true;
    clearTimeout(run.timer);
    activeRuns.delete(conv.id);
  };

  run.timer = setTimeout(() => {
    run.timedOut = true;
    assistant.error = "Chat melebihi batas 10 menit dan dihentikan.";
    stopRun(run);
  }, RUN_TIMEOUT);

  res.on("close", () => {
    if (!finished) {
      run.stopped = true;
      stopRun(run);
    }
  });

  try {
    if (backend === "opencode") {
      await runOpenCode({
        res,
        conv,
        assistant,
        run,
        model,
        agent,
        permission: config.permission,
        message: message || "Review the attached files and use them to answer or build the model.",
        context,
        isFirst,
        files: attachments.map((item) => item.path),
      });
    } else {
      await runDirect({ res, conv, assistant, run, config, providerId, model, attachments });
    }
  } catch (error) {
    if (!run.stopped) {
      assistant.error = error instanceof Error ? error.message : String(error);
      writeEvent(res, { type: "error", error: assistant.error });
    }
  } finally {
    await dropChatAttachments(attachments);
  }

  if (run.stopped) assistant.stopped = true;
  if (!run.deleted && (assistant.text || assistant.tools.length || assistant.error || assistant.stopped)) {
    conv.messages.push(assistant);
    await saveConversation(conv).catch(() => {});
  }

  writeEvent(res, {
    type: "done",
    message: assistant.text || assistant.tools.length || assistant.error || assistant.stopped ? assistant : null,
    conversation: indexEntry(conv),
    usage: assistant.usage,
    stopped: assistant.stopped,
  });
  cleanup();
  if (!res.writableEnded) res.end();
}
