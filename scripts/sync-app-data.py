#!/usr/bin/env python3
"""
Syncs canonical palette.json, real generated theme files, and crisp PWA/App icons
into app/src/data/ and app/public/ so Sienna Studio always renders the exact
canonical artifacts from this repository.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import importlib.util

spec = importlib.util.spec_from_file_location("build_themes", ROOT / "scripts/build-themes.py")
build_themes = importlib.util.module_from_spec(spec)
assert spec.loader is not None
spec.loader.exec_module(build_themes)

PALETTE = json.loads((ROOT / "palette.json").read_text(encoding="utf-8"))
THEMES = ROOT / "themes"
APP_DATA = ROOT / "app/src/data"
APP_PUBLIC = ROOT / "app/public"

INTEGRATIONS = [
    # Terminals
    {"id": "ghostty", "name": "Ghostty", "category": "Terminals", "mode": "write", "file": "ghostty/sienna", "filename": "sienna", "dest": "~/.config/ghostty/themes/sienna", "installCmd": "sienna install ghostty", "note": "Add `theme = sienna` to your Ghostty config."},
    {"id": "iterm2", "name": "iTerm2", "category": "Terminals", "mode": "manual", "file": "iterm2/Sienna.itermcolors", "filename": "Sienna.itermcolors", "dest": "iTerm2 Color Presets", "installCmd": "sienna preview iterm2", "note": "Double-click Sienna.itermcolors or import under Profiles > Colors."},
    {"id": "terminal", "name": "Terminal.app", "category": "Terminals", "mode": "manual", "file": "terminal-app/Sienna.terminal", "filename": "Sienna.terminal", "dest": "macOS Terminal Profiles", "installCmd": "sienna preview terminal", "note": "Double-click Sienna.terminal to import and set as default profile."},
    {"id": "tmux", "name": "tmux", "category": "Terminals", "mode": "write", "file": "tmux/sienna.conf", "filename": "sienna.conf", "dest": "~/.config/tmux/sienna.conf", "installCmd": "sienna install tmux", "note": "Add `source-file ~/.config/tmux/sienna.conf` to ~/.tmux.conf."},
    # Editors
    {"id": "neovim", "name": "Neovim", "category": "Editors", "mode": "write", "file": "neovim/sienna.lua", "filename": "sienna.lua", "dest": "~/.config/nvim/colors/sienna.lua", "installCmd": "sienna install neovim", "note": "Run `:colorscheme sienna` or add `vim.cmd.colorscheme('sienna')`."},
    {"id": "vscode", "name": "VS Code", "category": "Editors", "mode": "manual", "file": "vscode/sienna-vscode-theme.json", "filename": "sienna-vscode-theme.json", "dest": "code --install-extension sienna-theme.vsix", "installCmd": "sienna preview vscode", "note": "Install the packaged .vsix extension or drop the JSON theme directly."},
    {"id": "xcode", "name": "Xcode", "category": "Editors", "mode": "manual", "file": "xcode/Sienna.xccolortheme", "filename": "Sienna.xccolortheme", "dest": "~/Library/Developer/Xcode/UserData/FontAndColorThemes/", "installCmd": "sienna preview xcode", "note": "Copy the XML plist into FontAndColorThemes and restart Xcode."},
    # TUIs
    {"id": "btop", "name": "btop", "category": "TUIs", "mode": "write", "file": "btop/sienna.theme", "filename": "sienna.theme", "dest": "~/.config/btop/themes/sienna.theme", "installCmd": "sienna install btop", "note": "Select `sienna` in btop options or set `color_theme = \"sienna\"`."},
    {"id": "yazi", "name": "Yazi", "category": "TUIs", "mode": "write", "file": "yazi/theme.toml", "filename": "theme.toml", "dest": "~/.config/yazi/theme.toml", "installCmd": "sienna install yazi", "note": "Dedicated Yazi theme file, active immediately on launch."},
    {"id": "superfile", "name": "superfile", "category": "TUIs", "mode": "write", "file": "superfile/sienna.toml", "filename": "sienna.toml", "dest": "~/.config/superfile/theme/sienna.toml", "installCmd": "sienna install superfile", "note": "Set `theme = 'sienna'` in your superfile config.toml."},
    {"id": "television", "name": "television", "category": "TUIs", "mode": "write", "file": "television/sienna.toml", "filename": "sienna.toml", "dest": "~/.config/television/themes/sienna.toml", "installCmd": "sienna install television", "note": "Set `theme = \"sienna\"` under `[ui]` in ~/.config/television/config.toml."},
    {"id": "lazygit", "name": "lazygit", "category": "TUIs", "mode": "snippet", "file": "lazygit/config.yml", "filename": "lazygit-sienna.yml", "dest": "~/Library/Application Support/lazygit/config.yml (macOS) / ~/.config/lazygit/config.yml", "installCmd": "sienna preview lazygit", "note": "Merge the `gui:` block into your existing lazygit config."},
    {"id": "lazydocker", "name": "lazydocker", "category": "TUIs", "mode": "snippet", "file": "lazydocker/config.yml", "filename": "lazydocker-sienna.yml", "dest": "~/Library/Application Support/jesseduffield/lazydocker/config.yml (macOS) / ~/.config/lazydocker/config.yml", "installCmd": "sienna preview lazydocker", "note": "Merge the `gui:` block into your lazydocker config."},
    {"id": "delta", "name": "git-delta", "category": "TUIs", "mode": "snippet", "file": "delta/gitconfig.snippet", "filename": "delta-gitconfig.snippet", "dest": "~/.gitconfig", "installCmd": "sienna preview delta >> ~/.gitconfig", "note": "Piped output is automatically clean raw config."},
    {"id": "fzf", "name": "fzf", "category": "TUIs", "mode": "snippet", "file": "fzf/options.env", "filename": "fzf-sienna.env", "dest": "~/.zshrc or ~/.bashrc", "installCmd": "sienna preview fzf >> ~/.zshrc", "note": "Exports FZF_DEFAULT_OPTS with Sienna surfaces and terracotta match highlight."},
    {"id": "bat", "name": "bat", "category": "TUIs", "mode": "snippet", "file": "bat/config", "filename": "bat-config", "dest": "~/.config/bat/config", "installCmd": "sienna preview bat", "note": "Inherits Sienna's ANSI 0-15 palette from your terminal."},
    {"id": "fastfetch", "name": "fastfetch", "category": "TUIs", "mode": "snippet", "file": "fastfetch/config.jsonc", "filename": "fastfetch-config.jsonc", "dest": "~/.config/fastfetch/config.jsonc", "installCmd": "sienna preview fastfetch", "note": "24-bit terracotta and caramel logo + key colors."},
    {"id": "dooit", "name": "dooit", "category": "TUIs", "mode": "snippet", "file": "dooit/config.py", "filename": "dooit-sienna.py", "dest": "dooit/config.py", "installCmd": "sienna preview dooit", "note": "Python DooitThemeBase subclass for dooit v3."},
    {"id": "slumber", "name": "Slumber", "category": "TUIs", "mode": "snippet", "file": "slumber/config.yml", "filename": "slumber-sienna.yml", "dest": "slumber/config.yml", "installCmd": "sienna preview slumber", "note": "Theme-only YAML block without overriding keybindings."},
    {"id": "nap", "name": "nap", "category": "TUIs", "mode": "snippet", "file": "nap/config.yaml", "filename": "nap-sienna.yaml", "dest": "~/.nap/config.yaml (macOS) / ~/.config/nap/config.yaml (Linux)", "installCmd": "sienna preview nap", "note": "Lipgloss color tokens for Charmbracelet nap."},
    {"id": "harlequin", "name": "Harlequin", "category": "TUIs", "mode": "snippet", "file": "harlequin/harlequin.toml", "filename": "harlequin.toml", "dest": "~/.harlequin.toml", "installCmd": "sienna preview harlequin", "note": "Selects flexoki, Harlequin's closest warm parchment built-in."},
    {"id": "abtop", "name": "abtop", "category": "TUIs", "mode": "snippet", "file": "abtop/config.toml", "filename": "abtop-config.toml", "dest": "abtop/config.toml", "installCmd": "sienna preview abtop", "note": "Selects abtop's light preset so it inherits Sienna's terminal ANSI 0-15 palette."},
    {"id": "onefetch", "name": "onefetch", "category": "TUIs", "mode": "snippet", "file": "onefetch/alias.sh", "filename": "onefetch-alias.sh", "dest": "~/.zshrc or ~/.bashrc", "installCmd": "sienna preview onefetch", "note": "Shell alias mapping ASCII art to Sienna ANSI slots."},
    {"id": "wtfutil", "name": "wtfutil", "category": "TUIs", "mode": "snippet", "file": "wtfutil/colors.yml.snippet", "filename": "wtfutil-colors.yml", "dest": "~/.config/wtf/config.yml", "installCmd": "sienna preview wtfutil", "note": "Merge into the top-level `wtf:` colors block."},
    # Desktop
    {"id": "alfred", "name": "Alfred 5", "category": "Desktop", "mode": "manual", "file": "alfred/Sienna.alfredappearance", "filename": "Sienna.alfredappearance", "dest": "Double-click to import", "installCmd": "sienna preview alfred", "note": "Warm parchment launcher with subtle terracotta scrollbar."},
    {"id": "chrome", "name": "Chrome / Brave", "category": "Desktop", "mode": "manual", "file": "chrome/chrome-theme/manifest.json", "filename": "manifest.json", "dest": "chrome://extensions (Load unpacked)", "installCmd": "sienna preview chrome", "note": "Load `themes/chrome/chrome-theme` unpacked in Developer mode."},
    # Web & Mobile
    {"id": "web-css", "name": "Web CSS / Tailwind", "category": "Web & Mobile", "mode": "export", "file": "web/sienna.css", "filename": "sienna.css", "dest": "Your stylesheet", "installCmd": "sienna export css > sienna.css", "note": "Drop-in CSS custom properties for any web framework."},
    {"id": "ios-swiftui", "name": "iOS SwiftUI", "category": "Web & Mobile", "mode": "export", "file": "ios/SiennaTheme.swift", "filename": "SiennaTheme.swift", "dest": "Xcode Swift target", "installCmd": "sienna export swift > SiennaTheme.swift", "note": "Typed SwiftUI Color tokens for iOS, iPadOS, and macOS."},
    {"id": "android-compose", "name": "Android Compose", "category": "Web & Mobile", "mode": "export", "file": "android/SiennaTheme.kt", "filename": "SiennaTheme.kt", "dest": "Android Kotlin theme package", "installCmd": "sienna export kotlin > SiennaTheme.kt", "note": "Material 3 lightColorScheme and Compose SiennaTheme composable."},
    {"id": "android-xml", "name": "Android XML", "category": "Web & Mobile", "mode": "export", "file": "android/colors.xml", "filename": "colors.xml", "dest": "res/values/colors.xml", "installCmd": "sienna export xml > colors.xml", "note": "Classic Android View system color resource XML."},
]

APP_DATA.mkdir(parents=True, exist_ok=True)
(APP_PUBLIC / "icons").mkdir(parents=True, exist_ok=True)

# Write palette.json into app/src/data
(APP_DATA / "palette.json").write_text(json.dumps(PALETTE, indent=2) + "\n", encoding="utf-8")

# Bundle all real integration configs into integrations.json
enriched = []
for item in INTEGRATIONS:
    content = (THEMES / item["file"]).read_text(encoding="utf-8")
    enriched.append({**item, "note": item["note"].replace("`", ""), "content": content})

(APP_DATA / "integrations.json").write_text(json.dumps(enriched, indent=2) + "\n", encoding="utf-8")

# Generate fallback PNG icons only if bespoke brand art icons are not present
if not (APP_PUBLIC / "icons" / "icon-512.png").exists():
    bg = PALETTE["surfaces"]["bg"]
    accent = PALETTE["accent"]["primary"]
    fg = PALETTE["surfaces"]["fg"]
    for size in (180, 192, 512):
        icon_bytes = build_themes.make_png_icon(size, bg, accent, fg)
        (APP_PUBLIC / "icons" / f"icon-{size}.png").write_bytes(icon_bytes)

print(f"Synced palette + {len(enriched)} integrations + PWA icons into app/")
