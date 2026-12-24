# Device: `teman`

> Dibuat otomatis oleh `bin/device-register` — **jangan edit manual**, jalankan ulang scriptnya.
> Terakhir diperbarui: **2026-12-23**
> Fakta device yang TIDAK boleh di-sync (IP, key, catatan pribadi) → `~/.config/ai-local/device.md`.

## Identitas

| | |
|---|---|
| Hostname | `teman` |
| Device | **Micro-Star International Co., Ltd. 1.0 (`MS-7E84`) · desktop** |
| OS | Ubuntu 26.04.1 LTS |
| Kernel | 7.0.0-56-generic · x86_64 |
| Service manager | systemd --user |
| Package manager | apt |
| Dotfiles | `69f2fe8a` · 2026-12-23 |

## Hardware

| | |
|---|---|
| CPU | AMD Ryzen 9 9950X 16-Core Processor (32 thread) |
| RAM | 120.9 GB |
| GPU | NVIDIA Corporation GB203 [GeForce RTX 5080] (rev a1) + Advanced Micro Devices, Inc. [AMD/ATI] Granite Ridge [Radeon Graphics] (rev c1) |
| Disk (/) | 1.8T total, 1.7T free (4% used) |

## AI CLI

| CLI | Status | Path |
|---|---|---|
| `claude` | terpasang | ~/.local/share/mise/shims/claude |
| `codex` | terpasang | ~/.local/share/mise/shims/codex |
| `pi` | terpasang | ~/.local/bin/pi |
| `agy` | terpasang | ~/.local/bin/agy |
| `omp` | terpasang | ~/.local/bin/omp |
| `devin` | — | — |

## Toolchain

| Tool | Versi |
|---|---|
| node | v24.22.3 |
| pnpm | 12.30.1 |
| bun | 1.5.0 |
| python3 | Python 3.14.4 |
| mise | 2026.12.14 linux-x64 (2026-12-19) |
| git | git version 2.53.0 |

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
| Terminal AI (nyaman / maksimum) | 20 / 25 |
| Slot job berat (`heavy-run`) | 8 (irisan memori 32.0 GB) |
| Subagen total (target) | 32 |
| Sumber biaya | diukur di mesin ini |
| Mesin terdegradasi | tidak |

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
