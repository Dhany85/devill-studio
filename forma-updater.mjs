import { execFile } from "node:child_process";
import { cp, mkdir, mkdtemp, readdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const execFileAsync = promisify(execFile);
const ROOT = fileURLToPath(new URL(".", import.meta.url));
const FORMA_DIR = join(ROOT, "forma");
const DATA_DIR = join(ROOT, "data");
const PACKAGE_NAME = "forma-3d";
const REPOSITORY = "wrong-nebula/forma";
const REPOSITORY_URL = `https://github.com/${REPOSITORY}`;
const RELEASES_URL = `${REPOSITORY_URL}/releases`;
const LATEST_RELEASE_API = `https://api.github.com/repos/${REPOSITORY}/releases/latest`;
const CODELOAD_URL = `https://codeload.github.com/${REPOSITORY}/tar.gz/refs/tags`;
const STATUS_TTL = 10 * 60 * 1000;
const MAX_DOWNLOAD = 64 * 1024 * 1024;
const VERSION_PATTERN = /^v?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

let latestCache = { at: 0, version: "", tag: "", error: "" };
let installInFlight = false;

function parseVersion(value) {
  const match = String(value || "")
    .trim()
    .match(/^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/);
  if (!match) return null;
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] ? match[4].split(".") : [],
  };
}

export function compareVersions(left, right) {
  const a = parseVersion(left);
  const b = parseVersion(right);
  if (!a || !b) return 0;
  for (const key of ["major", "minor", "patch"]) {
    if (a[key] !== b[key]) return a[key] > b[key] ? 1 : -1;
  }
  if (!a.prerelease.length && !b.prerelease.length) return 0;
  if (!a.prerelease.length) return 1;
  if (!b.prerelease.length) return -1;
  const length = Math.max(a.prerelease.length, b.prerelease.length);
  for (let index = 0; index < length; index += 1) {
    const one = a.prerelease[index];
    const two = b.prerelease[index];
    if (one === undefined) return -1;
    if (two === undefined) return 1;
    if (one === two) continue;
    const oneNumeric = /^\d+$/.test(one);
    const twoNumeric = /^\d+$/.test(two);
    if (oneNumeric && twoNumeric) return Number(one) > Number(two) ? 1 : -1;
    if (oneNumeric) return -1;
    if (twoNumeric) return 1;
    return one.localeCompare(two) > 0 ? 1 : -1;
  }
  return 0;
}

function updaterError(message, statusCode = 502, code = "forma_engine_error") {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.code = code;
  return error;
}

function reportProgress(onProgress, event) {
  if (typeof onProgress !== "function") return;
  try {
    onProgress(event);
  } catch {
    // Progress listeners must never interrupt an installation.
  }
}

async function exists(path) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

async function readLocalEngine() {
  let pkg = null;
  try {
    pkg = JSON.parse(await readFile(join(FORMA_DIR, "package.json"), "utf8"));
  } catch {
    // The engine folder may be missing or incomplete.
  }
  const [lib, wasm, bin, license] = await Promise.all([
    exists(join(FORMA_DIR, "lib", "index.mjs")),
    exists(join(FORMA_DIR, "wasm", "forma.wasm")),
    exists(join(FORMA_DIR, "bin", "forma.mjs")),
    exists(join(FORMA_DIR, "LICENSE")),
  ]);
  const installed = Boolean(pkg && pkg.name === PACKAGE_NAME && pkg.version && lib && wasm && bin);
  return {
    installed,
    version: typeof pkg?.version === "string" ? pkg.version : "",
    name: typeof pkg?.name === "string" ? pkg.name : "",
    license: typeof pkg?.license === "string" ? pkg.license : "",
    files: { lib, wasm, bin, license },
  };
}

function releaseTag(value) {
  const tag = String(value || "").trim();
  if (!VERSION_PATTERN.test(tag)) return "";
  return tag.startsWith("v") ? tag : `v${tag}`;
}

async function fetchLatestRelease({ force = false } = {}) {
  const now = Date.now();
  if (!force && latestCache.version && now - latestCache.at < STATUS_TTL) {
    return latestCache;
  }

  let response;
  try {
    response = await fetch(LATEST_RELEASE_API, {
      headers: {
        accept: "application/vnd.github+json",
        "x-github-api-version": "2022-11-28",
        "user-agent": "Devill-Studio",
      },
      signal: AbortSignal.timeout(10000),
    });
  } catch (error) {
    latestCache = {
      at: now,
      version: latestCache.version,
      tag: latestCache.tag,
      error: `Tidak dapat menghubungi GitHub: ${error.message}`,
    };
    return latestCache;
  }

  if (!response.ok) {
    latestCache = {
      at: now,
      version: latestCache.version,
      tag: latestCache.tag,
      error:
        response.status === 403 || response.status === 429
          ? "Batas permintaan GitHub API tercapai. Coba lagi beberapa menit lagi."
          : `GitHub menolak permintaan rilis resmi (HTTP ${response.status}).`,
    };
    return latestCache;
  }

  let data;
  try {
    data = await response.json();
  } catch {
    latestCache = {
      at: now,
      version: latestCache.version,
      tag: latestCache.tag,
      error: "Metadata rilis resmi Forma dari GitHub tidak valid.",
    };
    return latestCache;
  }

  const tag = releaseTag(data?.tag_name);
  if (!tag) {
    latestCache = {
      at: now,
      version: latestCache.version,
      tag: latestCache.tag,
      error: "GitHub mengembalikan tag rilis Forma yang tidak valid.",
    };
    return latestCache;
  }

  latestCache = {
    at: now,
    version: tag.slice(1),
    tag,
    error: "",
  };
  return latestCache;
}

function buildStatus(local, latest, loadedVersion) {
  const updateAvailable = Boolean(
    latest.version && local.version && compareVersions(latest.version, local.version) > 0,
  );
  const loadedOutdated = Boolean(
    local.version &&
      (!loadedVersion ||
        loadedVersion === "unknown" ||
        compareVersions(local.version, loadedVersion) !== 0),
  );
  return {
    package: PACKAGE_NAME,
    installed: local.installed,
    version: local.version,
    name: local.name,
    license: local.license,
    files: local.files,
    latest: latest.version || "",
    latestError: latest.error || "",
    updateAvailable,
    restartRequired: loadedOutdated,
    loadedVersion: loadedVersion || "",
    checkedAt: latest.version ? new Date().toISOString() : "",
    source: "github",
    repository: REPOSITORY_URL,
    releases: RELEASES_URL,
    releaseUrl: latest.tag ? `${RELEASES_URL}/tag/${latest.tag}` : "",
  };
}

export async function getFormaEngineStatus({ force = false, loadedVersion = "" } = {}) {
  const [local, latest] = await Promise.all([
    readLocalEngine(),
    fetchLatestRelease({ force }),
  ]);
  return buildStatus(local, latest, loadedVersion);
}

async function downloadRelease(version, temp, onProgress = null) {
  let parsed;
  try {
    parsed = new URL(`${CODELOAD_URL}/v${version}`);
  } catch {
    throw updaterError("URL arsip rilis Forma tidak valid.", 502, "forma_download");
  }
  if (
    parsed.protocol !== "https:" ||
    parsed.hostname !== "codeload.github.com" ||
    !parsed.pathname.startsWith(`/${REPOSITORY}/tar.gz/refs/tags/v`)
  ) {
    throw updaterError("Sumber arsip Forma bukan rilis GitHub resmi.", 502, "forma_download");
  }

  let response;
  try {
    response = await fetch(parsed, {
      headers: { "user-agent": "Devill-Studio" },
      signal: AbortSignal.timeout(60000),
    });
  } catch (error) {
    throw updaterError(`Gagal mengunduh rilis Forma dari GitHub: ${error.message}`, 502, "forma_download");
  }
  if (!response.ok) {
    throw updaterError(`Gagal mengunduh rilis Forma (HTTP ${response.status}).`, 502, "forma_download");
  }
  let finalUrl;
  try {
    finalUrl = new URL(response.url);
  } catch {
    throw updaterError("URL unduhan rilis Forma tidak valid.", 502, "forma_download");
  }
  if (!["codeload.github.com", "objects.githubusercontent.com"].includes(finalUrl.hostname)) {
    throw updaterError("Unduhan rilis Forma dialihkan ke sumber non-GitHub.", 502, "forma_download");
  }

  const declared = Number(response.headers.get("content-length") || 0);
  if (Number.isFinite(declared) && declared > MAX_DOWNLOAD) {
    throw updaterError("Arsip rilis Forma melebihi batas ukuran.", 502, "forma_download");
  }

  const total = Number.isFinite(declared) && declared > 0 ? declared : 0;
  let received = 0;
  let lastReport = 0;
  const startedAt = Date.now();
  const reportDownload = (force = false) => {
    const now = Date.now();
    if (!force && now - lastReport < 120) return;
    lastReport = now;
    const elapsedSeconds = Math.max(0.001, (now - startedAt) / 1000);
    const bytesPerSecond = Math.round(received / elapsedSeconds);
    const etaSeconds =
      total > received && bytesPerSecond > 0
        ? Math.max(1, Math.ceil((total - received) / bytesPerSecond))
        : null;
    reportProgress(onProgress, {
      phase: "download",
      received,
      total,
      percent: total ? Math.min(99, Math.round((received / total) * 1000) / 10) : null,
      bytesPerSecond,
      etaSeconds,
      elapsedMs: now - startedAt,
    });
  };
  reportDownload(true);

  const chunks = [];
  try {
    if (response.body) {
      const reader = response.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!value?.byteLength) continue;
        received += value.byteLength;
        if (received > MAX_DOWNLOAD) {
          await reader.cancel().catch(() => {});
          throw updaterError("Arsip rilis Forma melebihi batas ukuran.", 502, "forma_download");
        }
        chunks.push(Buffer.from(value));
        reportDownload();
      }
    } else {
      const buffer = Buffer.from(await response.arrayBuffer());
      received = buffer.length;
      if (received > MAX_DOWNLOAD) {
        throw updaterError("Arsip rilis Forma melebihi batas ukuran.", 502, "forma_download");
      }
      chunks.push(buffer);
    }
  } catch (error) {
    if (error?.code) throw error;
    throw updaterError(`Gagal mengunduh rilis Forma dari GitHub: ${error.message}`, 502, "forma_download");
  }
  reportDownload(true);

  const bytes = Buffer.concat(chunks, received);
  if (!bytes.length) throw updaterError("Arsip rilis Forma yang diunduh kosong.", 502, "forma_download");
  if (bytes.length > MAX_DOWNLOAD) {
    throw updaterError("Arsip rilis Forma melebihi batas ukuran.", 502, "forma_download");
  }

  reportProgress(onProgress, { phase: "extract", percent: null });
  const archive = join(temp, `forma-${version}.tar.gz`);
  await writeFile(archive, bytes);
  try {
    await execFileAsync("tar", ["-xzf", archive, "-C", temp], {
      timeout: 60000,
      windowsHide: true,
      maxBuffer: 1024 * 1024,
    });
  } catch (error) {
    throw updaterError(
      `Gagal mengekstrak rilis Forma: ${error.message}. Pastikan perintah tar tersedia.`,
      502,
      "forma_extract",
    );
  }

  const entries = await readdir(temp, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const candidate = join(temp, entry.name);
    if (await exists(join(candidate, "package.json"))) return candidate;
  }
  if (await exists(join(temp, "package.json"))) return temp;
  throw updaterError("Arsip rilis Forma tidak memiliki package.json.", 502, "forma_invalid");
}

async function readPackageVersion(directory) {
  let pkg;
  try {
    pkg = JSON.parse(await readFile(join(directory, "package.json"), "utf8"));
  } catch {
    throw updaterError("Paket Forma tidak memiliki package.json.", 502, "forma_invalid");
  }
  if (pkg.name !== PACKAGE_NAME || !VERSION_PATTERN.test(String(pkg.version || ""))) {
    throw updaterError("Identitas paket Forma tidak valid.", 502, "forma_invalid");
  }
  const required = ["lib/index.mjs", "bin/forma.mjs", "wasm/forma.wasm", "LICENSE"];
  for (const file of required) {
    if (!(await exists(join(directory, file)))) {
      throw updaterError(`Paket Forma tidak lengkap: ${file} tidak ditemukan.`, 502, "forma_invalid");
    }
  }
  return pkg;
}

export async function installFormaEngine({ loadedVersion = "", onProgress = null } = {}) {
  if (installInFlight) {
    throw updaterError("Instalasi Forma lain sedang berjalan.", 409, "forma_busy");
  }
  installInFlight = true;
  try {
    return await installFormaEngineLocked({ loadedVersion, onProgress });
  } finally {
    installInFlight = false;
  }
}

async function installFormaEngineLocked({ loadedVersion = "", onProgress = null } = {}) {
  reportProgress(onProgress, { phase: "check", percent: null });
  const status = await getFormaEngineStatus({ force: true, loadedVersion });
  if (!status.latest) {
    throw updaterError(
      status.latestError || "Rilis resmi Forma di GitHub tidak dapat ditentukan.",
      502,
      "forma_release",
    );
  }
  if (status.installed && compareVersions(status.latest, status.version) <= 0) {
    reportProgress(onProgress, { phase: "done", percent: 100 });
    return {
      ...status,
      ok: true,
      changed: false,
      message: "Forma sudah memakai versi rilis terbaru dari GitHub.",
    };
  }

  const version = status.latest;
  await mkdir(DATA_DIR, { recursive: true });
  const temp = await mkdtemp(join(DATA_DIR, "forma-install-"));
  let backup = "";
  try {
    const packageDir = await downloadRelease(version, temp, onProgress);
    reportProgress(onProgress, { phase: "verify", percent: null });
    const pkg = await readPackageVersion(packageDir);
    if (pkg.version !== version) {
      throw updaterError(
        `Versi arsip rilis Forma tidak sesuai (${pkg.version || "?"}, diharapkan ${version}).`,
        502,
        "forma_invalid",
      );
    }

    const targetExists = await exists(FORMA_DIR);
    if (targetExists) {
      reportProgress(onProgress, { phase: "backup", percent: null });
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      backup = join(DATA_DIR, "backups", `forma-${status.version || "unknown"}-${stamp}`);
      await mkdir(dirname(backup), { recursive: true });
      try {
        await rename(FORMA_DIR, backup);
      } catch (error) {
        throw updaterError(
          `Gagal mencadangkan engine Forma: ${error.message}. Tidak ada file yang diganti.`,
          500,
          "forma_backup",
        );
      }
    }

    reportProgress(onProgress, { phase: "install", percent: null });
    try {
      await cp(packageDir, FORMA_DIR, { recursive: true, force: true });
    } catch (error) {
      await rm(FORMA_DIR, { recursive: true, force: true }).catch(() => {});
      if (backup) await rename(backup, FORMA_DIR).catch(() => {});
      throw updaterError(`Gagal memasang Forma: ${error.message}`, 500, "forma_install");
    }

    reportProgress(onProgress, { phase: "verify", percent: null });
    const next = await getFormaEngineStatus({ loadedVersion });
    reportProgress(onProgress, { phase: "done", percent: 100 });
    return {
      ...next,
      ok: true,
      changed: true,
      previousVersion: status.version,
      backup,
      message: status.installed
        ? `Forma diperbarui dari ${status.version || "versi lama"} ke ${version} dari GitHub.`
        : `Forma ${version} berhasil dipasang dari GitHub.`,
    };
  } finally {
    await rm(temp, { recursive: true, force: true }).catch(() => {});
  }
}
