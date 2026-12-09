(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const paneEls = {
    pipe: $("pipePane"),
    chat: $("chatPane"),
    pipeBtn: $("panePipe"),
    chatBtn: $("paneChat"),
    fileTools: $("fileTools"),
    chatTools: $("chatTools"),
    title: $("editorTitle"),
  };

  const els = {
    newChat: $("scNew"),
    historyBtn: $("scHistoryBtn"),
    history: $("scHistory"),
    historyList: $("scHistoryList"),
    historyClose: $("scHistoryClose"),
    scroll: $("scScroll"),
    messages: $("scMessages"),
    notice: $("scNotice"),
    context: $("scContext"),
    contextRemove: $("scContextRemove"),
    prompt: $("scPrompt"),
    upload: $("scUpload"),
    files: $("scFiles"),
    attachments: $("scAttachments"),
    attach: $("scAttach"),
    providerWrap: $("scProviderWrap"),
    provider: $("scProvider"),
    modelWrap: $("scModelWrap"),
    model: $("scModel"),
    agentWrap: $("scAgentWrap"),
    agent: $("scAgent"),
    stop: $("scStop"),
    send: $("scSend"),
    status: $("scStatus"),
    providerChip: $("providerChip"),
    providerHead: $("providerHead"),
    toast: $("toast"),
  };

  const STORAGE_PREFS = "devill-studio-prefs-v1";
  const STORAGE_CODE = "devill-studio-code-v1";
  const STORAGE_EXAMPLE = "devill-studio-example-v1";
  const STORAGE_ACTIVE = "devill-studio-chat-active-v1";
  const STORAGE_APPLY = "devill-studio-apply-v1";
  const STORAGE_PANE = "devill-studio-pane-v1";
  const CHANNEL_NAME = "devill-studio";
  const UPLOAD_LIMIT = 4;
  const UPLOAD_MAX_BYTES = 5 * 1024 * 1024;
  const UPLOAD_EXTENSIONS = /\.(png|jpe?g|webp|gif|pdf|txt|md|csv|json|forma|js|ts|py|html|css)$/i;

  const TRANSLATIONS = {
    en: {
      loading: "Connecting…",
      assistant: "Assistant",
      modelScript: "Model script",
      untitledChat: "New chat",
      newChat: "New chat",
      history: "History",
      fullChat: "Full chat",
      close: "Close",
      deleteChat: "Delete chat",
      deleteChatConfirm: 'Delete "{title}" and its local transcript?',
      noChats: "No chats yet. Start a new one.",
      provider: "Provider",
      providerTitle: "Active model provider: {provider}",
      welcomeTitle: "What do you want to build?",
      welcomeLead: "Ask for a new 3D model, fix a Forma script, or ask how the engine works.",
      contextAttached: "Studio script attached",
      contextRemove: "Remove studio code",
      attachStudio: "Attach code",
      attachStudioTitle: "Attach current Studio code to this message",
      upload: "Upload",
      uploadTitle: "Upload images, PDF, or text files",
      attachmentUploading: "Uploading…",
      attachmentRemove: "Remove {name}",
      uploadFailed: "Could not upload {name}: {error}",
      uploadLimit: "Up to {count} files per message.",
      uploadTooLarge: "{name} is larger than 5 MB.",
      uploadType: "{name} is not a supported file type.",
      imageLabel: "Image",
      fileLabel: "File",
      composerLabel: "Message for the assistant",
      studioCodeMissing: "No studio script has been saved yet.",
      contextTooLarge: "The studio script is too large to attach.",
      composerPlaceholder: "Write a message…",
      send: "Send",
      stop: "Stop",
      stopping: "Stopping…",
      composerHint: "Enter to send · Shift+Enter for a new line",
      model: "Model",
      agent: "Agent",
      backendOpenCode: "OpenCode",
      free: "free",
      modelUnavailable: "No models available",
      modelsFailed: "Could not load OpenCode models: {error}",
      noticeModelsFailed: "OpenCode models could not be loaded: {error}",
      openCodeReady: "OpenCode {version}",
      openCodeMissing: "OpenCode CLI not found",
      noticeOpenCodeMissing: "OpenCode CLI was not found. Install OpenCode to use the embedded chat, or open the full chat for the direct API.",
      directFullChatOnly: "Direct API chats can only be opened in Full chat.",
      openSettings: "Open Settings",
      you: "You",
      copy: "Copy",
      copied: "Copied to clipboard",
      copyFailed: "Could not copy",
      apply: "Apply",
      applyConfirm: "Apply this script to the studio and run it?",
      applied: "Script applied to the studio",
      appliedAuto: "Script applied — the studio is rendering it",
      appliedNote: "Applied to the studio",
      applyFailed: "Could not apply the script.",
      applyRejected: "Not applied: {error}. Ask the assistant to fix the Forma-Pipe syntax, then apply it again.",
      errorLabel: "Error",
      emptyPrompt: "Write a message first.",
      sendFailed: "Chat failed: {error}",
      loadFailed: "Could not load chats: {error}",
      deleteFailed: "Could not delete the chat: {error}",
      historyRefreshFailed: "Could not refresh chats: {error}",
      connecting: "Connecting to {backend}…",
      streaming: "Writing…",
      runningTool: "Running {tool}…",
      stopped: "Stopped",
      tokens: "{count} tokens",
      toolInput: "Input",
      toolOutput: "Output",
      noConversation: "No conversation",
      assistantName: "Forma",
    },
    id: {
      loading: "Menghubungkan…",
      assistant: "Asisten",
      modelScript: "Script model",
      untitledChat: "Chat baru",
      newChat: "Chat baru",
      history: "Riwayat",
      fullChat: "Chat penuh",
      close: "Tutup",
      deleteChat: "Hapus chat",
      deleteChatConfirm: 'Hapus "{title}" beserta transkrip lokalnya?',
      noChats: "Belum ada chat. Mulai chat baru.",
      provider: "Provider",
      providerTitle: "Provider model aktif: {provider}",
      welcomeTitle: "Apa yang ingin Anda buat?",
      welcomeLead: "Minta model 3D baru, perbaiki script Forma, atau tanyakan cara kerja engine.",
      contextAttached: "Kode studio dilampirkan",
      contextRemove: "Hapus kode studio",
      attachStudio: "Lampirkan kode",
      attachStudioTitle: "Lampirkan kode studio saat ini ke pesan ini",
      upload: "Unggah",
      uploadTitle: "Unggah gambar, PDF, atau file teks",
      attachmentUploading: "Mengunggah…",
      attachmentRemove: "Hapus {name}",
      uploadFailed: "Gagal mengunggah {name}: {error}",
      uploadLimit: "Maksimal {count} file per pesan.",
      uploadTooLarge: "{name} melebihi 5 MB.",
      uploadType: "{name} bukan tipe file yang didukung.",
      imageLabel: "Gambar",
      fileLabel: "File",
      composerLabel: "Pesan untuk asisten",
      studioCodeMissing: "Belum ada script studio yang tersimpan.",
      contextTooLarge: "Script studio terlalu besar untuk dilampirkan.",
      composerPlaceholder: "Tulis pesan…",
      send: "Kirim",
      stop: "Stop",
      stopping: "Menghentikan…",
      composerHint: "Enter untuk kirim · Shift+Enter baris baru",
      model: "Model",
      agent: "Agent",
      backendOpenCode: "OpenCode",
      free: "gratis",
      modelUnavailable: "Tidak ada model",
      modelsFailed: "Gagal memuat model OpenCode: {error}",
      noticeModelsFailed: "Model OpenCode gagal dimuat: {error}",
      openCodeReady: "OpenCode {version}",
      openCodeMissing: "OpenCode CLI tidak ditemukan",
      noticeOpenCodeMissing: "OpenCode CLI tidak ditemukan. Pasang OpenCode untuk memakai chat tertanam, atau buka Chat penuh untuk API langsung.",
      directFullChatOnly: "Percakapan API langsung hanya bisa dibuka di Chat penuh.",
      openSettings: "Buka Pengaturan",
      you: "Anda",
      copy: "Salin",
      copied: "Disalin ke clipboard",
      copyFailed: "Gagal menyalin",
      apply: "Terapkan",
      applyConfirm: "Terapkan script ini ke studio dan jalankan?",
      applied: "Script diterapkan ke studio",
      appliedAuto: "Script diterapkan — studio sedang merender",
      appliedNote: "Diterapkan ke studio",
      applyFailed: "Gagal menerapkan script.",
      applyRejected: "Tidak diterapkan: {error}. Minta asisten memperbaiki sintaks Forma-Pipe, lalu terapkan lagi.",
      errorLabel: "Error",
      emptyPrompt: "Tulis pesan terlebih dahulu.",
      sendFailed: "Chat gagal: {error}",
      loadFailed: "Gagal memuat chat: {error}",
      deleteFailed: "Gagal menghapus chat: {error}",
      historyRefreshFailed: "Gagal memuat ulang chat: {error}",
      connecting: "Menghubungkan ke {backend}…",
      streaming: "Menulis…",
      runningTool: "Menjalankan {tool}…",
      stopped: "Dihentikan",
      tokens: "{count} token",
      toolInput: "Input",
      toolOutput: "Output",
      noConversation: "Tidak ada percakapan",
      assistantName: "Forma",
    },
  };

  const state = {
    lang: "id",
    pane: "pipe",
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
    provider: "",
    model: "",
    agent: "build",
    attachStudio: false,
    attachments: [],
    initialized: false,
    starting: false,
    initPromise: null,
    stickToBottom: true,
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
    const bridge = window.devillStudio;
    if (bridge?.showToast) {
      bridge.showToast(message, type, duration);
      return;
    }
    if (!els.toast) return;
    clearTimeout(toastTimer);
    els.toast.textContent = message;
    els.toast.className = type === "ok" ? "toast" : `toast ${type}`;
    els.toast.hidden = false;
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, duration);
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

  function readStudioCode() {
    const bridge = window.devillStudio;
    if (bridge?.getCode) {
      const code = bridge.getCode();
      if (code) return code;
    }
    try {
      return localStorage.getItem(STORAGE_CODE) || "";
    } catch {
      return "";
    }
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
    const prefix = id.split("/")[0];
    return state.models.some((model) => model.providerID === prefix) ? prefix : "";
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
      const check = option.querySelector(".sc-select-option-check");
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
      option.className = "sc-select-option";
      option.dataset.value = item.value;
      option.dataset.index = String(index);
      option.setAttribute("role", "option");
      option.setAttribute("aria-selected", String(item.value === value));
      option.tabIndex = -1;
      if (item.title) option.title = item.title;

      const label = document.createElement("span");
      label.className = "sc-select-option-label";
      label.textContent = item.label;

      const check = document.createElement("span");
      check.className = "sc-select-option-check";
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
    const wrap = button.closest(".sc-select");
    const menu = wrap?.querySelector(".sc-select-menu");
    const valueEl = button.querySelector(".sc-select-value");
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
      const option = event.target instanceof Element ? event.target.closest(".sc-select-option") : null;
      if (!option || !menu.contains(option)) return;
      commitSelect(control, Number(option.dataset.index));
    });

    return control;
  }

  function setupSelects() {
    setupSelect(els.provider, () => {
      state.provider = selectValue(els.provider);
      const first = state.models.find((model) => model.providerID === state.provider);
      state.model = first?.id || "";
      populateModels(state.model);
      updateNotice();
      updateStatus();
      if (state.conversation) updateConversation({ model: state.model }).catch(() => {});
    });
    setupSelect(els.model, () => {
      state.model = selectValue(els.model);
      state.provider = providerForModel(state.model) || state.provider;
      populateProviders(state.provider);
      updateProviderHead();
      updateNotice();
      updateStatus();
      if (state.conversation) updateConversation({ model: state.model }).catch(() => {});
    });
    setupSelect(els.agent, () => {
      state.agent = selectValue(els.agent);
      if (state.conversation) updateConversation({ agent: state.agent }).catch(() => {});
    });

    document.addEventListener("pointerdown", (event) => {
      if (!(event.target instanceof Element)) return;
      for (const control of selectControls.values()) {
        if (!control.menu.hidden && !control.wrap.contains(event.target)) closeSelect(control);
      }
    });
  }

  function populateProviders(selected) {
    if (!els.provider) return "";
    const providers = [];
    for (const model of state.models) {
      if (model.providerID && !providers.includes(model.providerID)) providers.push(model.providerID);
    }
    const current = providers.includes(selected) ? selected : providers[0] || "";
    els.providerWrap.hidden = !providers.length;
    if (!providers.length) {
      setSelectOptions(getSelect(els.provider), [{ value: "", label: t("modelUnavailable") }], "", true);
      return "";
    }
    const items = providers.map((provider) => ({ value: provider, label: providerLabel(provider) }));
    setSelectOptions(getSelect(els.provider), items, current, state.busy);
    els.provider.title = t("providerTitle", { provider: providerLabel(current) });
    return current;
  }

  function updateProviderHead() {
    if (!els.providerChip || !els.providerHead) return;
    const provider = state.provider || providerForModel(state.model);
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
    const desired = String(selected || selectValue(els.model) || state.model || "").trim();
    const desiredProvider = providerForModel(desired);
    if (desiredProvider) state.provider = desiredProvider;
    const modelControl = getSelect(els.model);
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
      updateProviderHead();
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
    if (current && !visible.some((model) => model.id === current)) {
      items.push({ value: current, label: modelLabel({ id: current }) });
    }
    current = current || visible[0]?.id || "";
    setSelectOptions(modelControl, items, current, state.busy || !visible.length);
    state.model = current;
    updateProviderHead();
  }

  function populateAgents(selected) {
    const current = selected || selectValue(els.agent) || state.agent || "build";
    const agents = state.agents.length ? state.agents : [{ id: "build", name: "Build" }];
    const items = agents.map((agent) => ({ value: agent.id, label: agent.name || agent.id }));
    if (current && !agents.some((agent) => agent.id === current)) {
      items.push({ value: current, label: current });
    }
    const value = current || agents[0].id;
    setSelectOptions(getSelect(els.agent), items, value, state.busy);
    state.agent = value;
  }

  function updateStatus() {
    if (!els.status) return;
    if (!state.initialized && state.starting) {
      els.status.textContent = t("loading");
      return;
    }
    els.status.textContent = state.opencode?.available
      ? t("openCodeReady", { version: state.opencode.version || "" })
      : t("openCodeMissing");
  }

  function updateNotice() {
    let message = "";
    let showSettings = false;
    if (state.config && state.opencode && !state.opencode.available) {
      message = t("noticeOpenCodeMissing");
      showSettings = true;
    } else if (state.config && !state.models.length && state.modelsError) {
      message = t("noticeModelsFailed", { error: state.modelsError });
      showSettings = true;
    }

    els.notice.innerHTML = "";
    if (!message) {
      els.notice.hidden = true;
      return;
    }
    els.notice.hidden = false;
    const span = document.createElement("span");
    span.textContent = message;
    els.notice.append(span);
    if (showSettings) {
      const link = document.createElement("a");
      link.href = "/settings.html";
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = t("openSettings");
      els.notice.append(link);
    }
  }

  function updateSendState() {
    const uploading = state.attachments.some((item) => item.pending);
    const hasContent = els.prompt.value.trim().length > 0 || state.attachments.length > 0;
    const canSend = !state.busy && state.initialized && !uploading && hasContent;
    els.send.disabled = !canSend;
    els.send.setAttribute("aria-disabled", String(!canSend));
  }

  function syncControls() {
    updateSendState();
    els.stop.hidden = !state.busy;
    els.stop.disabled = false;
    els.newChat.disabled = state.busy;
    els.historyBtn.disabled = state.busy;
    setSelectDisabled(els.provider, state.busy || !state.models.length);
    setSelectDisabled(els.model, state.busy || !state.models.length);
    setSelectDisabled(els.agent, state.busy);
    els.attach.disabled = state.busy;
    if (els.upload) els.upload.disabled = state.busy || state.attachments.some((item) => item.pending);
  }

  function setBusy(value) {
    state.busy = value;
    if (!value) els.stop.textContent = t("stop");
    syncControls();
    renderHistory();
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

  function closeHistory() {
    els.history.hidden = true;
    els.historyBtn.setAttribute("aria-expanded", "false");
  }

  function toggleHistory(open) {
    const show = typeof open === "boolean" ? open : els.history.hidden;
    els.history.hidden = !show;
    els.historyBtn.setAttribute("aria-expanded", String(show));
    if (show) renderHistory();
  }

  function renderHistory() {
    els.historyList.innerHTML = "";
    if (!state.conversations.length) {
      const empty = document.createElement("div");
      empty.className = "sc-history-empty";
      empty.textContent = t("noChats");
      els.historyList.append(empty);
      return;
    }
    for (const item of state.conversations) {
      const row = document.createElement("div");
      row.className = "sc-history-item";
      if (state.conversation?.id === item.id) row.classList.add("active");
      row.dataset.id = item.id;
      row.setAttribute("role", "button");
      row.setAttribute("tabindex", "0");
      row.setAttribute("aria-disabled", state.busy ? "true" : "false");
      if (state.busy) row.classList.add("disabled");

      const copy = document.createElement("div");
      copy.className = "sc-history-copy";
      const title = document.createElement("span");
      title.className = "sc-history-title";
      title.textContent = item.title || t("untitledChat");
      const preview = document.createElement("span");
      preview.className = "sc-history-preview";
      preview.textContent = item.preview || t("noConversation");
      copy.append(title, preview);

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "sc-history-delete";
      remove.dataset.delete = item.id;
      remove.title = t("deleteChat");
      remove.setAttribute("aria-label", t("deleteChat"));
      remove.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 4.5h10M6 4.5V2.5h4v2M5 4.5l.7 9h4.6l.7-9M7 7v4M9 7v4" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

      row.append(copy, remove);
      els.historyList.append(row);
    }
  }

  function renderMessages() {
    const stick = state.stickToBottom;
    els.messages.innerHTML = "";
    for (const message of state.messages) {
      els.messages.append(messageElement(message));
    }
    if (!state.messages.length) {
      els.scroll.scrollTop = 0;
      return;
    }
    if (stick) requestAnimationFrame(() => scrollToBottom(true));
  }

  function scrollToBottom(force = false) {
    if (!force && !state.stickToBottom) return;
    els.scroll.scrollTop = els.scroll.scrollHeight;
  }

  function nearBottom() {
    return els.scroll.scrollHeight - els.scroll.scrollTop - els.scroll.clientHeight < 120;
  }

  function formatTime(iso) {
    const date = new Date(iso);
    return Number.isNaN(date.getTime()) ? "" : dateFormat.format(date);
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

  function codeBlockHtml(block, appliedCode = "") {
    const lang = (block.lang || "text").trim() || "text";
    const canApply = /^forma/i.test(lang) && state.config?.permission !== "code";
    const applied = Boolean(appliedCode) && block.code.trim() === appliedCode.trim();
    const buttons = [`<button type="button" data-code-action="copy">${escapeHtml(t("copy"))}</button>`];
    if (canApply) {
      buttons.push(
        `<button type="button" class="apply" data-code-action="apply"${applied ? " disabled" : ""}>${escapeHtml(applied ? t("appliedNote") : t("apply"))}</button>`,
      );
    }
    return `<div class="code-block"><div class="code-head"><span class="code-lang">${escapeHtml(lang)}</span><div class="code-actions">${buttons.join("")}</div></div><pre><code>${escapeHtml(block.code)}</code></pre></div>`;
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
      return t("connecting", { backend: t("backendOpenCode") });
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
      attachments.className = "sc-message-attachments";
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

    if (applyError) {
      if (message.applyError) {
        applyError.hidden = false;
        applyError.textContent = t("applyRejected", { error: message.applyError });
      } else {
        applyError.hidden = true;
        applyError.textContent = "";
      }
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

  function scheduleAssistantUpdate(message) {
    if (renderFrame) return;
    renderFrame = requestAnimationFrame(() => {
      renderFrame = null;
      const article = els.messages.querySelector(`[data-message-id="${message.id}"]`);
      if (article) updateAssistantElement(article, message);
      if (state.stickToBottom) scrollToBottom();
    });
  }

  function readNdjson(body, onEvent) {
    return (async () => {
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
    })();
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
      // The studio can still receive the code through the bridge.
    }
    const bridge = window.devillStudio;
    let ok = false;
    if (bridge?.applyChatScript) {
      try {
        ok = await bridge.applyChatScript(code);
      } catch {
        ok = false;
      }
    } else {
      channel?.postMessage({ type: "apply-script", code, run: true });
      ok = true;
      showToast(t(auto ? "appliedAuto" : "applied"));
    }
    if (!ok) {
      if (message) {
        message.applyError = t("applyFailed");
        scheduleAssistantUpdate(message);
      }
      showToast(t("applyFailed"), "error");
      return false;
    }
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
    els.context.hidden = !state.attachStudio;
    els.attach.classList.toggle("active", state.attachStudio);
    els.attach.setAttribute("aria-pressed", String(state.attachStudio));
  }

  function clearAttach() {
    state.attachStudio = false;
    updateContextChip();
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
    chip.className = "sc-attachment";
    chip.setAttribute("role", "listitem");
    if (item.pending) chip.classList.add("is-pending");

    const thumb = document.createElement("span");
    thumb.className = "sc-attachment-thumb";
    if (item.preview) {
      const image = document.createElement("img");
      image.src = item.preview;
      image.alt = "";
      thumb.append(image);
    } else {
      thumb.innerHTML = item.kind === "image" ? IMAGE_ICON : FILE_ICON;
    }

    const meta = document.createElement("span");
    meta.className = "sc-attachment-meta";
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
      remove.className = "sc-attachment-remove";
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
    if (!els.attachments) return;
    els.attachments.innerHTML = "";
    els.attachments.hidden = !state.attachments.length;
    for (const item of state.attachments) {
      els.attachments.append(attachmentElement(item, { removable: true }));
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
    if (state.busy) return;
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
    els.prompt.style.height = `${Math.min(120, els.prompt.scrollHeight)}px`;
    updateSendState();
  }

  function selectedModel() {
    return (selectValue(els.model) || state.model || "").trim();
  }

  function selectedAgent() {
    return (selectValue(els.agent) || state.agent || "build").trim();
  }

  async function loadConfig() {
    const data = await api("/api/chat/config");
    if (!data?.ok) throw new Error(data?.error || "Invalid response");
    state.config = data.config;
    state.opencode = data.opencode;
    if (!state.conversation) {
      state.model = state.config.model || "";
      state.agent = state.config.agent || "build";
    }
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
    renderHistory();
  }

  function setConversation(conversation) {
    state.conversation = conversation;
    state.messages = conversation.messages || [];
    state.model = conversation.model || state.model || state.config?.model || preferredModel();
    state.agent = conversation.agent || state.agent || "build";
    state.stickToBottom = true;
    updateActiveStorage(conversation.id);
    populateModels(state.model);
    populateAgents(state.agent);
    renderMessages();
    renderHistory();
    updateNotice();
    updateStatus();
    syncControls();
    closeHistory();
  }

  function newChat({ focus = true } = {}) {
    if (state.busy) return;
    state.conversation = null;
    state.messages = [];
    state.streamMessage = null;
    state.model = state.config?.model || preferredModel();
    state.agent = state.config?.agent || "build";
    state.stickToBottom = true;
    updateActiveStorage(null);
    els.prompt.value = "";
    autoGrow();
    populateModels(state.model);
    populateAgents(state.agent);
    renderMessages();
    renderHistory();
    updateNotice();
    updateStatus();
    syncControls();
    clearAttach();
    clearAttachments();
    closeHistory();
    if (focus) els.prompt.focus();
  }

  async function selectConversation(id, { focus = true } = {}) {
    if (state.busy || !id) return;
    const item = state.conversations.find((entry) => entry.id === id);
    if (item?.backend === "direct") {
      showToast(t("directFullChatOnly"), "info", 5200);
      return;
    }
    try {
      const data = await api(`/api/chat/conversations/${id}`);
      if (!data?.conversation) throw new Error("Invalid response");
      if (data.conversation.backend === "direct") {
        showToast(t("directFullChatOnly"), "info", 5200);
        return;
      }
      setConversation(data.conversation);
      clearAttach();
      clearAttachments();
      if (focus) requestAnimationFrame(() => scrollToBottom(true));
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
      if (state.conversation?.id === id) newChat({ focus: false });
      await loadConversations();
    } catch (error) {
      showToast(t("deleteFailed", { error: error.message }), "error");
    }
  }

  async function createConversation() {
    const data = await api("/api/chat/conversations", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        backend: "opencode",
        model: selectedModel(),
        agent: state.agent,
      }),
    });
    if (!data?.conversation) throw new Error("Invalid response");
    state.conversation = data.conversation;
    state.messages = data.conversation.messages || [];
    updateActiveStorage(data.conversation.id);
    return data.conversation;
  }

  function handleEvent(event, assistant) {
    if (!event || typeof event !== "object") return;
    if (event.type === "start") {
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
      }
      const article = els.messages.querySelector(`[data-message-id="${assistant.id}"]`);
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
      }
      maybeAutoApply(assistant).catch(() => {});
      scheduleAssistantUpdate(assistant);
      loadConversations().catch(() => {});
    }
  }

  async function stopChat() {
    if (!state.busy) return;
    els.stop.disabled = true;
    els.stop.textContent = t("stopping");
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
    if (state.busy || !state.initialized) return;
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
    if (!model) {
      showToast(t("modelUnavailable"), "error");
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

    state.stickToBottom = true;
    setBusy(true);
    els.stop.textContent = t("stop");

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
      renderHistory();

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
          backend: "opencode",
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
      clearAttachments({ revoke: false });
      if (!response.body) throw new Error("Chat stream is unavailable.");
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
      if (state.streamMessage) scheduleAssistantUpdate(state.streamMessage);
      state.controller = null;
      state.streamMessage = null;
      setBusy(false);
      renderHistory();
      loadConversations().catch(() => {});
    }
  }

  function updatePaneChrome() {
    const chat = state.pane === "chat";
    paneEls.title.textContent = chat ? t("assistant") : "Devill-Pipe";
  }

  function setPane(mode, { persist = true, focus = false } = {}) {
    state.pane = mode === "chat" ? "chat" : "pipe";
    const chat = state.pane === "chat";
    paneEls.pipeBtn.classList.toggle("active", !chat);
    paneEls.pipeBtn.setAttribute("aria-selected", String(!chat));
    paneEls.chatBtn.classList.toggle("active", chat);
    paneEls.chatBtn.setAttribute("aria-selected", String(chat));
    paneEls.pipe.hidden = chat;
    paneEls.chat.hidden = !chat;
    paneEls.fileTools.hidden = chat;
    paneEls.chatTools.hidden = !chat;
    document.body.classList.toggle("chat-mode", chat);
    updatePaneChrome();
    if (persist) {
      try {
        localStorage.setItem(STORAGE_PANE, state.pane);
      } catch {
        // Ignore storage failures.
      }
    }
    closeHistory();
    if (chat) {
      ensureChat().then(() => {
        requestAnimationFrame(autoGrow);
        if (focus) els.prompt.focus();
      });
    }
  }

  function applyLanguage() {
    state.lang = document.documentElement.lang === "en" ? "en" : "id";
    const locale = state.lang === "id" ? "id-ID" : "en-US";
    dateFormat = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" });
    numberFormat = new Intl.NumberFormat(locale);

    for (const node of paneEls.chat?.querySelectorAll("[data-sc-i18n]") || []) {
      node.textContent = t(node.dataset.scI18n);
    }
    for (const node of paneEls.chat?.querySelectorAll("[data-sc-i18n-title]") || []) {
      node.title = t(node.dataset.scI18nTitle);
    }
    for (const node of paneEls.chat?.querySelectorAll("[data-sc-i18n-aria]") || []) {
      node.setAttribute("aria-label", t(node.dataset.scI18nAria));
    }
    for (const node of paneEls.chat?.querySelectorAll("[data-sc-i18n-placeholder]") || []) {
      node.placeholder = t(node.dataset.scI18nPlaceholder);
    }

    updatePaneChrome();
    updateNotice();
    updateStatus();
    if (state.initialized) {
      populateModels(state.model);
      populateAgents(state.agent);
    }
    renderMessages();
    renderAttachments();
    renderHistory();
    syncControls();
  }

  async function ensureChat() {
    if (state.initPromise) return state.initPromise;
    state.starting = true;
    updateStatus();
    syncControls();
    state.initPromise = (async () => {
      try {
        await loadConfig();
      } catch (error) {
        state.config = {
          backend: "opencode",
          permission: "auto",
          model: "",
          agent: "build",
          direct: { baseUrl: "", model: "", system: "", hasKey: false, keyHint: "" },
        };
        showToast(t("loadFailed", { error: error.message }), "error", 5200);
      }

      await Promise.all([loadModels(), loadAgents()]);
      if (!state.model) state.model = state.config?.model || preferredModel();
      populateModels(state.model);
      populateAgents(state.agent || "build");

      try {
        await loadConversations();
        let active = null;
        try {
          active = localStorage.getItem(STORAGE_ACTIVE);
        } catch {
          active = null;
        }
        if (active && state.conversations.some((item) => item.id === active)) {
          await selectConversation(active, { focus: false });
        } else {
          newChat({ focus: false });
        }
      } catch (error) {
        showToast(t("loadFailed", { error: error.message }), "error", 5200);
        newChat({ focus: false });
      }

      state.initialized = true;
      state.starting = false;
      updateNotice();
      updateStatus();
      syncControls();
      renderHistory();
    })();

    try {
      await state.initPromise;
    } finally {
      state.starting = false;
      if (!state.initialized) state.initialized = true;
      updateStatus();
      syncControls();
    }
    return state.initPromise;
  }

  function bindEvents() {
    for (const button of [paneEls.pipeBtn, paneEls.chatBtn]) {
      button.addEventListener("click", () => {
        setPane(button.dataset.pane, { persist: true, focus: true });
      });
    }

    els.newChat.addEventListener("click", () => newChat());
    els.historyBtn.addEventListener("click", () => toggleHistory());
    els.historyClose.addEventListener("click", closeHistory);

    els.historyList.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      const remove = target.closest("[data-delete]");
      if (remove) {
        event.stopPropagation();
        deleteChat(remove.dataset.delete);
        return;
      }
      const item = target.closest(".sc-history-item");
      if (item) selectConversation(item.dataset.id);
    });
    els.historyList.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const item = event.target.closest?.(".sc-history-item");
      if (!item) return;
      event.preventDefault();
      selectConversation(item.dataset.id);
    });

    els.upload.addEventListener("click", () => els.files.click());
    els.files.addEventListener("change", () => {
      uploadFiles(els.files.files);
      els.files.value = "";
    });
    els.attach.addEventListener("click", toggleAttach);
    els.contextRemove.addEventListener("click", clearAttach);
    els.send.addEventListener("click", sendMessage);
    els.stop.addEventListener("click", stopChat);
    els.prompt.addEventListener("input", autoGrow);
    els.prompt.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        sendMessage();
      }
    });

    els.scroll.addEventListener("scroll", () => {
      state.stickToBottom = nearBottom();
    });

    els.messages.addEventListener("click", async (event) => {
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

    document.addEventListener("click", (event) => {
      if (els.history.hidden) return;
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      if (target.closest("#scHistory") || target.closest("#scHistoryBtn")) return;
      closeHistory();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !els.history.hidden) closeHistory();
    });

    window.addEventListener("beforeunload", () => {
      state.controller?.abort();
    });
  }

  function init() {
    setupSelects();
    applyLanguage();
    bindEvents();
    let stored = "pipe";
    try {
      stored = localStorage.getItem(STORAGE_PANE) || "pipe";
    } catch {
      stored = "pipe";
    }
    setPane(stored, { persist: false, focus: false });
    if ("MutationObserver" in window) {
      new MutationObserver(() => applyLanguage()).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["lang"],
      });
    }
  }

  init();
})();
