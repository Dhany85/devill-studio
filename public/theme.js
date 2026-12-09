/*
 * Theme switch shared by every page. The initial theme is applied by theme-init.js
 * before stylesheets load, so there is no dark flash on a light session.
 */
(() => {
  "use strict";

  const STORAGE_PREFS = "devill-studio-prefs-v1";
  const LABELS = {
    en: { light: "Switch to light theme", dark: "Switch to dark theme" },
    id: { light: "Gunakan tema terang", dark: "Gunakan tema gelap" },
  };

  function current() {
    return document.documentElement.dataset.theme === "light" ? "light" : "dark";
  }

  function sync() {
    const theme = current();
    const next = theme === "light" ? "dark" : "light";
    const lang = document.documentElement.lang === "en" ? "en" : "id";
    for (const button of document.querySelectorAll("[data-theme-toggle]")) {
      button.title = LABELS[lang][next];
      button.setAttribute("aria-label", LABELS[lang][next]);
      button.setAttribute("aria-pressed", String(theme === "light"));
    }
  }

  function apply(value, { persist = true } = {}) {
    const next = value === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    if (persist) {
      try {
        const prefs = JSON.parse(localStorage.getItem(STORAGE_PREFS) || "{}");
        prefs.theme = next;
        localStorage.setItem(STORAGE_PREFS, JSON.stringify(prefs));
      } catch {
        // Theme still applies for this session when storage is unavailable.
      }
    }
    sync();
    window.dispatchEvent(new CustomEvent("devill-theme-change", { detail: { theme: next } }));
  }

  function toggle() {
    apply(current() === "light" ? "dark" : "light");
  }

  for (const button of document.querySelectorAll("[data-theme-toggle]")) {
    button.addEventListener("click", toggle);
  }

  if (typeof MutationObserver === "function") {
    new MutationObserver(sync).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"],
    });
  }

  sync();
  window.DevillTheme = Object.freeze({ apply, current, sync, toggle });
})();