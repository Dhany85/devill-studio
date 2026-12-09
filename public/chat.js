const $ = (id) => document.getElementById(id);

const els = {
  providerChip: $("providerChip"),
  providerHead: $("providerHead"),
  railDot: $("railDot"),
  railStatus: $("railStatus"),
  chatRail: $("chatRail"),
  chatTopbar: document.querySelector(".chat-topbar"),
  chatMain: document.querySelector(".chat-main"),
  railBackdrop: $("railBackdrop"),
  railToggle: $("railToggle"),
  railClose: $("railClose"),
  newChat: $("newChat"),
  refreshChats: $("refreshChats"),
  conversationList: $("conversationList"),
  chatTitle: $("chatTitle"),
  chatMeta: $("chatMeta"),
  renameChat: $("renameChat"),
  deleteChat: $("deleteChat"),
  messageScroll: $("messageScroll"),
  chatEmpty: $("chatEmpty"),
  messageList: $("messageList"),
  chatNotice: $("chatNotice"),
  attachmentStrip: $("attachmentStrip"),
  contextChip: $("contextChip"),
  contextRemove: $("contextRemove"),
  prompt: $("prompt"),
  backendSwitch: $("backendSwitch"),
  uploadBtn: $("uploadBtn"),
  fileInput: $("fileInput"),
  attachStudio: $("attachStudio"),
  providerWrap: $("providerWrap"),
  providerSelect: $("providerSelect"),
  providerLabel: $("providerLabel"),
  modelWrap: $("modelWrap"),
  modelSelect: $("modelSelect"),
  modelLabel: $("modelLabel"),
  agentWrap: $("agentWrap"),
  agentSelect: $("agentSelect"),
  agentLabel: $("agentLabel"),
  directWrap: $("directWrap"),
  directModel: $("directModel"),
  stopBtn: $("stopBtn"),
  sendBtn: $("sendBtn"),
  composerStatus: $("composerStatus"),
  toast: $("toast"),
};

const langButtons = Array.from(document.querySelectorAll(".lang-btn"));
const STORAGE_PREFS = "devill-studio-prefs-v1";
const STORAGE_CODE = "devill-studio-code-v1";
const STORAGE_EXAMPLE = "devill-studio-example-v1";
const STORAGE_ACTIVE = "devill-studio-chat-active-v1";
const STORAGE_APPLY = "devill-studio-apply-v1";
const CHANNEL_NAME = "devill-studio";
const UPLOAD_LIMIT = 4;
const UPLOAD_MAX_BYTES = 5 * 1024 * 1024;
const UPLOAD_EXTENSIONS = /\.(png|jpe?g|webp|gif|pdf|txt|md|csv|json|forma|js|ts|py|html|css)$/i;

const TRANSLATIONS = {
  en: {
    "document.title": "Devill Studio — Chat",
    "document.description": "Local AI chat for Devill Studio, powered by OpenCode or a direct API.",
    brandTagline: "Local 3D assistant",
    languageLabel: "Language",
    backendTitle: "Chat backend",
    studioOpen: "Open studio",
    studioButton: "Studio",
    settingsOpen: "Open settings",
    chatSettingsLink: "Chat settings",
    newChat: "New chat",
    refreshChats: "Refresh chats",
    historyLabel: "Chat history",
    openHistory: "Open chat history",
    closeHistory: "Close chat history",
    chatEyebrow: "Assistant",
    untitledChat: "New chat",
    renameChat: "Rename chat",
    deleteChat: "Delete chat",
    renamePrompt: "Chat name",
    deleteChatConfirm: "Delete \"{title}\" and its local transcript?",
    today: "Today",
    yesterday: "Yesterday",
    previous7: "Previous 7 days",
    older: "Older",
    noChats: "No chats yet. Start a new one.",
    chatEmptyTitle: "What do you want to build?",
    chatEmptyLead: "Ask for a new 3D model, fix a Forma script, or learn how the engine works.",
    provider: "Provider",
    providerTitle: "Active model provider: {provider}",
    upload: "Upload",
    uploadTitle: "Upload images, PDF, or text files",
    attachmentUploading: "Uploading…",
    attachmentRemove: "Remove {name}",
    uploadFailed: "Could not upload {name}: {error}",
    uploadLimit: "Up to {count} files per message.",
    uploadTooLarge: "{name} is larger than 5 MB.",
    uploadType: "{name} is not a supported file type.",
    uploadBackend: "File attachments are only available with the OpenCode backend.",
    imageLabel: "Image",
    fileLabel: "File",
    contextAttached: "Studio script attached",
    contextRemove: "Remove studio code",
    attachStudio: "Studio code",
    attachStudioTitle: "Attach current Studio code to this message",
    composerPlaceholder: "Write a message…",
    send: "Send",
    stop: "Stop",
    stopping: "Stopping…",
    composerHint: "Enter to send · Shift+Enter for a new line",
    model: "Model",
    agent: "Agent",
    backendLabel: "Chat backend",
    backendOpenCode: "OpenCode",
    backendDirect: "Direct API",
    backendLocked: "Start a new chat to switch backends.",
    free: "free",
    modelUnavailable: "No models available",
    agentBuild: "Build",
    agentPlan: "Plan",
    openCodeReady: "OpenCode {version}",
    openCodeMissing: "OpenCode CLI not found",
    directReady: "Direct API ready",
    directMissing: "Direct API not configured",
    modelsLoading: "Loading models…",
    modelsFailed: "Could not load OpenCode models: {error}",
    noticeOpenCodeMissing: "OpenCode CLI was not found. Install OpenCode or use a direct API.",
    noticeDirectMissing: "The direct API base URL is not configured yet.",
    noticeDirectModel: "Set a direct API model in the composer or in Settings.",
    noticeModelsFailed: "OpenCode models could not be loaded: {error}",
    openSettings: "Open Settings",
    assistantName: "Forma",
    you: "You",
    copy: "Copy",
    copied: "Copied to clipboard",
    copyFailed: "Could not copy",
    apply: "Apply",
    applyConfirm: "Apply this script to the studio and run it?",
    applied: "Script applied to the studio",
    appliedAuto: "Script applied — the studio is rendering it",
    appliedNote: "Applied to the studio",
    studioCodeMissing: "No studio script has been saved yet.",
    applyRejected: "Not applied: {error}. Ask the assistant to fix the Forma-Pipe syntax, then apply it again.",
    errorLabel: "Error",
    emptyPrompt: "Write a message first.",
    sendFailed: "Chat failed: {error}",
    loadFailed: "Could not load chats: {error}",
    deleteFailed: "Could not delete the chat: {error}",
    renameFailed: "Could not rename the chat: {error}",
    connecting: "Connecting to {backend}…",
    streaming: "Writing…",
    runningTool: "Running {tool}…",
    stopped: "Stopped",
    tokens: "{count} tokens",
    toolInput: "Input",
    toolOutput: "Output",
    noConversation: "No conversation",
    delete: "Delete",
    refresh: "Refresh",
    historyRefreshFailed: "Could not refresh chats: {error}",
    contextTooLarge: "The studio script is too large to attach.",
  },
  id: {
    "document.title": "Devill Studio — Chat",
    "document.description": "Chat AI lokal untuk Devill Studio, memakai OpenCode atau API langsung.",
    brandTagline: "Asisten 3D lokal",
    languageLabel: "Bahasa",
    backendTitle: "Backend chat",
    studioOpen: "Buka studio",
    studioButton: "Studio",
    settingsOpen: "Buka pengaturan",
    chatSettingsLink: "Pengaturan chat",
    newChat: "Chat baru",
    refreshChats: "Muat ulang chat",
    historyLabel: "Riwayat chat",
    openHistory: "Buka riwayat chat",
    closeHistory: "Tutup riwayat chat",
    chatEyebrow: "Asisten",
    untitledChat: "Chat baru",
    renameChat: "Ganti nama chat",
    deleteChat: "Hapus chat",
    renamePrompt: "Nama chat",
    deleteChatConfirm: "Hapus \"{title}\" beserta transkrip lokalnya?",
    today: "Hari ini",
    yesterday: "Kemarin",
    previous7: "7 hari terakhir",
    older: "Lebih lama",
    noChats: "Belum ada chat. Mulai chat baru.",
    chatEmptyTitle: "Apa yang ingin Anda buat?",
    chatEmptyLead: "Minta model 3D baru, perbaiki script Forma, atau tanyakan cara kerja engine.",
    provider: "Provider",
    providerTitle: "Provider model aktif: {provider}",
    upload: "Unggah",
    uploadTitle: "Unggah gambar, PDF, atau file teks",
    attachmentUploading: "Mengunggah…",
    attachmentRemove: "Hapus {name}",
    uploadFailed: "Gagal mengunggah {name}: {error}",
    uploadLimit: "Maksimal {count} file per pesan.",
    uploadTooLarge: "{name} melebihi 5 MB.",
    uploadType: "{name} bukan tipe file yang didukung.",
    uploadBackend: "Lampiran file hanya tersedia dengan backend OpenCode.",
    imageLabel: "Gambar",
    fileLabel: "File",
    contextAttached: "Kode studio dilampirkan",
    contextRemove: "Hapus kode studio",
    attachStudio: "Kode studio",
    attachStudioTitle: "Lampirkan kode studio saat ini ke pesan ini",
    composerPlaceholder: "Tulis pesan…",
    send: "Kirim",
    stop: "Stop",
    stopping: "Menghentikan…",
    composerHint: "Enter untuk kirim · Shift+Enter baris baru",
    model: "Model",
    agent: "Agent",
    backendLabel: "Backend chat",
    backendOpenCode: "OpenCode",
    backendDirect: "API langsung",
    backendLocked: "Mulai chat baru untuk mengganti backend.",
    free: "gratis",
    modelUnavailable: "Tidak ada model",
    agentBuild: "Build",
    agentPlan: "Plan",
    openCodeReady: "OpenCode {version}",
    openCodeMissing: "OpenCode CLI tidak ditemukan",
    directReady: "API langsung siap",
    directMissing: "API langsung belum diatur",
    modelsLoading: "Memuat model…",
    modelsFailed: "Gagal memuat model OpenCode: {error}",
    noticeOpenCodeMissing: "OpenCode CLI tidak ditemukan. Pasang OpenCode atau gunakan API langsung.",
    noticeDirectMissing: "Base URL API langsung belum diatur.",
    noticeDirectModel: "Isi model API langsung di composer atau di Pengaturan.",
    noticeModelsFailed: "Model OpenCode gagal dimuat: {error}",
    openSettings: "Buka Pengaturan",
    assistantName: "Forma",
    you: "Anda",
    copy: "Salin",
    copied: "Disalin ke clipboard",
    copyFailed: "Gagal menyalin",
    apply: "Terapkan",
    applyConfirm: "Terapkan script ini ke studio dan jalankan?",
    applied: "Script diterapkan ke studio",
    appliedAuto: "Script diterapkan — studio sedang merender",
    appliedNote: "Diterapkan ke studio",
    studioCodeMissing: "Belum ada script studio yang tersimpan.",
    applyRejected: "Tidak diterapkan: {error}. Minta asisten memperbaiki sintaks Forma-Pipe, lalu terapkan lagi.",
    errorLabel: "Error",
    emptyPrompt: "Tulis pesan terlebih dahulu.",
    sendFailed: "Chat gagal: {error}",
    loadFailed: "Gagal memuat chat: {error}",
    deleteFailed: "Gagal menghapus chat: {error}",
    renameFailed: "Gagal mengganti nama chat: {error}",
    connecting: "Menghubungkan ke {backend}…",
    streaming: "Menulis…",
    runningTool: "Menjalankan {tool}…",
    stopped: "Dihentikan",
    tokens: "{count} token",
    toolInput: "Input",
    toolOutput: "Output",
    noConversation: "Tidak ada percakapan",
    delete: "Hapus",
    refresh: "Muat ulang",
    historyRefreshFailed: "Gagal memuat ulang chat: {error}",
    contextTooLarge: "Script studio terlalu besar untuk dilampirkan.",
  },
};

const state = {
  lang: "id",
  config: null,
  opencode: null,
  models: [],
  agents: [],
  modelsError: "",
  conversations: [],
  conversation: null,
  messages: [],
  busy: false,
  controller: null,
  streamMessage: null,
  backend: "opencode",
  provider: "",
  model: "",
  agent: "build",
  attachStudio: false,
  attachments: [],
  loading: true,
  stickToBottom: true,
  started: false,
};

const channel = "BroadcastChannel" in window ? new BroadcastChannel(CHANNEL_NAME) : null;
let toastTimer = null;
let renderFrame = null;
let dateFormat = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" });
let numberFormat = new Intl.NumberFormat("id-ID");

function t(key, vars) {
  const dict = TRANSLATIONS[state.lang] || TRANSLATIONS.en;
  let value = dict[key] ?? TRANSLATIONS.en[key] ?? key;
  if (vars) {
    value = value.replace(/\{(\w+)\}/g, (match, name) => (vars[name] ?? match));
  }
  return value;
}

function escapeHtml(text) {
  return String(text ?? "").replace(/[&<>"']/g, (character) => {
    switch (character) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}

function showToast(message, type = "ok", duration = 3000) {
  clearTimeout(toastTimer);
  els.toast.textContent = message;
  els.toast.className = type === "ok" ? "toast" : `toast ${type}`;
  els.toast.hidden = false;
  toastTimer = setTimeout(() => {
    els.toast.hidden = true;
  }, duration);
}

function loadPrefs() {
  try {
    const prefs = JSON.parse(localStorage.getItem(STORAGE_PREFS) || "{}");
    if (prefs.lang === "en" || prefs.lang === "id") state.lang = prefs.lang;
  } catch {
    // Ignore malformed preferences.
  }
}

function saveLanguage() {
  try {
    const prefs = JSON.parse(localStorage.getItem(STORAGE_PREFS) || "{}");
    prefs.lang = state.lang;
    localStorage.setItem(STORAGE_PREFS, JSON.stringify(prefs));
  } catch {
    // Ignore storage failures.
  }
}

function applyLanguage(lang, { persist = false } = {}) {
  state.lang = lang === "id" ? "id" : "en";
  const locale = state.lang === "id" ? "id-ID" : "en-US";
  document.documentElement.lang = state.lang;
  document.title = t("document.title");
  const description = document.querySelector('meta[name="description"]');
  if (description) description.content = t("document.description");

  for (const node of document.querySelectorAll("[data-i18n]")) {
    node.textContent = t(node.dataset.i18n);
  }
  for (const node of document.querySelectorAll("[data-i18n-title]")) {
    node.title = t(node.dataset.i18nTitle);
  }
  for (const node of document.querySelectorAll("[data-i18n-aria]")) {
    node.setAttribute("aria-label", t(node.dataset.i18nAria));
  }
  for (const node of document.querySelectorAll("[data-i18n-placeholder]")) {
    node.placeholder = t(node.dataset.i18nPlaceholder);
  }

  dateFormat = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" });
  numberFormat = new Intl.NumberFormat(locale);

  for (const button of langButtons) {
    const active = button.dataset.lang === state.lang;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  }

  populateModels(state.model);
  populateAgents(state.agent);
  updateChrome();
  renderConversations();
  renderMessages();
  renderAttachments();
  updateNotice();
  updateComposerStatus();
  syncControls();
  syncRailToggle();
  if (persist) saveLanguage();
}

async function api(path, options = {}) {
  const method = String(options.method || "GET").toUpperCase();
  const headers = { ...(options.headers || {}) };
  if (method !== "GET" && method !== "HEAD") headers["x-forma-request"] = "1";
  const response = await fetch(path, { cache: "no-store", ...options, headers });
  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }
  if (!response.ok) throw new Error(data?.error || `HTTP ${response.status}`);
  return data;
}

function preferredModel() {
  const exact = state.models.find((model) => model.id === "google/gemini-2.5-flash-lite");
  if (exact) return exact.id;
  const flash = state.models.find((model) => model.free && /flash/i.test(model.modelID));
  if (flash) return flash.id;
  const free = state.models.find((model) => model.free);
  if (free) return free.id;
  return state.models[0]?.id || "";
}

function providerLabel(provider) {
  if (provider === "opencode") return "OpenCode";
  return String(provider || "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function preferredForProvider(provider) {
  const items = state.models.filter((model) => model.providerID === provider);
  if (!items.length) return "";
  const exact = items.find((model) => model.id === "google/gemini-2.5-flash-lite");
  if (exact) return exact.id;
  const flash = items.find((model) => model.free && /flash/i.test(model.modelID || model.id));
  if (flash) return flash.id;
  const free = items.find((model) => model.free);
  return free?.id || items[0].id;
}

function modelLabel(model) {
  const name = String(model?.name || "").trim();
  if (name) return name;
  return String(model?.id || model || "")
    .replace(/^.*\//, "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function providerForModel(modelId) {
  const id = String(modelId || "").trim();
  if (!id) return "";
  const entry = state.models.find((model) => model.id === id);
  if (entry?.providerID) return entry.providerID;
  const prefix = id.includes("/") ? id.split("/")[0] : "";
  return prefix;
}

const selectControls = new Map();

function getSelect(button) {
  return button ? selectControls.get(button) || null : null;
}

function selectValue(button) {
  return getSelect(button)?.value || "";
}

function selectedIndex(control) {
  const index = control.items.findIndex((item) => item.value === control.value);
  return index >= 0 ? index : 0;
}

function setActiveOption(control, index) {
  const options = Array.from(control.menu.children);
  if (!options.length) {
    control.active = -1;
    return;
  }
  const next = Math.max(0, Math.min(options.length - 1, index));
  for (const option of options) option.classList.remove("is-active");
  options[next].classList.add("is-active");
  control.active = next;
  options[next].focus({ preventScroll: true });
  options[next].scrollIntoView({ block: "nearest" });
}

function openSelect(control, index) {
  if (!control || control.button.disabled || !control.items.length) return;
  for (const other of selectControls.values()) {
    if (other !== control) closeSelect(other);
  }
  control.menu.hidden = false;
  control.wrap.classList.add("is-open");
  control.button.setAttribute("aria-expanded", "true");

  const buttonRect = control.button.getBoundingClientRect();
  const menuWidth = Math.min(control.menu.getBoundingClientRect().width, window.innerWidth - 16);
  control.menu.style.left = `${Math.max(8, Math.min(buttonRect.left, window.innerWidth - menuWidth - 8))}px`;
  control.menu.style.right = "auto";
  control.menu.style.top = "auto";
  control.menu.style.bottom = `${Math.max(8, window.innerHeight - buttonRect.top + 6)}px`;

  setActiveOption(control, typeof index === "number" ? index : selectedIndex(control));
}

function closeSelect(control, { focus = false } = {}) {
  if (!control || control.menu.hidden) return;
  control.menu.hidden = true;
  control.wrap.classList.remove("is-open");
  control.button.setAttribute("aria-expanded", "false");
  if (focus) control.button.focus({ preventScroll: true });
}

function commitSelect(control, index) {
  const item = control.items[index];
  if (!item) return;
  const changed = item.value !== control.value;
  control.value = item.value;
  control.valueEl.textContent = item.label;
  control.button.title = item.title || item.label;
  for (const option of control.menu.children) {
    const selected = option.dataset.value === item.value;
    option.setAttribute("aria-selected", String(selected));
    const check = option.querySelector(".chat-select-option-check");
    if (check) check.hidden = !selected;
  }
  closeSelect(control, { focus: true });
  if (changed) control.onChange?.(item.value);
}

function setSelectOptions(control, items, value, disabled = false) {
  if (!control) return;
  control.items = items;
  control.value = value;
  const selected = items.find((item) => item.value === value);
  control.valueEl.textContent = selected?.label || "";
  control.button.title = selected?.title || selected?.label || "";
  control.button.disabled = Boolean(disabled);
  if (control.button.disabled) closeSelect(control);

  const fragment = document.createDocumentFragment();
  items.forEach((item, index) => {
    const option = document.createElement("div");
    option.className = "chat-select-option";
    option.dataset.value = item.value;
    option.dataset.index = String(index);
    option.setAttribute("role", "option");
    option.setAttribute("aria-selected", String(item.value === value));
    option.tabIndex = -1;
    if (item.title) option.title = item.title;

    const label = document.createElement("span");
    label.className = "chat-select-option-label";
    label.textContent = item.label;

    const check = document.createElement("span");
    check.className = "chat-select-option-check";
    check.setAttribute("aria-hidden", "true");
    check.textContent = "✓";
    check.hidden = item.value !== value;

    option.append(label, check);
    fragment.append(option);
  });
  control.menu.replaceChildren(fragment);
  closeSelect(control);
}

function setSelectDisabled(button, disabled) {
  const control = getSelect(button);
  if (!control) return;
  control.button.disabled = Boolean(disabled);
  if (control.button.disabled) closeSelect(control);
}

function setupSelect(button, onChange) {
  if (!button) return null;
  const wrap = button.closest(".chat-select");
  const menu = wrap?.querySelector(".chat-select-menu");
  const valueEl = button.querySelector(".chat-select-value");
  if (!wrap || !menu || !valueEl) return null;

  const control = { button, wrap, menu, valueEl, items: [], value: "", active: -1, onChange };
  selectControls.set(button, control);

  button.addEventListener("click", () => {
    if (button.disabled) return;
    if (menu.hidden) openSelect(control);
    else closeSelect(control, { focus: true });
  });

  button.addEventListener("keydown", (event) => {
    if (button.disabled) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (menu.hidden) {
        openSelect(control, event.key === "ArrowUp" ? control.items.length - 1 : selectedIndex(control));
      } else {
        setActiveOption(control, control.active + (event.key === "ArrowDown" ? 1 : -1));
      }
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (menu.hidden) openSelect(control);
      else commitSelect(control, control.active);
      return;
    }
    if (event.key === "Escape" && !menu.hidden) {
      event.preventDefault();
      closeSelect(control, { focus: true });
    }
  });

  menu.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setActiveOption(control, control.active + (event.key === "ArrowDown" ? 1 : -1));
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      setActiveOption(control, event.key === "Home" ? 0 : control.items.length - 1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      commitSelect(control, control.active);
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeSelect(control, { focus: true });
    } else if (event.key === "Tab") {
      closeSelect(control);
    }
  });

  menu.addEventListener("click", (event) => {
    const option = event.target instanceof Element ? event.target.closest(".chat-select-option") : null;
    if (!option || !menu.contains(option)) return;
    commitSelect(control, Number(option.dataset.index));
  });

  return control;
}

function populateProviders(selected) {
  if (!els.providerSelect) return "";
  const providers = [];
  for (const model of state.models) {
    if (model.providerID && !providers.includes(model.providerID)) providers.push(model.providerID);
  }
  const current = providers.includes(selected) ? selected : providers[0] || "";
  els.providerWrap.hidden = !providers.length || state.backend !== "opencode";
  if (!providers.length) {
    setSelectOptions(getSelect(els.providerSelect), [{ value: "", label: t("modelUnavailable") }], "", true);
    return "";
  }
  const items = providers.map((provider) => ({ value: provider, label: providerLabel(provider) }));
  setSelectOptions(getSelect(els.providerSelect), items, current, state.busy);
  els.providerSelect.title = t("providerTitle", { provider: providerLabel(current) });
  return current;
}

function updateProviderChip() {
  if (!els.providerChip || !els.providerHead) return;
  const provider = state.backend === "opencode" ? state.provider || providerForModel(state.model) : "";
  if (!provider) {
    els.providerChip.hidden = true;
    return;
  }
  const label = providerLabel(provider);
  els.providerHead.textContent = label;
  els.providerChip.hidden = false;
  els.providerChip.title = t("providerTitle", { provider: label });
}

function populateModels(selected) {
  const desired = String(selected || selectValue(els.modelSelect) || state.model || "").trim();
  const desiredProvider = providerForModel(desired);
  if (desiredProvider) state.provider = desiredProvider;
  const modelControl = getSelect(els.modelSelect);
  if (!state.models.length) {
    state.provider = state.provider || desiredProvider;
    populateProviders(state.provider);
    setSelectOptions(
      modelControl,
      [{ value: desired, label: desired ? modelLabel({ id: desired }) : t("modelUnavailable") }],
      desired,
      true,
    );
    state.model = desired;
    updateProviderChip();
    return;
  }
  if (!state.models.some((model) => model.providerID === state.provider)) {
    state.provider = state.models[0].providerID;
  }
  state.provider = populateProviders(state.provider) || state.models[0].providerID;
  const visible = state.models.filter((model) => model.providerID === state.provider);
  let current = desired;
  if (!visible.some((model) => model.id === current)) current = visible[0]?.id || "";
  const items = visible.map((model) => ({
    value: model.id,
    label: `${modelLabel(model)}${model.free ? ` · ${t("free")}` : ""}`,
    title: `${model.id}${model.context ? ` · ${numberFormat.format(model.context)} ctx` : ""}`,
  }));
  setSelectOptions(modelControl, items, current, state.busy || !visible.length);
  state.model = current;
  updateProviderChip();
}

function populateAgents(selected) {
  const current = selected || selectValue(els.agentSelect) || state.agent || "build";
  const agents = state.agents.length ? state.agents : [{ id: "build", name: "Build" }];
  const items = agents.map((agent) => ({ value: agent.id, label: agent.name || agent.id }));
  if (current && !agents.some((agent) => agent.id === current)) {
    items.push({ value: current, label: current });
  }
  const value = current || agents[0].id;
  setSelectOptions(getSelect(els.agentSelect), items, value, state.busy);
  state.agent = value;
}

function setupSelects() {
  setupSelect(els.providerSelect, () => {
    state.provider = selectValue(els.providerSelect);
    state.model = preferredForProvider(state.provider);
    populateModels(state.model);
    updateChrome();
    updateNotice();
    if (state.conversation) updateConversation({ model: state.model }).catch(() => {});
  });
  setupSelect(els.modelSelect, () => {
    state.model = selectValue(els.modelSelect);
    state.provider = providerForModel(state.model) || state.provider;
    populateProviders(state.provider);
    updateChrome();
    updateNotice();
    if (state.conversation) updateConversation({ model: state.model }).catch(() => {});
  });
  setupSelect(els.agentSelect, () => {
    state.agent = selectValue(els.agentSelect);
    updateChrome();
    if (state.conversation) updateConversation({ agent: state.agent }).catch(() => {});
  });

  document.addEventListener("pointerdown", (event) => {
    if (!(event.target instanceof Element)) return;
    for (const control of selectControls.values()) {
      if (!control.menu.hidden && !control.wrap.contains(event.target)) closeSelect(control);
    }
  });
}

async function loadConfig() {
  const data = await api("/api/chat/config");
  if (!data?.ok) throw new Error(data?.error || "Invalid response");
  state.config = data.config;
  state.opencode = data.opencode;
  if (!state.conversation) {
    state.backend = state.config.backend;
    state.model = state.config.model || "";
    state.agent = state.config.agent || "build";
    state.provider = providerForModel(state.model);
  }
  updateBackendStatus();
  updateProviderChip();
}

async function loadModels() {
  try {
    const data = await api("/api/chat/models");
    state.models = Array.isArray(data.models) ? data.models : [];
    state.modelsError = data.error || "";
    if (data.opencode) state.opencode = data.opencode;
    if (!state.model) state.model = state.config?.model || preferredModel();
    populateModels(state.model);
  } catch (error) {
    state.models = [];
    state.modelsError = error.message;
    populateModels(state.model);
  }
}

async function loadAgents() {
  try {
    const data = await api("/api/chat/agents");
    state.agents = Array.isArray(data.agents) ? data.agents : [];
    if (data.opencode) state.opencode = data.opencode;
    populateAgents(state.agent);
  } catch {
    state.agents = [{ id: "build", name: "Build" }];
    populateAgents("build");
  }
}

async function loadConversations() {
  const data = await api("/api/chat/conversations");
  state.conversations = Array.isArray(data.items) ? data.items : [];
  renderConversations();
}

function directReady() {
  return Boolean(state.config?.direct?.baseUrl && (state.model || state.config?.direct?.model));
}

function updateBackendStatus() {
  const isOpenCode = state.backend === "opencode";
  const ready = isOpenCode ? Boolean(state.opencode?.available) : directReady();
  els.railDot.className = `dot ${ready ? "ok" : "bad"}`;
  els.railStatus.textContent = isOpenCode
    ? state.opencode?.available
      ? t("openCodeReady", { version: state.opencode.version || "" })
      : t("openCodeMissing")
    : directReady()
      ? t("directReady")
      : t("directMissing");
}

function updateComposerStatus() {
  if (state.backend === "opencode") {
    els.composerStatus.textContent = state.opencode?.available
      ? t("openCodeReady", { version: state.opencode.version || "" })
      : t("openCodeMissing");
  } else {
    els.composerStatus.textContent = directReady() ? t("directReady") : t("directMissing");
  }
}

function updateChrome() {
  const conv = state.conversation;
  els.chatTitle.textContent = conv?.title || t("untitledChat");
  els.renameChat.hidden = !conv;
  els.deleteChat.hidden = !conv;
  const model = state.backend === "direct" ? state.model || state.config?.direct?.model || "" : state.model;
  const parts = [
    state.backend === "opencode" ? t("backendOpenCode") : t("backendDirect"),
    model ? model.split("/").pop() : "",
    state.backend === "opencode" ? state.agent : "",
  ].filter(Boolean);
  els.chatMeta.textContent = parts.join(" · ");
  document.title = conv ? `${conv.title} — Devill Studio Chat` : t("document.title");
  updateBackendStatus();
  updateProviderChip();
  updateComposerStatus();
}

function updateNotice() {
  let message = "";
  let showSettings = false;
  if (state.backend === "opencode" && state.opencode && !state.opencode.available) {
    message = t("noticeOpenCodeMissing");
    showSettings = true;
  } else if (state.backend === "opencode" && !state.models.length && state.modelsError) {
    message = t("noticeModelsFailed", { error: state.modelsError });
    showSettings = true;
  } else if (state.backend === "direct" && !state.config?.direct?.baseUrl) {
    message = t("noticeDirectMissing");
    showSettings = true;
  } else if (state.backend === "direct" && !(state.model || state.config?.direct?.model)) {
    message = t("noticeDirectModel");
    showSettings = true;
  }

  els.chatNotice.innerHTML = "";
  if (!message) {
    els.chatNotice.hidden = true;
    return;
  }
  els.chatNotice.hidden = false;
  const span = document.createElement("span");
  span.textContent = message;
  els.chatNotice.append(span);
  if (showSettings) {
    const link = document.createElement("a");
    link.href = "/settings.html";
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = t("openSettings");
    els.chatNotice.append(link);
  }
}

function updateSendState() {
  const uploading = state.attachments.some((item) => item.pending);
  const hasContent = els.prompt.value.trim().length > 0 || state.attachments.length > 0;
  const canSend = !state.busy && !state.loading && !uploading && hasContent;
  els.sendBtn.disabled = !canSend;
  els.sendBtn.setAttribute("aria-disabled", String(!canSend));
}

function syncControls() {
  const locked = Boolean(state.conversation && state.messages.length > 0);
  for (const button of els.backendSwitch.querySelectorAll("button")) {
    button.disabled = state.busy || locked;
    button.title = locked ? t("backendLocked") : "";
  }
  updateSendState();
  els.stopBtn.hidden = !state.busy;
  els.stopBtn.disabled = false;
  els.newChat.disabled = state.busy;
  els.refreshChats.disabled = state.busy;
  setSelectDisabled(els.providerSelect, state.busy || !state.models.length);
  setSelectDisabled(els.modelSelect, state.busy || !state.models.length);
  setSelectDisabled(els.agentSelect, state.busy);
  els.directModel.disabled = state.busy;
  els.uploadBtn.disabled = state.busy || state.backend !== "opencode" || state.attachments.some((item) => item.pending);
  els.attachStudio.disabled = state.busy;
  const uploadTitle = state.backend === "direct" ? t("uploadBackend") : t("uploadTitle");
  els.uploadBtn.title = uploadTitle;
  els.uploadBtn.setAttribute("aria-label", uploadTitle);
  for (const item of els.conversationList.querySelectorAll(".conversation-item")) {
    item.classList.toggle("disabled", state.busy);
    item.setAttribute("aria-disabled", state.busy ? "true" : "false");
  }
}

function setBusy(value) {
  state.busy = value;
  if (!value) {
    els.stopBtn.textContent = t("stop");
  }
  syncControls();
}

function railIsOpen() {
  return document.body.classList.contains("rail-open");
}

function railFocusable() {
  return Array.from(
    els.chatRail.querySelectorAll(
      'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((node) => node.getClientRects().length > 0);
}

function syncRailToggle() {
  if (!els.railToggle) return;
  const open = railIsOpen();
  const label = t("openHistory");
  els.railToggle.setAttribute("aria-expanded", String(open));
  els.railToggle.title = label;
  els.railToggle.setAttribute("aria-label", label);
}

function setRail(open, { restoreFocus = false } = {}) {
  const wasOpen = railIsOpen();
  document.body.classList.toggle("rail-open", open);
  els.railBackdrop.hidden = !open;

  if (open) {
    els.chatRail.inert = false;
    els.chatRail.removeAttribute("aria-hidden");
    if (els.chatMain) els.chatMain.inert = true;
    if (els.chatTopbar) els.chatTopbar.inert = true;
    syncRailToggle();
    requestAnimationFrame(() => {
      if (!railIsOpen()) return;
      const first = railFocusable()[0];
      if (first) first.focus({ preventScroll: true });
    });
    return;
  }

  if (els.chatMain) els.chatMain.inert = false;
  if (els.chatTopbar) els.chatTopbar.inert = false;
  syncRailToggle();
  if (wasOpen && (restoreFocus || els.chatRail.contains(document.activeElement))) {
    els.railToggle.focus({ preventScroll: true });
  }
  els.chatRail.inert = true;
  els.chatRail.setAttribute("aria-hidden", "true");
}

function openRail() {
  setRail(true);
}

function closeRail() {
  setRail(false, { restoreFocus: true });
}

function toggleRail() {
  if (railIsOpen()) closeRail();
  else openRail();
}

function handleRailKeydown(event) {
  if (!railIsOpen()) return;
  if (event.key === "Escape") {
    event.preventDefault();
    closeRail();
    return;
  }
  if (event.key !== "Tab") return;
  const items = railFocusable();
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;
  const inside = els.chatRail.contains(active);
  if (event.shiftKey && (!inside || active === first)) {
    event.preventDefault();
    last.focus({ preventScroll: true });
  } else if (!event.shiftKey && (!inside || active === last)) {
    event.preventDefault();
    first.focus({ preventScroll: true });
  }
}

function dateGroup(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "older";
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const days = Math.round((startOfToday - startOfDate) / 86400000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days <= 7) return "previous7";
  return "older";
}

function renderConversations() {
  els.conversationList.innerHTML = "";
  if (!state.conversations.length) {
    const empty = document.createElement("div");
    empty.className = "conversation-empty";
    empty.textContent = t("noChats");
    els.conversationList.append(empty);
    return;
  }

  const groups = new Map();
  for (const item of state.conversations) {
    const key = dateGroup(item.updated);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }

  for (const key of ["today", "yesterday", "previous7", "older"]) {
    const items = groups.get(key);
    if (!items?.length) continue;
    const label = document.createElement("div");
    label.className = "conversation-group-label";
    label.textContent = t(key);
    els.conversationList.append(label);

    for (const item of items) {
      const row = document.createElement("div");
      row.className = "conversation-item";
      if (state.conversation?.id === item.id) row.classList.add("active");
      row.dataset.id = item.id;
      row.setAttribute("role", "button");
      row.setAttribute("tabindex", "0");
      row.setAttribute("aria-disabled", state.busy ? "true" : "false");
      if (state.busy) row.classList.add("disabled");

      const copy = document.createElement("div");
      copy.className = "conversation-copy";
      const title = document.createElement("span");
      title.className = "conversation-title";
      title.textContent = item.title || t("untitledChat");
      const preview = document.createElement("span");
      preview.className = "conversation-preview";
      preview.textContent = item.preview || t("noConversation");
      copy.append(title, preview);

      const backend = document.createElement("span");
      backend.className = "conversation-backend";
      backend.textContent = item.backend === "direct" ? "API" : "OC";

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "conversation-delete";
      remove.dataset.delete = item.id;
      remove.title = t("deleteChat");
      remove.setAttribute("aria-label", t("deleteChat"));
      remove.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 4.5h10M6 4.5V2.5h4v2M5 4.5l.7 9h4.6l.7-9M7 7v4M9 7v4" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

      row.append(copy, backend, remove);
      els.conversationList.append(row);
    }
  }
}

function formatUsage(usage) {
  if (!usage) return "";
  const tokens = (Number(usage.input) || 0) + (Number(usage.output) || 0);
  const cost = Number(usage.cost) || 0;
  const parts = [];
  if (tokens > 0) parts.push(t("tokens", { count: numberFormat.format(tokens) }));
  if (cost > 0) parts.push(`$${cost.toFixed(cost < 0.01 ? 4 : 3)}`);
  return parts.join(" · ");
}

function shortModel(model) {
  return String(model || "").split("/").pop();
}

function codeBlockHtml(block, appliedCode = "") {
  const lang = (block.lang || "text").trim() || "text";
  const canApply = /^forma/i.test(lang) && state.config?.permission !== "code";
  const applied = Boolean(appliedCode) && block.code.trim() === appliedCode.trim();
  const buttons = [
    `<button type="button" data-code-action="copy">${escapeHtml(t("copy"))}</button>`,
  ];
  if (canApply) {
    buttons.push(
      `<button type="button" class="apply" data-code-action="apply"${applied ? " disabled" : ""}>${escapeHtml(applied ? t("appliedNote") : t("apply"))}</button>`,
    );
  }
  return `<div class="code-block"><div class="code-head"><span class="code-lang">${escapeHtml(lang)}</span><div class="code-actions">${buttons.join("")}</div></div><pre><code>${escapeHtml(block.code)}</code></pre></div>`;
}

function renderInline(text) {
  const codes = [];
  let value = escapeHtml(text).replace(/`([^`\n]+)`/g, (match, code) => {
    codes.push(code);
    return `\u0001IC${codes.length - 1}\u0001`;
  });
  value = value.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+|\/[^\s)]*)\)/g,
    '<a href="$2" target="_blank" rel="noreferrer noopener">$1</a>',
  );
  value = value.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  value = value.replace(/~~([^~]+)~~/g, "<del>$1</del>");
  value = value.replace(/(^|[\s(])(?:\*|_)([^*_\n]+)(?:\*|_)(?=[\s).,!?:;]|$)/g, "$1<em>$2</em>");
  value = value.replace(/\u0001IC(\d+)\u0001/g, (match, index) => `<code>${codes[Number(index)]}</code>`);
  return value;
}

function renderMarkdown(source, appliedCode = "") {
  const blocks = [];
  let text = String(source || "").replace(/\r\n?/g, "\n");
  text = text.replace(/```([^\n`]*)\n([\s\S]*?)```/g, (match, lang, code) => {
    blocks.push({ lang: lang.trim().split(/\s+/)[0], code: code.replace(/\n$/, "") });
    return `\u0000CB${blocks.length - 1}\u0000`;
  });

  const lines = text.split("\n");
  const output = [];
  let paragraph = [];
  let list = null;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    output.push(`<p>${renderInline(paragraph.join("\n")).replace(/\n/g, "<br>")}</p>`);
    paragraph = [];
  };
  const flushList = () => {
    if (!list) return;
    output.push(`<${list.type}>${list.items.map((item) => `<li>${renderInline(item)}</li>`).join("")}</${list.type}>`);
    list = null;
  };

  for (const line of lines) {
    const placeholder = line.trim().match(/^\u0000CB(\d+)\u0000$/);
    if (placeholder) {
      flushParagraph();
      flushList();
      output.push(`\u0000CB${placeholder[1]}\u0000`);
      continue;
    }
    if (!line.trim()) {
      flushParagraph();
      flushList();
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      flushParagraph();
      flushList();
      const level = heading[1].length;
      output.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
      continue;
    }
    if (/^\s*(?:---+|\*\*\*+)\s*$/.test(line)) {
      flushParagraph();
      flushList();
      output.push("<hr>");
      continue;
    }
    const quote = line.match(/^>\s?(.*)$/);
    if (quote) {
      flushParagraph();
      flushList();
      output.push(`<blockquote>${renderInline(quote[1])}</blockquote>`);
      continue;
    }
    const unordered = line.match(/^\s*[-*+]\s+(.*)$/);
    const ordered = line.match(/^\s*\d+\.\s+(.*)$/);
    if (unordered || ordered) {
      flushParagraph();
      const type = unordered ? "ul" : "ol";
      if (!list || list.type !== type) {
        flushList();
        list = { type, items: [] };
      }
      list.items.push((unordered || ordered)[1]);
      continue;
    }
    flushList();
    paragraph.push(line);
  }

  flushParagraph();
  flushList();

  return output
    .join("\n")
    .replace(/\u0000CB(\d+)\u0000/g, (match, index) => codeBlockHtml(blocks[Number(index)], appliedCode));
}

function findFormaBlocks(text) {
  const blocks = [];
  const regex = /```(forma(?:-[a-z0-9]+)?|forma3d)\s*\n([\s\S]*?)```/gi;
  let match;
  while ((match = regex.exec(String(text || "")))) {
    const code = match[2].replace(/\r\n/g, "\n").trim();
    if (code) blocks.push({ lang: match[1], code });
  }
  return blocks;
}

function renderToolCard(tool) {
  const statusClass = /error|failed|cancel/i.test(tool.status) ? "error" : /running|pending/i.test(tool.status) ? "running" : "";
  const title = tool.title && tool.title !== tool.name ? `<span class="tool-status">${escapeHtml(tool.title)}</span>` : "";
  const input = tool.input ? `<div class="tool-row"><span>${escapeHtml(t("toolInput"))}</span><pre>${escapeHtml(tool.input)}</pre></div>` : "";
  const output = tool.output ? `<div class="tool-row"><span>${escapeHtml(t("toolOutput"))}</span><pre>${escapeHtml(tool.output)}</pre></div>` : "";
  return `<details class="tool-card"><summary><i class="tool-dot ${statusClass}"></i><b>${escapeHtml(tool.name)}</b>${title}<span class="tool-status">${escapeHtml(tool.status)}</span></summary><div class="tool-body">${input}${output}</div></details>`;
}

function assistantStatus(message) {
  if (state.busy && state.streamMessage?.id === message.id) {
    const running = [...(message.tools || [])].reverse().find((tool) => /running|pending/i.test(tool.status));
    if (running) return t("runningTool", { tool: running.name });
    if (message.text) return t("streaming");
    return t("connecting", { backend: state.backend === "direct" ? t("backendDirect") : t("backendOpenCode") });
  }
  if (message.stopped) return t("stopped");
  return "";
}

function messageElement(message) {
  const article = document.createElement("article");
  article.className = `message ${message.role}`;
  article.dataset.messageId = message.id;

  if (message.role === "user") {
    const body = document.createElement("div");
    body.className = "message-body";
    const bubble = document.createElement("div");
    bubble.className = "user-bubble";
    bubble.textContent = message.text;
    if (!message.text) bubble.hidden = true;
    const attachments = document.createElement("div");
    attachments.className = "chat-message-attachments";
    attachments.setAttribute("role", "list");
    if (Array.isArray(message.attachments)) {
      for (const item of message.attachments) attachments.append(attachmentElement(item));
    }
    attachments.hidden = !attachments.children.length;
    const meta = document.createElement("div");
    meta.className = "message-meta";
    meta.textContent = `${t("you")} · ${formatTime(message.created)}`;
    body.append(bubble, attachments, meta);
    article.append(body);
    return article;
  }

  const avatar = document.createElement("div");
  avatar.className = "assistant-avatar";
  avatar.textContent = "F";
  const body = document.createElement("div");
  body.className = "message-body";
  body.innerHTML = `
    <div class="message-meta"><b>${escapeHtml(t("assistantName"))}</b><span>${escapeHtml(shortModel(message.model))}</span><span>${formatTime(message.created)}</span></div>
    <div class="tool-list"></div>
    <div class="markdown"></div>
    <div class="message-error" hidden></div>
    <div class="apply-error" hidden></div>
    <div class="message-status" hidden></div>
    <div class="message-foot"></div>
  `;
  article.append(avatar, body);
  updateAssistantElement(article, message);
  return article;
}

function updateAssistantElement(article, message) {
  const body = article.querySelector(".message-body");
  if (!body) return;
  const toolList = body.querySelector(".tool-list");
  const markdown = body.querySelector(".markdown");
  const error = body.querySelector(".message-error");
  const applyError = body.querySelector(".apply-error");
  const status = body.querySelector(".message-status");
  const foot = body.querySelector(".message-foot");

  toolList.innerHTML = (message.tools || []).map(renderToolCard).join("");
  toolList.hidden = !(message.tools || []).length;
  markdown.innerHTML = message.text ? renderMarkdown(message.text, message.appliedCode || "") : "";
  markdown.hidden = !message.text;

  if (message.error) {
    error.hidden = false;
    error.textContent = `${t("errorLabel")}: ${message.error}`;
  } else {
    error.hidden = true;
    error.textContent = "";
  }

  if (message.applyError) {
    applyError.hidden = false;
    applyError.textContent = t("applyRejected", { error: message.applyError });
  } else {
    applyError.hidden = true;
    applyError.textContent = "";
  }

  const statusText = assistantStatus(message);
  if (statusText) {
    status.hidden = false;
    status.innerHTML = `<span class="typing"><i></i><i></i><i></i></span><span>${escapeHtml(statusText)}</span>`;
  } else {
    status.hidden = true;
    status.innerHTML = "";
  }

  const footParts = [];
  const usage = formatUsage(message.usage);
  if (usage) footParts.push(`<span>${escapeHtml(usage)}</span>`);
  if (message.applied) footParts.push(`<span class="applied-note">✓ ${escapeHtml(t("appliedNote"))}</span>`);
  if (message.stopped && !state.busy) footParts.push(`<span>${escapeHtml(t("stopped"))}</span>`);
  foot.innerHTML = footParts.join("");
  foot.hidden = !footParts.length;
}

function formatTime(iso) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "" : dateFormat.format(date);
}

function renderMessages({ preserveScroll = false } = {}) {
  const stick = state.stickToBottom;
  const previousBottom = els.messageScroll.scrollHeight - els.messageScroll.scrollTop;
  els.messageList.innerHTML = "";
  els.chatEmpty.hidden = state.messages.length > 0;
  for (const message of state.messages) {
    els.messageList.append(messageElement(message));
  }
  if (!preserveScroll) {
    if (stick) requestAnimationFrame(() => scrollToBottom(true));
  } else if (stick) {
    requestAnimationFrame(() => {
      els.messageScroll.scrollTop = els.messageScroll.scrollHeight - els.messageScroll.clientHeight;
    });
  } else {
    requestAnimationFrame(() => {
      els.messageScroll.scrollTop = els.messageScroll.scrollHeight - previousBottom;
    });
  }
}

function scheduleAssistantUpdate(message) {
  if (renderFrame) return;
  renderFrame = requestAnimationFrame(() => {
    renderFrame = null;
    const article = els.messageList.querySelector(`[data-message-id="${message.id}"]`);
    if (article) updateAssistantElement(article, message);
    if (state.stickToBottom) scrollToBottom();
  });
}

function scrollToBottom(force = false) {
  if (!force && !state.stickToBottom) return;
  els.messageScroll.scrollTop = els.messageScroll.scrollHeight;
}

function nearBottom() {
  return els.messageScroll.scrollHeight - els.messageScroll.scrollTop - els.messageScroll.clientHeight < 130;
}

function readStudioCode() {
  try {
    return localStorage.getItem(STORAGE_CODE) || "";
  } catch {
    return "";
  }
}

function shortError(value) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  return text.length > 220 ? `${text.slice(0, 217)}...` : text;
}

async function applyToStudio(code, { auto = false, message = null } = {}) {
  if (!code.trim()) return false;
  if (message) message.applyError = "";

  let check;
  try {
    check = await api("/api/validate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code }),
    });
  } catch (error) {
    const detail = shortError(error.message);
    if (message) {
      message.applyError = detail;
      scheduleAssistantUpdate(message);
    }
    showToast(t("applyRejected", { error: detail }), "error", 6200);
    return false;
  }
  if (!check?.ok) {
    const detail = shortError(check?.error) || t("applyFailed");
    if (message) {
      message.applyError = detail;
      scheduleAssistantUpdate(message);
    }
    showToast(t("applyRejected", { error: detail }), "error", 6200);
    return false;
  }

  try {
    localStorage.setItem(STORAGE_CODE, code);
    localStorage.removeItem(STORAGE_EXAMPLE);
    localStorage.setItem(STORAGE_APPLY, JSON.stringify({ code, at: Date.now() }));
  } catch {
    // The studio can still receive the code through the channel.
  }
  channel?.postMessage({ type: "apply-script", code, run: true });
  showToast(t(auto ? "appliedAuto" : "applied"));
  if (message) {
    message.applied = true;
    message.appliedCode = code;
    scheduleAssistantUpdate(message);
  }
  return true;
}

async function maybeAutoApply(message) {
  if (state.config?.permission !== "auto") return;
  if (message.error || message.stopped) return;
  const blocks = findFormaBlocks(message.text);
  if (!blocks.length) return;
  const code = blocks[blocks.length - 1].code;
  if (message.appliedCode === code) return;
  await applyToStudio(code, { auto: true, message });
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(t("copied"));
    return;
  } catch {
    // Fallback for unfocused or non-secure contexts.
  }
  const helper = document.createElement("textarea");
  helper.value = text;
  helper.setAttribute("readonly", "");
  helper.style.position = "fixed";
  helper.style.top = "-1000px";
  document.body.append(helper);
  helper.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  helper.remove();
  showToast(ok ? t("copied") : t("copyFailed"), ok ? "ok" : "error");
}

function updateContextChip() {
  els.contextChip.hidden = !state.attachStudio;
  els.attachStudio.classList.toggle("active", state.attachStudio);
  els.attachStudio.setAttribute("aria-pressed", String(state.attachStudio));
}

function toggleAttach() {
  if (!state.attachStudio) {
    const code = readStudioCode();
    if (!code.trim()) {
      showToast(t("studioCodeMissing"), "info");
      return;
    }
    if (code.length > 120000) {
      showToast(t("contextTooLarge"), "error");
      return;
    }
  }
  state.attachStudio = !state.attachStudio;
  updateContextChip();
}

function formatBytes(value) {
  const bytes = Math.max(0, Number(value) || 0);
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${Math.round((bytes / (1024 * 1024)) * 10) / 10} MB`;
}

const FILE_ICON =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9 1.5H4.5A1.5 1.5 0 0 0 3 3v10a1.5 1.5 0 0 0 1.5 1.5h7A1.5 1.5 0 0 0 13 13V5.5L9 1.5Z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M9 1.8V5.5h3.7" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>';
const IMAGE_ICON =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="2.5" width="12" height="11" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="5.6" cy="6" r="1.2" fill="none" stroke="currentColor" stroke-width="1.1"/><path d="m2.6 11.5 3.2-3.1 2.3 2.1 2-1.8 3.1 2.8" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function attachmentElement(item, { removable = false } = {}) {
  const chip = document.createElement("div");
  chip.className = "chat-attachment";
  chip.setAttribute("role", "listitem");
  if (item.pending) chip.classList.add("is-pending");

  const thumb = document.createElement("span");
  thumb.className = "chat-attachment-thumb";
  if (item.preview) {
    const image = document.createElement("img");
    image.src = item.preview;
    image.alt = "";
    thumb.append(image);
  } else {
    thumb.innerHTML = item.kind === "image" ? IMAGE_ICON : FILE_ICON;
  }

  const meta = document.createElement("span");
  meta.className = "chat-attachment-meta";
  const name = document.createElement("b");
  name.textContent = item.name;
  name.title = item.name;
  const detail = document.createElement("small");
  detail.textContent = item.pending
    ? t("attachmentUploading")
    : `${formatBytes(item.size)} · ${item.kind === "image" ? t("imageLabel") : t("fileLabel")}`;
  meta.append(name, detail);

  chip.append(thumb, meta);
  if (removable) {
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "chat-attachment-remove";
    remove.setAttribute("aria-label", t("attachmentRemove", { name: item.name }));
    remove.title = t("attachmentRemove", { name: item.name });
    const glyph = document.createElement("span");
    glyph.setAttribute("aria-hidden", "true");
    glyph.textContent = "×";
    remove.append(glyph);
    remove.addEventListener("click", () => removeAttachment(item.id));
    chip.append(remove);
  }
  return chip;
}

function renderAttachments() {
  if (!els.attachmentStrip) return;
  els.attachmentStrip.innerHTML = "";
  els.attachmentStrip.hidden = !state.attachments.length;
  for (const item of state.attachments) {
    els.attachmentStrip.append(attachmentElement(item, { removable: true }));
  }
}

function removeAttachment(id) {
  const index = state.attachments.findIndex((item) => item.id === id);
  if (index < 0) return;
  const [item] = state.attachments.splice(index, 1);
  if (item.preview) URL.revokeObjectURL(item.preview);
  renderAttachments();
  updateSendState();
}

function clearAttachments({ revoke = true } = {}) {
  for (const item of state.attachments) {
    if (item.preview && revoke) URL.revokeObjectURL(item.preview);
  }
  state.attachments = [];
  renderAttachments();
  updateSendState();
}

async function uploadFiles(fileList) {
  if (state.busy || state.backend !== "opencode") return;
  const files = Array.from(fileList || []);
  if (!files.length) return;
  const room = UPLOAD_LIMIT - state.attachments.length;
  if (room <= 0) {
    showToast(t("uploadLimit", { count: UPLOAD_LIMIT }), "info");
    return;
  }
  if (files.length > room) showToast(t("uploadLimit", { count: UPLOAD_LIMIT }), "info");

  for (const file of files.slice(0, room)) {
    if (!UPLOAD_EXTENSIONS.test(file.name)) {
      showToast(t("uploadType", { name: file.name }), "error");
      continue;
    }
    if (file.size > UPLOAD_MAX_BYTES) {
      showToast(t("uploadTooLarge", { name: file.name }), "error");
      continue;
    }

    const pending = {
      id: `pending_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      size: file.size,
      mime: file.type || "",
      kind: String(file.type || "").startsWith("image/") ? "image" : "file",
      preview: String(file.type || "").startsWith("image/") ? URL.createObjectURL(file) : "",
      pending: true,
    };
    state.attachments.push(pending);
    renderAttachments();
    syncControls();

    try {
      const response = await fetch(`/api/chat/upload?name=${encodeURIComponent(file.name)}`, {
        method: "POST",
        headers: {
          "content-type": file.type || "application/octet-stream",
          "x-forma-request": "1",
        },
        body: file,
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.ok) throw new Error(data?.error || `HTTP ${response.status}`);
      Object.assign(pending, data.attachment, { pending: false });
    } catch (error) {
      state.attachments = state.attachments.filter((item) => item !== pending);
      if (pending.preview) URL.revokeObjectURL(pending.preview);
      showToast(t("uploadFailed", { name: file.name, error: error.message }), "error", 5600);
    }
    renderAttachments();
    syncControls();
  }
}

function autoGrow() {
  els.prompt.style.height = "auto";
  els.prompt.style.height = `${Math.min(190, els.prompt.scrollHeight)}px`;
}

function setBackend(backend, { persist = true } = {}) {
  const next = backend === "direct" ? "direct" : "opencode";
  if (state.conversation && state.messages.length > 0 && next !== state.backend) return;
  state.backend = next;
  for (const button of els.backendSwitch.querySelectorAll("button")) {
    const active = button.dataset.backend === state.backend;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  }
  const opencodeOnly = state.backend === "opencode";
  els.providerWrap.hidden = !opencodeOnly;
  els.modelWrap.hidden = !opencodeOnly;
  els.agentWrap.hidden = !opencodeOnly;
  els.directWrap.hidden = opencodeOnly;

  if (state.backend === "direct") {
    state.model = state.model || state.config?.direct?.model || "";
    els.directModel.value = state.model;
    if (state.attachments.length) {
      clearAttachments();
      showToast(t("uploadBackend"), "info");
    }
  } else {
    if (!state.model || !state.models.some((model) => model.id === state.model)) {
      state.model = state.config?.model || preferredModel();
    }
    populateModels(state.model);
  }
  syncControls();
  updateChrome();
  updateNotice();
  if (persist && state.conversation && state.messages.length === 0) {
    updateConversation({ backend: state.backend }).catch(() => {});
  }
}

function updateConversation(patch) {
  if (!state.conversation) return Promise.resolve(null);
  return api(`/api/chat/conversations/${state.conversation.id}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(patch),
  }).then((data) => {
    if (data?.conversation) {
      state.conversation.title = data.conversation.title;
      state.conversation.updated = data.conversation.updated;
      updateChrome();
    }
    return data;
  });
}

function updateActiveStorage(id) {
  try {
    if (id) localStorage.setItem(STORAGE_ACTIVE, id);
    else localStorage.removeItem(STORAGE_ACTIVE);
  } catch {
    // Ignore storage failures.
  }
}

function setConversation(conversation) {
  state.conversation = conversation;
  state.messages = conversation.messages || [];
  state.backend = conversation.backend === "direct" ? "direct" : "opencode";
  state.model = conversation.model || state.model;
  state.agent = conversation.agent || state.agent;
  state.provider = providerForModel(state.model) || state.provider;
  state.stickToBottom = true;
  updateActiveStorage(conversation.id);
  setBackend(state.backend, { persist: false });
  if (state.backend === "direct") {
    state.model = conversation.model || state.config?.direct?.model || "";
    els.directModel.value = state.model;
  } else {
    populateModels(state.model);
    populateAgents(state.agent);
  }
  updateChrome();
  renderMessages();
  renderConversations();
  updateNotice();
  syncControls();
  setRail(false, { restoreFocus: true });
  requestAnimationFrame(() => els.chatTitle.focus({ preventScroll: true }));
}

function newChat() {
  if (state.busy) return;
  state.conversation = null;
  state.messages = [];
  state.streamMessage = null;
  state.backend = state.config?.backend || "opencode";
  state.model = state.config?.model || preferredModel();
  state.agent = state.config?.agent || "build";
  state.provider = providerForModel(state.model) || state.provider;
  state.stickToBottom = true;
  updateActiveStorage(null);
  els.prompt.value = "";
  autoGrow();
  setBackend(state.backend, { persist: false });
  if (state.backend === "direct") {
    state.model = state.config?.direct?.model || "";
    els.directModel.value = state.model;
  } else {
    populateModels(state.model);
    populateAgents(state.agent);
  }
  updateChrome();
  renderMessages();
  renderConversations();
  updateNotice();
  syncControls();
  clearAttach();
  clearAttachments();
  setRail(false, { restoreFocus: true });
  els.prompt.focus();
}

function clearAttach() {
  state.attachStudio = false;
  updateContextChip();
}

async function selectConversation(id) {
  if (state.busy || !id) return;
  try {
    const data = await api(`/api/chat/conversations/${id}`);
    if (!data?.conversation) throw new Error("Invalid response");
    setConversation(data.conversation);
    clearAttach();
    clearAttachments();
    requestAnimationFrame(() => scrollToBottom(true));
  } catch (error) {
    showToast(t("loadFailed", { error: error.message }), "error");
    loadConversations().catch(() => {});
  }
}

async function deleteChat(id) {
  if (state.busy) return;
  const item = state.conversations.find((entry) => entry.id === id);
  if (!item) return;
  if (!window.confirm(t("deleteChatConfirm", { title: item.title }))) return;
  try {
    await api(`/api/chat/conversations/${id}`, { method: "DELETE" });
    if (state.conversation?.id === id) newChat();
    await loadConversations();
  } catch (error) {
    showToast(t("deleteFailed", { error: error.message }), "error");
  }
}

async function renameChat() {
  if (!state.conversation || state.busy) return;
  const title = window.prompt(t("renamePrompt"), state.conversation.title);
  if (!title || !title.trim() || title.trim() === state.conversation.title) return;
  try {
    await updateConversation({ title: title.trim() });
    await loadConversations();
  } catch (error) {
    showToast(t("renameFailed", { error: error.message }), "error");
  }
}

async function createConversation() {
  const model = selectedModel();
  const data = await api("/api/chat/conversations", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      backend: state.backend,
      model,
      agent: state.agent,
    }),
  });
  if (!data?.conversation) throw new Error("Invalid response");
  state.conversation = data.conversation;
  state.messages = data.conversation.messages || [];
  updateActiveStorage(data.conversation.id);
  updateChrome();
  return data.conversation;
}

function selectedModel() {
  if (state.backend === "direct") {
    return (els.directModel.value || state.model || state.config?.direct?.model || "").trim();
  }
  return (selectValue(els.modelSelect) || state.model || "").trim();
}

function selectedAgent() {
  return (selectValue(els.agentSelect) || state.agent || "build").trim();
}

async function readNdjson(body, onEvent) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let index;
    while ((index = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, index).trim();
      buffer = buffer.slice(index + 1);
      if (!line) continue;
      try {
        onEvent(JSON.parse(line));
      } catch {
        // Ignore malformed event lines.
      }
    }
  }
  if (buffer.trim()) {
    try {
      onEvent(JSON.parse(buffer.trim()));
    } catch {
      // Ignore a partial trailing line.
    }
  }
}

function handleEvent(event, assistant) {
  if (!event || typeof event !== "object") return;
  if (event.type === "start") {
    state.started = true;
    assistant.id = event.message?.id || assistant.id;
    assistant.model = event.message?.model || assistant.model;
    assistant.status = "streaming";
    if (
      ["auto", "confirm", "code"].includes(event.permission) &&
      event.permission !== state.config?.permission
    ) {
      state.config = { ...(state.config || {}), permission: event.permission };
      renderMessages();
    }
    if (event.conversation && state.conversation) {
      state.conversation.title = event.conversation.title || state.conversation.title;
      state.conversation.updated = event.conversation.updated || state.conversation.updated;
      updateChrome();
    }
    const article = els.messageList.querySelector(`[data-message-id="${assistant.id}"]`);
    if (!article) renderMessages();
    else scheduleAssistantUpdate(assistant);
    return;
  }
  if (event.type === "text") {
    assistant.text = event.text || "";
    assistant.status = "streaming";
    scheduleAssistantUpdate(assistant);
    return;
  }
  if (event.type === "delta") {
    assistant.text = `${assistant.text || ""}${event.text || ""}`;
    assistant.status = "streaming";
    scheduleAssistantUpdate(assistant);
    return;
  }
  if (event.type === "tool") {
    const tool = event.tool;
    if (!tool) return;
    assistant.tools = assistant.tools || [];
    const index = assistant.tools.findIndex((entry) => entry.id === tool.id);
    if (index >= 0) assistant.tools[index] = tool;
    else assistant.tools.push(tool);
    scheduleAssistantUpdate(assistant);
    return;
  }
  if (event.type === "usage") {
    assistant.usage = event.usage || assistant.usage;
    scheduleAssistantUpdate(assistant);
    return;
  }
  if (event.type === "error") {
    assistant.error = event.error || t("errorLabel");
    scheduleAssistantUpdate(assistant);
    showToast(event.error || t("errorLabel"), "error", 5200);
    return;
  }
  if (event.type === "done") {
    if (event.message) {
      const applied = assistant.applied;
      const appliedCode = assistant.appliedCode;
      Object.assign(assistant, {
        id: event.message.id || assistant.id,
        text: event.message.text ?? assistant.text,
        tools: event.message.tools || assistant.tools,
        error: event.message.error || "",
        stopped: event.message.stopped === true,
        usage: event.message.usage || assistant.usage,
        model: event.message.model || assistant.model,
      });
      assistant.applied = applied;
      assistant.appliedCode = appliedCode;
    } else {
      assistant.stopped = event.stopped === true;
    }
    if (event.conversation && state.conversation) {
      state.conversation.title = event.conversation.title || state.conversation.title;
      state.conversation.updated = event.conversation.updated || state.conversation.updated;
      updateChrome();
    }
    maybeAutoApply(assistant).catch(() => {});
    scheduleAssistantUpdate(assistant);
    loadConversations().catch(() => {});
  }
}

async function stopChat() {
  if (!state.busy) return;
  els.stopBtn.disabled = true;
  els.stopBtn.textContent = t("stopping");
  try {
    if (state.conversation) {
      await api("/api/chat/stop", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: state.conversation.id }),
      });
    }
  } catch {
    // The abort below still stops the local stream.
  }
  state.controller?.abort();
}

async function sendMessage() {
  if (state.busy) return;
  const text = els.prompt.value.trim();
  if (!text && !state.attachments.length) {
    showToast(t("emptyPrompt"), "info");
    els.prompt.focus();
    return;
  }
  if (state.attachments.some((item) => item.pending)) {
    showToast(t("attachmentUploading"), "info");
    return;
  }
  const context = state.attachStudio ? readStudioCode() : "";
  if (state.attachStudio && !context.trim()) {
    showToast(t("studioCodeMissing"), "info");
    return;
  }
  const model = selectedModel();
  if (state.backend === "opencode" && !model) {
    showToast(t("modelUnavailable"), "error");
    return;
  }
  if (state.backend === "direct" && !(model || state.config?.direct?.model)) {
    updateNotice();
    showToast(t("noticeDirectModel"), "error");
    return;
  }
  if (state.backend === "direct" && !state.config?.direct?.baseUrl) {
    updateNotice();
    showToast(t("noticeDirectMissing"), "error");
    return;
  }
  const outgoing = state.attachments.map((item) => ({
    id: item.id,
    name: item.name,
    size: item.size,
    mime: item.mime,
    kind: item.kind,
    preview: item.preview,
  }));

  state.started = false;
  state.stickToBottom = true;
  setBusy(true);
  els.stopBtn.textContent = t("stop");

  let conversation = state.conversation;
  try {
    if (!conversation) {
      conversation = await createConversation();
    }
    const userMessage = {
      id: `local_${Date.now()}`,
      role: "user",
      text,
      context,
      attachments: outgoing,
      created: new Date().toISOString(),
      tools: [],
    };
    const assistant = {
      id: `local_${Date.now() + 1}`,
      role: "assistant",
      text: "",
      tools: [],
      created: new Date().toISOString(),
      model,
      status: "connecting",
      usage: null,
      error: "",
      stopped: false,
    };
    state.messages.push(userMessage, assistant);
    state.streamMessage = assistant;
    els.prompt.value = "";
    autoGrow();
    renderMessages();
    scrollToBottom(true);
    updateChrome();
    renderConversations();

    const controller = new AbortController();
    state.controller = controller;
    const response = await fetch("/api/chat/send", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forma-request": "1" },
      body: JSON.stringify({
        conversationId: conversation.id,
        message: text,
        context,
        model,
        agent: selectedAgent(),
        backend: state.backend,
        attachments: outgoing.map((item) => item.id),
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const raw = await response.text().catch(() => "");
      let detail = raw;
      try {
        detail = JSON.parse(raw).error || raw;
      } catch {
        // Keep raw text.
      }
      throw new Error(detail || `HTTP ${response.status}`);
    }
    if (!response.body) throw new Error("Chat stream is unavailable.");
    clearAttachments({ revoke: false });
    await readNdjson(response.body, (event) => handleEvent(event, assistant));
    if (!assistant.error && !assistant.stopped) assistant.status = "done";
  } catch (error) {
    const assistant = state.streamMessage;
    if (error.name === "AbortError") {
      if (assistant) {
        assistant.stopped = true;
        assistant.status = "stopped";
      }
    } else {
      if (assistant) {
        assistant.error = error.message;
        assistant.status = "error";
      }
      showToast(t("sendFailed", { error: error.message }), "error", 5600);
    }
  } finally {
    if (state.streamMessage) {
      scheduleAssistantUpdate(state.streamMessage);
    }
    state.controller = null;
    state.streamMessage = null;
    setBusy(false);
    updateChrome();
    renderConversations();
    loadConversations().catch(() => {});
  }
}

function bindEvents() {
  for (const button of langButtons) {
    button.addEventListener("click", () => {
      if (button.dataset.lang === state.lang) return;
      applyLanguage(button.dataset.lang, { persist: true });
    });
  }

  setupSelects();
  els.newChat.addEventListener("click", newChat);
  els.refreshChats.addEventListener("click", async () => {
    if (state.busy) return;
    els.refreshChats.classList.add("spinning");
    try {
      await loadConversations();
    } catch (error) {
      showToast(t("historyRefreshFailed", { error: error.message }), "error");
    } finally {
      els.refreshChats.classList.remove("spinning");
    }
  });

  els.conversationList.addEventListener("click", (event) => {
    const remove = event.target.closest("[data-delete]");
    if (remove) {
      event.stopPropagation();
      deleteChat(remove.dataset.delete);
      return;
    }
    const item = event.target.closest(".conversation-item");
    if (item) selectConversation(item.dataset.id);
  });
  els.conversationList.addEventListener("keydown", (event) => {
    const item = event.target.closest(".conversation-item");
    if (!item) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectConversation(item.dataset.id);
    }
  });

  els.railToggle.addEventListener("click", toggleRail);
  els.railClose.addEventListener("click", closeRail);
  els.railBackdrop.addEventListener("click", closeRail);
  document.addEventListener("keydown", handleRailKeydown);

  els.renameChat.addEventListener("click", renameChat);
  els.deleteChat.addEventListener("click", () => {
    if (state.conversation) deleteChat(state.conversation.id);
  });

  els.backendSwitch.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-backend]");
    if (button) setBackend(button.dataset.backend);
  });
  els.uploadBtn.addEventListener("click", () => els.fileInput.click());
  els.fileInput.addEventListener("change", () => {
    uploadFiles(els.fileInput.files);
    els.fileInput.value = "";
  });
  els.directModel.addEventListener("input", () => {
    state.model = els.directModel.value.trim();
    updateChrome();
    updateNotice();
  });
  els.directModel.addEventListener("change", () => {
    if (state.conversation && state.model) updateConversation({ model: state.model }).catch(() => {});
  });

  els.attachStudio.addEventListener("click", toggleAttach);
  els.contextRemove.addEventListener("click", clearAttach);
  els.sendBtn.addEventListener("click", sendMessage);
  els.stopBtn.addEventListener("click", stopChat);
  els.prompt.addEventListener("input", () => {
    autoGrow();
    updateSendState();
  });
  els.prompt.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      sendMessage();
    }
  });

  els.messageScroll.addEventListener("scroll", () => {
    state.stickToBottom = nearBottom();
  });

  els.messageList.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-code-action]");
    if (!button) return;
    const block = button.closest(".code-block");
    const code = block?.querySelector("code")?.textContent || "";
    if (!code) return;
    if (button.dataset.codeAction === "copy") {
      copyText(code);
      return;
    }
    if (button.dataset.codeAction === "apply") {
      if (state.config?.permission === "code") return;
      if (state.config?.permission === "confirm" && !window.confirm(t("applyConfirm"))) return;
      const article = button.closest(".message");
      const message = state.messages.find((entry) => entry.id === article?.dataset.messageId);
      button.disabled = true;
      const applied = await applyToStudio(code, { message });
      if (applied) {
        button.textContent = t("appliedNote");
      } else {
        button.disabled = false;
      }
    }
  });

  window.addEventListener("beforeunload", () => {
    state.controller?.abort();
  });
}

async function init() {
  bindEvents();
  setRail(false);
  loadPrefs();
  applyLanguage(state.lang);
  updateContextChip();
  autoGrow();

  try {
    await loadConfig();
  } catch (error) {
    showToast(t("loadFailed", { error: error.message }), "error", 5200);
    state.config = {
      backend: "opencode",
      permission: "auto",
      model: "",
      agent: "build",
      direct: { baseUrl: "", model: "", system: "", hasKey: false, keyHint: "" },
    };
  }

  await Promise.all([loadModels(), loadAgents()]);
  if (!state.model) state.model = state.config?.model || preferredModel();
  populateModels(state.model);
  populateAgents(state.agent || "build");
  state.backend = state.config?.backend || "opencode";
  setBackend(state.backend, { persist: false });
  updateChrome();
  updateNotice();

  try {
    await loadConversations();
    let active = null;
    try {
      active = localStorage.getItem(STORAGE_ACTIVE);
    } catch {
      active = null;
    }
    if (active && state.conversations.some((item) => item.id === active)) {
      await selectConversation(active);
    } else {
      newChat();
    }
  } catch (error) {
    showToast(t("loadFailed", { error: error.message }), "error", 5200);
    newChat();
  }

  state.loading = false;
  updateChrome();
  updateNotice();
  updateComposerStatus();
  syncControls();
  if (!state.conversation) els.prompt.focus();
}

init();
