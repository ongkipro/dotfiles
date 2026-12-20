# Device: `ongkis-MacBook-Air`

> Dibuat otomatis oleh `bin/device-register` — **jangan edit manual**, jalankan ulang scriptnya.
> Terakhir diperbarui: **2026-12-20**
> Fakta device yang TIDAK boleh di-sync (IP, key, catatan pribadi) → `~/.config/ai-local/device.md`.

## Identitas

| | |
|---|---|
| Hostname | `ongkis-MacBook-Air` |
| Device | **Apple MacBookAir10,1 · laptop** |
| OS | macOS 26.5.2 |
| Kernel | 25.5.0 · arm64 |
| Service manager | launchd |
| Package manager | brew |
| Dotfiles | `221b2985` · 2026-12-20 |

## Hardware

| | |
|---|---|
| CPU | Apple M1 (8 thread) |
| RAM | 8.0 GB |
| GPU | Apple M1 |
| Disk (/) | 228Gi total, 107Gi free (10% used) |

## AI CLI

| CLI | Status | Path |
|---|---|---|
| `claude` | terpasang | ~/.local/share/mise/installs/node/24.22.3/bin/claude |
| `codex` | terpasang | ~/.local/share/mise/installs/node/24.22.3/bin/codex |
| `pi` | terpasang | ~/.local/bin/pi |
| `agy` | terpasang | ~/.local/bin/agy |
| `omp` | terpasang | ~/.bun/bin/omp |
| `devin` | terpasang | /opt/homebrew/bin/devin |

## Toolchain

| Tool | Versi |
|---|---|
| node | v24.22.3 |
| pnpm | 12.26.0 |
| bun | 1.4.5 |
| python3 | Python 3.12.15 |
| mise | 2026.6.14 macos-arm64 (2026-06-25) |
| git | git version 2.56.1 |

## Profil Claude Code

| Apa | Status |
|---|---|
| Profil aktif | `~/.claude` |
| deny baca `.env` | ✅ ada |
| hook canonical (git-guard, memory-usage) | ✅ terpasang |
| residu switcher multi-akun | ✅ bersih |

## Kapasitas AI paralel

> Rencana dari `ai-capacity --json`: angka yang direkomendasikan untuk mesin ini, bukan bukti bahwa batasnya sudah terpasang. Terminal dan total subagen hanya target; slot job berat, irisan memori, dan batas per-run pi-subagents baru ditegakkan setelah `ai-capacity apply`. Irisan memori hanya ada di Linux dengan systemd; penegakan slot dan pembersihan proses `heavy-run` belum teruji di macOS (lihat panduan). Panduan: [`docs/parallel-ai-dev-machine.md`](../docs/parallel-ai-dev-machine.md).

| Apa | Nilai |
|---|---|
| Terminal AI (nyaman / maksimum) | 1 / 1 |
| Slot job berat (`heavy-run`) | 1 (irisan memori 3.0 GB) |
| Subagen total (target) | 0 |
| Sumber biaya | bawaan, belum diukur |
| Mesin terdegradasi | ya |

## Symlink dotfiles

| Apa | Path | Status |
|---|---|---|
| memori bersama | `~/.config/ai` | ✅ ok |
| memori → claude | `~/.claude/CLAUDE.md` | ✅ ok |
| memori → codex | `~/.codex/AGENTS.md` | ✅ ok |
| memori → agy | `~/.gemini/GEMINI.md` | ✅ ok |
| memori → omp | `~/.omp/agent/AGENTS.md` | ✅ ok |
| memori → devin | `~/.config/devin/AGENTS.md` | ✅ ok |
| skills → shared runtime | `~/.agents/local-skills` | ✅ ok |
| skills → claude | `~/.claude/skills` | ✅ ok (71 per-skill links) |
| skills → pi | `~/.pi/agent/skills` | ✅ ok |
| skills → agy | `~/.gemini/config/skills` | ✅ ok |
| skills → omp | `~/.omp/agent/skills` | ✅ ok |
| OMP config | `~/.omp/agent/config.yml` | ⚠️ file lokal (bukan symlink) |
| OMP models | `~/.omp/agent/models.yml` | ⚠️ file lokal (bukan symlink) |
| OMP specialist agents | `~/.omp/agent/agents` | — belum ada |
| mise toolchain | `~/.config/mise/config.toml` | ✅ ok |
| starship | `~/.config/starship.toml` | ✅ ok |
| helix | `~/.config/helix/config.toml` | ✅ ok |
| lazygit | `~/.config/lazygit/config.yml` | ✅ ok |
| gh cli | `~/.config/gh/config.yml` | ✅ ok |
| tmux | `~/.tmux.conf` | ✅ ok |
| gitignore global | `~/.gitignore_global` | ✅ ok |
| command codemap | `~/.local/bin/codemap` | ✅ ok |
