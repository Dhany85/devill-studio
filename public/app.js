const $ = (id) => document.getElementById(id);

const els = {
  code: $("code"),
  lineNumbers: $("lineNumbers"),
  lineCount: $("lineCount"),
  charCount: $("charCount"),
  saveState: $("saveState"),
  exampleNote: $("exampleNote"),
  exampleGrid: $("exampleGrid"),
  exampleCount: $("exampleCount"),
  examplesBtn: $("examplesBtn"),
  examplesDialog: $("examplesDialog"),
  examplesClose: $("examplesClose"),
  replaceDialog: $("replaceDialog"),
  replaceText: $("replaceText"),
  replaceCancel: $("replaceCancel"),
  replaceAccept: $("replaceAccept"),
  galleryLink: $("galleryLink"),
  settingsLink: $("settingsLink"),
  galleryDialog: $("galleryDialog"),
  settingsDialog: $("settingsDialog"),
  galleryFrame: $("galleryFrame"),
  settingsFrame: $("settingsFrame"),
  assemblyBtn: $("assemblyBtn"),
  view: $("view"),
  size: $("size"),
  scene: $("scene"),
  run: $("run"),
  runLabel: $("runLabel"),
  error: $("error"),
  loader: $("loader"),
  empty: $("empty"),
  stage: $("stage"),
  stageTools: $("stageTools"),
  zoomTools: $("zoomTools"),
  zoomOut: $("zoomOut"),
  zoomReset: $("zoomReset"),
  zoomIn: $("zoomIn"),
  zoomLevel: $("zoomLevel"),
  viewer: $("viewer"),
  render: $("render"),
  blueprint: $("blueprint"),
  scopeLabel: $("scopeLabel"),
  exportBtn: $("exportBtn"),
  exportMenu: $("exportMenu"),
  statParts: $("statParts"),
  statFaces: $("statFaces"),
  statVerts: $("statVerts"),
  statVolume: $("statVolume"),
  statWatertight: $("statWatertight"),
  stageMeta: $("stageMeta"),
  stageEval: $("stageEval"),
  stageUnit: $("stageUnit"),
  stageAxis: $("stageAxis"),
  detailEdges: $("detailEdges"),
  detailTris: $("detailTris"),
  detailComponents: $("detailComponents"),
  detailGenus: $("detailGenus"),
  detailNonManifold: $("detailNonManifold"),
  detailBoundary: $("detailBoundary"),
  detailArea: $("detailArea"),
  detailBbox: $("detailBbox"),
  observation: $("observation"),
  statusDot: $("statusDot"),
  statusText: $("statusText"),
  engineVersionHead: $("engineVersionHead"),
  toast: $("toast"),
  openBtn: $("openBtn"),
  saveBtn: $("saveBtn"),
  copyBtn: $("copyBtn"),
  newBtn: $("newBtn"),
  wrapBtn: $("wrapBtn"),
  findBtn: $("findBtn"),
  findBar: $("findBar"),
  findInput: $("findInput"),
  findCount: $("findCount"),
  findPrev: $("findPrev"),
  findNext: $("findNext"),
  replaceInput: $("replaceInput"),
  replaceOne: $("replaceOne"),
  replaceAll: $("replaceAll"),
  findClose: $("findClose"),
  fileInput: $("fileInput"),
  dropZone: $("dropZone"),
  dropHint: $("dropHint"),
  editorPanel: document.querySelector(".editor-panel"),
  editorRef: $("editorRef"),
  resetView: $("resetView"),
  autoRotate: $("autoRotate"),
  fullscreen: $("fullscreen"),
  formaBtn: $("formaBtn"),
  formaDialog: $("formaDialog"),
  formaClose: $("formaClose"),
  formaUnit: $("formaUnit"),
  formaDialect: $("formaDialect"),
  formaStrict: $("formaStrict"),
  formaCheck: $("formaCheck"),
  formaRawBox: $("formaRawBox"),
  formaCheckStatus: $("formaCheckStatus"),
  formaDiagnose: $("formaDiagnose"),
  formaDiagnoseEmpty: $("formaDiagnoseEmpty"),
  formaPart: $("formaPart"),
  formaFeatures: $("formaFeatures"),
  formaFeatureStatus: $("formaFeatureStatus"),
  formaFeatureResult: $("formaFeatureResult"),
  formaFeatureEmpty: $("formaFeatureEmpty"),
  formaSpecDialect: $("formaSpecDialect"),
  formaSpecTopic: $("formaSpecTopic"),
  formaSpecGbnf: $("formaSpecGbnf"),
  formaSpecReload: $("formaSpecReload"),
  formaSpecCopy: $("formaSpecCopy"),
  formaSpecDownload: $("formaSpecDownload"),
  formaSpecStatus: $("formaSpecStatus"),
  formaSpecText: $("formaSpecText"),
  formaDrop: $("formaDrop"),
  formaFile: $("formaFile"),
  formaImportStatus: $("formaImportStatus"),
  formaImportResult: $("formaImportResult"),
  formaImportEmpty: $("formaImportEmpty"),
  formaAssets: $("formaAssets"),
  formaAssetsReload: $("formaAssetsReload"),
  formaAssetsStatus: $("formaAssetsStatus"),
  formaEngineVersion: $("formaEngineVersion"),
};

const tabs = Array.from(document.querySelectorAll(".tab"));
const langButtons = Array.from(document.querySelectorAll(".lang-btn"));
const formaTabs = Array.from(document.querySelectorAll("[data-forma-tab]"));
const STORAGE_CODE = "devill-studio-code-v1";
const STORAGE_EXAMPLE = "devill-studio-example-v1";
const STORAGE_LAST_GOOD = "devill-studio-last-good-v1";
const STORAGE_PREFS = "devill-studio-prefs-v1";
const STORAGE_FOCUS = "devill-studio-focus-part-v1";
const STORAGE_BACKUP = "devill-studio-backup-v1";
const STORAGE_HANDOFF = "devill-studio-gallery-open-v1";
const TEMPLATE = "part = box(2, 2, 0.4)\n  | cut(cyl(0.4, 1))\n";
const FALLBACK_EXAMPLE = {
  key: "flange",
  label: "Steel flange",
  label_id: "Flange baja",
  tag: "Plate · 1 part",
  tag_id: "Pelat · 1 part",
  code: "flange = box(4, 2, 0.4)\n  | cut(cyl(0.5, 1))\n  | cut(cyl(0.25, 1), at=[(-1.4,-0.5,0), (1.4,0.5,0)])",
};

const TRANSLATIONS = {
  en: {
    "document.title": "Devill Studio — Headless 3D Workbench",
    "document.description": "Local dashboard for Forma, the pure-Rust headless 3D modeling engine.",
    tagline: "Headless 3D workbench · local session",
    engineTitle: "Modeling engine",
    backendStatus: "Backend status",
    languageLabel: "Language",
    paneSwitchLabel: "Editor or chat",
    paneEditor: "Editor",
    paneChat: "Chat",
    fileActions: "File actions",
    projectSidebar: "Project sidebar",
    starterModels: "Starter models",
    models: "{count} models",
    examplesButton: "Examples",
    examplesOpen: "Open starter models",
    examplesEyebrow: "Gallery",
    examplesLead: "Start from a tested model. Every example uses Forma-Pipe and opens directly in the editor.",
    useExample: "Use model",
    exampleActive: "In use",
    exampleBadge: "Active",
    replaceEyebrow: "Replace model",
    replaceTitle: "Replace the model in the editor?",
    replaceText: "The editor contains other work. It will be backed up first, then replaced with “{name}”. You can undo right after.",
    replaceAction: "Replace model",
    cancel: "Cancel",
    galleryButton: "Gallery",
    galleryOpen: "Open saved 3D results",
    galleryEyebrow: "Archive",
    galleryTitle: "3D gallery",
    chatButton: "Chat",
    chatOpen: "Open AI chat",
    settingsOpen: "Open settings",
    settingsEyebrow: "Workspace",
    settingsTitle: "Settings",
    settingsTabsLabel: "Settings sections",
    settingsTabGeneral: "General",
    settingsTabChat: "Chat",
    settingsTabMcp: "MCP",
    settingsTabForma: "Forma",
    settingsTabData: "Data",
    close: "Close",
    scene: "Scene",
    assembly: "Assembly",
    runToInspect: "Run a model to inspect its parts.",
    engine: "Engine",
    engineCopy: "Pure-Rust kernel, zero-GPU renderer. Everything runs on this machine.",
    modelScript: "Model script",
    open: "Open",
    openTitle: "Open a .forma file",
    save: "Save",
    saveTitle: "Download this script (Ctrl+S)",
    copy: "Copy",
    copyTitle: "Copy script",
    new: "New",
    newTitle: "Start a new script",
    wrap: "Wrap",
    wrapTitle: "Soft-wrap long lines (line numbers hidden)",
    findOpen: "Find in script",
    findPlaceholder: "Find in script…",
    findLabel: "Find in script",
    findPrev: "Previous match",
    findNext: "Next match",
    findClose: "Close find",
    replacePlaceholder: "Replace with…",
    replaceLabel: "Replace with",
    replaceOne: "Replace",
    replaceAll: "Replace all",
    findNoResults: "No matches",
    findReplaced: "{count} replaced",
    quickRef: "Quick reference",
    quickRefHint: "Click to insert",
    dropHint: "Drop the .forma file to open it",
    editorAria: "Forma model script",
    lines: "lines",
    chars: "chars",
    customScript: "custom script",
    autosaved: "Autosaved locally",
    view: "View",
    viewIso: "Isometric",
    viewQuad: "Quad",
    viewFront: "Front",
    viewBack: "Back",
    viewRight: "Right",
    viewLeft: "Left",
    viewTop: "Top",
    render: "Render",
    renderTab: "Render",
    allParts: "All parts",
    scopeField: "Scope",
    runModel: "Run model",
    building: "Building…",
    cancelRun: "Cancel",
    strictChecks: "Strict manifold checks",
    wasmZeroGpu: "WASM engine · zero GPU",
    previewMode: "Preview mode",
    blueprint: "Blueprint",
    export: "Export",
    exportFormat: "Export format",
    meshCad: "Mesh & CAD",
    scene3d: "3D scene",
    printing: "3D printing",
    printColour: "Print + colour",
    plainMesh: "Plain mesh",
    drawings: "Drawings",
    studioRender: "Studio render",
    dimensionedBlueprint: "Dimensioned blueprint",
    noModel: "No model yet",
    emptyHint: "Pick a starter model or write a script, then press Run.",
    viewerAlt: "Forma 3D model preview",
    renderAlt: "Forma studio render",
    blueprintAlt: "Forma technical blueprint",
    resetCamera: "Reset camera",
    toggleAutoRotate: "Auto-rotate",
    stopAutoRotate: "Stop auto-rotate",
    fullscreen: "Fullscreen",
    exitFullscreen: "Exit fullscreen",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    zoomReset: "Reset zoom",
    statsAria: "Model statistics",
    statParts: "Parts",
    statFaces: "Faces",
    statVerts: "Vertices",
    statVolume: "Volume",
    statWatertight: "Watertight",
    watertightHint: "Watertight mesh check",
    stageMeta: "WASM · {ms} ms",
    topology: "Topology details",
    detailEdges: "Edges",
    detailTris: "Triangles",
    detailComponents: "Components",
    detailGenus: "Genus",
    detailNonManifold: "Non-manifold",
    detailBoundary: "Boundary edges",
    detailArea: "Surface area",
    detailBbox: "Bounding box",
    footerLead: "Devill Studio · local UI for",
    footerMeta: "runs on 127.0.0.1 · GPL-3.0",
    buildingGeometry: "Building geometry…",
    "status.connecting": "connecting",
    "status.building": "building",
    "status.ready": "ready",
    "status.error": "error",
    "status.offline": "offline",
    "status.isolating": "isolating",
    "status.exporting": "exporting",
    "status.unavailable": "unavailable",
    "save.saved": "saved",
    "save.savedNow": "saved just now",
    "toast.copied": "Copied to clipboard",
    "toast.copyFailed": "Could not copy",
    "toast.examplesFailed": "Could not load the example gallery: {error}",
    "toast.saved": "Saved {name}",
    "toast.scriptTooLarge": "Script is larger than 1 MB",
    "toast.opened": "Opened {name}",
    "toast.openFailed": "Could not open file: {error}",
    "toast.runFirst": "Run the model first.",
    "toast.isolated": "Isolated part: {part}",
    "toast.isolateMissing": "Part {part} is not in the current scene. Run the model first.",
    "toast.isolateFailed": "Could not isolate part: {error}",
    "toast.noFormat": "No {format} available for this model.",
    "toast.downloaded": "Downloaded {format}",
    "toast.generating": "Generating {format}…",
    "toast.exportFailed": "Export failed: {error}",
    "toast.fullscreenFailed": "Fullscreen unavailable: {error}",
    "toast.scriptCopied": "Script copied",
    "toast.viewerFailed": "The 3D viewer could not load this GLB.",
    "toast.chatApplied": "Chat script applied to the studio",
    "toast.chatApplyFailed": "Could not apply the chat script: {error}",
    "toast.chatApplyBusy": "The studio is still busy; the chat script was not applied yet.",
    "toast.chatInvalid": "The chat script is not valid Forma-Pipe: {error}",
    "toast.chatInvalidKept": "The chat script is not valid Forma-Pipe: {error}. The current model was kept.",
    "toast.validateFailed": "Could not validate the script: {error}",
    "toast.scriptRestored": "The saved script was invalid. Restored the last working model.",
    "toast.scriptReset": "The saved script was invalid. Loaded the example model instead.",
    "toast.exampleApplied": "Loaded “{name}”. The previous script was backed up.",
    "toast.galleryOpened": "Opened “{name}” from the gallery.",
    "toast.backupRestored": "Previous script restored.",
    "toast.backupMissing": "There is no previous script to restore.",
    "toast.undo": "Undo",
    "toast.backupFailed": "Could not back up the current script.",
    "toast.handoffFailed": "Could not open the gallery model: {error}",
    "error.emptyScript": "Model script is empty.",
    "error.invalidResponse": "Invalid server response.",
    "error.requestFailed": "Request failed with HTTP {status}.",
    "error.noParts": "This script did not produce any parts.",
    "error.renderTimeout": "The render took too long and was cancelled.",
    "toast.runCancelled": "Render cancelled.",
    "confirm.newScript": "Start a new script? The current autosaved script will be replaced.",
    "scope.assembly": "Assembly",
    "scope.part": "Part · {name}",
    "scope.assemblyOne": "Assembly · 1 part",
    "scope.assemblyCount": "Assembly · {count} parts",
    "scene.onePart": "1 part · {faces} faces",
    "scene.manyParts": "{count} parts · click a part to isolate it",
    "part.title": "{name} — {faces} faces, {verts} vertices, volume {volume}",
    "stats.watertightYes": "Yes",
    "stats.watertightNo": "No",
    "stats.evalTitle": "WASM eval {engine} ms · server total {total} ms",
    "observation.warning": "warning: {message}",
    "observation.partAdded": "Part added: {name} · volume {volume}",
    "observation.partRemoved": "Part removed: {name}",
    "observation.changed": "Model updated: {diff}",
    "example.defaultTag": "model",
    formaButton: "Forma",
    formaOpen: "Open Forma tools",
    formaEyebrow: "Engine",
    formaTitle: "Forma tools",
    formaLead: "Lint diagnostics, mesh features, asset import, and the official Forma language reference.",
    formaTabsLabel: "Forma tools",
    formaTabDiagnose: "Diagnose",
    formaTabFeatures: "Mesh features",
    formaTabSpec: "Specification",
    formaTabImport: "Import",
    formaUnit: "Unit",
    formaUnitAuto: "Follow script",
    formaDialect: "Dialect",
    formaStrict: "Strict manifold checks",
    formaOptionsHint: "Applies to Run, diagnostics, features, and export.",
    formaCheck: "Check model",
    formaWorking: "Working…",
    formaRawBox: "Include raw box",
    formaDiagnoseEmpty: "Run the model or click Check model to see lint findings and part contacts.",
    formaDiagnoseClean: "Clean build · no lint findings.",
    formaDiagnoseFindings: "{count} finding(s)",
    formaDiagnoseContacts: "Part contacts",
    formaNoContacts: "No part contacts reported.",
    formaContact: "{a} ↔ {b}",
    formaMinDistance: "min distance {distance}",
    formaInvalid: "Forma could not evaluate the current script.",
    formaAnalyzeFailed: "Diagnostics failed: {error}",
    formaEngineOutput: "Engine output",
    formaPart: "Part",
    formaCompute: "Compute features",
    formaFeatureEmpty: "Pick a part, then compute planes, bores/bosses, symmetry, and wall thickness.",
    formaFeaturesFailed: "Could not compute features: {error}",
    formaNoPart: "This model has no parts to inspect.",
    formaSize: "Size",
    formaBounds: "Bounding box",
    formaCenter: "Center",
    formaSurfaceArea: "Surface area",
    formaVolume: "Volume",
    formaSymmetry: "Symmetry",
    formaSymmetryAxis: "Symmetry {axis}",
    formaWall: "Wall thickness",
    formaWallSummary: "min {min} · p01 {p01} · median {median}",
    formaSamples: "{count} samples",
    formaCylinders: "Cylinders ({count})",
    formaPlanes: "Planes ({count})",
    formaBore: "bore",
    formaBoss: "boss",
    formaAxis: "axis {axis}",
    formaDiameter: "Ø {value}",
    formaHeight: "h {value}",
    formaOrientation: "orientation {value}",
    formaArea: "area {value}",
    formaOffset: "offset {value}",
    formaFacesCount: "{count} faces",
    formaMore: "+{count} more",
    formaYes: "Yes",
    formaNo: "No",
    formaSpecDialect: "Dialect",
    formaSpecTopic: "Topic",
    formaSpecOverview: "Overview",
    formaSpecGbnf: "GBNF",
    formaSpecGbnfHint: "GBNF only applies to the overview.",
    formaSpecLoading: "Loading specification…",
    formaSpecFailed: "Could not load the specification: {error}",
    formaReload: "Load",
    formaDownload: "Download",
    formaImportTitle: "Import mesh",
    formaImportHint: "GLB, OBJ, or STL · up to 16 MB",
    formaImporting: "Importing {name}…",
    formaImportFailed: "Import failed: {error}",
    formaImportTooLarge: "This mesh is larger than 16 MB.",
    formaImportType: "Use a .glb, .obj, or .stl file.",
    formaImported: "Imported {name}",
    formaInsert: "Insert into editor",
    formaCopyScript: "Copy script",
    formaAssetInsert: "Insert",
    formaAssetDelete: "Delete",
    formaAssetEmpty: "No saved assets yet.",
    formaAssetDeleteConfirm: "Delete asset “{name}”? Models that load it will stop working.",
    formaAssetDeleteFailed: "Could not delete the asset: {error}",
    formaAssets: "Saved assets",
    formaImportEmpty: "Import a mesh, then insert part = load(\"name.glb\") into the editor. Assets stay local and are used by Forma.",
    formaAssetStored: "{size} · {date}",
    formaPreview: "Preview",
    formaFoot: "Forma headless GPL-3.0 · all processing is local",
    formaStatsSummary: "{faces} faces · {verts} vertices · volume {volume}",
    formaFeaturesSummary: "Size {size} · {cylinders} cylinder(s) · {planes} plane(s)",
    "toast.formaImported": "Inserted “{name}” into the editor.",
    "toast.formaSpecCopied": "Specification copied",
    "toast.formaAssetDeleted": "Deleted asset {name}",
    "toast.formaAssetsFailed": "Could not load assets: {error}",
    formaSummaryParts: "{count} parts",
    formaStrictOn: "Strict",
    formaStrictOff: "Relaxed",
    "contact.Intersecting": "Intersecting",
    "contact.FlushContact": "Flush contact",
    "contact.Contact": "Contact",
    "contact.NearGap": "Near gap",
    "contact.Disjoint": "Disjoint",
  },
  id: {
    "document.title": "Devill Studio — Ruang Kerja 3D Headless",
    "document.description": "Dasbor lokal untuk Forma, engine pemodelan 3D headless berbasis Rust.",
    tagline: "Ruang kerja 3D headless · sesi lokal",
    engineTitle: "Engine pemodelan",
    backendStatus: "Status backend",
    languageLabel: "Bahasa",
    paneSwitchLabel: "Editor atau chat",
    paneEditor: "Editor",
    paneChat: "Chat",
    fileActions: "Aksi file",
    projectSidebar: "Sidebar proyek",
    starterModels: "Model contoh",
    models: "{count} model",
    examplesButton: "Contoh",
    examplesOpen: "Buka model contoh",
    examplesEyebrow: "Galeri",
    examplesLead: "Mulai dari model yang sudah teruji. Setiap contoh memakai Forma-Pipe dan bisa langsung dibuka di editor.",
    useExample: "Gunakan model",
    exampleActive: "Sedang digunakan",
    exampleBadge: "Aktif",
    replaceEyebrow: "Ganti model",
    replaceTitle: "Ganti model di editor?",
    replaceText: "Editor berisi pekerjaan lain. Pekerjaan itu akan dicadangkan dulu, lalu diganti dengan “{name}”. Kamu bisa membatalkannya sesudahnya.",
    replaceAction: "Ganti model",
    cancel: "Batal",
    galleryButton: "Galeri",
    galleryOpen: "Buka hasil 3D tersimpan",
    galleryEyebrow: "Arsip",
    galleryTitle: "Galeri 3D",
    chatButton: "Chat",
    chatOpen: "Buka chat AI",
    settingsOpen: "Buka pengaturan",
    settingsEyebrow: "Ruang kerja",
    settingsTitle: "Pengaturan",
    settingsTabsLabel: "Bagian pengaturan",
    settingsTabGeneral: "Umum",
    settingsTabChat: "Chat",
    settingsTabMcp: "MCP",
    settingsTabForma: "Forma",
    settingsTabData: "Data",
    close: "Tutup",
    scene: "Scene",
    assembly: "Rakitan",
    runToInspect: "Jalankan model untuk memeriksa part-nya.",
    engine: "Engine",
    engineCopy: "Kernel pure-Rust, renderer tanpa GPU. Semua berjalan di mesin ini.",
    modelScript: "Script model",
    open: "Buka",
    openTitle: "Buka file .forma",
    save: "Simpan",
    saveTitle: "Unduh script ini (Ctrl+S)",
    copy: "Salin",
    copyTitle: "Salin script",
    new: "Baru",
    newTitle: "Mulai script baru",
    wrap: "Lipat",
    wrapTitle: "Lipat baris panjang (nomor baris disembunyikan)",
    findOpen: "Cari di script",
    findPlaceholder: "Cari di script…",
    findLabel: "Cari di script",
    findPrev: "Kecocokan sebelumnya",
    findNext: "Kecocokan berikutnya",
    findClose: "Tutup pencarian",
    replacePlaceholder: "Ganti dengan…",
    replaceLabel: "Ganti dengan",
    replaceOne: "Ganti",
    replaceAll: "Ganti semua",
    findNoResults: "Tidak ada kecocokan",
    findReplaced: "{count} diganti",
    quickRef: "Referensi cepat",
    quickRefHint: "Klik untuk menyisipkan",
    dropHint: "Lepaskan file .forma untuk membukanya",
    editorAria: "Script model Forma",
    lines: "baris",
    chars: "karakter",
    customScript: "script kustom",
    autosaved: "Tersimpan otomatis secara lokal",
    view: "Tampilan",
    viewIso: "Isometrik",
    viewQuad: "Quad",
    viewFront: "Depan",
    viewBack: "Belakang",
    viewRight: "Kanan",
    viewLeft: "Kiri",
    viewTop: "Atas",
    render: "Render",
    renderTab: "Render",
    allParts: "Semua part",
    scopeField: "Cakupan",
    runModel: "Jalankan model",
    building: "Membangun…",
    cancelRun: "Batalkan",
    strictChecks: "Pemeriksaan manifold ketat",
    wasmZeroGpu: "Engine WASM · tanpa GPU",
    previewMode: "Mode pratinjau",
    blueprint: "Cetak biru",
    export: "Ekspor",
    exportFormat: "Format ekspor",
    meshCad: "Mesh & CAD",
    scene3d: "Scene 3D",
    printing: "Cetak 3D",
    printColour: "Cetak + warna",
    plainMesh: "Mesh polos",
    drawings: "Gambar teknik",
    studioRender: "Render studio",
    dimensionedBlueprint: "Cetak biru berdimensi",
    noModel: "Belum ada model",
    emptyHint: "Pilih model contoh atau tulis script, lalu klik Jalankan.",
    viewerAlt: "Pratinjau model 3D Forma",
    renderAlt: "Render studio Forma",
    blueprintAlt: "Blueprint teknis Forma",
    resetCamera: "Atur ulang kamera",
    toggleAutoRotate: "Putar otomatis",
    stopAutoRotate: "Hentikan putar otomatis",
    fullscreen: "Layar penuh",
    exitFullscreen: "Keluar layar penuh",
    zoomIn: "Perbesar",
    zoomOut: "Perkecil",
    zoomReset: "Atur ulang zoom",
    statsAria: "Statistik model",
    statParts: "Part",
    statFaces: "Sisi",
    statVerts: "Titik",
    statVolume: "Volume",
    statWatertight: "Kedap air",
    watertightHint: "Pemeriksaan mesh kedap air",
    stageMeta: "WASM · {ms} ms",
    topology: "Detail topologi",
    detailEdges: "Rusuk",
    detailTris: "Segitiga",
    detailComponents: "Komponen",
    detailGenus: "Genus",
    detailNonManifold: "Non-manifold",
    detailBoundary: "Rusuk batas",
    detailArea: "Luas permukaan",
    detailBbox: "Kotak batas",
    footerLead: "Devill Studio · UI lokal untuk",
    footerMeta: "berjalan di 127.0.0.1 · GPL-3.0",
    buildingGeometry: "Membangun geometri…",
    "status.connecting": "menghubungkan",
    "status.building": "membangun",
    "status.ready": "siap",
    "status.error": "error",
    "status.offline": "offline",
    "status.isolating": "mengisolasi",
    "status.exporting": "mengekspor",
    "status.unavailable": "tidak tersedia",
    "save.saved": "tersimpan",
    "save.savedNow": "baru saja tersimpan",
    "toast.copied": "Disalin ke clipboard",
    "toast.copyFailed": "Gagal menyalin",
    "toast.examplesFailed": "Gagal memuat galeri contoh: {error}",
    "toast.saved": "{name} tersimpan",
    "toast.scriptTooLarge": "Script lebih besar dari 1 MB",
    "toast.opened": "{name} dibuka",
    "toast.openFailed": "Gagal membuka file: {error}",
    "toast.runFirst": "Jalankan model terlebih dahulu.",
    "toast.isolated": "Part diisolasi: {part}",
    "toast.isolateMissing": "Part {part} tidak ada di scene saat ini. Jalankan model terlebih dahulu.",
    "toast.isolateFailed": "Gagal mengisolasi part: {error}",
    "toast.noFormat": "{format} tidak tersedia untuk model ini.",
    "toast.downloaded": "{format} diunduh",
    "toast.generating": "Membuat {format}…",
    "toast.exportFailed": "Ekspor gagal: {error}",
    "toast.fullscreenFailed": "Layar penuh tidak tersedia: {error}",
    "toast.scriptCopied": "Script disalin",
    "toast.viewerFailed": "Penampil 3D gagal memuat GLB ini.",
    "toast.chatApplied": "Script dari chat diterapkan ke studio",
    "toast.chatApplyFailed": "Gagal menerapkan script chat: {error}",
    "toast.chatApplyBusy": "Studio masih sibuk; script chat belum diterapkan.",
    "toast.chatInvalid": "Script dari chat bukan Forma-Pipe yang valid: {error}",
    "toast.chatInvalidKept": "Script dari chat bukan Forma-Pipe yang valid: {error}. Model saat ini tetap dipakai.",
    "toast.validateFailed": "Gagal memeriksa script: {error}",
    "toast.scriptRestored": "Script tersimpan tidak valid. Model terakhir yang berhasil dipulihkan.",
    "toast.scriptReset": "Script tersimpan tidak valid. Model contoh dimuat sebagai gantinya.",
    "toast.exampleApplied": "“{name}” dimuat. Script sebelumnya dicadangkan.",
    "toast.galleryOpened": "“{name}” dibuka dari galeri.",
    "toast.backupRestored": "Script sebelumnya dipulihkan.",
    "toast.backupMissing": "Tidak ada script sebelumnya untuk dipulihkan.",
    "toast.undo": "Urungkan",
    "toast.backupFailed": "Gagal mencadangkan script saat ini.",
    "toast.handoffFailed": "Gagal membuka model galeri: {error}",
    "error.emptyScript": "Script model kosong.",
    "error.invalidResponse": "Respons server tidak valid.",
    "error.requestFailed": "Permintaan gagal dengan HTTP {status}.",
    "error.noParts": "Script ini tidak menghasilkan part.",
    "error.renderTimeout": "Render terlalu lama dan dibatalkan.",
    "toast.runCancelled": "Render dibatalkan.",
    "confirm.newScript": "Mulai script baru? Script yang tersimpan otomatis akan diganti.",
    "scope.assembly": "Rakitan",
    "scope.part": "Part · {name}",
    "scope.assemblyOne": "Rakitan · 1 part",
    "scope.assemblyCount": "Rakitan · {count} part",
    "scene.onePart": "1 part · {faces} sisi",
    "scene.manyParts": "{count} part · klik part untuk mengisolasi",
    "part.title": "{name} — {faces} sisi, {verts} titik, volume {volume}",
    "stats.watertightYes": "Ya",
    "stats.watertightNo": "Tidak",
    "stats.evalTitle": "eval WASM {engine} ms · total server {total} ms",
    "observation.warning": "peringatan: {message}",
    "observation.partAdded": "Part ditambahkan: {name} · volume {volume}",
    "observation.partRemoved": "Part dihapus: {name}",
    "observation.changed": "Model diperbarui: {diff}",
    "example.defaultTag": "model",
    formaButton: "Forma",
    formaOpen: "Buka alat Forma",
    formaEyebrow: "Engine",
    formaTitle: "Alat Forma",
    formaLead: "Diagnosa lint, fitur mesh, impor aset, dan referensi bahasa resmi Forma.",
    formaTabsLabel: "Alat Forma",
    formaTabDiagnose: "Diagnosa",
    formaTabFeatures: "Fitur mesh",
    formaTabSpec: "Spesifikasi",
    formaTabImport: "Impor",
    formaUnit: "Satuan",
    formaUnitAuto: "Ikuti script",
    formaDialect: "Dialek",
    formaStrict: "Pemeriksaan manifold ketat",
    formaOptionsHint: "Berlaku untuk Jalankan, diagnosa, fitur, dan ekspor.",
    formaCheck: "Periksa model",
    formaWorking: "Bekerja…",
    formaRawBox: "Sertakan kotak mentah",
    formaDiagnoseEmpty: "Jalankan model atau klik Periksa model untuk melihat temuan lint dan kontak antar-part.",
    formaDiagnoseClean: "Build bersih · tidak ada temuan lint.",
    formaDiagnoseFindings: "{count} temuan",
    formaDiagnoseContacts: "Kontak antar-part",
    formaNoContacts: "Tidak ada kontak antar-part.",
    formaContact: "{a} ↔ {b}",
    formaMinDistance: "jarak min {distance}",
    formaInvalid: "Forma tidak dapat mengevaluasi script saat ini.",
    formaAnalyzeFailed: "Diagnosa gagal: {error}",
    formaEngineOutput: "Keluaran engine",
    formaPart: "Part",
    formaCompute: "Hitung fitur",
    formaFeatureEmpty: "Pilih part lalu hitung bidang, bore/boss, simetri, dan ketebalan dinding.",
    formaFeaturesFailed: "Gagal menghitung fitur: {error}",
    formaNoPart: "Model ini tidak punya part untuk diperiksa.",
    formaSize: "Ukuran",
    formaBounds: "Kotak batas",
    formaCenter: "Pusat",
    formaSurfaceArea: "Luas permukaan",
    formaVolume: "Volume",
    formaSymmetry: "Simetri",
    formaSymmetryAxis: "Simetri {axis}",
    formaWall: "Ketebalan dinding",
    formaWallSummary: "min {min} · p01 {p01} · median {median}",
    formaSamples: "{count} sampel",
    formaCylinders: "Silinder ({count})",
    formaPlanes: "Bidang ({count})",
    formaBore: "bore",
    formaBoss: "boss",
    formaAxis: "sumbu {axis}",
    formaDiameter: "Ø {value}",
    formaHeight: "t {value}",
    formaOrientation: "orientasi {value}",
    formaArea: "luas {value}",
    formaOffset: "offset {value}",
    formaFacesCount: "{count} sisi",
    formaMore: "+{count} lainnya",
    formaYes: "Ya",
    formaNo: "Tidak",
    formaSpecDialect: "Dialek",
    formaSpecTopic: "Topik",
    formaSpecOverview: "Ringkas",
    formaSpecGbnf: "GBNF",
    formaSpecGbnfHint: "GBNF hanya berlaku untuk ringkasan.",
    formaSpecLoading: "Memuat spesifikasi…",
    formaSpecFailed: "Gagal memuat spesifikasi: {error}",
    formaReload: "Muat",
    formaDownload: "Unduh",
    formaImportTitle: "Impor mesh",
    formaImportHint: "GLB, OBJ, atau STL · maksimal 16 MB",
    formaImporting: "Mengimpor {name}…",
    formaImportFailed: "Impor gagal: {error}",
    formaImportTooLarge: "Mesh ini lebih besar dari 16 MB.",
    formaImportType: "Gunakan file .glb, .obj, atau .stl.",
    formaImported: "{name} diimpor",
    formaInsert: "Sisipkan ke editor",
    formaCopyScript: "Salin script",
    formaAssetInsert: "Sisipkan",
    formaAssetDelete: "Hapus",
    formaAssetEmpty: "Belum ada aset tersimpan.",
    formaAssetDeleteConfirm: "Hapus aset “{name}”? Model yang memuatnya tidak akan berjalan.",
    formaAssetDeleteFailed: "Gagal menghapus aset: {error}",
    formaAssets: "Aset tersimpan",
    formaImportEmpty: "Impor mesh lalu sisipkan part = load(\"nama.glb\") ke editor. Aset disimpan lokal dan dipakai oleh Forma.",
    formaAssetStored: "{size} · {date}",
    formaPreview: "Pratinjau",
    formaFoot: "Forma headless GPL-3.0 · semua proses lokal",
    formaStatsSummary: "{faces} sisi · {verts} titik · volume {volume}",
    formaFeaturesSummary: "Ukuran {size} · {cylinders} silinder · {planes} bidang",
    "toast.formaImported": "“{name}” disisipkan ke editor.",
    "toast.formaSpecCopied": "Spesifikasi disalin",
    "toast.formaAssetDeleted": "Aset {name} dihapus",
    "toast.formaAssetsFailed": "Gagal memuat aset: {error}",
    formaSummaryParts: "{count} part",
    formaStrictOn: "Ketat",
    formaStrictOff: "Longgar",
    "contact.Intersecting": "Berpotongan",
    "contact.FlushContact": "Kontak rapat",
    "contact.Contact": "Kontak",
    "contact.NearGap": "Celah dekat",
    "contact.Disjoint": "Terpisah",
  },
};

const state = {
  examples: [],
  observation: null,
  meta: null,
  files: null,
  lastRunCode: "",
  selectedPart: null,
  activeTab: "3d",
  busy: false,
  runController: null,
  runTimedOut: false,
  isolating: false,
  exporting: false,
  activeExample: null,
  exampleButtons: new Map(),
  pendingPart: null,
  lineCount: 1,
  wrap: false,
  findMatches: [],
  findIndex: 0,
  lang: "id",
  status: { kind: "pending", key: "connecting" },
  saveKey: "saved",
  settingsEmbedHeight: 0,
  settingsTab: "general",
  unit: "m",
  replaceResolve: null,
  pendingReplace: null,
  formaTab: "diagnose",
  formaBusy: false,
  formaSpecKey: "",
  formaDiagnoseData: null,
  formaFeatureData: null,
  formaImportData: null,
  formaAssets: [],
  formaLoadingAssets: false,
  formaAssetsLoaded: false,
};

let numberFormat = new Intl.NumberFormat("en-US");
let decimalFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 3 });
let coordFormat = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

let toastTimer = null;
const toastQueue = [];
let persistTimer = null;

/* ---------- i18n ---------- */

function t(key, vars) {
  const dict = TRANSLATIONS[state.lang] || TRANSLATIONS.en;
  let value = dict[key] ?? TRANSLATIONS.en[key] ?? key;
  if (vars) {
    value = value.replace(/\{(\w+)\}/g, (match, name) => (vars[name] ?? match));
  }
  return value;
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
  for (const node of document.querySelectorAll("[data-i18n-alt]")) {
    node.alt = t(node.dataset.i18nAlt);
  }

  numberFormat = new Intl.NumberFormat(locale);
  decimalFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 });
  coordFormat = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  for (const button of langButtons) {
    const active = button.dataset.lang === state.lang;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  }

  renderStatus();
  setBusy(state.busy);
  setSaveState(state.saveKey || "saved");
  syncAutoRotateButton();
  syncFullscreenButton();
  updateZoomUi();

  if (state.examples.length) renderExamples();
  highlightExample();
  updateScope();
  updateStats();
  updateDetails();
  updateObservation();
  if (state.formaDiagnoseData) renderDiagnose(state.formaDiagnoseData);
  if (state.formaFeatureData) renderFeatures(state.formaFeatureData);
  if (state.formaImportData) renderImportResult(state.formaImportData);
  if (state.formaAssetsLoaded) renderAssets();
  syncSpecControls();

  if (persist) savePrefs();
}

/* ---------- Helpers ---------- */

function renderStatus() {
  const { kind, key } = state.status;
  els.statusDot.className = `dot ${kind}`;
  els.statusText.textContent = t(`status.${key}`);
}

function setStatus(kind, key) {
  state.status = { kind, key };
  renderStatus();
}

function setEngine(version) {
  if (!version || version === "unknown") return;
  els.engineVersionHead.textContent = version;
  if (els.formaEngineVersion) els.formaEngineVersion.textContent = version;
}

function showToast(message, type = "ok", duration = 2800, action = null) {
  const last = toastQueue[toastQueue.length - 1];
  if (last && last.message === message && last.type === type) return;
  toastQueue.push({ message, type, duration, action });
  if (!toastTimer) drainToastQueue();
}

function drainToastQueue() {
  const next = toastQueue.shift();
  if (!next) {
    toastTimer = null;
    els.toast.hidden = true;
    return;
  }
  const { message, type, duration, action } = next;
  els.toast.className = type === "ok" ? "toast" : `toast ${type}`;
  const text = document.createElement("span");
  text.textContent = message;
  els.toast.replaceChildren(text);
  if (action?.label && typeof action.onClick === "function") {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "toast-action";
    button.textContent = action.label;
    button.addEventListener(
      "click",
      () => {
        clearTimeout(toastTimer);
        toastTimer = null;
        els.toast.hidden = true;
        action.onClick();
        drainToastQueue();
      },
      { once: true },
    );
    els.toast.appendChild(button);
  }
  els.toast.hidden = false;
  toastTimer = setTimeout(() => {
    toastTimer = null;
    drainToastQueue();
  }, duration);
}

function showError(message) {
  els.error.textContent = message;
  els.error.hidden = false;
}

function clearError() {
  els.error.textContent = "";
  els.error.hidden = true;
}

function setBusy(value) {
  state.busy = value;
  els.run.classList.toggle("cancelling", value);
  els.run.setAttribute("aria-busy", value ? "true" : "false");
  els.runLabel.textContent = value ? t("cancelRun") : t("runModel");
}

function setExportBusy(value) {
  state.exporting = value;
  els.exportBtn.disabled = value || !state.files;
  els.exportMenu.querySelectorAll("button").forEach((button) => {
    button.classList.toggle("exporting", value);
  });
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function slug(value) {
  return (
    String(value)
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "part"
  );
}

function formatBbox(bbox, unit = state.unit) {
  if (!bbox || !bbox[0] || !bbox[1]) return "—";
  const point = (p) => `[${p.map((value) => coordFormat.format(Number(value) || 0)).join(", ")}]`;
  return `${point(bbox[0])} → ${point(bbox[1])} ${unitLabel(unit)}`;
}

const UNIT_LABELS = { m: "m", cm: "cm", mm: "mm", um: "µm", in: "in", ft: "ft" };

function normalizeUnit(value) {
  const key = String(value || "").toLowerCase();
  return Object.hasOwn(UNIT_LABELS, key) ? key : "m";
}

function detectModelUnit(code = els.code.value) {
  const match = String(code || "").match(/\bunits\s*\(\s*["']([a-zA-Zµ]+)["']\s*\)/);
  return normalizeUnit(match?.[1]);
}

function formaOptions() {
  return {
    unit: els.formaUnit.value || undefined,
    strict: els.formaStrict.checked,
    dialect: els.formaDialect.value === "compact" ? "compact" : "pipe",
  };
}

function unitLabel(unit, power = 1) {
  const base = UNIT_LABELS[normalizeUnit(unit)];
  if (power === 2) return `${base}²`;
  if (power === 3) return `${base}³`;
  return base;
}

function decimalSeparator() {
  const locale = state.lang === "id" ? "id-ID" : "en-US";
  return new Intl.NumberFormat(locale).formatToParts(1.1).find((part) => part.type === "decimal")?.value || ".";
}

function formatMeasure(value, unit = state.unit, power = 1) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";
  const abs = Math.abs(number);
  let text;
  if (abs === 0) text = "0";
  else if (abs < 0.001) text = number.toExponential(2).replace(".", decimalSeparator());
  else text = decimalFormat.format(number);
  return `${text} ${unitLabel(unit, power)}`;
}

function writePersistedState() {
  persistTimer = null;
  try {
    localStorage.setItem(STORAGE_CODE, els.code.value);
    if (state.activeExample) localStorage.setItem(STORAGE_EXAMPLE, state.activeExample);
    else localStorage.removeItem(STORAGE_EXAMPLE);
  } catch {
    // Storage can be unavailable in hardened browser profiles.
  }
}

function flushPersist() {
  if (persistTimer === null) return;
  clearTimeout(persistTimer);
  writePersistedState();
}

function persist({ immediate = false } = {}) {
  if (immediate) {
    clearTimeout(persistTimer);
    writePersistedState();
    return;
  }
  clearTimeout(persistTimer);
  persistTimer = setTimeout(writePersistedState, 250);
}

function savePrefs() {
  try {
    localStorage.setItem(
      STORAGE_PREFS,
      JSON.stringify({
        view: els.view.value,
        size: els.size.value,
        scene: els.scene.checked,
        wrap: state.wrap,
        lang: state.lang,
        unit: els.formaUnit.value,
        strict: els.formaStrict.checked,
        dialect: els.formaDialect.value,
      }),
    );
  } catch {
    // Ignore storage failures.
  }
}

function loadPrefs() {
  try {
    const prefs = JSON.parse(localStorage.getItem(STORAGE_PREFS) || "{}");
    if (prefs.view && Array.from(els.view.options).some((option) => option.value === prefs.view)) {
      els.view.value = prefs.view;
    }
    if (prefs.size && Array.from(els.size.options).some((option) => option.value === prefs.size)) {
      els.size.value = prefs.size;
    }
    if (typeof prefs.scene === "boolean") els.scene.checked = prefs.scene;
    if (typeof prefs.wrap === "boolean") state.wrap = prefs.wrap;
    if (prefs.lang === "en" || prefs.lang === "id") state.lang = prefs.lang;
    if (prefs.unit && Array.from(els.formaUnit.options).some((option) => option.value === prefs.unit)) {
      els.formaUnit.value = prefs.unit;
    }
    if (typeof prefs.strict === "boolean") els.formaStrict.checked = prefs.strict;
    if (prefs.dialect === "compact" || prefs.dialect === "pipe") els.formaDialect.value = prefs.dialect;
  } catch {
    // Ignore malformed preferences.
  }
}

async function copyText(text, message) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(message || t("toast.copied"));
    return true;
  } catch {
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    helper.remove();
    showToast(ok ? message || t("toast.copied") : t("toast.copyFailed"), ok ? "ok" : "error");
    return ok;
  }
}

function triggerDownload(url, filename) {
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}

/* ---------- Examples ---------- */

function exampleText(example, field) {
  return example[`${field}_${state.lang}`] || example[field] || "";
}

function makeExampleCard(example) {
  const labelText = exampleText(example, "label");
  const card = document.createElement("article");
  card.className = "example-card";
  card.dataset.key = example.key;
  card.title = exampleText(example, "description") || labelText;

  const thumb = document.createElement("span");
  thumb.className = "example-thumb";
  const image = document.createElement("img");
  image.src = `/examples/${encodeURIComponent(example.key)}.png`;
  image.alt = "";
  image.loading = "lazy";
  image.decoding = "async";
  image.addEventListener("error", () => image.remove());
  thumb.appendChild(image);

  const copy = document.createElement("span");
  copy.className = "example-copy";

  const titleRow = document.createElement("span");
  titleRow.className = "example-title-row";
  const label = document.createElement("strong");
  label.textContent = labelText;
  const badge = document.createElement("span");
  badge.className = "example-badge";
  badge.textContent = t("exampleBadge");
  badge.hidden = true;
  titleRow.append(label, badge);

  const tag = document.createElement("span");
  tag.className = "example-tag";
  tag.textContent = exampleText(example, "tag") || t("example.defaultTag");

  const description = document.createElement("p");
  description.className = "example-desc";
  description.textContent = exampleText(example, "description");

  copy.append(titleRow, tag, description);

  const foot = document.createElement("span");
  foot.className = "example-foot";
  const use = document.createElement("button");
  use.type = "button";
  use.className = "example-use";
  use.textContent = t("useExample");
  use.setAttribute("aria-label", `${t("useExample")}: ${labelText}`);
  use.addEventListener("click", () => requestExample(example.key));
  foot.appendChild(use);

  card.append(thumb, copy, foot);
  state.exampleButtons.set(example.key, card);
  return card;
}

function renderExamples() {
  els.exampleGrid.innerHTML = "";
  state.exampleButtons.clear();
  for (const example of state.examples) {
    els.exampleGrid.appendChild(makeExampleCard(example));
  }
  els.exampleCount.textContent = t("models", { count: state.examples.length });
  highlightExample();
}

async function loadExamples() {
  try {
    const response = await fetch("/examples.json", { cache: "no-cache" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const examples = await response.json();
    state.examples = Array.isArray(examples) ? examples : [];
  } catch (error) {
    state.examples = [FALLBACK_EXAMPLE];
    showToast(t("toast.examplesFailed", { error: error.message }), "error", 4200);
  }

  renderExamples();
}

function highlightExample() {
  for (const [key, card] of state.exampleButtons) {
    const active = key === state.activeExample;
    const example = state.examples.find((item) => item.key === key);
    const labelText = example ? exampleText(example, "label") : key;
    card.classList.toggle("active", active);
    card.dataset.active = String(active);
    const badge = card.querySelector(".example-badge");
    if (badge) badge.hidden = !active;
    const use = card.querySelector(".example-use");
    if (use) {
      use.disabled = active;
      use.textContent = active ? t("exampleActive") : t("useExample");
      use.setAttribute(
        "aria-label",
        `${active ? t("exampleActive") : t("useExample")}: ${labelText}`,
      );
    }
  }
  const example = state.examples.find((item) => item.key === state.activeExample);
  if (!example) {
    els.exampleNote.textContent = t("customScript");
    return;
  }
  const label = exampleText(example, "label");
  const tag = exampleText(example, "tag");
  els.exampleNote.textContent = tag ? `${label} · ${tag}` : label;
}

function saveBackup(previous) {
  if (!previous || !previous.code || !previous.code.trim()) return null;
  const payload = {
    code: previous.code,
    example: previous.example || "",
    at: new Date().toISOString(),
  };
  try {
    localStorage.setItem(STORAGE_BACKUP, JSON.stringify(payload));
    return payload;
  } catch {
    return null;
  }
}

function askReplace(name) {
  if (!els.replaceDialog) return Promise.resolve(true);
  if (els.replaceDialog.open) return Promise.resolve(false);
  els.replaceText.textContent = t("replaceText", { name });
  return new Promise((resolve) => {
    state.replaceResolve = resolve;
    els.replaceDialog.showModal();
  });
}

function settleReplace(value) {
  const resolve = state.replaceResolve;
  state.replaceResolve = null;
  if (els.replaceDialog?.open) els.replaceDialog.close();
  if (resolve) resolve(value);
}

async function restoreBackup() {
  let backup = null;
  try {
    backup = JSON.parse(localStorage.getItem(STORAGE_BACKUP) || "null");
  } catch {
    backup = null;
  }
  if (!backup || typeof backup.code !== "string" || !backup.code.trim()) {
    showToast(t("toast.backupMissing"), "info");
    return false;
  }
  els.code.value = backup.code;
  const match = state.examples.find(
    (example) => example.key === backup.example && example.code.trim() === backup.code.trim(),
  );
  state.activeExample = match ? match.key : null;
  state.pendingPart = null;
  updateEditorMeta();
  highlightExample();
  persist();
  setSaveState("saved");
  const result = await run();
  if (result === "ok") {
    try {
      localStorage.removeItem(STORAGE_BACKUP);
    } catch {
      // Ignore storage failures.
    }
    showToast(t("toast.backupRestored"));
  }
  return result === "ok";
}

async function applyModelCode(code, name, source = "example") {
  const clean = typeof code === "string" ? code : "";
  if (!clean.trim()) return false;
  const same = els.code.value.trim() === clean.trim();
  if (!same && els.code.value.trim()) {
    const confirmed = await askReplace(name);
    if (!confirmed) return false;
  }

  const previous = { code: els.code.value, example: state.activeExample };
  const backup = same ? null : saveBackup(previous);

  els.code.value = clean;
  const match = state.examples.find((example) => example.code.trim() === clean.trim());
  state.activeExample = match ? match.key : null;
  state.pendingPart = null;
  updateEditorMeta();
  highlightExample();
  persist();
  setSaveState("saved");
  if (source === "example" && els.examplesDialog.open) els.examplesDialog.close();
  if (source === "gallery") closeEmbedDialogs();

  const deadline = Date.now() + 30_000;
  while (state.busy && Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  const result = await run();
  if (result === "busy") {
    showToast(t("toast.chatApplyBusy"), "error", 4200);
    return false;
  }
  if (result !== "ok") return false;

  if (source === "gallery") {
    showToast(
      t("toast.galleryOpened", { name }),
      "info",
      8000,
      backup ? { label: t("toast.undo"), onClick: () => restoreBackup() } : null,
    );
  } else if (source === "import" || source === "asset") {
    showToast(
      t("toast.formaImported", { name }),
      "ok",
      8000,
      backup ? { label: t("toast.undo"), onClick: () => restoreBackup() } : null,
    );
  } else if (backup) {
    showToast(t("toast.exampleApplied", { name }), "ok", 8000, {
      label: t("toast.undo"),
      onClick: () => restoreBackup(),
    });
  }
  return true;
}

function requestExample(key) {
  const example = state.examples.find((item) => item.key === key);
  if (!example) return Promise.resolve(false);
  return applyModelCode(example.code, exampleText(example, "label"), "example");
}

/* ---------- Editor ---------- */

function updateEditorMeta() {
  const value = els.code.value;
  const lines = value.split("\n").length;
  if (lines !== state.lineCount) {
    els.lineNumbers.textContent = Array.from({ length: lines }, (_, index) => index + 1).join("\n");
    state.lineCount = lines;
  }
  els.lineCount.textContent = numberFormat.format(lines);
  els.charCount.textContent = numberFormat.format(value.length);
  els.editorPanel.classList.toggle("long-code", lines > 14);
  els.lineNumbers.scrollTop = els.code.scrollTop;
}

function setSaveState(key) {
  state.saveKey = key;
  els.saveState.textContent = t(`save.${key}`);
}

function applyWrap(value, { persist = false } = {}) {
  state.wrap = Boolean(value);
  els.wrapBtn.setAttribute("aria-pressed", String(state.wrap));
  els.dropZone.classList.toggle("wrap", state.wrap);
  els.code.setAttribute("wrap", state.wrap ? "soft" : "off");
  if (state.wrap) els.code.scrollLeft = 0;
  if (persist) savePrefs();
}

function insertSnippet(snippet) {
  if (!snippet) return;
  const start = els.code.selectionStart;
  const end = els.code.selectionEnd;
  const before = els.code.value.slice(0, start);
  const prefix = before && !before.endsWith("\n") ? "\n" : "";
  els.code.setRangeText(`${prefix}${snippet}`, start, end, "end");
  handleEditorInput();
  els.code.focus();
}

function detectActiveExample() {
  const value = els.code.value.trim();
  const match = state.examples.find((example) => example.code.trim() === value);
  state.activeExample = match ? match.key : null;
  highlightExample();
}

function handleEditorInput() {
  updateEditorMeta();
  detectActiveExample();
  refreshFind();
  persist();
  setSaveState("saved");
}

function insertTab() {
  const start = els.code.selectionStart;
  const end = els.code.selectionEnd;
  els.code.setRangeText("  ", start, end, "end");
  handleEditorInput();
}

/* ---------- Find & replace ---------- */

function collectFindMatches() {
  const query = els.findInput.value;
  const text = els.code.value;
  state.findMatches = [];
  if (query) {
    const haystack = text.toLowerCase();
    const needle = query.toLowerCase();
    let index = 0;
    while ((index = haystack.indexOf(needle, index)) !== -1) {
      state.findMatches.push(index);
      index += Math.max(1, needle.length);
    }
  }
  if (state.findIndex >= state.findMatches.length) state.findIndex = 0;
  return state.findMatches;
}

function updateFindUi() {
  const total = state.findMatches.length;
  els.findCount.textContent = !els.findInput.value
    ? ""
    : total
      ? `${state.findIndex + 1}/${total}`
      : t("findNoResults");
  for (const button of [els.findPrev, els.findNext, els.replaceOne, els.replaceAll]) {
    button.disabled = total === 0;
  }
}

function selectFindMatch() {
  const query = els.findInput.value;
  const start = state.findMatches[state.findIndex];
  if (!query || start == null) return;
  els.code.setSelectionRange(start, start + query.length);
  const line = els.code.value.slice(0, start).split("\n").length;
  const lineHeight = Number.parseFloat(getComputedStyle(els.code).lineHeight) || 21;
  const target = (line - 1) * lineHeight;
  if (target < els.code.scrollTop) {
    els.code.scrollTop = Math.max(0, target - 8);
  } else if (target > els.code.scrollTop + els.code.clientHeight - lineHeight * 2) {
    els.code.scrollTop = target - els.code.clientHeight / 2;
  }
}

function refreshFind() {
  if (els.findBar.hidden) return;
  collectFindMatches();
  updateFindUi();
}

function stepFind(delta) {
  collectFindMatches();
  if (!state.findMatches.length) {
    updateFindUi();
    return;
  }
  state.findIndex = (state.findIndex + delta + state.findMatches.length) % state.findMatches.length;
  updateFindUi();
  selectFindMatch();
}

function openFind({ replace = false } = {}) {
  const target = replace ? els.replaceInput : els.findInput;
  if (!els.findBar.hidden) {
    target.focus();
    target.select();
    return;
  }
  els.findBar.hidden = false;
  els.findBtn.setAttribute("aria-expanded", "true");
  const selected = els.code.value.slice(els.code.selectionStart, els.code.selectionEnd);
  if (selected && selected.length <= 120 && !selected.includes("\n")) {
    els.findInput.value = selected;
  }
  state.findIndex = 0;
  collectFindMatches();
  updateFindUi();
  target.focus();
  target.select();
}

function closeFind({ focus = true } = {}) {
  if (els.findBar.hidden) return;
  els.findBar.hidden = true;
  els.findBtn.setAttribute("aria-expanded", "false");
  if (focus) els.code.focus();
}

function replaceFindMatch() {
  collectFindMatches();
  if (!state.findMatches.length) return;
  const query = els.findInput.value;
  const start = state.findMatches[state.findIndex];
  els.code.setRangeText(els.replaceInput.value, start, start + query.length, "end");
  handleEditorInput();
  collectFindMatches();
  const nextFrom = start + els.replaceInput.value.length;
  const nextIndex = state.findMatches.findIndex((position) => position >= nextFrom);
  state.findIndex = nextIndex === -1 ? 0 : nextIndex;
  updateFindUi();
  selectFindMatch();
  els.findInput.focus();
}

function replaceAllFind() {
  const query = els.findInput.value;
  if (!query) return;
  const count = collectFindMatches().length;
  if (!count) return;
  const pattern = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
  els.code.value = els.code.value.replace(pattern, () => els.replaceInput.value);
  handleEditorInput();
  collectFindMatches();
  state.findIndex = 0;
  updateFindUi();
  selectFindMatch();
  els.findInput.focus();
  showToast(t("findReplaced", { count: numberFormat.format(count) }));
}

function saveScript() {
  const name = state.activeExample ? `${state.activeExample}.forma` : "model.forma";
  const blob = new Blob([els.code.value], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, name);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  showToast(t("toast.saved", { name }));
}

async function openScript(file) {
  if (!file) return;
  if (file.size > 1024 * 1024) {
    showToast(t("toast.scriptTooLarge"), "error");
    return;
  }
  try {
    const text = await file.text();
    els.code.value = text;
    state.activeExample = null;
    updateEditorMeta();
    highlightExample();
    persist();
    setSaveState("saved");
    showToast(t("toast.opened", { name: file.name }));
    run();
  } catch (error) {
    showToast(t("toast.openFailed", { error: error.message }), "error");
  }
}

/* ---------- Run / stats ---------- */

function shortEngineError(value) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  return text.length > 240 ? `${text.slice(0, 237)}...` : text;
}

async function validateScript(code, options = formaOptions()) {
  const response = await fetch("/api/validate", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forma-request": "1" },
    body: JSON.stringify({ code, ...options }),
  });
  const data = await response.json().catch(() => ({ ok: false, error: t("error.invalidResponse") }));
  if (!response.ok) {
    throw new Error(data.error || t("error.requestFailed", { status: response.status }));
  }
  return data;
}

async function run() {
  if (state.busy) return "busy";
  const code = els.code.value.trim();
  if (!code) {
    showError(t("error.emptyScript"));
    return "empty";
  }

  const activeExample = state.examples.find((item) => item.key === state.activeExample);
  const label = activeExample ? exampleText(activeExample, "label") : t("customScript");
  const options = formaOptions();
  state.unit = options.unit || detectModelUnit(code);

  clearError();
  const controller = new AbortController();
  state.runController = controller;
  state.runTimedOut = false;
  const timeout = setTimeout(() => {
    state.runTimedOut = true;
    controller.abort();
  }, 180_000);

  setBusy(true);
  els.loader.hidden = false;
  setStatus("pending", "building");

  try {
    const response = await fetch("/api/eval", {
      method: "POST",
      signal: controller.signal,
      headers: { "content-type": "application/json", "x-forma-request": "1" },
      body: JSON.stringify({
        code,
        view: els.view.value,
        size: Number(els.size.value),
        scene: els.scene.checked,
        example: activeExample?.key || "",
        label,
        ...options,
      }),
    });
    const data = await response.json().catch(() => ({ ok: false, error: t("error.invalidResponse") }));

    if (!response.ok || !data.ok) {
      showError(data.error || t("error.requestFailed", { status: response.status }));
      setStatus("bad", "error");
      return data.code === "engine_rejected" ? "invalid" : "failed";
    }

    state.observation = data.observation;
    state.meta = data.meta;
    state.files = data.files;
    state.lastRunCode = code;
    state.selectedPart = null;
    state.unit = normalizeUnit(data.meta?.unit || options.unit || state.unit);
    const focusPart = state.pendingPart;
    state.pendingPart = null;
    if (focusPart) {
      try {
        localStorage.removeItem(STORAGE_FOCUS);
      } catch {
        // Ignore storage failures.
      }
    }

    ensureViewer().catch(() => {});
    els.viewer.setAttribute("src", data.files.glb);
    applyViewCamera();
    els.render.src = data.files.png;
    if (data.files.svg) els.blueprint.src = data.files.svg;
    else els.blueprint.removeAttribute("src");
    document.querySelector('[data-tab="blueprint"]').disabled = !data.files.svg;

    setEmpty(false);
    updateScope();
    updateStats();
    updateDetails();
    updateObservation();
    setTab(state.activeTab);
    setExportBusy(false);
    setStatus("ok", "ready");
    setEngine(data.meta?.engine);
    setSaveState("savedNow");
    persist();
    try {
      localStorage.setItem(STORAGE_LAST_GOOD, code);
    } catch {
      // Ignore storage failures.
    }

    if (focusPart && data.observation.parts?.[focusPart]) {
      setTimeout(() => isolatePart(focusPart), 0);
    }
    return "ok";
  } catch (error) {
    if (state.runTimedOut) {
      showError(t("error.renderTimeout"));
      setStatus("bad", "error");
    } else if (controller.signal.aborted) {
      showToast(t("toast.runCancelled"), "info");
      setStatus("ok", "ready");
    } else {
      showError(error instanceof Error ? error.message : String(error));
      setStatus("bad", "offline");
    }
    return "failed";
  } finally {
    clearTimeout(timeout);
    if (state.runController === controller) state.runController = null;
    els.loader.hidden = true;
    setBusy(false);
  }
}

function scopeData() {
  const observation = state.observation;
  if (!observation) return null;

  if (state.selectedPart && observation.parts[state.selectedPart]) {
    const part = observation.parts[state.selectedPart];
    return {
      count: 1,
      name: state.selectedPart,
      faces: Number(part.faces) || 0,
      verts: Number(part.verts) || 0,
      volume: Number(part.volume) || 0,
      area: Number(part.surface_area) || 0,
      edges: Number(part.edges) || 0,
      tris: Number(part.tris) || 0,
      components: Number(part.components) || 0,
      genus: Number(part.genus) || 0,
      nonManifold: Number(part.non_manifold_edges) || 0,
      boundary: Number(part.boundary_edges) || 0,
      watertight: part.watertight === true,
      bbox: [part.bbox_min, part.bbox_max],
    };
  }

  const parts = Object.values(observation.parts || {});
  const sum = (key) => parts.reduce((total, part) => total + (Number(part[key]) || 0), 0);
  let min = null;
  let max = null;
  for (const part of parts) {
    if (!Array.isArray(part.bbox_min) || !Array.isArray(part.bbox_max)) continue;
    if (!min) {
      min = [...part.bbox_min];
      max = [...part.bbox_max];
      continue;
    }
    for (let index = 0; index < 3; index += 1) {
      min[index] = Math.min(min[index], part.bbox_min[index]);
      max[index] = Math.max(max[index], part.bbox_max[index]);
    }
  }

  return {
    count: parts.length,
    name: null,
    faces: sum("faces"),
    verts: sum("verts"),
    volume: sum("volume"),
    area: sum("surface_area"),
    edges: sum("edges"),
    tris: sum("tris"),
    components: sum("components"),
    genus: sum("genus"),
    nonManifold: sum("non_manifold_edges"),
    boundary: sum("boundary_edges"),
    watertight: parts.length > 0 && parts.every((part) => part.watertight === true),
    bbox: min ? [min, max] : null,
  };
}

function updateScope() {
  const observation = state.observation;
  const isolated = Boolean(observation && state.selectedPart && observation.parts[state.selectedPart]);
  els.assemblyBtn.hidden = !isolated;
  els.assemblyBtn.disabled = !observation;
  els.scopeLabel.hidden = !isolated;
  if (!isolated) {
    els.scopeLabel.textContent = "";
    els.scopeLabel.classList.remove("part");
    return;
  }
  els.scopeLabel.textContent = t("scope.part", { name: state.selectedPart });
  els.scopeLabel.classList.add("part");
}

function updateStats() {
  const scope = scopeData();
  if (!scope) {
    for (const element of [els.statParts, els.statFaces, els.statVerts, els.statVolume, els.statWatertight]) {
      element.textContent = "—";
      element.classList.remove("good", "bad");
    }
    els.stageMeta.hidden = true;
    return;
  }

  els.statParts.textContent = numberFormat.format(scope.count);
  els.statFaces.textContent = numberFormat.format(scope.faces);
  els.statVerts.textContent = numberFormat.format(scope.verts);
  els.statVolume.textContent = formatMeasure(scope.volume, state.unit, 3);
  els.statWatertight.textContent = scope.watertight ? t("stats.watertightYes") : t("stats.watertightNo");
  els.statWatertight.classList.toggle("good", scope.watertight);
  els.statWatertight.classList.toggle("bad", !scope.watertight);
  const engineMs = state.meta?.engine_ms || 0;
  els.stageEval.textContent = t("stageMeta", { ms: numberFormat.format(engineMs) });
  els.stageUnit.textContent = unitLabel(state.unit);
  els.stageMeta.title = state.meta
    ? t("stats.evalTitle", {
        engine: numberFormat.format(engineMs),
        total: numberFormat.format(state.meta.elapsed_ms || 0),
      })
    : "";
  els.stageMeta.hidden = state.activeTab !== "3d";
}

function updateDetails() {
  const scope = scopeData();
  if (!scope) {
    for (const element of [
      els.detailEdges,
      els.detailTris,
      els.detailComponents,
      els.detailGenus,
      els.detailNonManifold,
      els.detailBoundary,
      els.detailArea,
      els.detailBbox,
    ]) {
      element.textContent = "—";
    }
    return;
  }

  els.detailEdges.textContent = numberFormat.format(scope.edges);
  els.detailTris.textContent = numberFormat.format(scope.tris);
  els.detailComponents.textContent = numberFormat.format(scope.components);
  els.detailGenus.textContent = numberFormat.format(scope.genus);
  els.detailNonManifold.textContent = numberFormat.format(scope.nonManifold);
  els.detailBoundary.textContent = numberFormat.format(scope.boundary);
  els.detailArea.textContent = formatMeasure(scope.area, state.unit, 2);
  els.detailBbox.textContent = formatBbox(scope.bbox, state.unit);
}

function observationNotes(observation) {
  const notes = [];
  const diffLines = String(observation.diff || "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  for (const line of diffLines) {
    let match = line.match(/^\+([^\s(]+)\s+\(vol=([0-9.eE+-]+)\)$/);
    if (match) {
      notes.push(t("observation.partAdded", {
        name: match[1],
        volume: formatMeasure(Number(match[2]), state.unit, 3),
      }));
      continue;
    }
    match = line.match(/^-([^\s(]+)(?:\s+\(vol=[0-9.eE+-]+\))?$/);
    if (match) {
      notes.push(t("observation.partRemoved", { name: match[1] }));
      continue;
    }
    notes.push(t("observation.changed", { diff: line }));
  }
  if (Array.isArray(observation.warnings)) {
    for (const warning of observation.warnings) notes.push(t("observation.warning", { message: warning }));
  }
  return notes;
}

function updateObservation() {
  const observation = state.observation;
  if (!observation) {
    els.observation.hidden = true;
    return;
  }
  const notes = observationNotes(observation);
  els.observation.textContent = notes.join("\n");
  els.observation.classList.toggle("warn", Array.isArray(observation.warnings) && observation.warnings.length > 0);
  els.observation.hidden = notes.length === 0;
}

/* ---------- Parts / scene ---------- */

async function isolatePart(part) {
  if (state.busy || state.isolating) return;
  if (!state.lastRunCode || !state.files) {
    showToast(t("toast.runFirst"), "info");
    return;
  }
  if (state.selectedPart === part) {
    showAssembly();
    return;
  }

  state.isolating = true;
  setStatus("pending", "isolating");
  try {
    const response = await fetch("/api/part", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forma-request": "1" },
      body: JSON.stringify({ code: state.lastRunCode, part, ...formaOptions() }),
    });
    const data = await response.json().catch(() => ({ ok: false, error: t("error.invalidResponse") }));
    if (!response.ok || !data.ok) throw new Error(data.error || `HTTP ${response.status}`);

    state.selectedPart = part;
    ensureViewer().catch(() => {});
    els.viewer.setAttribute("src", data.url);
    applyViewCamera();
    setEmpty(false);
    setTab("3d");
    updateScope();
    updateStats();
    updateDetails();
    setStatus("ok", "ready");
    showToast(t("toast.isolated", { part }), "info");
  } catch (error) {
    setStatus("ok", "ready");
    showToast(t("toast.isolateFailed", { error: error.message }), "error", 4200);
  } finally {
    state.isolating = false;
  }
}

function showAssembly() {
  if (!state.files) {
    showToast(t("toast.runFirst"), "info");
    return;
  }
  state.selectedPart = null;
  ensureViewer().catch(() => {});
  els.viewer.setAttribute("src", state.files.assembly || state.files.glb);
  applyViewCamera();
  setEmpty(false);
  setTab("3d");
  updateScope();
  updateStats();
  updateDetails();
  setStatus("ok", "ready");
}

/* ---------- Preview tabs ---------- */

function setTab(name) {
  if (name === "blueprint" && !state.files?.svg) name = "render";
  state.activeTab = name;

  for (const tab of tabs) {
    const selected = tab.dataset.tab === name;
    tab.classList.toggle("active", selected);
    tab.setAttribute("aria-selected", String(selected));
  }

  const hasModel = Boolean(state.files);
  els.empty.hidden = hasModel;

  const media = { "3d": els.viewer, render: els.render, blueprint: els.blueprint };
  for (const [key, element] of Object.entries(media)) {
    element.hidden = !hasModel || key !== name;
  }

  const showStageChrome = hasModel && name === "3d";
  els.stageTools.hidden = !showStageChrome;
  els.stageMeta.hidden = !showStageChrome;
  els.stageAxis.hidden = !showStageChrome;

  const showZoom = hasModel && (name === "render" || name === "blueprint");
  els.zoomTools.hidden = !showZoom;
  if (showZoom) resetImageZoom();
}

function setEmpty(isEmpty) {
  els.empty.hidden = !isEmpty;
  if (isEmpty) {
    els.viewer.hidden = true;
    els.render.hidden = true;
    els.blueprint.hidden = true;
    els.stageTools.hidden = true;
    els.zoomTools.hidden = true;
    els.stageMeta.hidden = true;
    els.stageAxis.hidden = true;
  }
}

/* ---------- Render / blueprint zoom ---------- */

const imageZoom = { scale: 1, x: 0, y: 0 };
let imageDrag = null;

function activeImage() {
  if (!state.files) return null;
  if (state.activeTab === "render") return els.render;
  if (state.activeTab === "blueprint") return els.blueprint;
  return null;
}

function clampImagePan() {
  const maxX = ((els.stage.clientWidth || 0) * (imageZoom.scale - 1)) / 2;
  const maxY = ((els.stage.clientHeight || 0) * (imageZoom.scale - 1)) / 2;
  imageZoom.x = Math.min(maxX, Math.max(-maxX, imageZoom.x));
  imageZoom.y = Math.min(maxY, Math.max(-maxY, imageZoom.y));
}

function updateZoomUi() {
  const percent = Math.round(imageZoom.scale * 100);
  els.zoomLevel.textContent = `${percent}%`;
  els.zoomOut.disabled = imageZoom.scale <= 1;
  els.zoomIn.disabled = imageZoom.scale >= 4;
  els.zoomReset.setAttribute("aria-label", `${t("zoomReset")} (${percent}%)`);
}

function applyImageZoom() {
  const image = activeImage();
  if (image) {
    const transformed = imageZoom.scale > 1 || imageZoom.x || imageZoom.y;
    image.style.transform = transformed
      ? `translate(${imageZoom.x}px, ${imageZoom.y}px) scale(${imageZoom.scale})`
      : "";
    image.classList.toggle("is-zoomed", imageZoom.scale > 1);
  }
  updateZoomUi();
}

function resetImageZoom() {
  imageZoom.scale = 1;
  imageZoom.x = 0;
  imageZoom.y = 0;
  imageDrag = null;
  for (const image of [els.render, els.blueprint]) {
    image.style.transform = "";
    image.classList.remove("is-zoomed", "is-panning");
  }
  updateZoomUi();
}

function zoomImage(delta, focal = null) {
  if (!activeImage()) return;
  const previous = imageZoom.scale;
  const next = Math.min(4, Math.max(1, previous + delta));
  if (next === previous) return;
  if (focal) {
    const rect = els.stage.getBoundingClientRect();
    const centerX = focal.x - rect.left - rect.width / 2;
    const centerY = focal.y - rect.top - rect.height / 2;
    const ratio = next / previous;
    imageZoom.x = centerX - (centerX - imageZoom.x) * ratio;
    imageZoom.y = centerY - (centerY - imageZoom.y) * ratio;
  }
  imageZoom.scale = next;
  clampImagePan();
  applyImageZoom();
}

function handleImageWheel(event) {
  if (!activeImage()) return;
  event.preventDefault();
  zoomImage(event.deltaY < 0 ? 0.25 : -0.25, { x: event.clientX, y: event.clientY });
}

function startImagePan(event) {
  const image = event.currentTarget;
  if (image !== activeImage() || imageZoom.scale <= 1 || event.button !== 0) return;
  imageDrag = {
    id: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    panX: imageZoom.x,
    panY: imageZoom.y,
  };
  image.classList.add("is-panning");
  try {
    image.setPointerCapture?.(event.pointerId);
  } catch {
    // Synthetic or already-released pointers cannot be captured.
  }
  event.preventDefault();
}

function moveImagePan(event) {
  if (!imageDrag || event.pointerId !== imageDrag.id) return;
  imageZoom.x = imageDrag.panX + (event.clientX - imageDrag.x);
  imageZoom.y = imageDrag.panY + (event.clientY - imageDrag.y);
  clampImagePan();
  applyImageZoom();
}

function endImagePan(event) {
  if (!imageDrag || (event && event.pointerId !== imageDrag.id)) return;
  imageDrag = null;
  for (const image of [els.render, els.blueprint]) image.classList.remove("is-panning");
}

/* ---------- Export ---------- */

function exportMenuItems() {
  return [...els.exportMenu.querySelectorAll('button[role="menuitem"]:not([disabled])')];
}

function toggleExport(open = els.exportMenu.hidden, { focus = false } = {}) {
  els.exportMenu.hidden = !open;
  els.exportBtn.setAttribute("aria-expanded", String(open));
  if (open && focus) exportMenuItems()[0]?.focus();
}

async function handleExport(format) {
  if (!state.files || !state.lastRunCode) {
    showToast(t("toast.runFirst"), "info");
    return;
  }
  if (state.exporting) return;

  toggleExport(false);

  if (format === "png" || format === "svg") {
    const url = format === "png" ? state.files.png : state.files.svg;
    if (!url) {
      showToast(t("toast.noFormat", { format: format.toUpperCase() }), "error");
      return;
    }
    triggerDownload(url, `forma-${state.selectedPart ? slug(state.selectedPart) : "model"}.${format}`);
    showToast(t("toast.downloaded", { format: format.toUpperCase() }));
    return;
  }

  if (format === "glb" && !state.selectedPart) {
    triggerDownload(state.files.glb, "forma-model.glb");
    showToast(t("toast.downloaded", { format: "GLB" }));
    return;
  }

  setExportBusy(true);
  setStatus("pending", "exporting");
  showToast(t("toast.generating", { format: format.toUpperCase() }), "info", 6000);
  try {
    const response = await fetch("/api/export", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forma-request": "1" },
      body: JSON.stringify({
        code: state.lastRunCode,
        format,
        scene: !state.selectedPart && els.scene.checked,
        part: state.selectedPart || undefined,
        ...formaOptions(),
      }),
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({ error: `HTTP ${response.status}` }));
      throw new Error(data.error || `HTTP ${response.status}`);
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const ext = format === "stp" ? "step" : format;
    const name = `forma-${state.selectedPart ? slug(state.selectedPart) : "model"}.${ext}`;
    triggerDownload(url, name);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    setStatus("ok", "ready");
    showToast(t("toast.downloaded", { format: format.toUpperCase() }) + ` · ${formatBytes(blob.size)}`);
  } catch (error) {
    setStatus("ok", "ready");
    showToast(t("toast.exportFailed", { error: error.message }), "error", 5000);
  } finally {
    setExportBusy(false);
  }
}

/* ---------- Camera / fullscreen ---------- */

/* The model-viewer module is ~1 MB; import it only when a 3D model is first shown. */
let viewerModulePromise = null;

function ensureViewer() {
  if (!viewerModulePromise) {
    viewerModulePromise = import("/vendor/model-viewer.min.js").catch((error) => {
      viewerModulePromise = null;
      showToast(t("toast.viewerFailed"), "error");
      throw error;
    });
  }
  return viewerModulePromise;
}

let studioEnvironmentCache = "";

function viewerScene() {
  const sceneSymbol = Object.getOwnPropertySymbols(els.viewer).find((symbol) => String(symbol) === "Symbol(scene)");
  return sceneSymbol ? els.viewer[sceneSymbol] : null;
}

function studioEnvironmentUrl() {
  if (studioEnvironmentCache) return studioEnvironmentCache;
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  if (!context) return "";

  const background = context.createLinearGradient(0, 0, 0, canvas.height);
  background.addColorStop(0, "#dfe8f2");
  background.addColorStop(0.42, "#7d8b9c");
  background.addColorStop(0.52, "#3c4653");
  background.addColorStop(1, "#05070a");
  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const softbox = (x, y, rx, ry, alpha) => {
    const gradient = context.createRadialGradient(x, y, 0, x, y, rx);
    gradient.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
    gradient.addColorStop(0.5, `rgba(255, 255, 255, ${alpha * 0.55})`);
    gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
    context.save();
    context.translate(x, y);
    context.scale(1, ry / rx);
    context.translate(-x, -y);
    context.fillStyle = gradient;
    context.fillRect(x - rx, y - rx, rx * 2, rx * 2);
    context.restore();
  };

  softbox(250, 120, 230, 150, 1);
  softbox(740, 95, 170, 120, 0.85);
  softbox(512, 230, 120, 55, 0.35);

  studioEnvironmentCache = canvas.toDataURL("image/jpeg", 0.88);
  return studioEnvironmentCache;
}

function applyViewerEnvironment() {
  const url = studioEnvironmentUrl();
  if (url) els.viewer.setAttribute("environment-image", url);
}

const CAMERA_ORBITS = {
  iso: "40deg 55deg auto",
  quad: "45deg 55deg auto",
  front: "0deg 90deg auto",
  back: "180deg 90deg auto",
  right: "90deg 90deg auto",
  left: "-90deg 90deg auto",
  top: "0deg 0.1deg auto",
};

function applyViewCamera() {
  const view = Object.hasOwn(CAMERA_ORBITS, els.view.value) ? els.view.value : "iso";
  els.viewer.setAttribute("camera-orbit", CAMERA_ORBITS[view]);
  els.viewer.removeAttribute("camera-target");
  if (typeof els.viewer.jumpCameraToGoal === "function") {
    requestAnimationFrame(() => els.viewer.jumpCameraToGoal());
  }
}

function addPartOutline(mesh) {
  if (!mesh.geometry || !mesh.parent || Array.isArray(mesh.material)) return;
  if (mesh.parent.children.some((child) => child.userData.formaOutlineFor === mesh.uuid)) return;
  const material = mesh.material?.clone?.();
  if (!material?.color) return;
  material.color.setRGB(0.18, 0.27, 0.36);
  material.emissive?.setRGB(0, 0, 0);
  material.map = null;
  material.metalness = 0;
  material.roughness = 1;
  material.envMapIntensity = 0;
  material.side = 1;
  material.transparent = false;
  material.depthWrite = true;
  const outline = mesh.clone();
  outline.name = `${mesh.name || "part"}-outline`;
  outline.userData.formaOutlineFor = mesh.uuid;
  outline.material = material;
  outline.scale.multiplyScalar(1.004);
  outline.renderOrder = -1;
  mesh.parent.add(outline);
}

function applyViewerMaterial() {
  const scene = viewerScene();
  if (scene) {
    if (Number.isFinite(scene.environmentIntensity)) scene.environmentIntensity = 0.82;
    const meshes = [];
    scene.traverse((object) => {
      if (!object.isMesh || object.userData.formaOutlineFor) return;
      if (object === scene.groundedSkybox || object === scene.shadow?.floor || object === scene.shadow?.blurPlane) return;
      meshes.push(object);
    });
    for (const mesh of meshes) {
      const material = mesh.material;
      if (!material || Array.isArray(material)) continue;
      if (material.isMeshStandardMaterial) {
        const color = material.color;
        const defaultSurface = !material.map && color
          && color.r > 0.92 && color.g > 0.92 && color.b > 0.92;
        if (defaultSurface) {
          color.setRGB(0.36, 0.47, 0.6);
          material.metalness = 0.08;
          material.roughness = 0.52;
          material.envMapIntensity = 1;
          material.needsUpdate = true;
        }
      }
      addPartOutline(mesh);
    }
    if (meshes.length) return;
  }

  const model = els.viewer.model;
  if (!model || !Array.isArray(model.materials)) return;
  for (const material of model.materials) {
    const pbr = material.pbrMetallicRoughness;
    if (!pbr) continue;
    const base = pbr.baseColorFactor;
    const white = !base || (base[0] > 0.92 && base[1] > 0.92 && base[2] > 0.92);
    if (!white) continue;
    pbr.setBaseColorFactor?.([0.56, 0.65, 0.76, 1]);
    pbr.setMetallicFactor?.(0.12);
    pbr.setRoughnessFactor?.(0.58);
  }
}

function resetView() {
  els.view.value = "iso";
  els.viewer.setAttribute("camera-orbit", CAMERA_ORBITS.iso);
  els.viewer.removeAttribute("camera-target");
  els.viewer.fieldOfView = "32deg";
  if (typeof els.viewer.jumpCameraToGoal === "function") els.viewer.jumpCameraToGoal();
}

function syncAutoRotateButton() {
  const enabled = els.viewer.hasAttribute("auto-rotate");
  const label = t(enabled ? "stopAutoRotate" : "toggleAutoRotate");
  els.autoRotate.classList.toggle("active", enabled);
  els.autoRotate.setAttribute("aria-pressed", String(enabled));
  els.autoRotate.title = label;
  els.autoRotate.setAttribute("aria-label", label);
}

function toggleAutoRotate() {
  els.viewer.toggleAttribute("auto-rotate");
  syncAutoRotateButton();
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await els.stage.requestFullscreen();
  } catch (error) {
    showToast(t("toast.fullscreenFailed", { error: error.message }), "error");
  }
}

function syncFullscreenButton() {
  const active = document.fullscreenElement === els.stage;
  const label = t(active ? "exitFullscreen" : "fullscreen");
  els.fullscreen.classList.toggle("active", active);
  els.fullscreen.setAttribute("aria-pressed", String(active));
  els.fullscreen.title = label;
  els.fullscreen.setAttribute("aria-label", label);
}

/* ---------- Health ---------- */

async function checkHealth() {
  try {
    const response = await fetch("/api/health", { cache: "no-store" });
    const data = await response.json();
    if (data.ok) {
      setEngine(data.engine);
      if (state.status.key === "connecting") setStatus("ok", "ready");
    } else {
      setStatus("bad", "unavailable");
    }
  } catch {
    setStatus("bad", "offline");
  }
}

/* ---------- Forma tools ---------- */

function newElement(tag, className = "", text = "") {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function localeCode() {
  return state.lang === "id" ? "id-ID" : "en-US";
}

function formaStatus(element, message, kind = "") {
  if (!element) return;
  element.textContent = message || "";
  if (kind) element.dataset.kind = kind;
  else delete element.dataset.kind;
}

function setFormaTab(name, { focus = false } = {}) {
  const names = ["diagnose", "features", "spec", "import"];
  const next = names.includes(name) ? name : "diagnose";
  state.formaTab = next;
  for (const button of formaTabs) {
    const active = button.dataset.formaTab === next;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
    button.tabIndex = active ? 0 : -1;
  }
  for (const panel of document.querySelectorAll("[data-forma-panel]")) {
    panel.hidden = panel.dataset.formaPanel !== next;
  }
  if (next === "features") syncFormaParts();
  if (next === "import") loadAssets();
  if (next === "spec") loadSpec();
  if (focus) formaTabs.find((button) => button.dataset.formaTab === next)?.focus();
}

function syncSpecControls() {
  const topic = Boolean(els.formaSpecTopic.value);
  els.formaSpecGbnf.disabled = topic;
  els.formaSpecGbnf.closest(".check-field")?.classList.toggle("is-disabled", topic);
  els.formaSpecGbnf.title = topic ? t("formaSpecGbnfHint") : "";
}

function syncFormaParts(parts = Object.keys(state.observation?.parts || {}), selected = "") {
  const list = Array.isArray(parts) ? parts : [];
  const previous = els.formaPart.value;
  els.formaPart.replaceChildren();
  for (const part of list) {
    const option = document.createElement("option");
    option.value = part;
    option.textContent = part;
    els.formaPart.append(option);
  }
  if (selected && list.includes(selected)) els.formaPart.value = selected;
  else if (list.includes(previous)) els.formaPart.value = previous;
  els.formaPart.disabled = list.length === 0;
  els.formaFeatures.disabled = state.formaBusy;
}

function setFormaWork(value) {
  state.formaBusy = value;
  els.formaCheck.disabled = value;
  els.formaCheck.setAttribute("aria-busy", String(value));
  els.formaFeatures.disabled = value;
  els.formaFeatures.setAttribute("aria-busy", String(value));
}

function openFormaDialog() {
  syncFormaParts();
  syncSpecControls();
  if (!els.formaDialog.open) els.formaDialog.showModal();
  if (!els.formaEngineVersion.textContent.trim()) {
    els.formaEngineVersion.textContent = els.engineVersionHead.textContent;
  }
  setFormaTab(state.formaTab);
}

async function formaJson(path, payload) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json", "x-forma-request": "1" },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({ ok: false, error: t("error.invalidResponse") }));
  if (!response.ok || !data.ok) {
    const error = new Error(data.error || t("error.requestFailed", { status: response.status }));
    error.data = data;
    throw error;
  }
  return data;
}

function formatPoint(point, unit) {
  if (!Array.isArray(point)) return "—";
  return `[${point.map((value) => decimalFormat.format(Number(value) || 0)).join(", ")}] ${unitLabel(unit)}`;
}

function renderDiagnose(data) {
  state.formaDiagnoseData = data;
  const box = els.formaDiagnose;
  box.replaceChildren();
  box.hidden = false;
  els.formaDiagnoseEmpty.hidden = true;

  const lint = data.lint || null;
  const findings = Array.isArray(lint?.findings) ? lint.findings : [];
  const contacts = Array.isArray(lint?.contacts) ? lint.contacts : [];
  const unit = normalizeUnit(data.unit || state.unit);
  const clean = lint?.clean === true || findings.length === 0;

  const summary = newElement("div", `forma-summary ${clean ? "good" : "warn"}`);
  summary.append(newElement("strong", "", clean
    ? t("formaDiagnoseClean")
    : t("formaDiagnoseFindings", { count: findings.length })));
  summary.append(newElement(
    "span",
    "forma-summary-meta",
    `${t("formaSummaryParts", { count: data.parts?.length || 0 })} · ${unitLabel(unit)} · ${data.strict === false ? t("formaStrictOff") : t("formaStrictOn")}`,
  ));
  box.append(summary);

  if (findings.length) {
    const list = newElement("ul", "forma-finding-list");
    for (const finding of findings) {
      const severity = String(finding.severity || "warn").toLowerCase();
      const item = newElement("li", `forma-finding ${severity === "error" ? "error" : "warn"}`);
      const head = newElement("div", "forma-finding-head");
      head.append(newElement("span", "forma-badge", severity.toUpperCase()));
      head.append(newElement("code", "", String(finding.code || "")));
      if (finding.part) head.append(newElement("span", "forma-finding-part", String(finding.part)));
      item.append(head);
      item.append(newElement("p", "", String(finding.message || "")));
      list.append(item);
    }
    box.append(list);
  }

  const contactSection = newElement("section", "forma-subsection");
  contactSection.append(newElement("h3", "", t("formaDiagnoseContacts")));
  if (contacts.length) {
    const list = newElement("ul", "forma-contact-list");
    for (const contact of contacts) {
      const kind = String(contact.kind || "");
      const item = newElement("li", "forma-contact");
      const translated = t(`contact.${kind}`);
      item.append(newElement("span", `forma-badge contact-${kind.toLowerCase()}`, translated === `contact.${kind}` ? kind : translated));
      item.append(newElement("span", "forma-contact-parts", t("formaContact", { a: contact.a, b: contact.b })));
      const distance = Number(contact.min_distance);
      if (Number.isFinite(distance) && distance > 0) {
        item.append(newElement("span", "forma-contact-distance", t("formaMinDistance", {
          distance: formatMeasure(distance, unit),
        })));
      }
      list.append(item);
    }
    contactSection.append(list);
  } else {
    contactSection.append(newElement("p", "forma-muted", t("formaNoContacts")));
  }
  box.append(contactSection);

  if (lint?.text) {
    const details = newElement("details", "forma-details");
    details.append(newElement("summary", "", t("formaEngineOutput")));
    details.append(newElement("pre", "forma-pre", String(lint.text)));
    box.append(details);
  }
}

async function runDiagnose() {
  if (state.formaBusy) return;
  const code = els.code.value.trim();
  if (!code) {
    formaStatus(els.formaCheckStatus, t("error.emptyScript"), "error");
    return;
  }
  setFormaWork(true);
  formaStatus(els.formaCheckStatus, t("formaWorking"), "pending");
  els.formaDiagnose.hidden = true;
  els.formaDiagnoseEmpty.hidden = true;
  try {
    const data = await formaJson("/api/analyze", {
      code,
      includeRawBox: els.formaRawBox.checked,
      ...formaOptions(),
    });
    syncFormaParts(data.parts || []);
    renderDiagnose(data);
    formaStatus(els.formaCheckStatus, "", "");
  } catch (error) {
    state.formaDiagnoseData = null;
    els.formaDiagnose.replaceChildren(newElement(
      "p",
      "forma-error",
      t("formaAnalyzeFailed", { error: shortEngineError(error.message) }),
    ));
    els.formaDiagnose.hidden = false;
    formaStatus(els.formaCheckStatus, "", "");
  } finally {
    setFormaWork(false);
  }
}

function renderFeatures(data) {
  state.formaFeatureData = data;
  const box = els.formaFeatureResult;
  box.replaceChildren();
  box.hidden = false;
  els.formaFeatureEmpty.hidden = true;

  const features = data.features || {};
  const stats = data.stats || {};
  const unit = normalizeUnit(data.unit || state.unit);
  const summary = newElement("div", "forma-summary");
  summary.append(newElement("strong", "", String(data.part || t("formaPart"))));
  summary.append(newElement("span", "forma-summary-meta", t("formaStatsSummary", {
    faces: numberFormat.format(Number(stats.faces) || 0),
    verts: numberFormat.format(Number(stats.verts) || 0),
    volume: formatMeasure(stats.volume, unit, 3),
  })));
  box.append(summary);

  const facts = newElement("div", "forma-facts");
  const fact = (label, value) => {
    const row = newElement("div", "forma-fact");
    row.append(newElement("span", "", label));
    row.append(newElement("strong", "", value));
    return row;
  };

  const size = Array.isArray(features.size)
    ? `${features.size.map((value) => decimalFormat.format(Number(value) || 0)).join(" × ")} ${unitLabel(unit)}`
    : "—";
  facts.append(fact(t("formaSize"), size));
  facts.append(fact(t("formaSurfaceArea"), formatMeasure(features.surface_area, unit, 2)));
  facts.append(fact(t("formaVolume"), formatMeasure(stats.volume, unit, 3)));
  facts.append(fact(t("formaBounds"), formatBbox([features.bbox_min, features.bbox_max], unit)));
  facts.append(fact(t("formaCenter"), formatPoint(features.center, unit)));
  const symmetry = Array.isArray(features.symmetry)
    ? ["x", "y", "z"].map((axis, index) => `${axis.toUpperCase()} ${features.symmetry[index] ? t("formaYes") : t("formaNo")}`).join(" · ")
    : "—";
  facts.append(fact(t("formaSymmetry"), symmetry));

  if (features.wall_thickness) {
    const wall = features.wall_thickness;
    facts.append(fact(t("formaWall"), t("formaWallSummary", {
      min: formatMeasure(wall.min, unit),
      p01: formatMeasure(wall.p01, unit),
      median: formatMeasure(wall.median, unit),
    })));
    facts.append(fact(t("formaSamples", { count: numberFormat.format(Number(wall.samples) || 0) }), ""));
  }
  box.append(facts);

  const cylinders = Array.isArray(features.cylinders) ? features.cylinders : [];
  if (cylinders.length) {
    const section = newElement("section", "forma-subsection");
    section.append(newElement("h3", "", t("formaCylinders", { count: cylinders.length })));
    const list = newElement("ul", "forma-feature-list");
    for (const cylinder of cylinders.slice(0, 12)) {
      const item = newElement("li", "forma-feature");
      const kind = String(cylinder.kind || "");
      item.append(newElement("span", `forma-badge ${kind === "boss" ? "boss" : "bore"}`, kind === "boss" ? t("formaBoss") : t("formaBore")));
      item.append(newElement("span", "forma-feature-main", t("formaDiameter", {
        value: formatMeasure(Number(cylinder.diameter) || 0, unit),
      })));
      item.append(newElement("span", "forma-feature-meta", [
        t("formaHeight", { value: formatMeasure(cylinder.height, unit) }),
        t("formaAxis", { axis: cylinder.axis_label || "—" }),
        t("formaFacesCount", { count: numberFormat.format(Number(cylinder.face_count) || 0) }),
      ].join(" · ")));
      list.append(item);
    }
    if (cylinders.length > 12) {
      list.append(newElement("li", "forma-feature-more", t("formaMore", { count: cylinders.length - 12 })));
    }
    section.append(list);
    box.append(section);
  }

  const planes = Array.isArray(features.planes) ? features.planes : [];
  if (planes.length) {
    const section = newElement("section", "forma-subsection");
    section.append(newElement("h3", "", t("formaPlanes", { count: planes.length })));
    const list = newElement("ul", "forma-feature-list");
    for (const plane of planes.slice(0, 12)) {
      const item = newElement("li", "forma-feature");
      item.append(newElement("code", "forma-feature-code", String(plane.orientation || "—")));
      item.append(newElement("span", "forma-feature-main", t("formaArea", {
        value: formatMeasure(plane.area, unit, 2),
      })));
      item.append(newElement("span", "forma-feature-meta", [
        t("formaOffset", { value: formatMeasure(plane.offset, unit) }),
        t("formaFacesCount", { count: numberFormat.format(Number(plane.face_count) || 0) }),
      ].join(" · ")));
      list.append(item);
    }
    if (planes.length > 12) {
      list.append(newElement("li", "forma-feature-more", t("formaMore", { count: planes.length - 12 })));
    }
    section.append(list);
    box.append(section);
  }

  if (data.text) {
    const details = newElement("details", "forma-details");
    details.append(newElement("summary", "", t("formaEngineOutput")));
    details.append(newElement("pre", "forma-pre", String(data.text)));
    box.append(details);
  }
}

async function runFeatures() {
  if (state.formaBusy) return;
  const code = els.code.value.trim();
  if (!code) {
    formaStatus(els.formaFeatureStatus, t("error.emptyScript"), "error");
    return;
  }
  setFormaWork(true);
  formaStatus(els.formaFeatureStatus, t("formaWorking"), "pending");
  els.formaFeatureResult.hidden = true;
  els.formaFeatureEmpty.hidden = true;
  try {
    const data = await formaJson("/api/features", {
      code,
      part: els.formaPart.value || undefined,
      ...formaOptions(),
    });
    syncFormaParts(data.parts || [], data.part);
    renderFeatures(data);
    formaStatus(els.formaFeatureStatus, "", "");
  } catch (error) {
    state.formaFeatureData = null;
    els.formaFeatureResult.replaceChildren(newElement(
      "p",
      "forma-error",
      t("formaFeaturesFailed", { error: shortEngineError(error.message) }),
    ));
    els.formaFeatureResult.hidden = false;
    formaStatus(els.formaFeatureStatus, "", "");
  } finally {
    setFormaWork(false);
  }
}

function specFileName() {
  const topic = els.formaSpecTopic.value;
  if (topic) return `forma-spec-${topic}.txt`;
  const dialect = els.formaSpecDialect.value === "compact" ? "compact" : "pipe";
  return els.formaSpecGbnf.checked ? `forma-spec-${dialect}.gbnf` : `forma-spec-${dialect}.txt`;
}

async function loadSpec({ force = false } = {}) {
  syncSpecControls();
  const topic = els.formaSpecTopic.value;
  const dialect = els.formaSpecDialect.value === "compact" ? "compact" : "pipe";
  const gbnf = els.formaSpecGbnf.checked && !topic;
  const key = `${dialect}:${topic}:${gbnf ? "gbnf" : "text"}`;
  if (!force && key === state.formaSpecKey) return;

  state.formaSpecKey = key;
  els.formaSpecReload.disabled = true;
  els.formaSpecText.textContent = t("formaSpecLoading");
  formaStatus(els.formaSpecStatus, t("formaWorking"), "pending");
  try {
    const params = new URLSearchParams();
    if (topic) {
      params.set("topic", topic);
    } else {
      params.set("dialect", dialect);
      if (gbnf) params.set("gbnf", "1");
    }
    const response = await fetch(`/api/spec?${params}`, { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    els.formaSpecText.textContent = await response.text();
    formaStatus(els.formaSpecStatus, "", "");
  } catch (error) {
    state.formaSpecKey = "";
    const message = t("formaSpecFailed", { error: shortEngineError(error.message) });
    els.formaSpecText.textContent = message;
    formaStatus(els.formaSpecStatus, message, "error");
  } finally {
    els.formaSpecReload.disabled = false;
  }
}

function downloadSpec() {
  const text = els.formaSpecText.textContent || "";
  if (!text.trim()) return;
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, specFileName());
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function assetScript(name) {
  return `part = load("${name}")`;
}

async function insertAsset(name) {
  const ok = await applyModelCode(assetScript(name), name, "asset");
  if (ok && els.formaDialog.open) els.formaDialog.close();
}

async function deleteAsset(name) {
  if (!window.confirm(t("formaAssetDeleteConfirm", { name }))) return;
  try {
    const response = await fetch(`/api/assets/${encodeURIComponent(name)}`, {
      method: "DELETE",
      headers: { "x-forma-request": "1" },
    });
    const data = await response.json().catch(() => ({ ok: false, error: t("error.invalidResponse") }));
    if (!response.ok || !data.ok) throw new Error(data.error || `HTTP ${response.status}`);
    if (state.formaImportData?.asset?.name === name) {
      state.formaImportData = null;
      els.formaImportResult.replaceChildren();
      els.formaImportResult.hidden = true;
      els.formaImportEmpty.hidden = false;
    }
    showToast(t("toast.formaAssetDeleted", { name }));
    await loadAssets();
  } catch (error) {
    showToast(t("formaAssetDeleteFailed", { error: shortEngineError(error.message) }), "error", 5200);
  }
}

function renderAssets() {
  if (!els.formaAssets) return;
  if (!state.formaAssets.length) {
    els.formaAssets.replaceChildren(newElement("p", "forma-empty", t("formaAssetEmpty")));
    return;
  }
  const list = newElement("div", "forma-asset-list");
  for (const asset of state.formaAssets) {
    const row = newElement("div", "forma-asset");
    const info = newElement("div", "forma-asset-info");
    info.append(newElement("code", "forma-asset-name", asset.name));
    info.append(newElement("span", "forma-asset-meta", t("formaAssetStored", {
      size: formatBytes(Number(asset.bytes) || 0),
      date: new Date(asset.modified).toLocaleString(localeCode(), {
        dateStyle: "medium",
        timeStyle: "short",
      }),
    })));
    row.append(info);

    const actions = newElement("div", "forma-asset-actions");
    const insert = newElement("button", "mini-btn", t("formaAssetInsert"));
    insert.type = "button";
    insert.addEventListener("click", () => insertAsset(asset.name));
    const copy = newElement("button", "mini-btn", t("copy"));
    copy.type = "button";
    copy.addEventListener("click", () => copyText(assetScript(asset.name), t("toast.scriptCopied")));
    const remove = newElement("button", "mini-btn danger", t("formaAssetDelete"));
    remove.type = "button";
    remove.addEventListener("click", () => deleteAsset(asset.name));
    actions.append(insert, copy, remove);
    row.append(actions);
    list.append(row);
  }
  els.formaAssets.replaceChildren(list);
}

async function loadAssets() {
  if (state.formaLoadingAssets) return;
  state.formaLoadingAssets = true;
  formaStatus(els.formaAssetsStatus, t("formaWorking"), "pending");
  try {
    const response = await fetch("/api/assets", { cache: "no-store" });
    const data = await response.json().catch(() => ({ ok: false, error: t("error.invalidResponse") }));
    if (!response.ok || !data.ok) throw new Error(data.error || `HTTP ${response.status}`);
    state.formaAssets = Array.isArray(data.items) ? data.items : [];
    state.formaAssetsLoaded = true;
    renderAssets();
    formaStatus(els.formaAssetsStatus, "", "");
  } catch (error) {
    state.formaAssets = [];
    state.formaAssetsLoaded = true;
    els.formaAssets.replaceChildren(newElement(
      "p",
      "forma-error",
      t("toast.formaAssetsFailed", { error: shortEngineError(error.message) }),
    ));
    formaStatus(els.formaAssetsStatus, "", "");
  } finally {
    state.formaLoadingAssets = false;
  }
}

function renderImportResult(data) {
  state.formaImportData = data;
  const box = els.formaImportResult;
  box.replaceChildren();
  box.hidden = false;
  els.formaImportEmpty.hidden = true;

  const card = newElement("div", "forma-import");
  const media = newElement("div", "forma-import-media");
  if (data.preview?.png) {
    const image = document.createElement("img");
    image.src = data.preview.png;
    image.alt = t("formaPreview");
    image.loading = "lazy";
    media.append(image);
  }
  card.append(media);

  const body = newElement("div", "forma-import-body");
  body.append(newElement("strong", "", data.asset?.original || data.asset?.name || t("formaImportTitle")));
  body.append(newElement("code", "forma-mono", data.asset?.name || ""));
  const stats = data.stats || {};
  const features = data.features || {};
  body.append(newElement("p", "forma-muted", t("formaStatsSummary", {
    faces: numberFormat.format(Number(stats.faces) || 0),
    verts: numberFormat.format(Number(stats.verts) || 0),
    volume: formatMeasure(stats.volume, normalizeUnit(data.unit || "m"), 3),
  })));
  body.append(newElement("p", "forma-muted", t("formaFeaturesSummary", {
    size: Array.isArray(features.size)
      ? `${features.size.map((value) => decimalFormat.format(Number(value) || 0)).join(" × ")} ${unitLabel(data.unit)}`
      : "—",
    cylinders: numberFormat.format(Array.isArray(features.cylinders) ? features.cylinders.length : 0),
    planes: numberFormat.format(Array.isArray(features.planes) ? features.planes.length : 0),
  })));

  const actions = newElement("div", "forma-import-actions");
  const insert = newElement("button", "primary-btn", t("formaInsert"));
  insert.type = "button";
  insert.addEventListener("click", async () => {
    const ok = await applyModelCode(data.script, data.asset?.original || data.asset?.name || "mesh", "import");
    if (ok && els.formaDialog.open) els.formaDialog.close();
  });
  const copy = newElement("button", "mini-btn", t("formaCopyScript"));
  copy.type = "button";
  copy.addEventListener("click", () => copyText(data.script, t("toast.scriptCopied")));
  actions.append(insert, copy);
  if (data.asset?.name) {
    const remove = newElement("button", "mini-btn danger", t("formaAssetDelete"));
    remove.type = "button";
    remove.addEventListener("click", () => deleteAsset(data.asset.name));
    actions.append(remove);
  }
  body.append(actions);
  card.append(body);
  box.append(card);
}

async function importMesh(file) {
  if (!file || state.formaBusy) return;
  const extension = String(file.name || "").split(".").pop().toLowerCase();
  if (!["glb", "obj", "stl"].includes(extension)) {
    formaStatus(els.formaImportStatus, t("formaImportType"), "error");
    return;
  }
  if (file.size > 16 * 1024 * 1024) {
    formaStatus(els.formaImportStatus, t("formaImportTooLarge"), "error");
    return;
  }

  state.formaBusy = true;
  els.formaDrop.classList.add("busy");
  els.formaDrop.setAttribute("aria-busy", "true");
  formaStatus(els.formaImportStatus, t("formaImporting", { name: file.name }), "pending");
  try {
    const response = await fetch(`/api/import?name=${encodeURIComponent(file.name)}`, {
      method: "POST",
      headers: { "content-type": "application/octet-stream", "x-forma-request": "1" },
      body: file,
    });
    const data = await response.json().catch(() => ({ ok: false, error: t("error.invalidResponse") }));
    if (!response.ok || !data.ok) throw new Error(data.error || `HTTP ${response.status}`);
    renderImportResult(data);
    formaStatus(els.formaImportStatus, t("formaImported", { name: file.name }), "ok");
    showToast(t("formaImported", { name: file.name }));
    await loadAssets();
  } catch (error) {
    formaStatus(els.formaImportStatus, t("formaImportFailed", { error: shortEngineError(error.message) }), "error");
    showToast(t("formaImportFailed", { error: shortEngineError(error.message) }), "error", 5200);
  } finally {
    state.formaBusy = false;
    els.formaDrop.classList.remove("busy");
    els.formaDrop.setAttribute("aria-busy", "false");
  }
}

/* ---------- Events ---------- */

function openEmbedDialog(dialog, frame) {
  if (!dialog || !frame || dialog.open) return;
  frame.src = frame.dataset.src || frame.getAttribute("src") || "";
  dialog.showModal();
  dialog.focus({ preventScroll: true });
}

function applySettingsEmbedHeight() {
  const height = Number(state.settingsEmbedHeight);
  if (!els.settingsFrame || !Number.isFinite(height) || height <= 0) return;
  const max = Math.max(280, window.innerHeight - 112);
  els.settingsFrame.style.height = `${Math.min(Math.max(Math.round(height), 280), max)}px`;
}

function setSettingsEmbedHeight(height) {
  const value = Number(height);
  if (!Number.isFinite(value) || value <= 0) return;
  state.settingsEmbedHeight = value;
  applySettingsEmbedHeight();
}

function postSettingsTab() {
  if (!els.settingsDialog?.open || !els.settingsFrame?.contentWindow) return;
  try {
    els.settingsFrame.contentWindow.postMessage(
      { type: "devill-settings-tab", tab: state.settingsTab },
      window.location.origin,
    );
  } catch {
    // The frame may still be loading; it receives the tab after its load event.
  }
}

function setSettingsEmbedTab(name, { notify = true, focus = false } = {}) {
  const groups = ["general", "chat", "mcp", "forma", "data"];
  const next = groups.includes(name) ? name : "general";
  state.settingsTab = next;
  const buttons = Array.from(document.querySelectorAll("[data-settings-embed-tab]"));
  for (const button of buttons) {
    const active = button.dataset.settingsEmbedTab === next;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
    button.tabIndex = active ? 0 : -1;
  }
  if (notify) postSettingsTab();
  if (focus) buttons.find((button) => button.dataset.settingsEmbedTab === next)?.focus();
}

function closeEmbedDialogs() {
  if (els.galleryDialog.open) els.galleryDialog.close();
  if (els.settingsDialog.open) els.settingsDialog.close();
}

function bindEvents() {
  for (const tab of tabs) {
    tab.addEventListener("click", () => setTab(tab.dataset.tab));
  }

  for (const button of langButtons) {
    button.addEventListener("click", () => {
      if (button.dataset.lang === state.lang) return;
      applyLanguage(button.dataset.lang, { persist: true });
    });
  }

  els.run.addEventListener("click", () => {
    if (state.busy) {
      state.runController?.abort();
      return;
    }
    run();
  });
  for (const control of [els.view, els.size, els.scene]) {
    control.addEventListener("change", () => {
      savePrefs();
      run();
    });
  }

  els.wrapBtn.addEventListener("click", () => applyWrap(!state.wrap, { persist: true }));
  els.findBtn.addEventListener("click", () => {
    if (els.findBar.hidden) openFind();
    else closeFind();
  });
  els.findClose.addEventListener("click", () => closeFind());
  els.findPrev.addEventListener("click", () => stepFind(-1));
  els.findNext.addEventListener("click", () => stepFind(1));
  els.replaceOne.addEventListener("click", replaceFindMatch);
  els.replaceAll.addEventListener("click", replaceAllFind);
  els.findInput.addEventListener("input", () => {
    state.findIndex = 0;
    collectFindMatches();
    updateFindUi();
  });
  els.findInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      stepFind(event.shiftKey ? -1 : 1);
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeFind();
    }
  });
  els.replaceInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      replaceFindMatch();
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeFind();
    }
  });
  els.editorRef.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-snippet]");
    if (button) insertSnippet(button.dataset.snippet);
  });

  els.code.addEventListener("input", handleEditorInput);
  els.code.addEventListener("scroll", () => {
    els.lineNumbers.scrollTop = els.code.scrollTop;
  });
  els.code.addEventListener("keydown", (event) => {
    if (event.key === "Tab") {
      event.preventDefault();
      insertTab();
    }
  });

  window.addEventListener("keydown", (event) => {
    if (document.body.classList.contains("chat-mode")) {
      if (event.key === "Escape") toggleExport(false);
      return;
    }
    const modifier = event.ctrlKey || event.metaKey;
    if (modifier && event.key.toLowerCase() === "f") {
      event.preventDefault();
      openFind();
      return;
    }
    if (modifier && event.key.toLowerCase() === "h") {
      event.preventDefault();
      openFind({ replace: true });
      return;
    }
    if (event.key === "Escape" && !els.findBar.hidden) {
      event.preventDefault();
      closeFind();
      return;
    }
    if (modifier && event.key === "Enter") {
      event.preventDefault();
      run();
    }
    if (modifier && event.key.toLowerCase() === "s") {
      event.preventDefault();
      saveScript();
    }
    if (event.key === "Escape") toggleExport(false);
  });

  els.openBtn.addEventListener("click", () => els.fileInput.click());
  els.fileInput.addEventListener("change", () => {
    openScript(els.fileInput.files?.[0]);
    els.fileInput.value = "";
  });
  els.saveBtn.addEventListener("click", saveScript);
  els.copyBtn.addEventListener("click", () => copyText(els.code.value, t("toast.scriptCopied")));
  els.newBtn.addEventListener("click", () => {
    if (!window.confirm(t("confirm.newScript"))) return;
    els.code.value = TEMPLATE;
    state.activeExample = null;
    updateEditorMeta();
    highlightExample();
    persist();
    run();
  });

  els.dropZone.addEventListener("dragenter", (event) => {
    event.preventDefault();
    els.dropZone.classList.add("dragover");
    els.dropHint.hidden = false;
  });
  els.dropZone.addEventListener("dragover", (event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  });
  els.dropZone.addEventListener("dragleave", (event) => {
    if (els.dropZone.contains(event.relatedTarget)) return;
    els.dropZone.classList.remove("dragover");
    els.dropHint.hidden = true;
  });
  els.dropZone.addEventListener("drop", (event) => {
    event.preventDefault();
    els.dropZone.classList.remove("dragover");
    els.dropHint.hidden = true;
    openScript(event.dataTransfer.files?.[0]);
  });

  els.exportBtn.addEventListener("click", () => toggleExport());
  els.exportBtn.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    if (els.exportMenu.hidden) toggleExport(true, { focus: true });
  });
  els.exportMenu.addEventListener("keydown", (event) => {
    const items = exportMenuItems();
    if (!items.length) return;
    const index = items.indexOf(document.activeElement);
    const focusAt = (next) => {
      event.preventDefault();
      items[(next + items.length) % items.length].focus();
    };
    if (event.key === "ArrowDown") focusAt(index + 1);
    else if (event.key === "ArrowUp") focusAt(index < 0 ? items.length - 1 : index - 1);
    else if (event.key === "Home") focusAt(0);
    else if (event.key === "End") focusAt(items.length - 1);
    else if (event.key === "Escape") {
      event.preventDefault();
      toggleExport(false);
      els.exportBtn.focus();
    } else if (event.key === "Tab") {
      toggleExport(false);
    }
  });
  els.exportMenu.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-format]");
    if (button) handleExport(button.dataset.format);
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".export-wrap")) toggleExport(false);
  });

  els.assemblyBtn.addEventListener("click", showAssembly);

  els.examplesBtn.addEventListener("click", () => {
    if (!els.examplesDialog.open) els.examplesDialog.showModal();
  });
  els.examplesClose.addEventListener("click", () => els.examplesDialog.close());
  els.examplesDialog.addEventListener("click", (event) => {
    if (event.target === els.examplesDialog) els.examplesDialog.close();
  });
  els.replaceAccept.addEventListener("click", () => settleReplace(true));
  els.replaceCancel.addEventListener("click", () => settleReplace(false));
  els.replaceDialog.addEventListener("click", (event) => {
    if (event.target === els.replaceDialog) settleReplace(false);
  });
  els.replaceDialog.addEventListener("close", () => {
    if (state.replaceResolve) settleReplace(false);
  });

  els.formaBtn.addEventListener("click", openFormaDialog);
  els.formaClose.addEventListener("click", () => els.formaDialog.close());
  els.formaDialog.addEventListener("click", (event) => {
    if (event.target === els.formaDialog) els.formaDialog.close();
  });
  for (const tab of formaTabs) {
    tab.addEventListener("click", () => setFormaTab(tab.dataset.formaTab));
    tab.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const index = formaTabs.indexOf(tab);
      const target = event.key === "Home"
        ? formaTabs[0]
        : event.key === "End"
          ? formaTabs[formaTabs.length - 1]
          : formaTabs[(index + (event.key === "ArrowRight" ? 1 : -1) + formaTabs.length) % formaTabs.length];
      if (target) setFormaTab(target.dataset.formaTab, { focus: true });
    });
  }
  for (const control of [els.formaUnit, els.formaDialect, els.formaStrict]) {
    control.addEventListener("change", savePrefs);
  }
  els.formaCheck.addEventListener("click", runDiagnose);
  els.formaFeatures.addEventListener("click", runFeatures);
  els.formaSpecDialect.addEventListener("change", () => loadSpec({ force: true }));
  els.formaSpecTopic.addEventListener("change", () => loadSpec({ force: true }));
  els.formaSpecGbnf.addEventListener("change", () => loadSpec({ force: true }));
  els.formaSpecReload.addEventListener("click", () => loadSpec({ force: true }));
  els.formaSpecCopy.addEventListener("click", () => {
    copyText(els.formaSpecText.textContent, t("toast.formaSpecCopied"));
  });
  els.formaSpecDownload.addEventListener("click", downloadSpec);
  els.formaAssetsReload.addEventListener("click", loadAssets);
  els.formaDrop.addEventListener("click", () => els.formaFile.click());
  els.formaDrop.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    els.formaFile.click();
  });
  els.formaDrop.addEventListener("dragenter", (event) => {
    event.preventDefault();
    els.formaDrop.classList.add("dragover");
  });
  els.formaDrop.addEventListener("dragover", (event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  });
  els.formaDrop.addEventListener("dragleave", (event) => {
    if (els.formaDrop.contains(event.relatedTarget)) return;
    els.formaDrop.classList.remove("dragover");
  });
  els.formaDrop.addEventListener("drop", (event) => {
    event.preventDefault();
    els.formaDrop.classList.remove("dragover");
    importMesh(event.dataTransfer.files?.[0]);
  });
  els.formaFile.addEventListener("change", () => {
    const file = els.formaFile.files?.[0];
    els.formaFile.value = "";
    importMesh(file);
  });

  for (const item of [
    { trigger: els.galleryLink, dialog: els.galleryDialog, frame: els.galleryFrame },
    { trigger: els.settingsLink, dialog: els.settingsDialog, frame: els.settingsFrame },
  ]) {
    item.trigger.addEventListener("click", (event) => {
      event.preventDefault();
      if (item.dialog === els.settingsDialog) setSettingsEmbedTab("general", { notify: false });
      openEmbedDialog(item.dialog, item.frame);
    });
    item.dialog.querySelector("[data-embed-close]").addEventListener("click", () => item.dialog.close());
    item.dialog.addEventListener("click", (event) => {
      if (event.target === item.dialog) item.dialog.close();
    });
  }

  els.settingsFrame.addEventListener("load", postSettingsTab);

  const embedTabs = Array.from(document.querySelectorAll("[data-settings-embed-tab]"));
  for (const tab of embedTabs) {
    tab.addEventListener("click", () => setSettingsEmbedTab(tab.dataset.settingsEmbedTab));
    tab.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const index = embedTabs.indexOf(tab);
      const target = event.key === "Home"
        ? embedTabs[0]
        : event.key === "End"
          ? embedTabs[embedTabs.length - 1]
          : embedTabs[(index + (event.key === "ArrowRight" ? 1 : -1) + embedTabs.length) % embedTabs.length];
      if (!target) return;
      setSettingsEmbedTab(target.dataset.settingsEmbedTab);
      target.focus();
    });
  }

  window.addEventListener("message", (event) => {
    if (event.origin !== window.location.origin || !event.data) return;
    if (
      event.data.type === "devill-embed-size"
      && event.data.page === "settings"
      && event.source === els.settingsFrame.contentWindow
    ) {
      setSettingsEmbedHeight(event.data.height);
      return;
    }
    if (event.data.type === "devill-open-gallery-item") {
      if (event.source !== els.galleryFrame.contentWindow) return;
      if (typeof event.data.code !== "string" || !event.data.code.trim()) return;
      const name =
        typeof event.data.name === "string" && event.data.name.trim()
          ? event.data.name.trim().slice(0, 120)
          : t("galleryTitle");
      applyModelCode(event.data.code, name, "gallery");
      return;
    }
    if (event.data.type === "devill-embed-close") {
      closeEmbedDialogs();
      return;
    }
    if (event.data.type === "devill-embed-open") {
      if (event.data.page === "gallery") {
        if (els.settingsDialog.open) els.settingsDialog.close();
        openEmbedDialog(els.galleryDialog, els.galleryFrame);
      } else if (event.data.page === "settings") {
        if (els.galleryDialog.open) els.galleryDialog.close();
        setSettingsEmbedTab("general", { notify: false });
        openEmbedDialog(els.settingsDialog, els.settingsFrame);
      }
      return;
    }
    if (event.data.type === "devill-embed-focus" && typeof event.data.part === "string") {
      if (els.settingsDialog.open) els.settingsDialog.close();
      const part = event.data.part;
      if (state.observation?.parts?.[part] && state.files && state.lastRunCode) {
        isolatePart(part);
      } else if (state.observation) {
        showToast(t("toast.isolateMissing", { part }), "info");
      } else {
        state.pendingPart = part;
        run();
      }
    }
  });

  els.resetView.addEventListener("click", resetView);
  els.autoRotate.addEventListener("click", toggleAutoRotate);
  els.fullscreen.addEventListener("click", toggleFullscreen);

  els.zoomOut.addEventListener("click", () => zoomImage(-0.25));
  els.zoomIn.addEventListener("click", () => zoomImage(0.25));
  els.zoomReset.addEventListener("click", resetImageZoom);
  els.stage.addEventListener("wheel", handleImageWheel, { passive: false });
  for (const image of [els.render, els.blueprint]) {
    image.addEventListener("pointerdown", startImagePan);
    image.addEventListener("pointermove", moveImagePan);
    image.addEventListener("pointerup", endImagePan);
    image.addEventListener("pointercancel", endImagePan);
    image.addEventListener("dblclick", () => {
      if (activeImage() === image) resetImageZoom();
    });
  }

  document.addEventListener("fullscreenchange", syncFullscreenButton);
  window.addEventListener("resize", applySettingsEmbedHeight);
  els.viewer.addEventListener("load", () => {
    applyViewerMaterial();
    applyViewCamera();
  });

  els.viewer.addEventListener("error", () => showToast(t("toast.viewerFailed"), "error"));

  window.addEventListener("pagehide", flushPersist);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushPersist();
  });
}

/* ---------- Chat bridge ---------- */

async function applyChatScript(code) {
  if (typeof code !== "string" || !code.trim()) return false;

  let check;
  try {
    check = await validateScript(code);
  } catch (error) {
    showToast(t("toast.validateFailed", { error: shortEngineError(error.message) }), "error", 5200);
    return false;
  }
  if (!check.ok) {
    const error = shortEngineError(check.error) || t("error.invalidResponse");
    showToast(
      t(state.observation ? "toast.chatInvalidKept" : "toast.chatInvalid", { error }),
      "error",
      7000,
    );
    return false;
  }

  try {
    if (els.code.value === code && state.lastRunCode === code && state.observation) {
      showToast(t("toast.chatApplied"), "ok", 3200);
      return true;
    }
    const previousCode = els.code.value;
    const previousExample = state.activeExample;
    els.code.value = code;
    state.activeExample = null;
    state.pendingPart = null;
    updateEditorMeta();
    highlightExample();
    persist();
    const deadline = Date.now() + 60_000;
    while (state.busy) {
      if (Date.now() > deadline) {
        showToast(t("toast.chatApplyBusy"), "error", 4600);
        return false;
      }
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    const result = await run();
    if (result === "ok") {
      showToast(t("toast.chatApplied"), "ok", 3800);
      return true;
    }
    els.code.value = previousCode;
    state.activeExample = previousExample;
    state.unit = formaOptions().unit || detectModelUnit(previousCode);
    updateEditorMeta();
    highlightExample();
    persist();
    clearError();
    setStatus("ok", "ready");
    return false;
  } catch (error) {
    showToast(t("toast.chatApplyFailed", { error: error.message }), "error", 4600);
    return false;
  }
}

function setupChatBridge() {
  let channelReady = false;
  if ("BroadcastChannel" in window) {
    try {
      const channel = new BroadcastChannel("devill-studio");
      channel.addEventListener("message", (event) => {
        const data = event.data;
        if (data && data.type === "apply-script") applyChatScript(data.code);
      });
      channelReady = true;
    } catch {
      channelReady = false;
    }
  }
  if (!channelReady) {
    window.addEventListener("storage", (event) => {
      if (event.key !== "devill-studio-apply-v1" || !event.newValue) return;
      try {
        const data = JSON.parse(event.newValue);
        if (data && typeof data.code === "string") applyChatScript(data.code);
      } catch {
        // Ignore malformed payloads.
      }
    });
  }
}

window.devillStudio = {
  getCode: () => els.code.value,
  applyChatScript,
  showToast,
  getLanguage: () => state.lang,
};

/* ---------- Init ---------- */

async function recoverSavedScript() {
  let lastGood = "";
  try {
    lastGood = localStorage.getItem(STORAGE_LAST_GOOD) || "";
  } catch {
    lastGood = "";
  }
  const current = els.code.value.trim();
  const fallback = state.examples[0]?.code || FALLBACK_EXAMPLE.code;
  const useLast = Boolean(lastGood.trim() && lastGood.trim() !== current);
  els.code.value = useLast ? lastGood : fallback;
  state.activeExample = state.examples.find((example) => example.code === els.code.value)?.key || null;
  updateEditorMeta();
  highlightExample();
  persist();
  showToast(t(useLast ? "toast.scriptRestored" : "toast.scriptReset"), useLast ? "info" : "error", 5600);
}

function consumeGalleryHandoff({ notify = true } = {}) {
  let payload = null;
  try {
    payload = JSON.parse(localStorage.getItem(STORAGE_HANDOFF) || "null");
    localStorage.removeItem(STORAGE_HANDOFF);
  } catch {
    payload = null;
  }
  if (!notify || !payload || typeof payload.name !== "string" || !payload.name.trim()) return;
  const name = payload.name.trim().slice(0, 120);
  if (payload.backup) {
    showToast(t("toast.galleryOpened", { name }), "info", 9000, {
      label: t("toast.undo"),
      onClick: () => restoreBackup(),
    });
  } else {
    showToast(t("toast.galleryOpened", { name }), "info", 4200);
  }
}

async function init() {
  bindEvents();
  applyViewerEnvironment();
  setupChatBridge();
  loadPrefs();
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    els.viewer.removeAttribute("auto-rotate");
  }
  applyWrap(state.wrap);
  applyLanguage(state.lang);

  try {
    state.pendingPart = localStorage.getItem(STORAGE_FOCUS);
  } catch {
    state.pendingPart = null;
  }

  await loadExamples();

  let saved = null;
  try {
    saved = localStorage.getItem(STORAGE_CODE);
  } catch {
    saved = null;
  }

  if (saved) {
    els.code.value = saved;
    const savedKey = localStorage.getItem(STORAGE_EXAMPLE);
    const match = state.examples.find((example) => example.key === savedKey && example.code === saved);
    state.activeExample = match ? match.key : null;
  } else if (state.examples[0]) {
    els.code.value = state.examples[0].code;
    state.activeExample = state.examples[0].key;
    persist();
  } else {
    els.code.value = FALLBACK_EXAMPLE.code;
  }

  updateEditorMeta();
  highlightExample();
  state.unit = detectModelUnit(els.code.value);
  setEmpty(true);
  updateScope();
  updateStats();
  updateDetails();
  checkHealth();

  if (els.code.value.trim()) {
    const result = await run();
    if (result === "invalid") {
      await recoverSavedScript();
      await run();
      consumeGalleryHandoff({ notify: false });
    } else {
      consumeGalleryHandoff({ notify: result === "ok" });
    }
  } else {
    setStatus("ok", "ready");
    consumeGalleryHandoff({ notify: false });
  }
}

init();
