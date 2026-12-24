#!/usr/bin/env bash
# End-to-end isolated CLI test suite for bin/sienna (runs against a temp HOME).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CLI="$ROOT/bin/sienna"

TMP_HOME="$(mktemp -d)"
trap 'rm -rf "$TMP_HOME"' EXIT

export HOME="$TMP_HOME"
export XDG_CONFIG_HOME="$TMP_HOME/.config"
export NO_COLOR=1

# Here-strings, not pipes: grep -q can exit before printf finishes, and pipefail would report that SIGPIPE
assert_contains() {
  local haystack="$1"
  local needle="$2"
  if ! grep -qE -- "$needle" <<<"$haystack"; then
    echo "FAIL: expected output to match /$needle/" >&2
    printf -- '--- OUTPUT ---\n%s\n--------------\n' "$haystack" >&2
    exit 1
  fi
}

echo "==> Testing syntax, version, list, palette, doctor"
bash -n "$CLI"
assert_contains "$("$CLI" version)" "^sienna "
LIST_OUT="$("$CLI" list)"
assert_contains "$LIST_OUT" "ghostty"
assert_contains "$LIST_OUT" "neovim"
PALETTE_OUT="$("$CLI" palette)"
assert_contains "$PALETTE_OUT" "#FAF9F5"
assert_contains "$PALETTE_OUT" "#D77757"
if grep -q $'\033' <<<"$PALETTE_OUT"; then
  echo "FAIL: NO_COLOR=1 sienna palette emitted raw ANSI escape sequences" >&2
  exit 1
fi
assert_contains "$("$CLI" doctor)" "present"

echo "==> Testing exports (css, json, swift, kotlin, xml)"
assert_contains "$("$CLI" export css)" "--sienna-accent: #D77757"
assert_contains "$("$CLI" export json)" '"bg": "#FAF9F5"'
assert_contains "$("$CLI" export swift)" "SiennaTheme"
assert_contains "$("$CLI" export kotlin)" "SiennaColorScheme"
assert_contains "$("$CLI" export xml)" "sienna_accent"

echo "==> Testing piped preview auto-raw (no ANSI or banner headers)"
PIPE_OUT="$("$CLI" preview delta)"
if grep -q "━━" <<<"$PIPE_OUT"; then
  echo "FAIL: piped preview emitted banner header" >&2
  exit 1
fi
assert_contains "$PIPE_OUT" "#D77757"

echo "==> Testing dry-run install creates nothing"
assert_contains "$("$CLI" install all --dry-run)" "dry-run"
if [[ -e "$HOME/.config/tmux/sienna.conf" ]]; then
  echo "FAIL: --dry-run created destination file" >&2
  exit 1
fi

echo "==> Testing install all, backup preservation, status, and safe uninstall"
mkdir -p "$HOME/.config/tmux"
printf '# my original tmux config\n' > "$HOME/.config/tmux/sienna.conf"

INSTALL_OUT="$("$CLI" install all)"
assert_contains "$INSTALL_OUT" "backed up"
[[ -f "$HOME/.config/tmux/sienna.conf.sienna.bak" ]]
grep -q "my original tmux config" "$HOME/.config/tmux/sienna.conf.sienna.bak"
STATUS_OUT="$("$CLI" status)"
assert_contains "$STATUS_OUT" "tmux.*installed"
assert_contains "$STATUS_OUT" "neovim.*installed"

# Verify Ghostty installs to ~/.config/ghostty/themes/sienna (H3)
[[ -f "$HOME/.config/ghostty/themes/sienna" ]]

# Re-install must NOT clobber original .sienna.bak, AND if user edited tmux after install, must save numbered backup (H1)
printf '\n# user tmux tweak\n' >> "$HOME/.config/tmux/sienna.conf"
REINSTALL_OUT="$("$CLI" install tmux)"
assert_contains "$REINSTALL_OUT" "sienna\.bak\.1"
grep -q "my original tmux config" "$HOME/.config/tmux/sienna.conf.sienna.bak"
grep -q "user tmux tweak" "$HOME/.config/tmux/sienna.conf.sienna.bak.1"

# Modify one installed file that has a .sienna.bak (tmux) AND one without (neovim); uninstall must KEEP BOTH (H1)
printf '\n# another tmux tweak\n' >> "$HOME/.config/tmux/sienna.conf"
printf '\n-- user customization\n' >> "$HOME/.config/nvim/colors/sienna.lua"
assert_contains "$("$CLI" status)" "neovim.*modified"

UNINSTALL_OUT="$("$CLI" uninstall all)"
assert_contains "$UNINSTALL_OUT" "kept.*tmux"
assert_contains "$UNINSTALL_OUT" "kept.*neovim"
assert_contains "$UNINSTALL_OUT" "removed.*btop"

# Verify modified tmux file kept AND original backup still intact
grep -q "another tmux tweak" "$HOME/.config/tmux/sienna.conf"
grep -q "my original tmux config" "$HOME/.config/tmux/sienna.conf.sienna.bak"
# Re-install unmodified tmux, then uninstall restores original .sienna.bak cleanly
"$CLI" install tmux >/dev/null
RESTORE_OUT="$("$CLI" uninstall tmux)"
assert_contains "$RESTORE_OUT" "restored.*tmux"
grep -q "my original tmux config" "$HOME/.config/tmux/sienna.conf"
[[ ! -e "$HOME/.config/tmux/sienna.conf.sienna.bak" ]]
# Verify modified neovim file kept
grep -q "user customization" "$HOME/.config/nvim/colors/sienna.lua"
# Verify unmodified btop file removed
[[ ! -e "$HOME/.config/btop/themes/sienna.theme" ]]

echo "==> Testing error exits on unknown app/command"
if "$CLI" preview nonexistent-app >/dev/null 2>&1; then
  echo "FAIL: unknown app preview should exit non-zero" >&2
  exit 1
fi
if "$CLI" unknown-subcmd >/dev/null 2>&1; then
  echo "FAIL: unknown subcommand should exit non-zero" >&2
  exit 1
fi

echo "OK: all bin/sienna CLI E2E tests passed."
