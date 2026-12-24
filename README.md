<div align="center">

<img src="docs/assets/sienna-app-icon-1024.png" width="84" height="84" alt="Sienna app icon" />

# Sienna

**One warm parchment & burnt terracotta palette compiled into 30 developer tools.**

Light by default (`#FAF9F5` parchment, `#1a1a1a` ink at 16.5:1 WCAG AAA, `#D77757` terracotta).  
Deterministic builds from a single [`palette.json`](palette.json) — zero theme drift, zero clobbered dotfiles.

[![Live Studio](https://img.shields.io/badge/Live%20Workbench-sienna.iglustar.io-B85535?style=flat-square)](https://sienna.iglustar.io)
[![Targets](https://img.shields.io/badge/Targets-30%20Compiled-D77757?style=flat-square)](#30-compiled-integrations)
[![CI](https://img.shields.io/github/actions/workflow/status/eeschimosu/sienna/ci.yml?style=flat-square&label=CI)](https://github.com/eeschimosu/sienna/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-8BAF80?style=flat-square)](LICENSE)

<br />

<a href="https://sienna.iglustar.io">
  <img src="docs/assets/sienna-studio-preview.png" alt="Sienna Studio — live parchment & terracotta Ghostty workbench at sienna.iglustar.io" width="100%" />
</a>

[Try the Live Workbench](https://sienna.iglustar.io) · [Palette Reference](docs/PALETTE.md) · [The Story](docs/STORY.md) · [Edge API & MCP](https://sienna.iglustar.io/openapi.json)

</div>

---

## Quickstart

### Install via Homebrew (macOS & Linux)

```bash
brew install eeschimosu/tap/sienna && sienna install all
```

### Or `curl` any single config straight from the edge

```bash
# Ghostty
curl -fsSL --create-dirs https://sienna.iglustar.io/i/ghostty -o ~/.config/ghostty/themes/sienna

# Neovim
curl -fsSL --create-dirs https://sienna.iglustar.io/i/neovim -o ~/.config/nvim/colors/sienna.lua

# Tuned shade from Pigment Lab (?h=hue, ?w=warmth, ?p=paper)
curl -fsSL "https://sienna.iglustar.io/i/ghostty?h=-8&w=10&p=-1"
```

---

## The Palette

<img src="docs/assets/sienna-material-board.webp" alt="Material board of parchment, terracotta, sage, steel and charcoal tiles on a drafting grid" width="100%" />

Most light themes use stark `#FFFFFF` and saturated primary reds that fatigue your eyes after a few hours. Sienna starts with sun-bleached parchment (`#FAF9F5`), warm stone grays (`#d5d0c8`) instead of cold neutral grays, and burnt sienna terracotta (`#D77757`) as the sole loud accent.

| Swatch | Role | Hex | Notes |
|---|---|---|---|
| ![#FAF9F5](https://placehold.co/16x16/FAF9F5/FAF9F5.png) | **Parchment** | `#FAF9F5` | Primary background (warm white, never yellow) |
| ![#1a1a1a](https://placehold.co/16x16/1a1a1a/1a1a1a.png) | **Ink** | `#1a1a1a` | Primary text — **16.5:1 WCAG AAA** on parchment |
| ![#D77757](https://placehold.co/16x16/D77757/D77757.png) | **Terracotta** | `#D77757` | Primary accent: active borders, cursor, focus |
| ![#B85535](https://placehold.co/16x16/B85535/B85535.png) | **Dark Sienna** | `#B85535` | Pressed states & AA-compliant solid buttons |
| ![#E0DDD5](https://placehold.co/16x16/E0DDD5/E0DDD5.png) | **Selection** | `#E0DDD5` | Quiet warm-beige selection highlight |
| ![#8BAF80](https://placehold.co/16x16/8BAF80/8BAF80.png) | **Sage** | `#8BAF80` | Desaturated cool complement (success / git add) |
| ![#7A92A8](https://placehold.co/16x16/7A92A8/7A92A8.png) | **Steel** | `#7A92A8` | Desaturated cool complement (info / links) |

Full token ladder and ANSI 0–15 table: [`docs/PALETTE.md`](docs/PALETTE.md).

---

## CLI Examples (`bin/sienna`)

`sienna` is a zero-dependency Bash CLI that installs dedicated theme files safely and outputs raw snippets when piped.

```bash
sienna list                            # list all 26 CLI/GUI integrations
sienna status                          # check installed, modified, or missing themes
sienna palette                         # print 24-bit ANSI color swatches (respects NO_COLOR)
sienna doctor                          # verify local assets and terminal color support
sienna install all --dry-run           # preview changes before writing anything
sienna install all                     # install dedicated theme files (creates one-time .sienna.bak)
sienna preview delta >> ~/.gitconfig   # auto-raw when piped (no banner headers or ANSI codes)
sienna export swift > SiennaTheme.swift
sienna export kotlin > SiennaTheme.kt
sienna uninstall all                   # restores backups and preserves user-modified files
```

### Safe by Design

- **Dedicated theme files (`write` mode)**: Installs into isolated theme slots (`ghostty`, `tmux`, `neovim`, `btop`, `yazi`, `superfile`, `television`). Pre-existing files are backed up once to `.sienna.bak` and never overwritten on reinstall; `sienna uninstall` preserves any file you later customized.
- **Shared configs (`snippet` mode)**: Never edits your `~/.gitconfig`, `~/.zshrc`, or TUI configs in place (`delta`, `lazygit`, `lazydocker`, `fzf`, `bat`, `fastfetch`, `dooit`, `harlequin`, `slumber`, `nap`, `abtop`, `onefetch`, `wtfutil`). Pipe `sienna preview <app>` cleanly into the file of your choice.
- **Verified native GUI bundles (`manual` mode)**: Real Apple XML plists for iTerm2 (`.itermcolors` with exact Sienna ANSI 0–15), Terminal.app (`.terminal`), and Xcode (`.xccolortheme`), plus Alfred 5, VS Code (`.vsix` verified byte-for-byte in CI), and Chrome/Brave (`chrome-theme/`).

---

## 30 Compiled Integrations

| Category | Targets | Install Mode |
|---|---|---|
| **Terminals** | Ghostty (`sienna`), iTerm2 (`.itermcolors`), macOS Terminal.app (`.terminal`), tmux (`sienna.conf`) | `write` / `manual` |
| **Editors & IDEs** | Neovim (`sienna.lua`), VS Code (`.vsix` + JSON), Xcode (`.xccolortheme`) | `write` / `manual` |
| **Git & Shell Tools** | `delta`, `lazygit`, `lazydocker`, `fzf`, `bat`, `onefetch` | `snippet` |
| **TUIs & Dashboards** | `btop`, `yazi`, `superfile`, `television`, `fastfetch`, `dooit`, `harlequin`, `slumber`, `nap`, `abtop`, `wtfutil` | `write` / `snippet` |
| **Desktop** | Alfred 5 (`.alfredappearance`), Chrome / Brave (`chrome-theme/`) | `manual` |
| **Web, iOS & Android** | CSS Variables + Tailwind v4 (`sienna.css`), Design Tokens (`tokens.json`), iOS SwiftUI (`SiennaTheme.swift`), Android Compose (`SiennaTheme.kt` + `colors.xml`) | `export` |

---

## Sienna Studio & Edge API

**[sienna.iglustar.io](https://sienna.iglustar.io)** is an open-source interactive workbench built with Vite 8, React 19, Tailwind CSS v4, and Hono 4 on Cloudflare Workers (`app/`):

- **Light-mode default + Dark preview**: Opens in Sienna Light regardless of OS setting, with a header Light/Dark toggle and a draggable *"Same pigment, two lights"* comparison divider. (All 30 shipped downloads remain Sienna Light.)
- **Live Workbench**: Interactive Ghostty shell, syntax Token Inspector with live WCAG contrast readouts, animated `btop` & `lazygit` panes.
- **Pigment Lab**: Tune terracotta hue, saturation, and parchment brightness (`?h=&w=&p=`) — updates every preview and 25 of the 30 edge exports in real time (three follow your terminal, two stay canonical).
- **Component playground**: Rebind the tokens behind buttons, a field, a notice, a card and tabs, compare Light and Dark side by side with live WCAG ratios, then copy the CSS and HTML. [Watch the 15 second film](app/public/samples/demo.mp4).
- **Edge API & Agent-Ready Discovery**:
  - `GET /api/palette` — canonical or tuned palette + WCAG contrast ratios
  - `GET /api/integrations` — filterable 30-target catalog
  - `GET /api/export/:id` & `GET /i/:id` — raw config files patched live by `?h=&w=&p=`
  - `GET /openapi.json` — OpenAPI 3.1.0 schema
  - `GET /llms.txt` — LLM-readable Markdown documentation
  - `GET /.well-known/mcp.json` & `POST /mcp` — read-only, rate-limited Streamable HTTP MCP server (`generate_sienna_palette`, `export_terminal_theme`) + browser WebMCP (`navigator.modelContext.registerTool`)
- **Native Mobile Companions**:
  - [`ios/SiennaStudio/`](ios/SiennaStudio/) — Swift 6 / SwiftUI companion app with Pigment Lab, WCAG meter, and AirDrop export
  - [`mobile/`](mobile/) — Expo SDK 57 + React Native workspace for Android & iOS

---

## Architecture & Development

Everything derives from [`palette.json`](palette.json). CI enforces zero drift across all 30 generated files, Apple plists, VS Code `.vsix`, CLI tests, and the Studio bundle.

```bash
# 1. Edit palette.json, regenerate all 30 themes + VSIX, and verify everything
python3 scripts/build-themes.py
python3 scripts/verify.py
bash scripts/test-cli.sh

# 2. Run Sienna Studio locally (Vite 8 + Hono 4 Worker)
cd app && pnpm install && pnpm run dev

# 3. Full Studio verification (TS 7 + oxlint + Vitest + Vite 8 build)
cd app && pnpm run check
```

### Documentation

- [`docs/PALETTE.md`](docs/PALETTE.md) — Complete color ladder, syntax tokens, and ANSI 0–15 spec
- [`docs/STORY.md`](docs/STORY.md) — Pigment origins and design rules
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — Monorepo topology, Edge API contract, and CI gates
- [`docs/DOMAINS.md`](docs/DOMAINS.md) — Self-hosting Sienna Studio on Cloudflare Workers
- [`CONTRIBUTING.md`](CONTRIBUTING.md) — Adding integrations, editing colors, and release workflow
- [`SECURITY.md`](SECURITY.md) — Vulnerability disclosure and CLI/Worker security design

---

## License

[MIT](LICENSE) © 2026 Eduard Ichim
