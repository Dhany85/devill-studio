(() => {
  if (new URLSearchParams(window.location.search).get("embed") !== "1") return;

  document.documentElement.classList.add("embed-mode");

  const page = window.location.pathname.endsWith("/settings.html")
    ? "settings"
    : window.location.pathname.endsWith("/gallery.html")
      ? "gallery"
      : "";

  if (page === "settings") {
    let scheduled = 0;
    let lastHeight = 0;
    const reportHeight = () => {
      cancelAnimationFrame(scheduled);
      scheduled = requestAnimationFrame(() => {
        const height = Math.ceil(document.body.getBoundingClientRect().height);
        if (!height || Math.abs(height - lastHeight) < 1) return;
        lastHeight = height;
        try {
          parent.postMessage({ type: "devill-embed-size", page, height }, window.location.origin);
        } catch {
          // The parent frame may be unavailable; keep the current size.
        }
      });
    };

    window.addEventListener("load", reportHeight);
    window.addEventListener("resize", reportHeight);
    if ("ResizeObserver" in window) new ResizeObserver(reportHeight).observe(document.body);
    requestAnimationFrame(reportHeight);
  }

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (!link || link.hasAttribute("download")) return;

    let url;
    try {
      url = new URL(link.getAttribute("href"), window.location.href);
    } catch {
      return;
    }
    if (url.origin !== window.location.origin) return;

    let message;
    if (url.pathname === "/" || url.pathname === "/index.html") {
      message = { type: "devill-embed-close" };
    } else if (url.pathname === "/gallery.html") {
      message = { type: "devill-embed-open", page: "gallery" };
    } else if (url.pathname === "/settings.html") {
      message = { type: "devill-embed-open", page: "settings" };
    } else {
      return;
    }

    event.preventDefault();
    try {
      parent.postMessage(message, window.location.origin);
    } catch {
      // The parent frame may be unavailable; keep the current view.
    }
  });
})();
