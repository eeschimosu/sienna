# Sienna — Directory, Community & Backlink Launch Dossier

> **Draft copy only.** Review and submit manually when ready. All links target canonical `https://sienna.iglustar.io`, `https://github.com/eeschimosu/sienna`, and `brew install eeschimosu/tap/sienna`.

---

## 1. Show HN

**Title** (78 chars):
```text
Show HN: Sienna – One warm parchment/terracotta palette compiled into 30 tools
```

**URL:** `https://sienna.iglustar.io`

**First Comment:**
```text
Hi HN,

I built Sienna because I prefer light themes for daytime terminal work, but most light themes are either blinding #FFFFFF with neon primary colors or drift out of sync across Ghostty, Neovim, tmux, lazygit, btop, and Xcode within a week.

Sienna defines one canonical palette (palette.json): sun-bleached parchment (#FAF9F5), charcoal ink (#1a1a1a at 16.5:1 WCAG AAA), warm stone borders (#d5d0c8 instead of cold gray), and burnt terracotta (#D77757) as the single loud accent.

A Python generator compiles that single file into 30 targets — including real Apple XML plists for iTerm2, Terminal.app, and Xcode, a CI-verified VS Code .vsix, Neovim Lua, Ghostty, tmux, 14 TUIs, CSS/Tailwind v4, SwiftUI, and Jetpack Compose.

Two design choices I care about:
1. Safe dotfiles: `brew install eeschimosu/tap/sienna && sienna install all` only writes dedicated theme files (creating a one-time `.sienna.bak` backup and refusing to overwrite user edits on uninstall). Shared configs like `~/.gitconfig` or `lazygit` use snippet mode (`sienna preview delta >> ~/.gitconfig`, auto-raw when piped).
2. Try before installing: https://sienna.iglustar.io opens directly in Sienna Light (ignoring OS dark mode, with an opt-in Sienna Dark preview toggle) and lets you test a live Ghostty shell, inspect syntax token WCAG contrast, or shift the pigment sliders (`?h=&w=&p=`) and `curl` your tuned config straight from Cloudflare Workers (`curl -fsSL https://sienna.iglustar.io/i/ghostty`).

Source (MIT): https://github.com/eeschimosu/sienna

Happy to answer questions about the color choices, plist generation, or the theme drift checks.
```

---

## 2. Product Hunt

- **Name:** `Sienna`
- **Tagline** (59 chars): `One warm parchment & terracotta theme for 30 dev tools`
- **Website:** `https://sienna.iglustar.io`
- **GitHub:** `https://github.com/eeschimosu/sienna`
- **Topics:** `Developer Tools`, `Open Source`, `Design Tools`, `Mac`, `Productivity`
- **Description:**
  ```text
  Sienna is an open-source warm light theme compiled from a single canonical palette.json into 30 terminal, editor, TUI, desktop, web, iOS, and Android targets.

  Install every dedicated theme cleanly via Homebrew (`brew install eeschimosu/tap/sienna`) with automatic backups, or tune your own shade in the live Sienna Studio web workbench and curl any config directly from the edge.
  ```
- **Maker Comment:**
  ```text
  Built Sienna for engineers who work in daylight and want a calm, cohesive light theme without maintaining 30 separate config files by hand.

  Everything — Ghostty, iTerm2, Terminal.app, Neovim, VS Code (.vsix), Xcode, tmux, lazygit, btop, SwiftUI, Jetpack Compose, and CSS tokens — compiles from one palette.json and is verified in CI.

  Try the live interactive Ghostty terminal and Pigment Lab at https://sienna.iglustar.io (opens in Light Mode first, with a Dark Mode preview toggle to compare contrast side by side). MIT licensed.
  ```

---

## 3. AlternativeTo

- **App Name:** `Sienna`
- **URL:** `https://sienna.iglustar.io`
- **Source Code:** `https://github.com/eeschimosu/sienna`
- **License:** Open Source (MIT)
- **Platforms:** macOS, Linux, Web, iOS, Android
- **Alternatives to:** `Catppuccin`, `Solarized`, `Rosé Pine`, `Gruvbox`, `Tokyo Night`
- **Short Summary:**
  ```text
  Open-source warm light color scheme (cream parchment #FAF9F5 + burnt terracotta #D77757) compiled from one palette.json into 30 terminal, editor, TUI, web, and mobile integrations, paired with a zero-dependency Homebrew CLI and live interactive web workbench.
  ```

---

## 4. Reddit Drafts

### r/unixporn (Material / Theme Showcase)
- **Title:** `[Theme] Sienna – Warm parchment (#FAF9F5) & burnt terracotta (#D77757) compiled for 30 terminals, editors & TUIs`
- **Comment:**
  ```text
  Details:
  - Palette: #FAF9F5 parchment, #1a1a1a ink (16.5:1 AAA), #D77757 terracotta, #8BAF80 sage, #7A92A8 steel
  - Targets (30): Ghostty, iTerm2, Terminal.app, tmux, Neovim, VS Code, Xcode, btop, yazi, superfile, television, lazygit, lazydocker, delta, fzf, bat, fastfetch, and more
  - Install: `brew install eeschimosu/tap/sienna && sienna install all` (or `curl -fsSL https://sienna.iglustar.io/i/ghostty`)
  - Live interactive preview & pigment tuner: https://sienna.iglustar.io
  - Source (MIT): https://github.com/eeschimosu/sienna
  ```

### r/neovim
- **Title:** `Sienna: a warm parchment & terracotta light colorscheme compiled from one palette.json (Neovim + 29 other tools)`
- **Body:**
  ```text
  If you run Neovim in daylight and want a calmer alternative to pure-white light themes, I open-sourced Sienna (MIT):

  - Single source of truth (`palette.json`) compiled into `themes/neovim/sienna.lua` alongside Ghostty, tmux, delta, lazygit, fzf, bat, yazi, and 22 more tools so your entire terminal stack matches.
  - Grab just the Neovim theme directly:
    `curl -fsSL --create-dirs https://sienna.iglustar.io/i/neovim -o ~/.config/nvim/colors/sienna.lua`
  - Or install the CLI via Homebrew:
    `brew install eeschimosu/tap/sienna && sienna install neovim`
  - Live syntax token inspector (shows exact WCAG contrast per token) and Pigment Lab: https://sienna.iglustar.io
  - Repo: https://github.com/eeschimosu/sienna
  ```

### r/macapps
- **Title:** `Sienna (Free, Open Source): Warm parchment light theme + Homebrew CLI for Ghostty, iTerm2, Terminal.app, Xcode, Alfred & VS Code`
- **Body:**
  ```text
  I built a warm light theme system for macOS/Linux developers who spend all day in terminals and editors:

  - Native macOS formats verified in CI: real Apple XML plists for iTerm2 (`.itermcolors`), Terminal.app (`.terminal`), and Xcode (`.xccolortheme`), plus Alfred 5, Chrome/Brave, VS Code (`.vsix`), Ghostty, Neovim, and SwiftUI tokens.
  - Non-destructive Homebrew CLI (`brew install eeschimosu/tap/sienna`): creates a one-time `.sienna.bak` backup for dedicated theme files and never clobbers shared dotfiles.
  - Live web workbench (Light by default, with a Dark preview toggle): https://sienna.iglustar.io
  - Source (MIT): https://github.com/eeschimosu/sienna
  ```

---

## 5. Theme Lists & Ecosystem Submissions

| Target Directory / Repo | Link / Entry Note |
|---|---|
| **Homebrew Tap** | Already live via `eeschimosu/homebrew-tap` (`brew install eeschimosu/tap/sienna`) |
| **Ghostty Themes (`ghostty-org/ghostty` / `mbadolato/iTerm2-Color-Schemes`)** | Submit `themes/iterm2/Sienna.itermcolors` (verified ANSI 0–15) — Ghostty imports themes upstream from `iTerm2-Color-Schemes`. |
| **Neovim Colorschemes (`rockerBOO/awesome-neovim`, `dotfyle.com`)** | Add `eeschimosu/sienna` under **Colorscheme → Light** referencing `themes/neovim/sienna.lua`. |
| **Zed Theme Ecosystem** | Note: Zed is not yet among the 30 compiled targets — add a `themes/zed/sienna.json` generator in `scripts/build-themes.py` before opening a Zed extensions PR. |
| **VS Code Marketplace / Open VSX** | Package & publish `themes/vscode/extension/` (`sienna-theme.vsix` already built & CI-verified). |

---

## 6. Awesome List Draft PR Snippets (Drafts Only)

### `agarrharr/awesome-cli-apps` (Section: Themes / Customization)

```markdown
- [sienna](https://github.com/eeschimosu/sienna) - Warm parchment & burnt terracotta light theme CLI compiling one `palette.json` into 30 terminal, editor, and TUI configs safely.
```

PR body:
```markdown
Adds [Sienna](https://github.com/eeschimosu/sienna) — an MIT-licensed, zero-dependency Bash CLI and Homebrew package (`brew install eeschimosu/tap/sienna`) that installs a cohesive warm parchment & terracotta light theme across 30 terminals, editors, and TUIs with non-destructive backups and auto-raw piped snippets. Live interactive workbench at https://sienna.iglustar.io.
```

### `jaywcjlove/awesome-mac` / `iCHAIT/awesome-macOS` (Section: Terminal / Developer Tools)

```markdown
- [Sienna](https://sienna.iglustar.io) - Warm parchment and burnt terracotta light theme system for Ghostty, iTerm2, Terminal.app, Xcode, Alfred, Neovim, VS Code, and 20+ TUIs. [![Open-Source Software][OSS Icon]](https://github.com/eeschimosu/sienna)
```

PR body:
```markdown
Adds [Sienna](https://sienna.iglustar.io) ([source](https://github.com/eeschimosu/sienna), MIT) — a deterministic warm light theme compiled from a single `palette.json` into native macOS `.itermcolors`, `.terminal`, `.xccolortheme`, `.alfredappearance`, `.vsix`, and terminal/TUI configs, installable via `brew install eeschimosu/tap/sienna`.
```
