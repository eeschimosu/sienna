# Sienna Launch Pack

> **Drafts only.** Nothing here has been posted or submitted. A person reviews, edits and publishes each item.
>
> Canonical links: `https://sienna.iglustar.io` · `https://github.com/eeschimosu/sienna` · `brew install eeschimosu/tap/sienna`
>
> Related: [`DIRECTORIES_AND_BACKLINKS.md`](DIRECTORIES_AND_BACKLINKS.md) (lists, Homebrew, Lobsters, HN timing) · [`SOCIAL_30D.json`](SOCIAL_30D.json) (30 posts, 10 video scripts) · [`APP_STORE_LAUNCH_PACK.md`](APP_STORE_LAUNCH_PACK.md) (App Store metadata)

## Contents

1. [Before anything goes public](#1-before-anything-goes-public)
2. [Facts to quote](#2-facts-to-quote)
3. [Show HN](#3-show-hn)
4. [Product Hunt](#4-product-hunt)
5. [Reddit](#5-reddit)
6. [X / Twitter thread](#6-x--twitter-thread)
7. [App Store](#7-app-store)
8. [Domain flip and integrations](#8-domain-flip-and-integrations)

---

## 1. Before anything goes public

These are in order. The first one blocks the launch.

- [ ] **Cut `v1.1.1`** (steps in [section 8.3](#83-homebrew-v111)). `brew install` still serves `v1.1.0`, where `sienna uninstall` restores the old backup over a theme file you edited after installing. `main` keeps the edited file. The drafts below describe `main`.
- [x] **Fix the GitHub repo description.** It says "38+" targets. The repo compiles 30.
  ```bash
  gh repo edit eeschimosu/sienna --description "Warm light theme (parchment + terracotta) compiled from one palette.json into 30 terminal, editor, TUI, web, iOS and Android configs."
  ```
- [ ] **Test the install on a clean macOS account and on Linux:** `brew install eeschimosu/tap/sienna && sienna doctor && sienna install all --dry-run`.
- [ ] **Rewrite the Show HN text by hand.** HN's [guidelines](https://news.ycombinator.com/newsguidelines.html) say not to post generated text. See [section 3](#3-show-hn).
- [ ] **Keep the launch day free** for replies.

## 2. Facts to quote

Checked against the repo on 2026-12-24. Recheck after any change to `palette.json` or `app/`.

| Claim | Value | Source |
|---|---|---|
| Targets | 30: 4 terminals, 3 editors, 17 TUIs and shell tools, 2 desktop apps, 4 web and mobile exports | `app/src/data/integrations.json` |
| Install modes | 7 `write`, 13 `snippet`, 6 `manual`, 4 `export` | same file |
| CLI list | 26 apps in `sienna list`, plus 5 `sienna export` formats | `bin/sienna` |
| Ink on parchment | 16.5:1, AAA | `GET /api/palette` |
| Terracotta `#D77757` on parchment | 2.99:1. **Fails AA for text.** Used for borders, cursor and focus | `GET /api/palette` |
| Dark sienna `#B85535` on parchment | 4.54:1, AA | `GET /api/palette` |
| White on `#B85535` | 4.78:1, AA | `contrastRatio` in `app/src/lib/color.ts` |
| Syntax colors on parchment | Keyword 4.76, error 4.41, function 4.29, number 4.01, string 3.84, comment 3.19, type 3.07 | same function |
| Pigment Lab coverage | 25 of 30 configs change with `?h=&w=&p=`. Terminal.app always has the standard shade, Harlequin uses its built-in theme, and bat, onefetch and abtop follow the terminal | compared every `/i/:id` with and without `?h=15&w=6&p=-1` |
| Component playground | 5 components, 5 token slots, 3 text pairs checked at 4.5:1 in Light and Dark. The copied CSS is Light only | `app/src/lib/playground.ts`, `app/tests/playground.test.ts` |
| framer-motion removal | 124.87 kB chunk gone (40.68 kB gzipped) | build before and after commit `d188749` |

**Claims to avoid**

- "WCAG AAA theme". Only the two ink shades (`#1a1a1a`, `#2c2c2c`) reach AAA. Most syntax colors are below 4.5:1.
- "30 custom themes". Harlequin selects its built-in `flexoki`, abtop its `light` preset, and bat its `ansi` theme.
- "All 30 configs can be tuned". 25 can.
- "Live Ghostty terminal in the browser". The site runs a simulated shell.
- "Dark mode". The dark palette is a preview on the site. No dark config ships.
- "On the App Store". The iOS app currently builds from source.
- Over-claiming `/try` compatibility before testing it in your own terminal (`curl -s https://sienna.iglustar.io/try` emits OSC 4/10/11/12; `curl -s https://sienna.iglustar.io/reset` emits OSC 104/110/111/112). Once verified in Ghostty/kitty/iTerm2, it is a good extra line for the HN comment and `r/commandline`.

---

## 3. Show HN

> **Rewrite before posting.** HN asks people not to post generated or AI-edited text, and moderators repeat this for Show HN in particular. Treat the comment below as a fact-checked outline. Type the final version yourself, in your own words.

**Title** (78 of 80 characters)

```text
Show HN: Sienna – One warm parchment/terracotta palette compiled into 30 tools
```

**Alternative title** (72 characters). HN trims numbers it considers gratuitous, so this one leaves the count out.

```text
Show HN: Sienna – a light terminal theme generated from one palette file
```

**URL:** `https://sienna.iglustar.io`

**First comment**

```text
Hi HN,

I work in light mode during the day. The themes I tried were either pure white with saturated accents, or fine in one app and slightly different in the next. Keeping Ghostty, Neovim, tmux, lazygit, btop and Xcode on the same colors by hand did not last.

Sienna is one palette.json and a Python script that writes the configs for 30 targets from it. The background is #FAF9F5, the ink is #1a1a1a (16.5:1), and terracotta #D77757 is the one loud color.

Some details that took more work than I expected:

- Terminal.app stores each color as an archived NSColor object inside a plist. The build script writes those archives, and CI decodes them again to check them against the palette.
- The CLI only writes dedicated theme files, 7 of them, and backs up anything already there. For shared files like ~/.gitconfig it prints a snippet and leaves the rest to you. If you edit an installed theme, uninstall leaves your version alone.
- On the site you can shift hue, warmth and paper brightness, then curl a config in those colors. If a shift pushes the dark accent below 4.5:1, the code darkens it until it passes.

Known limits: there is no dark version to download, only a preview on the site. Terracotta itself is 2.99:1 on the background, so it is for borders and cursors, not text. Comments and a few syntax colors are also below AA. Three of the 30 targets (Harlequin, abtop, bat) pick the closest built-in theme because of how those tools handle colors.

To try it without installing anything: https://sienna.iglustar.io
Install: brew install eeschimosu/tap/sienna
Source (MIT): https://github.com/eeschimosu/sienna

I would like to hear which colors don't work on your display, and which tool is missing.
```

**Questions to expect**

| Question | Answer from the repo |
|---|---|
| "Isn't this the Claude palette?" | `docs/STORY.md` names Anthropic and claude.ai as the starting point for the cream and terracotta combination. Sienna is independent and not affiliated. Say so directly. |
| "Why not Solarized Light or Catppuccin Latte?" | Both are credited as inspirations. Sienna uses a paler background than Solarized Light, and one accent instead of a wide accent set. |
| "Your comments fail AA." | Yes, `#8c8c8c` is 3.19:1. It was chosen so comments recede. Ask whether they would prefer a darker comment color. |
| "Why is ANSI 15 the same as the background?" | Bright white maps to the paper color, so text printed in bright white on the default background disappears. It is a real tradeoff. Ask which tool showed it. |
| "Why a CLI for copying files?" | Backups, `--dry-run`, `status`, and an uninstall that respects edits. The curl URLs work without it. |
| "Was this written with AI?" | Answer truthfully and specifically. |

Timing and reply discipline: [`DIRECTORIES_AND_BACKLINKS.md`](DIRECTORIES_AND_BACKLINKS.md#7-hacker-news-timing-playbook).

---

## 4. Product Hunt

**Name:** `Sienna`

**Tagline** (54 of 60 characters)

```text
One warm parchment & terracotta theme for 30 dev tools
```

**Topics:** Developer Tools · Open Source · Design Tools (check which of these the submission form still offers)

**Links:** `https://sienna.iglustar.io` · `https://github.com/eeschimosu/sienna`

**Pricing:** Free

**Description** (Product Hunt's help page gives a limit of 260 characters; this is 237)

```text
Sienna is a light theme for terminals, editors and TUIs. One JSON palette generates 30 configs, from Ghostty and Neovim to Xcode and SwiftUI. Tune the shade in your browser, then install with Homebrew or curl a single file. MIT licensed.
```

**Maker comment**

```text
Hi Product Hunt,

I work in light mode during the day and wanted my terminal, editor and git tools to share the same colors. Doing that by hand meant fixing a dozen files each time I changed one shade.

Sienna keeps the colors in one JSON file and generates the rest: Ghostty, iTerm2, Terminal.app, tmux, Neovim, VS Code, Xcode, btop, lazygit and more, plus tokens for CSS, SwiftUI and Jetpack Compose.

You can try it without installing anything. The site has a sample shell, a code view that shows contrast ratios, and three sliders for changing the shade. Your version gets its own link.

The installer writes only its own theme files and backs up anything already there. For shared files such as your git config, it gives you a snippet to paste.

There is no dark version to download yet, only a preview on the site. Which tool should I add next?
```

**Gallery** (5 slides, 1270 × 760 px). Drafts are in [`launch-gallery/`](launch-gallery/README.md), in upload order. Nothing has been uploaded.

| # | File | Headline on the image | What it shows |
|---|---|---|---|
| 1 | `01-one-pigment.webp` | One pigment. Thirty screens. | Showcase plate, an illustration |
| 2 | `02-one-json-file.webp` | One JSON file, 30 configs. | `palette.json` beside the Ghostty, Neovim and Android files, `#D77757` marked |
| 3 | `03-component-playground.webp` | Change a token. See if it still reads. | Terracotta failing AA in the playground, with the suggested fix |
| 4 | `04-pigment-lab.webp` | Tune it, then share the link. | Pigment Lab on Tuscan Clay |
| 5 | `05-safe-install.webp` | Your files get a backup first. | Output of `sienna install all`, with a `backed up` line |

**Still worth capturing by hand:** a real desktop with Ghostty, Neovim and btop in Sienna. If you have it, use it as slide 1. The current slide 1 is an illustration, and no slide shows a real terminal window.

**Film:** `app/public/samples/demo.mp4`, 15 seconds. Product Hunt takes video as a YouTube link, so a person has to upload it there first.

Slide 1 is also the thumbnail people see in shares, so choose it first. Avoid dark-preview screenshots: visitors will look for a dark download that does not exist.

---

## 5. Reddit

Reddit blocked automated reading of the current rules, so **open each sidebar on the day you post**. General approach:

- Post to one subreddit per day at most, and write each post separately. Identical cross-posts get removed as spam.
- Say you made it.
- Stay for the comments for a few hours.

### 5.1 r/macapps

- **Check first:** required title tags, developer disclosure, and how pricing must be stated.
- **Attach:** one screenshot with Terminal.app, Xcode and Alfred.

**Title**

```text
[OS] Sienna: free, open-source light theme for Terminal.app, iTerm2, Xcode, Alfred, Ghostty and VS Code
```

**Body**

```text
I'm the developer. Sienna is free and MIT licensed, with no paid tier and no account.

It is a warm light theme: cream background, near-black text, one terracotta accent. The same palette is generated into native formats, so the apps match:

- Terminal.app (.terminal) and iTerm2 (.itermcolors): double-click to import
- Xcode (.xccolortheme): copy into Xcode's themes folder
- Alfred 5 appearance (custom themes in Alfred need the Powerpack)
- VS Code (.vsix), Ghostty, and a Chrome/Brave theme you load unpacked

Install with Homebrew:

brew install eeschimosu/tap/sienna
sienna list

`sienna install all` writes only Sienna's own theme files and saves a backup of anything already at that path. GUI apps are never changed for you; `sienna preview xcode` prints the import steps.

Light only for now. You can look at it in the browser first: https://sienna.iglustar.io
Source: https://github.com/eeschimosu/sienna

Is there a Mac app you'd want this for that isn't on the list?
```

### 5.2 r/commandline

- **Check first:** self-promotion rules, project flair, and any disclosure rule for AI-assisted projects.
- **Attach:** a short terminal recording of `--dry-run`, then `install`, then `status`.

**Title**

```text
sienna: a Bash CLI that installs one light theme across terminal tools without editing your dotfiles
```

**Body**

```text
I wanted Ghostty, tmux, btop, yazi and git tools on the same light palette, and I didn't want a theme installer near my ~/.gitconfig. So the CLI treats files differently:

- Dedicated theme files (7 apps): written for you. An existing file is saved once as .sienna.bak. If you edit the theme and reinstall, your edit goes to .sienna.bak.1.
- Shared configs (13 apps, including delta, fzf, lazygit and bat): never written. You get a snippet.
- uninstall compares the file with the shipped version and leaves it alone if you changed it.

Preview drops its banner and color codes when stdout isn't a terminal, so this appends clean config:

sienna preview delta >> ~/.gitconfig

It's one Bash script with no dependencies beyond standard tools. NO_COLOR is respected. `sienna install all --dry-run` shows the paths first.

brew install eeschimosu/tap/sienna

Or take a single file without the CLI:

curl -fsSL --create-dirs https://sienna.iglustar.io/i/btop -o ~/.config/btop/themes/sienna.theme

Source (MIT): https://github.com/eeschimosu/sienna

If you see an unsafe case in the install or uninstall logic, please tell me.
```

### 5.3 r/webdev

- **Check first:** project posts are limited to **Showoff Saturday**. Use that flair and post on a Saturday.
- **Attach:** a screen capture of the hue slider changing the page and the URL.

**Title**

```text
[Showoff Saturday] A theme tuner that keeps the accent readable while you drag the hue slider
```

**Body**

```text
Sienna is an open-source light theme for developer tools. The site lets you shift its hue, warmth and paper brightness, then download a config in those colors.

What I learned building it:

1. Contrast breaks quietly. With the "Roman Ochre" preset, the dark accent lands on #BF762E, which is 3.35:1 on the background. A small function lowers the lightness in 2-point steps until it passes 4.5:1, giving #9E6226 at 4.64:1. Tests run it at both slider extremes.

2. Replacing colors in a file needs a single pass. If A becomes B and a later rule turns B into C, you get the wrong color. One regex and a map fixed it. The same color also appears as hex, floats, RGB triples and plist values, depending on the app.

3. I didn't need the animation library. framer-motion was a 124.87 kB chunk (40.68 kB gzipped), mostly fading tabs. CSS keyframes do that now.

Stack: React 19, Vite 8, Tailwind v4, and Hono 4 on Cloudflare Workers.

Site: https://sienna.iglustar.io
Code (MIT): https://github.com/eeschimosu/sienna

I'd like feedback on the sliders, especially with a keyboard or a screen reader.
```

### 5.4 r/unixporn

- **Check first:** the subreddit FAQ allows only window manager or desktop environment tags in titles, so `[Theme]` is not valid. A details comment is expected.
- **Attach:** a real screenshot of your own desktop with at least two different apps visible. Website captures and mockups do not belong here.
- Fill in every `<...>` from the machine in the screenshot.

**Title**

```text
[<your WM or DE>] Warm paper and terracotta, a light setup for daytime
```

**Details comment**

```text
- OS: <distro or macOS version>
- WM/DE: <name>
- Terminal: Ghostty
- Shell: <shell>
- Editor: Neovim
- In the screenshot: btop, yazi, fastfetch
- Font: <font>
- Wallpaper: <link or source>
- Colors: Sienna. #FAF9F5 background, #1a1a1a text, #D77757 accent, #8BAF80 sage, #7A92A8 steel

I made the color scheme. It's MIT and the configs are generated from one palette file:
https://github.com/eeschimosu/sienna

Ghostty only:
curl -fsSL --create-dirs https://sienna.iglustar.io/i/ghostty -o ~/.config/ghostty/themes/sienna
Then add `theme = sienna` to your Ghostty config.

Dotfiles: <link, if public>
```

### 5.5 r/neovim

- **Check first:** colorscheme flair and self-promotion rules.
- **Attach:** Neovim screenshots with a real file open, with Tree-sitter active, plus Telescope.

**Title**

```text
Sienna: a warm light colorscheme in one Lua file, with matching tmux, Ghostty and delta themes
```

**Body**

```text
I use Neovim in daylight and wanted a light colorscheme that also matched everything around it. Sienna is a single Lua file, generated from the same palette as the tmux, Ghostty, delta, lazygit, fzf and yazi configs.

It covers Tree-sitter and LSP semantic token groups, plus GitSigns, Neo-tree, Telescope, which-key and indent-blankline. It also sets the :terminal ANSI colors.

curl -fsSL --create-dirs https://sienna.iglustar.io/i/neovim -o ~/.config/nvim/colors/sienna.lua

Then:

vim.cmd.colorscheme("sienna")

Limits:
- Light only.
- No setup() and no options.
- The repo isn't laid out as a plugin, so lazy.nvim can't load it directly yet. For now it is a file you drop in colors/.
- Comments are 3.19:1 and strings 3.84:1 on the background. If you need AA for every token, this isn't there.

Source (MIT): https://github.com/eeschimosu/sienna

Which highlight groups look wrong in your setup?
```

---

## 6. X / Twitter thread

Eight posts, each 280 characters or fewer. Post the thread from the maker's account and attach the media listed under each post.

**1/8**

```text
I made a light theme for people who work in a terminal during the day.

It's called Sienna: cream paper, dark ink, one terracotta accent. One JSON file generates the configs for 30 tools.

Free and MIT licensed.
```

Media: screenshot, 16:9. Ghostty with Neovim and btop, real windows.

**2/8**

```text
Everything starts in palette.json, 74 lines.

A Python script turns it into Ghostty, tmux, Neovim, Xcode, VS Code, SwiftUI, CSS and the rest. CI rebuilds all of it and fails if any file differs from the palette.
```

Media: still. `palette.json` on the left, the `themes/` tree on the right.

**3/8**

```text
The odd one was Terminal.app.

Each color in a .terminal file is an archived Cocoa object inside an XML plist. The build script writes those, then a check decodes all 16 ANSI colors and compares them with the original hex.
```

Media: still. The hex value, the `<data>` block, the decoded hex.

**4/8**

```text
The installer writes 7 theme files of its own and backs up anything already there.

It never edits shared files like ~/.gitconfig. You get a snippet instead:

sienna preview delta >> ~/.gitconfig
```

Media: 12-second terminal recording. `sienna install all --dry-run`, then `sienna install all`, then `sienna status`.

**5/8**

```text
You can change the shade before installing.

Three sliders set hue, warmth and paper brightness. The values go into the URL, so you can send someone your version or curl a config in those colors.
```

Media: 10-second screen capture. Drag the hue slider and keep the address bar in frame.

**6/8**

```text
Shifting hue can make text unreadable.

One preset puts the dark accent at 3.35:1. The code lowers its lightness in small steps until it passes 4.5:1. The tests run it with the sliders at both extremes.
```

Media: still. `#BF762E` at 3.35:1 next to `#9E6226` at 4.64:1.

**7/8**

```text
What it doesn't do:

- No dark version to download, only a preview on the site
- Terracotta is 2.99:1 on the paper, so it's for borders and cursors, not text
- No Zed theme yet
```

Media: 8-second capture. Drag the light/dark divider on the site.

**8/8**

```text
Try it in the browser: https://sienna.iglustar.io

Install:
brew install eeschimosu/tap/sienna

Code: https://github.com/eeschimosu/sienna

Which tool should I add next?
```

Media: none, so the link card shows.

---

## 7. App Store

Names, subtitle, description, keywords, privacy answers and review notes are in [`APP_STORE_LAUNCH_PACK.md`](APP_STORE_LAUNCH_PACK.md). This section covers what is left to do.

### 7.1 Metadata check

- [ ] Copy the fields from the App Store pack. The version there must match the build you upload. If `v1.1.1` ships first, that is `1.1.1`.
- [ ] Register the bundle ID `io.iglustar.sienna`. If it is taken, choose another one and update the Xcode project and the App Store pack.
- [ ] Review the keywords. The list contains `neovim` and `ghostty`, which are other projects' names. App Review guideline 2.3.7 restricts trademarked terms and other app names in metadata. A safer list (91 of 100 characters):
  ```text
  theme,palette,terminal,color,contrast,wcag,swiftui,editor,developer,css,design,tokens,light
  ```
- [ ] Set App Privacy to **Data Not Collected**. `PrivacyInfo.xcprivacy` already declares this.
- [ ] Open the support and privacy URLs in a private window.

### 7.2 Screenshots

| Display | Portrait size | Simulator |
|---|---|---|
| iPhone 6.9" | 1320 × 2868 px (1290 × 2796 is also accepted) | the current Pro Max |
| iPad 13" | 2064 × 2752 px | iPad Pro 13-inch |

App Store Connect scales these down for smaller devices. It takes 1 to 10 images per display size, in PNG or JPEG without transparency. Confirm the sizes on [Apple's specification page](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/) before capturing.

**iPhone 6.9"**

| # | Screen | Setup | Caption |
|---|---|---|---|
| 1 | Studio, Terminal | Burnt Sienna preset, scrolled to the top | A warm light theme, live |
| 2 | Studio, Pigment lab | Tuscan Clay preset, all three sliders visible | Tune hue, warmth and paper |
| 3 | Studio, Contrast | Burnt Sienna preset, all four ratios visible | See the contrast ratios |
| 4 | Palette | Top of the grid, "Copied" message visible | Tap a color to copy it |
| 5 | Export | Ghostty selected, full config visible | Export a ready config |
| 6 | Export, share sheet | SwiftUI selected, share sheet open | Share it with AirDrop |

**iPad 13"**

| # | Screen | Setup | Caption |
|---|---|---|---|
| 1 | Studio, Terminal | Burnt Sienna preset | A warm light theme, live |
| 2 | Studio, SwiftUI | Roman Ochre preset | Preview it as SwiftUI code |
| 3 | Palette | Full grid | Every color, with its ratio |
| 4 | Export | Neovim selected | Export a ready config |

Before capturing:

- [ ] Set a clean status bar:
  ```bash
  xcrun simctl status_bar booted override --time "9:41" --batteryState charged --batteryLevel 100 --cellularBars 4 --wifiBars 3
  ```
- [ ] Capture with `xcrun simctl io booted screenshot shot-1.png`.
- [ ] Remove transparency: `sips -s format jpeg shot-1.png --out shot-1.jpg`.
- [ ] Capture the AirDrop shot on a real device if the simulator's share sheet leaves it out. Check that no contact names are visible.

### 7.3 Archive and TestFlight

1. Open the project on a Mac:
   ```bash
   open ios/SiennaStudio/SiennaStudio.xcodeproj
   ```
2. Under **Signing & Capabilities**, select your team. The project has none set. Do not commit your team ID.
3. Check that **Version** matches the release, and increase **Build** for every upload.
4. Select **Any iOS Device (arm64)**, then **Product → Archive**.
5. In the Organizer: **Validate App**, then **Distribute App → App Store Connect → Upload**.
6. When the build finishes processing, add it to an internal TestFlight group.
7. Test on one iPhone and one iPad:
   - [ ] Airplane mode: every tab works.
   - [ ] Sliders at both extremes: text stays readable.
   - [ ] Copy and share work for every export format.
   - [ ] iPad: rotation and Split View.
   - [ ] VoiceOver: sliders and swatches announce something useful.
   - [ ] Largest Dynamic Type size: nothing is cut off.
8. For external testers, submit the build for beta review first.
9. Attach the build and screenshots, paste the review notes, and choose **manual release** so you control the date.

---

## 8. Domain flip and integrations

### 8.1 Moving to a new domain

`<new-host>` is the new domain. `<current-host>` is the one being replaced, today `sienna.iglustar.io`. The new host's DNS zone must be in the same Cloudflare account as the Worker.

`SITE_URL` controls the canonical URL in the HTML, `robots.txt`, the sitemap, OpenAPI, `llms.txt`, the MCP discovery file and the social image. **It does not create the redirect from the current host.** That needs the change in step 2.

1. **`app/cloudflare.config.ts`**: change the default and add the new host. Keep every existing entry in `domains`. A host that leaves the list stops reaching the Worker, and its redirects stop with it.
   ```ts
   const SITE_URL = (process.env.SITE_URL || "https://<new-host>").replace(/\/+$/, "");

   // inside worker:
   domains: ["<new-host>", "<current-host>", /* keep every existing legacy host */],
   ```
2. **`app/worker/index.ts`**: change `DEFAULT_SITE_URL`, and add the current host to the redirect list.
   ```ts
   const DEFAULT_SITE_URL = "https://<new-host>";
   const LEGACY_HOSTS = new Set(["<current-host>", /* keep every existing legacy host */]);
   ```
3. **Change the same default** in `app/vite.config.ts` and `app/src/lib/site.ts`. Otherwise, a later deploy without `SITE_URL` moves the canonical URL back.
4. **Update hardcoded references:**
   - [ ] `README.md` and `docs/`
   - [ ] `app/public/brand/sienna-og.webp` and `sienna-og.png`: the domain is drawn into the image, so make a new card
   - [ ] `homepage` in `Formula/sienna.rb`, here and in the tap
   - [ ] the help text in `bin/sienna`
   - [ ] `app/src/components/PrivacyPage.tsx`
   - [ ] `app/public/robots.txt` and `app/public/sitemap.xml`
   - [ ] `.github/ISSUE_TEMPLATE/config.yml`
   - [ ] redirect and host assertions in `app/tests/sienna.test.ts`, with a new case for `<current-host>`
   - [ ] the GitHub repo's homepage field
   - [ ] support, marketing and privacy URLs in App Store Connect

   Find leftovers with `git grep -n "<current-host>"`.
5. **Check, then deploy:**
   ```bash
   cd app
   pnpm run check
   SITE_URL=https://<new-host> CLOUDFLARE_ACCOUNT_ID=<your-cloudflare-account-id> pnpm run deploy
   ```

### 8.2 Checking the redirects

```bash
# GET: expect 301, same path and query on the new host
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' "https://<current-host>/i/ghostty?h=-8&w=10"

# POST: expect 308, so the method and body survive
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' -X POST "https://<current-host>/mcp"

# Published install command: expect the Ghostty theme
curl -fsSL "https://<current-host>/i/ghostty" | head -4

# Metadata: expect the new host in all three
curl -fsSL "https://<new-host>/robots.txt"
curl -fsSL "https://<new-host>/.well-known/mcp.json" | grep -o '"url":"[^"]*"'
curl -fsSL "https://<new-host>/" | grep -o '<link rel="canonical"[^>]*>'
```

- [ ] Repeat the first two commands for every older legacy host.
- [ ] Open the old host in a browser that has visited it before. The site has a service worker, so test a returning visitor too.
- [ ] Static files under `/assets`, `/fonts`, `/brand` and `/icons` skip the Worker, so they return `200` on old hosts. That is expected.
- [ ] Some MCP clients do not follow redirects. Mention the new `/mcp` URL in the release notes.
- [ ] Keep the old domains registered and in `domains`. Published `curl` commands point at them.

### 8.3 Homebrew v1.1.1

The audit fixes are on `main` but not in the `v1.1.0` tarball. They cover the uninstall behavior, numbered backups, the Ghostty path on macOS, the lazygit, lazydocker and nap paths, and several theme corrections.

1. Change `1.1.0` to `1.1.1` in every file below. `CONTRIBUTING.md` lists only the first four; `verify.py` and the tests check the others.
   - [ ] `palette.json`
   - [ ] `bin/sienna` (`VERSION`)
   - [ ] `app/package.json`
   - [ ] `mobile/package.json`
   - [ ] `mobile/app.json`
   - [ ] `app/index.html` (`softwareVersion`)
   - [ ] `ios/SiennaStudio/Info.plist` (`CFBundleShortVersionString`)
   - [ ] `project.pbxproj` (`MARKETING_VERSION`, two places)
   - [ ] `app/tests/sienna.test.ts` (two assertions)
2. Rebuild and check:
   ```bash
   python3 scripts/build-themes.py
   python3 scripts/sync-app-data.py
   python3 scripts/verify.py
   bash scripts/test-cli.sh
   (cd app && pnpm install && pnpm run check)
   ```
3. Commit, push, and wait for CI to pass.
4. Tag the release: `git tag v1.1.1 && git push origin v1.1.1`.
5. Run `./scripts/release.sh 1.1.1`. It downloads the public tarball and prints its SHA-256.
6. Put the new `url` and `sha256` in `Formula/sienna.rb`, then make the same change in `eeschimosu/homebrew-tap`. The tap copy is the one people install.
7. Check it as a user would:
   ```bash
   brew update && brew upgrade sienna
   brew style eeschimosu/tap/sienna
   brew test eeschimosu/tap/sienna
   sienna version   # sienna 1.1.1
   ```
8. Publish GitHub release notes that mention the uninstall bug in plain words.
9. Deploy the site so `/api/health` reports the same version.

### 8.4 Ghostty, through iTerm2-Color-Schemes

Ghostty takes its built-in themes from `mbadolato/iTerm2-Color-Schemes` and updates them weekly. One accepted pull request covers both.

- [ ] Add `themes/iterm2/Sienna.itermcolors` as `schemes/Sienna.itermcolors`.
- [ ] From the root of that repo, run `python3 tools/gen.py -s "Sienna"`.
- [ ] **Compare the generated ANSI 15 with ours.** Their script may adjust colors below 1.75:1 against the background. Ours equals the background, so expect a change. Decide whether you accept it.
- [ ] Generate the screenshot, add the `licenses.yml` entry, and update `README.md` and `CREDITS.md`.
- [ ] After the merge, look for it in a newer Ghostty build with `ghostty +list-themes`.

Draft pull request: [`DIRECTORIES_AND_BACKLINKS.md`](DIRECTORIES_AND_BACKLINKS.md#81-ghostty).

### 8.5 VS Code Marketplace and Open VSX

`themes/vscode/sienna-theme.vsix` installs fine by hand, but its listing page would be nearly empty. It contains no README, icon, license file or `repository` field.

- [ ] Add those four to the generator in `scripts/build-themes.py`, rebuild, and run `verify.py`.
- [ ] Create the `eeschimosu` publisher on the Marketplace. The name must match `publisher` in the extension's `package.json`.
- [ ] Install the built file locally and look at it: `code --install-extension themes/vscode/sienna-theme.vsix`.
- [ ] Publish to the Marketplace:
  ```bash
  npx @vscode/vsce login eeschimosu
  npx @vscode/vsce publish --packagePath themes/vscode/sienna-theme.vsix
  ```
- [ ] Publish to Open VSX, which VSCodium and several other editors use:
  ```bash
  npx ovsx create-namespace eeschimosu -p "$OVSX_PAT"
  npx ovsx publish themes/vscode/sienna-theme.vsix -p "$OVSX_PAT"
  ```
- [ ] Keep tokens out of the repo and out of shell history.

### 8.6 Neovim lists

- [ ] **Make the repo installable first.** Plugin managers look for `colors/sienna.lua` at the root of a repo. Ours is at `themes/neovim/sienna.lua`. Either generate a root-level copy or publish a small `sienna.nvim` repo from CI.
- [ ] Test it with lazy.nvim on a clean config.
- [ ] Then submit to `rockerBOO/awesome-neovim`, which prefers projects at least a week old, and check whether Dotfyle picks it up.

### 8.7 Xcode Cloud

- [ ] Confirm that `ci_scripts` is committed at `ios/SiennaStudio/ci_scripts/`, next to `SiennaStudio.xcodeproj`. Apple requires that location. Commits up to `5bce88a` have it at `ios/ci_scripts`, where Xcode Cloud will not find it.
- [ ] Create a workflow for the shared `SiennaStudio` scheme that starts on version tags and archives for TestFlight (internal testing).
- [ ] In the first build log, confirm that `ci_post_clone.sh` ran and that `verify.py` printed `OK`.
- [ ] Limit the workflow's file conditions to `ios/`, `palette.json` and `scripts/`.

### 8.8 Suggested order

| When | What |
|---|---|
| Before launch | `v1.1.1`, repo description, clean-machine install test |
| Launch day | Show HN |
| Days 2 to 7 | X thread, r/commandline, r/macapps, r/webdev on Saturday |
| Week 2 | iTerm2-Color-Schemes, VS Code and Open VSX, r/unixporn |
| Week 3 | Product Hunt, r/neovim (after the plugin layout works), awesome-neovim |
| When ready | App Store |

If you plan to change the domain, do it before launch. Every link posted afterwards depends on the redirect.
