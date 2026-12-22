# The Sienna story

## Where the name comes from

**Burnt sienna** is one of the oldest pigments humans have used — iron-oxide
clay first fired in the hills around Siena, Italy, sometime in the 14th
century. Painters reached for it whenever they wanted earth: brick, terracotta
roof tile, weathered wood, the warm side of a face lit by an oil lamp.

The hex value `#D77757` is roughly where that pigment lands on a calibrated
display — slightly more orange than rust, warmer than coral, with enough
saturation to read as an accent on a near-white background but not so much
that it shouts.

The companion background, `#FAF9F5`, is the color of sun-bleached parchment:
a cream that's warmer than `#FFFFFF` but never reads as yellow, so it
disappears behind whatever you're working on instead of competing with it.

Together they give you a workspace that feels like a *room*, not a screen.

## Why a custom theme

Most "light" terminal themes are too cold. They're built around pure white
backgrounds and saturated primary-color accents — fine for short bursts of
reading, exhausting after eight hours.

Sienna is a coordinated palette built from one rule:

> The accent should be the warmest thing on the screen, the background should
> be the warmest white that doesn't look yellow, and nothing else should be
> louder than the accent.

That rule cascades through every choice:

- **Selection** is a barely-perceptible warm beige (`#E0DDD5`) — present
  enough to find your cursor, quiet enough to disappear when you're not
  looking for it.
- **Borders** are warm gray (`#d5d0c8`), not the cold neutral grays most
  themes use. The eye reads them as part of the parchment instead of as a
  separate layer.
- **Sage** (`#8BAF80`) and **steel** (`#7A92A8`) are the two cool
  complements — used sparingly, always desaturated, so they balance the
  warmth without ever drawing attention from the accent.
- **ANSI red** (`#c44d4d`) is muted because saturated red on cream is
  visually painful. Errors and deletions still register; they just don't
  yell.

## Why this exists as a tap

Theme stickers come and go. The pain isn't picking a theme — it's keeping
*twenty* config files in sync when you tweak one color or add one app.

Sienna is a single source of truth: the palette is defined once, the
per-app configs are generated from it, and `brew install sienna` applies
the whole stack to a fresh machine in under a minute.

If you change `#D77757` here, every app changes the next time you reinstall.

## What Sienna is *not*

- **Not a dark theme.** Sienna only ships a light variant. A dark variant
  ("nocturne sienna"?) is plausible but separate.
- **Not a brand kit.** The Sienna palette overlaps with the Anthropic accent
  by coincidence — both reach for the same warm terracotta — but Sienna is
  a personal workstation theme, not affiliated.
- **Not opinionated about fonts.** Sienna is a color palette only. Pair it
  with whatever monospace you like; SF Mono and Berkeley Mono both look
  great.

## Inspirations

- **Solarized Light** (Ethan Schoonover) — for the discipline of a small,
  intentional palette mapped consistently across apps.
- **Catppuccin Latte** — for showing that "warm light" can be a serious
  developer theme and not just a novelty.
- The **Anthropic** brand and **claude.ai** color choices — for the cream
  background and terracotta accent combination that started this whole thing.
- Old Italian art books printed on cream stock with terracotta plate captions.
