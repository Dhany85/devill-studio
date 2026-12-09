/*
 * Find and replace controller for the studio script editor.
 * The module owns match state and DOM wiring so app.js can stay focused on
 * modeling, rendering and chat integration.
 */
(() => {
  "use strict";

  function create({
    code,
    findBar,
    findBtn,
    findClose,
    findInput,
    findCount,
    findPrev,
    findNext,
    replaceInput,
    replaceOne,
    replaceAll,
    onEdit,
    translate,
    formatCount = String,
    notify,
  }) {
    let matches = [];
    let index = 0;

    function collectMatches() {
      const query = findInput.value;
      const text = code.value;
      matches = [];
      if (query) {
        const haystack = text.toLowerCase();
        const needle = query.toLowerCase();
        let position = 0;
        while ((position = haystack.indexOf(needle, position)) !== -1) {
          matches.push(position);
          position += Math.max(1, needle.length);
        }
      }
      if (index >= matches.length) index = 0;
      return matches;
    }

    function updateUi() {
      const total = matches.length;
      findCount.textContent = !findInput.value
        ? ""
        : total
          ? `${index + 1}/${total}`
          : translate("findNoResults");
      for (const button of [findPrev, findNext, replaceOne, replaceAll]) {
        button.disabled = total === 0;
      }
    }

    function selectMatch() {
      const query = findInput.value;
      const start = matches[index];
      if (!query || start == null) return;
      code.setSelectionRange(start, start + query.length);
      const line = code.value.slice(0, start).split("\n").length;
      const lineHeight = Number.parseFloat(getComputedStyle(code).lineHeight) || 21;
      const target = (line - 1) * lineHeight;
      if (target < code.scrollTop) {
        code.scrollTop = Math.max(0, target - 8);
      } else if (target > code.scrollTop + code.clientHeight - lineHeight * 2) {
        code.scrollTop = target - code.clientHeight / 2;
      }
    }

    function refresh() {
      if (findBar.hidden) return;
      collectMatches();
      updateUi();
    }

    function step(delta) {
      collectMatches();
      if (!matches.length) {
        updateUi();
        return;
      }
      index = (index + delta + matches.length) % matches.length;
      updateUi();
      selectMatch();
    }

    function open({ replace = false } = {}) {
      const target = replace ? replaceInput : findInput;
      if (!findBar.hidden) {
        target.focus();
        target.select();
        return;
      }
      findBar.hidden = false;
      findBtn.setAttribute("aria-expanded", "true");
      const selected = code.value.slice(code.selectionStart, code.selectionEnd);
      if (selected && selected.length <= 120 && !selected.includes("\n")) {
        findInput.value = selected;
      }
      index = 0;
      collectMatches();
      updateUi();
      target.focus();
      target.select();
    }

    function close({ focus = true } = {}) {
      if (findBar.hidden) return;
      findBar.hidden = true;
      findBtn.setAttribute("aria-expanded", "false");
      if (focus) code.focus();
    }

    function replaceOneMatch() {
      collectMatches();
      if (!matches.length) return;
      const query = findInput.value;
      const start = matches[index];
      code.setRangeText(replaceInput.value, start, start + query.length, "end");
      onEdit();
      collectMatches();
      const nextFrom = start + replaceInput.value.length;
      const nextIndex = matches.findIndex((position) => position >= nextFrom);
      index = nextIndex === -1 ? 0 : nextIndex;
      updateUi();
      selectMatch();
      findInput.focus();
    }

    function replaceAllMatches() {
      const query = findInput.value;
      if (!query) return;
      const count = collectMatches().length;
      if (!count) return;
      const pattern = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
      code.value = code.value.replace(pattern, () => replaceInput.value);
      onEdit();
      collectMatches();
      index = 0;
      updateUi();
      selectMatch();
      findInput.focus();
      notify?.(translate("findReplaced", { count: formatCount(count) }));
    }

    findBtn.addEventListener("click", () => {
      if (findBar.hidden) open();
      else close();
    });
    findClose.addEventListener("click", () => close());
    findPrev.addEventListener("click", () => step(-1));
    findNext.addEventListener("click", () => step(1));
    replaceOne.addEventListener("click", replaceOneMatch);
    replaceAll.addEventListener("click", replaceAllMatches);
    findInput.addEventListener("input", () => {
      index = 0;
      collectMatches();
      updateUi();
    });
    findInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        step(event.shiftKey ? -1 : 1);
      } else if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    });
    replaceInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        replaceOneMatch();
      } else if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    });

    return Object.freeze({ close, open, refresh, step });
  }

  window.EditorFind = Object.freeze({ create });
})();
