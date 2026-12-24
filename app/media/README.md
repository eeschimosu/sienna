# Film and gallery source

Builds `app/public/samples/demo.mp4`, its poster, and `docs/launch-gallery/`. None of this ships with the site.

- `film.tsx`: the 15 second film. Every frame is a function of time, and the components and contrast ratios come from `src/`.
- `soundtrack.py`: the score, made from sine waves and noise with the Python standard library. It shares the film's 96 BPM grid.
- `slides.tsx`: the five gallery slides.

## Rebuild

Needs `ffmpeg`, `cwebp`, Python 3, a Chromium binary and `playwright-core`, which is not a dependency of the app. Takes about a minute.

```bash
mkdir -p /tmp/capture && npm install --prefix /tmp/capture playwright-core
CHROME=/path/to/chrome PLAYWRIGHT_FROM=/tmp/capture/ bash app/media/build.sh
```

For single frames, start `pnpm exec vite --config media/vite.config.ts` in `app/`, then run `node media/render.mjs /tmp/stills --stills 1.5,5.5,12` with the same two variables.
