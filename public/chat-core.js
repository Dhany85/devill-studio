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

  window.ChatCore = Object.freeze({
    api,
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
