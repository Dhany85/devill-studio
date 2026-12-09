(() => {
  // Open internal links in a focused new tab. Some embedded browsers create
  // the tab in the background, which makes the click look like a no-op.
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest('a[target="_blank"]') : null;
    if (!link || link.hasAttribute("download")) return;

    let url;
    try {
      url = new URL(link.href, window.location.href);
    } catch {
      return;
    }
    if (!/^https?:$/.test(url.protocol) || url.origin !== window.location.origin) return;

    event.preventDefault();
    const win = window.open(url.href, "_blank");
    if (!win) {
      window.location.assign(url.href);
      return;
    }
    try {
      win.focus();
      win.opener = null;
    } catch {
      // The new tab may already be closed.
    }
  });
})();
