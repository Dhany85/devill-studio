const $ = (id) => document.getElementById(id);

const els = {
  view: $("view"),
  size: $("size"),
  scene: $("scene"),
  sceneLoading: $("sceneLoading"),
  sceneContent: $("sceneContent"),
  sceneEmpty: $("sceneEmpty"),
  sceneModel: $("sceneModel"),
  sceneDate: $("sceneDate"),
  sceneStats: $("sceneStats"),
  sceneParts: $("sceneParts"),
  refreshIntegrations: $("refreshIntegrations"),
  mcpVersion: $("mcpVersion"),
  mcpStatus: $("mcpStatus"),
  mcpStatusText: $("mcpStatusText"),
  mcpMode: $("mcpMode"),
  mcpTest: $("mcpTest"),
  mcpCopy: $("mcpCopy"),
  mcpCommand: $("mcpCommand"),
  mcpTestResult: $("mcpTestResult"),
  agentsCount: $("agentsCount"),
  agentsLoading: $("agentsLoading"),
  agentsGrid: $("agentsGrid"),
  agentsEmpty: $("agentsEmpty"),
  genericSnippet: $("genericSnippet"),
  genericCopy: $("genericCopy"),
  chatStatus: $("chatStatus"),
  chatStatusText: $("chatStatusText"),
  chatBackend: $("chatBackend"),
  chatPermission: $("chatPermission"),
  chatModel: $("chatModel"),
  chatAgent: $("chatAgent"),
  chatDirectBase: $("chatDirectBase"),
  chatDirectModel: $("chatDirectModel"),
  chatModelPresets: $("chatModelPresets"),
  chatProviderTabs: $("chatProviderTabs"),
  chatProviderNote: $("chatProviderNote"),
  chatProviderKeyLink: $("chatProviderKeyLink"),
  chatTestProvider: $("chatTestProvider"),
  chatAccounts: $("chatAccounts"),
  chatAccountsRefresh: $("chatAccountsRefresh"),
  chatDirectKey: $("chatDirectKey"),
  chatDirectSystem: $("chatDirectSystem"),
  chatClearKey: $("chatClearKey"),
  chatKeyHint: $("chatKeyHint"),
  chatSave: $("chatSave"),
  chatRefresh: $("chatRefresh"),
  engineStatus: $("engineStatus"),
  engineStatusText: $("engineStatusText"),
  engineCurrent: $("engineCurrent"),
  engineSource: $("engineSource"),
  engineLatest: $("engineLatest"),
  engineChecked: $("engineChecked"),
  engineNote: $("engineNote"),
  engineProgress: $("engineProgress"),
  engineProgressPhase: $("engineProgressPhase"),
  engineProgressPercent: $("engineProgressPercent"),
  engineProgressTrack: $("engineProgressTrack"),
  engineProgressBar: $("engineProgressBar"),
  engineProgressDetail: $("engineProgressDetail"),
  engineCheck: $("engineCheck"),
  engineInstall: $("engineInstall"),
  engineUpdate: $("engineUpdate"),
  galleryCountText: $("galleryCountText"),
  dataScript: $("dataScript"),
  dataStorage: $("dataStorage"),
  dataPrefs: $("dataPrefs"),
  clearGallery: $("clearGallery"),
  clearScript: $("clearScript"),
  resetPrefs: $("resetPrefs"),
  toast: $("toast"),
};

const langButtons = Array.from(document.querySelectorAll(".lang-btn"));
const STORAGE_PREFS = "devill-studio-prefs-v1";
const STORAGE_CODE = "devill-studio-code-v1";
const STORAGE_EXAMPLE = "devill-studio-example-v1";
const STORAGE_FOCUS = "devill-studio-focus-part-v1";
const STORAGE_MCP = "devill-studio-mcp-v1";

const TRANSLATIONS = window.I18N.create({
  en: {
    "document.title": "Devill Studio — Settings",
    "document.description": "Local preferences and storage for Devill Studio.",
    brandTagline: "Workspace settings",
    settingsLead: "Set the default render options and manage the local Devill Studio data.",
    sceneEyebrow: "Scene",
    sceneTitle: "Current scene",
    sceneLead: "Parts from the latest render. Click a part to isolate it in the studio.",
    latestRender: "Latest render",
    sceneEmptyHint: "Run a model in the studio to see its parts here.",
    isolatePartTitle: "Isolate {name} in the studio",
    scenePartsEmpty: "This render has no parts.",
    integrationsEyebrow: "Integrations",
    integrationsTitle: "MCP & AI agents",
    integrationsLead: "Connect Forma to AI tools installed on this device, or copy the MCP config for any other client.",
    refresh: "Refresh detection",
    mcpEyebrow: "Forma MCP",
    mcpLead: "Local stdio server with 4 tools: eval, inspect, tx, export.",
    mcpChecking: "Checking…",
    mcpReady: "Ready",
    mcpOffline: "Offline",
    mcpTesting: "Testing…",
    mcpMode: "Connection",
    mcpModeLocal: "Project engine (local)",
    mcpModeNpx: "npm package (npx)",
    mcpTest: "Test connection",
    mcpCopy: "Copy config",
    mcpCopied: "MCP config copied",
    mcpTestResult: "{count} tools · {ms} ms",
    mcpTestFailed: "MCP test failed: {error}",
    mcpHint: "Local mode runs forma/bin/forma-mcp.mjs with the bundled engine. npx downloads the published forma-3d package.",
    agentsEyebrow: "Detected",
    agentsTitle: "AI tools on this device",
    agentsCount: "{count} detected",
    agentsCountOne: "1 detected",
    agentsLoading: "Scanning installed apps and config files…",
    agentsEmpty: "No supported AI tools detected. Use the generic config below.",
    agentsFailed: "Could not detect installed AI tools: {error}",
    agentCli: "CLI",
    agentDesktop: "App",
    agentBoth: "CLI + App",
    agentConfigOnly: "Config",
    agentActive: "Forma MCP active",
    agentInactive: "Not registered",
    agentInvalid: "Config invalid",
    agentAdd: "Add to client",
    agentUpdate: "Update",
    agentRemove: "Remove",
    agentCopy: "Copy config",
    agentInstalled: "Forma MCP added to {name}.",
    agentRemoved: "Forma MCP removed from {name}.",
    agentModeLocal: "local",
    agentModeNpx: "npx",
    agentModeCustom: "custom",
    agentRestartHint: "Restart the client to load the server.",
    clipboardFailed: "Clipboard is unavailable.",
    confirmInstall: "Add the Forma MCP server to {name}? A backup of its config is created first.",
    confirmRemove: "Remove the Forma MCP server from {name}? A backup of its config is created first.",
    genericTitle: "Other MCP client",
    genericHint: "Paste this into any MCP-compatible client.",
    genericCopy: "Copy JSON",
    chatTitle: "Chat & AI agent",
    chatLead: "Choose the default chat backend, model, and how much the assistant may do on its own.",
    chatChecking: "Checking…",
    chatReady: "OpenCode {version}",
    chatMissing: "OpenCode missing",
    chatDirectReady: "Direct API ready",
    chatDirectMissing: "Direct API not configured",
    chatBackend: "Default backend",
    chatBackendHint: "OpenCode uses your local AI agent. Direct API calls any OpenAI-compatible endpoint.",
    chatBackendOpencode: "OpenCode",
    chatBackendDirect: "Direct API",
    chatPermission: "Action permission",
    chatPermissionHint: "Automatic applies and runs Forma code without asking. Ask first confirms each apply; Code only disables Apply and tools.",
    chatPermissionAuto: "Automatic",
    chatPermissionConfirm: "Ask first",
    chatPermissionCode: "Code only",
    chatModel: "OpenCode model",
    chatAgent: "OpenCode agent",
    chatDirectEyebrow: "Direct API",
    chatDirectTitle: "OpenAI-compatible endpoint",
    chatProvidersEyebrow: "AI providers",
    chatProvidersTitle: "Direct API credentials",
    chatProvidersHint: "Pick a provider, paste its official API key, then test the connection. Keys are stored encrypted on the server and never sent back to the browser.",
    chatProviderCustom: "OpenAI-compatible",
    chatProtocolOpenAI: "OpenAI-compatible (/chat/completions)",
    chatProtocolAnthropic: "Anthropic Messages API (/v1/messages)",
    chatCustomNote: "Fill in the Base URL and model manually.",
    chatTestProvider: "Test connection",
    chatGetKey: "Get an API key",
    chatTesting: "Testing…",
    chatTestOk: "Connected to {provider} · {model}",
    chatTestFailed: "Connection failed: {error}",
    chatTestMissing: "Save the API key before testing.",
    chatAccountsEyebrow: "Official accounts",
    chatAccountsTitle: "OAuth login through the CLI",
    chatAccountsHint: "Login uses the official CLI installed on this device. Forma only reads account status; OAuth tokens are never copied into the app.",
    chatAccountAvailable: "Installed",
    chatAccountMissing: "Not found",
    chatAccountLogin: "Open login",
    chatAccountRefresh: "Refresh status",
    chatAccountLoggedIn: "Signed in",
    chatAccountNotLoggedIn: "Not signed in",
    chatAccountAntigravity: "Antigravity",
    chatAntigravityNote: "Antigravity has no public OAuth/API for chat. Use the Forma MCP integration instead.",
    chatAccountsEmpty: "No official CLI detected.",
    chatLoginOpening: "Opening the official login in a terminal…",
    chatLoginFailed: "Could not open login: {error}",
    chatClearKeyConfirm: "Remove the saved API key for {provider}?",
    chatBaseUrl: "Base URL",
    chatDirectModel: "Model",
    chatApiKey: "API key",
    chatApiKeyPlaceholder: "Paste a key to replace the saved one",
    chatSystem: "Extra system prompt",
    chatSystemPlaceholder: "Optional instructions for the assistant.",
    chatClearKey: "Remove the saved API key",
    chatSave: "Save chat settings",
    chatRefresh: "Reload models",
    chatOpenButton: "Open chat",
    chatNote: "Stored on this machine only. The API key is never sent back to the browser.",
    chatSaved: "Chat settings saved",
    chatSaveFailed: "Could not save chat settings: {error}",
    chatLoadFailed: "Could not load chat settings: {error}",
    chatKeySaved: "Saved key: {hint}",
    chatKeyNone: "No API key saved",
    chatModelsEmpty: "No OpenCode models",
    chatAgentsEmpty: "No OpenCode agents",
    chatReloaded: "Models and agents reloaded",
    chatReloadFailed: "Could not reload models: {error}",
    part: "part",
    parts: "parts",
    face: "face",
    faces: "faces",
    vert: "vertex",
    verts: "vertices",
    volume: "m³",
    watertight: "watertight",
    defaultsEyebrow: "Render defaults",
    defaultsTitle: "Render defaults",
    defaultsLead: "Applied whenever the studio opens or a new model runs.",
    defaultView: "Default view",
    defaultViewHint: "Starting camera for every render.",
    defaultSize: "Render size",
    defaultSizeHint: "PNG resolution produced by the engine.",
    showAllParts: "Show all parts",
    showAllPartsHint: "Render every part instead of only the isolated one.",
    autosaveHint: "Changes are saved immediately in this browser.",
    dataGalleryTitle: "Gallery",
    dataGalleryLead: "Saved render previews and 3D files.",
    dataLocalTitle: "Local data",
    dataLocalLead: "What this browser keeps for the studio.",
    outputFolder: "Output folder",
    dataScriptLabel: "Editor script",
    dataStorageLabel: "Browser data",
    dataPrefsLabel: "Render preferences",
    dataScriptSaved: "Saved",
    dataScriptEmpty: "Not saved",
    dataPrefsSummary: "{view} · {size} px",
    gallerySaved: "Saved gallery results",
    openGallery: "Open gallery",
    clearGallery: "Clear gallery",
    clearScript: "Delete saved script",
    resetPrefs: "Reset preferences",
    dataNote: "These actions cannot be undone.",
    engineEyebrow: "Official GitHub release",
    engineTitle: "Forma engine",
    engineLead: "The local engine installed from the official Forma GitHub releases.",
    engineChecking: "Checking the latest GitHub release...",
    engineInstalledVersion: "Installed",
    engineLatestVersion: "Latest release",
    engineSourceChecking: "Checking the project engine...",
    engineSourceProject: "Installed in the project",
    engineSourceMissing: "Not installed in the project folder",
    engineNotChecked: "Not checked yet",
    engineCheck: "Check GitHub for updates",
    engineInstall: "Install Forma",
    engineUpdate: "Update Forma",
    engineAutoNote: "Updates are checked automatically from the official GitHub releases. A backup is created before any engine files are replaced.",
    engineUpToDate: "Forma already uses the latest GitHub release.",
    engineUpdateAvailable: "Forma v{version} is available on GitHub.",
    engineMissing: "Forma is not installed. Install it from the official GitHub release.",
    engineMissingBadge: "Not installed",
    engineCheckFailed: "Could not check for updates: {error}",
    engineCheckedAt: "Checked {time}",
    engineInstallConfirm: "Install Forma v{version} from the official GitHub release?",
    engineInstallConfirmUnknown: "Install Forma from the official GitHub release? The latest version is checked automatically.",
    engineUpdateConfirm: "Update Forma from v{current} to v{version} from the official GitHub release? The current engine is backed up first.",
    engineReady: "v{version} ready",
    engineInstalling: "Installing Forma...",
    engineUpdating: "Updating Forma...",
    enginePhaseCheck: "Checking the official GitHub release...",
    enginePhaseDownload: "Downloading Forma...",
    enginePhaseExtract: "Extracting the release package...",
    enginePhaseVerify: "Verifying the engine package...",
    enginePhaseBackup: "Backing up the current engine...",
    enginePhaseInstall: "Installing engine files...",
    enginePhaseDone: "Finalizing...",
    engineProgressDetail: "{received} of {total}",
    engineProgressReceived: "{received} downloaded",
    engineProgressSpeed: "{speed}/s",
    engineProgressEta: "{time} left",
    engineDurationSeconds: "{seconds}s",
    engineDurationMinutes: "{minutes}m {seconds}s",
    engineProgressWait: "Keep this page open until the process finishes.",
    engineProgressInstallLabel: "Forma installation progress",
    engineProgressUpdateLabel: "Forma update progress",
    engineInstalledToast: "Forma v{version} installed from GitHub.",
    engineUpdatedToast: "Forma updated to v{version} from GitHub.",
    engineInstallFailed: "Could not install Forma: {error}",
    engineActionFailed: "Could not update Forma: {error}",
    engineRestartHint: "Restart Devill Studio to load the new engine version.",
    engineRestartRequired: "Restart required",
    engineGithubSource: "Official source: github.com/wrong-nebula/forma",
    engineSourceLabel: "Release source",
    engineUpdateFound: "Forma v{version} is available. Open Settings → Forma to update from GitHub.",
    engineInstallFound: "Forma is not installed. Open Settings → Forma to install it from GitHub.",
    confirmClearGallery: "Delete every saved gallery result? This cannot be undone.",
    confirmClearScript: "Delete the autosaved script? The editor will use a starter model next time it opens.",
    confirmResetPrefs: "Reset the render preferences to their defaults?",
    galleryCleared: "Gallery cleared",
    scriptCleared: "Saved script deleted",
    prefsReset: "Preferences reset",
    settingsSaved: "Preferences saved",
    actionFailed: "Failed: {error}",
    statusFailed: "Could not read the server status: {error}",
  },
  id: {
    "document.title": "Devill Studio — Pengaturan",
    "document.description": "Preferensi lokal dan penyimpanan Devill Studio.",
    brandTagline: "Pengaturan ruang kerja",
    settingsLead: "Atur render standar dan kelola data lokal Devill Studio.",
    sceneEyebrow: "Scene",
    sceneTitle: "Scene saat ini",
    sceneLead: "Part dari render terakhir. Klik part untuk mengisolasinya di studio.",
    latestRender: "Render terakhir",
    sceneEmptyHint: "Jalankan model di studio untuk melihat part-nya di sini.",
    isolatePartTitle: "Isolasi {name} di studio",
    scenePartsEmpty: "Render ini tidak memiliki part.",
    integrationsEyebrow: "Integrasi",
    integrationsTitle: "MCP & agen AI",
    integrationsLead: "Hubungkan Forma ke alat AI yang terpasang di perangkat ini, atau salin konfigurasi MCP untuk klien lain.",
    refresh: "Pindai ulang",
    mcpEyebrow: "Forma MCP",
    mcpLead: "Server stdio lokal dengan 4 tool: eval, inspect, tx, export.",
    mcpChecking: "Memeriksa…",
    mcpReady: "Siap",
    mcpOffline: "Offline",
    mcpTesting: "Menguji…",
    mcpMode: "Koneksi",
    mcpModeLocal: "Engine proyek (lokal)",
    mcpModeNpx: "Paket npm (npx)",
    mcpTest: "Uji koneksi",
    mcpCopy: "Salin konfigurasi",
    mcpCopied: "Konfigurasi MCP disalin",
    mcpTestResult: "{count} tool · {ms} ms",
    mcpTestFailed: "Uji MCP gagal: {error}",
    mcpHint: "Mode lokal menjalankan forma/bin/forma-mcp.mjs dengan engine bawaan. npx mengunduh paket forma-3d yang dipublikasikan.",
    agentsEyebrow: "Terdeteksi",
    agentsTitle: "Alat AI di perangkat ini",
    agentsCount: "{count} terdeteksi",
    agentsCountOne: "1 terdeteksi",
    agentsLoading: "Memindai aplikasi dan file konfigurasi…",
    agentsEmpty: "Tidak ada alat AI yang didukung. Gunakan konfigurasi generik di bawah.",
    agentsFailed: "Gagal mendeteksi alat AI: {error}",
    agentCli: "CLI",
    agentDesktop: "Aplikasi",
    agentBoth: "CLI + Aplikasi",
    agentConfigOnly: "Konfigurasi",
    agentActive: "MCP Forma aktif",
    agentInactive: "Belum terdaftar",
    agentInvalid: "Konfigurasi tidak valid",
    agentAdd: "Tambahkan",
    agentUpdate: "Perbarui",
    agentRemove: "Hapus",
    agentCopy: "Salin konfigurasi",
    agentInstalled: "MCP Forma ditambahkan ke {name}.",
    agentRemoved: "MCP Forma dihapus dari {name}.",
    agentModeLocal: "lokal",
    agentModeNpx: "npx",
    agentModeCustom: "kustom",
    agentRestartHint: "Restart klien untuk memuat server.",
    clipboardFailed: "Clipboard tidak tersedia.",
    confirmInstall: "Tambahkan server MCP Forma ke {name}? Cadangan konfigurasi dibuat terlebih dahulu.",
    confirmRemove: "Hapus server MCP Forma dari {name}? Cadangan konfigurasi dibuat terlebih dahulu.",
    genericTitle: "Klien MCP lainnya",
    genericHint: "Tempel konfigurasi ini ke klien yang kompatibel MCP.",
    genericCopy: "Salin JSON",
    chatTitle: "Chat & agen AI",
    chatLead: "Pilih backend chat default, model, dan seberapa jauh asisten boleh bertindak sendiri.",
    chatChecking: "Memeriksa…",
    chatReady: "OpenCode {version}",
    chatMissing: "OpenCode tidak ditemukan",
    chatDirectReady: "API langsung siap",
    chatDirectMissing: "API langsung belum diatur",
    chatBackend: "Backend standar",
    chatBackendHint: "OpenCode memakai agen AI lokal Anda. API langsung memanggil endpoint yang kompatibel OpenAI.",
    chatBackendOpencode: "OpenCode",
    chatBackendDirect: "API langsung",
    chatPermission: "Izin tindakan",
    chatPermissionHint: "Otomatis menerapkan dan menjalankan kode Forma tanpa bertanya. Tanya dulu mengonfirmasi setiap penerapan; Kode saja menonaktifkan Apply dan tool.",
    chatPermissionAuto: "Otomatis",
    chatPermissionConfirm: "Tanya dulu",
    chatPermissionCode: "Kode saja",
    chatModel: "Model OpenCode",
    chatAgent: "Agen OpenCode",
    chatDirectEyebrow: "API langsung",
    chatDirectTitle: "Endpoint kompatibel OpenAI",
    chatProvidersEyebrow: "Provider AI",
    chatProvidersTitle: "Kredensial API langsung",
    chatProvidersHint: "Pilih provider, tempel API key resmi, lalu uji koneksi. Key disimpan terenkripsi di server dan tidak pernah dikirim kembali ke browser.",
    chatProviderCustom: "Kompatibel OpenAI",
    chatProtocolOpenAI: "Kompatibel OpenAI (/chat/completions)",
    chatProtocolAnthropic: "Anthropic Messages API (/v1/messages)",
    chatCustomNote: "Isi Base URL dan model manual.",
    chatTestProvider: "Uji koneksi",
    chatGetKey: "Dapatkan API key",
    chatTesting: "Menguji…",
    chatTestOk: "Terhubung ke {provider} · {model}",
    chatTestFailed: "Koneksi gagal: {error}",
    chatTestMissing: "Simpan API key sebelum menguji.",
    chatAccountsEyebrow: "Akun resmi",
    chatAccountsTitle: "Login OAuth lewat CLI",
    chatAccountsHint: "Login memakai CLI resmi yang terpasang di perangkat ini. Forma hanya membaca status akun; token OAuth tidak disalin ke aplikasi.",
    chatAccountAvailable: "Terpasang",
    chatAccountMissing: "Tidak ditemukan",
    chatAccountLogin: "Buka login",
    chatAccountRefresh: "Segarkan status",
    chatAccountLoggedIn: "Sudah masuk",
    chatAccountNotLoggedIn: "Belum masuk",
    chatAccountAntigravity: "Antigravity",
    chatAntigravityNote: "Antigravity tidak menyediakan OAuth/API chat publik. Gunakan integrasi MCP Forma.",
    chatAccountsEmpty: "Tidak ada CLI resmi yang terdeteksi.",
    chatLoginOpening: "Membuka login resmi di terminal…",
    chatLoginFailed: "Gagal membuka login: {error}",
    chatClearKeyConfirm: "Hapus API key tersimpan untuk {provider}?",
    chatBaseUrl: "Base URL",
    chatDirectModel: "Model",
    chatApiKey: "Kunci API",
    chatApiKeyPlaceholder: "Tempel kunci untuk mengganti yang tersimpan",
    chatSystem: "Prompt sistem tambahan",
    chatSystemPlaceholder: "Instruksi opsional untuk asisten.",
    chatClearKey: "Hapus kunci API tersimpan",
    chatSave: "Simpan pengaturan chat",
    chatRefresh: "Muat ulang model",
    chatOpenButton: "Buka chat",
    chatNote: "Hanya disimpan di mesin ini. Kunci API tidak pernah dikirim kembali ke browser.",
    chatSaved: "Pengaturan chat disimpan",
    chatSaveFailed: "Gagal menyimpan pengaturan chat: {error}",
    chatLoadFailed: "Gagal memuat pengaturan chat: {error}",
    chatKeySaved: "Kunci tersimpan: {hint}",
    chatKeyNone: "Belum ada kunci API tersimpan",
    chatModelsEmpty: "Tidak ada model OpenCode",
    chatAgentsEmpty: "Tidak ada agen OpenCode",
    chatReloaded: "Model dan agen dimuat ulang",
    chatReloadFailed: "Gagal memuat ulang model: {error}",
    part: "part",
    parts: "part",
    face: "sisi",
    faces: "sisi",
    vert: "titik",
    verts: "titik",
    volume: "m³",
    watertight: "kedap air",
    defaultsEyebrow: "Render standar",
    defaultsTitle: "Render standar",
    defaultsLead: "Dipakai setiap studio dibuka atau model baru dijalankan.",
    defaultView: "Tampilan awal",
    defaultViewHint: "Kamera awal untuk setiap render.",
    defaultSize: "Ukuran render",
    defaultSizeHint: "Resolusi PNG yang dihasilkan engine.",
    showAllParts: "Tampilkan semua part",
    showAllPartsHint: "Render semua part, bukan hanya part yang diisolasi.",
    autosaveHint: "Perubahan langsung disimpan di browser ini.",
    dataGalleryTitle: "Galeri",
    dataGalleryLead: "Pratinjau render dan file 3D tersimpan.",
    dataLocalTitle: "Data lokal",
    dataLocalLead: "Yang disimpan browser ini untuk studio.",
    outputFolder: "Folder keluaran",
    dataScriptLabel: "Script editor",
    dataStorageLabel: "Data browser",
    dataPrefsLabel: "Preferensi render",
    dataScriptSaved: "Tersimpan",
    dataScriptEmpty: "Belum ada",
    dataPrefsSummary: "{view} · {size} px",
    gallerySaved: "Hasil galeri tersimpan",
    openGallery: "Buka galeri",
    clearGallery: "Kosongkan galeri",
    clearScript: "Hapus script tersimpan",
    resetPrefs: "Reset preferensi",
    dataNote: "Tindakan ini tidak bisa dibatalkan.",
    engineEyebrow: "Rilis resmi GitHub",
    engineTitle: "Forma engine",
    engineLead: "Engine lokal yang dipasang dari rilis resmi GitHub Forma.",
    engineChecking: "Memeriksa rilis GitHub terbaru...",
    engineInstalledVersion: "Terpasang",
    engineLatestVersion: "Rilis terbaru",
    engineSourceChecking: "Memeriksa engine proyek...",
    engineSourceProject: "Terpasang di folder proyek",
    engineSourceMissing: "Belum terpasang di folder proyek",
    engineNotChecked: "Belum diperiksa",
    engineCheck: "Periksa pembaruan GitHub",
    engineInstall: "Pasang Forma",
    engineUpdate: "Perbarui Forma",
    engineAutoNote: "Pembaruan diperiksa otomatis dari rilis resmi GitHub. Cadangan dibuat sebelum file engine diganti.",
    engineUpToDate: "Forma sudah memakai rilis GitHub terbaru.",
    engineUpdateAvailable: "Forma v{version} tersedia di GitHub.",
    engineMissing: "Forma belum terpasang. Pasang dari rilis resmi GitHub.",
    engineMissingBadge: "Belum terpasang",
    engineCheckFailed: "Gagal memeriksa pembaruan: {error}",
    engineCheckedAt: "Diperiksa {time}",
    engineInstallConfirm: "Pasang Forma v{version} dari rilis resmi GitHub?",
    engineInstallConfirmUnknown: "Pasang Forma dari rilis resmi GitHub? Versi terbaru akan diperiksa otomatis.",
    engineUpdateConfirm: "Perbarui Forma dari v{current} ke v{version} dari rilis resmi GitHub? Engine saat ini dicadangkan terlebih dahulu.",
    engineReady: "v{version} siap",
    engineInstalling: "Memasang Forma...",
    engineUpdating: "Memperbarui Forma...",
    enginePhaseCheck: "Memeriksa rilis resmi GitHub...",
    enginePhaseDownload: "Mengunduh Forma...",
    enginePhaseExtract: "Mengekstrak paket rilis...",
    enginePhaseVerify: "Memverifikasi paket engine...",
    enginePhaseBackup: "Mencadangkan engine saat ini...",
    enginePhaseInstall: "Memasang file engine...",
    enginePhaseDone: "Menyelesaikan...",
    engineProgressDetail: "{received} dari {total}",
    engineProgressReceived: "{received} terunduh",
    engineProgressSpeed: "{speed}/dtk",
    engineProgressEta: "sisa {time}",
    engineDurationSeconds: "{seconds} dtk",
    engineDurationMinutes: "{minutes} mnt {seconds} dtk",
    engineProgressWait: "Biarkan halaman ini terbuka sampai proses selesai.",
    engineProgressInstallLabel: "Progres pemasangan Forma",
    engineProgressUpdateLabel: "Progres pembaruan Forma",
    engineInstalledToast: "Forma v{version} terpasang dari GitHub.",
    engineUpdatedToast: "Forma diperbarui ke v{version} dari GitHub.",
    engineInstallFailed: "Gagal memasang Forma: {error}",
    engineActionFailed: "Gagal memperbarui Forma: {error}",
    engineRestartHint: "Mulai ulang Devill Studio untuk memuat versi engine baru.",
    engineRestartRequired: "Perlu mulai ulang",
    engineGithubSource: "Sumber resmi: github.com/wrong-nebula/forma",
    engineSourceLabel: "Sumber rilis",
    engineUpdateFound: "Forma v{version} tersedia. Buka Pengaturan → Forma untuk memperbarui dari GitHub.",
    engineInstallFound: "Forma belum terpasang. Buka Pengaturan → Forma untuk memasangnya dari GitHub.",
    confirmClearGallery: "Hapus semua hasil galeri? Tindakan ini tidak bisa dibatalkan.",
    confirmClearScript: "Hapus script yang tersimpan otomatis? Editor akan memakai model contoh saat dibuka lagi.",
    confirmResetPrefs: "Reset preferensi render ke default?",
    galleryCleared: "Galeri dikosongkan",
    scriptCleared: "Script tersimpan dihapus",
    prefsReset: "Preferensi direset",
    settingsSaved: "Preferensi tersimpan",
    actionFailed: "Gagal: {error}",
    statusFailed: "Gagal membaca status server: {error}",
  },
});

const state = {
  lang: "id",
  galleryCount: null,
  items: [],
  examples: [],
  loaded: false,
  integrations: null,
  integrationsLoaded: false,
  refreshingIntegrations: false,
  mcpAutoTested: false,
  mcpMode: "local",
  mcpPhase: "idle",
  mcpTools: 0,
  mcpElapsed: 0,
  engine: null,
  engineError: "",
  engineActionError: "",
  engineProgress: null,
  engineBusy: false,
  engineLoading: false,
  engineCheckedAt: 0,
  engineTimer: null,
  mcpError: "",
  mcpTesting: false,
  chatConfig: null,
  chatOpenCode: null,
  chatModels: [],
  chatAgents: [],
  chatLoaded: false,
  chatLoading: false,
  chatSaving: false,
  chatProvider: "custom",
  chatAccounts: null,
  chatAccountsLoaded: false,
  chatAccountsLoading: false,
  chatTesting: false,
  chatTestTimer: null,
};

let numberFormat = new Intl.NumberFormat("id-ID");
let decimalFormat = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 3 });
let dateFormat = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" });
let toastTimer = null;
let statusWarned = false;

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
    if (prefs.view && Array.from(els.view.options).some((option) => option.value === prefs.view)) {
      els.view.value = prefs.view;
    }
    if (prefs.size && Array.from(els.size.options).some((option) => option.value === prefs.size)) {
      els.size.value = prefs.size;
    }
    if (typeof prefs.scene === "boolean") els.scene.checked = prefs.scene;
  } catch {
    // Ignore malformed preferences.
  }
}

function savePrefs() {
  try {
    const prefs = JSON.parse(localStorage.getItem(STORAGE_PREFS) || "{}");
    prefs.view = els.view.value;
    prefs.size = els.size.value;
    prefs.scene = els.scene.checked;
    prefs.lang = state.lang;
    localStorage.setItem(STORAGE_PREFS, JSON.stringify(prefs));
  } catch {
    // Ignore storage failures.
  }
  renderDataSummary();
}

function storageUsageBytes() {
  let bytes = 0;
  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (!key || !key.startsWith("devill-studio")) continue;
      bytes += (key.length + (localStorage.getItem(key) || "").length) * 2;
    }
  } catch {
    return 0;
  }
  return bytes;
}

function formatStorage(bytes) {
  if (!bytes) return "0 KB";
  const kilobytes = bytes / 1024;
  return kilobytes < 1024
    ? `${decimalFormat.format(kilobytes)} KB`
    : `${decimalFormat.format(kilobytes / 1024)} MB`;
}

function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return "";
  const rounded = Math.max(1, Math.ceil(seconds));
  if (rounded < 60) return t("engineDurationSeconds", { seconds: rounded });
  const minutes = Math.floor(rounded / 60);
  return t("engineDurationMinutes", { minutes, seconds: rounded % 60 });
}

function renderDataSummary() {
  if (!els.dataScript || !els.dataStorage || !els.dataPrefs) return;
  try {
    els.dataScript.textContent = localStorage.getItem(STORAGE_CODE)
      ? t("dataScriptSaved")
      : t("dataScriptEmpty");
  } catch {
    els.dataScript.textContent = "—";
  }
  els.dataStorage.textContent = formatStorage(storageUsageBytes());
  const view = els.view.selectedOptions[0]?.textContent || els.view.value;
  els.dataPrefs.textContent = t("dataPrefsSummary", { view, size: els.size.value });
}

function setEngineBadge(text, tone = "pending") {
  if (!els.engineStatus) return;
  els.engineStatus.className = `mcp-status${tone === "ok" ? " ok" : tone === "bad" ? " bad" : ""}`;
  const dot = els.engineStatus.querySelector(".dot");
  if (dot) dot.className = `dot ${tone === "ok" ? "ok" : tone === "bad" ? "bad" : "pending"}`;
  els.engineStatusText.textContent = text;
}

const ENGINE_PHASES = {
  check: "enginePhaseCheck",
  download: "enginePhaseDownload",
  extract: "enginePhaseExtract",
  verify: "enginePhaseVerify",
  backup: "enginePhaseBackup",
  install: "enginePhaseInstall",
  done: "enginePhaseDone",
};

function renderEngineProgress() {
  if (!els.engineProgress) return;
  els.engineProgress.hidden = !state.engineBusy;
  if (!state.engineBusy) return;
  const progress = state.engineProgress || { phase: "check", percent: null };
  const phase = t(ENGINE_PHASES[progress.phase] || ENGINE_PHASES.check);
  if (els.engineProgressPhase.textContent !== phase) {
    els.engineProgressPhase.textContent = phase;
  }

  const rawPercent =
    progress.percent === null || progress.percent === undefined || progress.percent === ""
      ? Number.NaN
      : Number(progress.percent);
  const percent = Number.isFinite(rawPercent)
    ? Math.max(0, Math.min(100, Math.round(rawPercent)))
    : null;
  els.engineProgressPercent.hidden = percent == null;
  els.engineProgressPercent.textContent = percent == null ? "" : `${percent}%`;
  els.engineProgressTrack.classList.toggle("is-indeterminate", percent == null);
  els.engineProgressBar.style.width = percent == null ? "" : `${percent}%`;
  if (percent == null) {
    els.engineProgressTrack.removeAttribute("aria-valuenow");
    els.engineProgressTrack.setAttribute("aria-valuetext", phase);
  } else {
    els.engineProgressTrack.setAttribute("aria-valuenow", String(percent));
    els.engineProgressTrack.setAttribute("aria-valuetext", `${phase} ${percent}%`);
  }

  let detail = t("engineProgressWait");
  if (progress.phase === "download") {
    if (progress.received > 0 && progress.total > 0) {
      detail = t("engineProgressDetail", {
        received: formatStorage(progress.received),
        total: formatStorage(progress.total),
      });
    } else if (progress.received > 0) {
      detail = t("engineProgressReceived", { received: formatStorage(progress.received) });
    }
    const extras = [];
    const elapsedMs = Number(progress.elapsedMs) || 0;
    if (progress.received > 0 && Number(progress.bytesPerSecond) > 0 && elapsedMs >= 750) {
      extras.push(
        t("engineProgressSpeed", { speed: formatStorage(progress.bytesPerSecond) }),
      );
    }
    if (Number(progress.etaSeconds) > 0 && elapsedMs >= 750) {
      extras.push(t("engineProgressEta", { time: formatDuration(progress.etaSeconds) }));
    }
    if (extras.length) detail = `${detail} · ${extras.join(" · ")}`;
  }
  els.engineProgressDetail.textContent = detail;
}

function renderEngine() {
  if (!els.engineCurrent) return;
  const engine = state.engine;
  const busyLabel = state.engineBusy
    ? t(engine?.installed ? "engineUpdating" : "engineInstalling")
    : "";
  const fallbackError = state.engineActionError || state.engineError || engine?.latestError || "";

  if (!engine) {
    setEngineBadge(busyLabel || t("engineChecking"), "pending");
    els.engineCurrent.textContent = "-";
    els.engineSource.textContent = t("engineSourceChecking");
    els.engineLatest.textContent = "-";
    els.engineChecked.textContent = fallbackError
      ? t("engineCheckFailed", { error: fallbackError })
      : t("engineNotChecked");
    els.engineLatest.textContent = fallbackError ? "-" : "...";
  } else {
    els.engineCurrent.textContent = engine.version ? `v${engine.version}` : "-";
    els.engineSource.textContent = engine.installed ? t("engineSourceProject") : t("engineSourceMissing");
    els.engineLatest.textContent = engine.latest ? `v${engine.latest}` : "-";
    els.engineChecked.textContent = engine.checkedAt
      ? t("engineCheckedAt", { time: formatDate(engine.checkedAt) })
      : t("engineNotChecked");

    if (state.engineBusy) {
      setEngineBadge(busyLabel || t("engineChecking"), "pending");
    } else if (!engine.installed) {
      setEngineBadge(t("engineMissingBadge"), "pending");
    } else if (engine.updateAvailable) {
      setEngineBadge(t("engineUpdateAvailable", { version: engine.latest }), "pending");
    } else if (engine.restartRequired) {
      setEngineBadge(t("engineRestartRequired"), "pending");
    } else if (engine.latestError) {
      setEngineBadge(t("engineReady", { version: engine.version }), "ok");
    } else {
      setEngineBadge(t("engineReady", { version: engine.version }), "ok");
    }
  }

  let note = "";
  let noteTone = "";
  if (state.engineBusy) {
    note = t(engine?.installed ? "engineUpdating" : "engineInstalling");
    noteTone = "pending";
  } else if (!engine) {
    note = fallbackError ? t("engineCheckFailed", { error: fallbackError }) : "";
    noteTone = fallbackError ? "error" : "";
  } else if (state.engineActionError) {
    note = t(engine.installed ? "engineActionFailed" : "engineInstallFailed", {
      error: state.engineActionError,
    });
    noteTone = "error";
  } else if (!engine.installed) {
    note = engine.latestError
      ? `${t("engineMissing")} ${t("engineCheckFailed", { error: engine.latestError })}`
      : t("engineMissing");
    noteTone = engine.latestError ? "error" : "pending";
  } else if (engine.updateAvailable) {
    note = t("engineUpdateAvailable", { version: engine.latest });
    noteTone = "pending";
  } else if (engine.restartRequired) {
    note = t("engineRestartHint");
    noteTone = "pending";
  } else if (engine.latestError || state.engineError) {
    note = t("engineCheckFailed", { error: engine.latestError || state.engineError });
    noteTone = "error";
  } else if (engine.checkedAt) {
    note = t("engineUpToDate");
  }
  if (engine?.restartRequired && note !== t("engineRestartHint")) {
    note = `${note} ${t("engineRestartHint")}`.trim();
    noteTone = "pending";
  }
  els.engineNote.hidden = !note;
  els.engineNote.textContent = note;
  els.engineNote.className = `settings-note engine-note${noteTone === "error" ? " warn" : noteTone === "pending" ? " pending" : ""}`;

  const busy = state.engineBusy;
  const busyInstall = busy && !engine?.installed;
  const busyUpdate = busy && Boolean(engine?.installed);
  const canInstall = Boolean(engine && !engine.installed);
  const canUpdate = Boolean(engine && engine.installed && engine.updateAvailable && engine.latest);
  els.engineCheck.disabled = busy || state.engineLoading;
  els.engineInstall.hidden = busy ? !busyInstall : !canInstall;
  els.engineUpdate.hidden = busy ? !busyUpdate : !canUpdate;
  els.engineInstall.disabled = busy;
  els.engineUpdate.disabled = busy;
  els.engineInstall.textContent = busyInstall ? t("engineInstalling") : t("engineInstall");
  els.engineUpdate.textContent = busyUpdate ? t("engineUpdating") : t("engineUpdate");
  els.engineCheck.textContent =
    state.engineLoading && !busy ? t("engineChecking") : t("engineCheck");
  els.engineCheck.setAttribute("aria-busy", String(state.engineLoading || busy));
  renderEngineProgress();

  const formaTab = document.querySelector('[data-settings-tab="forma"]');
  if (formaTab) {
    const flagged = Boolean(engine && (engine.updateAvailable || (!engine.installed && engine.latest)));
    formaTab.toggleAttribute("data-engine-flag", flagged);
    if (flagged) {
      formaTab.title = engine.updateAvailable
        ? t("engineUpdateAvailable", { version: engine.latest })
        : t("engineMissing");
    } else {
      formaTab.removeAttribute("title");
    }
  }
}

function notifyEngineStatus(engine) {
  if (!engine?.latest) return;
  const kind = engine.updateAvailable ? "update" : !engine.installed ? "install" : "";
  if (!kind) return;
  const key = `devill-engine-${kind}-${engine.latest}`;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {
    // Session storage may be unavailable; show the notice once per page load instead.
  }
  showToast(
    t(kind === "update" ? "engineUpdateFound" : "engineInstallFound", { version: engine.latest }),
    "info",
    6400,
  );
}

async function loadEngineStatus({ force = false, silent = false } = {}) {
  if (state.engineLoading || state.engineBusy) return;
  state.engineLoading = true;
  state.engineError = "";
  state.engineActionError = "";
  if (!silent) {
    els.engineChecked.textContent = t("engineChecking");
    renderEngine();
  }
  try {
    const response = await fetch(`/api/forma/status${force ? "?refresh=1" : ""}`, { cache: "no-store" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || `HTTP ${response.status}`);
    state.engine = data;
    state.engineCheckedAt = Date.now();
    state.engineError = "";
    if (silent) notifyEngineStatus(data);
  } catch (error) {
    state.engineError = error.message;
    if (!silent) showToast(t("engineCheckFailed", { error: error.message }), "error", 5200);
  } finally {
    state.engineLoading = false;
    renderEngine();
  }
}

async function readNdjson(response, onEvent) {
  if (!response.body) throw new Error("Forma progress stream is unavailable.");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  const emit = (line) => {
    const text = line.trim();
    if (!text) return;
    try {
      onEvent(JSON.parse(text));
    } catch {
      // Ignore malformed progress lines instead of aborting the install.
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let index = buffer.indexOf("\n");
    while (index >= 0) {
      emit(buffer.slice(0, index));
      buffer = buffer.slice(index + 1);
      index = buffer.indexOf("\n");
    }
  }
  buffer += decoder.decode();
  emit(buffer);
}

function applyEngineResult(data, updating) {
  state.engine = data;
  state.engineCheckedAt = Date.now();
  state.engineError = "";
  state.engineActionError = "";
  const key = data.changed
    ? updating
      ? "engineUpdatedToast"
      : "engineInstalledToast"
    : "engineUpToDate";
  showToast(t(key, { version: data.version || state.engine?.latest || "" }), data.changed ? "ok" : "info", 5200);
}

async function runEngineAction() {
  const engine = state.engine;
  if (state.engineBusy) return;
  const updating = Boolean(engine?.installed);
  if (!updating && !engine) return;
  if (updating && (!engine.latest || !engine.updateAvailable)) return;
  const action = updating ? "update" : "install";
  const prompt = updating
    ? t("engineUpdateConfirm", { current: engine.version || "?", version: engine.latest })
    : engine.latest
      ? t("engineInstallConfirm", { version: engine.latest })
      : t("engineInstallConfirmUnknown");
  if (!window.confirm(prompt)) return;

  state.engineBusy = true;
  state.engineActionError = "";
  state.engineProgress = { phase: "check", percent: null };
  renderEngine();
  try {
    const response = await fetch("/api/forma/install", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forma-request": "1",
        accept: "application/x-ndjson",
      },
      body: JSON.stringify({ action }),
    });
    const contentType = response.headers.get("content-type") || "";
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || `HTTP ${response.status}`);
    }

    if (contentType.includes("application/x-ndjson") && response.body) {
      let result = null;
      let failure = "";
      await readNdjson(response, (event) => {
        if (event.type === "progress") {
          state.engineProgress = event;
          renderEngine();
        } else if (event.type === "result") {
          result = event;
        } else if (event.type === "error") {
          failure = event.error || "Forma installation failed.";
        }
      });
      if (failure) throw new Error(failure);
      if (!result) throw new Error("Forma installation did not return a result.");
      applyEngineResult(result, updating);
    } else {
      const data = await response.json().catch(() => ({}));
      if (!data.ok) throw new Error(data.error || `HTTP ${response.status}`);
      applyEngineResult(data, updating);
    }
  } catch (error) {
    state.engineActionError = error.message;
    showToast(
      t(updating ? "engineActionFailed" : "engineInstallFailed", { error: error.message }),
      "error",
      6200,
    );
  } finally {
    state.engineBusy = false;
    state.engineProgress = null;
    renderEngine();
  }
}

function startEngineAutoCheck() {
  if (state.engineTimer) clearInterval(state.engineTimer);
  state.engineTimer = setInterval(() => {
    if (document.hidden || state.engineLoading || state.engineBusy) return;
    loadEngineStatus({ silent: true });
  }, 15 * 60 * 1000);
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

function setGalleryCount(count) {
  state.galleryCount = Number.isFinite(Number(count)) ? Number(count) : null;
  if (state.galleryCount === null) {
    els.galleryCountText.textContent = "—";
    renderDataSummary();
    return;
  }
  els.galleryCountText.textContent = numberFormat.format(state.galleryCount);
  renderDataSummary();
}

function exampleText(example, field) {
  if (!example) return "";
  return state.lang === "id"
    ? example[`${field}_id`] || example[field] || ""
    : example[field] || "";
}

function itemName(item) {
  const example = state.examples.find((entry) => entry.key === item.example);
  if (example) return exampleText(example, "label");
  if (item.example && item.label) return item.label;
  return t("customModel");
}

function formatDate(iso) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "" : dateFormat.format(date);
}

function countLabel(value, singularKey, pluralKey) {
  return value === 1 ? t(singularKey) : t(pluralKey);
}

function makeSceneChip(value, label) {
  const chip = document.createElement("span");
  chip.className = "scene-chip";
  const strong = document.createElement("b");
  strong.textContent = value;
  chip.append(strong, ` ${label}`);
  return chip;
}

function focusPart(name) {
  try {
    localStorage.setItem(STORAGE_FOCUS, name);
  } catch {
    // Ignore storage failures; the studio opens without isolation.
  }
  if (document.documentElement.classList.contains("embed-mode")) {
    try {
      parent.postMessage({ type: "devill-embed-focus", part: name }, window.location.origin);
      return;
    } catch {
      // Fall back to a full page navigation below.
    }
  }
  window.location.href = "/";
}

function renderScene(item) {
  if (!state.loaded) {
    els.sceneLoading.hidden = false;
    els.sceneContent.hidden = true;
    els.sceneEmpty.hidden = true;
    return;
  }

  els.sceneLoading.hidden = true;
  if (!item) {
    els.sceneContent.hidden = true;
    els.sceneEmpty.hidden = false;
    return;
  }

  els.sceneEmpty.hidden = true;
  els.sceneContent.hidden = false;
  els.sceneModel.textContent = itemName(item);
  els.sceneDate.textContent = formatDate(item.updated);

  els.sceneStats.innerHTML = "";
  els.sceneStats.append(
    makeSceneChip(numberFormat.format(item.parts || 0), countLabel(item.parts, "part", "parts")),
    makeSceneChip(numberFormat.format(item.faces || 0), countLabel(item.faces, "face", "faces")),
    makeSceneChip(decimalFormat.format(item.volume || 0), t("volume")),
    makeSceneChip(item.watertight ? t("yes") : t("no"), t("watertight")),
  );

  els.sceneParts.innerHTML = "";
  const parts = Array.isArray(item.partList) ? item.partList : [];
  if (!parts.length) {
    const note = document.createElement("p");
    note.className = "settings-note";
    note.textContent = t("scenePartsEmpty");
    els.sceneParts.appendChild(note);
    return;
  }

  for (const part of parts) {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "part-row";
    row.title = t("isolatePartTitle", { name: part.name });

    const dot = document.createElement("span");
    dot.className = `part-dot ${part.watertight ? "ok" : "bad"}`;

    const label = document.createElement("span");
    label.className = "part-name";
    label.textContent = part.name;

    const meta = document.createElement("span");
    meta.className = "part-meta";
    const faces = countLabel(part.faces, "face", "faces");
    const verts = countLabel(part.verts, "vert", "verts");
    meta.textContent = `${numberFormat.format(part.faces || 0)} ${faces} · ${numberFormat.format(part.verts || 0)} ${verts}`;
    meta.title = meta.textContent;

    row.append(dot, label, meta);
    row.addEventListener("click", () => focusPart(part.name));
    els.sceneParts.appendChild(row);
  }
}

const AGENT_MODES = {
  local: "agentModeLocal",
  npx: "agentModeNpx",
  custom: "agentModeCustom",
};

function loadMcpMode() {
  try {
    const value = localStorage.getItem(STORAGE_MCP);
    if (value === "local" || value === "npx") state.mcpMode = value;
  } catch {
    // Ignore storage failures.
  }
}

function saveMcpMode() {
  try {
    localStorage.setItem(STORAGE_MCP, state.mcpMode);
  } catch {
    // Ignore storage failures.
  }
}

function mcpSpec() {
  const mcp = state.integrations?.mcp;
  if (!mcp) return null;
  return state.mcpMode === "npx" ? mcp.npx : mcp.local;
}

function commandLine(spec) {
  if (!spec) return "—";
  return [spec.command, ...spec.args]
    .map((part) => (/\s/.test(part) ? `"${part}"` : part))
    .join(" ");
}

function genericConfig(mcp) {
  if (!mcp) return "";
  const spec = state.mcpMode === "npx" ? mcp.npx : mcp.local;
  return JSON.stringify(
    {
      mcpServers: {
        [mcp.name]: { command: spec.command, args: spec.args },
      },
    },
    null,
    2,
  );
}

function agentKind(client) {
  if (client.appPath && client.cliPath) return t("agentBoth");
  if (client.appPath || client.dataPath) return t("agentDesktop");
  if (client.cliPath) return t("agentCli");
  return t("agentConfigOnly");
}

function agentPath(client) {
  return client.appPath || client.cliPath || client.dataPath || client.configPath;
}

function renderMcpStatus() {
  const dot = els.mcpStatus.querySelector(".dot");
  const labels = {
    idle: t("mcpChecking"),
    pending: t("mcpTesting"),
    ok: t("mcpReady"),
    bad: t("mcpOffline"),
  };
  const dotClass = { idle: "pending", pending: "pending", ok: "ok", bad: "bad" }[state.mcpPhase] || "pending";
  els.mcpStatus.className = `mcp-status${state.mcpPhase === "ok" ? " ok" : state.mcpPhase === "bad" ? " bad" : ""}`;
  if (dot) dot.className = `dot ${dotClass}`;
  els.mcpStatusText.textContent = labels[state.mcpPhase] || labels.idle;

  if (state.mcpPhase === "ok") {
    els.mcpTestResult.hidden = false;
    els.mcpTestResult.textContent = t("mcpTestResult", {
      count: state.mcpTools,
      ms: state.mcpElapsed,
    });
  } else if (state.mcpPhase === "bad") {
    els.mcpTestResult.hidden = false;
    els.mcpTestResult.textContent = t("mcpTestFailed", { error: state.mcpError });
  } else {
    els.mcpTestResult.hidden = true;
  }
}

function makeAgentButton(label, action, id, danger = false) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = danger ? "mini-btn danger" : "mini-btn";
  button.dataset.action = action;
  button.dataset.client = id;
  button.textContent = label;
  return button;
}

function agentCard(client) {
  const card = document.createElement("div");
  card.className = "agent-card";

  const top = document.createElement("div");
  top.className = "agent-top";

  const name = document.createElement("span");
  name.className = "agent-name";
  const title = document.createElement("b");
  title.textContent = client.name;
  const kind = document.createElement("span");
  kind.className = "agent-kind";
  const kindLabel = agentKind(client);
  kind.textContent = client.version ? `${kindLabel} · v${client.version}` : kindLabel;
  name.append(title, kind);

  const badge = document.createElement("span");
  if (client.configInvalid) {
    badge.className = "agent-state invalid";
    badge.textContent = t("agentInvalid");
  } else if (client.registered) {
    badge.className = "agent-state active";
    badge.textContent = `${t("agentActive")} · ${t(AGENT_MODES[client.registeredMode] || "agentModeCustom")}`;
  } else {
    badge.className = "agent-state";
    badge.textContent = t("agentInactive");
  }
  top.append(name, badge);

  const path = document.createElement("span");
  path.className = "agent-path";
  path.textContent = agentPath(client);
  path.title = agentPath(client);

  const actions = document.createElement("div");
  actions.className = "agent-actions";
  actions.appendChild(makeAgentButton(t("agentCopy"), "copy", client.id));

  if (client.install && !client.configInvalid) {
    if (client.registered) {
      if (client.registeredMode !== state.mcpMode && client.registeredMode !== "custom") {
        actions.appendChild(makeAgentButton(t("agentUpdate"), "install", client.id));
      }
      actions.appendChild(makeAgentButton(t("agentRemove"), "remove", client.id, true));
    } else {
      actions.appendChild(makeAgentButton(t("agentAdd"), "install", client.id));
    }
  }

  card.append(top, path, actions);
  return card;
}

function renderAgents() {
  const clients = state.integrations?.clients || [];
  const count = clients.length;
  els.agentsCount.textContent = state.integrations
    ? count === 1
      ? t("agentsCountOne")
      : t("agentsCount", { count })
    : "—";

  els.agentsLoading.hidden = state.integrationsLoaded;
  els.agentsGrid.hidden = !state.integrationsLoaded || count === 0;
  els.agentsEmpty.hidden = !state.integrationsLoaded || count > 0;
  els.agentsGrid.innerHTML = "";
  for (const client of clients) els.agentsGrid.appendChild(agentCard(client));
}

function renderIntegrations() {
  const mcp = state.integrations?.mcp || null;
  els.mcpVersion.textContent = mcp ? `v${mcp.version}` : "—";
  els.mcpMode.value = state.mcpMode;
  els.mcpMode.disabled = !mcp;
  els.mcpCopy.disabled = !mcp;
  els.mcpCommand.textContent = commandLine(mcpSpec());
  els.genericSnippet.textContent = genericConfig(mcp);
  renderMcpStatus();
  renderAgents();
}

function applyIntegrations(data) {
  state.integrations = {
    mcp: data.mcp || null,
    clients: Array.isArray(data.clients) ? data.clients : [],
  };
  state.integrationsLoaded = true;
  renderIntegrations();
}

async function refreshIntegrations() {
  if (state.refreshingIntegrations) return;
  state.refreshingIntegrations = true;
  els.refreshIntegrations.classList.add("spinning");
  els.refreshIntegrations.disabled = true;

  if (!state.integrationsLoaded) {
    els.agentsLoading.hidden = false;
    els.agentsGrid.hidden = true;
    els.agentsEmpty.hidden = true;
  }

  try {
    const response = await fetch("/api/integrations", { cache: "no-store" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || `HTTP ${response.status}`);
    applyIntegrations(data);
    if (!state.mcpAutoTested) {
      state.mcpAutoTested = true;
      testMcpConnection();
    }
  } catch (error) {
    if (!state.integrationsLoaded) {
      state.integrationsLoaded = true;
      state.integrations = null;
      renderIntegrations();
    }
    showToast(t("agentsFailed", { error: error.message }), "error", 4600);
  } finally {
    state.refreshingIntegrations = false;
    els.refreshIntegrations.classList.remove("spinning");
    els.refreshIntegrations.disabled = false;
  }
}

async function testMcpConnection() {
  if (state.mcpTesting) return;
  state.mcpTesting = true;
  state.mcpPhase = "pending";
  state.mcpError = "";
  els.mcpTest.disabled = true;
  renderMcpStatus();

  try {
    const response = await fetch("/api/mcp/test", { method: "POST", headers: { "x-forma-request": "1" } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || `HTTP ${response.status}`);
    state.mcpPhase = "ok";
    state.mcpTools = Array.isArray(data.tools) ? data.tools.length : 0;
    state.mcpElapsed = Number(data.elapsed) || 0;
  } catch (error) {
    state.mcpPhase = "bad";
    state.mcpError = error.message;
  } finally {
    state.mcpTesting = false;
    els.mcpTest.disabled = false;
    renderMcpStatus();
  }
}

async function copyText(text) {
  if (!text) return false;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    }
    area.remove();
    return copied;
  }
}

async function copyConfig(text) {
  const copied = await copyText(text);
  showToast(
    copied ? t("mcpCopied") : t("actionFailed", { error: t("clipboardFailed") }),
    copied ? "ok" : "error",
  );
}

function copySelectedConfig() {
  const mcp = state.integrations?.mcp || null;
  return copyConfig(genericConfig(mcp));
}

async function handleAgentAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const client = (state.integrations?.clients || []).find((entry) => entry.id === button.dataset.client);
  if (!client) return;
  const action = button.dataset.action;

  if (action === "copy") {
    await copyConfig(client.snippet?.[state.mcpMode] || "");
    return;
  }
  if (action !== "install" && action !== "remove") return;
  if (!window.confirm(t(action === "install" ? "confirmInstall" : "confirmRemove", { name: client.name }))) return;

  button.disabled = true;
  try {
    const response = await fetch(`/api/integrations/${action}`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-forma-request": "1" },
      body: JSON.stringify({ id: client.id, mode: state.mcpMode }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || `HTTP ${response.status}`);
    applyIntegrations(data);
    const message = t(action === "install" ? "agentInstalled" : "agentRemoved", { name: client.name });
    showToast(`${message} ${t("agentRestartHint")}`, "ok", 4600);
  } catch (error) {
    showToast(t("actionFailed", { error: error.message }), "error", 4600);
  } finally {
    if (button.isConnected) button.disabled = false;
  }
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

  numberFormat = new Intl.NumberFormat(locale);
  decimalFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 });
  dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" });

  for (const button of langButtons) {
    const active = button.dataset.lang === state.lang;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  }

  if (persist) savePrefs();
  setGalleryCount(state.loaded ? state.items.length : state.galleryCount);
  renderScene(state.items[0] || null);
  renderIntegrations();
  if (state.chatConfig) renderChatProvider(state.chatProvider);
  renderChatAccounts();
  renderChatStatus();
  renderDataSummary();
  renderEngine();
}

async function refreshStatus() {
  try {
    const response = await fetch("/api/health", { cache: "no-store" });
    const data = await response.json();
    if (!data.ok) throw new Error(data.error || "Invalid response");
    statusWarned = false;
  } catch (error) {
    if (!statusWarned) {
      statusWarned = true;
      showToast(t("statusFailed", { error: error.message }), "error", 4200);
    }
  }

  try {
    const [galleryResponse, examplesResponse] = await Promise.all([
      fetch("/api/gallery", { cache: "no-store" }),
      state.examples.length
        ? Promise.resolve(null)
        : fetch("/examples.json", { cache: "no-cache" }).catch(() => null),
    ]);
    if (!galleryResponse.ok) throw new Error(`HTTP ${galleryResponse.status}`);
    const gallery = await galleryResponse.json();
    if (!gallery.ok) throw new Error(gallery.error || "Invalid response");
    state.items = Array.isArray(gallery.items) ? gallery.items : [];
    if (examplesResponse?.ok) {
      const examples = await examplesResponse.json().catch(() => []);
      state.examples = Array.isArray(examples) ? examples : [];
    }
    state.loaded = true;
    setGalleryCount(state.items.length);
    renderScene(state.items[0] || null);
  } catch {
    if (!state.loaded) {
      state.loaded = true;
      setGalleryCount(null);
      renderScene(null);
    }
  }
}

/* ---------- Chat & AI agent ---------- */

function chatProviderLabel(provider) {
  return String(provider || "other")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function preferredChatModel(models) {
  const exact = models.find((model) => model.id === "google/gemini-2.5-flash-lite");
  if (exact) return exact.id;
  const flash = models.find((model) => model.free && /flash/i.test(model.modelID));
  if (flash) return flash.id;
  const free = models.find((model) => model.free);
  if (free) return free.id;
  return models[0]?.id || "";
}

function populateChatModels(selected) {
  const current = selected || els.chatModel.value || state.chatConfig?.model || "";
  els.chatModel.innerHTML = "";
  if (!state.chatModels.length) {
    els.chatModel.add(new Option(t("chatModelsEmpty"), current));
    els.chatModel.disabled = true;
    return;
  }
  els.chatModel.disabled = false;
  const groups = new Map();
  for (const model of state.chatModels) {
    if (!groups.has(model.providerID)) groups.set(model.providerID, []);
    groups.get(model.providerID).push(model);
  }
  for (const [provider, items] of groups) {
    const group = document.createElement("optgroup");
    group.label = chatProviderLabel(provider);
    for (const model of items) {
      const option = new Option(model.name || model.modelID, model.id);
      option.title = `${model.id}${model.context ? ` · ${model.context} ctx` : ""}`;
      group.append(option);
    }
    els.chatModel.append(group);
  }
  const wanted = current || preferredChatModel(state.chatModels);
  if (wanted && !state.chatModels.some((model) => model.id === wanted)) {
    els.chatModel.add(new Option(wanted, wanted));
  }
  els.chatModel.value = wanted || state.chatModels[0].id;
}

function populateChatAgents(selected) {
  const current = selected || els.chatAgent.value || state.chatConfig?.agent || "build";
  els.chatAgent.innerHTML = "";
  const agents = state.chatAgents.length ? state.chatAgents : [{ id: "build", name: "Build" }];
  for (const agent of agents) {
    els.chatAgent.add(new Option(agent.name || agent.id, agent.id));
  }
  if (!state.chatAgents.length) {
    els.chatAgent.disabled = true;
    els.chatAgent.innerHTML = "";
    els.chatAgent.add(new Option(t("chatAgentsEmpty"), current || "build"));
    return;
  }
  els.chatAgent.disabled = false;
  if (current && !agents.some((agent) => agent.id === current)) {
    els.chatAgent.add(new Option(current, current));
  }
  els.chatAgent.value = current || agents[0].id;
}

function chatProviders() {
  const list = state.chatConfig?.direct?.providers;
  return Array.isArray(list) ? list : [];
}

function chatProvider(id = state.chatProvider) {
  return chatProviders().find((provider) => provider.id === id) || null;
}

function activeChatProvider() {
  return chatProvider() || chatProviders()[0] || null;
}

function renderChatProviderTabs() {
  if (!els.chatProviderTabs) return;
  for (const button of els.chatProviderTabs.querySelectorAll("[data-provider]")) {
    const active = button.dataset.provider === state.chatProvider;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
  }
}

function renderChatProvider(providerId = state.chatProvider) {
  const provider = chatProvider(providerId) || chatProviders()[0] || null;
  if (!provider) return;
  state.chatProvider = provider.id;
  renderChatProviderTabs();
  els.chatDirectBase.value = provider.baseUrl || "";
  els.chatDirectModel.value = provider.model || "";
  els.chatDirectKey.value = "";
  els.chatClearKey.checked = false;
  els.chatKeyHint.hidden = !provider.hasKey;
  els.chatKeyHint.textContent = provider.hasKey
    ? t("chatKeySaved", { hint: provider.keyHint || "" })
    : t("chatKeyNone");
  els.chatModelPresets.innerHTML = "";
  for (const model of provider.models || []) {
    els.chatModelPresets.append(new Option(model.name || model.id, model.id));
  }
  if (els.chatProviderKeyLink) {
    const hasLink = Boolean(provider.keyUrl);
    els.chatProviderKeyLink.hidden = !hasLink;
    if (hasLink) els.chatProviderKeyLink.href = provider.keyUrl;
  }
  if (els.chatProviderNote) {
    const parts = [
      provider.protocol === "anthropic" ? t("chatProtocolAnthropic") : t("chatProtocolOpenAI"),
    ];
    if (provider.id === "custom") parts.push(t("chatCustomNote"));
    els.chatProviderNote.textContent = parts.join(" · ");
    els.chatProviderNote.hidden = false;
  }
}

function populateChatProviders(selected) {
  const list = chatProviders();
  if (!list.length) return;
  const current = list.some((provider) => provider.id === selected) ? selected : list[0].id;
  renderChatProvider(current);
}

function renderChatStatus() {
  const backend = els.chatBackend.value;
  const opencode = state.chatOpenCode;
  const provider = activeChatProvider();
  let ready = false;
  let label = "";
  if (!state.chatLoaded) {
    label = t("chatChecking");
  } else if (backend === "opencode") {
    ready = Boolean(opencode?.available);
    label = opencode?.available
      ? t("chatReady", { version: opencode.version || "" })
      : t("chatMissing");
  } else if (!provider) {
    label = t("chatDirectMissing");
  } else {
    ready = Boolean(provider.hasKey && (provider.baseUrl || provider.model));
    label = `${provider.label} · ${ready ? t("chatDirectReady") : t("chatDirectMissing")}`;
  }
  els.chatStatus.classList.toggle("ok", state.chatLoaded && ready);
  els.chatStatus.classList.toggle("bad", state.chatLoaded && !ready);
  const dot = els.chatStatus.querySelector(".dot");
  if (dot) dot.className = `dot ${state.chatLoaded ? (ready ? "ok" : "bad") : "pending"}`;
  els.chatStatusText.textContent = label;
}

function applyChatConfig(config) {
  if (!config) return;
  state.chatConfig = config;
  state.chatProvider = config.direct?.provider || chatProviders()[0]?.id || "custom";
  els.chatBackend.value = config.backend === "direct" ? "direct" : "opencode";
  els.chatPermission.value = ["auto", "confirm", "code"].includes(config.permission)
    ? config.permission
    : "auto";
  els.chatDirectSystem.value = config.direct?.system || "";
  populateChatProviders(state.chatProvider);
  populateChatModels(config.model);
  populateChatAgents(config.agent);
  renderChatStatus();
}

async function loadChatConfig({ reload = false } = {}) {
  if (state.chatLoading || state.chatSaving) return;
  state.chatLoading = true;
  try {
    const configResponse = await fetch("/api/chat/config", { cache: "no-store" });
    const configData = await configResponse.json().catch(() => ({}));
    if (!configResponse.ok || !configData.ok) {
      throw new Error(configData.error || `HTTP ${configResponse.status}`);
    }
    state.chatOpenCode = configData.opencode || null;
    state.chatConfig = configData.config;
    applyChatConfig(configData.config);

    if (reload || !state.chatModels.length || !state.chatAgents.length) {
      const [modelsData, agentsData] = await Promise.all([
        fetch("/api/chat/models", { cache: "no-store" })
          .then((response) => response.json().catch(() => ({})))
          .catch(() => ({})),
        fetch("/api/chat/agents", { cache: "no-store" })
          .then((response) => response.json().catch(() => ({})))
          .catch(() => ({})),
      ]);
      if (Array.isArray(modelsData.models)) state.chatModels = modelsData.models;
      if (Array.isArray(agentsData.agents)) state.chatAgents = agentsData.agents;
      populateChatModels(configData.config.model);
      populateChatAgents(configData.config.agent);
    }
    state.chatLoaded = true;
    renderChatStatus();
    return true;
  } catch (error) {
    state.chatLoaded = true;
    renderChatStatus();
    showToast(t("chatLoadFailed", { error: error.message }), "error", 4600);
    return false;
  } finally {
    state.chatLoading = false;
  }
}

async function saveChatConfig({ silent = false } = {}) {
  if (state.chatSaving) return false;
  state.chatSaving = true;
  els.chatSave.disabled = true;
  try {
    const provider = activeChatProvider();
    const response = await fetch("/api/chat/config", {
      method: "PATCH",
      headers: { "content-type": "application/json", "x-forma-request": "1" },
      body: JSON.stringify({
        backend: els.chatBackend.value,
        permission: els.chatPermission.value,
        model: els.chatModel.value,
        agent: els.chatAgent.value,
        direct: {
          provider: provider?.id || state.chatProvider,
          baseUrl: els.chatDirectBase.value.trim(),
          model: els.chatDirectModel.value.trim(),
          system: els.chatDirectSystem.value,
          apiKey: els.chatDirectKey.value,
          clearKey: els.chatClearKey.checked,
        },
      }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || `HTTP ${response.status}`);
    state.chatOpenCode = data.opencode || state.chatOpenCode;
    applyChatConfig(data.config);
    if (!silent) showToast(t("chatSaved"));
    return true;
  } catch (error) {
    showToast(t("chatSaveFailed", { error: error.message }), "error", 4600);
    return false;
  } finally {
    state.chatSaving = false;
    els.chatSave.disabled = false;
  }
}

async function testChatProviderConnection() {
  if (state.chatTesting) return;
  state.chatTesting = true;
  const label = els.chatTestProvider.textContent;
  els.chatTestProvider.disabled = true;
  els.chatTestProvider.textContent = t("chatTesting");
  try {
    if (els.chatDirectKey.value.trim()) {
      const saved = await saveChatConfig({ silent: true });
      if (!saved) return;
    }
    const provider = activeChatProvider();
    if (!provider?.hasKey) {
      showToast(t("chatTestMissing"), "info", 4200);
      return;
    }
    const response = await fetch("/api/chat/providers/test", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forma-request": "1" },
      body: JSON.stringify({ provider: provider.id }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || `HTTP ${response.status}`);
    showToast(t("chatTestOk", { provider: data.label || provider.label, model: data.model || "" }), "ok", 5200);
  } catch (error) {
    showToast(t("chatTestFailed", { error: error.message }), "error", 5600);
  } finally {
    state.chatTesting = false;
    els.chatTestProvider.disabled = false;
    els.chatTestProvider.textContent = label;
  }
}

function chatAccountStatus(account) {
  if (account?.loggedIn === true) return { label: t("chatAccountLoggedIn"), dot: "ok" };
  if (!account?.available) return { label: t("chatAccountMissing"), dot: "bad" };
  if (account.loggedIn === null) return { label: t("chatAccountAvailable"), dot: "ok" };
  return { label: t("chatAccountNotLoggedIn"), dot: "pending" };
}

function renderChatAccounts() {
  if (!els.chatAccounts) return;
  els.chatAccounts.innerHTML = "";
  const accounts = Array.isArray(state.chatAccounts) ? state.chatAccounts : [];
  if (!accounts.length) {
    const empty = document.createElement("p");
    empty.className = "settings-note";
    empty.textContent =
      state.chatAccountsLoading || !state.chatAccountsLoaded
        ? t("chatChecking")
        : t("chatAccountsEmpty");
    els.chatAccounts.append(empty);
    return;
  }

  for (const account of accounts) {
    const status = chatAccountStatus(account);
    const card = document.createElement("div");
    card.className = "chat-account";
    card.dataset.account = account.id;

    const head = document.createElement("div");
    head.className = "chat-account-head";
    const title = document.createElement("b");
    title.textContent = account.label;
    const badge = document.createElement("span");
    badge.className = "chat-account-status";
    const badgeDot = document.createElement("i");
    badgeDot.className = `dot ${status.dot}`;
    badge.append(badgeDot, document.createTextNode(status.label));
    head.append(title, badge);

    const meta = document.createElement("div");
    meta.className = "chat-account-meta";
    if (!account.available) {
      meta.textContent = account.error || t("chatAccountMissing");
    } else if (account.id === "antigravity") {
      meta.textContent = account.note || t("chatAntigravityNote");
    } else {
      const bits = [account.command ? `$ ${account.command}` : "", account.method || ""].filter(Boolean);
      if (account.detail) bits.push(account.detail.split("\n").join(" · "));
      meta.textContent = bits.join(" · ") || t("chatAccountAvailable");
    }
    card.append(head, meta);

    const actions = document.createElement("div");
    actions.className = "chat-account-actions";
    if (account.available && account.id !== "antigravity") {
      const login = document.createElement("button");
      login.type = "button";
      login.className = "mini-btn";
      login.dataset.accountLogin = account.id;
      login.textContent = t("chatAccountLogin");
      actions.append(login);
    }
    if (account.id === "antigravity") {
      const mcp = document.createElement("button");
      mcp.type = "button";
      mcp.className = "mini-btn";
      mcp.dataset.accountTab = "mcp";
      mcp.textContent = t("integrationsTitle");
      actions.append(mcp);
    }
    card.append(actions);
    els.chatAccounts.append(card);
  }
}

async function loadChatAccounts() {
  if (!els.chatAccounts || state.chatAccountsLoading) return;
  state.chatAccountsLoading = true;
  renderChatAccounts();
  try {
    const response = await fetch("/api/chat/accounts", { cache: "no-store" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || `HTTP ${response.status}`);
    state.chatAccounts = Array.isArray(data.accounts) ? data.accounts : [];
  } catch (error) {
    state.chatAccounts = [];
    showToast(t("chatLoadFailed", { error: error.message }), "error", 4200);
  } finally {
    state.chatAccountsLoading = false;
    state.chatAccountsLoaded = true;
    renderChatAccounts();
  }
}

async function openChatAccountLogin(id) {
  try {
    const response = await fetch("/api/chat/accounts/login", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forma-request": "1" },
      body: JSON.stringify({ id }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || `HTTP ${response.status}`);
    showToast(
      data.launched
        ? t("chatLoginOpening")
        : `${t("chatAccountLogin")}: ${data.command}`,
      "info",
      6200,
    );
    setTimeout(() => loadChatAccounts(), 5000);
  } catch (error) {
    showToast(t("chatLoginFailed", { error: error.message }), "error", 5200);
  }
}

async function reloadChatModels() {
  if (state.chatLoading || state.chatSaving) return;
  els.chatRefresh.disabled = true;
  els.chatRefresh.classList.add("spinning");
  try {
    if (await loadChatConfig({ reload: true })) showToast(t("chatReloaded"));
  } catch (error) {
    showToast(t("chatReloadFailed", { error: error.message }), "error", 4600);
  } finally {
    els.chatRefresh.disabled = false;
    els.chatRefresh.classList.remove("spinning");
  }
}

async function clearGallery() {
  if (!window.confirm(t("confirmClearGallery"))) return;
  els.clearGallery.disabled = true;
  try {
    const response = await fetch("/api/gallery", { method: "DELETE", headers: { "x-forma-request": "1" } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || `HTTP ${response.status}`);
    state.items = [];
    setGalleryCount(0);
    renderScene(null);
    showToast(t("galleryCleared"));
  } catch (error) {
    showToast(t("actionFailed", { error: error.message }), "error", 4200);
  } finally {
    els.clearGallery.disabled = false;
  }
}

function clearScript() {
  if (!window.confirm(t("confirmClearScript"))) return;
  try {
    localStorage.removeItem(STORAGE_CODE);
    localStorage.removeItem(STORAGE_EXAMPLE);
  } catch {
    // Ignore storage failures.
  }
  renderDataSummary();
  showToast(t("scriptCleared"));
}

function resetPrefs() {
  if (!window.confirm(t("confirmResetPrefs"))) return;
  try {
    localStorage.removeItem(STORAGE_PREFS);
  } catch {
    // Ignore storage failures.
  }
  els.view.value = "iso";
  els.size.value = "640";
  els.scene.checked = true;
  savePrefs();
  showToast(t("prefsReset"));
}

function setSettingsTab(name) {
  const groups = ["general", "chat", "mcp", "forma", "data"];
  const next = groups.includes(name) ? name : "general";
  for (const tab of document.querySelectorAll("[data-settings-tab]")) {
    const active = tab.dataset.settingsTab === next;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
  }
  for (const section of document.querySelectorAll("[data-settings-group]")) {
    section.hidden = section.dataset.settingsGroup !== next;
  }
  if (next === "forma" && !state.engineLoading && !state.engineBusy && Date.now() - state.engineCheckedAt > 60 * 1000) {
    loadEngineStatus({ silent: Boolean(state.engine) });
  }
  const layout = document.querySelector(".settings-layout");
  if (layout) layout.scrollTop = 0;
}

function bindSettingsTabs() {
  const tabs = Array.from(document.querySelectorAll("[data-settings-tab]"));
  for (const tab of tabs) {
    tab.addEventListener("click", () => setSettingsTab(tab.dataset.settingsTab));
    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const index = tabs.indexOf(tab);
      const step = event.key === "ArrowRight" ? 1 : -1;
      const target = tabs[(index + step + tabs.length) % tabs.length];
      setSettingsTab(target.dataset.settingsTab);
      target.focus();
    });
  }
}

function bindEvents() {
  for (const button of langButtons) {
    button.addEventListener("click", () => {
      if (button.dataset.lang === state.lang) return;
      applyLanguage(button.dataset.lang, { persist: true });
    });
  }

  for (const control of [els.view, els.size, els.scene]) {
    control.addEventListener("change", () => {
      savePrefs();
      showToast(t("settingsSaved"));
    });
  }

  els.clearGallery.addEventListener("click", clearGallery);
  els.clearScript.addEventListener("click", clearScript);
  els.resetPrefs.addEventListener("click", resetPrefs);
  els.engineCheck.addEventListener("click", () => loadEngineStatus({ force: true }));
  els.engineInstall.addEventListener("click", runEngineAction);
  els.engineUpdate.addEventListener("click", runEngineAction);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return;
    if (Date.now() - state.engineCheckedAt < 5 * 60 * 1000) return;
    loadEngineStatus({ silent: true });
  });
  els.refreshIntegrations.addEventListener("click", refreshIntegrations);
  els.mcpMode.addEventListener("change", () => {
    state.mcpMode = els.mcpMode.value === "npx" ? "npx" : "local";
    saveMcpMode();
    renderIntegrations();
  });
  els.mcpTest.addEventListener("click", testMcpConnection);
  els.mcpCopy.addEventListener("click", copySelectedConfig);
  els.genericCopy.addEventListener("click", copySelectedConfig);
  els.agentsGrid.addEventListener("click", handleAgentAction);
  els.chatBackend.addEventListener("change", renderChatStatus);
  els.chatProviderTabs?.addEventListener("click", (event) => {
    const button = event.target.closest?.("[data-provider]");
    if (!button) return;
    renderChatProvider(button.dataset.provider);
    renderChatStatus();
  });
  els.chatTestProvider?.addEventListener("click", testChatProviderConnection);
  els.chatAccountsRefresh?.addEventListener("click", loadChatAccounts);
  els.chatAccounts?.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const login = target.closest("[data-account-login]");
    if (login) {
      openChatAccountLogin(login.dataset.accountLogin);
      return;
    }
    const tab = target.closest("[data-account-tab]");
    if (tab) setSettingsTab(tab.dataset.accountTab);
  });
  els.chatSave.addEventListener("click", () => saveChatConfig());
  els.chatRefresh.addEventListener("click", reloadChatModels);
  window.addEventListener("focus", refreshStatus);
  window.addEventListener("message", (event) => {
    if (event.origin !== window.location.origin || !event.data) return;
    if (event.data.type !== "devill-settings-tab") return;
    if (!document.documentElement.classList.contains("embed-mode")) return;
    setSettingsTab(event.data.tab);
  });
  bindSettingsTabs();
}

loadMcpMode();
loadPrefs();
applyLanguage(state.lang);
setSettingsTab("general");
bindEvents();
refreshStatus();
refreshIntegrations();
loadChatConfig();
loadChatAccounts();
loadEngineStatus({ silent: true });
startEngineAutoCheck();
