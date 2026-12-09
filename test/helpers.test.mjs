import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import vm from "node:vm";
import { tomlString } from "../integrations.mjs";
import { compareVersions } from "../forma-updater.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));

test("tomlString escapes quotes, backslashes, newlines and control characters", () => {
  assert.equal(tomlString("plain"), '"plain"');
  assert.equal(tomlString('a"b'), '"a\\"b"');
  assert.equal(tomlString("a\\b"), '"a\\\\b"');
  assert.equal(tomlString("a\nb"), '"a\\nb"');
  assert.equal(tomlString("a\rb\tc"), '"a\\rb\\tc"');
  assert.equal(tomlString("\u0001"), '"\\u0001"');
  assert.equal(tomlString("C:\\Program Files\\Forma"), '"C:\\\\Program Files\\\\Forma"');
});

test("forma releases compare by semantic version", () => {
  assert.equal(compareVersions("v0.4.6", "0.4.6"), 0);
  assert.equal(compareVersions("0.4.6", "0.4.5"), 1);
  assert.equal(compareVersions("0.4.9", "0.5.0"), -1);
  assert.equal(compareVersions("1.0.0", "1.0.0-rc.1"), 1);
  assert.equal(compareVersions("1.0.0-beta.10", "1.0.0-beta.2"), 1);
  assert.equal(compareVersions("not-a-version", "1.0.0"), 0);
});

test("forma engine install and update use only the official GitHub release", async () => {
  const updater = await readFile(join(ROOT, "forma-updater.mjs"), "utf8");
  assert.match(updater, /wrong-nebula\/forma/);
  assert.match(updater, /api\.github\.com\/repos\/\$\{REPOSITORY\}\/releases\/latest/);
  assert.match(updater, /codeload\.github\.com\/\$\{REPOSITORY\}\/tar\.gz\/refs\/tags/);
  assert.doesNotMatch(updater, /registry\.npmjs\.org|npm-cli\.js|npm install/);

  const html = await readFile(join(ROOT, "public", "settings.html"), "utf8");
  assert.match(html, /data-settings-tab="forma"/);
  assert.match(html, /data-settings-group="forma"/);
  assert.match(html, /id="engineCurrent"/);
  assert.match(html, /id="engineLatest"/);
  assert.match(html, /id="engineCheck"/);
  assert.match(html, /id="engineInstall"/);
  assert.match(html, /id="engineUpdate"/);
  assert.match(html, /id="engineProgress"/);
  assert.match(html, /id="engineProgressTrack"[^>]*role="progressbar"/);
  assert.match(html, /https:\/\/github\.com\/wrong-nebula\/forma\/releases/);

  const shell = await readFile(join(ROOT, "public", "index.html"), "utf8");
  assert.match(shell, /data-settings-embed-tab="forma"/);

  const script = await readFile(join(ROOT, "public", "settings.js"), "utf8");
  assert.match(script, /\/api\/forma\/status/);
  assert.match(script, /\/api\/forma\/install/);
  assert.match(script, /startEngineAutoCheck/);
  assert.match(script, /engineGithubSource/);
  assert.match(script, /async function readNdjson/);
  assert.match(script, /accept: "application\/x-ndjson"/);
  assert.match(script, /function renderEngineProgress/);
  assert.match(script, /enginePhaseDownload/);
  assert.match(script, /engineInstallConfirmUnknown/);
  assert.match(script, /canInstall = Boolean\(engine && !engine\.installed\)/);
  assert.match(script, /bytesPerSecond/);
  assert.match(script, /function formatDuration/);
  assert.match(updater, /onProgress/);
  assert.match(updater, /phase: "download"/);
  assert.match(updater, /bytesPerSecond/);
  assert.match(updater, /etaSeconds/);
  assert.match(updater, /received/);

  const server = await readFile(join(ROOT, "server.mjs"), "utf8");
  assert.match(server, /url\.pathname === "\/api\/forma\/status"/);
  assert.match(server, /url\.pathname === "\/api\/forma\/install"/);
  assert.match(server, /installFormaEngine\(\{\s*loadedVersion: engineVersion,\s*onProgress:/);
  assert.match(server, /application\/x-ndjson/);
});

test("pages start in Indonesian", async () => {
  for (const page of ["index.html", "chat.html", "settings.html", "gallery.html"]) {
    const html = await readFile(join(ROOT, "public", page), "utf8");
    assert.match(html, /<html lang="id">/, `${page} should default to Indonesian`);
    const active = [...html.matchAll(/<button class="lang-btn active"[^>]*data-lang="(\w+)"/g)].map((match) => match[1]);
    assert.ok(active.length > 0, `${page} should mark a default language`);
    assert.deepEqual([...new Set(active)], ["id"], `${page} should mark Indonesian active before scripts run`);
  }
});

test("restricted chat agents deny every tool", async () => {
  for (const agent of ["forma-confirm.md", "forma-code.md"]) {
    const text = await readFile(join(ROOT, ".opencode", "agents", agent), "utf8");
    assert.match(text, /action: "\*"/);
    assert.match(text, /resource: "\*"/);
    assert.match(text, /effect: deny/);
  }
});

test("studio editor exposes wrap and quick reference controls", async () => {
  const html = await readFile(join(ROOT, "public", "index.html"), "utf8");
  assert.match(html, /<h2 id="editorTitle">Devill-Pipe<\/h2>/);
  assert.match(html, /id="wrapBtn"[^>]*aria-pressed="false"/);
  assert.match(html, /id="editorRef"/);
  assert.match(html, /data-snippet="box\(4, 2, 0\.4\)"/);
});

test("studio card switches between Devill-Pipe and the embedded chat", async () => {
  const html = await readFile(join(ROOT, "public", "index.html"), "utf8");
  assert.match(html, /class="pane-switch" role="tablist"/);
  assert.match(html, /id="panePipe"[^>]*data-pane="pipe"/);
  assert.match(html, /id="paneChat"[^>]*data-pane="chat"/);
  assert.match(html, /id="pipePane" class="pipe-pane"/);
  assert.match(html, /id="chatPane" class="studio-chat"/);
  assert.match(html, /id="scPrompt"/);
  assert.match(html, /id="scRoute"/);
  assert.doesNotMatch(html, /id="scProvider"/);
  assert.match(html, /id="providerChip"/);
  assert.match(html, /id="scWelcome" class="sc-welcome"/);
  assert.match(html, /class="sc-welcome-title" data-sc-i18n="welcomeTitle">Apa yang ingin Anda buat\?</);
  assert.match(html, /id="scRoute"[^>]*aria-haspopup="listbox"/);
  assert.match(html, /class="sc-select-menu" role="listbox"/);
  assert.match(html, /id="scUpload"/);
  assert.match(html, /id="scFiles"[^>]*multiple/);
  assert.match(html, /id="scAttachments"/);
  assert.doesNotMatch(html, /id="scEmpty"/);
  assert.doesNotMatch(html, /data-sc-prompt=/);
  assert.match(html, /<script defer src="\/app\.js"><\/script>\s*<script defer src="\/studio-chat\.js"><\/script>/);
  assert.doesNotMatch(html, /id="chatLink"/);

  const script = await readFile(join(ROOT, "public", "studio-chat.js"), "utf8");
  assert.match(script, /const STORAGE_PANE = "devill-studio-pane-v1";/);
  assert.match(script, /\/api\/chat\/send/);
  assert.match(script, /applyChatScript/);
  assert.match(script, /window\.devillStudio/);
  assert.match(script, /function populateRoute/);
  assert.match(script, /function updateProviderHead/);
  assert.match(script, /ChatCore\.createSelectUi\("sc-select"\)/);
  assert.match(script, /setSelectOptions/);
  assert.match(script, /function uploadFiles/);
  assert.match(script, /\/api\/chat\/upload/);
  assert.match(script, /attachments: outgoing\.map/);
  assert.match(script, /welcomeTitle: "Apa yang ingin Anda buat\?"/);
});

test("full chat mirrors the studio provider, dropdown, and attachment controls", async () => {
  const html = await readFile(join(ROOT, "public", "chat.html"), "utf8");
  assert.match(html, /id="providerChip"/);
  assert.match(html, /id="routeSelect"[^>]*aria-haspopup="listbox"/);
  assert.doesNotMatch(html, /id="backendSwitch"/);
  assert.doesNotMatch(html, /id="directProviderSelect"/);
  assert.match(html, /id="modelSelect"[^>]*aria-haspopup="listbox"/);
  assert.match(html, /id="agentSelect"[^>]*aria-haspopup="listbox"/);
  assert.match(html, /class="chat-select-menu" role="listbox"/);
  assert.match(html, /id="uploadBtn"/);
  assert.match(html, /id="fileInput"[^>]*multiple/);
  assert.match(html, /id="attachmentStrip"/);
  assert.match(html, /viewBox="0 0 32 32"/);
  assert.doesNotMatch(html, /class="suggestions"/);
  assert.doesNotMatch(html, /data-prompt-key/);
  assert.doesNotMatch(html, /chatEmptyHint/);

  const script = await readFile(join(ROOT, "public", "chat.js"), "utf8");
  assert.match(script, /function populateRoute/);
  assert.match(script, /function updateProviderChip/);
  assert.match(script, /ChatCore\.createSelectUi\("chat-select"\)/);
  assert.match(script, /function uploadFiles/);
  assert.match(script, /\/api\/chat\/upload/);
  assert.match(script, /attachments: outgoing\.map/);
  assert.match(script, /chatEmptyTitle: "Apa yang ingin Anda buat\?"/);

  const css = await readFile(join(ROOT, "public", "chat.css"), "utf8");
  assert.match(css, /\.chat-select-menu/);
  assert.match(css, /\.chat-attachment/);
  assert.match(css, /\.chat-page\.rail-open \.chat-rail/);
  assert.match(css, /\.rail-backdrop/);
  assert.match(script, /function setRail/);
  assert.match(script, /function handleRailKeydown/);
  assert.match(html, /id="railToggle"[^>]*aria-controls="chatRail"/);
  assert.match(html, /id="railToggle"[^>]*aria-expanded="false"/);
  assert.match(html, /id="chatRail"[^>]*inert/);
  assert.doesNotMatch(css, /\.suggestion/);
});

test("pages and scripts use the Devill Studio brand", async () => {
  const pkg = JSON.parse(await readFile(join(ROOT, "package.json"), "utf8"));
  assert.equal(pkg.name, "devill-studio");
  for (const page of ["index.html", "chat.html", "settings.html", "gallery.html"]) {
    const html = await readFile(join(ROOT, "public", page), "utf8");
    assert.match(html, /<title>Devill Studio/);
    assert.doesNotMatch(html, /Forma Studio/);
    assert.match(
      html,
      /<script defer src="\/i18n\.js"><\/script>\s*<script defer src="\/storage\.js"><\/script>\s*<script defer src="\/theme\.js"><\/script>\s*(?:<script defer src="\/chat-core\.js"><\/script>\s*)?(?:<script defer src="\/editor-highlight\.js"><\/script>\s*)?(?:<script defer src="\/editor-find\.js"><\/script>\s*)?<script defer src="\/(?:app|chat|settings|gallery)\.js"><\/script>/,
    );
  }
  for (const script of ["app.js", "chat-core.js", "chat.js", "studio-chat.js", "settings.js", "gallery.js"]) {
    const text = await readFile(join(ROOT, "public", script), "utf8");
    assert.doesNotMatch(text, /Forma Studio/);
    assert.doesNotMatch(text, /"forma-studio-(?:code|example|prefs|focus-part|mcp|chat-active|apply)-v1"/);
  }
});

test("internal new-tab links focus the opened page", async () => {
  for (const page of ["index.html", "chat.html", "settings.html", "gallery.html"]) {
    const html = await readFile(join(ROOT, "public", page), "utf8");
    assert.match(html, /<script defer src="\/links\.js"><\/script>/, `${page} should load the shared link helper`);
  }
  const helper = await readFile(join(ROOT, "public", "links.js"), "utf8");
  assert.match(helper, /a\[target="_blank"\]/);
  assert.match(helper, /window\.open\(url\.href, "_blank"\)/);
  assert.match(helper, /window\.location\.assign\(url\.href\)/);
});

test("gallery and settings open inside studio dialogs", async () => {
  const html = await readFile(join(ROOT, "public", "index.html"), "utf8");
  assert.match(html, /<dialog id="galleryDialog" class="embed-dialog"/);
  assert.match(html, /<dialog id="settingsDialog" class="embed-dialog"/);
  assert.match(html, /data-src="\/gallery\.html\?embed=1"/);
  assert.match(html, /data-src="\/settings\.html\?embed=1"/);
  assert.doesNotMatch(html, /id="galleryLink"[^>]*target="_blank"/);
  assert.doesNotMatch(html, /id="settingsLink"[^>]*target="_blank"/);
  for (const page of ["gallery.html", "settings.html"]) {
    const text = await readFile(join(ROOT, "public", page), "utf8");
    assert.match(text, /<script defer src="\/embed\.js"><\/script>/);
    assert.ok(text.indexOf("/embed.js") < text.indexOf("/links.js"), `${page} should run embed.js before links.js`);
  }
  const embed = await readFile(join(ROOT, "public", "embed.js"), "utf8");
  assert.match(embed, /classList\.add\("embed-mode"\)/);
  assert.match(embed, /devill-embed-open/);
});

test("settings are grouped into compact tabs", async () => {
  const html = await readFile(join(ROOT, "public", "settings.html"), "utf8");
  assert.match(html, /<div class="settings-tabs" role="tablist"/);
  for (const tab of ["general", "chat", "mcp", "forma", "data"]) {
    assert.match(html, new RegExp(`data-settings-tab="${tab}"`));
    assert.match(html, new RegExp(`data-settings-group="${tab}"`));
  }
  const script = await readFile(join(ROOT, "public", "settings.js"), "utf8");
  assert.match(script, /function setSettingsTab\(/);
  assert.match(script, /section\.hidden = section\.dataset\.settingsGroup !== next/);
  assert.match(script, /setSettingsTab\("general"\)/);
  assert.match(script, /event\.data\.type !== "devill-settings-tab"/);

  const shell = await readFile(join(ROOT, "public", "index.html"), "utf8");
  assert.match(shell, /class="embed-head settings-embed-head"/);
  for (const tab of ["general", "chat", "mcp", "forma", "data"]) {
    assert.match(shell, new RegExp(`data-settings-embed-tab="${tab}"`));
  }
  const app = await readFile(join(ROOT, "public", "app.js"), "utf8");
  assert.match(app, /devill-settings-tab/);
});

test("legacy forma-studio storage keys migrate to devill-studio", async () => {
  const text = await readFile(join(ROOT, "public", "storage.js"), "utf8");
  assert.match(text, /const prefix = "devill-studio";/);
  assert.match(text, /const legacyPrefix = "forma-studio";/);
  assert.match(text, /localStorage\.setItem\(key, value\)/);
});

test("short desktop layouts fit the viewport without page scroll", async () => {
  const css = await readFile(join(ROOT, "public", "style.css"), "utf8");
  assert.match(css, /@media \(min-width: 1041px\) and \(max-height: 820px\)/);
  assert.match(css, /body\.studio-page \{ display: flex; flex-direction: column; min-height: 100vh; \}/);
  assert.match(css, /\.studio-page \.editor-shell \{ flex: 1 1 auto; height: auto; min-height: 170px; \}/);
  assert.match(css, /\.studio-page \.stage \{ flex: 1 1 auto; height: auto; min-height: 220px; \}/);
});

test("chat produces Forma-Pipe and invalid scripts never replace the studio model", async () => {
  const chat = await readFile(join(ROOT, "chat.mjs"), "utf8");
  assert.match(chat, /import\("\.\/forma\/lib\/index\.mjs"\)/);
  assert.doesNotMatch(chat, /^import .*"\.\/forma\/lib\/index\.mjs";/m);
  assert.match(chat, /getSpec/);
  assert.match(chat, /Forma-Pipe language reference/);
  assert.match(chat, /is NOT Python/);
  assert.match(chat, /one ```forma fenced block/);
  assert.match(chat, /Reminder: your reply must include the complete final model/);

  const server = await readFile(join(ROOT, "server.mjs"), "utf8");
  assert.match(server, /async function handleValidate\(req, res\)/);
  assert.match(server, /url\.pathname === "\/api\/validate"/);
  assert.match(server, /withSession\(code, options/);
  assert.match(server, /strict: options\.strict/);

  const app = await readFile(join(ROOT, "public", "app.js"), "utf8");
  assert.match(app, /async function applyChatScript\(code\)/);
  assert.match(app, /await validateScript\(code\)/);
  assert.match(app, /const STORAGE_LAST_GOOD = "devill-studio-last-good-v1";/);
  assert.match(app, /async function recoverSavedScript\(\)/);
  assert.match(app, /const previousCode = els\.code\.value;/);
  assert.match(app, /if \(result === "invalid"\) \{/);

  const studio = await readFile(join(ROOT, "public", "studio-chat.js"), "utf8");
  assert.match(studio, /api\("\/api\/validate"/);
  assert.match(studio, /await applyToStudio\(code, \{ auto: true, message \}\)/);
  assert.match(studio, /message\.applyError = detail;/);

  const fullChat = await readFile(join(ROOT, "public", "chat.js"), "utf8");
  assert.match(fullChat, /api\("\/api\/validate"/);
  assert.match(fullChat, /await applyToStudio\(code, \{ auto: true, message \}\)/);
});

test("gallery groups versions, supports discovery controls, and hands models to the studio", async () => {
  const html = await readFile(join(ROOT, "public", "gallery.html"), "utf8");
  for (const filter of ["all", "example", "custom"]) {
    assert.match(html, new RegExp(`data-filter="${filter}"`));
  }
  assert.match(html, /<input id="galleryVersions" type="checkbox"/);
  assert.match(html, /<select id="gallerySort"/);
  assert.match(html, /<dialog id="previewDialog" class="preview-dialog"/);
  assert.match(html, /<dialog id="deleteDialog" class="confirm-dialog"/);
  assert.match(html, /<dialog id="openDialog" class="confirm-dialog"/);

  const gallery = await readFile(join(ROOT, "public", "gallery.js"), "utf8");
  assert.match(gallery, /function buildGroups\(\)/);
  assert.match(gallery, /const key = itemModelKey\(item\);/);
  assert.match(gallery, /state\.previewList = state\.groups\.map\(\(group\) => group\.latest\);/);
  assert.match(gallery, /await validateSource\(code\)/);
  assert.match(gallery, /type: "devill-open-gallery-item"/);
  assert.match(gallery, /localStorage\.setItem\(\s*STORAGE_BACKUP/);
  assert.match(gallery, /window\.location\.assign\("\/"\)/);

  const app = await readFile(join(ROOT, "public", "app.js"), "utf8");
  assert.match(app, /event\.data\.type === "devill-open-gallery-item"/);
  assert.match(app, /applyModelCode\(event\.data\.code, name, "gallery"\)/);

  const server = await readFile(join(ROOT, "server.mjs"), "utf8");
  assert.match(server, /const GALLERY_LIMIT = 60;/);
  assert.match(server, /function galleryModelUnit\(code, fallback = "m"\)/);
  assert.match(server, /function galleryModelKey\(code\)/);
  assert.match(server, /const galleryItem = url\.pathname\.match\(/);
  assert.match(server, /\[a-z0-9-\]\{4,64\}/);
});

test("starter models localize metadata and ask before replacing editor work", async () => {
  const examples = JSON.parse(await readFile(join(ROOT, "public", "examples.json"), "utf8"));
  assert.equal(examples.length, 30);
  const keys = new Set();
  for (const example of examples) {
    assert.ok(example.key && /^[a-z0-9-]+$/.test(example.key), `${example.key} should be a slug`);
    assert.ok(!keys.has(example.key), `${example.key} should be unique`);
    keys.add(example.key);
    assert.ok(example.label && example.label_id, `${example.key} should be bilingual`);
    assert.ok(example.tag && example.tag_id, `${example.key} should tag bilingual`);
    assert.ok(example.description && example.description_id, `${example.key} should describe itself in both languages`);
    assert.match(example.tag_id, /· \d+ part/);
    assert.ok(example.code && example.code.length > 20, `${example.key} should ship a script`);
    const thumb = join(ROOT, "public", "examples", `${example.key}.png`);
    await access(thumb);
  }

  const html = await readFile(join(ROOT, "public", "index.html"), "utf8");
  assert.match(html, /<dialog id="examplesDialog" class="examples-dialog"/);
  assert.match(html, /<dialog id="replaceDialog" class="confirm-dialog"/);
  assert.match(html, /id="exampleGrid" class="example-grid"/);

  const app = await readFile(join(ROOT, "public", "app.js"), "utf8");
  assert.match(app, /function saveBackup\(previous\)/);
  assert.match(app, /function askReplace\(name\)/);
  assert.match(app, /function restoreBackup\(\)/);
  assert.match(app, /const backup = same \? null : saveBackup\(previous\);/);
  assert.match(app, /localStorage\.removeItem\(STORAGE_BACKUP\)/);
  assert.match(app, /badge\.hidden = !active/);
  assert.match(app, /use\.disabled = active/);
});

test("header actions with visible labels keep matching accessible names", async () => {
  const html = await readFile(join(ROOT, "public", "index.html"), "utf8");
  assert.doesNotMatch(html, /id="galleryLink"[^>]*aria-label=/);
  assert.doesNotMatch(html, /id="scNew"[^>]*aria-label=/);
  assert.match(html, /id="galleryLink"[^>]*data-i18n-title="galleryOpen"/);
  assert.match(html, /id="scNew"[^>]*data-sc-i18n-title="newChat"/);
});

test("studio uses cyan as the accent and amber only for warnings", async () => {
  const css = await readFile(join(ROOT, "public", "style.css"), "utf8");
  assert.match(css, /--accent: #22d3ee;/);
  assert.match(css, /--warn: #ffb454;/);
  assert.match(css, /\.dot\.pending \{ background: var\(--warn\);/);
  for (const page of ["style.css", "chat.css", "pages.css", "gallery.css"]) {
    const text = await readFile(join(ROOT, "public", page), "utf8");
    assert.doesNotMatch(text, /rgba\(255, 180, 84/, `${page} should not hardcode amber accents`);
  }
});

test("metadata typography stays at or above 11px", async () => {
  for (const page of ["style.css", "chat.css", "studio-chat.css", "settings.css", "pages.css", "gallery.css"]) {
    const css = await readFile(join(ROOT, "public", page), "utf8");
    for (const match of css.matchAll(/font-size:\s*([\d.]+)px/g)) {
      assert.ok(Number(match[1]) >= 11, `${page}: ${match[0]} is below the 11px metadata floor`);
    }
  }
});

test("studio exposes Forma diagnostics, features, spec topics, and mesh import", async () => {
  const html = await readFile(join(ROOT, "public", "index.html"), "utf8");
  assert.match(html, /id="formaBtn"/);
  assert.match(html, /<dialog id="formaDialog" class="forma-dialog"/);
  for (const tab of ["diagnose", "features", "spec", "import"]) {
    assert.match(html, new RegExp(`data-forma-tab="${tab}"`));
    assert.match(html, new RegExp(`data-forma-panel="${tab}"`));
  }
  assert.match(html, /id="formaUnit"/);
  assert.match(html, /id="formaStrict" checked/);
  assert.match(html, /id="formaDialect"/);
  assert.match(html, /id="formaFile"[^>]*accept="\.glb,\.obj,\.stl"/);
  for (const snippet of ['units("mm")', "| decimate(0.5)", "clearance(a, b)", "section(part, 0)"]) {
    assert.ok(
      html.includes(`data-snippet="${snippet}"`) || html.includes(`data-snippet='${snippet}'`),
      `index.html should expose the ${snippet} snippet`,
    );
  }

  const app = await readFile(join(ROOT, "public", "app.js"), "utf8");
  for (const marker of [
    "function formaOptions()",
    "function renderDiagnose(data)",
    "function renderFeatures(data)",
    "function renderImportResult(data)",
    "function loadSpec(",
    "function loadAssets()",
    "function importMesh(file)",
    "/api/analyze",
    "/api/features",
    "/api/import?name=",
    "/api/assets",
  ]) {
    assert.ok(app.includes(marker), `app.js should contain ${marker}`);
  }
  for (const key of ["formaTitle", "formaTabDiagnose", "formaCheck", "formaImportTitle", "formaSpecOverview", "contact.FlushContact"]) {
    assert.ok(app.includes(`${key}:`) || app.includes(`"${key}":`), `app.js should translate ${key}`);
  }

  const css = await readFile(join(ROOT, "public", "style.css"), "utf8");
  assert.match(css, /\.forma-dialog \{/);
  assert.match(css, /\.forma-tabs \{/);
  assert.match(css, /\.forma-drop\.dragover/);
  assert.match(css, /@media \(max-width: 760px\) \{\s+\.forma-dialog \{/);

  const server = await readFile(join(ROOT, "server.mjs"), "utf8");
  assert.match(server, /import\("\.\/forma\/lib\/index\.mjs"\)/);
  assert.doesNotMatch(server, /^import .*"\.\/forma\/lib\/index\.mjs";/m);
  assert.match(server, /const UNITS = new Set/);
  assert.match(server, /const SPEC_TOPICS = new Set/);
  assert.match(server, /const ASSET_EXTENSIONS = new Set/);
  assert.match(server, /async function withSession\(code, options, callback\)/);
  assert.match(server, /session\.lint\(\{ includeRawBox: Boolean\(includeRawBox\) \}\)/);
  assert.match(server, /session\.features\(part\)/);
  assert.match(server, /async function handleAnalyze\(req, res\)/);
  assert.match(server, /async function handleFeatures\(req, res\)/);
  assert.match(server, /async function handleImport\(req, res, url\)/);
  assert.match(server, /readBinaryBody\(req, ASSET_MAX_BYTES\)/);
  assert.match(server, /async function handleSpec\(res, url\)/);
  assert.match(server, /url\.searchParams\.get\("gbnf"\)/);
  for (const route of ["/api/analyze", "/api/features", "/api/import", "/api/assets", "/api/spec"]) {
    assert.ok(server.includes(`"${route}"`) || server.includes(`\`${route}`), `server should route ${route}`);
  }
  assert.match(server, /function isSafeAssetName\(name\)/);
  assert.match(server, /function assetNamesFromCode\(code\)/);
  assert.match(server, /session\.insertAsset\(asset\.name, asset\.bytes\)/);
});


test("render and blueprint tabs expose keyboard-accessible zoom controls", async () => {
  const html = await readFile(join(ROOT, "public", "index.html"), "utf8");
  for (const id of ["zoomTools", "zoomOut", "zoomReset", "zoomIn", "zoomLevel"]) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
  assert.match(html, /id="zoomReset"[^>]*aria-label="Reset zoom"/);
  assert.match(html, /id="zoomLevel"[^>]*aria-live="polite"/);

  const app = await readFile(join(ROOT, "public", "app.js"), "utf8");
  for (const marker of [
    "function activeImage()",
    "function resetImageZoom()",
    "function zoomImage(delta, focal = null)",
    "function handleImageWheel(event)",
    "function startImagePan(event)",
    "els.zoomIn.addEventListener",
    "els.stage.addEventListener(\"wheel\", handleImageWheel, { passive: false })",
  ]) {
    assert.ok(app.includes(marker), `app.js should contain ${marker}`);
  }
  for (const [key, en, id] of [
    ["zoomIn", "Zoom in", "Perbesar"],
    ["zoomOut", "Zoom out", "Perkecil"],
    ["zoomReset", "Reset zoom", "Atur ulang zoom"],
  ]) {
    assert.ok(app.includes(`${key}: "${en}"`), `${key} should have an English label`);
    assert.ok(app.includes(`${key}: "${id}"`), `${key} should have an Indonesian label`);
  }

  const css = await readFile(join(ROOT, "public", "style.css"), "utf8");
  assert.match(css, /#render\.is-zoomed,\s*#blueprint\.is-zoomed \{/);
  assert.match(css, /\.zoom-tools \.zoom-level \{/);
  assert.match(css, /#render\s*\{[^}]*object-fit:\s*contain/s);
  assert.match(css, /#render\s*\{[^}]*clip-path:\s*inset\(2\.4% 0 0 0\)/s);
  assert.match(css, /\.example-thumb img\s*\{[^}]*object-fit:\s*contain/s);
});

test("3D, render, and blueprint previews share a fullscreen control with fallback", async () => {
  const html = await readFile(join(ROOT, "public", "index.html"), "utf8");
  const screenTools = html.match(/<div id="screenTools"[\s\S]*?<\/div>/)?.[0] || "";
  const stageTools = html.match(/<div id="stageTools"[\s\S]*?<\/div>/)?.[0] || "";
  assert.match(screenTools, /id="fullscreen"/, "fullscreen belongs to a tab-independent toolbar");
  assert.doesNotMatch(stageTools, /id="fullscreen"/, "3D-only toolbar should not own fullscreen");

  const app = await readFile(join(ROOT, "public", "app.js"), "utf8");
  for (const marker of [
    "function toggleFullscreen()",
    "function setScreenPreview(active)",
    "classList.toggle(\"is-screen\", active)",
    "document.fullscreenElement === els.viewerPanel",
    "Promise.race([",
    "els.screenTools.hidden = !hasModel",
    "event.key === \"Escape\"",
    "window.visualViewport?.addEventListener(\"resize\", refreshScreenLayout)",
  ]) {
    assert.ok(app.includes(marker), `app.js should contain ${marker}`);
  }

  const css = await readFile(join(ROOT, "public", "style.css"), "utf8");
  assert.match(css, /\.viewer-panel:fullscreen,\s*\.viewer-panel\.is-screen \{/);
  assert.match(css, /\.viewer-panel:fullscreen,[\s\S]*?height: 100dvh;/);
  assert.match(css, /\.viewer-panel\.is-screen \.stage-tools\.screen-tools \{/);
  assert.match(css, /\.stage-tools\.screen-tools \{ right: 10px; \}/);
  assert.match(css, /\.viewer-panel:fullscreen \.stage,[\s\S]*?flex: 1 1 auto;/);
  assert.match(css, /html\.screen-preview,\s*body\.screen-preview \{ overflow: hidden; \}/);
});

test("layouts adapt to large desktops and touch viewports", async () => {
  for (const file of ["index.html", "chat.html", "settings.html", "gallery.html"]) {
    const html = await readFile(join(ROOT, "public", file), "utf8");
    assert.match(html, /viewport-fit=cover/, `${file} should respect display cutouts`);
    assert.match(html, /interactive-widget=resizes-content/, `${file} should resize with the keyboard`);
  }

  const style = await readFile(join(ROOT, "public", "style.css"), "utf8");
  assert.match(style, /max-width: 1920px;/);
  assert.match(style, /@media \(max-width: 380px\)/);
  assert.match(style, /@media \(min-width: 600px\) and \(max-width: 900px\) and \(max-height: 520px\) and \(orientation: landscape\)/);
  assert.match(style, /@supports \(height: 100dvh\)/);
  assert.match(style, /env\(safe-area-inset-bottom\)/);

  const chat = await readFile(join(ROOT, "public", "chat.css"), "utf8");
  assert.match(chat, /height: var\(--chat-viewport-height, 100dvh\)/);
  assert.match(chat, /@media \(max-height: 520px\) and \(orientation: landscape\)/);

  const chatScript = await readFile(join(ROOT, "public", "chat.js"), "utf8");
  assert.match(chatScript, /function syncViewportHeight\(\)/);
  assert.match(chatScript, /visualViewport\?\.addEventListener\("scroll", syncViewportHeight\)/);

  const pages = await readFile(join(ROOT, "public", "pages.css"), "utf8");
  assert.match(pages, /max-width: 1920px;/);
  assert.match(pages, /env\(safe-area-inset-bottom\)/);
});

test("chat settings expose direct providers, encrypted keys, and official accounts", async () => {
  const html = await readFile(join(ROOT, "public", "settings.html"), "utf8");
  for (const id of [
    "chatProviderTabs",
    "chatDirectBase",
    "chatDirectModel",
    "chatDirectKey",
    "chatTestProvider",
    "chatAccounts",
    "chatAccountsRefresh",
  ]) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
  for (const provider of ["gemini", "openai", "anthropic", "custom"]) {
    assert.match(html, new RegExp(`data-provider="${provider}"`));
  }

  const settings = await readFile(join(ROOT, "public", "settings.js"), "utf8");
  for (const marker of [
    "function renderChatProvider(",
    "function populateChatProviders(",
    "function testChatProviderConnection(",
    "function renderChatAccounts(",
    "function loadChatAccounts(",
    "function openChatAccountLogin(",
  ]) {
    assert.ok(settings.includes(marker), `settings.js should contain ${marker}`);
  }

  const chat = await readFile(join(ROOT, "chat.mjs"), "utf8");
  for (const marker of [
    "gemini: {",
    "baseUrl: \"https://generativelanguage.googleapis.com/v1beta/openai\"",
    "protocol: \"anthropic\"",
    "async function runAnthropic(",
    "export async function getChatAccountStatuses(",
    "export async function openAccountLogin(",
    "export async function testChatProvider(",
  ]) {
    assert.ok(chat.includes(marker), `chat.mjs should contain ${marker}`);
  }
  assert.match(chat, /apiKeyEnc/);
  assert.match(chat, /secretBox\.encrypt/);

  const studio = await readFile(join(ROOT, "public", "studio-chat.js"), "utf8");
  assert.match(studio, /function populateDirectModels\(/);
  assert.match(studio, /backend: routeIsDirect\(\) \? "direct" : "opencode"/);
  assert.match(studio, /provider: routeIsDirect\(\) \? state\.route : ""/);

  const server = await readFile(join(ROOT, "server.mjs"), "utf8");
  assert.match(server, /\/api\/chat\/accounts/);
  assert.match(server, /\/api\/chat\/accounts\/login/);
  assert.match(server, /\/api\/chat\/providers\/test/);
});

test("gallery favorites persist locally and filter the archive", async () => {
  const html = await readFile(join(ROOT, "public", "gallery.html"), "utf8");
  assert.match(html, /data-filter="favorites"/);
  assert.match(html, /id="previewFavorite"[^>]*aria-pressed="false"/);

  const script = await readFile(join(ROOT, "public", "gallery.js"), "utf8");
  for (const marker of [
    'const STORAGE_FAVORITES = "devill-studio-gallery-favorites-v1"',
    "function loadFavorites()",
    "function saveFavorites()",
    "function isFavorite(item)",
    "function toggleFavorite(item, { source = \"card\" } = {})",
    'state.filter === "favorites" && !isFavorite(item)',
    "loadFavorites();",
  ]) {
    assert.ok(script.includes(marker), `gallery.js should contain ${marker}`);
  }
  assert.match(script, /favoriteAdded/);
  assert.match(script, /favoriteRemoved/);

  const css = await readFile(join(ROOT, "public", "gallery.css"), "utf8");
  assert.match(css, /\.gallery-actions \.icon-btn\.favorite\[aria-pressed="true"\]/);
  assert.match(css, /\.preview-head-actions \.icon-btn\.favorite\[aria-pressed="true"\]/);
});

test("the editor exposes find and replace with keyboard shortcuts", async () => {
  const html = await readFile(join(ROOT, "public", "index.html"), "utf8");
  for (const id of ["findBtn", "findBar", "findInput", "findCount", "findPrev", "findNext", "replaceInput", "replaceOne", "replaceAll", "findClose"]) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
  assert.match(html, /id="findBar"[^>]*role="search"/);
  assert.match(html, /id="findInput"[^>]*aria-label="Find in script"/);

  const app = await readFile(join(ROOT, "public", "app.js"), "utf8");
  const finder = await readFile(join(ROOT, "public", "editor-find.js"), "utf8");
  for (const marker of [
    "function collectMatches()",
    "function step(delta)",
    "function open({ replace = false } = {})",
    "function replaceOneMatch()",
    "function replaceAllMatches()",
    "function refresh()",
  ]) {
    assert.ok(finder.includes(marker), `editor-find.js should contain ${marker}`);
  }
  assert.match(finder, /function collectMatches\(\) \{\n      const query = findInput\.value;/);
  assert.match(finder, /findInput\.addEventListener\("keydown"/);
  assert.match(finder, /findClose\.addEventListener\("click"/);
  assert.match(app, /window\.EditorFind\.create\(\{/);
  assert.match(app, /find\.refresh\(\);/);
  assert.match(app, /find\.open\(/);
  for (const marker of [
    'event.key.toLowerCase() === "f"',
    'event.key.toLowerCase() === "h"',
  ]) {
    assert.ok(app.includes(marker), `app.js should contain ${marker}`);
  }
  for (const [key, en, id] of [
    ["findOpen", "Find in script", "Cari di script"],
    ["replaceOne", "Replace", "Ganti"],
    ["findNoResults", "No matches", "Tidak ada kecocokan"],
  ]) {
    assert.ok(app.includes(`${key}: "${en}"`), `${key} should have an English label`);
    assert.ok(app.includes(`${key}: "${id}"`), `${key} should have an Indonesian label`);
  }

  const css = await readFile(join(ROOT, "public", "style.css"), "utf8");
  assert.match(css, /\.find-bar \{/);
  assert.match(css, /\.find-input:focus \{ outline: 2px solid var\(--accent\)/);
});

test("every page loads the theme bootstrap before styles and offers a toggle", async () => {
  for (const page of ["index.html", "chat.html", "gallery.html", "settings.html"]) {
    const html = await readFile(join(ROOT, "public", page), "utf8");
    const bootstrap = html.indexOf('<script src="/theme-init.js"></script>');
    const stylesheet = html.indexOf('href="/style.css"');
    assert.ok(bootstrap !== -1, `${page} should load theme-init.js`);
    assert.ok(bootstrap < stylesheet, `${page} should apply the theme before CSS loads`);
    assert.match(html, /<script defer src="\/theme\.js"><\/script>/);
    assert.match(html, /href="\/theme\.css"/);
    assert.match(html, /data-theme-toggle/);
  }

  const init = await readFile(join(ROOT, "public", "theme-init.js"), "utf8");
  assert.match(init, /devill-studio-prefs-v1/);
  assert.match(init, /dataset\.theme/);

  const theme = await readFile(join(ROOT, "public", "theme.js"), "utf8");
  assert.match(theme, /window\.DevillTheme/);
  assert.match(theme, /dispatchEvent\(new CustomEvent\("devill-theme-change"/);

  const css = await readFile(join(ROOT, "public", "theme.css"), "utf8");
  assert.match(css, /:root\[data-theme="light"\]/);
  assert.match(css, /:root\[data-theme="light"\] \.chat-rail/);
  assert.match(css, /:root\[data-theme="light"\] \.gallery-card/);
});

test("the editor highlights Forma syntax in a synced overlay", async () => {
  const html = await readFile(join(ROOT, "public", "index.html"), "utf8");
  assert.match(html, /<script defer src="\/editor-highlight\.js"><\/script>\s*<script defer src="\/editor-find\.js"><\/script>\s*<script defer src="\/app\.js"><\/script>/);
  const highlightIndex = html.indexOf('id="codeHighlight"');
  const textareaIndex = html.indexOf('id="code"');
  assert.ok(highlightIndex !== -1 && highlightIndex < textareaIndex);

  const source = await readFile(join(ROOT, "public", "editor-highlight.js"), "utf8");
  const context = { window: {} };
  vm.runInNewContext(source, context, { filename: "editor-highlight.js" });
  const highlighter = context.window.FormaHighlight;
  const rendered = highlighter.highlight('base = box(4, 2, 0.4) // plate\n  | bevel("vertical", 0.05)');
  assert.match(rendered, /tok-attr/);
  assert.match(rendered, /tok-function/);
  assert.match(rendered, /tok-number/);
  assert.match(rendered, /tok-string/);
  assert.match(rendered, /tok-comment/);
  assert.equal(highlighter.escapeHtml('<tag attr="x">'), "&lt;tag attr=&quot;x&quot;&gt;");

  const app = await readFile(join(ROOT, "public", "app.js"), "utf8");
  assert.match(app, /function syncEditorHighlightLayout\(\)/);
  assert.match(app, /function renderEditorHighlight\(\)/);
  assert.match(app, /window\.FormaHighlight\.highlight/);

  const css = await readFile(join(ROOT, "public", "style.css"), "utf8");
  assert.match(css, /\.editor-shell\.has-highlight \.code-input \{ color: transparent; \}/);
  assert.match(css, /\.tok-comment/);
});

test("chat API keys are encrypted at rest", async () => {
  const chat = await readFile(join(ROOT, "chat.mjs"), "utf8");
  const secrets = await readFile(join(ROOT, "secrets.mjs"), "utf8");
  assert.match(secrets, /aes-256-gcm/);
  assert.match(secrets, /randomBytes\(KEY_BYTES\)/);
  assert.match(chat, /SECRET_KEY_FILE/);
  assert.match(chat, /apiKeyEnc/);
  assert.match(chat, /secretBox\.encrypt/);
  assert.match(chat, /secretBox\.decrypt/);
  assert.doesNotMatch(chat, /apiKey: next\.direct\.apiKey/);
  assert.doesNotMatch(chat, /apiKey: config\.direct\.apiKey/);
});

test("gallery pagination loads twelve results at a time and resets on filter changes", async () => {
  const html = await readFile(join(ROOT, "public", "gallery.html"), "utf8");
  for (const id of ["galleryMoreWrap", "galleryMore", "galleryMoreInfo"]) {
    assert.match(html, new RegExp(`id="${id}"`));
  }

  const script = await readFile(join(ROOT, "public", "gallery.js"), "utf8");
  assert.match(script, /const PAGE_SIZE = 12;/);
  assert.match(script, /shown: PAGE_SIZE/);
  assert.match(script, /function updateMore\(total\)/);
  assert.match(script, /galleryMore\.addEventListener\("click"/);
  assert.ok((script.match(/state\.shown = PAGE_SIZE/g) || []).length >= 4, "filters should reset pagination");

  const css = await readFile(join(ROOT, "public", "gallery.css"), "utf8");
  assert.match(css, /\.gallery-more/);
});

test("shared translations load from one module before page scripts", async () => {
  for (const page of ["index.html", "chat.html", "gallery.html", "settings.html"]) {
    const html = await readFile(join(ROOT, "public", page), "utf8");
    const shared = html.indexOf('<script defer src="/i18n.js"></script>');
    const storage = html.indexOf('<script defer src="/storage.js"></script>');
    assert.ok(shared !== -1, `${page} should load i18n.js`);
    assert.ok(shared < storage, `${page} should load i18n.js before storage.js`);
  }

  const shared = await readFile(join(ROOT, "public", "i18n.js"), "utf8");
  assert.match(shared, /window\.I18N/);
  assert.match(shared, /languageLabel/);
  assert.match(shared, /galleryOpen/);

  for (const script of ["app.js", "gallery.js", "chat.js", "studio-chat.js", "settings.js"]) {
    const source = await readFile(join(ROOT, "public", script), "utf8");
    assert.match(source, /window\.I18N\.create/, `${script} should merge its local dictionary`);
  }
});
