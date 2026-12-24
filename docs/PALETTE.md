# Sienna palette reference

The complete color reference. Every per-app config in this repo derives
from these values.

## Surfaces

| Role            | Hex       | RGB                | Used for                                      |
|-----------------|-----------|--------------------|-----------------------------------------------|
| Background      | `#FAF9F5` | rgb(250, 249, 245) | Window background, default surface             |
| Bg subtle       | `#F3F0E8` | rgb(243, 240, 232) | Recessed panels, cards, subtle fills           |
| Bg elevated     | `#FFFFFF` | rgb(255, 255, 255) | Elevated sheets and button label ink           |
| Foreground      | `#1a1a1a` | rgb(26, 26, 26)    | Body text, default ink                         |
| Fg secondary    | `#2c2c2c` | rgb(44, 44, 44)    | Secondary text, identifiers                    |
| Selection       | `#E0DDD5` | rgb(224, 221, 213) | Selected text/row background                   |
| Border          | `#d5d0c8` | rgb(213, 208, 200) | Inactive panel borders                         |
| Inactive        | `#b0a99e` | rgb(176, 169, 158) | Muted/dimmed chrome                            |
| Meter bg        | `#E8C4A8` | rgb(232, 196, 168) | Progress-bar troughs (light terracotta)        |
| Indent          | `#EDEAE2` | rgb(237, 234, 226) | Editor indent guides                           |

## Accent ladder

| Role            | Hex       | Used for                                                 |
|-----------------|-----------|----------------------------------------------------------|
| **Accent**      | `#D77757` | THE color: active borders, focused elements, branch names |
| Accent hover    | `#C06040` | Hover/active state                                        |
| Accent dark     | `#B85535` | Pressed state, dark sienna accents                        |
| Cursor          | `#D97757` | Terminal cursor (~accent, slightly warmer)                |
| Light accent    | `#E8C4A8` | Subtle highlights, cherry-picked commits                  |
| Warm accent     | `#E8A87C` | Soft terracotta highlight                                 |

## Complementary palette

| Role            | Hex       | Notes                                |
|-----------------|-----------|--------------------------------------|
| Golden          | `#D4A276` | Warm gold; secondary accent          |
| Caramel         | `#C08B5C` | Deep golden; tertiary accent         |
| Sage            | `#8BAF80` | Cool complement (green family)        |
| Sage dark       | `#6E9A62` | Deep sage; success indicators         |
| Sage light      | `#A8C4A0` | Subtle success states                 |
| Steel           | `#7A92A8` | Cool complement (blue family)         |
| Steel dark      | `#5A7490` | Deep steel; info/secondary text       |
| Steel light     | `#A0B0C0` | Subtle info states                    |
| Warm mid        | `#c2bab0` | Mid warm gray for dividers            |

## Syntax / status

| Role       | Hex       | Used in                              |
|------------|-----------|--------------------------------------|
| Comment    | `#8c8c8c` | Code comments (italic by convention)  |
| String     | `#4a8c5c` | String literals; git additions        |
| Keyword    | `#7c5cc4` | Keywords, storage                     |
| Function   | `#3d7ab5` | Function names; info/links            |
| Type       | `#b5873d` | Types, classes, interfaces            |
| Number     | `#C15F3C` | Numeric constants                     |
| Variable   | `#2c2c2c` | Variables, identifiers                |
| Error      | `#c44d4d` | Errors, deletions, destructive ops    |
| Warning    | `#c9984a` | Warnings                              |
| Info       | `#3d7ab5` | Info messages, links                  |
| Added      | `#4a8c5c` | Git additions                         |
| Diff add   | `#d4eedb` | Pastel diff addition background       |
| Diff add+  | `#a8d8b5` | Emphasized diff addition background   |
| Diff del   | `#f7d4d4` | Pastel diff deletion background       |
| Diff del+  | `#efafaf` | Emphasized diff deletion background   |
| Diff chg   | `#e8e4d0` | Pastel diff change background         |

## ANSI 0–15 (terminal palette)

This is the palette Ghostty / iTerm2 / Terminal.app set in the OS terminal.
Any TUI that uses standard ANSI colors inherits this for free.

| Slot | Hex       | Sienna role           |
|------|-----------|-----------------------|
| 0    | `#1a1a1a` | black / ink            |
| 1    | `#c44d4d` | red / error            |
| 2    | `#4a8c5c` | green / string         |
| 3    | `#c9984a` | yellow / warning       |
| 4    | `#3d7ab5` | blue / function        |
| 5    | `#7c5cc4` | magenta / keyword      |
| 6    | `#5A7490` | cyan / steel dark      |
| 7    | `#2c2c2c` | white (low-intensity)  |
| 8    | `#8c8c8c` | bright black / comment |
| 9    | `#D77757` | bright red / TERRACOTTA |
| 10   | `#6E9A62` | bright green / sage dark |
| 11   | `#b5873d` | bright yellow / gold   |
| 12   | `#7A92A8` | bright blue / steel    |
| 13   | `#B85535` | bright magenta / sienna |
| 14   | `#8BAF80` | bright cyan / sage     |
| 15   | `#FAF9F5` | bright white / cream   |

## Design rules

1. **One accent.** `#D77757` is the only color that should ever be louder
   than the body text. Don't introduce a second saturated color "for variety."
2. **Warm grays, not cool grays.** Borders and inactive elements use
   `#d5d0c8` / `#b0a99e` — never pure gray. Cool gray on cream reads as dirty.
3. **Diffs are pastel.** `+`/`-` lines use desaturated green/red so a long
   diff doesn't strobe the eye.
4. **Saturation falls with brightness.** The brighter a color, the lower its
   saturation. `#FAF9F5` (very bright) is almost-neutral; `#B85535`
   (darker accent) is the most saturated.
