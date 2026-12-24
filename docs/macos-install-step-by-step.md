# Install macOS dari Nol — Step by Step

> **Untuk siapa:** saya sendiri, saat pakai Mac baru / install ulang.
> **Titik mulai:** macOS baru, baru pertama buka Terminal.
> **Titik selesai:** tool + AI CLI jalan, dotfiles ter-link, memori & skill AI aktif,
> dan Mac ini terdaftar di [`devices/`](../devices/).
>
> Alurnya **sama persis** dengan Linux, cuma ganti `apt` → `brew` dan shell utama → zsh:
>
> ```
> 1. Dasar OS  →  2. Runtime  →  3. Dotfiles         →  4. AI CLI  →  5. Login & Cek
>    (brew)          (mise)        (toolchain)            (npm)         (verifikasi)
>                                      ↑
>                         satu config mise memasang Node + tool
> ```
>
> Versi Linux: [`linux-install-step-by-step.md`](linux-install-step-by-step.md).

> ## ⚠️ Di Mac pakai `install-macos.sh`, JANGAN `install.sh`
>
> `install.sh` tetap Linux-first. `install-macos.sh` memiliki patch zsh,
> pembuatan `~/.gitconfig`, dan bootstrap toolchain macOS.

---

## Tahap 1 — Dasar OS

### 1.1 Xcode Command Line Tools (compiler — wajib duluan)

```bash
xcode-select --install
```

Ini menyediakan `git`, `make`, dan compiler C — dibutuhkan Homebrew **dan** native
module npm (mis. `better-sqlite3`). Padanan `build-essential` di Ubuntu.

### 1.2 Homebrew

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

Setelah selesai, Homebrew akan **memberitahu 2 baris** yang harus ditambahkan ke
`~/.zprofile` (untuk memasukkan `brew` ke PATH). Jalankan yang ia tunjukkan — path-nya
beda antara Apple Silicon (`/opt/homebrew`) dan Intel (`/usr/local`), jadi **ikuti
outputnya**, jangan hafalan.

```bash
brew --version    # cek berhasil
```

### 1.3 Paket harian

```bash
brew install gh tmux btop jq duf
brew install --cask google-chrome
```

### 1.4 Sesuai kebutuhan kerja

```bash
# Postgres client (pg_dump buat backup & migrasi Coolify)
brew install libpq
brew link --force libpq        # supaya psql/pg_dump masuk PATH
# alternatif lengkap: brew install postgresql@16

# Container (opsional)
brew install --cask docker-desktop   # GUI, paling gampang
# atau tanpa GUI:  brew install colima docker && colima start
```

> **Catatan:** `lm-sensors` **tidak perlu** di Mac — suhu dibaca lewat
> `sudo powermetrics` atau app pihak ketiga. Itu tool khusus Linux.

---

## Tahap 2 — Runtime bootstrap

### 2.1 mise

mise adalah satu-satunya pemilik Node dan toolchain di macOS maupun Linux.
Tahap ini hanya memasang binary mise; versi Node dan daftar tool tetap dimiliki
[`config/mise-config.toml`](../config/mise-config.toml) dan dipasang setelah
dotfiles ter-link di Tahap 3.

```bash
curl -fsSL https://mise.run | sh
export PATH="$HOME/.local/bin:$PATH"
mise --version
```

Jangan memasang nvm dan jangan menambahkan `mise activate` manual ke shell rc.
`install-macos.sh` akan memasang satu source line untuk
[`config/shell-tools.sh`](../config/shell-tools.sh), pemilik tunggal aktivasi mise.

---

## Tahap 3 — Dotfiles + toolchain

```bash
git clone https://github.com/ongkipro/dotfiles ~/dotfiles
cd ~/dotfiles
bash install-macos.sh          # ← BUKAN install.sh
source ~/.zshrc
mise which node
node -v && npm -v
```

`install-macos.sh` mengerjakan (idempotent — aman diulang):

1. **Symlink config** — memori AI (`~/.config/ai`), skills, mise, starship, helix,
   lazygit, gh, ripgrep.
2. **Sambungkan memori ke semua AI CLI** — `ai-memory-link` me-render `CORE.md` + adapter
   tiap runtime ke `config/ai/context/`, lalu me-link `~/.claude/CLAUDE.md`,
   `~/.codex/AGENTS.md`, `~/.gemini/GEMINI.md` (agy), `~/.omp/agent/AGENTS.md`, dan
   `~/.config/devin/AGENTS.md`. pi memuat `context/pi.md` lewat wrapper `pi()` di shell rc.
3. **Daftarkan Mac ini** ke [`devices/`](../devices/) lewat `device-register`.
4. Setup tmux (TPM + plugin), pasang seluruh toolchain dari config mise yang
   dilacak, dan buat folder kerja.

> **Optional Pi/remote-9Router adapter:** set `DOTFILES_SETUP_PI=1` only when
> Pi support is wanted. Point the copied `models.json` at the device's 9Router
> endpoint (localhost on the gateway host, otherwise the tailnet address); no
> public tunnel. The adapter does not install or start a local 9Router gateway.

> ### ⚠️ Mac ini sudah punya config sendiri?
> `install-macos.sh` mengganti config lama dengan symlink. File aslinya **di-backup** ke
> `<file>.bak.<timestamp>` (tidak hilang), tapi tidak aktif lagi. Yang paling perlu dicek
> — tool mise yang cuma ada di Mac:
> ```bash
> diff ~/.config/mise/config.toml ~/.config/mise/config.toml.bak.*
> mise use -g <tool-yang-hilang>     # otomatis tercatat balik ke dotfiles
> ```
> Karena `~/.config/mise/config.toml` adalah symlink ke repo, `mise use -g` langsung
> menulis ke dotfiles. **Terhubung, bukan saling menimpa.**

---

## Tahap 4 — AI CLI

> ### ⚠️ npm 12+: `allowScripts` bisa menolak native binary Claude Code secara senyap
> Kalau `claude` error `"Error: claude native binary not installed."` — bukan gagal jaringan.
> npm 12+ memblokir SEMUA install-script (termasuk postinstall `@anthropic-ai/claude-code`
> yang menaruh native binary-nya) kecuali di-allowlist eksplisit, dan ini kena setiap kali
> paket ter-upgrade (manual maupun ter-trigger otomatis oleh CLI-nya sendiri) — bukan cuma
> sekali di instalasi awal. `install-macos.sh` (Tahap 3, yang sudah menjalankan `mise
> install` di baris sebelumnya) sudah mengurus allowlist ini otomatis SEBELUM `npm i -g` di
> bawah. Kalau menjalankan manual di luar urutan itu, jalankan baris pertama dulu:
> ```bash
> npm config set allow-scripts=@anthropic-ai/claude-code --location=user
> npm i -g @anthropic-ai/claude-code @openai/codex
> node "$(npm root -g)/@anthropic-ai/claude-code/install.cjs"   # perbaiki kalau sudah kadung rusak
> ```

```bash
npm i -g @anthropic-ai/claude-code @openai/codex
curl -fsSL https://pi.dev/install.sh | sh   # Pi: managed install, dependency di-pin
mise reshim
```

**Antigravity (`agy`)** — bukan paket npm, punya installer sendiri. Perintahnya **sama
persis dengan Linux** ([dokumen resmi](https://antigravity.google/docs/cli-getting-started)):

```bash
curl -fsSL https://antigravity.google/cli/install.sh | bash
agy install      # konfigurasi PATH + shell
agy --version
```

Installer menaruh binary di **`~/.local/bin/agy`**, tanpa butuh runtime lain (bukan Node).
Login: jalankan `agy`, ia menuntun lewat browser.
Perintah berguna: `agy update`, `agy models`, `agy changelog`.

> ### ⚠️ Installer `agy` MENGOTORI `~/.profile` (dan shell rc)
> Ia menambahkan `export PATH="/Users/<user>/.local/bin:$PATH"` — **hardcode home path**.
> Di macOS `~/.profile` adalah file lokal, bukan symlink ke repo dotfiles, jadi baris itu
> tidak ikut ter-commit. Dotfiles ini sudah menangani `~/.local/bin` secara portabel, jadi
> baris itu cuma redundan.
>
> **Setelah install `agy`, bersihkan:**
> ```bash
> for f in ~/.profile ~/.zshrc; do
>   if [ -f "$f" ] && [ ! -L "$f" ]; then
>     sed -i.bak '/^# Added by Antigravity CLI installer$/,+1d' "$f" && rm -f "$f.bak"
>   fi
> done
> ```

Language server (opsional, buat helix):

```bash
npm i -g typescript-language-server vscode-langservers-extracted \
         bash-language-server yaml-language-server @tailwindcss/language-server pyright \
         @astrojs/language-server typescript@6
```

---

## Tahap 5 — Login & Verifikasi

### 5.1 Login

```bash
gh auth login
gh auth setup-git      # ⚠️ WAJIB. Tanpa ini `git push` gagal "could not read Username"
claude                 # login lewat browser saat pertama jalan
codex login
```

> **Kenapa `gh auth setup-git` wajib:** credential helper harus di-set. Dan pastikan
> nilainya **tanpa path absolut** (`!gh auth git-credential`) — kalau ia menunjuk
> `/usr/bin/gh` (path Linux), di Mac akan patah karena `gh` ada di `/opt/homebrew/bin`.

Identitas git sudah ikut dotfiles (sama di semua device). Cek:

```bash
git config --get user.email     # <id>+ongkipro@users.noreply.github.com
```

> ⚠️ **Awas config LOKAL repo** — `git config --local` **selalu** menang atas global:
> ```bash
> git config --local --get user.email      # kosongkan: git config --local --unset user.email
> ```

### 5.2 SSH — bikin key BARU, jangan copy dari Linux

🔒 Key SSH **tidak pernah ada di dotfiles** (diblokir `.gitignore`). Di Mac, buat key baru:

```bash
ssh-keygen -t ed25519 -C "mac"
gh ssh-key add ~/.ssh/id_ed25519.pub --title "$(hostname)"
```

Satu key = satu device. Kalau Mac hilang, cukup cabut key **Mac** di GitHub/server,
device lain tidak terganggu.

### 5.3 Verifikasi

```bash
device-register        # spek Mac + status SEMUA symlink (❌ = ada yang putus)
dotsync doctor         # memori bersama tersambung ke tiap AI CLI?
security-check         # tidak ada rahasia bocor ke repo?
hx --health            # config helix valid?

claude --version && codex --version && pi --version && agy --version
node -v && mise which node   # HARUS dikelola config mise yang dilacak
```

Terakhir, **daftarkan Mac ini ke registry** dan push:

```bash
cd ~/dotfiles
git pull --rebase --autostash   # ⚠️ WAJIB dulu — kalau tidak, indeks devices/ akan menghapus
                       #    baris device lain yang belum ter-pull
device-register
dotsync sync "device: daftarkan Mac"
```

---

## Ringkasan satu layar

```bash
# 1 — Dasar
xcode-select --install
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
# ikuti 2 baris PATH yang dicetak Homebrew, lalu:
brew install gh tmux btop jq duf libpq && brew link --force libpq
brew install --cask google-chrome

# 2 — Runtime bootstrap
curl -fsSL https://mise.run | sh
export PATH="$HOME/.local/bin:$PATH"

# 3 — Dotfiles + toolchain
git clone https://github.com/ongkipro/dotfiles ~/dotfiles
cd ~/dotfiles && bash install-macos.sh && source ~/.zshrc
mise which node

# 4 — AI CLI
npm i -g @anthropic-ai/claude-code @openai/codex
curl -fsSL https://pi.dev/install.sh | sh && mise reshim

# 5 — Login & daftar
gh auth login && gh auth setup-git
codex login
git pull --rebase --autostash && device-register && dotsync sync "device: daftarkan Mac"
```

---

## Kalau ada yang aneh

| Gejala | Penyebab tersering |
|---|---|
| `brew: command not found` | 2 baris PATH dari installer Homebrew belum masuk `~/.zprofile` |
| `git push` → *could not read Username* | `gh auth setup-git` belum dijalankan, atau helper menunjuk path gh Linux |
| `agy: command not found` | symlink `agy` → binary `antigravity` belum dibuat |
| Config (lazygit/helix) seperti tak berlaku | **symlink putus** — cek `device-register`, cari ❌. Symlink putus TIDAK bersuara |
| `psql`/`pg_dump` not found | `brew link --force libpq` belum dijalankan |
| npm global hilang setelah ganti runtime | runtime tidak sesuai config — cek `mise which node`, lalu jalankan `mise install` |
| `claude` → *"native binary not installed"* | npm 12+ blokir postinstall-nya (`allowScripts`), bukan gagal jaringan — kena tiap kali paket ter-upgrade, bukan cuma sekali. `install-macos.sh` sudah mengurus (allowlist + perbaikan reaktif); manual: `npm config set allow-scripts=@anthropic-ai/claude-code --location=user && node "$(npm root -g)/@anthropic-ai/claude-code/install.cjs"` |
| Baris device lain hilang dari `devices/README.md` | `device-register` dijalankan sebelum `git pull` |
