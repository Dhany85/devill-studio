import { createServer } from "node:http";
import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir, readdir, rename, rm, stat } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { detectIntegrations, installClient, removeClient, testMcpServer } from "./integrations.mjs";
import { getFormaEngineStatus, installFormaEngine } from "./forma-updater.mjs";
import {
  createConversation,
  deleteConversation,
  getConversation,
  getChatAccountStatuses,
  getOpenCodeStatus,
  getPublicChatConfig,
  listAgents,
  listConversations,
  listModels,
  openAccountLogin,
  saveChatAttachment,
  streamChat,
  stopChat,
  testChatProvider,
  updateChatConfig,
  updateConversation,
} from "./chat.mjs";

const ROOT = fileURLToPath(new URL(".", import.meta.url));
const PUBLIC_DIR = join(ROOT, "public");
const OUT_DIR = join(PUBLIC_DIR, "output");
const PART_DIR = join(OUT_DIR, "parts");
const IMPORT_DIR = join(OUT_DIR, "imports");
const GALLERY_DIR = join(OUT_DIR, "gallery");
const GALLERY_INDEX = join(GALLERY_DIR, "index.json");
const ASSET_DIR = join(ROOT, "data", "assets");
const GALLERY_LIMIT = 60;
const PART_KEEP = 24;
const ASSET_LIMIT = 24;
const ASSET_MAX_BYTES = 16 * 1024 * 1024;
const ASSET_EXTENSIONS = new Set([".glb", ".obj", ".stl"]);
const UNITS = new Set(["m", "cm", "mm", "um", "in", "ft"]);
const SPEC_TOPICS = new Set(["deform", "curves", "uv", "normals", "remesh", "scene"]);
const HOST = "127.0.0.1";

function parsePort(value) {
  if (value === undefined || value === null || value === "") return 4173;
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error(`Invalid PORT "${value}". Use an integer between 1 and 65535.`);
    process.exit(1);
  }
  return port;
}

const PORT = parsePort(process.env.PORT);
const LOCAL_HOSTS = new Set([`${HOST}:${PORT}`, `localhost:${PORT}`]);
const LOCAL_ORIGINS = new Set([`http://${HOST}:${PORT}`, `http://localhost:${PORT}`]);
const MAX_BODY = 512 * 1024;
const MAX_CODE = 200 * 1024;
const MESH_FORMATS = new Set(["glb", "step", "stp", "stl", "3mf", "obj"]);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".glb": "model/gltf-binary",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".step": "application/step",
  ".stp": "application/step",
  ".stl": "model/stl",
  ".3mf": "model/3mf",
  ".obj": "text/plain; charset=utf-8",
  ".ico": "image/x-icon",
};

const FILE_TYPES = {
  glb: "model/gltf-binary",
  step: "application/step",
  stp: "application/step",
  stl: "model/stl",
  "3mf": "model/3mf",
  obj: "text/plain; charset=utf-8",
};

const SECURITY_HEADERS = {
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "no-referrer",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "cross-origin-opener-policy": "same-origin",
  "cross-origin-resource-policy": "same-origin",
};

const PAGE_CSP = [
  "default-src 'self'",
  "base-uri 'none'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' blob: data:",
  "worker-src 'self' blob:",
  "child-src 'self' blob:",
  "media-src 'self' blob: data:",
  "manifest-src 'self'",
].join("; ");

const EMBED_CSP = PAGE_CSP.replace("frame-ancestors 'none'", "frame-ancestors 'self'");

const API_CSP = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'";

let engineVersion = "unknown";
let studioVersion = "1.0.0";
try {
  const pkg = JSON.parse(await readFile(join(ROOT, "forma", "package.json"), "utf8"));
  engineVersion = pkg.version || "unknown";
} catch {
  // Keep the dashboard usable even if package metadata is unavailable.
}
try {
  const pkg = JSON.parse(await readFile(join(ROOT, "package.json"), "utf8"));
  studioVersion = pkg.version || studioVersion;
} catch {
  // Optional metadata.
}

const specCache = new Map();
let enginePromise = null;
let formaModulePromise = null;

async function loadFormaModule() {
  if (!formaModulePromise) {
    formaModulePromise = import("./forma/lib/index.mjs").catch((cause) => {
      formaModulePromise = null;
      const error = new Error(
        "Forma engine is not installed or could not be loaded. Install or repair it from Settings → Forma.",
      );
      error.statusCode = 503;
      error.code = "forma_unavailable";
      error.cause = cause;
      throw error;
    });
  }
  return formaModulePromise;
}

let galleryItems = [];
let galleryQueue = Promise.resolve();
let renderQueue = Promise.resolve();
const rateBuckets = new Map();

await mkdir(OUT_DIR, { recursive: true });
await mkdir(PART_DIR, { recursive: true });
await mkdir(GALLERY_DIR, { recursive: true });
await mkdir(IMPORT_DIR, { recursive: true });
await mkdir(ASSET_DIR, { recursive: true });
await rm(join(PART_DIR, "selected.glb"), { force: true });

try {
  const index = JSON.parse(await readFile(GALLERY_INDEX, "utf8"));
  if (Array.isArray(index.items)) {
    galleryItems = index.items
      .filter((item) => item && typeof item.id === "string")
      .sort((a, b) => String(b.updated || "").localeCompare(String(a.updated || "")));
  }
} catch {
  // No archive yet.
}

async function hydrateGalleryItems() {
  let changed = false;
  for (const item of galleryItems) {
    if (item.unit && item.modelKey) continue;
    let code = "";
    try {
      code = await readFile(join(GALLERY_DIR, `${item.id}.forma`), "utf8");
    } catch {
      code = "";
    }
    if (!item.unit) {
      item.unit = galleryModelUnit(code);
      changed = true;
    }
    if (!item.modelKey) {
      item.modelKey = code ? galleryModelKey(code) : `id:${item.id}`;
      changed = true;
    }
  }
  if (changed) await writeGalleryIndex();
}

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(body),
    "cache-control": "no-store",
    "content-security-policy": API_CSP,
    ...SECURITY_HEADERS,
    ...extraHeaders,
  });
  res.end(body);
}

function sendError(res, error, fallbackStatus = 422) {
  const status = Number(error?.statusCode) || fallbackStatus;
  sendJson(res, status, {
    ok: false,
    code: error?.code || undefined,
    error: error instanceof Error ? error.message : String(error),
  });
}

function badRequest(res, message, status = 400, code = "") {
  sendJson(res, status, { ok: false, code: code || undefined, error: message });
}

function readBody(req, limit = MAX_BODY) {
  return new Promise((resolve, reject) => {
    const declared = Number(req.headers["content-length"] || 0);
    if (Number.isFinite(declared) && declared > limit) {
      const error = new Error("Request body is too large.");
      error.statusCode = 413;
      error.code = "body_too_large";
      req.resume();
      reject(error);
      return;
    }

    let settled = false;
    let size = 0;
    const chunks = [];
    const fail = (error) => {
      if (settled) return;
      settled = true;
      reject(error);
      req.resume();
    };

    req.on("data", (chunk) => {
      if (settled) return;
      size += chunk.length;
      if (size > limit) {
        const error = new Error("Request body is too large.");
        error.statusCode = 413;
        error.code = "body_too_large";
        fail(error);
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (settled) return;
      settled = true;
      resolve(Buffer.concat(chunks).toString("utf8"));
    });
    req.on("error", fail);
  });
}

function readBinaryBody(req, limit = MAX_BODY) {
  return new Promise((resolve, reject) => {
    const declared = Number(req.headers["content-length"] || 0);
    if (Number.isFinite(declared) && declared > limit) {
      const error = new Error("Request body is too large.");
      error.statusCode = 413;
      error.code = "body_too_large";
      req.resume();
      reject(error);
      return;
    }

    let settled = false;
    let size = 0;
    const chunks = [];
    const fail = (error) => {
      if (settled) return;
      settled = true;
      reject(error);
      req.resume();
    };

    req.on("data", (chunk) => {
      if (settled) return;
      size += chunk.length;
      if (size > limit) {
        const error = new Error("Request body is too large.");
        error.statusCode = 413;
        error.code = "body_too_large";
        fail(error);
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (settled) return;
      settled = true;
      resolve(Buffer.concat(chunks));
    });
    req.on("error", fail);
  });
}

async function readJsonBody(req) {
  const type = String(req.headers["content-type"] || "")
    .split(";")[0]
    .trim()
    .toLowerCase();
  if (type !== "application/json") {
    const error = new Error("Content-Type must be application/json.");
    error.statusCode = 415;
    error.code = "content_type";
    throw error;
  }
  const raw = await readBody(req);
  try {
    return JSON.parse(raw);
  } catch (cause) {
    const error = new Error(`Invalid JSON: ${cause.message}`);
    error.statusCode = 400;
    error.code = "invalid_json";
    throw error;
  }
}

function isLocalHost(value) {
  return typeof value === "string" && LOCAL_HOSTS.has(value.toLowerCase());
}

function isLocalOrigin(value) {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" && LOCAL_ORIGINS.has(url.origin);
  } catch {
    return false;
  }
}

function isCrossSite(req) {
  const site = String(req.headers["sec-fetch-site"] || "").toLowerCase();
  return site === "cross-site" || site === "same-site";
}

function checkApiRequest(req, res, { mutating }) {
  if (!isLocalHost(req.headers.host)) {
    badRequest(res, "Invalid Host header.", 403, "forbidden_host");
    return false;
  }
  if (isCrossSite(req)) {
    badRequest(res, "Cross-site requests are not allowed.", 403, "forbidden_origin");
    return false;
  }
  const origin = req.headers.origin;
  if (origin !== undefined && !isLocalOrigin(origin)) {
    badRequest(res, "Forbidden origin.", 403, "forbidden_origin");
    return false;
  }
  if (mutating && req.headers["x-forma-request"] !== "1") {
    badRequest(res, "Missing local request header.", 403, "missing_request_header");
    return false;
  }
  return true;
}

function allowRate(name, limit, windowMs = 60_000) {
  const now = Date.now();
  const bucket = (rateBuckets.get(name) || []).filter((at) => now - at < windowMs);
  if (bucket.length >= limit) {
    rateBuckets.set(name, bucket);
    return false;
  }
  bucket.push(now);
  rateBuckets.set(name, bucket);
  return true;
}

function rateLimited(res) {
  sendJson(res, 429, { ok: false, code: "rate_limited", error: "Too many requests. Try again shortly." }, {
    "retry-after": "60",
  });
}

function queueGallery(task) {
  const running = galleryQueue.then(task, task);
  galleryQueue = running.catch(() => {});
  return running;
}

function queueRender(task) {
  const running = renderQueue.then(task, task);
  renderQueue = running.catch(() => {});
  return running;
}

async function writeFileAtomic(file, data) {
  const temp = `${file}.tmp-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  await writeFile(temp, data);
  await rename(temp, file);
}

async function getEngine() {
  if (!enginePromise) {
    enginePromise = (async () => {
      const { loadForma } = await loadFormaModule();
      return loadForma();
    })().catch((error) => {
      enginePromise = null;
      throw error;
    });
  }
  return enginePromise;
}

function normalizeUnit(value, fallback = "m") {
  const key = String(value || "").toLowerCase().replace(/[µμ]/g, "u");
  return UNITS.has(key) ? key : fallback;
}

function engineOptions(payload = {}) {
  const unit = UNITS.has(String(payload.unit || "").toLowerCase())
    ? String(payload.unit).toLowerCase()
    : undefined;
  return {
    unit,
    strict: payload.strict !== false,
    dialect: payload.dialect === "compact" ? "compact" : "pipe",
  };
}

function unitFromObservation(observation, fallback = "m") {
  const match = String(observation?.text || "").match(/\bunit=([a-zA-Zµμ]+)/);
  return normalizeUnit(match?.[1] || fallback);
}

function isSafeAssetName(name) {
  return (
    typeof name === "string"
    && name.length > 0
    && name.length <= 128
    && !name.includes("..")
    && !/[\\/\0]/.test(name)
    && ASSET_EXTENSIONS.has(extname(name).toLowerCase())
  );
}

function assetNamesFromCode(code) {
  const names = new Set();
  for (const match of String(code || "").matchAll(/\bload\s*\(\s*["']([^"']+)["']\s*\)/g)) {
    if (isSafeAssetName(match[1])) names.add(match[1]);
  }
  return [...names];
}

async function readAssetsForCode(code) {
  const assets = [];
  for (const name of assetNamesFromCode(code)) {
    try {
      const bytes = await readFile(join(ASSET_DIR, name));
      if (bytes.length <= ASSET_MAX_BYTES) assets.push({ name, bytes });
    } catch {
      // Missing assets are reported by the engine when load() runs.
    }
  }
  return assets;
}

async function withSession(code, options, callback) {
  const engine = await getEngine();
  const session = engine.createSession();
  try {
    if (options.unit) session.setUnit(options.unit);
    const assets = Array.isArray(options.assets) ? options.assets : await readAssetsForCode(code);
    for (const asset of assets) session.insertAsset(asset.name, asset.bytes);
    const observation = session.eval(code, {
      strict: options.strict !== false,
      dialect: options.dialect === "compact" ? "compact" : "pipe",
      unit: options.unit,
    });
    return await callback(session, observation);
  } finally {
    session.free();
  }
}

function lintReport(session, includeRawBox = false) {
  try {
    return session.lint({ includeRawBox: Boolean(includeRawBox) });
  } catch {
    return null;
  }
}

function exportSessionBytes(session, { format = "glb", scene = false, part = "", size = 640, view = "iso" } = {}) {
  const ext = String(format || "glb").replace(/^\./, "").toLowerCase();
  if (scene) {
    if (ext === "png") return Buffer.from(session.exportScenePngBytes(size, view));
    if (ext === "svg") return Buffer.from(session.exportSceneSvg(), "utf8");
    return Buffer.from(session.exportSceneBytes(ext));
  }
  if (ext === "png") {
    return Buffer.from(session.exportViewPngBytes({ part: part || "", size, view, scene: false }));
  }
  return Buffer.from(session.exportBytes(ext, { part: part || "", size, view }));
}

function assetBaseFromName(name) {
  const base = String(name || "").split(/[\\/]/).pop().trim();
  const ext = extname(base).toLowerCase();
  if (!ASSET_EXTENSIONS.has(ext)) {
    const error = new Error("Mesh assets must be .glb, .obj, or .stl files.");
    error.statusCode = 415;
    error.code = "asset_type";
    throw error;
  }
  const stem = base
    .slice(0, -ext.length)
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^[.-]+|[-.]+$/g, "")
    .slice(0, 48) || "mesh";
  return { base, ext, stem };
}

async function cleanupAssets() {
  try {
    const names = (await readdir(ASSET_DIR)).filter(isSafeAssetName);
    if (names.length <= ASSET_LIMIT) return;
    const stats = await Promise.all(
      names.map(async (name) => ({ name, modified: (await stat(join(ASSET_DIR, name))).mtimeMs })),
    );
    stats.sort((a, b) => b.modified - a.modified);
    await Promise.all(stats.slice(ASSET_LIMIT).map((item) => rm(join(ASSET_DIR, item.name), { force: true })));
  } catch {
    // Asset cleanup is best-effort.
  }
}

async function cleanupImports() {
  try {
    const names = (await readdir(IMPORT_DIR)).filter((name) => /^[a-z0-9]+\.(png|glb)$/i.test(name));
    if (names.length <= 48) return;
    const stats = await Promise.all(
      names.map(async (name) => ({ name, modified: (await stat(join(IMPORT_DIR, name))).mtimeMs })),
    );
    stats.sort((a, b) => b.modified - a.modified);
    await Promise.all(stats.slice(48).map((item) => rm(join(IMPORT_DIR, item.name), { force: true })));
  } catch {
    // Import preview cleanup is best-effort.
  }
}

async function listAssets() {
  const names = (await readdir(ASSET_DIR)).filter(isSafeAssetName);
  const items = await Promise.all(
    names.map(async (name) => {
      const info = await stat(join(ASSET_DIR, name));
      return { name, bytes: info.size, modified: info.mtime.toISOString() };
    }),
  );
  return items.sort((a, b) => b.modified.localeCompare(a.modified));
}

function codeFrom(payload) {
  const code = typeof payload?.code === "string" ? payload.code.trim() : "";
  if (!code) {
    const error = new Error("Model script is empty.");
    error.statusCode = 400;
    error.code = "empty_script";
    throw error;
  }
  if (code.length > MAX_CODE) {
    const error = new Error("Model script is too large (max 200 KB).");
    error.statusCode = 413;
    error.code = "script_too_large";
    throw error;
  }
  return code;
}

function slug(value) {
  return (
    String(value)
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "part"
  );
}

function cleanText(value, max) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, max) : "";
}

const GALLERY_UNITS = UNITS;

function galleryModelUnit(code, fallback = "m") {
  const match = String(code || "").match(/\bunits\s*\(\s*["']([a-zA-Zµμ]+)["']\s*\)/i);
  const value = String(match?.[1] || fallback || "m").toLowerCase().replace(/[µμ]/g, "u");
  return GALLERY_UNITS.has(value) ? value : "m";
}

function galleryModelKey(code) {
  return createHash("sha1").update(String(code || "")).digest("hex").slice(0, 16);
}

function gallerySummary(observation) {
  const entries = Object.entries(observation?.parts || {});
  const total = (key) => {
    const value = entries.reduce((sum, [, part]) => sum + (Number(part[key]) || 0), 0);
    return Math.round(value * 1000) / 1000;
  };
  return {
    parts: entries.length,
    faces: total("faces"),
    verts: total("verts"),
    volume: total("volume"),
    watertight: entries.length > 0 && entries.every(([, part]) => part.watertight === true),
    partList: entries
      .map(([name, part]) => ({
        name: cleanText(name, 80),
        faces: Number(part.faces) || 0,
        verts: Number(part.verts) || 0,
        volume: Math.round((Number(part.volume) || 0) * 1000) / 1000,
        watertight: part.watertight === true,
      }))
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(0, 100),
  };
}

async function removeGalleryFiles(id) {
  for (const ext of ["png", "glb", "svg", "forma"]) {
    await rm(join(GALLERY_DIR, `${id}.${ext}`), { force: true });
  }
}

async function writeGalleryIndex() {
  await writeFileAtomic(GALLERY_INDEX, JSON.stringify({ version: 1, items: galleryItems }, null, 2));
}

await hydrateGalleryItems();

function galleryId({ code, view, size, scene, unit, strict, dialect }) {
  const hash = createHash("sha1")
    .update(code)
    .update("\0")
    .update(view)
    .update("\0")
    .update(String(size))
    .update("\0")
    .update(String(scene));
  if (unit && unit !== "m") hash.update("\0").update(`unit:${unit}`);
  if (strict === false) hash.update("\0").update("no-strict");
  if (dialect === "compact") hash.update("\0").update("compact");
  return `g-${hash.digest("hex").slice(0, 16)}`;
}

async function archiveRun({ code, payload, observation, png, glb, svg, view, size, scene }) {
  const id = galleryId({
    code,
    view,
    size,
    scene,
    unit: payload.unit,
    strict: payload.strict,
    dialect: payload.dialect,
  });
  const now = new Date().toISOString();
  const previous = galleryItems.find((item) => item.id === id);
  const revision = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

  await writeFileAtomic(join(GALLERY_DIR, `${id}.png`), png);
  await writeFileAtomic(join(GALLERY_DIR, `${id}.glb`), glb);
  await writeFileAtomic(join(GALLERY_DIR, `${id}.forma`), code);
  if (svg) await writeFileAtomic(join(GALLERY_DIR, `${id}.svg`), svg);
  else await rm(join(GALLERY_DIR, `${id}.svg`), { force: true });

  const entry = {
    id,
    created: previous?.created || now,
    updated: now,
    label: cleanText(payload.label, 120),
    example: cleanText(payload.example, 80),
    view,
    size,
    scene,
    engine: engineVersion,
    unit: galleryModelUnit(code, payload.unit),
    modelKey: galleryModelKey(code),
    ...gallerySummary(observation),
    png: `/output/gallery/${id}.png?u=${revision}`,
    glb: `/output/gallery/${id}.glb?u=${revision}`,
    svg: svg ? `/output/gallery/${id}.svg?u=${revision}` : null,
    forma: `/output/gallery/${id}.forma`,
  };

  galleryItems = [entry, ...galleryItems.filter((item) => item.id !== id)].sort((a, b) =>
    String(b.updated).localeCompare(String(a.updated)),
  );

  if (galleryItems.length > GALLERY_LIMIT) {
    const excess = galleryItems.length - GALLERY_LIMIT;
    const removable = [...galleryItems].sort((a, b) => {
      const exampleRank = Number(Boolean(a.example)) - Number(Boolean(b.example));
      if (exampleRank !== 0) return exampleRank;
      return String(a.updated).localeCompare(String(b.updated));
    });
    const dropped = new Set(removable.slice(0, excess).map((item) => item.id));
    galleryItems = galleryItems.filter((item) => !dropped.has(item.id));
    for (const itemId of dropped) await removeGalleryFiles(itemId);
  }
  await writeGalleryIndex();
  return entry;
}

async function cleanupParts() {
  try {
    const names = (await readdir(PART_DIR)).filter((name) => /^part-[a-z0-9-]+\.glb$/.test(name));
    if (names.length <= PART_KEEP) return;
    const stats = await Promise.all(
      names.map(async (name) => ({ name, modified: (await stat(join(PART_DIR, name))).mtimeMs })),
    );
    stats.sort((a, b) => b.modified - a.modified);
    await Promise.all(stats.slice(PART_KEEP).map((item) => rm(join(PART_DIR, item.name), { force: true })));
  } catch {
    // Part cleanup is best-effort.
  }
}

async function serveStatic(req, pathname, res, method, embed = false) {
  let rel;
  try {
    rel = decodeURIComponent(pathname);
  } catch {
    badRequest(res, "Invalid path.", 400, "invalid_path");
    return;
  }
  if (rel === "/") rel = "/index.html";
  const file = normalize(join(PUBLIC_DIR, rel));
  if (file !== PUBLIC_DIR && !file.startsWith(PUBLIC_DIR + sep)) {
    badRequest(res, "Forbidden.", 403, "forbidden_path");
    return;
  }
  try {
    const info = await stat(file);
    if (!info.isFile()) throw new Error("not a file");
    const ext = extname(file).toLowerCase();
    const compressible = [".html", ".css", ".js", ".mjs", ".json", ".svg"].includes(ext);
    const etag = `W/"${info.size.toString(16)}-${Math.floor(info.mtimeMs).toString(16)}"`;
    const headers = {
      ...SECURITY_HEADERS,
      "content-type": MIME[ext] || "application/octet-stream",
      "cache-control": compressible ? "no-cache" : "no-store",
      "content-security-policy": embed ? EMBED_CSP : PAGE_CSP,
      ...(embed ? { "x-frame-options": "SAMEORIGIN" } : {}),
    };
    if (compressible) {
      headers.etag = etag;
      headers["last-modified"] = new Date(info.mtimeMs).toUTCString();
      if (req.headers["if-none-match"] === etag) {
        res.writeHead(304, headers);
        res.end();
        return;
      }
    }
    const body = await readFile(file);
    res.writeHead(200, { ...headers, "content-length": body.length });
    if (method === "HEAD") {
      res.end();
      return;
    }
    res.end(body);
  } catch {
    badRequest(res, "Not found.", 404, "not_found");
  }
}

async function handleEval(req, res) {
  let payload;
  try {
    payload = await readJsonBody(req);
  } catch (error) {
    sendError(res, error, 400);
    return;
  }

  let code;
  try {
    code = codeFrom(payload);
  } catch (error) {
    sendError(res, error, 400);
    return;
  }

  const view = typeof payload.view === "string" ? payload.view : "iso";
  const size = Math.min(1600, Math.max(256, Number(payload.size) || 640));
  const scene = payload.scene !== false;
  const options = engineOptions(payload);
  const started = performance.now();

  try {
    const result = await withSession(code, options, (session, observation) => {
      if (!observation.ok) return { observation };
      const lint = lintReport(session, payload.includeRawBox);
      const glb = exportSessionBytes(session, { format: "glb", scene });
      const assembly = scene ? null : exportSessionBytes(session, { format: "glb", scene: true });
      const png = exportSessionBytes(session, { format: "png", scene, size, view });
      let svg = "";
      try {
        svg = exportSessionBytes(session, { format: "svg", scene }).toString("utf8");
      } catch {
        svg = "";
      }
      return { observation, lint, glb, assembly, png, svg };
    });

    if (!result.observation?.ok) {
      sendJson(res, 422, {
        ok: false,
        code: "engine_rejected",
        error: result.observation?.text || "Forma could not evaluate this model.",
        observation: result.observation,
      });
      return;
    }

    const { observation, lint, glb, assembly, png, svg } = result;
    const unit = unitFromObservation(observation, options.unit || "m");
    payload.unit = unit;
    payload.strict = options.strict;
    payload.dialect = options.dialect;

    const stamp = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    await writeFileAtomic(join(OUT_DIR, "model.glb"), glb);
    await writeFileAtomic(join(OUT_DIR, "assembly.glb"), assembly || glb);
    await writeFileAtomic(join(OUT_DIR, "preview.png"), png);
    if (svg) await writeFileAtomic(join(OUT_DIR, "blueprint.svg"), svg);
    else await rm(join(OUT_DIR, "blueprint.svg"), { force: true });

    try {
      await queueGallery(() => archiveRun({ code, payload, observation, png, glb, svg, view, size, scene }));
    } catch {
      // Gallery snapshots are best-effort and must not fail the render.
    }

    sendJson(res, 200, {
      ok: true,
      observation,
      lint,
      meta: {
        view,
        size,
        scene,
        unit,
        strict: options.strict,
        dialect: options.dialect,
        engine_ms: Math.round(observation.elapsed_ms || 0),
        elapsed_ms: Math.round(performance.now() - started),
        engine: engineVersion,
      },
      files: {
        glb: `/output/model.glb?v=${stamp}`,
        assembly: `/output/assembly.glb?v=${stamp}`,
        png: `/output/preview.png?v=${stamp}`,
        svg: svg ? `/output/blueprint.svg?v=${stamp}` : null,
      },
    });
  } catch (error) {
    sendJson(res, 422, {
      ok: false,
      code: "engine_rejected",
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

async function handleValidate(req, res) {
  let payload;
  try {
    payload = await readJsonBody(req);
  } catch (error) {
    sendError(res, error, 400);
    return;
  }

  let code;
  try {
    code = codeFrom(payload);
  } catch (error) {
    sendError(res, error, 400);
    return;
  }

  try {
    const options = engineOptions(payload);
    const observation = await withSession(code, options, (_session, result) => result);
    if (!observation.ok) {
      sendJson(res, 200, {
        ok: false,
        code: "engine_rejected",
        error: observation.text || "Forma could not evaluate this model.",
      });
      return;
    }
    const parts = Object.keys(observation.parts || {});
    if (!parts.length) {
      sendJson(res, 200, {
        ok: false,
        code: "engine_rejected",
        error: "This script did not produce any parts.",
      });
      return;
    }
    sendJson(res, 200, {
      ok: true,
      parts,
      warnings: Array.isArray(observation.warnings) ? observation.warnings : [],
      unit: unitFromObservation(observation, options.unit || "m"),
      strict: options.strict,
      dialect: options.dialect,
      engine_ms: Math.round(observation.elapsed_ms || 0),
    });
  } catch (error) {
    sendJson(res, 200, {
      ok: false,
      code: "engine_rejected",
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

async function handlePart(req, res) {
  let payload;
  try {
    payload = await readJsonBody(req);
  } catch (error) {
    sendError(res, error, 400);
    return;
  }

  let code;
  try {
    code = codeFrom(payload);
  } catch (error) {
    sendError(res, error, 400);
    return;
  }

  const part = typeof payload.part === "string" ? payload.part.trim() : "";
  if (!part || part.length > 128) {
    badRequest(res, "A valid part name is required.", 400, "part_invalid");
    return;
  }

  try {
    const options = engineOptions(payload);
    const started = performance.now();
    const result = await withSession(code, options, (session, observation) => {
      if (!observation.ok) return { observation };
      if (!Object.hasOwn(observation.parts, part)) return { observation, missing: true };
      const glb = exportSessionBytes(session, { format: "glb", scene: false, part });
      return { observation, glb };
    });
    if (!result.observation.ok) {
      sendJson(res, 422, {
        ok: false,
        code: "engine_rejected",
        error: result.observation.text,
        observation: result.observation,
      });
      return;
    }
    if (result.missing) {
      badRequest(res, `Unknown part "${part}".`, 404, "part_not_found");
      return;
    }

    const digest = createHash("sha1").update(code).update("\0").update(part).digest("hex").slice(0, 8);
    const stamp = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    const filename = `part-${stamp}-${digest}.glb`;
    await writeFileAtomic(join(PART_DIR, filename), result.glb);
    await cleanupParts();

    sendJson(res, 200, {
      ok: true,
      part,
      stats: result.observation.parts[part],
      unit: unitFromObservation(result.observation, options.unit || "m"),
      url: `/output/parts/${filename}?v=${stamp}`,
      elapsed_ms: Math.round(performance.now() - started),
    });
  } catch (error) {
    sendError(res, error, 422);
  }
}

async function handleExport(req, res) {
  let payload;
  try {
    payload = await readJsonBody(req);
  } catch (error) {
    sendError(res, error, 400);
    return;
  }

  let code;
  try {
    code = codeFrom(payload);
  } catch (error) {
    sendError(res, error, 400);
    return;
  }

  const format = String(payload.format || "").toLowerCase();
  if (!MESH_FORMATS.has(format)) {
    badRequest(res, `Unsupported export format "${format}".`, 400, "format_invalid");
    return;
  }
  const part = typeof payload.part === "string" ? payload.part.trim() : "";
  const scene = payload.scene !== false && !part;

  try {
    const options = engineOptions(payload);
    const result = await withSession(code, options, (session, observation) => {
      if (!observation.ok) return { observation };
      if (part && !Object.hasOwn(observation.parts, part)) return { observation, missing: true };
      const bytes = exportSessionBytes(session, { format, scene, part });
      return { observation, bytes };
    });
    if (!result.observation.ok) {
      sendJson(res, 422, {
        ok: false,
        code: "engine_rejected",
        error: result.observation.text,
        observation: result.observation,
      });
      return;
    }
    if (result.missing) {
      badRequest(res, `Unknown part "${part}".`, 404, "part_not_found");
      return;
    }

    const data = result.bytes;
    const ext = format === "stp" ? "step" : format;
    const name = `forma-${part ? slug(part) : "model"}.${ext}`;
    const unit = unitFromObservation(result.observation, options.unit || "m");
    res.writeHead(200, {
      "content-type": FILE_TYPES[format] || "application/octet-stream",
      "content-length": data.byteLength,
      "content-disposition": `attachment; filename="${name}"`,
      "cache-control": "no-store",
      "x-forma-format": format,
      "x-forma-unit": unit,
      "content-security-policy": API_CSP,
      ...SECURITY_HEADERS,
    });
    res.end(data);
  } catch (error) {
    sendError(res, error, 422);
  }
}

async function handleAnalyze(req, res) {
  let payload;
  try {
    payload = await readJsonBody(req);
  } catch (error) {
    sendError(res, error, 400);
    return;
  }

  let code;
  try {
    code = codeFrom(payload);
  } catch (error) {
    sendError(res, error, 400);
    return;
  }

  const options = engineOptions(payload);
  try {
    const result = await withSession(code, options, (session, observation) => {
      if (!observation.ok) return { observation };
      return { observation, lint: lintReport(session, payload.includeRawBox) };
    });
    if (!result.observation.ok) {
      sendJson(res, 422, {
        ok: false,
        code: "engine_rejected",
        error: result.observation.text || "Forma could not evaluate this model.",
        observation: result.observation,
      });
      return;
    }
    sendJson(res, 200, {
      ok: true,
      observation: result.observation,
      lint: result.lint,
      parts: Object.keys(result.observation.parts || {}),
      unit: unitFromObservation(result.observation, options.unit || "m"),
      strict: options.strict,
      dialect: options.dialect,
    });
  } catch (error) {
    sendJson(res, 422, {
      ok: false,
      code: "engine_rejected",
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

async function handleFeatures(req, res) {
  let payload;
  try {
    payload = await readJsonBody(req);
  } catch (error) {
    sendError(res, error, 400);
    return;
  }

  let code;
  try {
    code = codeFrom(payload);
  } catch (error) {
    sendError(res, error, 400);
    return;
  }

  const requestedPart = typeof payload.part === "string" ? payload.part.trim() : "";
  const options = engineOptions(payload);
  try {
    const result = await withSession(code, options, (session, observation) => {
      if (!observation.ok) return { observation };
      const parts = Object.keys(observation.parts || {});
      const part = requestedPart || parts[parts.length - 1] || "";
      if (!part || !Object.hasOwn(observation.parts, part)) return { observation, missing: true, parts };
      const features = session.features(part);
      return { observation, part, features, stats: observation.parts[part], parts };
    });
    if (!result.observation.ok) {
      sendJson(res, 422, {
        ok: false,
        code: "engine_rejected",
        error: result.observation.text || "Forma could not evaluate this model.",
        observation: result.observation,
      });
      return;
    }
    if (result.missing) {
      badRequest(res, `Unknown part "${requestedPart}".`, 404, "part_not_found");
      return;
    }
    sendJson(res, 200, {
      ok: true,
      part: result.part,
      parts: result.parts,
      stats: result.stats,
      unit: result.features.unit || unitFromObservation(result.observation, options.unit || "m"),
      text: result.features.text || "",
      features: result.features.features || null,
      strict: options.strict,
      dialect: options.dialect,
    });
  } catch (error) {
    sendJson(res, 422, {
      ok: false,
      code: "engine_rejected",
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

async function handleImport(req, res, url) {
  const type = String(req.headers["content-type"] || "").split(";")[0].trim().toLowerCase();
  if (type && !["application/octet-stream", "model/gltf-binary", "model/stl", "text/plain"].includes(type)) {
    badRequest(res, "Mesh uploads must use application/octet-stream or a mesh content type.", 415, "asset_type");
    return;
  }

  let assetName;
  try {
    assetName = assetBaseFromName(url.searchParams.get("name") || "");
  } catch (error) {
    sendError(res, error, 415);
    return;
  }

  let bytes;
  try {
    bytes = await readBinaryBody(req, ASSET_MAX_BYTES);
  } catch (error) {
    sendError(res, error, 413);
    return;
  }
  if (!bytes.length) {
    badRequest(res, "The uploaded mesh is empty.", 400, "asset_empty");
    return;
  }

  const token = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const stored = `${token}-${assetName.stem}${assetName.ext}`;
  const file = join(ASSET_DIR, stored);
  await writeFileAtomic(file, bytes);

  const script = `part = load("${stored}")\n`;
  try {
    const result = await withSession(
      script,
      { assets: [{ name: stored, bytes }], strict: true, dialect: "pipe" },
      (session, observation) => {
        if (!observation.ok) return { observation };
        const features = session.features("part");
        const png = exportSessionBytes(session, { format: "png", scene: false, part: "part", size: 640, view: "iso" });
        const glb = exportSessionBytes(session, { format: "glb", scene: false, part: "part" });
        return {
          observation,
          stats: observation.parts.part,
          features,
          png,
          glb,
        };
      },
    );
    if (!result.observation.ok) {
      await rm(file, { force: true });
      sendJson(res, 422, {
        ok: false,
        code: "engine_rejected",
        error: result.observation.text || "Forma could not import this mesh.",
        observation: result.observation,
      });
      return;
    }

    const stamp = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    await writeFileAtomic(join(IMPORT_DIR, `${token}.png`), result.png);
    await writeFileAtomic(join(IMPORT_DIR, `${token}.glb`), result.glb);
    await cleanupAssets();
    await cleanupImports();

    sendJson(res, 200, {
      ok: true,
      asset: {
        name: stored,
        original: assetName.base,
        bytes: bytes.length,
        created: new Date().toISOString(),
      },
      script,
      observation: result.observation,
      stats: result.stats,
      unit: result.features.unit || unitFromObservation(result.observation, "m"),
      text: result.features.text || "",
      features: result.features.features || null,
      preview: {
        png: `/output/imports/${token}.png?v=${stamp}`,
        glb: `/output/imports/${token}.glb?v=${stamp}`,
      },
    });
  } catch (error) {
    await rm(file, { force: true });
    sendJson(res, 422, {
      ok: false,
      code: "engine_rejected",
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

async function handleAssetDelete(res, name) {
  if (!isSafeAssetName(name)) {
    badRequest(res, "Invalid asset name.", 400, "asset_invalid");
    return;
  }
  await rm(join(ASSET_DIR, name), { force: true });
  const token = name.match(/^([a-z0-9]+)-/i)?.[1];
  if (token) {
    await rm(join(IMPORT_DIR, `${token}.png`), { force: true });
    await rm(join(IMPORT_DIR, `${token}.glb`), { force: true });
  }
  sendJson(res, 200, { ok: true });
}

async function handleSpec(res, url) {
  const topic = String(url.searchParams.get("topic") || "").toLowerCase();
  const dialect = url.searchParams.get("dialect") === "compact" ? "compact" : "pipe";
  const gbnf = !topic && url.searchParams.get("gbnf") === "1";
  if (topic && !SPEC_TOPICS.has(topic)) {
    badRequest(res, `Unknown spec topic "${topic}".`, 400, "topic_invalid");
    return;
  }

  const key = topic ? `topic:${topic}` : `spec:${dialect}:${gbnf ? "gbnf" : "text"}`;
  try {
    if (!specCache.has(key)) {
      const forma = await loadFormaModule();
      const body = topic ? await forma.getSpecTopic(topic) : await forma.getSpec({ dialect, gbnf });
      specCache.set(key, body);
    }
    const body = specCache.get(key);
    res.writeHead(200, {
      "content-type": "text/plain; charset=utf-8",
      "content-length": Buffer.byteLength(body),
      "cache-control": "no-cache",
      "content-security-policy": API_CSP,
      ...SECURITY_HEADERS,
    });
    res.end(body);
  } catch (error) {
    specCache.delete(key);
    sendError(res, error, 500);
  }
}

const server = createServer(async (req, res) => {
  try {
    const method = req.method || "GET";
    const url = new URL(req.url || "/", `http://${HOST}:${PORT}`);
    const isApi = url.pathname === "/api" || url.pathname.startsWith("/api/");

    if (!isLocalHost(req.headers.host)) {
      badRequest(res, "Invalid Host header.", 403, "forbidden_host");
      return;
    }
    if (isApi) {
      if (!checkApiRequest(req, res, { mutating: method !== "GET" && method !== "HEAD" })) return;
    } else if (isCrossSite(req) && String(req.headers["sec-fetch-mode"] || "").toLowerCase() !== "navigate") {
      badRequest(res, "Cross-site requests are not allowed.", 403, "forbidden_origin");
      return;
    }

    if (url.pathname === "/api/health") {
      if (method !== "GET" && method !== "HEAD") {
        badRequest(res, "Method not allowed.", 405, "method_not_allowed");
        return;
      }
      const payload = {
        ok: true,
        service: "devill-studio",
        host: HOST,
        port: PORT,
        engine: engineVersion,
        studio: studioVersion,
        gallery: galleryItems.length,
      };
      if (method === "HEAD") {
        res.writeHead(200, {
          "content-type": "application/json; charset=utf-8",
          "cache-control": "no-store",
          "content-security-policy": API_CSP,
          ...SECURITY_HEADERS,
        });
        res.end();
        return;
      }
      sendJson(res, 200, payload);
      return;
    }
    if (url.pathname === "/api/gallery" && method === "GET") {
      sendJson(res, 200, { ok: true, items: galleryItems, engine: engineVersion, studio: studioVersion });
      return;
    }
    if (url.pathname === "/api/gallery" && method === "DELETE") {
      if (!allowRate("gallery-clear", 10)) return rateLimited(res);
      await queueGallery(async () => {
        for (const item of galleryItems) await removeGalleryFiles(item.id);
        galleryItems = [];
        await writeGalleryIndex();
      });
      sendJson(res, 200, { ok: true, items: [] });
      return;
    }
    const galleryItem = url.pathname.match(/^\/api\/gallery\/([a-z0-9-]{4,64})$/i);
    if (galleryItem && method === "GET") {
      const item = galleryItems.find((entry) => entry.id === galleryItem[1]);
      if (!item) {
        badRequest(res, "Gallery item not found.", 404, "gallery_not_found");
        return;
      }
      let code = "";
      try {
        code = await readFile(join(GALLERY_DIR, `${item.id}.forma`), "utf8");
      } catch {
        badRequest(res, "The saved model source is missing.", 404, "gallery_source_missing");
        return;
      }
      sendJson(res, 200, { ok: true, item, code });
      return;
    }
    if (galleryItem && method === "DELETE") {
      if (!allowRate("gallery-delete", 30)) return rateLimited(res);
      const id = galleryItem[1];
      if (!galleryItems.some((item) => item.id === id)) {
        badRequest(res, "Gallery item not found.", 404, "gallery_not_found");
        return;
      }
      await queueGallery(async () => {
        galleryItems = galleryItems.filter((item) => item.id !== id);
        await removeGalleryFiles(id);
        await writeGalleryIndex();
      });
      sendJson(res, 200, { ok: true });
      return;
    }
    if (url.pathname === "/api/integrations" && method === "GET") {
      const integrations = await detectIntegrations({ root: ROOT, version: engineVersion });
      sendJson(res, 200, { ok: true, ...integrations });
      return;
    }
    if (url.pathname === "/api/integrations/install" && method === "POST") {
      if (!allowRate("integrations", 10)) return rateLimited(res);
      let payload;
      try {
        payload = await readJsonBody(req);
      } catch (error) {
        sendError(res, error, 400);
        return;
      }
      try {
        const result = await installClient({
          root: ROOT,
          version: engineVersion,
          id: String(payload.id || ""),
          mode: payload.mode === "npx" ? "npx" : "local",
        });
        const integrations = await detectIntegrations({ root: ROOT, version: engineVersion, force: true });
        sendJson(res, 200, { ok: true, result, ...integrations });
      } catch (error) {
        sendError(res, error, 422);
      }
      return;
    }
    if (url.pathname === "/api/integrations/remove" && method === "POST") {
      if (!allowRate("integrations", 10)) return rateLimited(res);
      let payload;
      try {
        payload = await readJsonBody(req);
      } catch (error) {
        sendError(res, error, 400);
        return;
      }
      try {
        const result = await removeClient({
          root: ROOT,
          version: engineVersion,
          id: String(payload.id || ""),
        });
        const integrations = await detectIntegrations({ root: ROOT, version: engineVersion, force: true });
        sendJson(res, 200, { ok: true, result, ...integrations });
      } catch (error) {
        sendError(res, error, 422);
      }
      return;
    }
    if (url.pathname === "/api/mcp/test" && method === "POST") {
      if (!allowRate("mcp-test", 10)) return rateLimited(res);
      try {
        const result = await testMcpServer({ root: ROOT });
        sendJson(res, 200, { ok: true, ...result });
      } catch (error) {
        sendError(res, error, 422);
      }
      return;
    }
    if (url.pathname === "/api/forma/status" && method === "GET") {
      if (!allowRate("forma-status", 40)) return rateLimited(res);
      try {
        const status = await getFormaEngineStatus({
          force: url.searchParams.get("refresh") === "1",
          loadedVersion: engineVersion,
        });
        sendJson(res, 200, { ok: true, ...status });
      } catch (error) {
        sendError(res, error, 502);
      }
      return;
    }
    if (url.pathname === "/api/forma/install" && method === "POST") {
      if (!allowRate("forma-install", 3)) return rateLimited(res);
      try {
        await readJsonBody(req);
      } catch (error) {
        sendError(res, error, 400);
        return;
      }
      if (String(req.headers.accept || "").includes("application/x-ndjson")) {
        res.writeHead(200, {
          "content-type": "application/x-ndjson; charset=utf-8",
          "cache-control": "no-store",
          "content-security-policy": API_CSP,
          ...SECURITY_HEADERS,
        });
        let disconnected = false;
        res.on("close", () => {
          disconnected = true;
        });
        const sendEvent = (event) => {
          if (disconnected || res.writableEnded) return;
          try {
            res.write(`${JSON.stringify(event)}\n`);
          } catch {
            disconnected = true;
          }
        };
        try {
          const result = await installFormaEngine({
            loadedVersion: engineVersion,
            onProgress: (progress) => sendEvent({ type: "progress", ...progress }),
          });
          sendEvent({ type: "result", ...result });
        } catch (error) {
          sendEvent({
            type: "error",
            ok: false,
            code: error?.code || "forma_install",
            error: error instanceof Error ? error.message : String(error),
          });
        } finally {
          if (!res.writableEnded) res.end();
        }
        return;
      }
      try {
        const result = await installFormaEngine({ loadedVersion: engineVersion });
        sendJson(res, 200, result);
      } catch (error) {
        sendError(res, error, 502);
      }
      return;
    }
    if (url.pathname === "/api/chat/config" && method === "GET") {
      const [config, opencode] = await Promise.all([getPublicChatConfig(), getOpenCodeStatus()]);
      sendJson(res, 200, { ok: true, config, opencode });
      return;
    }
    if (url.pathname === "/api/chat/config" && (method === "PATCH" || method === "POST")) {
      if (!allowRate("chat-config", 30)) return rateLimited(res);
      let payload;
      try {
        payload = await readJsonBody(req);
      } catch (error) {
        sendError(res, error, 400);
        return;
      }
      try {
        const config = await updateChatConfig(payload);
        const opencode = await getOpenCodeStatus();
        sendJson(res, 200, { ok: true, config, opencode });
      } catch (error) {
        sendError(res, error, 422);
      }
      return;
    }
    if (url.pathname === "/api/chat/accounts" && method === "GET") {
      if (!allowRate("chat-accounts", 20)) return rateLimited(res);
      try {
        const accounts = await getChatAccountStatuses();
        sendJson(res, 200, { ok: true, accounts });
      } catch (error) {
        sendJson(res, 200, {
          ok: true,
          accounts: [],
          error: error instanceof Error ? error.message : String(error),
        });
      }
      return;
    }
    if (url.pathname === "/api/chat/accounts/login" && method === "POST") {
      if (!allowRate("chat-account-login", 10)) return rateLimited(res);
      let payload;
      try {
        payload = await readJsonBody(req);
      } catch (error) {
        sendError(res, error, 400);
        return;
      }
      try {
        const result = await openAccountLogin(String(payload.id || ""));
        sendJson(res, 200, { ok: true, ...result });
      } catch (error) {
        sendError(res, error, error?.statusCode || 400);
      }
      return;
    }
    if (url.pathname === "/api/chat/providers/test" && method === "POST") {
      if (!allowRate("chat-provider-test", 12)) return rateLimited(res);
      let payload;
      try {
        payload = await readJsonBody(req);
      } catch (error) {
        sendError(res, error, 400);
        return;
      }
      try {
        const result = await testChatProvider(String(payload.provider || ""));
        sendJson(res, 200, { ok: true, ...result });
      } catch (error) {
        sendError(res, error, 422);
      }
      return;
    }
    if (url.pathname === "/api/chat/models" && method === "GET") {
      const opencode = await getOpenCodeStatus();
      if (!opencode.available) {
        sendJson(res, 200, { ok: true, models: [], opencode });
        return;
      }
      try {
        const models = await listModels();
        sendJson(res, 200, { ok: true, models, opencode });
      } catch (error) {
        sendJson(res, 200, {
          ok: true,
          models: [],
          opencode,
          error: error instanceof Error ? error.message : String(error),
        });
      }
      return;
    }
    if (url.pathname === "/api/chat/agents" && method === "GET") {
      const opencode = await getOpenCodeStatus();
      if (!opencode.available) {
        sendJson(res, 200, {
          ok: true,
          agents: [{ id: "build", name: "Build", description: "" }],
          opencode,
        });
        return;
      }
      try {
        const agents = await listAgents();
        sendJson(res, 200, { ok: true, agents, opencode });
      } catch (error) {
        sendJson(res, 200, {
          ok: true,
          agents: [{ id: "build", name: "Build", description: "" }],
          opencode,
          error: error instanceof Error ? error.message : String(error),
        });
      }
      return;
    }
    if (url.pathname === "/api/chat/conversations" && method === "GET") {
      sendJson(res, 200, { ok: true, items: await listConversations() });
      return;
    }
    if (url.pathname === "/api/chat/conversations" && method === "POST") {
      if (!allowRate("chat-create", 30)) return rateLimited(res);
      let payload;
      try {
        payload = await readJsonBody(req);
      } catch (error) {
        sendError(res, error, 400);
        return;
      }
      try {
        const conversation = await createConversation(payload);
        sendJson(res, 200, { ok: true, conversation });
      } catch (error) {
        sendError(res, error, 422);
      }
      return;
    }
    const chatConversation = url.pathname.match(/^\/api\/chat\/conversations\/(cv_[a-f0-9]{16})$/);
    if (chatConversation) {
      const id = chatConversation[1];
      if (method === "GET") {
        const conversation = await getConversation(id);
        if (!conversation) {
          badRequest(res, "Chat not found.", 404, "chat_not_found");
          return;
        }
        sendJson(res, 200, { ok: true, conversation });
        return;
      }
      if (method === "PATCH") {
        if (!allowRate("chat-update", 60)) return rateLimited(res);
        let payload;
        try {
          payload = await readJsonBody(req);
        } catch (error) {
          sendError(res, error, 400);
          return;
        }
        const conversation = await updateConversation(id, payload);
        if (!conversation) {
          badRequest(res, "Chat not found.", 404, "chat_not_found");
          return;
        }
        sendJson(res, 200, { ok: true, conversation });
        return;
      }
      if (method === "DELETE") {
        if (!allowRate("chat-delete", 30)) return rateLimited(res);
        const removed = await deleteConversation(id);
        if (!removed) {
          badRequest(res, "Chat not found.", 404, "chat_not_found");
          return;
        }
        sendJson(res, 200, { ok: true });
        return;
      }
    }
    if (url.pathname === "/api/chat/upload" && method === "POST") {
      if (!allowRate("chat-upload", 20)) return rateLimited(res);
      try {
        const data = await readBinaryBody(req, 5 * 1024 * 1024);
        const attachment = await saveChatAttachment({
          name: url.searchParams.get("name") || "",
          data,
        });
        sendJson(res, 201, { ok: true, attachment });
      } catch (error) {
        sendError(res, error, 400);
      }
      return;
    }
    if (url.pathname === "/api/chat/send" && method === "POST") {
      if (!allowRate("chat-send", 20)) return rateLimited(res);
      let payload;
      try {
        payload = await readJsonBody(req);
      } catch (error) {
        sendError(res, error, 400);
        return;
      }
      await streamChat({ req, res, payload });
      return;
    }
    if (url.pathname === "/api/chat/stop" && method === "POST") {
      if (!allowRate("chat-stop", 60)) return rateLimited(res);
      let payload;
      try {
        payload = await readJsonBody(req);
      } catch (error) {
        sendError(res, error, 400);
        return;
      }
      sendJson(res, 200, { ok: true, stopped: stopChat(String(payload.id || "")) });
      return;
    }
    if (url.pathname === "/api/spec" && method === "GET") {
      await handleSpec(res, url);
      return;
    }
    if (url.pathname === "/api/assets" && method === "GET") {
      try {
        sendJson(res, 200, { ok: true, items: await listAssets() });
      } catch (error) {
        sendError(res, error, 500);
      }
      return;
    }
    const assetItem = url.pathname.match(/^\/api\/assets\/([a-zA-Z0-9._-]{1,128})$/);
    if (assetItem && method === "DELETE") {
      if (!allowRate("asset-delete", 30)) return rateLimited(res);
      await handleAssetDelete(res, assetItem[1]);
      return;
    }
    if (url.pathname === "/api/import" && method === "POST") {
      if (!allowRate("import", 10)) return rateLimited(res);
      await queueRender(() => handleImport(req, res, url));
      return;
    }
    if (url.pathname === "/api/analyze" && method === "POST") {
      if (!allowRate("analyze", 30)) return rateLimited(res);
      await queueRender(() => handleAnalyze(req, res));
      return;
    }
    if (url.pathname === "/api/features" && method === "POST") {
      if (!allowRate("features", 30)) return rateLimited(res);
      await queueRender(() => handleFeatures(req, res));
      return;
    }
    if (url.pathname === "/api/validate" && method === "POST") {
      if (!allowRate("validate", 60)) return rateLimited(res);
      await queueRender(() => handleValidate(req, res));
      return;
    }
    if (url.pathname === "/api/eval" && method === "POST") {
      if (!allowRate("eval", 30)) return rateLimited(res);
      await queueRender(() => handleEval(req, res));
      return;
    }
    if (url.pathname === "/api/part" && method === "POST") {
      if (!allowRate("part", 60)) return rateLimited(res);
      await queueRender(() => handlePart(req, res));
      return;
    }
    if (url.pathname === "/api/export" && method === "POST") {
      if (!allowRate("export", 30)) return rateLimited(res);
      await handleExport(req, res);
      return;
    }
    if (isApi) {
      badRequest(res, "API endpoint not found.", 404, "not_found");
      return;
    }
    if (method === "GET" || method === "HEAD") {
      const embed =
        url.searchParams.get("embed") === "1" &&
        (url.pathname === "/gallery.html" || url.pathname === "/settings.html");
      await serveStatic(req, url.pathname, res, method, embed);
      return;
    }
    badRequest(res, "Method not allowed.", 405, "method_not_allowed");
  } catch (error) {
    if (!res.headersSent) sendError(res, error, 500);
    else if (!res.writableEnded) res.end();
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Devill Studio running at http://${HOST}:${PORT}`);
  console.log(`Engine: forma-3d ${engineVersion} (WASM)`);
});
