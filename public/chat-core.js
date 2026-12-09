/*
 * Shared chat primitives for the full chat page and the embedded studio chat.
 * Everything here is DOM-agnostic so both surfaces can reuse the exact same
 * escaping, markdown and streaming behaviour.
 */
(() => {
  "use strict";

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

  function shortModel(model) {
    return String(model || "").split("/").pop();
  }

  function shortError(value) {
    const text = String(value || "").replace(/\s+/g, " ").trim();
    return text.length > 220 ? `${text.slice(0, 217)}...` : text;
  }

  function formatBytes(value) {
    const bytes = Math.max(0, Number(value) || 0);
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return `${Math.round((bytes / (1024 * 1024)) * 10) / 10} MB`;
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

  function codeBlockHtml(block, appliedCode, t, canApply) {
    const lang = (block.lang || "text").trim() || "text";
    const applyAllowed = canApply && /^forma/i.test(lang);
    const applied = Boolean(appliedCode) && block.code.trim() === appliedCode.trim();
    const buttons = [`<button type="button" data-code-action="copy">${escapeHtml(t("copy"))}</button>`];
    if (applyAllowed) {
      buttons.push(
        `<button type="button" class="apply" data-code-action="apply"${applied ? " disabled" : ""}>${escapeHtml(applied ? t("appliedNote") : t("apply"))}</button>`,
      );
    }
    return `<div class="code-block"><div class="code-head"><span class="code-lang">${escapeHtml(lang)}</span><div class="code-actions">${buttons.join("")}</div></div><pre><code>${escapeHtml(block.code)}</code></pre></div>`;
  }

  function renderMarkdown(source, { appliedCode = "", t = (key) => key, canApply = false } = {}) {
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
      .replace(/\u0000CB(\d+)\u0000/g, (match, index) =>
        codeBlockHtml(blocks[Number(index)], appliedCode, t, canApply),
      );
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

  function createSelectUi(prefix = "chat-select") {
    const controls = new Map();

    function getSelect(button) {
      return button ? controls.get(button) || null : null;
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
      for (const other of controls.values()) {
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
        const check = option.querySelector(`.${prefix}-option-check`);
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
        option.className = `${prefix}-option`;
        option.dataset.value = item.value;
        option.dataset.index = String(index);
        option.setAttribute("role", "option");
        option.setAttribute("aria-selected", String(item.value === value));
        option.tabIndex = -1;
        if (item.title) option.title = item.title;

        const label = document.createElement("span");
        label.className = `${prefix}-option-label`;
        label.textContent = item.label;

        const check = document.createElement("span");
        check.className = `${prefix}-option-check`;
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
      const wrap = button.closest(`.${prefix}`);
      const menu = wrap?.querySelector(`.${prefix}-menu`);
      const valueEl = button.querySelector(`.${prefix}-value`);
      if (!wrap || !menu || !valueEl) return null;

      const control = { button, wrap, menu, valueEl, items: [], value: "", active: -1, onChange };
      controls.set(button, control);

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
        const option = event.target instanceof Element ? event.target.closest(`.${prefix}-option`) : null;
        if (!option || !menu.contains(option)) return;
        commitSelect(control, Number(option.dataset.index));
      });

      return control;
    }

    return Object.freeze({
      closeSelect,
      controls,
      getSelect,
      selectValue,
      setSelectDisabled,
      setSelectOptions,
      setupSelect,
    });
  }

  window.ChatCore = Object.freeze({
    api,
    createSelectUi,
    escapeHtml,
    findFormaBlocks,
    formatBytes,
    readNdjson,
    renderInline,
    renderMarkdown,
    shortError,
    shortModel,
  });
})();
