(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const { api, escapeHtml, findFormaBlocks, formatBytes, readNdjson, shortError, shortModel } = window.ChatCore;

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
    routeWrap: $("scRouteWrap"),
    route: $("scRoute"),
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

  const TRANSLATIONS = window.I18N.create({
  en: {
    loading: "Connecting…",
    assistant: "Assistant",
    history: "History",
    fullChat: "Full chat",
    welcomeTitle: "What do you want to build?",
    welcomeLead: "Ask for a new 3D model, fix a Forma script, or ask how the engine works.",
    attachStudio: "Attach code",
    route: "Provider",
    backendOpenCode: "OpenCode",
    backendDirect: "API langsung",
    routeLocked: "Start a new chat before switching providers.",
    directKeyMissing: "{provider} API key is not set. Open Settings → Chat.",
    directKeySuffix: " · key needed",
    directModelMissing: "No model is set for {provider}.",
    directModelsEmpty: "No model is available for {provider}.",
    composerLabel: "Message for the assistant",
    noticeOpenCodeMissing: "OpenCode CLI was not found. Install OpenCode to use the embedded chat, or open the full chat for the direct API.",
    directFullChatOnly: "Direct API chats can only be opened in Full chat.",
    applyFailed: "Could not apply the script.",
    loadFailed: "Could not load chats: {error}",
    deleteFailed: "Could not delete the chat: {error}",
  },
  id: {
    loading: "Menghubungkan…",
    assistant: "Asisten",
    history: "Riwayat",
    fullChat: "Chat penuh",
    welcomeTitle: "Apa yang ingin Anda buat?",
    welcomeLead: "Minta model 3D baru, perbaiki script Forma, atau tanyakan cara kerja engine.",
    attachStudio: "Lampirkan kode",
    route: "Provider",
    backendOpenCode: "OpenCode",
    backendDirect: "API langsung",
    routeLocked: "Mulai chat baru sebelum mengganti provider.",
    directKeyMissing: "API key {provider} belum diatur. Buka Pengaturan → Chat.",
    directKeySuffix: " · butuh key",
    directModelMissing: "Model {provider} belum diatur.",
    directModelsEmpty: "Belum ada model untuk {provider}.",
    composerLabel: "Pesan untuk asisten",
    noticeOpenCodeMissing: "OpenCode CLI tidak ditemukan. Pasang OpenCode untuk memakai chat tertanam, atau buka Chat penuh untuk API langsung.",
    directFullChatOnly: "Percakapan API langsung hanya bisa dibuka di Chat penuh.",
    applyFailed: "Gagal menerapkan script.",
    loadFailed: "Gagal memuat chat: {error}",
    deleteFailed: "Gagal menghapus chat: {error}",
  },
});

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
    route: "opencode",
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

  function directProviders() {
    const list = state.config?.direct?.providers;
    return Array.isArray(list) ? list : [];
  }

  function directProvider(id = state.route) {
    return directProviders().find((provider) => provider.id === id) || null;
  }

  function routeIsDirect() {
    return state.route !== "opencode";
  }

  function routeLabel(route = state.route) {
    if (route === "opencode") return t("backendOpenCode");
    return directProvider(route)?.label || t("backendDirect");
  }

  function routeForConversation(conversation) {
    if (conversation?.backend === "direct") {
      return directProvider(conversation.provider)?.id || directProvider()?.id || state.route;
    }
    return "opencode";
  }

  function providerForModel(modelId) {
    const id = String(modelId || "").trim();
    if (!id) return "";
    const entry = state.models.find((model) => model.id === id);
    if (entry?.providerID) return entry.providerID;
    const prefix = id.split("/")[0];
    return state.models.some((model) => model.providerID === prefix) ? prefix : "";
  }

  const selectUi = window.ChatCore.createSelectUi("sc-select");
  const { getSelect, selectValue, setSelectOptions, setSelectDisabled, setupSelect, closeSelect } = selectUi;
  const selectControls = selectUi.controls;

  function setupSelects() {
    setupSelect(els.route, () => {
      const next = selectValue(els.route) || "opencode";
      if (state.conversation && state.messages.length > 0 && next !== state.route) {
        populateRoute(state.route);
        showToast(t("routeLocked"), "info", 4200);
        return;
      }
      applyRoute(next, { persist: true });
    });
    setupSelect(els.model, () => {
      state.model = selectValue(els.model);
      if (routeIsDirect()) {
        updateProviderHead();
        updateNotice();
        updateStatus();
        if (state.conversation) updateConversation({ model: state.model }).catch(() => {});
        return;
      }
      state.provider = providerForModel(state.model) || state.provider;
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

  function updateProviderHead() {
    if (!els.providerChip || !els.providerHead) return;
    if (routeIsDirect()) {
      const provider = directProvider();
      if (!provider) {
        els.providerChip.hidden = true;
        return;
      }
      els.providerHead.textContent = provider.label;
      els.providerChip.hidden = false;
      els.providerChip.title = `${provider.label} · ${state.model || provider.model || ""}`;
      return;
    }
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

  function populateRoute(selected) {
    const value = selected || state.route || "opencode";
    const current = value === "opencode" || directProvider(value) ? value : "opencode";
    const items = [{ value: "opencode", label: t("backendOpenCode") }];
    for (const provider of directProviders()) {
      const suffix = provider.hasKey ? "" : t("directKeySuffix");
      items.push({ value: provider.id, label: `${provider.label}${suffix}` });
    }
    setSelectOptions(getSelect(els.route), items, current, state.busy);
    state.route = current;
    return current;
  }

  function populateDirectModels(selected) {
    const provider = directProvider();
    const models = Array.isArray(provider?.models) ? provider.models : [];
    const desired = String(selected || provider?.model || "").trim();
    const items = models.map((model) => ({
      value: model.id,
      label: model.name || model.id,
      title: model.id,
    }));
    if (desired && !items.some((item) => item.value === desired)) {
      items.push({ value: desired, label: modelLabel({ id: desired }), title: desired });
    }
    const current = items.some((item) => item.value === desired) ? desired : items[0]?.value || "";
    setSelectOptions(
      getSelect(els.model),
      items.length ? items : [{ value: "", label: t("directModelsEmpty", { provider: provider?.label || "" }) }],
      current,
      state.busy || !items.length,
    );
    state.model = current;
  }

  function syncRouteControls() {
    const direct = routeIsDirect();
    if (els.agentWrap) els.agentWrap.hidden = direct;
    if (els.attach) els.attach.disabled = state.busy || direct;
    if (els.upload) els.upload.disabled = state.busy || direct || state.attachments.some((item) => item.pending);
  }

  function applyRoute(route, { persist = false } = {}) {
    const id = route === "opencode" || directProvider(route) ? route : "opencode";
    state.route = id;
    populateRoute(id);
    if (id === "opencode") {
      if (!state.model || !state.models.some((model) => model.id === state.model)) {
        state.model = state.config?.model || preferredModel();
      }
      populateModels(state.model);
    } else {
      populateDirectModels(directProvider(id)?.model || "");
      updateProviderHead();
      clearAttach();
      clearAttachments();
    }
    syncRouteControls();
    updateNotice();
    updateStatus();
    syncControls();
    if (persist && state.conversation) {
      updateConversation({
        backend: id === "opencode" ? "opencode" : "direct",
        provider: id === "opencode" ? "" : id,
        model: state.model,
      }).catch(() => {});
    }
  }

  function populateModels(selected) {
    const desired = String(selected || selectValue(els.model) || state.model || "").trim();
    const desiredProvider = providerForModel(desired);
    if (desiredProvider) state.provider = desiredProvider;
    const modelControl = getSelect(els.model);
    if (!state.models.length) {
      state.provider = state.provider || desiredProvider;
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
    let current = state.models.some((model) => model.id === desired) ? desired : state.models[0]?.id || "";
    const items = state.models.map((model) => ({
      value: model.id,
      label: `${modelLabel(model)}${model.free ? ` · ${t("free")}` : ""}`,
      title: `${providerLabel(model.providerID)} · ${model.id}${model.context ? ` · ${numberFormat.format(model.context)} ctx` : ""}`,
    }));
    setSelectOptions(modelControl, items, current, state.busy || !items.length);
    state.model = current;
    state.provider = providerForModel(current) || state.provider;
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
    if (routeIsDirect()) {
      const provider = directProvider();
      if (!provider) {
        els.status.textContent = t("directModelMissing", { provider: t("backendDirect") });
        return;
      }
      if (!provider.hasKey) {
        els.status.textContent = t("directKeyMissing", { provider: provider.label });
        return;
      }
      els.status.textContent = `${provider.label} · ${modelLabel({ id: state.model || provider.model })}`;
      return;
    }
    els.status.textContent = state.opencode?.available
      ? t("openCodeReady", { version: state.opencode.version || "" })
      : t("openCodeMissing");
  }

  function updateNotice() {
    let message = "";
    let showSettings = false;
    if (routeIsDirect()) {
      const provider = directProvider();
      if (!provider) {
        message = t("directModelMissing", { provider: t("backendDirect") });
        showSettings = true;
      } else if (!provider.hasKey) {
        message = t("directKeyMissing", { provider: provider.label });
        showSettings = true;
      } else if (!state.model) {
        message = t("directModelMissing", { provider: provider.label });
        showSettings = true;
      }
    } else if (state.config && state.opencode && !state.opencode.available) {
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
    const direct = routeIsDirect();
    setSelectDisabled(els.route, state.busy);
    setSelectDisabled(els.model, state.busy || (direct ? !state.model : !state.models.length));
    setSelectDisabled(els.agent, state.busy || direct);
    els.attach.disabled = state.busy || direct;
    if (els.upload) els.upload.disabled = state.busy || direct || state.attachments.some((item) => item.pending);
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

  function renderMarkdown(source, appliedCode = "") {
    return ChatCore.renderMarkdown(source, {
      appliedCode,
      t,
      canApply: state.config?.permission !== "code",
    });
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
      return t("connecting", { backend: routeLabel() });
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
      const defaultDirect =
        directProvider(data.config?.direct?.provider) || directProviders()[0] || null;
      state.route =
        data.config?.backend === "direct" && defaultDirect ? defaultDirect.id : "opencode";
      state.model =
        state.route === "opencode"
          ? state.config.model || ""
          : defaultDirect.model || "";
      state.agent = state.config.agent || "build";
    }
    populateRoute(state.route);
  }

  async function loadModels() {
    try {
      const data = await api("/api/chat/models");
      state.models = Array.isArray(data.models) ? data.models : [];
      state.modelsError = data.error || "";
      if (data.opencode) state.opencode = data.opencode;
      if (!state.model && !routeIsDirect()) state.model = state.config?.model || preferredModel();
      if (!routeIsDirect()) populateModels(state.model);
    } catch (error) {
      state.models = [];
      state.modelsError = error.message;
      if (!routeIsDirect()) populateModels(state.model);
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
    state.route = routeForConversation(conversation);
    state.agent = conversation.agent || state.agent || "build";
    populateRoute(state.route);
    if (routeIsDirect()) {
      state.model = conversation.model || directProvider()?.model || "";
      state.provider = "";
      populateDirectModels(state.model);
      updateProviderHead();
    } else {
      state.model = conversation.model || state.model || state.config?.model || preferredModel();
      populateModels(state.model);
    }
    state.stickToBottom = true;
    updateActiveStorage(conversation.id);
    populateAgents(state.agent);
    syncRouteControls();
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
    state.agent = state.config?.agent || "build";
    state.stickToBottom = true;
    if (routeIsDirect()) {
      state.model = directProvider()?.model || "";
      populateRoute(state.route);
      populateDirectModels(state.model);
      updateProviderHead();
    } else {
      state.model = state.config?.model || preferredModel();
      populateRoute("opencode");
      populateModels(state.model);
    }
    updateActiveStorage(null);
    els.prompt.value = "";
    autoGrow();
    populateAgents(state.agent);
    syncRouteControls();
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
    try {
      const data = await api(`/api/chat/conversations/${id}`);
      if (!data?.conversation) throw new Error("Invalid response");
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
        backend: routeIsDirect() ? "direct" : "opencode",
        provider: routeIsDirect() ? state.route : "",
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
    if (routeIsDirect() && !directProvider()?.hasKey) {
      showToast(t("directKeyMissing", { provider: routeLabel() }), "error", 5200);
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
          backend: routeIsDirect() ? "direct" : "opencode",
          provider: routeIsDirect() ? state.route : "",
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
      populateRoute(state.route);
      if (routeIsDirect()) {
        populateDirectModels(state.model);
        updateProviderHead();
      } else {
        populateModels(state.model);
      }
      populateAgents(state.agent);
      syncRouteControls();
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
          direct: { provider: "custom", baseUrl: "", model: "", system: "", hasKey: false, keyHint: "", providers: [] },
        };
        showToast(t("loadFailed", { error: error.message }), "error", 5200);
      }

      await Promise.all([loadModels(), loadAgents()]);
      if (routeIsDirect()) {
        populateDirectModels(state.model || directProvider()?.model || "");
        updateProviderHead();
      } else {
        if (!state.model) state.model = state.config?.model || preferredModel();
        populateModels(state.model);
      }
      populateAgents(state.agent || "build");
      syncRouteControls();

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
