(() => {
  "use strict";
  try {
    const prefs = JSON.parse(localStorage.getItem("devill-studio-prefs-v1") || "{}");
    document.documentElement.dataset.theme = prefs.theme === "light" ? "light" : "dark";
  } catch {
    document.documentElement.dataset.theme = "dark";
  }
})();