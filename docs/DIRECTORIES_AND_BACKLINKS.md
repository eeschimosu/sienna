# Sienna: Directory and Backlink Dossier

> **Drafts only.** Nothing here has been submitted. Third-party rules were checked on 2026-12-24. Read them again on the day you submit.
>
> Canonical links: `https://sienna.iglustar.io` · `https://github.com/eeschimosu/sienna` · `brew install eeschimosu/tap/sienna`
>
> Post copy for HN, Product Hunt, Reddit and X is in [`LAUNCH_PACK.md`](LAUNCH_PACK.md).

## Status at a glance

| Target | Ready? | What is missing |
|---|---|---|
| [Awesome-macOS](#1-awesome-macos) (`iCHAIT`) | Yes, after `v1.1.1` | Themes are not an obvious fit |
| [awesome-mac](#1-awesome-macos) (`jaywcjlove`) | Yes, after `v1.1.1` | Entry needed in four language files |
| [awesome-cli-apps](#2-awesome-cli) (`agarrharr`) | **No** | The repo is archived and takes no pull requests |
| [awesome-cli-apps-in-a-csv](#2-awesome-cli) (`toolleeo`) | Yes, after `v1.1.1` | None |
| [Homebrew tap](#3-homebrew) | Live at `v1.1.0` | `v1.1.1` |
| [homebrew-core](#3-homebrew) | **No** | Repo age and notability |
| [AlternativeTo](#4-alternativeto) | Yes, after `v1.1.1` | Screenshots |
| [Product Hunt](#5-product-hunt) | Copy ready | Gallery images |
| [Lobsters](#6-lobsters) | Depends on the account | Invitation, and 70 days of membership |
| [Hacker News](#7-hacker-news-timing-playbook) | Outline ready | Text rewritten by hand |
| [Ghostty](#81-ghostty) | Yes | Generated files in the upstream repo |
| [Neovim lists](#82-neovim) | **No** | Plugin layout; repo a week old on 2026-12-29 |
| [VS Code, Open VSX](#83-vs-code-and-open-vsx) | **No** | README, icon, license and repository link in the package |
| [Zed](#84-zed) | **No** | No Zed target exists |

**Cut `v1.1.1` before submitting anywhere.** The `v1.1.0` uninstall can overwrite edits made after installing. Steps: [`LAUNCH_PACK.md`, section 8.3](LAUNCH_PACK.md#83-homebrew-v111).

**Shared rules**

- One pull request per list, opened by the maintainer from their own account.
- Fill in each project's own template. Several maintainers close pull requests that skip it.
- Say that you are the author.
- No tracking parameters in links.
- If a maintainer declines, thank them and move on.

---

## 1. Awesome-macOS

### `iCHAIT/awesome-macOS`

**Rules that matter:** follow the template, keep alphabetical order, end the description with a period, link the name to the website and the OSS icon to the source. The list rejects software whose main purpose is interfacing with AI tools. Sienna's MCP endpoint is a side feature, so answer honestly if asked.

**Section:** Command Line Utilities, after `quokka`

```markdown
- [Sienna](https://sienna.iglustar.io) - Install one warm light theme across Terminal, iTerm2, Xcode, Alfred and command line tools, with backups of existing theme files. [![Open-Source Software][OSS Icon]](https://github.com/eeschimosu/sienna) ![Freeware][Freeware Icon]
```

**PR title:** `Add Sienna`

**PR body**

```markdown
0. [x] I have read the [Contribution Guidelines](https://github.com/iCHAIT/awesome-macOS/blob/master/.github/contributing.md)
1. [x] I confirm that I have read and understood the sections about "AI"-adjacent software
2. [x] Project URL: https://sienna.iglustar.io (source: https://github.com/eeschimosu/sienna)
3. [x] Why should this project be added: It generates native macOS theme files (`.terminal`, `.itermcolors`, `.xccolortheme`, `.alfredappearance`) from one palette, so those apps match. The command line tool writes only its own theme files and backs up anything already there. It is MIT licensed and free. I am the author.
4. [x] End all descriptions with a full stop/period
5. [x] Entry is ordered alphabetically
6. [x] Appropriate icon(s) added if applicable (OSS, freeware)
```

Tick the boxes only after doing what they say.

### `jaywcjlove/awesome-mac`

**Rules that matter:** alphabetical order, one suggestion per pull request, and the same entry in `README.md`, `README-zh.md`, `README-ja.md` and `README-ko.md`.

**Section:** Terminal Apps, between `ShellLeap` and `SSHFire`

`README.md`

```markdown
* [Sienna](https://sienna.iglustar.io) - Warm light theme for Terminal, iTerm2, Ghostty, Xcode and command line tools, generated from one palette. [![][OSS]](https://github.com/eeschimosu/sienna) ![][FREE]
```

`README-zh.md`

```markdown
* [Sienna](https://sienna.iglustar.io) - 由同一套配色生成的暖色浅色主题，支持 Terminal、iTerm2、Ghostty、Xcode 和命令行工具。 [![][OSS]](https://github.com/eeschimosu/sienna) ![][FREE]
```

`README-ja.md`

```markdown
* [Sienna](https://sienna.iglustar.io) - 1つのパレットから生成される暖色系ライトテーマ。Terminal、iTerm2、Ghostty、Xcode、コマンドラインツールに対応。 [![][OSS]](https://github.com/eeschimosu/sienna) ![][FREE]
```

`README-ko.md`

```markdown
* [Sienna](https://sienna.iglustar.io) - 하나의 팔레트에서 생성되는 따뜻한 라이트 테마. Terminal, iTerm2, Ghostty, Xcode, 명령줄 도구 지원. [![][OSS]](https://github.com/eeschimosu/sienna) ![][FREE]
```

Ask a native speaker to read the three translations, or tell the maintainer they need a check. Confirm that each language file uses the same section and icon syntax.

**PR title:** `Add Sienna to Terminal Apps`

**PR body**

```markdown
Adds [Sienna](https://sienna.iglustar.io), a free, MIT-licensed light theme for macOS terminals, editors and command line tools.

- Section: Terminal Apps, in alphabetical order
- Updated in all four README files
- Source: https://github.com/eeschimosu/sienna

I am the author. If a different section suits it better, I will move it.
```

---

## 2. Awesome-CLI

### `agarrharr/awesome-cli-apps`: archived

GitHub shows this repo as archived, so it cannot accept pull requests. Its rules also asked for projects more than 3 months old with more than 20 stars, and turned away AI-generated pull requests. Keep the entry below in case it reopens or a maintained fork takes over:

```markdown
- [sienna](https://github.com/eeschimosu/sienna) - Install one light theme across terminal tools, with backups and clean snippets for shared configs.
```

### `toolleeo/awesome-cli-apps-in-a-csv`: use this one

**Rules that matter:** edit `data/apps.csv` only. The maintainer regenerates the README. Opening an issue with the same fields is also accepted.

**Row** (columns: `category,name,homepage,git,description`)

```csv
dotfiles,sienna,https://sienna.iglustar.io,https://github.com/eeschimosu/sienna,"Installs one warm light theme across terminals, editors and TUIs. Backs up existing theme files and prints snippets for shared configs instead of editing them."
```

**PR title:** `Add sienna`

**PR body**

```markdown
Adds `sienna` to `data/apps.csv` under `dotfiles`. The README is unchanged, as the contributing guide asks.

It is a single Bash script, MIT licensed, for macOS and Linux. It writes theme files for 7 apps and prints snippets for 13 more. I am the author.

Happy to change the category if `terminal` fits better.
```

---

## 3. Homebrew

### Own tap: `eeschimosu/homebrew-tap`

Live now:

```bash
brew install eeschimosu/tap/sienna
```

- [ ] After each release, update `url` and `sha256` in the tap as well as in this repo. People install from the tap.
- [ ] Check with `brew style eeschimosu/tap/sienna` and `brew test eeschimosu/tap/sienna`.
- [ ] Always write the full `eeschimosu/tap/sienna` in posts. `brew install sienna` alone does not work until the tap is added.

### Later: `homebrew-core`

Not eligible yet. From Homebrew's [Package Acceptance Policy](https://docs.brew.sh/Package-Acceptance-Policy) and [Acceptable Formulae](https://docs.brew.sh/Acceptable-Formulae):

| Requirement | Needed | Sienna on 2026-12-24 |
|---|---|---|
| Repo age | Normally at least 30 days | Public since 2026-12-22, so 2027-01-21 at the earliest |
| Notability, submitted by the author | One of: 90 forks, 90 watchers, 225 stars | 1 star |
| Notability, submitted by someone else | One of: 30 forks, 30 watchers, 75 stars | 1 star |
| Stable, tagged release | Yes | `v1.1.0` |
| Open-source license | Yes | MIT |
| Working test block | Yes | `version`, `list`, `export css` and `doctor` |

Meeting the numbers does not guarantee acceptance. Maintainers may also ask whether a theme collection belongs in core. Do not ask people to star the repo or to submit the formula for you.

When it qualifies:

- [ ] Remove the `if File.exist?` guards and the usage comment from the formula. Core formulae assume a fixed tarball.
- [ ] Shorten the caveats.
- [ ] Run `brew audit --new --strict --online sienna` and `brew install --build-from-source sienna`.
- [ ] Use the commit title `sienna 1.x.y (new formula)`.

---

## 4. AlternativeTo

| Field | Value |
|---|---|
| Name | `Sienna` |
| Website | `https://sienna.iglustar.io` |
| Source code | `https://github.com/eeschimosu/sienna` |
| License | Open Source (MIT) |
| Price | Free |
| Platforms | Mac, Linux, Web (add iPhone and iPad once the app is on the App Store) |
| Tags | `color-scheme`, `light-theme`, `terminal-theme`, `dotfiles`, `command-line` |
| Alternative to | Catppuccin, Solarized, Rosé Pine, Gruvbox, Tokyo Night |

**Short description**

```text
A warm light theme for terminals, editors and command line tools, generated from one palette file.
```

**Full description**

```text
Sienna is an open-source light color scheme: cream background (#FAF9F5), dark ink (#1a1a1a) and one terracotta accent (#D77757).

One JSON palette generates configs for 30 targets, including Ghostty, iTerm2, Terminal.app, tmux, Neovim, VS Code, Xcode, btop, lazygit, delta and fzf, plus tokens for CSS, SwiftUI and Jetpack Compose.

- Homebrew command line tool for macOS and Linux
- Backs up existing theme files, and prints snippets for shared configs instead of editing them
- Browser studio for adjusting hue, warmth and brightness before downloading
- Single files available with curl

Sienna is light only. The website includes a dark preview, but there is no dark download.
```

**Screenshots:** a real Ghostty and Neovim window, Pigment Lab, and the integrations list.

**Etiquette:** suggest Sienna as an alternative only to other color schemes, not to the terminals or editors it supports. Leave ratings and reviews to users.

---

## 5. Product Hunt

Name, tagline, description, maker comment and gallery plan: [`LAUNCH_PACK.md`, section 4](LAUNCH_PACK.md#4-product-hunt).

**Preparation**

- [ ] Use a personal account that has been active for a while.
- [ ] Make five gallery images at 1270 × 760 px and a square thumbnail from `docs/assets/sienna-app-icon-1024.png`.
- [ ] Schedule the launch in advance and confirm the start time in the form. A Product Hunt day runs on Pacific Time, so midnight there is 09:00 CET.
- [ ] Choose a different week from Show HN. Both need a full day of replies.

**On the day**

- [ ] Post the maker comment right after launch.
- [ ] Reply to every question, including "why no dark mode?"
- [ ] Share the link with "I launched this today, feedback welcome". Do not ask for upvotes.

**First replies**

```text
Dark mode: there is a preview on the site, but the downloads are light only for now. I'd rather finish the light version first.
```

```text
Why another theme: the colors are one part. The other is that all the files come from one palette, so changing a shade updates every tool at once.
```

---

## 6. Lobsters

**Before you post**

- Lobsters is invitation only.
- Accounts under 70 days old may not submit their own work. They also cannot submit links to domains the site has not seen before.
- Self-promotion should be less than a quarter of your stories and comments over the past year.
- Content made without meaningful human authorship can be flagged as spam. Write the text yourself.

If the account does not meet these, wait. Do not ask someone else to post it for you.

**Submission**

| Field | Value |
|---|---|
| URL | `https://github.com/eeschimosu/sienna` |
| Title | `Sienna: a light theme for 30 developer tools, generated from one palette` |
| Tags | `show`, `design`, `unix` |
| Authorship | Tick "I am the author" |

Use the repo link, since readers there tend to want the code. Leave out the `ai` tag; the MCP endpoint is not the point of the project.

A technical write-up would suit Lobsters better than a launch post. Two topics the repo can support:

- How Terminal.app stores colors, and how to generate a `.terminal` file from Python. Tags: `mac`, `python`.
- Keeping contrast above 4.5:1 while a user changes the hue. Tags: `a11y`, `web`.

**Author comment** (outline; rewrite in your own words)

```text
Author here. The part I found most interesting was the file formats. Terminal.app archives each color as an NSColor object inside a plist, Xcode uses strings of floats, and iTerm2 uses a dictionary per color. The build script writes all of them from one JSON file, and CI decodes them again to compare.

The limits: light only, and several syntax colors are under 4.5:1. I'm interested in how other people handle color archives without a Mac in CI.
```

**Etiquette**

- Reply to technical points and skip general thank-yous.
- Accept title or tag edits without arguing.
- Do not repost if it gets little attention.

---

## 7. Hacker News timing playbook

Title, URL, comment outline and expected questions: [`LAUNCH_PACK.md`, section 3](LAUNCH_PACK.md#3-show-hn).

### When to post

HN publishes no best time. These windows are a rule of thumb, based on when Europe and the US East Coast are both awake.

| Window | CET | EST | Tradeoff |
|---|---|---|---|
| First choice: Tuesday to Thursday | 14:00–16:00 | 08:00–10:00 | Most readers, most competition. Leaves the whole European evening for replies. |
| Second choice: Sunday | 17:00–19:00 | 11:00–13:00 | Fewer readers, fewer new posts |
| Avoid | Friday evening, US holidays, and 24 December to 4 January | | Low traffic, or no time to reply |

- CET is 6 hours ahead of EST. Between 14 and 28 March 2027 the difference is 5 hours, because the US changes its clocks first.
- A reasonable first slot is **Tuesday 12 January 2027, 14:30 CET (08:30 EST)**, if `v1.1.1` is out and tested.
- If a major launch or outage fills the front page that morning, wait a day.

### Launch day

| Time | Action |
|---|---|
| −24 h | Clean install test on macOS and Linux. Check the site and every link in the comment. |
| −30 min | Log in and have the final text ready. Check `/api/health`. |
| 0 | Submit with the URL. If the form accepts text, include your comment there. |
| +1 to 3 min | If your text is not at the top of the thread, post it as the first comment. |
| First 2 h | Answer every real question, within about 10 minutes if you can. |
| 2 to 8 h | Check every 20 to 30 minutes. Fix small bugs and say so in the thread. |
| Next day | Answer late comments. Open GitHub issues for requests you accept, and link them. |

### Reply discipline

- **Write every reply yourself.** HN asks for no generated text in comments either.
- Answer the question first, then explain.
- Agree when the criticism is right: "Yes, comments are 3.19:1. I kept them light on purpose, but I see the problem."
- Ask for specifics on color complaints: which display, which terminal, which token.
- Skip hostile comments that contain no question.
- Do not mention votes or ask friends to upvote or comment. HN penalizes this.
- Do not delete and repost. If the post gets no attention, a small number of reposts is acceptable; wait at least a few weeks and improve something first.

---

## 8. Editor and terminal ecosystems

### 8.1 Ghostty

Ghostty's documentation asks for new themes to go to `mbadolato/iTerm2-Color-Schemes`. Ghostty picks them up weekly. No scheme named Sienna existed there on 2026-12-24.

```bash
# in your fork of mbadolato/iTerm2-Color-Schemes
SIENNA=<path-to-your-sienna-clone>
cp "$SIENNA/themes/iterm2/Sienna.itermcolors" schemes/Sienna.itermcolors
pip install -r requirements.txt
python3 tools/gen.py -s "Sienna"
python3 tools/wcag_check.py -s "Sienna"
python3 tools/set_license.py set "Sienna" --license MIT --source https://github.com/eeschimosu/sienna
python3 tools/check_licenses.py
(cd tools && python3 -m screenshot_gen)
```

Then add the theme and its screenshot to `README.md`, and a line to `CREDITS.md`. Check the generated ANSI 15: ours equals the background, and their script may change colors below 1.75:1.

**PR title:** `Add Sienna`

**PR body**

```markdown
Adds Sienna, a warm light theme: `#FAF9F5` background, `#1a1a1a` text, `#D77757` as bright red.

- Source and license (MIT): https://github.com/eeschimosu/sienna
- Added `schemes/Sienna.itermcolors`, the generated formats, a screenshot, and entries in `licenses.yml`, `README.md` and `CREDITS.md`

ANSI 15 matches the background in the original theme. I am fine with the generator adjusting it. I am the author.
```

Until it is merged:

```bash
curl -fsSL --create-dirs https://sienna.iglustar.io/i/ghostty -o ~/.config/ghostty/themes/sienna
```

### 8.2 Neovim

**Target:** `rockerBOO/awesome-neovim`, Colorscheme section

**Do first:** make the theme installable with a plugin manager. That needs `colors/sienna.lua` at the root of a repo. The list expects plugins to work in Neovim and to be at least a week old. Give the README a Neovim section with install steps too.

**Rules that matter:** the title format is checked automatically. Avoid the words "plugin" and "Neovim" in the description, use no emoji, and end with a period.

```markdown
- [eeschimosu/sienna](https://github.com/eeschimosu/sienna) - **_`[TS][LSP][Lua]`_** Warm paper background with a single terracotta accent, generated from the same palette as matching terminal and tmux themes.
```

The tags are accurate: the file defines `@` groups for Tree-sitter and `@lsp.type.*` groups for semantic tokens. Leave out `[L/D]`, because there is no dark variant. If you publish a separate `sienna.nvim` repo, use its name and URL instead.

**PR title** (backticks included)

```text
Add `eeschimosu/sienna`
```

**PR body:** use the repo's template unchanged, uncomment the colorscheme line, and tick each item after checking it.

**Dotfyle:** once the layout works, search for the repo on `dotfyle.com` and follow its current process if it is missing.

### 8.3 VS Code and Open VSX

**State:** `themes/vscode/sienna-theme.vsix` is built and checked in CI, but it has no README, icon, license file or `repository` field. Add them first, or the listing will be nearly blank. Commands: [`LAUNCH_PACK.md`, section 8.5](LAUNCH_PACK.md#85-vs-code-marketplace-and-open-vsx).

**README for the extension**

```markdown
# Sienna

A warm light theme for VS Code: cream background, dark ink, one terracotta accent.

Matching themes for Ghostty, iTerm2, tmux, Neovim, Xcode and other tools come from the same palette: https://sienna.iglustar.io

To use it, open the Command Palette, run **Preferences: Color Theme** and choose **Sienna**.

Light only. MIT licensed. Report issues at https://github.com/eeschimosu/sienna/issues
```

Put one screenshot of a real file under the first paragraph.

### 8.4 Zed

Sienna has no Zed theme, so there is nothing to submit yet. Do not list Zed as supported.

To add it:

- [ ] Generate `themes/zed/sienna.json` in `scripts/build-themes.py`, following Zed's [theme schema](https://zed.dev/docs/extensions/themes).
- [ ] Register it in `bin/sienna`, `scripts/sync-app-data.py` and the ID list in `app/src/lib/webmcp.ts`. Update every "30" in the docs and the site.
- [ ] Test it in Zed as a local theme.
- [ ] Package it as a Zed extension with an `extension.toml`, then open a pull request to `zed-industries/extensions`.

**Issue draft for this repo**

```markdown
**Title:** Add a Zed theme

Zed is not one of the 30 targets. The theme should be generated from `palette.json` like the others.

- Add a generator in `scripts/build-themes.py` that writes `themes/zed/sienna.json`
- Set `appearance` to `light`
- Map `surfaces`, `accent`, `syntax` and `ansi` to Zed's style keys
- Register the target as described in `CONTRIBUTING.md`
- Include a screenshot from Zed in the pull request
```

---

## 9. Submission log

Fill this in as you go. It prevents duplicate submissions.

| Target | Date | Link | Result |
|---|---|---|---|
| iTerm2-Color-Schemes | | | |
| awesome-mac | | | |
| Awesome-macOS | | | |
| awesome-cli-apps-in-a-csv | | | |
| AlternativeTo | | | |
| Hacker News | | | |
| Product Hunt | | | |
| Lobsters | | | |
| VS Code Marketplace | | | |
| Open VSX | | | |
| awesome-neovim | | | |
