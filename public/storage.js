(() => {
  const prefix = "devill-studio";
  const legacyPrefix = "forma-studio";
  const suffixes = [
    "code-v1",
    "example-v1",
    "prefs-v1",
    "focus-part-v1",
    "mcp-v1",
    "chat-active-v1",
    "apply-v1",
  ];

  try {
    for (const suffix of suffixes) {
      const legacyKey = `${legacyPrefix}-${suffix}`;
      const key = `${prefix}-${suffix}`;
      const value = localStorage.getItem(legacyKey);
      if (value !== null && localStorage.getItem(key) === null) {
        localStorage.setItem(key, value);
      }
    }
  } catch {
    // Storage can be unavailable; the app still works without persistence.
  }
})();
