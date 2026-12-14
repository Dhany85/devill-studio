const $ = (id) => document.getElementById(id);

const els = {
  galleryGrid: $("galleryGrid"),
  galleryMoreWrap: $("galleryMoreWrap"),
  galleryMore: $("galleryMore"),
  galleryMoreInfo: $("galleryMoreInfo"),
  galleryEmpty: $("galleryEmpty"),
  galleryEmptyTitle: $("galleryEmptyTitle"),
  galleryEmptyHint: $("galleryEmptyHint"),
  galleryEmptyAction: $("galleryEmptyAction"),
  galleryCount: $("galleryCount"),
  galleryStatus: $("galleryStatus"),
  galleryStatusText: $("galleryStatusText"),
  galleryRetry: $("galleryRetry"),
  gallerySearch: $("gallerySearch"),
  galleryVersions: $("galleryVersions"),
  gallerySort: $("gallerySort"),
  gallerySummary: $("gallerySummary"),
  previewDialog: $("previewDialog"),
  previewTitle: $("previewTitle"),
  previewImage: $("previewImage"),
  previewMeta: $("previewMeta"),
  previewFacts: $("previewFacts"),
  previewPartsWrap: $("previewPartsWrap"),
  previewParts: $("previewParts"),
  previewCount: $("previewCount"),
  previewPrev: $("previewPrev"),
  previewNext: $("previewNext"),
  previewFavorite: $("previewFavorite"),
  previewOpen: $("previewOpen"),
  previewDownload: $("previewDownload"),
  previewDownloadPng: $("previewDownloadPng"),
  previewDownloadSource: $("previewDownloadSource"),
  previewDelete: $("previewDelete"),
  previewClose: $("previewClose"),
  deleteDialog: $("deleteDialog"),
  deleteText: $("deleteText"),
  deleteCancel: $("deleteCancel"),
  deleteConfirm: $("deleteConfirm"),
  openDialog: $("openDialog"),
  openText: $("openText"),
  openCancel: $("openCancel"),
  openConfirm: $("openConfirm"),
  toast: $("toast"),
};

const langButtons = Array.from(document.querySelectorAll(".lang-btn"));
const STORAGE_PREFS = "devill-studio-prefs-v1";
const STORAGE_CODE = "devill-studio-code-v1";
const STORAGE_EXAMPLE = "devill-studio-example-v1";
const STORAGE_LAST_GOOD = "devill-studio-last-good-v1";
const STORAGE_BACKUP = "devill-studio-backup-v1";
const STORAGE_HANDOFF = "devill-studio-gallery-open-v1";
const STORAGE_FAVORITES = "devill-studio-gallery-favorites-v1";
const PAGE_SIZE = 12;
const GENERIC_LABELS = new Set([
  "script kustom",
  "skrip kustom",
  "custom script",
  "kustom",
  "custom",
]);
const STAR_ICON =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m8 1.9 1.9 3.8 4.2.6-3 3 .7 4.2L8 11.6l-3.8 1.9.7-4.2-3-3 4.2-.6Z" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/></svg>';

const TRANSLATIONS = window.I18N.create({
  en: {
    "document.title": "Devill Studio — 3D Gallery",
    "document.description": "Saved 3D renders from Devill Studio.",
    brandTagline: "3D result archive",
    galleryLead: "Every successful render is saved here automatically, with its render image, model file and statistics.",
    galleryCount: "{count} saved",
    galleryCountOne: "1 saved",
    countOne: "result",
    countMany: "results",
    filteredCount: "{shown} of {total} results",
    dedupedCount: "{models} models · {versions} versions",
    dedupedCountOne: "1 model · {versions} versions",
    versionsCount: "{count} versions",
    versionsOne: "1 version",
    loadFailed: "Could not load the gallery: {error}",
    retry: "Try again",
    galleryEmptyTitle: "No saved results yet",
    galleryEmptyHint: "Run a model in the studio. Every successful render is archived here automatically.",
    noMatchesTitle: "No matching results",
    noMatchesHint: "Try another name, or reset the filters to see every saved result.",
    resetFilters: "Reset filters",
    exampleKind: "Example",
    customKind: "Custom",
    part: "Part",
    parts: "Part",
    face: "Face",
    faces: "Faces",
    vertex: "Vertex",
    vertices: "Vertices",
    volume: "Volume",
    watertight: "Watertight",
    version: "version",
    versions: "versions",
    saved: "Saved",
    type: "Type",
    searchPlaceholder: "Search name or part…",
    searchLabel: "Search saved results",
    filterLabel: "Result type",
    filterAll: "All",
    filterExample: "Examples",
    filterCustom: "Custom",
    filterFavorites: "Favorites",
    favoriteAdd: "Add to favorites",
    favoriteRemove: "Remove from favorites",
    favoriteAdded: "Added to favorites",
    favoriteRemoved: "Removed from favorites",
    noFavoritesTitle: "No favorites yet",
    noFavoritesHint: "Star a saved result to keep it close.",
    loadMore: "Load more",
    showingCount: "Showing {shown} of {total}",
    allVersions: "All versions",
    versionsHint: "Show every saved version instead of only the latest",
    sortLabel: "Sort",
    sortNewest: "Newest",
    sortOldest: "Oldest",
    sortName: "Name A–Z",
    openInStudio: "Open in studio",
    openPreview: "Open saved render",
    imageAlt: "3D render of {name}",
    renderMissing: "Render unavailable",
    downloadGlb: "Download GLB",
    downloadPng: "Download PNG",
    downloadSource: "Download .forma",
    previous: "Previous result",
    next: "Next result",
    previewEyebrow: "Saved render",
    partList: "Part list",
    deleteTitle: "Delete this result?",
    deleteEyebrow: "Delete result",
    confirmDelete: "Delete “{name}” from the gallery? This cannot be undone.",
    deleteConfirmAction: "Delete",
    deleted: "Result deleted",
    deleteFailed: "Could not delete: {error}",
    openEyebrow: "Open in studio",
    openConfirmTitle: "Replace the editor content?",
    openConfirmText: "The studio editor contains other work. It will be backed up first, then replaced with “{name}” from the gallery.",
    openConfirmAction: "Open in studio",
    openFailed: "Could not open this model: {error}",
    validateFailed: "This saved model is not valid: {error}",
    saving: "Opening…",
    noParts: "No parts",
  },
  id: {
    "document.title": "Devill Studio — Galeri 3D",
    "document.description": "Hasil render 3D yang tersimpan dari Devill Studio.",
    brandTagline: "Arsip hasil 3D",
    galleryLead: "Setiap render yang berhasil disimpan otomatis di sini, lengkap dengan gambar render, file model, dan statistiknya.",
    galleryCount: "{count} hasil",
    galleryCountOne: "1 hasil",
    countOne: "hasil",
    countMany: "hasil",
    filteredCount: "{shown} dari {total} hasil",
    dedupedCount: "{models} model · {versions} versi",
    dedupedCountOne: "1 model · {versions} versi",
    versionsCount: "{count} versi",
    versionsOne: "1 versi",
    loadFailed: "Gagal memuat galeri: {error}",
    retry: "Coba lagi",
    galleryEmptyTitle: "Belum ada hasil tersimpan",
    galleryEmptyHint: "Jalankan model di studio. Setiap render yang berhasil akan diarsipkan di sini secara otomatis.",
    noMatchesTitle: "Tidak ada hasil yang cocok",
    noMatchesHint: "Coba nama lain, atau atur ulang filter untuk melihat semua hasil.",
    resetFilters: "Atur ulang filter",
    exampleKind: "Contoh",
    customKind: "Kustom",
    part: "Part",
    parts: "Part",
    face: "Sisi",
    faces: "Sisi",
    vertex: "Titik",
    vertices: "Titik",
    volume: "Volume",
    watertight: "Kedap air",
    version: "versi",
    versions: "versi",
    saved: "Disimpan",
    type: "Jenis",
    searchPlaceholder: "Cari nama atau part…",
    searchLabel: "Cari hasil tersimpan",
    filterLabel: "Jenis hasil",
    filterAll: "Semua",
    filterExample: "Contoh",
    filterCustom: "Kustom",
    filterFavorites: "Favorit",
    favoriteAdd: "Tambahkan ke favorit",
    favoriteRemove: "Hapus dari favorit",
    favoriteAdded: "Ditambahkan ke favorit",
    favoriteRemoved: "Dihapus dari favorit",
    noFavoritesTitle: "Belum ada favorit",
    noFavoritesHint: "Beri bintang pada hasil tersimpan agar mudah ditemukan.",
    loadMore: "Muat lebih banyak",
    showingCount: "Menampilkan {shown} dari {total}",
    allVersions: "Semua versi",
    versionsHint: "Tampilkan setiap versi yang tersimpan, bukan hanya yang terbaru",
    sortLabel: "Urutkan",
    sortNewest: "Terbaru",
    sortOldest: "Terlama",
    sortName: "Nama A–Z",
    openInStudio: "Buka di studio",
    openPreview: "Buka render tersimpan",
    imageAlt: "Render 3D {name}",
    renderMissing: "Render tidak tersedia",
    downloadGlb: "Unduh GLB",
    downloadPng: "Unduh PNG",
    downloadSource: "Unduh .forma",
    previous: "Hasil sebelumnya",
    next: "Hasil berikutnya",
    previewEyebrow: "Render tersimpan",
    partList: "Daftar part",
    deleteTitle: "Hapus hasil ini?",
    deleteEyebrow: "Hapus hasil",
    confirmDelete: "Hapus “{name}” dari galeri? Tindakan ini tidak bisa dibatalkan.",
    deleteConfirmAction: "Hapus",
    deleted: "Hasil dihapus",
    deleteFailed: "Gagal menghapus: {error}",
    openEyebrow: "Buka di studio",
    openConfirmTitle: "Ganti isi editor?",
    openConfirmText: "Editor studio berisi pekerjaan lain. Pekerjaan itu akan dicadangkan dulu, lalu diganti dengan “{name}” dari galeri.",
    openConfirmAction: "Buka di studio",
    openFailed: "Gagal membuka model ini: {error}",
    validateFailed: "Model tersimpan ini tidak valid: {error}",
    saving: "Membuka…",
    noParts: "Tidak ada part",
  },
});

const state = {
  lang: "id",
  items: [],
  examples: [],
  groups: [],
  previewList: [],
  previewIndex: -1,
  loading: true,
  error: "",
  query: "",
  filter: "all",
  favorites: new Set(),
  shown: PAGE_SIZE,
  sort: "newest",
  versions: false,
  pendingDelete: null,
  pendingOpen: null,
  emptyMode: "archive",
  embedded: new URLSearchParams(window.location.search).get("embed") === "1",
};

let numberFormat = new Intl.NumberFormat("id-ID");
let decimalFormat = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 3 });
let dateFormat = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" });
let toastTimer = null;

function t(key, vars) {
  const dict = TRANSLATIONS[state.lang] || TRANSLATIONS.en;
  let value = dict[key] ?? TRANSLATIONS.en[key] ?? key;
  if (vars) {
    value = value.replace(/\{(\w+)\}/g, (match, name) => (vars[name] ?? match));
  }
  return value;
}

function loadPrefs() {
  try {
    const prefs = JSON.parse(localStorage.getItem(STORAGE_PREFS) || "{}");
    if (prefs.lang === "en" || prefs.lang === "id") state.lang = prefs.lang;
  } catch {
    // Ignore malformed preferences.
  }
}

function saveLanguage() {
  try {
    const prefs = JSON.parse(localStorage.getItem(STORAGE_PREFS) || "{}");
    prefs.lang = state.lang;
    localStorage.setItem(STORAGE_PREFS, JSON.stringify(prefs));
  } catch {
    // Ignore storage failures.
  }
}

function loadFavorites() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_FAVORITES) || "[]");
    state.favorites = new Set(
      Array.isArray(stored) ? stored.filter((key) => typeof key === "string" && key) : [],
    );
  } catch {
    state.favorites = new Set();
  }
}

function saveFavorites() {
  try {
    localStorage.setItem(STORAGE_FAVORITES, JSON.stringify([...state.favorites]));
  } catch {
    // Favorites are a convenience; the gallery still works without storage.
  }
}

function isFavorite(item) {
  return state.favorites.has(itemModelKey(item));
}

function syncFavoriteButtons() {
  for (const button of document.querySelectorAll("[data-favorite]")) {
    const active = state.favorites.has(button.dataset.favorite);
    button.setAttribute("aria-pressed", String(active));
    const label = t(active ? "favoriteRemove" : "favoriteAdd");
    button.title = label;
    button.setAttribute("aria-label", `${label}: ${button.dataset.favoriteName || ""}`);
  }
}

function toggleFavorite(item, { source = "card" } = {}) {
  const key = itemModelKey(item);
  const next = !state.favorites.has(key);
  if (next) state.favorites.add(key);
  else state.favorites.delete(key);
  saveFavorites();
  syncFavoriteButtons();
  if (els.previewDialog.open) renderPreview();
  if (state.filter === "favorites") {
    render();
    if (source === "card") {
      document.querySelector('.gallery-filter[data-filter="favorites"]')?.focus();
    }
  }
  showToast(t(next ? "favoriteAdded" : "favoriteRemoved"), next ? "ok" : "info", 2000);
}

function applyLanguage(lang, { persist = false } = {}) {
  state.lang = lang === "id" ? "id" : "en";
  const locale = state.lang === "id" ? "id-ID" : "en-US";

  document.documentElement.lang = state.lang;
  document.title = t("document.title");
  const description = document.querySelector('meta[name="description"]');
  if (description) description.content = t("document.description");

  for (const node of document.querySelectorAll("[data-i18n]")) {
    node.textContent = t(node.dataset.i18n);
  }
  for (const node of document.querySelectorAll("[data-i18n-title]")) {
    node.title = t(node.dataset.i18nTitle);
  }
  for (const node of document.querySelectorAll("[data-i18n-aria]")) {
    node.setAttribute("aria-label", t(node.dataset.i18nAria));
  }
  for (const node of document.querySelectorAll("[data-i18n-placeholder]")) {
    node.placeholder = t(node.dataset.i18nPlaceholder);
  }
  for (const node of document.querySelectorAll("[data-i18n-alt]")) {
    node.alt = t(node.dataset.i18nAlt);
  }

  numberFormat = new Intl.NumberFormat(locale);
  decimalFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 });
  dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" });

  for (const button of langButtons) {
    const active = button.dataset.lang === state.lang;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  }

  if (persist) saveLanguage();
  render();
}

function exampleText(example) {
  if (!example) return "";
  return state.lang === "id" ? example.label_id || example.label || "" : example.label || "";
}

function exampleDescription(example) {
  if (!example) return "";
  return state.lang === "id"
    ? example.description_id || example.description || ""
    : example.description || "";
}

function itemName(item) {
  const example = state.examples.find((entry) => entry.key === item.example);
  if (example) return exampleText(example);
  const label = String(item.label || "").trim();
  if (label && !GENERIC_LABELS.has(label.toLowerCase())) return label;
  return t("customModel");
}

function itemKind(item) {
  return item.example ? t("exampleKind") : t("customKind");
}

function itemModelKey(item) {
  return item.modelKey || item.id;
}

function unitLabel(unit) {
  const key = String(unit || "m").toLowerCase();
  const labels = { m: "m³", cm: "cm³", mm: "mm³", um: "µm³", in: "in³", ft: "ft³" };
  return labels[key] || `${key}³`;
}

function volumeText(item) {
  return `${decimalFormat.format(Number(item.volume) || 0)} ${unitLabel(item.unit)}`;
}

function formatDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return dateFormat.format(date);
}

function partCount(item) {
  return Number(item.parts) || normalizeParts(item).length;
}

function normalizeParts(item) {
  const list = item.partList;
  if (Array.isArray(list)) return list;
  if (list && typeof list === "object") {
    return Object.entries(list).map(([name, part]) => ({
      name,
      ...(part && typeof part === "object" ? part : {}),
    }));
  }
  return [];
}

function showStatus(message, { retry = false } = {}) {
  els.galleryStatusText.textContent = message;
  els.galleryRetry.hidden = !retry;
  els.galleryStatus.hidden = !message;
}

function showToast(message, type = "ok", duration = 2800) {
  clearTimeout(toastTimer);
  els.toast.textContent = message;
  els.toast.className = type === "ok" ? "toast" : `toast ${type}`;
  els.toast.hidden = false;
  toastTimer = setTimeout(() => {
    els.toast.hidden = true;
  }, duration);
}

function filteredItems() {
  const query = state.query.trim().toLowerCase();
  return state.items.filter((item) => {
    if (state.filter === "example" && !item.example) return false;
    if (state.filter === "custom" && item.example) return false;
    if (state.filter === "favorites" && !isFavorite(item)) return false;
    if (!query) return true;
    const haystack = [
      itemName(item),
      item.label,
      item.example,
      item.view,
      ...normalizeParts(item).map((part) => part.name),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(query);
  });
}

function sortGroups(groups) {
  const time = (item) => {
    const value = Date.parse(item.updated || item.created || "");
    return Number.isNaN(value) ? 0 : value;
  };
  groups.sort((a, b) => {
    if (state.sort === "name") {
      return itemName(a.latest).localeCompare(itemName(b.latest), state.lang === "id" ? "id-ID" : "en-US", {
        sensitivity: "base",
      });
    }
    if (state.sort === "oldest") return time(a.latest) - time(b.latest);
    return time(b.latest) - time(a.latest);
  });
  return groups;
}

function buildGroups() {
  const items = filteredItems();
  const groups = [];
  if (state.versions) {
    for (const item of items) {
      groups.push({ key: item.id, items: [item], latest: item });
    }
    return sortGroups(groups);
  }

  const map = new Map();
  for (const item of items) {
    const key = itemModelKey(item);
    let group = map.get(key);
    if (!group) {
      group = { key, items: [], latest: item };
      map.set(key, group);
    }
    group.items.push(item);
    const current = Date.parse(group.latest.updated || "") || 0;
    const candidate = Date.parse(item.updated || "") || 0;
    if (candidate > current) group.latest = item;
  }
  for (const group of map.values()) {
    group.items.sort((a, b) => (Date.parse(b.updated || "") || 0) - (Date.parse(a.updated || "") || 0));
    groups.push(group);
  }
  return sortGroups(groups);
}

function makeStat(label, value, tone = "") {
  const stat = document.createElement("div");
  stat.className = `gallery-stat${tone ? ` ${tone}` : ""}`;
  const strong = document.createElement("b");
  strong.textContent = value;
  const caption = document.createElement("span");
  caption.textContent = label;
  stat.append(strong, caption);
  return stat;
}

function makeImage(item, className = "") {
  const image = document.createElement("img");
  image.className = className;
  image.src = item.png;
  image.alt = t("imageAlt", { name: itemName(item) });
  image.loading = "lazy";
  image.decoding = "async";
  return image;
}

function addImageFallback(image, container) {
  image.addEventListener(
    "error",
    () => {
      image.remove();
      if (container.querySelector(".gallery-image-fallback")) return;
      const fallback = document.createElement("span");
      fallback.className = "gallery-image-fallback";
      fallback.textContent = t("renderMissing");
      container.appendChild(fallback);
    },
    { once: true },
  );
}

function makeCard(group) {
  const item = group.latest;
  const name = itemName(item);
  const versionCount = group.items.length;

  const card = document.createElement("article");
  card.className = "gallery-card";

  const media = document.createElement("button");
  media.type = "button";
  media.className = "gallery-media";
  media.setAttribute("aria-label", `${t("openPreview")}: ${name}`);
  media.title = t("openPreview");
  const image = makeImage(item);
  addImageFallback(image, media);
  media.appendChild(image);
  media.addEventListener("click", () => openPreview(item));

  const info = document.createElement("div");
  info.className = "gallery-info";

  const titleRow = document.createElement("div");
  titleRow.className = "gallery-title-row";
  const title = document.createElement("h2");
  title.className = "gallery-title";
  title.textContent = name;
  titleRow.append(title);

  const date = document.createElement("time");
  date.className = "gallery-date";
  date.dateTime = item.updated;
  date.textContent = formatDate(item.updated);

  const meta = document.createElement("div");
  meta.className = "gallery-subrow";
  const kind = document.createElement("span");
  kind.className = `gallery-kind${item.example ? " example" : ""}`;
  kind.textContent = itemKind(item);
  meta.append(kind, date);
  if (versionCount > 1) {
    const versions = document.createElement("span");
    versions.className = "gallery-versions";
    versions.textContent = t(versionCount === 1 ? "versionsOne" : "versionsCount", { count: versionCount });
    meta.appendChild(versions);
  }

  const stats = document.createElement("div");
  stats.className = "gallery-stats";
  stats.append(
    makeStat(t("part"), numberFormat.format(partCount(item))),
    makeStat(t("faces"), numberFormat.format(Number(item.faces) || 0)),
    makeStat(t("volume"), volumeText(item)),
    makeStat(
      t("watertight"),
      item.watertight ? t("yes") : t("no"),
      item.watertight ? "good" : "bad",
    ),
  );

  const actions = document.createElement("div");
  actions.className = "gallery-actions";

  const open = document.createElement("button");
  open.type = "button";
  open.className = "gallery-open primary-btn";
  open.textContent = t("openInStudio");
  open.setAttribute("aria-label", `${t("openInStudio")}: ${name}`);
  open.addEventListener("click", () => openInStudio(item, open));

  const favorite = document.createElement("button");
  favorite.type = "button";
  favorite.className = "icon-btn favorite";
  favorite.dataset.favorite = itemModelKey(item);
  favorite.dataset.favoriteName = name;
  favorite.setAttribute("aria-pressed", String(isFavorite(item)));
  const favoriteLabel = t(isFavorite(item) ? "favoriteRemove" : "favoriteAdd");
  favorite.title = favoriteLabel;
  favorite.setAttribute("aria-label", `${favoriteLabel}: ${name}`);
  favorite.innerHTML = STAR_ICON;
  favorite.addEventListener("click", () => toggleFavorite(item));

  const download = document.createElement("a");
  download.className = "icon-btn";
  download.href = item.glb;
  download.setAttribute("download", `devill-${item.id}.glb`);
  download.title = t("downloadGlb");
  download.setAttribute("aria-label", `${t("downloadGlb")}: ${name}`);
  download.innerHTML =
    '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v7.2M5.2 7.2 8 10l2.8-2.8M3 11.5v1.2h10v-1.2" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "icon-btn danger";
  remove.title = t("delete");
  remove.setAttribute("aria-label", `${t("delete")}: ${name}`);
  remove.innerHTML =
    '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.5 8.5h6l.5-8.5M6.8 7v3.8M9.2 7v3.8" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  remove.addEventListener("click", () => askDelete(item));

  actions.append(open, favorite, download, remove);
  info.append(titleRow, meta, stats, actions);
  card.append(media, info);
  return card;
}

function makeSkeletonCard() {
  const card = document.createElement("article");
  card.className = "gallery-card gallery-skeleton";
  const media = document.createElement("div");
  media.className = "gallery-media";
  const info = document.createElement("div");
  info.className = "gallery-info";
  info.innerHTML =
    '<span class="skeleton-line title"></span><span class="skeleton-line short"></span><div class="skeleton-stats"><span class="skeleton-line"></span><span class="skeleton-line"></span><span class="skeleton-line"></span><span class="skeleton-line"></span></div><span class="skeleton-line text"></span>';
  card.append(media, info);
  return card;
}

function updateSummary() {
  const groups = state.groups;
  const visible = groups.length;
  const shown = Math.min(state.shown, visible);
  const total = filteredItems().length;
  const narrowing = Boolean(state.query.trim()) || state.filter !== "all";
  els.galleryCount.textContent = state.loading
    ? "…"
    : visible === 1
      ? t("galleryCountOne")
      : t("galleryCount", { count: numberFormat.format(visible) });
  if (!els.gallerySummary) return;
  if (state.loading) {
    els.gallerySummary.textContent = "";
    return;
  }
  if (shown < visible) {
    els.gallerySummary.textContent = t("showingCount", {
      shown: numberFormat.format(shown),
      total: numberFormat.format(visible),
    });
  } else if (visible === total) {
    els.gallerySummary.textContent = state.embedded
      ? `${numberFormat.format(visible)} ${t(visible === 1 ? "countOne" : "countMany")}`
      : "";
  } else if (!narrowing && !state.versions) {
    els.gallerySummary.textContent = t(visible === 1 ? "dedupedCountOne" : "dedupedCount", {
      models: numberFormat.format(visible),
      versions: numberFormat.format(total),
    });
  } else {
    els.gallerySummary.textContent = t("filteredCount", {
      shown: numberFormat.format(visible),
      total: numberFormat.format(total),
    });
  }
}

function updateMore(total) {
  if (!els.galleryMoreWrap) return;
  const shown = Math.min(state.shown, total);
  const more = !state.loading && !state.error && shown < total;
  els.galleryMoreWrap.hidden = !more;
  if (more) {
    els.galleryMoreInfo.textContent = t("showingCount", {
      shown: numberFormat.format(shown),
      total: numberFormat.format(total),
    });
  }
}

function render() {
  els.galleryGrid.innerHTML = "";
  const wasHidden = els.galleryGrid.hidden;
  if (state.loading) {
    showStatus("");
    els.galleryEmpty.hidden = true;
    els.galleryGrid.hidden = false;
    if (els.galleryMoreWrap) els.galleryMoreWrap.hidden = true;
    for (let index = 0; index < 8; index += 1) {
      els.galleryGrid.appendChild(makeSkeletonCard());
    }
    updateSummary();
    return;
  }

  if (state.error) {
    els.galleryGrid.hidden = true;
    els.galleryEmpty.hidden = true;
    if (els.galleryMoreWrap) els.galleryMoreWrap.hidden = true;
    els.galleryCount.textContent = "—";
    els.gallerySummary.textContent = "";
    showStatus(state.error, { retry: true });
    return;
  }

  state.groups = buildGroups();
  showStatus("");
  const allGroups = state.groups;
  const empty = allGroups.length === 0;
  const groups = allGroups.slice(0, Math.max(PAGE_SIZE, state.shown));
  const archiveEmpty = state.items.length === 0;

  updateMore(allGroups.length);
  els.galleryEmpty.hidden = !empty;
  els.galleryGrid.hidden = empty;
  if (empty) {
    state.emptyMode = archiveEmpty ? "archive" : "filtered";
    const noFavorites =
      !archiveEmpty && state.filter === "favorites" && !state.query.trim();
    const titleKey = archiveEmpty
      ? "galleryEmptyTitle"
      : noFavorites
        ? "noFavoritesTitle"
        : "noMatchesTitle";
    const hintKey = archiveEmpty
      ? "galleryEmptyHint"
      : noFavorites
        ? "noFavoritesHint"
        : "noMatchesHint";
    els.galleryEmptyTitle.textContent = t(titleKey);
    els.galleryEmptyHint.textContent = t(hintKey);
    els.galleryEmptyAction.textContent = t(archiveEmpty ? "openStudio" : "resetFilters");
  }
  updateSummary();

  if (!empty) {
    const fragment = document.createDocumentFragment();
    for (const group of groups) fragment.appendChild(makeCard(group));
    els.galleryGrid.appendChild(fragment);
  } else if (!wasHidden) {
    els.galleryGrid.hidden = true;
  }
}

function openPreview(item) {
  state.previewList = state.groups.map((group) => group.latest);
  let index = state.previewList.findIndex((entry) => entry.id === item.id);
  if (index === -1) index = state.previewList.findIndex((entry) => itemModelKey(entry) === itemModelKey(item));
  if (index === -1) {
    state.previewList = [item];
    index = 0;
  }
  state.previewIndex = index;
  renderPreview();
  if (!els.previewDialog.open) els.previewDialog.showModal();
}

function previewItem() {
  return state.previewList[state.previewIndex] || null;
}

function renderPreview() {
  const item = previewItem();
  if (!item) return;
  const name = itemName(item);

  els.previewTitle.textContent = name;
  els.previewImage.src = item.png;
  els.previewImage.alt = t("imageAlt", { name });
  els.previewCount.textContent = `${state.previewIndex + 1} / ${state.previewList.length}`;
  els.previewPrev.disabled = state.previewIndex <= 0;
  els.previewNext.disabled = state.previewIndex >= state.previewList.length - 1;

  const favorite = isFavorite(item);
  const favoriteLabel = t(favorite ? "favoriteRemove" : "favoriteAdd");
  els.previewFavorite.setAttribute("aria-pressed", String(favorite));
  els.previewFavorite.title = favoriteLabel;
  els.previewFavorite.setAttribute("aria-label", `${favoriteLabel}: ${name}`);

  els.previewFacts.innerHTML = "";
  const facts = [
    [t("type"), itemKind(item), ""],
    [t("part"), numberFormat.format(partCount(item)), ""],
    [t("faces"), numberFormat.format(Number(item.faces) || 0), ""],
    [t("vertices"), numberFormat.format(Number(item.verts) || 0), ""],
    [t("volume"), volumeText(item), ""],
    [t("watertight"), item.watertight ? t("yes") : t("no"), item.watertight ? "good" : "bad"],
  ];
  for (const [label, value, tone] of facts) {
    const fact = document.createElement("div");
    fact.className = `preview-fact${tone ? ` ${tone}` : ""}`;
    const caption = document.createElement("span");
    caption.textContent = label;
    const strong = document.createElement("b");
    strong.textContent = value;
    fact.append(caption, strong);
    els.previewFacts.appendChild(fact);
  }

  const parts = normalizeParts(item);
  els.previewParts.innerHTML = "";
  els.previewPartsWrap.hidden = parts.length === 0;
  for (const part of parts) {
    const row = document.createElement("div");
    row.className = "preview-part";
    const dot = document.createElement("span");
    dot.className = "part-dot";
    const partName = document.createElement("span");
    partName.className = "preview-part-name";
    partName.textContent = part.name || "part";
    const meta = document.createElement("span");
    meta.className = "preview-part-meta";
    meta.textContent = `${numberFormat.format(Number(part.faces) || 0)} ${t("face")} · ${decimalFormat.format(Number(part.volume) || 0)} ${unitLabel(item.unit)}`;
    row.append(dot, partName, meta);
    els.previewParts.appendChild(row);
  }

  setDownload(els.previewDownload, item.glb, `devill-${item.id}.glb`, "downloadGlb", name);
  setDownload(els.previewDownloadPng, item.png, `devill-${item.id}.png`, "downloadPng", name);
  setDownload(els.previewDownloadSource, item.forma, `devill-${item.id}.forma`, "downloadSource", name);

  const details = [
    `${t("saved")} ${formatDate(item.updated)}`,
    item.view ? `${t("view")} ${String(item.view).toUpperCase()}` : "",
    item.engine ? `Forma ${item.engine}` : "",
    item.id,
  ].filter(Boolean);
  els.previewMeta.textContent = details.join(" · ");
}

function setDownload(anchor, href, filename, labelKey, name) {
  if (!href) {
    anchor.hidden = true;
    anchor.removeAttribute("href");
    return;
  }
  anchor.hidden = false;
  anchor.href = href;
  anchor.setAttribute("download", filename);
  anchor.textContent = t(labelKey);
  anchor.title = `${t(labelKey)} — ${name}`;
  anchor.setAttribute("aria-label", `${t(labelKey)}: ${name}`);
}

function movePreview(delta) {
  const next = state.previewIndex + delta;
  if (next < 0 || next >= state.previewList.length) return;
  state.previewIndex = next;
  renderPreview();
}

function askDelete(item) {
  state.pendingDelete = item;
  const name = itemName(item);
  const siblings = state.items.filter((entry) => itemModelKey(entry) === itemModelKey(item)).length;
  const suffix = siblings > 1 ? ` ${t("versionsCount", { count: siblings })}.` : "";
  els.deleteText.textContent = `${t("confirmDelete", { name })}${suffix}`;
  if (!els.deleteDialog.open) els.deleteDialog.showModal();
}

async function deletePending() {
  const item = state.pendingDelete;
  state.pendingDelete = null;
  els.deleteDialog.close();
  if (!item) return;
  try {
    const response = await fetch(`/api/gallery/${encodeURIComponent(item.id)}`, {
      method: "DELETE",
      headers: { "x-forma-request": "1" },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || `HTTP ${response.status}`);
    state.items = state.items.filter((entry) => entry.id !== item.id);
    state.previewList = state.previewList.filter((entry) => entry.id !== item.id);
    if (els.previewDialog.open) {
      if (state.previewList.length === 0) {
        els.previewDialog.close();
      } else {
        state.previewIndex = Math.min(state.previewIndex, state.previewList.length - 1);
        renderPreview();
      }
    }
    render();
    showToast(t("deleted"));
  } catch (error) {
    showToast(t("deleteFailed", { error: error.message }), "error", 4600);
  }
}

function readStudio() {
  try {
    return {
      code: localStorage.getItem(STORAGE_CODE) || "",
      example: localStorage.getItem(STORAGE_EXAMPLE) || "",
    };
  } catch {
    return { code: "", example: "" };
  }
}

function writeStudioHandoff(item, code) {
  const current = readStudio();
  const replacing = Boolean(current.code.trim() && current.code.trim() !== code.trim());
  if (replacing) {
    try {
      localStorage.setItem(
        STORAGE_BACKUP,
        JSON.stringify({
          code: current.code,
          example: current.example,
          at: new Date().toISOString(),
        }),
      );
    } catch {
      // Continue without the backup; the confirmation already warned the user.
    }
  }
  try {
    localStorage.setItem(STORAGE_CODE, code);
    if (item.example) localStorage.setItem(STORAGE_EXAMPLE, item.example);
    else localStorage.removeItem(STORAGE_EXAMPLE);
    localStorage.setItem(STORAGE_LAST_GOOD, code);
    localStorage.setItem(
      STORAGE_HANDOFF,
      JSON.stringify({ name: itemName(item), backup: replacing, at: new Date().toISOString() }),
    );
  } catch {
    throw new Error("Local storage is unavailable.");
  }
}

async function fetchGallerySource(item) {
  const response = await fetch(`/api/gallery/${encodeURIComponent(item.id)}`, { cache: "no-store" });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.ok || typeof data.code !== "string") {
    throw new Error(data.error || `HTTP ${response.status}`);
  }
  return data.code;
}

async function validateSource(code) {
  const response = await fetch("/api/validate", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forma-request": "1" },
    body: JSON.stringify({ code }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.ok) {
    throw new Error(data.error || `HTTP ${response.status}`);
  }
}

async function openInStudio(item, trigger) {
  if (trigger) {
    trigger.disabled = true;
    trigger.dataset.label = trigger.textContent;
    trigger.textContent = t("saving");
  }
  try {
    const code = await fetchGallerySource(item);
    try {
      await validateSource(code);
    } catch (error) {
      throw new Error(t("validateFailed", { error: error.message }));
    }

    if (state.embedded && window.parent !== window) {
      window.parent.postMessage(
        {
          type: "devill-open-gallery-item",
          id: item.id,
          code,
          name: itemName(item),
          example: item.example || "",
        },
        window.location.origin,
      );
      if (els.previewDialog.open) els.previewDialog.close();
      return;
    }

    const current = readStudio();
    if (current.code.trim() && current.code.trim() !== code.trim()) {
      state.pendingOpen = { item, code };
      els.openText.textContent = t("openConfirmText", { name: itemName(item) });
      if (!els.openDialog.open) els.openDialog.showModal();
      return;
    }

    writeStudioHandoff(item, code);
    window.location.assign("/");
  } catch (error) {
    showToast(t("openFailed", { error: error.message }), "error", 5600);
  } finally {
    if (trigger) {
      trigger.disabled = false;
      trigger.textContent = trigger.dataset.label || t("openInStudio");
    }
  }
}

function resetFilters() {
  state.query = "";
  state.filter = "all";
  state.sort = "newest";
  state.versions = false;
  els.gallerySearch.value = "";
  els.gallerySort.value = "newest";
  els.galleryVersions.checked = false;
  for (const button of document.querySelectorAll(".gallery-filter")) {
    const active = button.dataset.filter === "all";
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  }
  render();
}

async function load() {
  state.loading = true;
  state.error = "";
  render();
  try {
    const [galleryResponse, examplesResponse] = await Promise.all([
      fetch("/api/gallery", { cache: "no-store" }),
      fetch("/examples.json", { cache: "no-cache" }).catch(() => null),
    ]);
    if (!galleryResponse.ok) throw new Error(`HTTP ${galleryResponse.status}`);
    const data = await galleryResponse.json();
    if (!data.ok) throw new Error(data.error || "Invalid response");
    state.items = Array.isArray(data.items) ? data.items : [];
    if (examplesResponse?.ok) {
      const examples = await examplesResponse.json().catch(() => []);
      state.examples = Array.isArray(examples) ? examples : [];
    }
    state.loading = false;
    render();
  } catch (error) {
    state.loading = false;
    state.error = t("loadFailed", { error: error.message });
    render();
    setTimeout(() => els.galleryRetry.focus(), 0);
  }
}

function bindEvents() {
  for (const button of langButtons) {
    button.addEventListener("click", () => {
      if (button.dataset.lang === state.lang) return;
      applyLanguage(button.dataset.lang, { persist: true });
    });
  }

  els.galleryMore.addEventListener("click", () => {
    state.shown += PAGE_SIZE;
    render();
  });

  els.gallerySearch.addEventListener("input", () => {
    state.query = els.gallerySearch.value;
    state.shown = PAGE_SIZE;
    render();
  });

  for (const button of document.querySelectorAll(".gallery-filter")) {
    button.addEventListener("click", () => {
      state.filter = button.dataset.filter || "all";
      state.shown = PAGE_SIZE;
      for (const other of document.querySelectorAll(".gallery-filter")) {
        const active = other === button;
        other.classList.toggle("active", active);
        other.setAttribute("aria-pressed", String(active));
      }
      render();
    });
  }

  els.galleryVersions.addEventListener("change", () => {
    state.versions = els.galleryVersions.checked;
    state.shown = PAGE_SIZE;
    render();
  });

  els.gallerySort.addEventListener("change", () => {
    state.sort = els.gallerySort.value;
    state.shown = PAGE_SIZE;
    render();
  });

  els.galleryRetry.addEventListener("click", () => load());

  els.galleryEmptyAction.addEventListener("click", () => {
    if (state.emptyMode === "filtered") {
      resetFilters();
      return;
    }
    window.location.assign("/");
  });

  els.previewClose.addEventListener("click", () => els.previewDialog.close());
  els.previewPrev.addEventListener("click", () => movePreview(-1));
  els.previewNext.addEventListener("click", () => movePreview(1));
  let swipeStart = null;
  els.previewImage.addEventListener("pointerdown", (event) => {
    swipeStart = { x: event.clientX, y: event.clientY };
  });
  els.previewImage.addEventListener("pointerup", (event) => {
    if (!swipeStart) return;
    const dx = event.clientX - swipeStart.x;
    const dy = event.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    movePreview(dx < 0 ? 1 : -1);
  });
  els.previewImage.addEventListener("pointercancel", () => {
    swipeStart = null;
  });
  els.previewOpen.addEventListener("click", () => {
    const item = previewItem();
    if (item) openInStudio(item, els.previewOpen);
  });
  els.previewFavorite.addEventListener("click", () => {
    const item = previewItem();
    if (item) toggleFavorite(item, { source: "preview" });
  });
  els.previewDelete.addEventListener("click", () => {
    const item = previewItem();
    if (item) askDelete(item);
  });
  els.previewImage.addEventListener("error", () => {
    els.previewImage.hidden = true;
  });
  els.previewImage.addEventListener("load", () => {
    els.previewImage.hidden = false;
  });
  els.previewDialog.addEventListener("click", (event) => {
    if (event.target === els.previewDialog) els.previewDialog.close();
  });
  els.previewDialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      movePreview(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      movePreview(1);
    }
  });

  els.deleteCancel.addEventListener("click", () => {
    state.pendingDelete = null;
    els.deleteDialog.close();
  });
  els.deleteConfirm.addEventListener("click", () => deletePending());
  els.deleteDialog.addEventListener("click", (event) => {
    if (event.target === els.deleteDialog) {
      state.pendingDelete = null;
      els.deleteDialog.close();
    }
  });

  els.openCancel.addEventListener("click", () => {
    state.pendingOpen = null;
    els.openDialog.close();
  });
  els.openDialog.addEventListener("click", (event) => {
    if (event.target === els.openDialog) {
      state.pendingOpen = null;
      els.openDialog.close();
    }
  });
  els.openConfirm.addEventListener("click", () => {
    const pending = state.pendingOpen;
    state.pendingOpen = null;
    els.openDialog.close();
    if (!pending) return;
    try {
      writeStudioHandoff(pending.item, pending.code);
      window.location.assign("/");
    } catch (error) {
      showToast(t("openFailed", { error: error.message }), "error", 5600);
    }
  });
}

loadPrefs();
loadFavorites();
applyLanguage(state.lang);
bindEvents();
load();
