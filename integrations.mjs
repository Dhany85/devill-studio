import { access, copyFile, mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import { statSync } from "node:fs";
import { spawn } from "node:child_process";
import { homedir } from "node:os";
import { basename, dirname, join } from "node:path";
import { performance } from "node:perf_hooks";

const home = homedir();
const isWindows = process.platform === "win32";

function envPath(name) {
  return process.env[name] || "";
}

function localAppData() {
  return envPath("LOCALAPPDATA") || join(home, "AppData", "Local");
}

function appData() {
  return envPath("APPDATA") || join(home, "AppData", "Roaming");
}

function programFiles() {
  return envPath("PROGRAMFILES") || "C:\\Program Files";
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

function findOnPath(commands) {
  const dirs = (process.env.PATH || "").split(isWindows ? ";" : ":").filter(Boolean);
  const exts = isWindows
    ? (process.env.PATHEXT || ".EXE;.CMD;.BAT;.COM").split(";").filter(Boolean)
    : [""];
  for (const command of commands) {
    for (const dir of dirs) {
      const direct = join(dir, command);
      for (const ext of exts) {
        const candidate = isWindows ? `${direct}${ext}` : direct;
        // Synchronous stat keeps detection cheap for the handful of commands we probe.
        try {
          if (statSync(candidate).isFile()) return candidate;
        } catch {
          // Try the next candidate.
        }
        if (!isWindows) break;
      }
    }
  }
  return null;
}

function commandPath(commands) {
  return findOnPath(commands);
}

export function tomlString(value) {
  let output = '"';
  for (const character of String(value)) {
    const code = character.codePointAt(0);
    if (character === "\\") output += "\\\\";
    else if (character === '"') output += '\\"';
    else if (character === "\n") output += "\\n";
    else if (character === "\r") output += "\\r";
    else if (character === "\t") output += "\\t";
    else if (code < 0x20 || code === 0x7f) output += `\\u${code.toString(16).padStart(4, "0")}`;
    else output += character;
  }
  return `${output}"`;
}

function snippetFor(client, mode, mcp) {
  const spec = mode === "npx" ? mcp.npx : mcp.local;
  const command = spec.command;
  const args = spec.args;

  if (client.configType === "opencode") {
    return JSON.stringify(
      {
        mcp: {
          servers: {
            [mcp.name]: {
              type: "local",
              command: [command, ...args],
            },
          },
        },
      },
      null,
      2,
    );
  }
  if (client.configType === "vscode") {
    return JSON.stringify(
      {
        servers: {
          [mcp.name]: {
            type: "stdio",
            command,
            args,
          },
        },
      },
      null,
      2,
    );
  }
  if (client.configType === "zed") {
    return JSON.stringify(
      {
        context_servers: {
          [mcp.name]: {
            command: { path: command, args },
          },
        },
      },
      null,
      2,
    );
  }
  if (client.configType === "codex") {
    return [
      `[mcp_servers.${mcp.name}]`,
      `command = ${tomlString(command)}`,
      `args = [${args.map(tomlString).join(", ")}]`,
      "startup_timeout_sec = 60",
    ].join("\n");
  }
  return JSON.stringify(
    {
      mcpServers: {
        [mcp.name]: { command, args },
      },
    },
    null,
    2,
  );
}

function jsonSection(client, mcp, mode) {
  const spec = mode === "npx" ? mcp.npx : mcp.local;
  if (client.configType === "opencode") {
    return {
      root: ["mcp", "servers"],
      entry: { type: "local", command: [spec.command, ...spec.args] },
    };
  }
  if (client.configType === "vscode") {
    return {
      root: ["servers"],
      entry: { type: "stdio", command: spec.command, args: spec.args },
    };
  }
  return {
    root: ["mcpServers"],
    entry: { command: spec.command, args: spec.args },
  };
}

function getEntry(config, client, mcpName) {
  if (client.configType === "opencode") return config?.mcp?.servers?.[mcpName];
  if (client.configType === "vscode") return config?.servers?.[mcpName];
  if (client.configType === "zed") return config?.context_servers?.[mcpName];
  return config?.mcpServers?.[mcpName];
}

function entryMode(entry, mcp) {
  if (!entry) return null;
  const commandValue = Array.isArray(entry.command) ? entry.command.join(" ") : entry.command;
  const path = entry.command?.path || "";
  const text = `${commandValue || ""} ${path} ${(entry.args || []).join(" ")}`;
  if (text.includes("forma-3d-mcp")) return "npx";
  if (text.includes("forma-mcp.mjs") || text.includes("forma-mcp")) return "local";
  return "custom";
}

function codexRegistered(text, mcpName) {
  return new RegExp(`^\\s*\\[mcp_servers\\.${escapeRegExp(mcpName)}\\]`, "m").test(text);
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function codexMode(text) {
  if (text.includes("forma-3d-mcp")) return "npx";
  if (text.includes("forma-mcp.mjs") || text.includes("forma-mcp")) return "local";
  return "custom";
}

function clientDefinitions(mcp) {
  return [
    {
      id: "opencode",
      name: "OpenCode",
      kind: "cli+desktop",
      commands: ["opencode"],
      appPaths: [
        join(localAppData(), "Programs", "ai.opencode.desktop", "OpenCode.exe"),
        join(localAppData(), "Programs", "opencode", "OpenCode.exe"),
      ],
      configPath: join(home, ".config", "opencode", "opencode.json"),
      configType: "opencode",
      install: true,
    },
    {
      id: "claude-code",
      name: "Claude Code",
      kind: "cli",
      commands: ["claude"],
      appPaths: [],
      configPath: join(home, ".claude.json"),
      configType: "standard",
      install: true,
    },
    {
      id: "claude-desktop",
      name: "Claude Desktop",
      kind: "desktop",
      commands: [],
      appPaths: [
        join(localAppData(), "AnthropicClaude", "claude.exe"),
        join(localAppData(), "Programs", "Claude", "Claude.exe"),
        join(programFiles(), "Claude", "Claude.exe"),
      ],
      configPath: join(appData(), "Claude", "claude_desktop_config.json"),
      configType: "standard",
      install: true,
    },
    {
      id: "codex",
      name: "Codex",
      kind: "cli+desktop",
      commands: ["codex"],
      appPaths: [
        join(localAppData(), "Programs", "Codex", "Codex.exe"),
        join(localAppData(), "Programs", "codex", "Codex.exe"),
        join(programFiles(), "Codex", "Codex.exe"),
      ],
      configPath: join(home, ".codex", "config.toml"),
      dataPrefixes: [
        { dir: join(localAppData(), "Packages"), prefix: "OpenAI.Codex_" },
        { dir: join(localAppData(), "Programs"), prefix: "Codex" },
      ],
      configType: "codex",
      install: true,
    },
    {
      id: "antigravity",
      name: "Antigravity",
      kind: "desktop",
      commands: ["agy", "antigravity"],
      appPaths: [
        join(localAppData(), "Programs", "Antigravity IDE", "Antigravity IDE.exe"),
        join(localAppData(), "Programs", "Antigravity", "Antigravity.exe"),
        join(programFiles(), "Antigravity", "Antigravity.exe"),
      ],
      dataPaths: [join(home, ".gemini", "antigravity"), join(home, ".gemini", "config")],
      configPath: join(home, ".gemini", "config", "mcp_config.json"),
      configType: "standard",
      install: true,
    },
    {
      id: "cursor",
      name: "Cursor",
      kind: "desktop",
      commands: ["cursor"],
      appPaths: [
        join(localAppData(), "Programs", "cursor", "Cursor.exe"),
        join(localAppData(), "Programs", "Cursor", "Cursor.exe"),
        join(programFiles(), "Cursor", "Cursor.exe"),
      ],
      configPath: join(home, ".cursor", "mcp.json"),
      configType: "standard",
      install: true,
    },
    {
      id: "vscode",
      name: "VS Code",
      kind: "cli+desktop",
      commands: ["code"],
      appPaths: [
        join(localAppData(), "Programs", "Microsoft VS Code", "Code.exe"),
        join(programFiles(), "Microsoft VS Code", "Code.exe"),
      ],
      configPath: join(appData(), "Code", "User", "mcp.json"),
      configType: "vscode",
      install: true,
    },
    {
      id: "windsurf",
      name: "Windsurf",
      kind: "desktop",
      commands: ["windsurf"],
      appPaths: [
        join(localAppData(), "Programs", "Windsurf", "Windsurf.exe"),
        join(localAppData(), "Programs", "windsurf", "Windsurf.exe"),
      ],
      configPath: join(home, ".codeium", "windsurf", "mcp_config.json"),
      configType: "standard",
      install: true,
    },
    {
      id: "gemini-cli",
      name: "Gemini CLI",
      kind: "cli",
      commands: ["gemini"],
      appPaths: [],
      configPath: join(home, ".gemini", "settings.json"),
      configType: "standard",
      install: true,
    },
    {
      id: "qwen",
      name: "Qwen Code",
      kind: "cli",
      commands: ["qwen"],
      appPaths: [],
      configPath: join(home, ".qwen", "settings.json"),
      configType: "standard",
      install: true,
    },
    {
      id: "kiro",
      name: "Kiro",
      kind: "desktop",
      commands: ["kiro"],
      appPaths: [
        join(localAppData(), "Programs", "Kiro", "Kiro.exe"),
        join(programFiles(), "Kiro", "Kiro.exe"),
      ],
      configPath: join(home, ".kiro", "settings", "mcp.json"),
      configType: "standard",
      install: true,
    },
    {
      id: "zed",
      name: "Zed",
      kind: "desktop",
      commands: ["zed"],
      appPaths: [
        join(localAppData(), "Programs", "Zed", "Zed.exe"),
        join(programFiles(), "Zed", "Zed.exe"),
      ],
      configPath: join(appData(), "Zed", "settings.json"),
      configType: "zed",
      install: false,
    },
  ].map((client) => ({
    ...client,
    snippet: {
      local: snippetFor(client, "local", mcp),
      npx: snippetFor(client, "npx", mcp),
    },
  }));
}

const versionCache = new Map();

async function commandVersion(command) {
  const cached = versionCache.get(command);
  if (cached && Date.now() - cached.at < 5 * 60 * 1000) return cached.value;
  const value = await new Promise((resolve) => {
    const script = isWindows && /\.(cmd|bat|ps1)$/i.test(command);
    let child;
    try {
      child = script
        ? spawn(process.env.ComSpec || "cmd.exe", ["/d", "/s", "/c", `"${command}" --version`], {
            windowsHide: true,
            stdio: ["ignore", "pipe", "ignore"],
          })
        : spawn(command, ["--version"], {
            windowsHide: true,
            stdio: ["ignore", "pipe", "ignore"],
          });
    } catch {
      resolve("");
      return;
    }
    let output = "";
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    };
    const timer = setTimeout(() => {
      try {
        child.kill();
      } catch {
        // Ignore.
      }
      finish("");
    }, 2500);
    child.stdout?.on("data", (chunk) => {
      if (output.length < 64 * 1024) output += chunk;
    });
    child.on("error", () => finish(""));
    child.on("close", () => finish(cleanVersion(output)));
  });
  versionCache.set(command, { at: Date.now(), value });
  return value;
}

function cleanVersion(value) {
  const first = String(value).split(/\r?\n/).map((line) => line.trim()).find(Boolean) || "";
  const match = first.match(/\d+\.\d+(?:\.\d+)?(?:[-+][\w.]+)?/);
  return match ? match[0] : "";
}

export function mcpDefinition(root, version) {
  return {
    name: "forma",
    version,
    tools: ["eval", "inspect", "tx", "export"],
    local: {
      command: process.execPath,
      args: [join(root, "forma", "bin", "forma-mcp.mjs")],
    },
    npx: isWindows
      ? { command: "cmd.exe", args: ["/c", "npx", "-y", "-p", "forma-3d", "forma-3d-mcp"] }
      : { command: "npx", args: ["-y", "-p", "forma-3d", "forma-3d-mcp"] },
  };
}

async function readConfig(client) {
  if (client.configType === "codex") {
    const text = await readText(client.configPath);
    return { kind: "toml", text };
  }
  const text = await readText(client.configPath);
  if (!text.trim()) return { kind: "json", value: {} };
  try {
    return { kind: "json", value: JSON.parse(text) };
  } catch {
    return { kind: "json", value: null, invalid: true };
  }
}

async function findPrefixedDir(entry) {
  try {
    const names = await readdir(entry.dir);
    const name = names.find((value) => value.startsWith(entry.prefix));
    return name ? join(entry.dir, name) : null;
  } catch {
    return null;
  }
}

async function detectClient(client, mcp) {
  const cliPath = commandPath(client.commands);
  const appPath = (await Promise.all(client.appPaths.map(async (path) => ((await exists(path)) ? path : null)))).find(Boolean) || null;
  const dataPath = (
    await Promise.all([
      ...(client.dataPaths || []).map(async (path) => ((await exists(path)) ? path : null)),
      ...(client.dataPrefixes || []).map((entry) => findPrefixedDir(entry)),
    ])
  ).find(Boolean) || null;
  const configExists = await exists(client.configPath);
  const detected = Boolean(cliPath || appPath || dataPath || configExists);
  if (!detected) return null;

  const config = await readConfig(client);
  let registered = false;
  let registeredMode = null;

  if (client.configType === "codex") {
    registered = codexRegistered(config.text, mcp.name);
    if (registered) registeredMode = codexMode(config.text);
  } else if (config.value) {
    const entry = getEntry(config.value, client, mcp.name);
    registered = Boolean(entry);
    if (entry) registeredMode = entryMode(entry, mcp);
  }

  let version = "";
  if (cliPath && client.kind !== "desktop") version = await commandVersion(cliPath);

  return {
    id: client.id,
    name: client.name,
    kind: client.kind,
    cliPath,
    appPath,
    dataPath,
    version: version || "",
    configPath: client.configPath,
    configExists,
    configType: client.configType,
    configInvalid: Boolean(config.invalid),
    install: Boolean(client.install),
    registered,
    registeredMode,
    snippet: client.snippet,
  };
}

let integrationsCache = { at: 0, key: "", value: null };

export async function detectIntegrations({ root, version, force = false }) {
  const key = `${root}|${version}`;
  if (!force && integrationsCache.value && integrationsCache.key === key && Date.now() - integrationsCache.at < 30000) {
    return integrationsCache.value;
  }
  const mcp = mcpDefinition(root, version);
  mcp.local.available = await exists(join(root, "forma", "bin", "forma-mcp.mjs"));
  const detected = await Promise.all(clientDefinitions(mcp).map((client) => detectClient(client, mcp)));
  const value = {
    mcp,
    clients: detected.filter(Boolean),
    platform: process.platform,
    node: process.version,
  };
  integrationsCache = { at: Date.now(), key, value };
  return value;
}

function getTarget(client, mcp, mode) {
  return jsonSection(client, mcp, mode);
}

function getNested(root, keys) {
  let cursor = root;
  for (const key of keys) {
    if (!cursor[key] || typeof cursor[key] !== "object") cursor[key] = {};
    cursor = cursor[key];
  }
  return cursor;
}

function removeNested(root, keys, name) {
  let cursor = root;
  for (const key of keys) {
    if (!cursor[key] || typeof cursor[key] !== "object") return false;
    cursor = cursor[key];
  }
  if (!Object.hasOwn(cursor, name)) return false;
  delete cursor[name];
  return true;
}

async function backup(file) {
  if (!(await exists(file))) return "";
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const target = `${file}.bak-forma-${stamp}`;
  await copyFile(file, target);
  return target;
}

async function writeFileAtomic(file, text) {
  await mkdir(dirname(file), { recursive: true });
  const temp = `${file}.tmp-${process.pid}-${Date.now()}`;
  await writeFile(temp, text);
  await rename(temp, file);
}

async function writeJsonConfig(file, value) {
  await mkdir(dirname(file), { recursive: true });
  await backup(file);
  await writeFileAtomic(file, `${JSON.stringify(value, null, 2)}\n`);
}

function codexBlock(mcp, mode) {
  const spec = mode === "npx" ? mcp.npx : mcp.local;
  return [
    `[mcp_servers.${mcp.name}]`,
    `command = ${tomlString(spec.command)}`,
    `args = [${spec.args.map(tomlString).join(", ")}]`,
    "startup_timeout_sec = 60",
    "",
  ].join("\n");
}

function removeCodexBlock(text, mcpName) {
  const name = escapeRegExp(mcpName);
  const pattern = new RegExp(`(^|\\n)\\s*\\[mcp_servers\\.${name}\\]\\s*\\n[\\s\\S]*?(?=\\n\\s*\\[|$)`);
  return text.replace(pattern, "$1").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

export async function installClient({ root, version, id, mode }) {
  const mcp = mcpDefinition(root, version);
  const client = clientDefinitions(mcp).find((entry) => entry.id === id);
  if (!client) throw new Error("Unknown client.");
  if (!client.install) throw new Error(`${client.name} membutuhkan konfigurasi manual.`);
  const safeMode = mode === "npx" ? "npx" : "local";

  if (client.configType === "codex") {
    const text = await readText(client.configPath);
    await mkdir(dirname(client.configPath), { recursive: true });
    const backupPath = await backup(client.configPath);
    const cleaned = text ? removeCodexBlock(text, mcp.name) : "";
    const next = `${cleaned}${cleaned ? "\n" : ""}${codexBlock(mcp, safeMode)}`;
    await writeFileAtomic(client.configPath, next);
    integrationsCache.value = null;
    return { id, mode: safeMode, path: client.configPath, backup: backupPath };
  }

  const current = await readConfig(client);
  if (current.invalid) throw new Error(`Config ${basename(client.configPath)} bukan JSON yang valid.`);
  const config = current.value || {};
  const target = getTarget(client, mcp, safeMode);
  const parent = getNested(config, target.root);
  parent[mcp.name] = target.entry;
  await writeJsonConfig(client.configPath, config);
  integrationsCache.value = null;
  return { id, mode: safeMode, path: client.configPath };
}

export async function removeClient({ root, version, id }) {
  const mcp = mcpDefinition(root, version);
  const client = clientDefinitions(mcp).find((entry) => entry.id === id);
  if (!client) throw new Error("Unknown client.");
  if (!client.install) throw new Error(`${client.name} membutuhkan konfigurasi manual.`);

  if (client.configType === "codex") {
    if (!(await exists(client.configPath))) return { id, removed: false };
    const text = await readText(client.configPath);
    if (!codexRegistered(text, mcp.name)) return { id, removed: false };
    await backup(client.configPath);
    await writeFileAtomic(client.configPath, removeCodexBlock(text, mcp.name));
    integrationsCache.value = null;
    return { id, removed: true };
  }

  const current = await readConfig(client);
  if (current.invalid) throw new Error(`Config ${basename(client.configPath)} bukan JSON yang valid.`);
  const config = current.value || {};
  const target = getTarget(client, mcp, "local");
  const removed = removeNested(config, target.root, mcp.name);
  if (!removed) return { id, removed: false };
  await writeJsonConfig(client.configPath, config);
  integrationsCache.value = null;
  return { id, removed: true };
}

export async function testMcpServer({ root }) {
  const script = join(root, "forma", "bin", "forma-mcp.mjs");
  if (!(await exists(script))) throw new Error("forma/bin/forma-mcp.mjs tidak ditemukan.");
  const started = performance.now();

  return await new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [script], {
      cwd: root,
      windowsHide: true,
      stdio: ["pipe", "pipe", "pipe"],
    });
    let buffer = "";
    let stderr = "";
    let settled = false;
    let serverInfo = null;
    let protocolVersion = null;
    let tools = [];

    const finish = (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (!child.killed) child.kill();
      if (error) reject(error);
      else resolve({
        serverInfo,
        protocolVersion,
        tools,
        elapsed: Math.round(performance.now() - started),
      });
    };

    const timer = setTimeout(() => finish(new Error("MCP server tidak merespons dalam 12 detik.")), 12000);

    const handleMessage = (message) => {
      if (message.id === 1) {
        serverInfo = message.result?.serverInfo || null;
        protocolVersion = message.result?.protocolVersion || null;
      }
      if (message.id === 2) {
        tools = (message.result?.tools || []).map((tool) => tool.name).filter(Boolean);
        finish();
      }
    };

    child.stdout.on("data", (chunk) => {
      buffer += chunk.toString();
      let index = buffer.indexOf("\n");
      while (index >= 0) {
        const line = buffer.slice(0, index).trim();
        buffer = buffer.slice(index + 1);
        if (line) {
          try {
            handleMessage(JSON.parse(line));
          } catch {
            // Ignore non-JSON startup noise.
          }
        }
        index = buffer.indexOf("\n");
      }
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.stdin.on("error", (error) => {
      finish(new Error(error.message || "MCP server tidak menerima input."));
    });
    child.on("error", (error) => finish(error));
    child.on("close", (code) => {
      if (!settled) finish(new Error(stderr.trim() || `MCP server berhenti dengan kode ${code}.`));
    });

    const send = (message) => {
      try {
        child.stdin.write(`${JSON.stringify(message)}\n`);
      } catch (error) {
        finish(error);
      }
    };
    send({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2024-11-05",
        capabilities: {},
        clientInfo: { name: "devill-studio", version: "1.0.0" },
      },
    });
    send({ jsonrpc: "2.0", method: "notifications/initialized", params: {} });
    send({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} });
  });
}
