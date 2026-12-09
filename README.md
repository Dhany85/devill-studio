# Devill Studio

**Devill Studio** adalah dashboard web lokal untuk [Forma](https://github.com/wrong-nebula/forma) — engine pemodelan 3D headless pure-Rust untuk AI agent. UI ini menjalankan **WASM engine resmi** langsung di mesin lokal, tanpa GPU dan tanpa Blender.

![Devill Studio](https://img.shields.io/badge/engine-forma--3d%200.4.6-22d3ee) ![License](https://img.shields.io/badge/license-GPL--3.0--or--later-blue)

## Fitur

- **Pilihan bahasa English / Indonesia** di header (default Indonesia). Pilihan disimpan di `localStorage` dan tetap aktif setelah reload.
- **Galeri model contoh** dalam dialog tersendiri, dibuka lewat tombol **Contoh** di header — dashboard tetap bersih. **30 template teruji** mencakup braket, gear dan pasangan gear, pulley, pengikat berulir, kopling, enclosure dan casing, penyangga ponsel, pengait dinding, vas, mug, botol, mangkuk, papan nama, organizer meja, impeler, gelang, hingga patung tiga bagian. Setiap template tampil dengan thumbnail render persegi, label/tag/deskripsi dua bahasa, badge **Aktif**, dan CTA **Gunakan model**. Jika editor berisi pekerjaan lain, penggantian dikonfirmasi lebih dulu dan bisa diurungkan lewat toast.
- **Galeri hasil 3D** dalam dialog di halaman Studio: setiap render sukses diarsipkan otomatis (dedupe SHA1 berdasarkan kode + pengaturan render, maksimal 60 hasil). Halaman Galeri menampilkan versi terbaru per model secara default, dengan pencarian, filter contoh/kustom/favorit, sort, pratinjau bernavigasi, tombol bintang untuk menandai favorit (tersimpan di `localStorage`), unduh GLB/PNG/.forma, hapus per item, dan tombol **Buka di studio** yang memvalidasi source lalu mencadangkan pekerjaan lama.
- **Pengaturan** dalam dialog di halaman Studio: scene render terakhir, default view/resolusi, bahasa, dan data lokal.
- **Pasang & perbarui engine dari GitHub**: tab **Forma** di Pengaturan mendeteksi rilis resmi terbaru dari [wrong-nebula/forma](https://github.com/wrong-nebula/forma), menampilkan versi terpasang vs rilis terbaru, dan menyediakan tombol **Pasang Forma** atau **Perbarui Forma**. Engine dimuat secara lazy, jadi Devill Studio tetap bisa dibuka meski folder `forma/` hilang; selama engine belum terdeteksi, tombol **Pasang Forma** selalu tersedia dan klik tombol menjalankan instalasi otomatis. Pemeriksaan berjalan saat halaman dibuka, saat tab Forma dibuka, saat jendela kembali aktif, dan setiap 15 menit; rilis baru ditandai di tab Forma. Selama proses, UI menampilkan indikator progres bertahap (memeriksa rilis, mengunduh, ekstraksi, verifikasi, cadangan, pemasangan) lengkap dengan ukuran, kecepatan unduh, dan perkiraan sisa waktu bila tersedia. Sebelum file engine diganti, folder lama dicadangkan ke `data/backups/`, dan studio meminta restart agar WASM baru dimuat.
- **Integrasi MCP & deteksi agen AI**: status server Forma MCP, uji koneksi, salin config per klien, serta deteksi OpenCode, Claude Code, Claude Desktop, Codex, Antigravity, Cursor, VS Code, Windsurf, Gemini CLI, Qwen Code, Kiro, dan Zed yang terpasang di perangkat.
- **Chat AI di dalam kartu Devill-Pipe**: header kartu punya switch **Editor | Chat**. Mode Chat menggantikan editor tanpa menutup viewer 3D, memakai **OpenCode** atau **API langsung** (Google Gemini, OpenAI/Codex, Anthropic Claude, dan endpoint OpenAI-compatible) dengan streaming, satu pemilih provider terpadu, pemilih model/agen, indikator provider aktif di header Studio, markdown, code block, riwayat lokal, tombol stop, dan penerapan blok `forma` langsung ke studio. Halaman chat penuh tetap tersedia lewat tautan **Chat penuh**.
- **Izin aksi chat**: **Otomatis** (default) menerapkan dan menjalankan model tanpa konfirmasi; mode **Tanya dulu** menanyakan sebelum menerapkan; mode **Kode saja** menyembunyikan tombol terapkan.
- **Editor Devill-Pipe** dengan line numbers, autosave, buka/simpan `.forma`, copy, drag-and-drop file, tombol **Lipat** untuk soft-wrap, pencarian/penggantian dalam skrip (`Ctrl+F` cari, `Ctrl+H` ganti, `Enter`/`Shift+Enter` antar kecocokan, tombol ganti satu/semua), dan **Referensi cepat** berisi snippet yang bisa diklik.
- **Alat Forma** (tombol **Forma** di header): tab **Diagnosa** (lint, temuan, kontak antar-part, kotak mentah), **Fitur mesh** (silinder/bor, bidang, ketebalan dinding, simetri), **Spesifikasi** (referensi bahasa, topik deform/curves/UV/normals/remesh/scene, GBNF, dialek Forma-Pipe/DSL), dan **Impor** (GLB/OBJ/STL maksimal 16 MB, disimpan sebagai aset `load("nama")`). Pilihan satuan, dialek, dan strict dipakai konsisten oleh Jalankan, diagnosa, fitur, isolasi part, dan ekspor.
- **Viewer 3D interaktif** (GLB via `<model-viewer>`, di-vendor lokal — tidak butuh CDN) dengan reset kamera, auto-rotate, dan **layar penuh** untuk tab **3D**, **Render**, dan **Blueprint**. Tab, zoom, serta tombol keluar tetap terjangkau selama fullscreen; `Esc` keluar, orientasi layar menyesuaikan ulang, dan overlay fallback dipakai bila Fullscreen API ditolak atau tidak tersedia.
- **Layout responsif** dari ponsel 320 px hingga desktop 2560 px: studio, chat, pengaturan, dan galeri menyesuaikan lebar/tinggi layar, termasuk layar laptop pendek, tablet, serta Android portrait/landscape. Safe-area dipakai untuk notch, dan tinggi composer chat mengikuti keyboard virtual.
- **Scene multi-part**: daftar parts dengan status watertight; klik part di halaman Pengaturan untuk mengisolasi geometrinya di studio.
- **Render PNG** studio (isometrik/quad/front/top/…, 512–1280 px) dengan zoom 1–4× lewat tombol +/−, roda mouse yang berpusat di kursor, drag untuk pan, dan reset via tombol atau double-click.
- **Blueprint SVG** 4-view dengan dimensi dan info mesh, plus kontrol zoom/pan yang sama seperti tab Render.
- **Statistik model**: parts, faces, vertices, volume dengan satuan, watertight, waktu evaluasi, topologi (edges, triangles, genus, non-manifold, boundary, luas permukaan, bounding box). Angka mengikuti locale aktif (ID/EN).
- **Ekspor** GLB, STEP (AP214), STL, 3MF, OBJ, PNG, dan SVG — untuk seluruh scene atau part terpilih.
- **Error state** yang menampilkan pesan parser/invariant dari engine.
- Server hanya listen di `127.0.0.1`.

## Menjalankan

```powershell
cd "F:\FORMA 3D"
npm start
```

Buka <http://127.0.0.1:4173>.

Atau tanpa terminal:

| File | Fungsi |
| --- | --- |
| `start.cmd` | Menjalankan server di background, menulis PID ke `data/devill-studio.pid`, menunggu `/api/health`, lalu membuka browser. Log ada di `data/server.log` dan `data/server.err.log`. |
| `stop.cmd` | Menghentikan proses dari PID file (fallback: listener port 4173). |

> Prasyarat: Node.js 18+ (di mesin ini Node 26). `node_modules` sudah terpasang. Runtime engine Forma (lib + WASM) disertakan di folder `forma/`, dan aplikasi tetap bisa dibuka tanpa folder itu karena menawarkan **Pasang Forma** di Pengaturan. Sumber pemasangan hanya rilis resmi GitHub `wrong-nebula/forma`, bukan npm. Perintah `tar` harus tersedia (bawaan Windows 10+).

## Cara pakai

1. Klik **Contoh** di header, lalu pilih **Gunakan model** — atau tulis script Forma-Pipe sendiri. Jika editor sudah berisi pekerjaan lain, konfirmasi penggantian muncul dan pekerjaan lama dicadangkan untuk **Urungkan**.
2. Atur **Tampilan**, resolusi **Render**, dan **Semua part** bila model punya beberapa part.
3. Klik **Jalankan model** (atau `Ctrl+Enter`).
4. Lihat tab **3D**, **Render**, dan **Blueprint**. Untuk mengisolasi part, buka **Pengaturan → Scene saat ini**, lalu klik salah satu part.
5. Klik **Ekspor** untuk mengunduh mesh/CAD atau gambar. **Simpan** (`Ctrl+S`) menyimpan script sebagai `.forma`.
6. Buka **Galeri** di header untuk melihat hasil render yang diarsipkan otomatis.
7. Buka **Forma** di header untuk mendiagnosa model, membaca fitur mesh per part, menyalin spesifikasi bahasa/GBNF, atau mengimpor mesh sebagai aset.
8. Di kartu **Devill-Pipe**, pilih **Chat** pada switch header untuk meminta model baru atau memperbaiki script. Saat balasan memuat blok kode `forma`, script otomatis diterapkan ke studio (mode izin **Otomatis**). Pilihan mode terakhir disimpan di `localStorage` dan dipulihkan saat halaman dibuka lagi.
9. Buka **Pengaturan** (ikon gerigi) untuk default render, data lokal, integrasi MCP/agen AI, konfigurasi Chat & AI agent, serta pasang/perbarui engine Forma dari GitHub di tab **Forma**.
10. Ganti bahasa kapan saja lewat tombol **EN / ID** di header.

Contoh script:

```forma
flange = box(4, 2, 0.4)
  | mat("brushed_steel", color=(0.55, 0.68, 0.85), metallic=0.9, roughness=0.25)
  | cut(cyl(0.5, 1))
  | cut(cyl(0.25, 1), at=[(-1.4,-0.5,0), (1.4,0.5,0)])
```

## Engine Forma bawaan

Folder `forma/` berisi runtime resmi **Forma 0.4.6** (commit upstream `48d3a9879a6b3662c47b7647edee0e91d1ef3d6c`) yang cukup untuk menjalankan dashboard tanpa build Rust:

```text
forma/
  lib/             API JavaScript/TypeScript untuk Node, Bun, Deno, dan edge runtime
  wasm/forma.wasm  Binary WASM yang dipakai dashboard
  bin/             CLI dan MCP server
  grammar/         GBNF opsional
  package.json     Metadata versi
  LICENSE          GPL-3.0
```

Dashboard mengimpor engine langsung dari `forma/lib/index.mjs` (lihat `server.mjs` dan `scripts/build-thumbnails.mjs`). Source Rust lengkap, test, benchmark, dan dokumentasi pengembangan tidak disertakan agar project tetap ringkas; ambil dari repositori resmi bila ingin membangun ulang WASM.

### Pasang & perbarui dari GitHub

Fitur **Forma engine** memakai jalur rilis resmi, bukan registry npm:

- Metadata versi diambil dari `https://api.github.com/repos/wrong-nebula/forma/releases/latest`.
- Arsip yang dipasang diunduh dari `https://codeload.github.com/wrong-nebula/forma/tar.gz/refs/tags/v<versi>`.
- Sebelum dipasang, `forma-updater.mjs` memvalidasi `package.json` (`forma-3d`, versi sama dengan tag), `lib/index.mjs`, `bin/forma.mjs`, `wasm/forma.wasm`, dan `LICENSE`. Arsip resmi sudah memuat WASM siap pakai sehingga tidak perlu build Rust.
- Folder `forma/` lama dipindahkan ke `data/backups/forma-<versi>-<waktu>`. Jika penyalinan gagal, cadangan dikembalikan.
- Server memuat engine Forma secara lazy, sehingga halaman Pengaturan dan tombol **Pasang Forma** tetap dapat dipakai saat folder `forma/` belum ada.
- Selama instalasi/pembaruan, UI menampilkan tahap proses, ukuran terunduh, kecepatan unduh, dan perkiraan sisa waktu bila `Content-Length` tersedia; tombol aksi dinonaktifkan agar tidak ada instalasi ganda. Endpoint mengirim event progres NDJSON bila klien meminta `Accept: application/x-ndjson`.
- Setelah berhasil, restart Devill Studio (`stop.cmd`, lalu `start.cmd`) agar server memuat WASM versi baru. Versi yang sedang dimuat dan versi terpasang ditampilkan terpisah di kartu engine.

Pemeriksaan otomatis memakai cache server 10 menit dan hanya memanggil GitHub API tanpa token. Pemeriksaan diperbarui saat tab Forma dibuka, saat jendela kembali aktif setelah 5 menit, dan setiap 15 menit. Jika kuota GitHub API tercapai, kartu menampilkan pesan dan tombol **Periksa pembaruan GitHub** dapat dicoba lagi nanti; tombol **Pasang Forma** tetap tampil saat engine belum terpasang.

Untuk membangun ulang WASM, clone source resmi Forma (tag `v0.4.6`) di luar project dan ikuti instruksi upstream (`npm run build:wasm`, butuh Rust + target `wasm32-unknown-unknown`; di Windows gunakan Git Bash/WSL karena script upstream memakai sintaks shell POSIX). Salin hasil `wasm/forma.wasm` ke `forma/wasm/forma.wasm`, lalu restart server (`stop.cmd` lalu `start.cmd`). Di mesin ini `cargo` belum terpasang, sehingga dashboard memakai binary `forma/wasm/forma.wasm` yang sudah ada.

> Folder `forma/` memiliki lisensi **GPL-3.0-or-later**. Jika project ini dipublikasikan, sertakan juga `forma/LICENSE` dan atribusi ke [wrong-nebula/forma](https://github.com/wrong-nebula/forma).

## Parity Forma

Forma 0.4.6 tidak menyertakan UI interaktif resmi; permukaan fiturnya adalah CLI, API WASM/JS, MCP, dan dokumentasi. Devill Studio memetakan permukaan tersebut ke UI:

| Permukaan Forma | Di Devill Studio |
| --- | --- |
| `eval` / sesi stateful, dialek Forma-Pipe & Forma-DSL, `strict`, `units()` | **Jalankan model** + **Forma → Satuan/Dialek/Strict** |
| `inspect`, statistik topologi, part terisolasi | Panel statistik, **Detail topologi**, **Pengaturan → Scene saat ini** |
| `lint` (+ `includeRawBox`), kontak antar-part | **Forma → Diagnosa** |
| `features(part)` (silinder/bor, bidang, ketebalan dinding, simetri) | **Forma → Fitur mesh** |
| `spec()` / `specTopic()` / GBNF | **Forma → Spesifikasi** |
| `load()` + `insertAsset()` (`.glb`, `.obj`, `.stl`) | **Forma → Impor** + daftar aset tersimpan |
| Ekspor GLB/STEP/3MF/STL/OBJ/SVG/PNG | Tombol **Ekspor** |
| Render view/resolusi, scene multi-part | Toolbar **Tampilan/Render/Cakupan** + **Pengaturan** |
| Arsip hasil, `modelKey`, versi | **Galeri** |
| MCP `eval`/`inspect`/`tx`/`export` | **Pengaturan → MCP & agen AI** (registrasi/uji server) |

Batas yang sengaja tidak dibuat sebagai kontrol palsu: ekspor `.blend` (butuh Blender bridge), flag CLI native (`--contact-tolerance`, `--report-disjoint`, `--no-fs`, `--yup`), serta kontrol snapshot `tx`/`syncStatus` (sesi dashboard bersifat per-evaluasi; undo editor dan undo toast tetap tersedia). Runtime `forma/` tidak diubah oleh aplikasi; hanya fitur **Pasang/Perbarui Forma** yang menggantinya dengan arsip rilis resmi GitHub setelah membuat cadangan.

## Galeri & Pengaturan

- Setiap render sukses otomatis diarsipkan ke `public/output/gallery/` (GLB, PNG, source `.forma`, dan `index.json`). Hasil dengan kode dan pengaturan render (view/resolusi/scene) identik tidak diduplikasi (SHA1), dan arsip dibatasi 60 entri terbaru. Source disimpan agar **Buka di studio** bisa memvalidasi ulang sebelum menerapkan model. Penulisan `index.json` memakai file sementara lalu rename agar tidak korup saat dua render berdekatan.
- Halaman **Galeri** mengelompokkan hasil berdasarkan hash kode model. Secara default hanya versi terbaru yang tampil; centang **Semua versi** untuk melihat seluruh arsip. Toolbar menyediakan pencarian nama/part, filter **Contoh/Kustom/Favorit**, sort terbaru/terlama/nama, dan ringkasan jumlah. Kartu menampilkan render persegi tanpa label view yang terbakar, volume dengan satuan, status kedap air, serta aksi favorit/buka/unduh/hapus; dialog pratinjau mendukung navigasi sebelumnya/berikutnya dengan tombol panah dan tombol favorit. Favorit disimpan per hash model di `localStorage` (`devill-studio-gallery-favorites-v1`), bertahan setelah reload, dan filter **Favorit** menampilkan empty state khusus bila belum ada yang ditandai.
- **Buka di studio** mengambil source lewat API, memvalidasinya dengan engine, lalu meminta konfirmasi jika editor berisi skrip lain. Pekerjaan lama dicadangkan ke `devill-studio-backup-v1` dan bisa dipulihkan lewat **Urungkan** pada toast. Di mode embed, Galeri mengirim `devill-open-gallery-item` ke Studio agar konfirmasi dan penerapan ditangani halaman induk.
- Halaman **Pengaturan** menyimpan default view/resolusi, menampilkan scene render terakhir beserta daftar part, dan menyediakan pengelolaan data lokal. Tab ringkas **Umum**, **Chat**, **MCP**, **Forma**, dan **Data** berada di bar header dialog, sejajar dengan judul, agar tidak perlu di-scroll pada tampilan desktop. Dialog menyesuaikan tingginya dengan konten tab aktif (dibatasi tinggi viewport), kartu **Umum** dan **Data** dibuat sejajar, dan tab **Data** memisahkan informasi galeri dari data browser. Tab **Chat** mencakup pilihan backend OpenCode atau API langsung, tab provider **Google Gemini / OpenAI-Codex / Anthropic Claude / OpenAI-compatible** dengan Base URL, model, kunci API per provider, uji koneksi, penghapusan kunci, serta kartu status akun resmi OpenCode, Claude Code, Codex, dan Antigravity dengan tombol login CLI. Tab **Forma** memiliki halaman penuh sendiri untuk memeriksa, memasang, dan memperbarui engine dari rilis resmi GitHub, lengkap dengan versi terpasang, rilis terbaru, panel sumber rilis, status pemeriksaan, serta tombol aksi yang hanya muncul saat benar-benar diperlukan. Tata letak dua kolom di dalam tab menjaga informasi tetap lega dan tidak berdesakan dengan kartu galeri/data.
- Klik part pada kartu **Scene saat ini** untuk membuka studio dan mengisolasi part tersebut.
- Tombol Galeri dan Pengaturan membuka dialog di halaman Studio, sama seperti tombol Model contoh. Halaman `/gallery.html` dan `/settings.html` tetap dapat dibuka langsung.

## MCP & agen AI

Server MCP lokal berada di `forma/bin/forma-mcp.mjs` (stdio) dengan tools `eval`, `inspect`, `tx`, dan `export`.

Halaman **Pengaturan → MCP & agen AI**:

- Menampilkan versi engine, status server, dan tombol **Uji koneksi** (handshake MCP + `tools/list`).
- Mendeteksi agen AI yang terpasang lewat `PATH`, lokasi aplikasi, dan file config umum: OpenCode, Claude Code, Claude Desktop, Codex, Antigravity, Cursor, VS Code, Windsurf, Gemini CLI, Qwen Code, Kiro, dan Zed.
- Menyalin snippet config sesuai skema tiap klien.
- Mendaftarkan atau menghapus server `forma` untuk klien JSON yang aman dan Codex (`config.toml`). Sebelum menulis, file config dicadangkan sebagai `<nama>.bak-forma-<timestamp>`; penulisan memakai file sementara lalu rename. Klien lain tetap memakai salin config manual.
- Dua mode koneksi:
  - **Lokal**: `node <project>/forma/bin/forma-mcp.mjs` — memakai engine yang ada di folder proyek.
  - **npx**: `npx -y -p forma-3d forma-3d-mcp` — memakai paket `forma-3d` yang dipublikasikan.

Registrasi hanya menulis ke file config klien di mesin ini. Endpoint mutasi menolak request dari origin non-lokal.

## Chat AI

Chat tertanam di kartu **Devill-Pipe** pada dashboard. Klik switch **Editor | Chat** di header kartu; mode Chat menggantikan editor sementara viewer 3D di kanan tetap tampil. Pilihan mode terakhir disimpan di `localStorage` (`devill-studio-pane-v1`) dan dipulihkan saat halaman dibuka lagi. Tombol **Chat penuh** di header kartu membuka halaman `/chat.html` di tab baru untuk riwayat dan ruang percakapan yang lebih besar.

Chat memakai satu select **Provider** yang menyatukan backend dan provider: **OpenCode**, **Google Gemini**, **OpenAI / Codex**, **Anthropic Claude**, dan **OpenAI-compatible**. Tidak ada switch backend atau dropdown provider kedua.

- **OpenCode** (default): menjalankan CLI `opencode run --format json` dengan model dan agen yang dipilih, lalu men-stream event NDJSON ke browser. Prompt dan konteks dikirim lewat stdin (bukan argumen CLI). Tool call ditampilkan sebagai kartu, sesi bisa dihentikan, dan riwayat OpenCode ikut dihapus saat percakapan dihapus. Pada mode **Tanya dulu**/**Kode saja**, chat memakai agen bawaan `forma-confirm`/`forma-code` yang menolak semua tool.
- **API langsung**: pilih **Google Gemini**, **OpenAI / Codex**, **Anthropic Claude**, atau **OpenAI-compatible** pada select Provider. Gemini/OpenAI memakai `/chat/completions`; Claude memakai Messages API native `/v1/messages` dengan header `x-api-key`. Semua memakai streaming SSE, tanpa perantara OpenCode. Base URL, model, system prompt, dan API key diatur per provider di **Pengaturan → Chat & AI agent**.

Perilaku chat:

- Tombol **☰** di header chat membuka panel riwayat sebagai drawer dari kiri; panel ditutup lewat tombol **×**, klik backdrop, atau **Esc**, dan fokus keyboard kembali ke tombol pembuka.
- Saat **OpenCode** dipilih, pemilih model menampilkan seluruh model OpenCode dan chip **AI <Provider>** di topbar menunjukkan provider model aktif. Saat provider API langsung dipilih, model memakai preset provider tersebut (misalnya Gemini 2.5 Flash-Lite untuk Google Gemini) dan agen/lampiran dinonaktifkan. Halaman chat penuh memakai dropdown bertema gelap yang sama dengan Studio.
- Lampiran gambar, PDF, dan teks (maksimal 4 file × 5 MB) diunggah ke `data/chat/uploads`, diteruskan ke OpenCode lewat `--file`, lalu dihapus setelah pesan selesai. Lampiran hanya tersedia pada backend OpenCode.
- Balasan dirender sebagai markdown; code block bisa disalin atau diterapkan ke studio.
- System prompt chat menyertakan referensi bahasa Forma-Pipe dari engine, contoh model yang benar, dan larangan sintaks Python/Blender/bpy, sehingga model menulis Forma-Pipe, bukan script asing.
- Setiap blok `forma` divalidasi lewat `POST /api/validate` sebelum diterapkan. Blok yang ditolak engine tidak menimpa editor, model, atau draft tersimpan; pesan error ditampilkan di balasan chat dan toast.
- Pada mode izin **Otomatis**, blok kode `forma` terakhir dari balasan divalidasi lalu diterapkan ke studio dan dijalankan. Mode **Tanya dulu** menampilkan tombol terapkan dengan dialog konfirmasi, sedangkan **Kode saja** menyembunyikan tombol terapkan sehingga kode hanya bisa disalin.
- Devill Studio menerima kode lewat `BroadcastChannel("devill-studio")` dengan fallback `localStorage`, sehingga dashboard yang sedang terbuka langsung merender ulang.
- Mode **Otomatis** menjalankan agen OpenCode pilihan dengan `--auto`, sehingga agen dapat memanggil tool di mesin ini. Gunakan **Tanya dulu** atau **Kode saja** bila memakai model/kode yang tidak sepenuhnya dipercaya.
- Saat halaman dibuka, script tersimpan yang tidak valid dipulihkan ke model terakhir yang berhasil dirender (`devill-studio-last-good-v1`); bila belum ada, model contoh dimuat.
- Riwayat percakapan disimpan di `data/chats/`, konfigurasi di `data/chat-config.json`. API key per provider disimpan terenkripsi (AES-256-GCM) di server dan dikirim kembali ke browser hanya sebagai `hasKey`/`keyHint` yang disamarkan. Login OAuth resmi memakai CLI terpasang (`opencode auth login`, `claude auth login`, `codex login`); Forma hanya membaca status akun dan tidak menyalin token OAuth. Antigravity tidak menyediakan OAuth/API chat publik, jadi hanya dideteksi dan diarahkan ke integrasi MCP. Di Windows, akses folder `data/` dibatasi ke user yang menjalankan server lewat `icacls`; di POSIX memakai mode `0700`/`0600`.
- OpenCode berjalan di mesin ini, tetapi modelnya bisa berupa layanan cloud. Backend **API langsung** mengirim isi chat ke base URL yang Anda atur. Jangan masukkan data sensitif jika memakai penyedia pihak ketiga.

## Bahasa (i18n)

- Default bahasa Indonesia; tombol **EN** tersedia di header.
- Preferensi bahasa disimpan bersama view/render di key `devill-studio-prefs-v1`. Key lama `forma-studio-*` dimigrasikan otomatis ke namespace baru saat halaman dibuka.
- Istilah teknis engine (Forma-Pipe, GLB, STEP, watertight, manifold, dll.) sengaja dipertahankan.
- Menambah teks baru:
  1. Tambahkan atribut `data-i18n="key"`, `data-i18n-title`, `data-i18n-aria`, `data-i18n-placeholder`, atau `data-i18n-alt` di HTML terkait.
  2. Tambahkan pasangan `key` pada objek `en` dan `id` di `TRANSLATIONS` (`public/app.js`, `public/settings.js`, `public/gallery.js`, `public/chat.js`, atau `public/studio-chat.js`).
  3. Untuk teks dinamis, gunakan `t("key", { variabel })`.
  4. Teks khusus panel chat tertanam memakai atribut `data-sc-i18n`, `data-sc-i18n-title`, `data-sc-i18n-aria`, dan `data-sc-i18n-placeholder` yang diterjemahkan oleh `public/studio-chat.js`.
- Label model contoh diterjemahkan lewat field `label_id`, `tag_id`, dan `description_id` di `public/examples.json`.

## Arsitektur

```text
server.mjs                    Node HTTP server + API (engine lokal forma/), boundary, CSP, rate limit
test/                         Test keamanan server + helper (node:test)
integrations.mjs              Deteksi agen AI + baca/tulis config MCP
forma-updater.mjs             Cek rilis resmi GitHub + pasang/perbarui engine dengan cadangan
chat.mjs                      Chat OpenCode + API langsung, riwayat, dan config
public/index.html             Layout dashboard + dialog model contoh, galeri/pengaturan, dan alat Forma + atribut i18n
public/storage.js             Migrasi key localStorage lama ke namespace devill-studio
public/links.js               Membuka tautan internal di tab baru yang langsung difokuskan
public/embed.js               Mode dialog untuk halaman Galeri/Pengaturan di dalam Studio
public/style.css              Tema gelap, responsive, kontrol bahasa
public/app.js                 Editor, i18n, fetch API, tab viewer, isolasi part, ekspor, auto-apply chat, diagnostik/fitur/spesifikasi/impor Forma
public/gallery.html/.js/.css  Halaman galeri hasil render
public/settings.html/.js/.css Halaman pengaturan, scene, MCP, dan Chat & AI agent
public/chat.html/.js/.css     Halaman chat penuh, markdown, tool cards, pemilih provider/model/agen, lampiran
public/studio-chat.js/.css    Chat tertanam di kartu Devill-Pipe + switch mode
public/pages.css              Style bersama halaman galeri/pengaturan
public/examples.json          Definisi model contoh (EN + ID)
public/examples/*.png         Thumbnail galeri (hasil render engine)
public/vendor/                model-viewer.min.js (lokal)
public/output/                Hasil terakhir: model.glb, assembly.glb, preview.png, blueprint.svg
public/output/gallery/        Arsip galeri + index.json
public/output/imports/        Preview PNG hasil impor mesh
.opencode/agents/             Agen OpenCode terbatas untuk mode Tanya dulu/Kode saja
data/                         Riwayat chat + config chat + aset mesh (lokal, di-ignore git, ACL user-only)
scripts/build-thumbnails.mjs  Regenerasi thumbnail contoh
forma/                        Runtime engine Forma: lib, WASM, bin MCP, grammar (GPL-3.0-or-later)
```

### API

| Endpoint | Fungsi |
| --- | --- |
| `GET /api/health` | Status server + versi engine + jumlah galeri. |
| `GET /api/spec` | Referensi bahasa Forma-Pipe dari engine (API). Mendukung `?dialect=`, `?gbnf=1`, dan `?topic=deform\|curves\|uv\|normals\|remesh\|scene`. |
| `POST /api/validate` | `{ code, unit?, strict?, dialect? }` → `{ ok, parts, warnings, engine_ms }` atau error engine tanpa export/render. |
| `POST /api/analyze` | `{ code, unit?, strict?, dialect?, includeRawBox? }` → observation + lint (findings, contacts, critique) + daftar part. |
| `POST /api/features` | `{ code, part, unit?, strict?, dialect? }` → statistik + fitur mesh satu part. |
| `POST /api/import?name=` | Body biner `.glb/.obj/.stl` (maks 16 MB) → aset tersimpan + skrip `load()` + preview. |
| `GET /api/assets` | Daftar aset mesh tersimpan di `data/assets`. |
| `DELETE /api/assets/:name` | Hapus satu aset mesh. |
| `POST /api/eval` | `{ code, view, size, scene, unit?, strict?, dialect? }` → observation + GLB/PNG/SVG. |
| `POST /api/part` | `{ code, part, unit?, strict?, dialect? }` → GLB part terisolasi + statistiknya. |
| `POST /api/export` | `{ code, format, scene, part, unit?, strict?, dialect? }` → unduhan GLB/STEP/STL/3MF/OBJ. |
| `GET /api/gallery` | Daftar hasil render yang diarsipkan, termasuk `modelKey` dan `unit`. |
| `GET /api/gallery/:id` | Source `.forma` + metadata satu hasil, dipakai tombol **Buka di studio**. |
| `DELETE /api/gallery` | Kosongkan seluruh galeri. |
| `DELETE /api/gallery/:id` | Hapus satu hasil galeri. |
| `GET /api/integrations` | Deteksi agen AI, config MCP, dan snippet per klien. |
| `POST /api/integrations/install` | Daftarkan server `forma` ke config klien (`{ id, mode }`). |
| `POST /api/integrations/remove` | Hapus server `forma` dari config klien (`{ id }`). |
| `POST /api/mcp/test` | Uji handshake server MCP lokal dan daftar tool. |
| `GET /api/forma/status` | Cek versi engine terpasang vs rilis resmi GitHub; `?refresh=1` memaksa pemeriksaan. |
| `POST /api/forma/install` | Pasang atau perbarui engine dari arsip tag rilis resmi GitHub, dengan cadangan otomatis. Kirim `Accept: application/x-ndjson` untuk menerima progres tahap demi tahap. |
| `GET/PATCH /api/chat/config` | Baca/simpan backend, model, agen, izin aksi, dan config per provider API langsung (base URL, model, prompt sistem). API key hanya dikembalikan sebagai `hasKey`/`keyHint`. |
| `GET /api/chat/accounts` | Status akun resmi OpenCode, Claude Code, Codex, dan Antigravity (deteksi saja). |
| `POST /api/chat/accounts/login` | Buka login CLI resmi (`opencode auth login`, `claude auth login`, `codex login`) di terminal lokal. |
| `POST /api/chat/providers/test` | Uji koneksi provider API langsung memakai key tersimpan dan model aktif. |
| `GET /api/chat/models` | Daftar model OpenCode yang tersedia. |
| `GET /api/chat/agents` | Daftar agen OpenCode yang tersedia. |
| `GET/POST /api/chat/conversations` | Daftar atau buat percakapan. |
| `GET/PATCH/DELETE /api/chat/conversations/:id` | Baca, ganti nama, atau hapus percakapan. |
| `POST /api/chat/send` | Kirim pesan dan stream event chat (NDJSON). |
| `POST /api/chat/stop` | Hentikan proses chat yang sedang berjalan. |

Evaluasi memakai `strict` yang diatur di dialog Forma (default aktif). Body dibatasi 512 KB, script 200 KB, pesan chat 64 KB, dan impor mesh 16 MB.

### Keamanan lokal

Server hanya listen di `127.0.0.1`. Untuk semua `/api/*`:

- Header `Host` harus persis `127.0.0.1:4173` atau `localhost:4173` (mengikuti `PORT`).
- `Origin` non-lokal ditolak; `Sec-Fetch-Site: cross-site`/`same-site` ditolak.
- Request mutasi (`POST`/`PATCH`/`DELETE`) wajib mengirim `X-Forma-Request: 1` dan `Content-Type: application/json` bila berbody JSON.
- Endpoint render, validasi, chat, MCP, integrasi, dan pembaruan engine memiliki rate limit per menit. Instalasi engine juga dikunci agar tidak berjalan ganda, memakai HTTPS resmi GitHub, memvalidasi identitas/berkas paket, dan mencadangkan folder lama sebelum penggantian.
- Respons memakai CSP ketat, `Referrer-Policy: no-referrer`, dan `Permissions-Policy` minimal. Halaman statis menolak framing; halaman Galeri/Pengaturan hanya boleh di-embed same-origin dengan `?embed=1`.

Contoh request mutasi:

```powershell
curl.exe -X POST http://127.0.0.1:4173/api/eval `
  -H "Content-Type: application/json" `
  -H "X-Forma-Request: 1" `
  --data-binary "@model.json"
```

Jalankan test:

```powershell
npm test
```

Periksa sintaks seluruh modul server dan browser:

```powershell
npm run check
```

Workflow CI (`.github/workflows/ci.yml`) menjalankan `npm run check` dan `npm test` pada Node 20 dan 22.

Thumbnail galeri dapat dibuat ulang dengan:

```powershell
npm run thumbs
```

## Catatan

- `forma-3d` berlisensi **GPL-3.0-or-later**. Devill Studio memakai lisensi yang sama.
- `data/` berisi riwayat chat dan konfigurasi AI lokal (termasuk API key). Folder ini sudah masuk `.gitignore`, dan aksesnya dibatasi ke user yang menjalankan server; jangan commit atau membagikannya.
- Render memakai rasterizer CPU Forma; tidak ada WebGL/GPU untuk hasil PNG.
- Parameter `at=` menerima satu titik atau array titik: `at=[(x,y,z), ...]`.
- Operator bevel butuh nama edge: `bevel("vertical", 0.08)`, bukan `bevel(0.08)`.
- Export STEP/3MF memakai mesh yang dikonversi engine; hasilnya watertight selama model sumber watertight.

## Terkait

- Forma MCP juga terdaftar di OpenCode (`~/.config/opencode/opencode.json`) dan NullClaw (`~/.nullclaw/config.json`) sebagai server `forma`.
- Tools MCP: `eval`, `inspect`, `tx`, `export`.
