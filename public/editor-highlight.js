/*
 * Lightweight Forma-Pipe syntax highlighter for the editor overlay.
 * Pure text in, escaped HTML out; the textarea remains the real input.
 */
(() => {
  "use strict";

  const KEYWORDS = new Set([
    "true",
    "false",
    "null",
    "open_top",
    "vertical",
    "horizontal",
  ]);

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

  const span = (type, text) => `<span class="tok-${type}">${escapeHtml(text)}</span>`;

  function highlight(source) {
    const text = String(source ?? "");
    let output = "";
    let index = 0;

    while (index < text.length) {
      const character = text[index];
      const next = text[index + 1];

      if (character === "/" && next === "/") {
        const end = text.indexOf("\n", index);
        const stop = end === -1 ? text.length : end;
        output += span("comment", text.slice(index, stop));
        index = stop;
        continue;
      }

      if (character === "#") {
        const end = text.indexOf("\n", index);
        const stop = end === -1 ? text.length : end;
        output += span("comment", text.slice(index, stop));
        index = stop;
        continue;
      }

      if (character === "/" && next === "*") {
        const end = text.indexOf("*/", index + 2);
        const stop = end === -1 ? text.length : end + 2;
        output += span("comment", text.slice(index, stop));
        index = stop;
        continue;
      }

      if (character === '"' || character === "'") {
        let stop = index + 1;
        while (stop < text.length) {
          if (text[stop] === "\\") {
            stop += 2;
            continue;
          }
          if (text[stop] === character) {
            stop += 1;
            break;
          }
          if (text[stop] === "\n") break;
          stop += 1;
        }
        output += span("string", text.slice(index, stop));
        index = stop;
        continue;
      }

      if (/[0-9]/.test(character) || (character === "." && /[0-9]/.test(next))) {
        const match = text.slice(index).match(/^\d+(?:\.\d+)?/);
        if (match) {
          output += span("number", match[0]);
          index += match[0].length;
          continue;
        }
      }

      if (/[A-Za-z_]/.test(character)) {
        const match = text.slice(index).match(/^[A-Za-z_][\w.]*/);
        if (match) {
          const word = match[0];
          let after = index + word.length;
          while (after < text.length && /[ \t]/.test(text[after])) after += 1;
          const nextChar = text[after] || "";
          if (nextChar === "(") {
            output += span("function", word);
          } else if (nextChar === "=") {
            output += span("attr", word);
          } else if (KEYWORDS.has(word)) {
            output += span("keyword", word);
          } else {
            output += escapeHtml(word);
          }
          index += word.length;
          continue;
        }
      }

      if ("|+-*/%=<>!&".includes(character)) {
        output += span("operator", character);
        index += 1;
        continue;
      }

      if ("()[]{},".includes(character)) {
        output += span("punctuation", character);
        index += 1;
        continue;
      }

      output += escapeHtml(character);
      index += 1;
    }

    return output;
  }

  window.FormaHighlight = Object.freeze({ escapeHtml, highlight });
})();