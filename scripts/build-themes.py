#!/usr/bin/env python3
"""
Deterministic Sienna theme generator.

Reads palette.json (the single source of truth) and generates every per-app
theme artifact across terminals, editors, TUIs, desktop apps, Web, iOS, and Android.
"""

from __future__ import annotations

import json
import os
import plistlib
import struct
import zipfile
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PALETTE_PATH = ROOT / "palette.json"
THEMES = ROOT / "themes"


def hex_to_rgb(h: str) -> tuple[int, int, int]:
    h = h.lstrip("#")
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def hex_to_floats(h: str) -> tuple[float, float, float]:
    r, g, b = hex_to_rgb(h)
    return r / 255.0, g / 255.0, b / 255.0


def rgb_str(h: str) -> str:
    r, g, b = hex_to_rgb(h)
    return f"{r};{g};{b}"


def rgba_css(h: str, a: float = 1.0) -> str:
    r, g, b = hex_to_rgb(h)
    if a == 1.0:
        return f"rgba({r},{g},{b},1)"
    return f"rgba({r},{g},{b},{a})"


def dvt_color(h: str, a: float = 1.0) -> str:
    r, g, b = hex_to_floats(h)
    return f"{r:.6f} {g:.6f} {b:.6f} {a:.6f}"


def ns_color_archive(h: str) -> bytes:
    """Create a valid NSKeyedArchiver binary plist encoding an sRGB NSColor for Terminal.app."""
    r, g, b = hex_to_floats(h)
    nsrgb = f"{r:.10f} {g:.10f} {b:.10f}".encode("ascii") + b"\x00"
    archive = {
        "$version": 100000,
        "$archiver": "NSKeyedArchiver",
        "$top": {"root": plistlib.UID(1)},
        "$objects": [
            "$null",
            {
                "$class": plistlib.UID(2),
                "NSColorSpace": 1,
                "NSRGB": nsrgb,
            },
            {
                "$classname": "NSColor",
                "$classes": ["NSColor", "NSObject"],
            },
        ],
    }
    return plistlib.dumps(archive, fmt=plistlib.FMT_BINARY)


def make_png_icon(size: int, bg_hex: str, accent_hex: str, fg_hex: str) -> bytes:
    """Generate a crisp geometric Sienna terracotta-on-cream PNG icon without Pillow."""
    bg = hex_to_rgb(bg_hex)
    ac = hex_to_rgb(accent_hex)
    fg = hex_to_rgb(fg_hex)

    raw = bytearray()
    cx = cy = size / 2.0
    outer_r = size * 0.42
    inner_r = size * 0.24
    corner = size * 0.22

    for y in range(size):
        raw.append(0)  # filter type 0
        for x in range(size):
            # Rounded square cream canvas
            dx = max(0.0, abs(x + 0.5 - cx) - (size / 2.0 - corner))
            dy = max(0.0, abs(y + 0.5 - cy) - (size / 2.0 - corner))
            in_card = (dx * dx + dy * dy) <= (corner * corner)

            # Offset sun/pigment terracotta disk + small warm ink dot
            dist = ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2) ** 0.5
            dot_dist = ((x + 0.5 - (cx + size * 0.14)) ** 2 + (y + 0.5 - (cy - size * 0.14)) ** 2) ** 0.5

            if not in_card:
                raw.extend((bg[0], bg[1], bg[2], 0))
            elif dot_dist <= size * 0.065:
                raw.extend((bg[0], bg[1], bg[2], 255))
            elif dist <= outer_r and dist >= inner_r * 0.45:
                raw.extend((ac[0], ac[1], ac[2], 255))
            elif dist < inner_r * 0.45:
                raw.extend((fg[0], fg[1], fg[2], 255))
            else:
                raw.extend((bg[0], bg[1], bg[2], 255))

    def chunk(tag: bytes, data: bytes) -> bytes:
        crc = zlib.crc32(tag + data) & 0xFFFFFFFF
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", crc)

    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    idat = zlib.compress(bytes(raw), 9)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")


def write_text(rel: str, content: str) -> None:
    p = THEMES / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(content.rstrip() + "\n", encoding="utf-8")


def write_bytes(rel: str, content: bytes) -> None:
    p = THEMES / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_bytes(content)


def build_all(p: dict) -> None:
    s = p["surfaces"]
    a = p["accent"]
    c = p["complements"]
    x = p["syntax"]
    ansi = {item["slot"]: item["hex"] for item in p["ansi"]}
    ver = p["version"]

    # 1. Ghostty (dedicated theme file, never overwrites main config!)
    ghostty_lines = [
        "# Sienna theme for Ghostty",
        "# Install to ~/.config/ghostty/themes/sienna (macOS and Linux)",
        "# and add `theme = sienna` to your Ghostty config.",
        f"background = {s['bg']}",
        f"foreground = {s['fg']}",
        f"cursor-color = {a['cursor']}",
        f"cursor-text = {s['bg']}",
        f"selection-background = {s['selection']}",
        f"selection-foreground = {s['fg']}",
        "",
        "# ANSI 0-15 palette — themes every TUI that uses standard ANSI colors",
    ]
    for slot in range(16):
        ghostty_lines.append(f"palette = {slot}={ansi[slot]}")
    write_text("ghostty/sienna", "\n".join(ghostty_lines))

    # 2. Tmux (clean theme-only file — source from ~/.tmux.conf, never overwrites personal binds/plugins)
    write_text(
        "tmux/sienna.conf",
        f"""# Sienna theme for tmux
# Source this from ~/.tmux.conf:
#   source-file ~/.config/tmux/sienna.conf

set -g status-style "bg={a['primary']},fg={s['bg']}"
set -g status-left-style "bg={a['primary']},fg={s['bg']},bold"
set -g status-right-style "bg={a['primary']},fg={s['bg']}"

set -g window-status-style "bg={a['primary']},fg={s['bg']}"
set -g window-status-format " #I:#W "
set -g window-status-current-style "bg={s['bg']},fg={a['primary']},bold"
set -g window-status-current-format " #I:#W "
set -g window-status-activity-style "bg={c['caramel']},fg={s['bg']}"
set -g window-status-bell-style "bg={x['error']},fg={s['bg']},bold"

set -g pane-border-style "fg={s['border']}"
set -g pane-active-border-style "fg={a['primary']}"

set -g message-style "bg={s['selection']},fg={s['fg']}"
set -g message-command-style "bg={a['primary']},fg={s['bg']}"
set -g mode-style "bg={s['selection']},fg={s['fg']}"
set -g clock-mode-colour "{a['primary']}"
""",
    )

    # 3. btop
    write_text(
        "btop/sienna.theme",
        f"""# Sienna theme for btop
# Background: {s['bg']} | Foreground: {s['fg']} | Accent: {a['primary']}

theme[main_bg]="{s['bg']}"
theme[main_fg]="{s['fg']}"
theme[title]="{a['primary']}"
theme[hi_fg]="{a['hover']}"
theme[selected_bg]="{a['primary']}"
theme[selected_fg]="{s['bg']}"
theme[inactive_fg]="{s['inactive']}"
theme[proc_misc]="{a['primary']}"

theme[cpu_box]="{s['border']}"
theme[mem_box]="{s['border']}"
theme[net_box]="{s['border']}"
theme[proc_box]="{s['border']}"
theme[div_line]="{s['selection']}"

theme[temp_start]="{a['warm']}"
theme[temp_mid]="{a['primary']}"
theme[temp_end]="{a['dark']}"

theme[cpu_start]="{a['light']}"
theme[cpu_mid]="{a['primary']}"
theme[cpu_end]="{a['dark']}"

theme[free_start]="{s['border']}"
theme[free_mid]="{c['warmMid']}"
theme[free_end]="{s['inactive']}"

theme[cached_start]="{a['light']}"
theme[cached_mid]="{c['golden']}"
theme[cached_end]="{c['caramel']}"

theme[available_start]="{c['sageLight']}"
theme[available_mid]="{c['sage']}"
theme[available_end]="{c['sageDark']}"

theme[used_start]="{a['warm']}"
theme[used_mid]="{a['primary']}"
theme[used_end]="{a['dark']}"

theme[download_start]="{c['steelLight']}"
theme[download_mid]="{c['steel']}"
theme[download_end]="{c['steelDark']}"

theme[upload_start]="{a['light']}"
theme[upload_mid]="{a['primary']}"
theme[upload_end]="{a['dark']}"
""",
    )

    # 4. Yazi
    write_text(
        "yazi/theme.toml",
        f"""# Sienna theme for Yazi
# Background: {s['bg']} | Foreground: {s['fg']} | Accent: {a['primary']}

[mgr]
cwd = {{ fg = "{a['primary']}" }}
find_keyword = {{ fg = "{a['primary']}", bold = true }}
find_position = {{ fg = "{a['hover']}", italic = true }}
marker_selected = {{ fg = "{a['primary']}", bg = "{a['primary']}" }}
marker_copied = {{ fg = "{c['sage']}", bg = "{c['sage']}" }}
marker_cut = {{ fg = "{a['dark']}", bg = "{a['dark']}" }}
border_style = {{ fg = "{s['border']}" }}

[mode]
normal_main = {{ bg = "{a['primary']}", fg = "{s['bg']}", bold = true }}
select_main = {{ bg = "{c['sage']}", fg = "{s['bg']}", bold = true }}
unset_main = {{ bg = "{s['inactive']}", fg = "{s['bg']}", bold = true }}

[status]
sep_left = {{ open = "", close = "" }}
sep_right = {{ open = "", close = "" }}
perm_read = {{ fg = "{c['golden']}" }}
perm_write = {{ fg = "{a['primary']}" }}
perm_exec = {{ fg = "{c['sage']}" }}
perm_sep = {{ fg = "{s['border']}" }}

[filetype]
prepend_rules = [
  {{ url = "*/", fg = "{a['primary']}" }},
  {{ mime = "image/*", fg = "{c['caramel']}" }},
  {{ mime = "{{audio,video}}/*", fg = "{c['steel']}" }},
  {{ mime = "application/{{zip,gzip,x-tar,x-bzip2,x-7z-compressed,x-rar}}", fg = "{a['dark']}" }},
  {{ mime = "application/pdf", fg = "{c['golden']}" }},
  {{ mime = "text/*", fg = "{s['fg']}" }},
  {{ mime = "application/json", fg = "{c['sage']}" }},
  {{ mime = "application/javascript", fg = "{c['sage']}" }},
]
""",
    )

    # 5. Neovim (proper ~/.config/nvim/colors/sienna.lua colorscheme, canonical palette!)
    write_text(
        "neovim/sienna.lua",
        f"""-- Sienna colorscheme for Neovim
-- Install to ~/.config/nvim/colors/sienna.lua and run :colorscheme sienna
-- Background: {s['bg']} | Foreground: {s['fg']} | Accent: {a['primary']}

vim.cmd("highlight clear")
if vim.fn.exists("syntax_on") == 1 then
  vim.cmd("syntax reset")
end

vim.o.termguicolors = true
vim.o.background = "light"
vim.g.colors_name = "sienna"

local c = {{
  bg = "{s['bg']}",
  bg_subtle = "{s['bgSubtle']}",
  fg = "{s['fg']}",
  fg_secondary = "{s['fgSecondary']}",
  accent = "{a['primary']}",
  accent_hover = "{a['hover']}",
  accent_dark = "{a['dark']}",
  cursor = "{a['cursor']}",
  selection = "{s['selection']}",
  border = "{s['border']}",
  inactive = "{s['inactive']}",
  indent = "{s['indent']}",
  golden = "{c['golden']}",
  caramel = "{c['caramel']}",
  sage = "{c['sage']}",
  sage_dark = "{c['sageDark']}",
  steel = "{c['steel']}",
  steel_dark = "{c['steelDark']}",
  comment = "{x['comment']}",
  string = "{x['string']}",
  keyword = "{x['keyword']}",
  func = "{x['function']}",
  type = "{x['type']}",
  number = "{x['number']}",
  error = "{x['error']}",
  warn = "{x['warning']}",
  info = "{x['info']}",
  diff_add = "{x['diffAddBg']}",
  diff_change = "{x['diffChangeBg']}",
  diff_delete = "{x['diffDelBg']}",
}}

local function hl(group, opts)
  vim.api.nvim_set_hl(0, group, opts)
end

-- Editor chrome
hl("Normal", {{ fg = c.fg, bg = c.bg }})
hl("NormalFloat", {{ fg = c.fg, bg = c.bg_subtle }})
hl("FloatBorder", {{ fg = c.border, bg = c.bg_subtle }})
hl("Cursor", {{ fg = c.bg, bg = c.cursor }})
hl("CursorLine", {{ bg = c.bg_subtle }})
hl("CursorColumn", {{ bg = c.bg_subtle }})
hl("ColorColumn", {{ bg = c.bg_subtle }})
hl("LineNr", {{ fg = c.inactive }})
hl("CursorLineNr", {{ fg = c.accent, bold = true }})
hl("SignColumn", {{ bg = c.bg }})
hl("VertSplit", {{ fg = c.border }})
hl("WinSeparator", {{ fg = c.border }})
hl("Visual", {{ bg = c.selection }})
hl("VisualNOS", {{ bg = c.selection }})
hl("Search", {{ fg = c.bg, bg = c.accent }})
hl("IncSearch", {{ fg = c.bg, bg = c.accent_dark }})
hl("CurSearch", {{ fg = c.bg, bg = c.accent_dark }})
hl("Substitute", {{ fg = c.bg, bg = c.accent }})
hl("MatchParen", {{ fg = c.accent_dark, bg = c.selection, bold = true }})
hl("Folded", {{ fg = c.comment, bg = c.bg_subtle }})
hl("FoldColumn", {{ fg = c.inactive, bg = c.bg }})
hl("NonText", {{ fg = c.border }})
hl("SpecialKey", {{ fg = c.border }})
hl("Whitespace", {{ fg = c.indent }})
hl("EndOfBuffer", {{ fg = c.bg }})

-- Popup menu
hl("Pmenu", {{ fg = c.fg, bg = c.bg_subtle }})
hl("PmenuSel", {{ fg = c.fg, bg = c.selection, bold = true }})
hl("PmenuSbar", {{ bg = c.bg_subtle }})
hl("PmenuThumb", {{ bg = c.border }})

-- Statusline & tabline (distinct active vs inactive)
hl("StatusLine", {{ fg = c.bg, bg = c.accent, bold = true }})
hl("StatusLineNC", {{ fg = c.comment, bg = c.bg_subtle }})
hl("WinBar", {{ fg = c.fg, bg = c.bg, bold = true }})
hl("WinBarNC", {{ fg = c.comment, bg = c.bg }})
hl("TabLine", {{ fg = c.comment, bg = c.bg_subtle }})
hl("TabLineSel", {{ fg = c.bg, bg = c.accent, bold = true }})
hl("TabLineFill", {{ bg = c.bg_subtle }})

-- Messages & prompts
hl("ModeMsg", {{ fg = c.accent, bold = true }})
hl("MsgArea", {{ fg = c.fg }})
hl("WarningMsg", {{ fg = c.warn }})
hl("ErrorMsg", {{ fg = c.error }})
hl("MoreMsg", {{ fg = c.info }})
hl("Question", {{ fg = c.info }})
hl("Title", {{ fg = c.accent, bold = true }})
hl("Directory", {{ fg = c.info }})

-- Diagnostics
hl("DiagnosticError", {{ fg = c.error }})
hl("DiagnosticWarn", {{ fg = c.warn }})
hl("DiagnosticInfo", {{ fg = c.info }})
hl("DiagnosticHint", {{ fg = c.sage_dark }})
hl("DiagnosticUnderlineError", {{ undercurl = true, sp = c.error }})
hl("DiagnosticUnderlineWarn", {{ undercurl = true, sp = c.warn }})
hl("DiagnosticUnderlineInfo", {{ undercurl = true, sp = c.info }})
hl("DiagnosticUnderlineHint", {{ undercurl = true, sp = c.sage_dark }})

-- Diff
hl("DiffAdd", {{ bg = c.diff_add }})
hl("DiffChange", {{ bg = c.diff_change }})
hl("DiffDelete", {{ bg = c.diff_delete }})
hl("DiffText", {{ bg = c.selection, bold = true }})

-- Syntax (canonical Sienna syntax tokens)
hl("Comment", {{ fg = c.comment, italic = true }})
hl("Constant", {{ fg = c.number }})
hl("String", {{ fg = c.string }})
hl("Character", {{ fg = c.string }})
hl("Number", {{ fg = c.number }})
hl("Boolean", {{ fg = c.number }})
hl("Float", {{ fg = c.number }})
hl("Identifier", {{ fg = c.fg_secondary }})
hl("Function", {{ fg = c.func }})
hl("Statement", {{ fg = c.keyword }})
hl("Conditional", {{ fg = c.keyword }})
hl("Repeat", {{ fg = c.keyword }})
hl("Label", {{ fg = c.keyword }})
hl("Operator", {{ fg = c.accent_dark }})
hl("Keyword", {{ fg = c.keyword }})
hl("Exception", {{ fg = c.keyword }})
hl("PreProc", {{ fg = c.accent }})
hl("Include", {{ fg = c.keyword }})
hl("Define", {{ fg = c.keyword }})
hl("Macro", {{ fg = c.accent }})
hl("Type", {{ fg = c.type }})
hl("StorageClass", {{ fg = c.keyword }})
hl("Structure", {{ fg = c.type }})
hl("Typedef", {{ fg = c.type }})
hl("Special", {{ fg = c.accent }})
hl("SpecialChar", {{ fg = c.accent }})
hl("Tag", {{ fg = c.accent }})
hl("Delimiter", {{ fg = c.fg_secondary }})
hl("SpecialComment", {{ fg = c.comment, italic = true }})
hl("Debug", {{ fg = c.error }})
hl("Underlined", {{ underline = true }})
hl("Error", {{ fg = c.error }})
hl("Todo", {{ fg = c.bg, bg = c.accent, bold = true }})

-- Treesitter
hl("@variable", {{ fg = c.fg_secondary }})
hl("@variable.builtin", {{ fg = c.accent_dark }})
hl("@variable.parameter", {{ fg = c.fg_secondary, italic = true }})
hl("@constant", {{ fg = c.number }})
hl("@constant.builtin", {{ fg = c.number }})
hl("@string", {{ fg = c.string }})
hl("@string.escape", {{ fg = c.accent }})
hl("@string.regex", {{ fg = c.accent }})
hl("@character", {{ fg = c.string }})
hl("@number", {{ fg = c.number }})
hl("@boolean", {{ fg = c.number }})
hl("@float", {{ fg = c.number }})
hl("@function", {{ fg = c.func }})
hl("@function.builtin", {{ fg = c.func }})
hl("@function.call", {{ fg = c.func }})
hl("@function.method", {{ fg = c.func }})
hl("@function.method.call", {{ fg = c.func }})
hl("@constructor", {{ fg = c.type }})
hl("@keyword", {{ fg = c.keyword }})
hl("@keyword.function", {{ fg = c.keyword }})
hl("@keyword.return", {{ fg = c.keyword }})
hl("@keyword.operator", {{ fg = c.accent_dark }})
hl("@operator", {{ fg = c.accent_dark }})
hl("@punctuation.bracket", {{ fg = c.comment }})
hl("@punctuation.delimiter", {{ fg = c.comment }})
hl("@type", {{ fg = c.type }})
hl("@type.builtin", {{ fg = c.type }})
hl("@tag", {{ fg = c.accent }})
hl("@tag.attribute", {{ fg = c.type }})
hl("@tag.delimiter", {{ fg = c.comment }})
hl("@property", {{ fg = c.fg_secondary }})
hl("@module", {{ fg = c.type }})

-- LSP semantic tokens
hl("@lsp.type.function", {{ fg = c.func }})
hl("@lsp.type.method", {{ fg = c.func }})
hl("@lsp.type.property", {{ fg = c.fg_secondary }})
hl("@lsp.type.variable", {{ fg = c.fg_secondary }})
hl("@lsp.type.parameter", {{ fg = c.fg_secondary, italic = true }})
hl("@lsp.type.type", {{ fg = c.type }})
hl("@lsp.type.class", {{ fg = c.type }})
hl("@lsp.type.interface", {{ fg = c.type }})
hl("@lsp.type.enum", {{ fg = c.type }})
hl("@lsp.type.namespace", {{ fg = c.type }})
hl("@lsp.type.keyword", {{ fg = c.keyword }})
hl("@lsp.type.string", {{ fg = c.string }})
hl("@lsp.type.number", {{ fg = c.number }})

-- GitSigns, Neo-tree, Telescope, Which-key, Lazy
hl("GitSignsAdd", {{ fg = c.string }})
hl("GitSignsChange", {{ fg = c.warn }})
hl("GitSignsDelete", {{ fg = c.error }})

hl("NeoTreeNormal", {{ fg = c.fg, bg = c.bg }})
hl("NeoTreeNormalNC", {{ fg = c.fg, bg = c.bg }})
hl("NeoTreeDirectoryIcon", {{ fg = c.accent }})
hl("NeoTreeDirectoryName", {{ fg = c.fg }})
hl("NeoTreeRootName", {{ fg = c.accent, bold = true }})
hl("NeoTreeFileName", {{ fg = c.fg }})
hl("NeoTreeGitAdded", {{ fg = c.string }})
hl("NeoTreeGitModified", {{ fg = c.warn }})
hl("NeoTreeGitDeleted", {{ fg = c.error }})
hl("NeoTreeIndentMarker", {{ fg = c.border }})
hl("NeoTreeWinSeparator", {{ fg = c.border, bg = c.bg }})

hl("TelescopeNormal", {{ fg = c.fg, bg = c.bg }})
hl("TelescopeBorder", {{ fg = c.border, bg = c.bg }})
hl("TelescopePromptNormal", {{ fg = c.fg, bg = c.bg_subtle }})
hl("TelescopePromptBorder", {{ fg = c.border, bg = c.bg_subtle }})
hl("TelescopePromptTitle", {{ fg = c.bg, bg = c.accent, bold = true }})
hl("TelescopePreviewTitle", {{ fg = c.bg, bg = c.info, bold = true }})
hl("TelescopeResultsTitle", {{ fg = c.bg, bg = c.sage_dark, bold = true }})
hl("TelescopeSelection", {{ bg = c.selection }})
hl("TelescopeMatching", {{ fg = c.accent, bold = true }})

hl("IblIndent", {{ fg = c.indent }})
hl("IblScope", {{ fg = c.accent }})
hl("WhichKey", {{ fg = c.accent }})
hl("WhichKeyGroup", {{ fg = c.info }})
hl("WhichKeyDesc", {{ fg = c.fg }})
hl("WhichKeySeparator", {{ fg = c.comment }})

-- Terminal ANSI 0-15
{chr(10).join(f'vim.g.terminal_color_{i} = "{ansi[i]}"' for i in range(16))}
""",
    )

    # 6. Lazygit (theme-only snippet — never forces delta pager or overwrites user config)
    write_text(
        "lazygit/config.yml",
        f"""# Sienna theme for lazygit — merge under `gui:` in your lazygit config.yml
gui:
  theme:
    activeBorderColor:
      - "{a['primary']}"
      - bold
    inactiveBorderColor:
      - "{s['border']}"
    optionsTextColor:
      - "{x['info']}"
    selectedLineBgColor:
      - "{s['selection']}"
    cherryPickedCommitBgColor:
      - "{a['light']}"
    cherryPickedCommitFgColor:
      - "{s['fg']}"
    unstagedChangesColor:
      - "{x['error']}"
    defaultFgColor:
      - "{s['fg']}"
    searchingActiveBorderColor:
      - "{x['warning']}"
  authorColors:
    "*": "{x['keyword']}"
  branchColors:
    main: "{a['primary']}"
    master: "{a['primary']}"
    develop: "{x['info']}"
""",
    )

    # 7. Lazydocker (theme-only snippet)
    write_text(
        "lazydocker/config.yml",
        f"""# Sienna theme for lazydocker — merge into lazydocker config.yml
gui:
  theme:
    activeBorderColor:
      - "{a['primary']}"
      - bold
    inactiveBorderColor:
      - "{s['border']}"
    optionsTextColor:
      - "{x['info']}"
    selectedLineBgColor:
      - "{s['selection']}"
""",
    )

    # 8. bat
    write_text(
        "bat/config",
        """# Sienna theme for bat — uses your terminal's Sienna ANSI 0-15 palette
--theme="ansi"
--style="numbers,changes,header"
--italic-text=always
--paging=auto
""",
    )

    # 9. fastfetch
    write_text(
        "fastfetch/config.jsonc",
        f"""// Sienna theme for fastfetch — terracotta accent on cream
{{
  "$schema": "https://github.com/fastfetch-cli/fastfetch/raw/dev/doc/json_schema.json",
  "logo": {{
    "type": "auto",
    "color": {{
      "1": "38;2;{rgb_str(a['primary'])}",  // {a['primary']} terracotta
      "2": "38;2;{rgb_str(c['caramel'])}"   // {c['caramel']} caramel
    }}
  }},
  "display": {{
    "separator": "  ",
    "color": {{
      "keys": "38;2;{rgb_str(a['primary'])}",   // {a['primary']}
      "title": "38;2;{rgb_str(s['fg'])}"        // {s['fg']}
    }}
  }},
  "modules": [
    "title",
    "separator",
    "os",
    "host",
    "kernel",
    "uptime",
    "packages",
    "shell",
    "display",
    "terminal",
    "cpu",
    "memory",
    "disk",
    "localip",
    "battery",
    "break",
    "colors"
  ]
}}
""",
    )

    # 10. dooit (clean, registers theme via Startup hook)
    write_text(
        "dooit/config.py",
        f"""# Sienna theme for dooit v3
# https://github.com/dooit-org/dooit
from dooit.api import DooitAPI, subscribe
from dooit.api.events import Startup
from dooit.api.theme import DooitThemeBase


class Sienna(DooitThemeBase):
    _name: str = "sienna"

    # Surfaces
    background1: str = "{s['bg']}"
    background2: str = "{s['bgSubtle']}"
    background3: str = "{s['selection']}"

    # Foregrounds
    foreground1: str = "{s['fg']}"
    foreground2: str = "{s['fgSecondary']}"
    foreground3: str = "{x['comment']}"

    # Palette
    red: str = "{x['error']}"
    orange: str = "{a['primary']}"
    yellow: str = "{x['warning']}"
    green: str = "{x['string']}"
    blue: str = "{x['info']}"
    purple: str = "{x['keyword']}"
    magenta: str = "{a['dark']}"
    cyan: str = "{c['steelDark']}"

    # Accents
    primary: str = "{a['primary']}"
    secondary: str = "{c['caramel']}"
    accent1: str = "{a['primary']}"
    accent2: str = "{c['sage']}"
    accent3: str = "{c['steel']}"


@subscribe(Startup)
def apply_sienna(api: DooitAPI, _):
    api.css.set_theme(Sienna)
""",
    )

    # 11. harlequin
    write_text(
        "harlequin/harlequin.toml",
        """# Sienna-compatible theme for harlequin
# Harlequin does not yet accept custom hex themes; `flexoki` is its warmest cream/terracotta built-in.
[defaults]
theme = "flexoki"
""",
    )

    # 12. slumber (theme-only, no keybinding override)
    write_text(
        "slumber/config.yml",
        f"""# Sienna theme for Slumber — merge under `theme:` in slumber/config.yml
theme:
  primary_color: "{a['primary']}"
  primary_text_color: "{s['fg']}"
  secondary_color: "{c['caramel']}"
  success_color: "{x['string']}"
  error_color: "{x['error']}"
""",
    )

    # 13. superfile
    write_text(
        "superfile/sienna.toml",
        f"""# Sienna theme for superfile
# Palette: bg {s['bg']}, fg {s['fg']}, accent {a['primary']}
code_syntax_highlight = "monokailight"

file_panel_border = "{s['border']}"
sidebar_border = "{s['bg']}"
footer_border = "{s['border']}"

file_panel_border_active = "{a['primary']}"
sidebar_border_active = "{a['primary']}"
footer_border_active = "{a['primary']}"
modal_border_active = "{a['dark']}"

full_screen_bg = "{s['bg']}"
file_panel_bg = "{s['bg']}"
sidebar_bg = "{s['bg']}"
footer_bg = "{s['bg']}"
modal_bg = "{s['bg']}"

full_screen_fg = "{s['fg']}"
file_panel_fg = "{s['fg']}"
sidebar_fg = "{s['fg']}"
footer_fg = "{s['fgSecondary']}"
modal_fg = "{s['fg']}"

cursor = "{a['primary']}"
correct = "{x['string']}"
error = "{x['error']}"
hint = "{x['info']}"
cancel = "{a['dark']}"
gradient_color = ["{a['primary']}", "{c['caramel']}"]
directory_icon_color = "{c['caramel']}"

file_panel_top_directory_icon = "{a['primary']}"
file_panel_top_path = "{x['info']}"
file_panel_item_selected_fg = "{s['fg']}"
file_panel_item_selected_bg = "{s['selection']}"

sidebar_title = "{a['primary']}"
sidebar_item_selected_fg = "{s['fg']}"
sidebar_item_selected_bg = "{s['selection']}"
sidebar_divider = "{s['inactive']}"

modal_cancel_fg = "{s['bg']}"
modal_cancel_bg = "{x['error']}"
modal_confirm_fg = "{s['bg']}"
modal_confirm_bg = "{a['primary']}"

help_menu_hotkey = "{a['primary']}"
help_menu_title = "{a['dark']}"
""",
    )

    # 14. television
    write_text(
        "television/sienna.toml",
        f"""# Sienna theme for television (tv)
background = "{s['bg']}"
border_fg = "{s['border']}"
text_fg = "{s['fg']}"
dimmed_text_fg = "{x['comment']}"
input_text_fg = "{s['fg']}"
result_count_fg = "{c['caramel']}"
result_name_fg = "{s['fg']}"
result_line_number_fg = "{s['inactive']}"
result_value_fg = "{s['fgSecondary']}"
selection_bg = "{s['selection']}"
selection_fg = "{s['fg']}"
match_fg = "{a['primary']}"
preview_title_fg = "{a['primary']}"
channel_mode_fg = "{s['bg']}"
channel_mode_bg = "{x['info']}"
remote_control_mode_fg = "{s['bg']}"
remote_control_mode_bg = "{a['primary']}"
action_picker_mode_fg = "{s['bg']}"
action_picker_mode_bg = "{x['string']}"
""",
    )

    # 15. nap (no hardcoded personal user directory!)
    write_text(
        "nap/config.yaml",
        f"""# Sienna theme for nap — merge into ~/.nap/config.yaml
theme: monokailight

primary_color: "{a['primary']}"
red: "{x['error']}"
green: "{x['string']}"
foreground: "{s['fg']}"
background: "{s['bg']}"
black: "{s['fg']}"
gray: "{x['comment']}"
white: "{s['bg']}"

focused_background: "{s['selection']}"
blurred_background: "{s['bg']}"

selected_snippet_title_color: "{a['primary']}"
selected_snippet_subtitle_color: "{c['caramel']}"
unselected_snippet_title_color: "{s['fg']}"
unselected_snippet_subtitle_color: "{x['comment']}"

selected_folder_title_color: "{a['primary']}"
unselected_folder_title_color: "{s['fg']}"

help_title_color: "{a['primary']}"
help_text_color: "{x['comment']}"
""",
    )

    # 16. abtop
    write_text(
        "abtop/config.toml",
        """# Sienna-compatible light preset for abtop (inherits Sienna ANSI 0-15 from your terminal)
theme = "light"
""",
    )

    # 17. delta
    write_text(
        "delta/gitconfig.snippet",
        f"""# Sienna theme for git-delta — append or merge into ~/.gitconfig
[core]
\tpager = delta
[interactive]
\tdiffFilter = delta --color-only
[delta]
\tnavigate = true
\tline-numbers = true
\tlight = true
\tsyntax-theme = GitHub
\tminus-style = syntax {x['diffDelBg']}
\tminus-emph-style = syntax {x['diffDelEmphBg']}
\tplus-style = syntax {x['diffAddBg']}
\tplus-emph-style = syntax {x['diffAddEmphBg']}
\tfile-style = "{a['primary']} bold"
\tfile-decoration-style = "{a['primary']} ul"
\thunk-header-style = "{c['caramel']} bold"
\thunk-header-decoration-style = "{s['border']} box"
\tline-numbers-left-style = "{s['inactive']}"
\tline-numbers-right-style = "{s['inactive']}"
\tline-numbers-minus-style = "{x['error']}"
\tline-numbers-plus-style = "{x['string']}"
\tline-numbers-zero-style = "{s['border']}"
[merge]
\tconflictstyle = zdiff3
""",
    )

    # 18. fzf
    write_text(
        "fzf/options.env",
        f"""# Sienna theme for fzf — source or paste into ~/.zshrc or ~/.bashrc
export FZF_DEFAULT_OPTS="--color=bg+:{s['selection']},bg:{s['bg']},spinner:{a['primary']},hl:{a['primary']},fg:{s['fg']},header:{x['info']},info:{x['keyword']},pointer:{a['primary']},marker:{a['dark']},fg+:{s['fg']},prompt:{a['primary']},hl+:{a['dark']},border:{s['border']} --prompt='› ' --pointer='▎' --marker='✓'"
""",
    )

    # 19. onefetch
    write_text(
        "onefetch/alias.sh",
        """# Sienna theme for onefetch — uses the Sienna ANSI 0-15 terminal palette
alias onefetch='onefetch --ascii-colors 9 11 15 3 1'
""",
    )

    # 20. wtfutil
    write_text(
        "wtfutil/colors.yml.snippet",
        f"""# Sienna theme for wtfutil — merge under `wtf:` in ~/.config/wtf/config.yml
wtf:
  colors:
    border:
      focusable: "{c['caramel']}"
      focused: "{a['primary']}"
      normal: "{s['border']}"
    background: "{s['bg']}"
    text: "{s['fg']}"
    title: "{a['primary']}"
    label: "{x['info']}"
    highlight:
      fore: "{s['bg']}"
      back: "{a['primary']}"
""",
    )

    # 21. iTerm2 (FIXED: genuine Sienna ANSI 0-15 instead of Tomorrow Night!)
    def iterm_color(h: str) -> dict:
        r, g, b = hex_to_floats(h)
        return {
            "Color Space": "sRGB",
            "Red Component": r,
            "Green Component": g,
            "Blue Component": b,
        }

    iterm_dict = {f"Ansi {i} Color": iterm_color(ansi[i]) for i in range(16)}
    iterm_dict.update(
        {
            "Background Color": iterm_color(s["bg"]),
            "Bold Color": iterm_color(s["fg"]),
            "Cursor Color": iterm_color(a["cursor"]),
            "Cursor Text Color": iterm_color(s["bg"]),
            "Foreground Color": iterm_color(s["fg"]),
            "Link Color": iterm_color(x["info"]),
            "Selected Text Color": iterm_color(s["fg"]),
            "Selection Color": iterm_color(s["selection"]),
        }
    )
    write_bytes("iterm2/Sienna.itermcolors", plistlib.dumps(iterm_dict, fmt=plistlib.FMT_XML, sort_keys=True))

    # 22. Terminal.app (FIXED: exact Sienna ANSI 0-15, visible slot 7 ink, no forced font!)
    term_dict = {
        "ANSIBlackColor": ns_color_archive(ansi[0]),
        "ANSIRedColor": ns_color_archive(ansi[1]),
        "ANSIGreenColor": ns_color_archive(ansi[2]),
        "ANSIYellowColor": ns_color_archive(ansi[3]),
        "ANSIBlueColor": ns_color_archive(ansi[4]),
        "ANSIMagentaColor": ns_color_archive(ansi[5]),
        "ANSICyanColor": ns_color_archive(ansi[6]),
        "ANSIWhiteColor": ns_color_archive(ansi[7]),
        "ANSIBrightBlackColor": ns_color_archive(ansi[8]),
        "ANSIBrightRedColor": ns_color_archive(ansi[9]),
        "ANSIBrightGreenColor": ns_color_archive(ansi[10]),
        "ANSIBrightYellowColor": ns_color_archive(ansi[11]),
        "ANSIBrightBlueColor": ns_color_archive(ansi[12]),
        "ANSIBrightMagentaColor": ns_color_archive(ansi[13]),
        "ANSIBrightCyanColor": ns_color_archive(ansi[14]),
        "ANSIBrightWhiteColor": ns_color_archive(ansi[15]),
        "BackgroundColor": ns_color_archive(s["bg"]),
        "CursorColor": ns_color_archive(a["cursor"]),
        "SelectionColor": ns_color_archive(s["selection"]),
        "TextBoldColor": ns_color_archive(s["fg"]),
        "TextColor": ns_color_archive(s["fg"]),
        "BlinkText": False,
        "CursorType": 0,
        "DisableANSIColor": False,
        "ShowWindowSettingsNameInTitle": True,
        "UseBoldFonts": True,
        "columnCount": 120,
        "rowCount": 36,
        "name": "Sienna",
        "type": "Window Settings",
    }
    write_bytes("terminal-app/Sienna.terminal", plistlib.dumps(term_dict, fmt=plistlib.FMT_XML, sort_keys=True))

    # 23. Xcode (FIXED: real Apple XML plist with authentic DVTSourceText*/DVTConsole* keys!)
    xcode_dict = {
        "DVTConsoleDebuggerInputTextColor": dvt_color(s["fg"]),
        "DVTConsoleDebuggerOutputTextColor": dvt_color(s["fgSecondary"]),
        "DVTConsoleDebuggerPromptTextColor": dvt_color(a["primary"]),
        "DVTConsoleExectuableInputTextColor": dvt_color(s["fg"]),
        "DVTConsoleExectuableOutputTextColor": dvt_color(s["fgSecondary"]),
        "DVTConsoleTextBackgroundColor": dvt_color(s["bg"]),
        "DVTConsoleTextInsertionPointColor": dvt_color(a["cursor"]),
        "DVTConsoleTextSelectionColor": dvt_color(s["selection"]),
        "DVTDebuggerInstructionPointerColor": dvt_color(a["light"]),
        "DVTFontAndColorVersion": 1,
        "DVTLineSpacing": 1.15,
        "DVTMarkupTextBackgroundColor": dvt_color(s["bgSubtle"]),
        "DVTMarkupTextBorderColor": dvt_color(s["border"]),
        "DVTMarkupTextCodeFont": "SFMono-Regular - 12.0",
        "DVTMarkupTextEmphasisColor": dvt_color(s["fg"]),
        "DVTMarkupTextInlineCodeColor": dvt_color(x["string"]),
        "DVTMarkupTextLinkColor": dvt_color(x["info"]),
        "DVTMarkupTextNormalColor": dvt_color(s["fg"]),
        "DVTMarkupTextOtherHeadingColor": dvt_color(a["primary"]),
        "DVTMarkupTextPrimaryHeadingColor": dvt_color(a["dark"]),
        "DVTMarkupTextSecondaryHeadingColor": dvt_color(a["primary"]),
        "DVTMarkupTextStrongColor": dvt_color(s["fg"]),
        "DVTScrollbarMarkerAnalyzerColor": dvt_color(x["info"]),
        "DVTScrollbarMarkerBreakpointColor": dvt_color(a["primary"]),
        "DVTScrollbarMarkerDiffColor": dvt_color(c["caramel"]),
        "DVTScrollbarMarkerDiffConflictColor": dvt_color(x["error"]),
        "DVTScrollbarMarkerErrorColor": dvt_color(x["error"]),
        "DVTScrollbarMarkerRuntimeIssueColor": dvt_color(x["keyword"]),
        "DVTScrollbarMarkerWarningColor": dvt_color(x["warning"]),
        "DVTSourceTextBackground": dvt_color(s["bg"]),
        "DVTSourceTextBlockDimBackgroundColor": dvt_color(s["bgSubtle"]),
        "DVTSourceTextCurrentLineHighlightColor": dvt_color(s["bgSubtle"]),
        "DVTSourceTextInsertionPointColor": dvt_color(a["cursor"]),
        "DVTSourceTextInvisiblesColor": dvt_color(s["border"]),
        "DVTSourceTextSelectionColor": dvt_color(s["selection"]),
        "DVTSourceTextSyntaxColors": {
            "xcode.syntax.attribute": dvt_color(x["type"]),
            "xcode.syntax.character": dvt_color(x["string"]),
            "xcode.syntax.comment": dvt_color(x["comment"]),
            "xcode.syntax.comment.doc": dvt_color(x["comment"]),
            "xcode.syntax.comment.doc.keyword": dvt_color(c["steelDark"]),
            "xcode.syntax.declaration.other": dvt_color(x["function"]),
            "xcode.syntax.declaration.type": dvt_color(x["type"]),
            "xcode.syntax.identifier.class": dvt_color(x["type"]),
            "xcode.syntax.identifier.class.system": dvt_color(x["type"]),
            "xcode.syntax.identifier.constant": dvt_color(x["number"]),
            "xcode.syntax.identifier.constant.system": dvt_color(x["number"]),
            "xcode.syntax.identifier.function": dvt_color(x["function"]),
            "xcode.syntax.identifier.function.system": dvt_color(x["function"]),
            "xcode.syntax.identifier.macro": dvt_color(a["primary"]),
            "xcode.syntax.identifier.macro.system": dvt_color(a["primary"]),
            "xcode.syntax.identifier.type": dvt_color(x["type"]),
            "xcode.syntax.identifier.type.system": dvt_color(x["type"]),
            "xcode.syntax.identifier.variable": dvt_color(x["variable"]),
            "xcode.syntax.identifier.variable.system": dvt_color(c["steelDark"]),
            "xcode.syntax.keyword": dvt_color(x["keyword"]),
            "xcode.syntax.mark": dvt_color(a["primary"]),
            "xcode.syntax.markup.code": dvt_color(x["string"]),
            "xcode.syntax.number": dvt_color(x["number"]),
            "xcode.syntax.plain": dvt_color(s["fg"]),
            "xcode.syntax.preprocessor": dvt_color(a["dark"]),
            "xcode.syntax.regex": dvt_color(a["primary"]),
            "xcode.syntax.regex.capturename": dvt_color(x["function"]),
            "xcode.syntax.regex.charname": dvt_color(x["type"]),
            "xcode.syntax.regex.number": dvt_color(x["number"]),
            "xcode.syntax.regex.other": dvt_color(a["hover"]),
            "xcode.syntax.string": dvt_color(x["string"]),
            "xcode.syntax.url": dvt_color(x["info"]),
        },
    }
    write_bytes("xcode/Sienna.xccolortheme", plistlib.dumps(xcode_dict, fmt=plistlib.FMT_XML, sort_keys=True))

    # 24. Alfred 5
    alfred_obj = {
        "alfredtheme": {
            "name": "Sienna",
            "credit": "Sienna Theme",
            "window": {
                "color": rgba_css(s["bg"]),
                "paddingHorizontal": 10,
                "width": 620,
                "borderPadding": 12,
                "borderColor": rgba_css(s["border"]),
                "blur": 15,
                "roundness": 12,
            },
            "search": {
                "paddingVertical": 8,
                "background": rgba_css(s["bgElevated"]),
                "spacing": 10,
                "text": {
                    "size": 34,
                    "colorSelected": rgba_css(s["fg"]),
                    "font": "System Light",
                    "color": rgba_css(s["fg"]),
                },
                "backgroundSelected": rgba_css(s["selection"]),
            },
            "result": {
                "textSpacing": 5,
                "iconPaddingHorizontal": 6,
                "paddingVertical": 3,
                "iconSize": 36,
                "backgroundSelected": rgba_css(s["selection"]),
                "text": {
                    "size": 18,
                    "colorSelected": rgba_css(s["fg"]),
                    "font": "System",
                    "color": rgba_css(s["fgSecondary"]),
                },
                "subtext": {
                    "size": 12,
                    "colorSelected": rgba_css(s["fgSecondary"]),
                    "font": "System Light",
                    "color": rgba_css(x["comment"]),
                },
                "shortcut": {
                    "size": 16,
                    "colorSelected": rgba_css(a["primary"]),
                    "font": "System",
                    "color": rgba_css(x["comment"]),
                },
            },
            "separator": {"color": rgba_css(s["border"]), "thickness": 1},
            "scrollbar": {"color": rgba_css(a["primary"], 0.45), "thickness": 2},
        }
    }
    write_text("alfred/Sienna.alfredappearance", json.dumps(alfred_obj, indent=2))

    # 25. Chrome / Brave / Orion (and remove stale Cached Theme.pak if present)
    cached_pak = THEMES / "chrome/chrome-theme/Cached Theme.pak"
    if cached_pak.exists():
        cached_pak.unlink()

    chrome_manifest = {
        "manifest_version": 3,
        "version": ver,
        "name": "Sienna",
        "description": p["description"],
        "icons": {"128": "images/icon_128.png"},
        "theme": {
            "colors": {
                "frame": list(hex_to_rgb(s["bg"])),
                "frame_inactive": list(hex_to_rgb(s["bgSubtle"])),
                "frame_incognito": list(hex_to_rgb(s["fgSecondary"])),
                "frame_incognito_inactive": list(hex_to_rgb(x["comment"])),
                "toolbar": list(hex_to_rgb(s["bg"])),
                "tab_text": list(hex_to_rgb(s["fg"])),
                "tab_background_text": list(hex_to_rgb(x["comment"])),
                "tab_background_text_inactive": list(hex_to_rgb(s["inactive"])),
                "bookmark_text": list(hex_to_rgb(s["fgSecondary"])),
                "ntp_background": list(hex_to_rgb(s["bg"])),
                "ntp_text": list(hex_to_rgb(s["fg"])),
                "ntp_link": list(hex_to_rgb(a["primary"])),
                "button_background": [0, 0, 0, 0],
                "omnibox_background": list(hex_to_rgb(s["bgElevated"])),
                "omnibox_text": list(hex_to_rgb(s["fg"])),
                "toolbar_button_icon": list(hex_to_rgb(s["fgSecondary"])),
                "toolbar_top_separator": list(hex_to_rgb(s["border"])),
                "toolbar_bottom_separator": list(hex_to_rgb(s["border"])),
            },
            "tints": {
                "buttons": [0.04, 0.5, 0.4],
                "frame_incognito": [0, 0, 0.2],
                "frame_incognito_inactive": [0, 0, 0.3],
            },
            "properties": {
                "ntp_background_alignment": "center",
                "ntp_logo_alternate": 0,
            },
        },
    }
    write_text("chrome/chrome-theme/manifest.json", json.dumps(chrome_manifest, indent=2))
    chrome_icon = THEMES / "chrome/chrome-theme/images/icon_128.png"
    if not chrome_icon.exists():
        write_bytes("chrome/chrome-theme/images/icon_128.png", make_png_icon(128, s["bg"], a["primary"], s["fg"]))

    # 26. VS Code (unified JSON + source extension + freshly packaged VSIX, all synced to #D77757!)
    vscode_theme = {
        "name": "Sienna",
        "type": "light",
        "semanticHighlighting": True,
        "colors": {
            "editor.background": s["bg"],
            "editor.foreground": s["fg"],
            "editor.lineHighlightBackground": s["bgSubtle"],
            "editor.selectionBackground": s["selection"],
            "editor.selectionHighlightBackground": f"{a['primary']}26",
            "editor.wordHighlightBackground": f"{a['primary']}1f",
            "editor.findMatchBackground": f"{a['primary']}44",
            "editor.findMatchHighlightBackground": f"{a['primary']}26",
            "editorCursor.foreground": a["cursor"],
            "editorLineNumber.foreground": s["inactive"],
            "editorLineNumber.activeForeground": a["primary"],
            "editorIndentGuide.background1": s["indent"],
            "editorIndentGuide.activeBackground1": a["primary"],
            "editorBracketMatch.background": f"{a['primary']}22",
            "editorBracketMatch.border": a["primary"],
            "editorWidget.background": s["bgSubtle"],
            "editorWidget.border": s["border"],
            "editorHoverWidget.background": s["bgSubtle"],
            "editorSuggestWidget.background": s["bgSubtle"],
            "editorGroupHeader.tabsBackground": s["bg"],
            "editorGroup.border": s["border"],
            "sideBar.background": s["bg"],
            "sideBar.foreground": s["fg"],
            "sideBar.border": s["border"],
            "sideBarTitle.foreground": a["primary"],
            "activityBar.background": s["bg"],
            "activityBar.foreground": s["fg"],
            "activityBar.border": s["border"],
            "activityBar.activeBorder": a["primary"],
            "activityBarBadge.background": a["primary"],
            "activityBarBadge.foreground": s["bg"],
            "panel.background": s["bg"],
            "panel.border": s["border"],
            "panelTitle.activeBorder": a["primary"],
            "panelTitle.activeForeground": s["fg"],
            "panelTitle.inactiveForeground": x["comment"],
            "tab.activeBackground": s["bg"],
            "tab.activeForeground": s["fg"],
            "tab.activeBorderTop": a["primary"],
            "tab.inactiveBackground": s["bgSubtle"],
            "tab.inactiveForeground": x["comment"],
            "tab.border": s["border"],
            "statusBar.background": a["primary"],
            "statusBar.foreground": s["bg"],
            "statusBar.noFolderBackground": s["bgSubtle"],
            "statusBar.noFolderForeground": s["fg"],
            "titleBar.activeBackground": s["bg"],
            "titleBar.activeForeground": s["fg"],
            "titleBar.inactiveBackground": s["bgSubtle"],
            "titleBar.border": s["border"],
            "breadcrumb.background": s["bg"],
            "minimap.background": s["bg"],
            "quickInput.background": s["bg"],
            "dropdown.background": s["bgElevated"],
            "dropdown.border": s["border"],
            "badge.background": a["primary"],
            "badge.foreground": s["bg"],
            "button.background": a["primary"],
            "button.foreground": s["bg"],
            "button.hoverBackground": a["hover"],
            "textLink.foreground": a["primary"],
            "textLink.activeForeground": a["dark"],
            "progressBar.background": a["primary"],
            "input.background": s["bgElevated"],
            "input.border": s["border"],
            "input.foreground": s["fg"],
            "input.placeholderForeground": x["comment"],
            "inputOption.activeBackground": f"{a['primary']}26",
            "inputOption.activeBorder": a["primary"],
            "focusBorder": a["primary"],
            "list.activeSelectionBackground": s["selection"],
            "list.activeSelectionForeground": s["fg"],
            "list.hoverBackground": s["bgSubtle"],
            "list.focusBackground": s["selection"],
            "list.highlightForeground": a["primary"],
            "gitDecoration.modifiedResourceForeground": a["primary"],
            "gitDecoration.addedResourceForeground": x["added"],
            "gitDecoration.deletedResourceForeground": x["error"],
            "gitDecoration.untrackedResourceForeground": c["steelDark"],
            "terminal.background": s["bg"],
            "terminal.foreground": s["fg"],
            "terminalCursor.foreground": a["cursor"],
            "terminal.selectionBackground": s["selection"],
            "terminal.ansiBlack": ansi[0],
            "terminal.ansiRed": ansi[1],
            "terminal.ansiGreen": ansi[2],
            "terminal.ansiYellow": ansi[3],
            "terminal.ansiBlue": ansi[4],
            "terminal.ansiMagenta": ansi[5],
            "terminal.ansiCyan": ansi[6],
            "terminal.ansiWhite": ansi[7],
            "terminal.ansiBrightBlack": ansi[8],
            "terminal.ansiBrightRed": ansi[9],
            "terminal.ansiBrightGreen": ansi[10],
            "terminal.ansiBrightYellow": ansi[11],
            "terminal.ansiBrightBlue": ansi[12],
            "terminal.ansiBrightMagenta": ansi[13],
            "terminal.ansiBrightCyan": ansi[14],
            "terminal.ansiBrightWhite": ansi[15],
        },
        "tokenColors": [
            {"scope": ["comment", "punctuation.definition.comment"], "settings": {"foreground": x["comment"], "fontStyle": "italic"}},
            {"scope": ["string", "string.quoted", "string.template"], "settings": {"foreground": x["string"]}},
            {"scope": ["constant.numeric", "constant.language"], "settings": {"foreground": x["number"]}},
            {"scope": ["keyword", "storage.type", "storage.modifier"], "settings": {"foreground": x["keyword"]}},
            {"scope": ["entity.name.function", "support.function"], "settings": {"foreground": x["function"]}},
            {"scope": ["entity.name.type", "entity.name.class", "support.type", "support.class"], "settings": {"foreground": x["type"]}},
            {"scope": ["entity.name.tag", "punctuation.definition.tag"], "settings": {"foreground": a["primary"]}},
            {"scope": ["entity.other.attribute-name"], "settings": {"foreground": c["caramel"]}},
            {"scope": ["variable", "variable.other"], "settings": {"foreground": x["variable"]}},
            {"scope": ["keyword.operator"], "settings": {"foreground": a["dark"]}},
            {"scope": ["invalid", "invalid.illegal"], "settings": {"foreground": x["error"]}},
        ],
    }
    vscode_json_str = json.dumps(vscode_theme, indent=2) + "\n"
    write_text("vscode/sienna-vscode-theme.json", vscode_json_str)

    vscode_pkg = {
        "name": "sienna-theme",
        "displayName": "Sienna",
        "description": p["description"],
        "version": ver,
        "publisher": "eeschimosu",
        "engines": {"vscode": "^1.75.0"},
        "categories": ["Themes"],
        "contributes": {
            "themes": [{"label": "Sienna", "uiTheme": "vs", "path": "./themes/sienna-color-theme.json"}]
        },
        "keywords": ["theme", "light", "warm", "terracotta", "sienna", "cream"],
        "license": "MIT",
    }
    vscode_pkg_str = json.dumps(vscode_pkg, indent=2) + "\n"
    write_text("vscode/extension/package.json", vscode_pkg_str)
    write_text("vscode/extension/themes/sienna-color-theme.json", vscode_json_str)

    # Remove old v1.0.0 vsix if present, build deterministic sienna-theme.vsix
    old_vsix = THEMES / "vscode/sienna-theme-1.0.0.vsix"
    if old_vsix.exists():
        old_vsix.unlink()

    vsix_manifest = f"""<?xml version="1.0" encoding="utf-8"?>
<PackageManifest Version="2.0.0" xmlns="http://schemas.microsoft.com/developer/vsx-schema/2011">
  <Metadata>
    <Identity Language="en-US" Id="sienna-theme" Version="{ver}" Publisher="eeschimosu"/>
    <DisplayName>Sienna</DisplayName>
    <Description xml:space="preserve">{p['description']}</Description>
    <Tags>theme,light,warm,terracotta,sienna,__color-theme</Tags>
    <Categories>Themes</Categories>
    <GalleryFlags>Public</GalleryFlags>
    <Properties>
      <Property Id="Microsoft.VisualStudio.Code.Engine" Value="^1.75.0"/>
    </Properties>
  </Metadata>
  <Installation>
    <InstallationTarget Id="Microsoft.VisualStudio.Code"/>
  </Installation>
  <Dependencies/>
  <Assets>
    <Asset Type="Microsoft.VisualStudio.Code.Manifest" Path="extension/package.json" Addressable="true"/>
  </Assets>
</PackageManifest>
"""
    content_types = """<?xml version="1.0" encoding="utf-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension=".json" ContentType="application/json"/>
  <Default Extension=".vsixmanifest" ContentType="text/xml"/>
</Types>
"""
    vsix_path = THEMES / "vscode/sienna-theme.vsix"
    with zipfile.ZipFile(vsix_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for name, data in [
            ("[Content_Types].xml", content_types.encode("utf-8")),
            ("extension.vsixmanifest", vsix_manifest.encode("utf-8")),
            ("extension/package.json", vscode_pkg_str.encode("utf-8")),
            ("extension/themes/sienna-color-theme.json", vscode_json_str.encode("utf-8")),
        ]:
            zi = zipfile.ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
            zi.compress_type = zipfile.ZIP_DEFLATED
            zf.writestr(zi, data)

    # 27. Web (CSS Custom Properties + Tailwind v4 @theme + JSON tokens)
    write_text(
        "web/sienna.css",
        f"""/* Sienna Design Tokens — Web / CSS Custom Properties + Tailwind v4 */
:root {{
  color-scheme: light;

  /* Surfaces */
  --sienna-bg: {s['bg']};
  --sienna-bg-subtle: {s['bgSubtle']};
  --sienna-bg-elevated: {s['bgElevated']};
  --sienna-fg: {s['fg']};
  --sienna-fg-secondary: {s['fgSecondary']};
  --sienna-selection: {s['selection']};
  --sienna-border: {s['border']};
  --sienna-inactive: {s['inactive']};
  --sienna-meter-bg: {s['meterBg']};
  --sienna-indent: {s['indent']};

  /* Accent ladder */
  --sienna-accent: {a['primary']};
  --sienna-accent-hover: {a['hover']};
  --sienna-accent-dark: {a['dark']};
  --sienna-accent-light: {a['light']};
  --sienna-accent-warm: {a['warm']};
  --sienna-cursor: {a['cursor']};

  /* Complements */
  --sienna-golden: {c['golden']};
  --sienna-caramel: {c['caramel']};
  --sienna-sage: {c['sage']};
  --sienna-sage-dark: {c['sageDark']};
  --sienna-sage-light: {c['sageLight']};
  --sienna-steel: {c['steel']};
  --sienna-steel-dark: {c['steelDark']};
  --sienna-steel-light: {c['steelLight']};
  --sienna-warm-mid: {c['warmMid']};

  /* Syntax & Semantic */
  --sienna-comment: {x['comment']};
  --sienna-string: {x['string']};
  --sienna-keyword: {x['keyword']};
  --sienna-function: {x['function']};
  --sienna-type: {x['type']};
  --sienna-number: {x['number']};
  --sienna-variable: {x['variable']};
  --sienna-error: {x['error']};
  --sienna-warning: {x['warning']};
  --sienna-info: {x['info']};
  --sienna-added: {x['added']};
  --sienna-diff-add-bg: {x['diffAddBg']};
  --sienna-diff-add-emph-bg: {x['diffAddEmphBg']};
  --sienna-diff-del-bg: {x['diffDelBg']};
  --sienna-diff-del-emph-bg: {x['diffDelEmphBg']};
  --sienna-diff-change-bg: {x['diffChangeBg']};
}}

@theme {{
  --color-sienna-bg: {s['bg']};
  --color-sienna-bg-subtle: {s['bgSubtle']};
  --color-sienna-bg-elevated: {s['bgElevated']};
  --color-sienna-fg: {s['fg']};
  --color-sienna-fg-secondary: {s['fgSecondary']};
  --color-sienna-selection: {s['selection']};
  --color-sienna-border: {s['border']};
  --color-sienna-inactive: {s['inactive']};
  --color-sienna-indent: {s['indent']};
  --color-sienna-accent: {a['primary']};
  --color-sienna-accent-hover: {a['hover']};
  --color-sienna-accent-dark: {a['dark']};
  --color-sienna-accent-light: {a['light']};
  --color-sienna-accent-warm: {a['warm']};
  --color-sienna-golden: {c['golden']};
  --color-sienna-caramel: {c['caramel']};
  --color-sienna-sage: {c['sage']};
  --color-sienna-sage-dark: {c['sageDark']};
  --color-sienna-steel: {c['steel']};
  --color-sienna-steel-dark: {c['steelDark']};
  --color-sienna-error: {x['error']};
  --color-sienna-warning: {x['warning']};
  --color-sienna-info: {x['info']};
  --color-sienna-added: {x['added']};
}}
""",
    )
    write_text("web/tokens.json", json.dumps(p, indent=2))

    # 28. iOS / SwiftUI
    def swift_rgb(h: str) -> str:
        r, g, b = hex_to_floats(h)
        return f"Color(red: {r:.4f}, green: {g:.4f}, blue: {b:.4f})"

    write_text(
        "ios/SiennaTheme.swift",
        f"""// Sienna Theme for SwiftUI (iOS / macOS / visionOS)
// Generated from palette.json v{ver} — warm cream light scheme.
import SwiftUI

public enum SiennaTheme {{
    // Surfaces
    public static let background       = {swift_rgb(s['bg'])}       // {s['bg']}
    public static let backgroundSubtle = {swift_rgb(s['bgSubtle'])} // {s['bgSubtle']}
    public static let surfaceElevated  = {swift_rgb(s['bgElevated'])} // {s['bgElevated']}
    public static let foreground       = {swift_rgb(s['fg'])}       // {s['fg']}
    public static let foregroundSecondary = {swift_rgb(s['fgSecondary'])} // {s['fgSecondary']}
    public static let foregroundMuted  = {swift_rgb(x['comment'])}  // {x['comment']}
    public static let selection        = {swift_rgb(s['selection'])} // {s['selection']}
    public static let border           = {swift_rgb(s['border'])}   // {s['border']}
    public static let inactive         = {swift_rgb(s['inactive'])} // {s['inactive']}
    public static let indent           = {swift_rgb(s['indent'])}   // {s['indent']}

    // Accent ladder
    public static let accent           = {swift_rgb(a['primary'])}  // {a['primary']}
    public static let accentHover      = {swift_rgb(a['hover'])}    // {a['hover']}
    public static let accentDark       = {swift_rgb(a['dark'])}     // {a['dark']}
    public static let accentLight      = {swift_rgb(a['light'])}    // {a['light']}
    public static let accentWarm       = {swift_rgb(a['warm'])}     // {a['warm']}
    public static let cursor           = {swift_rgb(a['cursor'])}   // {a['cursor']}

    // Complements
    public static let golden           = {swift_rgb(c['golden'])}   // {c['golden']}
    public static let caramel          = {swift_rgb(c['caramel'])}  // {c['caramel']}
    public static let sage             = {swift_rgb(c['sage'])}     // {c['sage']}
    public static let sageDark         = {swift_rgb(c['sageDark'])} // {c['sageDark']}
    public static let sageLight        = {swift_rgb(c['sageLight'])} // {c['sageLight']}
    public static let steel            = {swift_rgb(c['steel'])}    // {c['steel']}
    public static let steelDark        = {swift_rgb(c['steelDark'])} // {c['steelDark']}
    public static let steelLight       = {swift_rgb(c['steelLight'])} // {c['steelLight']}
    public static let warmMid          = {swift_rgb(c['warmMid'])}  // {c['warmMid']}

    // Syntax & Semantic
    public static let comment          = {swift_rgb(x['comment'])}  // {x['comment']}
    public static let string           = {swift_rgb(x['string'])}   // {x['string']}
    public static let keyword          = {swift_rgb(x['keyword'])}  // {x['keyword']}
    public static let function         = {swift_rgb(x['function'])} // {x['function']}
    public static let type             = {swift_rgb(x['type'])}     // {x['type']}
    public static let number           = {swift_rgb(x['number'])}   // {x['number']}
    public static let variable         = {swift_rgb(x['variable'])} // {x['variable']}
    public static let error            = {swift_rgb(x['error'])}    // {x['error']}
    public static let warning          = {swift_rgb(x['warning'])}  // {x['warning']}
    public static let info             = {swift_rgb(x['info'])}     // {x['info']}
    public static let added            = {swift_rgb(x['added'])}    // {x['added']}
}}
""",
    )

    # 29. Android / Jetpack Compose + Material 3 XML
    def kt_hex(h: str) -> str:
        return "0xFF" + h.lstrip("#").upper()

    write_text(
        "android/SiennaTheme.kt",
        f"""// Sienna Theme for Android (Jetpack Compose / Material 3)
// Generated from palette.json v{ver} — warm cream light scheme.
package com.sienna.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

object SiennaPalette {{
    val Background          = Color({kt_hex(s['bg'])})
    val BackgroundSubtle    = Color({kt_hex(s['bgSubtle'])})
    val SurfaceElevated     = Color({kt_hex(s['bgElevated'])})
    val Foreground          = Color({kt_hex(s['fg'])})
    val ForegroundSecondary = Color({kt_hex(s['fgSecondary'])})
    val ForegroundMuted     = Color({kt_hex(x['comment'])})
    val Selection           = Color({kt_hex(s['selection'])})
    val Border              = Color({kt_hex(s['border'])})
    val Inactive            = Color({kt_hex(s['inactive'])})
    val Indent              = Color({kt_hex(s['indent'])})
    val Accent              = Color({kt_hex(a['primary'])})
    val AccentHover         = Color({kt_hex(a['hover'])})
    val AccentDark          = Color({kt_hex(a['dark'])})
    val AccentLight         = Color({kt_hex(a['light'])})
    val AccentWarm          = Color({kt_hex(a['warm'])})
    val Cursor              = Color({kt_hex(a['cursor'])})
    val Golden              = Color({kt_hex(c['golden'])})
    val Caramel             = Color({kt_hex(c['caramel'])})
    val Sage                = Color({kt_hex(c['sage'])})
    val SageDark            = Color({kt_hex(c['sageDark'])})
    val Steel               = Color({kt_hex(c['steel'])})
    val SteelDark           = Color({kt_hex(c['steelDark'])})
    val Comment             = Color({kt_hex(x['comment'])})
    val String              = Color({kt_hex(x['string'])})
    val Keyword             = Color({kt_hex(x['keyword'])})
    val Function            = Color({kt_hex(x['function'])})
    val Type                = Color({kt_hex(x['type'])})
    val Number              = Color({kt_hex(x['number'])})
    val Error               = Color({kt_hex(x['error'])})
    val Warning             = Color({kt_hex(x['warning'])})
    val Info                = Color({kt_hex(x['info'])})
    val Added               = Color({kt_hex(x['added'])})
}}

val SiennaColorScheme = lightColorScheme(
    primary = SiennaPalette.Accent,
    onPrimary = SiennaPalette.Background,
    primaryContainer = SiennaPalette.AccentLight,
    onPrimaryContainer = SiennaPalette.Foreground,
    secondary = SiennaPalette.Caramel,
    onSecondary = SiennaPalette.Background,
    tertiary = SiennaPalette.Sage,
    onTertiary = SiennaPalette.Foreground,
    background = SiennaPalette.Background,
    onBackground = SiennaPalette.Foreground,
    surface = SiennaPalette.Background,
    onSurface = SiennaPalette.Foreground,
    surfaceVariant = SiennaPalette.BackgroundSubtle,
    onSurfaceVariant = SiennaPalette.ForegroundMuted,
    outline = SiennaPalette.Border,
    error = SiennaPalette.Error,
    onError = SiennaPalette.Background,
)

@Composable
fun SiennaTheme(content: @Composable () -> Unit) {{
    MaterialTheme(colorScheme = SiennaColorScheme, content = content)
}}
""",
    )

    write_text(
        "android/colors.xml",
        f"""<?xml version="1.0" encoding="utf-8"?>
<!-- Sienna Theme Android Resources (v{ver}) -->
<resources>
    <color name="sienna_bg">{s['bg']}</color>
    <color name="sienna_bg_subtle">{s['bgSubtle']}</color>
    <color name="sienna_bg_elevated">{s['bgElevated']}</color>
    <color name="sienna_fg">{s['fg']}</color>
    <color name="sienna_fg_secondary">{s['fgSecondary']}</color>
    <color name="sienna_selection">{s['selection']}</color>
    <color name="sienna_border">{s['border']}</color>
    <color name="sienna_inactive">{s['inactive']}</color>
    <color name="sienna_indent">{s['indent']}</color>
    <color name="sienna_accent">{a['primary']}</color>
    <color name="sienna_accent_hover">{a['hover']}</color>
    <color name="sienna_accent_dark">{a['dark']}</color>
    <color name="sienna_accent_light">{a['light']}</color>
    <color name="sienna_accent_warm">{a['warm']}</color>
    <color name="sienna_cursor">{a['cursor']}</color>
    <color name="sienna_golden">{c['golden']}</color>
    <color name="sienna_caramel">{c['caramel']}</color>
    <color name="sienna_sage">{c['sage']}</color>
    <color name="sienna_sage_dark">{c['sageDark']}</color>
    <color name="sienna_steel">{c['steel']}</color>
    <color name="sienna_steel_dark">{c['steelDark']}</color>
    <color name="sienna_comment">{x['comment']}</color>
    <color name="sienna_string">{x['string']}</color>
    <color name="sienna_keyword">{x['keyword']}</color>
    <color name="sienna_function">{x['function']}</color>
    <color name="sienna_type">{x['type']}</color>
    <color name="sienna_number">{x['number']}</color>
    <color name="sienna_error">{x['error']}</color>
    <color name="sienna_warning">{x['warning']}</color>
    <color name="sienna_info">{x['info']}</color>
    <color name="sienna_added">{x['added']}</color>
</resources>
""",
    )

    # Clean up old renamed files that were replaced by safer dedicated theme files
    for legacy in [THEMES / "ghostty/config", THEMES / "tmux/tmux.conf"]:
        if legacy.exists():
            legacy.unlink()


if __name__ == "__main__":
    palette = json.loads(PALETTE_PATH.read_text(encoding="utf-8"))
    build_all(palette)
    print(f"Generated all Sienna v{palette['version']} themes from palette.json")
