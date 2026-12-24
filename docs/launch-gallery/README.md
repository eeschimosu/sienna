# Launch gallery

Drafts for Product Hunt and a Show HN follow-up. 1270x760 WebP. Nothing here has been posted.

| File | Alt text |
|---|---|
| `01-one-pigment.webp` | One pigment. Thirty screens. Plaster blocks around a terracotta arch |
| `02-one-json-file.webp` | palette.json beside the Ghostty, Neovim and Android files it generates, with #D77757 marked in each |
| `03-component-playground.webp` | Playground buttons in terracotta. Accent on panel reads 3.1:1, below AA, and the page offers dark sienna |
| `04-pigment-lab.webp` | Pigment Lab set to Tuscan Clay: 432 lines changed in 25 of 30 files |
| `05-safe-install.webp` | sienna install all backs up an existing Ghostty theme, then installs its own files |

## What is real

- Slide 1 is an illustration made with Gemini, the same plate the site uses.
- Slide 2 reads the generated files. Slides 3 and 4 render the site's own components, laid out for the slide.
- Slide 5 is output copied from a run in an empty home that already had a Ghostty theme file. The home path is shown as `~`, and the lines after Neovim are left out.

If Product Hunt rejects WebP, convert a file with `dwebp 01-one-pigment.webp -o 01-one-pigment.png`.

Rebuild after changing the palette, the playground or the Pigment Lab: see [`app/media`](../../app/media/README.md). The slide 5 text is pasted into `slides.tsx`, so update it by hand if the CLI output changes.
