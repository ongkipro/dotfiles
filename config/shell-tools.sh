# shell-tools.sh — cross-platform dev tool setup (bash + zsh, Ubuntu + macOS)
# Auto-deteksi shell. Idempotent (aman di-source berkali-kali).
# >>> dev-tools setup (ongkipro/dotfiles) >>>

_shell_name() {
  if [ -n "${ZSH_VERSION:-}" ]; then
    printf '%s\n' zsh
  else
    printf '%s\n' bash
  fi
}

# Cache deterministic shell-init output (zoxide, fzf, direnv, starship) keyed on
# binary path + mtime so interactive shells source a file instead of forking 4 CLIs.
_source_cached_init() {
  local _key="$1" _bin="$2" _dir _cache _tmp _body _hdr=""
  shift 2
  _dir="${XDG_CACHE_HOME:-$HOME/.cache}/shell-init"
  _cache="$_dir/$_key"
  if [ -s "$_cache" ]; then
    IFS= read -r _hdr < "$_cache" 2>/dev/null || _hdr=""
  fi
  if [ "$_hdr" != "# bin: $_bin" ] || [ "$_bin" -nt "$_cache" ]; then
    if mkdir -p "$_dir" 2>/dev/null && _tmp="$(mktemp "$_cache.XXXXXX" 2>/dev/null)"; then
      _body="${_tmp}.body"
      if "$@" >"$_body" 2>/dev/null && [ -s "$_body" ]; then
        { printf '# bin: %s\n' "$_bin"; cat "$_body"; } >"$_tmp" 2>/dev/null && mv "$_tmp" "$_cache" 2>/dev/null || rm -f "$_tmp"
      else
        rm -f "$_tmp"
      fi
      rm -f "$_body"
    fi
  fi
  if [ -s "$_cache" ]; then
    shift "$#"
    . "$_cache"
  else
    local _out
    _out="$("$@" 2>/dev/null)"
    shift "$#"
    eval "$_out"
  fi
}

# --- PATH: bin scripts (dotfiles + skills) ---
case ":$PATH:" in *":$HOME/.local/bin:"*) ;; *) export PATH="$HOME/.local/bin:$PATH";; esac
case ":$PATH:" in *":$HOME/.agents/bin:"*) ;; *) export PATH="$HOME/.agents/bin:$PATH";; esac

# --- mise: tool manager (no sudo) ---
if command -v mise >/dev/null; then
  case ":$PATH:" in *":$HOME/.local/share/mise/shims:"*) ;; *) export PATH="$HOME/.local/share/mise/shims:$PATH";; esac
  eval "$(mise activate "$(_shell_name)")"
fi

# Bun global binaries stay after mise so the mise-managed bun keeps precedence.
case ":$PATH:" in *":$HOME/.bun/bin:"*) ;; *) export PATH="$PATH:$HOME/.bun/bin";; esac

# --- REA optional lightweight engines (auto-wired when installed via mise) ---
if [ -z "${REA_WABT_BIN_DIRECTORY:-}" ]; then
  _rea_wabt_bin="$(command -v wasm2wat 2>/dev/null || true)"
  if [ -n "$_rea_wabt_bin" ]; then
    export REA_WABT_BIN_DIRECTORY="${_rea_wabt_bin%/*}"
  fi
  unset _rea_wabt_bin
fi

# --- zsh completion system ---
# Completion scripts call compdef; initialize it before user-specific completion
# files loaded later in ~/.zshrc. Guarding compdef keeps re-sourcing cheap.
if [[ $- == *i* ]] && [ -n "${ZSH_VERSION:-}" ] && ! command -v compdef >/dev/null 2>&1; then
  autoload -Uz compinit && compinit
fi

# --- eza: modern ls ---
if command -v eza >/dev/null; then
  alias ls='eza --group-directories-first'
  alias ll='eza -la --git --group-directories-first --time-style=relative'
  alias la='eza -a --group-directories-first'
  alias lt='eza --tree --level=2'
fi

# --- zoxide, fzf, direnv (interactive shells only, cached by binary path + mtime) ---
if [[ $- == *i* ]]; then
  _sh_init="$(_shell_name)"
  _bin_tmp="$(command -v zoxide 2>/dev/null || true)"
  [ -n "$_bin_tmp" ] && _source_cached_init "zoxide.$_sh_init" "$_bin_tmp" "$_bin_tmp" init "$_sh_init"

  _bin_tmp="$(command -v fzf 2>/dev/null || true)"
  if [ -n "$_bin_tmp" ]; then
    if [ "$_sh_init" = zsh ]; then
      _source_cached_init "fzf.zsh" "$_bin_tmp" "$_bin_tmp" --zsh
    else
      _source_cached_init "fzf.bash" "$_bin_tmp" "$_bin_tmp" --bash
    fi
  fi

  _bin_tmp="$(command -v direnv 2>/dev/null || true)"
  [ -n "$_bin_tmp" ] && _source_cached_init "direnv.$_sh_init" "$_bin_tmp" "$_bin_tmp" hook "$_sh_init"
  unset _sh_init _bin_tmp
fi

# --- bat: colored man pager ---
command -v bat >/dev/null && export MANPAGER="sh -c 'col -bx | bat -l man -p'"

# --- ripgrep ---
[ -f ~/.ripgreprc ] && export RIPGREP_CONFIG_PATH="$HOME/.ripgreprc"

# --- fzf previews (fd + bat + eza) ---
if command -v fzf >/dev/null; then
  command -v fd >/dev/null && {
    export FZF_DEFAULT_COMMAND='fd --type f --hidden --follow --exclude .git'
    export FZF_CTRL_T_COMMAND="$FZF_DEFAULT_COMMAND"
    export FZF_ALT_C_COMMAND='fd --type d --hidden --follow --exclude .git'
  }
  export FZF_DEFAULT_OPTS="--height 45% --layout=reverse --border=rounded --info=inline"
  command -v bat >/dev/null && export FZF_CTRL_T_OPTS="--preview 'bat -n --color=always --line-range :300 {}' --preview-window=right,60%"
  command -v eza >/dev/null && export FZF_ALT_C_OPTS="--preview 'eza --tree --level=2 --color=always {}'"
fi

# --- editor & tampilan ---
command -v bat >/dev/null && export BAT_THEME="ansi"
if   command -v hx  >/dev/null; then export EDITOR="hx"
elif command -v vim >/dev/null; then export EDITOR="vim"
else export EDITOR="nano"; fi
export VISUAL="$EDITOR"
export PAGER="less"; export LESS="-FRX"
alias grep='grep --color=auto'

# --- shortcuts ---
alias g='git'
command -v lazygit >/dev/null && alias lg='lazygit'
alias ..='cd ..'; alias ...='cd ../..'; alias ....='cd ../../..'
mkcd(){ mkdir -p -- "$1" && cd -- "$1"; }
ff(){ local f; f=$(fzf --preview 'bat -n --color=always {} 2>/dev/null || cat {}') && [ -n "$f" ] && ${EDITOR%% *} "$f"; }
fkill(){ local pid signal="${1:--15}"; pid=$(ps -eo pid,comm,%cpu,%mem | sed 1d | sort -rnk3 | fzf -m --header='pilih proses (TAB=multi)' | awk '{print $1}'); [ -n "$pid" ] && printf '%s\n' "$pid" | while IFS= read -r selected; do [ -n "$selected" ] && kill "$signal" "$selected"; done; }

# --- pi.dev: auto-load shared AI core + pi adapter (rendered by ai-memory-link) ---
pi() {
  local mem="$HOME/.config/ai/context/pi.md"
  local safe_update="$HOME/dotfiles/bin/pi-update-safe"
  case "${1:-}" in
    update)
      shift
      if [ -x "$safe_update" ]; then "$safe_update" "$@"; else command pi update "$@"; fi
      ;;
    # Subcommands must be argv[1]; a prepended --append-system-prompt turns them into a prompt.
    install|uninstall|remove|list|auth|mcp|config) command pi "$@" ;;
    *)
      # Build --append-system-prompt args: rendered pi context only (device.md stays on-demand like other CLIs)
      local -a args=()
      [ -f "$mem" ] && args+=(--append-system-prompt "$mem")
      # pi-background-tasks: keep its background shell tasks only. Its default
      # "attribution" reads Claude Code account IDs from ~/.claude.json for
      # Anthropic requests, "delegate" duplicates pi-subagents, and "fusion"
      # accepts only subscription OAuth routes, not a base-URL gateway.
      # An explicit PI_BG_FEATURES still wins.
      if [ ${#args[@]} -gt 0 ]; then
        PI_BG_FEATURES="${PI_BG_FEATURES:-process}" command pi "${args[@]}" "$@"
      else
        PI_BG_FEATURES="${PI_BG_FEATURES:-process}" command pi "$@"
      fi
      ;;
  esac
}

# OMP generates completions from live command metadata, so new upstream
# subcommands do not require a hand-maintained completion file.
# `omp completions` costs about a second of pure CPU per call — measured 0.97s on
# `rich`, which made it the single largest contributor to a ~3s interactive shell
# start once a duplicated bashrc block was running it twice. Cache the output and
# key it on the binary's mtime, so the cost is paid once per omp upgrade instead
# of on every shell. Everything here fails open: a missing or stale cache costs
# completions, never a working shell.
if [[ $- == *i* ]] && command -v omp >/dev/null 2>&1; then
  _omp_shell=bash
  [ -n "${ZSH_VERSION:-}" ] && _omp_shell=zsh
  _omp_bin="$(command -v omp)"
  _omp_cache="${XDG_CACHE_HOME:-$HOME/.cache}/omp-completions.$_omp_shell"
  if [ ! -s "$_omp_cache" ] || [ "$_omp_bin" -nt "$_omp_cache" ]; then
    # Never run an optional generator without a deadline. macOS lacks GNU
    # timeout, so use its bundled Perl as a bounded parent when needed.
    _omp_complete_bounded() {
      local timer
      timer="$(command -v timeout 2>/dev/null || command -v gtimeout 2>/dev/null)"
      if [ -n "$timer" ]; then
        "$timer" -k 1 3 "$_omp_bin" completions "$_omp_shell"
      elif command -v perl >/dev/null 2>&1; then
        perl -e '
          my $pid = fork; exit 125 unless defined $pid;
          if ($pid == 0) { setpgrp(0, 0); exec @ARGV; exit 127 }
          eval { local $SIG{ALRM} = sub { die "timeout" }; alarm 3;
                 waitpid($pid, 0); my $status = $?; alarm 0;
                 exit(($status & 127) ? 128 + ($status & 127) : $status >> 8) };
          kill "TERM", -$pid; select undef, undef, undef, 0.2;
          kill "KILL", -$pid; waitpid($pid, 0); exit 124;
        ' "$_omp_bin" completions "$_omp_shell"
      else
        return 125
      fi
    }
    if mkdir -p "$(dirname "$_omp_cache")" 2>/dev/null &&
       _omp_tmp="$(mktemp "$_omp_cache.XXXXXX" 2>/dev/null)"; then
      if _omp_complete_bounded >"$_omp_tmp" 2>/dev/null && [ -s "$_omp_tmp" ]; then
        mv "$_omp_tmp" "$_omp_cache" 2>/dev/null || rm -f "$_omp_tmp"
      else
        rm -f "$_omp_tmp"
      fi
    fi
    unset -f _omp_complete_bounded
  fi
  [ -s "$_omp_cache" ] && source "$_omp_cache"
  unset _omp_shell _omp_bin _omp_cache _omp_tmp
fi

# --- starship prompt ---
if [[ $- == *i* && -t 1 ]]; then
  _starship_bin="$(command -v starship 2>/dev/null || true)"
  if [ -n "$_starship_bin" ]; then
    _sh_star="$(_shell_name)"
    _source_cached_init "starship.$_sh_star" "$_starship_bin" "$_starship_bin" init "$_sh_star"
    unset _sh_star
  fi
  unset _starship_bin
fi


# --- ImageMagick v7: use 'magick' (the actual command name now) ---
if command -v magick >/dev/null; then
  alias convert='magick'
  alias mogrify='magick mogrify'
  alias identify='magick identify'
fi

# --- Shopify content/SEO shortcuts ---
# SEO audit (run inside a project)
shopify-seo-audit() {
  local url="${1:?usage: shopify-seo-audit <store-url>}"
  echo "→ Auditing $url ..."
  echo ""
  echo "[title]"
  curl -sL "$url" | grep -oE '<title>[^<]+</title>' | head -1
  echo ""
  echo "[meta description]"
  curl -sL "$url" | grep -oE '<meta name="description" content="[^"]+"' | head -1
  echo ""
  echo "[canonical]"
  curl -sL "$url" | grep -oE '<link rel="canonical" href="[^"]+"' | head -1
  echo ""
  echo "[h1]"
  curl -sL "$url" | grep -oE '<h1[^>]*>[^<]+</h1>' | head -3
  echo ""
  echo "[og:image]"
  curl -sL "$url" | grep -oE '<meta property="og:image" content="[^"]+"' | head -1
}

# Convert images to WebP (Shopify CDN serves better when WebP available)
shopify-webp() {
  local src="${1:?usage: shopify-webp <image> [width]}"
  local width="${2:-1200}"
  local out="${src%.*}.webp"
  magick "$src" -resize "${width}x>" -quality 85 -define webp:method=6 "$out" \
    && echo "✓ $out ($(du -h "$out" | cut -f1))" \
    || echo "✗ failed"
}

# Generate sitemap entry stub for a Shopify page
shopify-sitemap-entry() {
  local url="$1" lastmod="$2" changefreq="${3:-weekly}" priority="${4:-0.7}"
  printf '  <url>\n    <loc>%s</loc>\n    <lastmod>%s</lastmod>\n    <changefreq>%s</changefreq>\n    <priority>%s</priority>\n  </url>\n' \
    "$url" "$lastmod" "$changefreq" "$priority"
}

# Open Shopify store admin in browser
alias shopi-admin='powershell.exe -NoProfile -Command "Start-Process https://${SHOPIFY_STORE:-<your-store>}.myshopify.com/admin"'


# --- Shopify content/SEO helper (comprehensive tool) ---
[ -x "$HOME/.local/bin/shopify-content-helper" ] && alias sch='shopify-content-helper'

# --- One-shot audit: full SEO + content + schema check for a URL ---
shopify-full-audit() {
  local url="${1:?usage: shopify-full-audit <url>}"
  echo "=== Full SEO + content audit for: $url ==="
  echo
  shopify-content-helper seo-audit "$url"
  echo "=== Strict char-limit check ==="
  shopify-content-helper seo-check "$url"
}

# --- Windows debloat (run as admin from Windows PowerShell) ---
if [ -f /mnt/c/Users/Asus/win-debloat.ps1 ]; then
  alias win-debloat='powershell.exe -NoProfile -ExecutionPolicy Bypass -File C:\\Users\\Asus\\win-debloat.ps1'
fi
# One-shot: what the last background pull brought and any required action.
# Claimed by rename so concurrent shells (tmux panes) show it only once.
# Content is sanitized by dotsync when written.
_dotsync_show_notice() {
  [ -f "$1/notice" ] && mv "$1/notice" "$1/notice.shown.$$" 2>/dev/null || return 0
  sed 's/^/dotsync: /' "$1/notice.shown.$$" >&2
  rm -f "$1/notice.shown.$$"
}
# --- dotfiles: background fast-forward pull (TASK-099) ---
# Keeps every device on the same rules, memory and skills. Interactive shells
# only, never blocks the prompt, never commits or pushes; `dotsync autopull`
# throttles itself (6h) and skips dirty trees. Opt out: DOTSYNC_AUTOPULL=0.
if [[ $- == *i* ]] && [ "${DOTSYNC_AUTOPULL:-1}" != 0 ] && [ -x "$HOME/dotfiles/bin/dotsync" ]; then
  _dotsync_last="${XDG_STATE_HOME:-$HOME/.local/state}/dotsync/last-result"
  # warn: needs action now; fail: (network/auth) only once it repeats 3 times.
  if [ -f "$_dotsync_last" ] && IFS= read -r _dotsync_line < "$_dotsync_last" 2>/dev/null; then
    _dotsync_fc=0
    if [ -f "${_dotsync_last%/*}/fail-count" ]; then
      IFS= read -r _dotsync_fc < "${_dotsync_last%/*}/fail-count" 2>/dev/null || _dotsync_fc=0
    fi
    case "$_dotsync_line" in
      *" warn: "*)
        _dotsync_rest="${_dotsync_line#* }"
        printf 'dotsync: %s\n' "${_dotsync_rest#* }" >&2
        ;;
      *)
        if [ "${_dotsync_fc:-0}" -ge 3 ] 2>/dev/null; then
          _dotsync_rest="${_dotsync_line#* }"
          printf 'dotsync: %s\n' "${_dotsync_rest#* }" >&2
        fi
        ;;
    esac
    unset _dotsync_line _dotsync_fc _dotsync_rest
  fi
  _dotsync_show_notice "${_dotsync_last%/*}"
  ( "$HOME/dotfiles/bin/dotsync" autopull </dev/null >/dev/null 2>&1 & )
  unset _dotsync_last
fi
# Daily health report (TASK-108): one line when the latest report needs attention.
_ai_health="${XDG_STATE_HOME:-$HOME/.local/state}/ai-health/latest"
if [[ $- == *i* ]] && [ -f "$_ai_health" ] && IFS= read -r _ai_hline < "$_ai_health" 2>/dev/null; then
  case "$_ai_hline" in
    *" attention "*)
      _ai_hrest="${_ai_hline#* }"
      printf 'ai-health: %s needs attention — %s\n' "${_ai_hline%% *}" "${_ai_hrest#* }" >&2
      unset _ai_hrest
      ;;
  esac
  unset _ai_hline
fi
unset _ai_health
# <<< dev-tools setup (ongkipro/dotfiles) <<<
