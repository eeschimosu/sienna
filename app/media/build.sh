#!/usr/bin/env bash
# Rebuilds the playground film, its poster and the gallery slides. See media/README.md for setup.
set -euo pipefail
cd "$(dirname "$0")/.."
work="$(mktemp -d)"
trap 'kill "${vite:-0}" 2>/dev/null || true; rm -rf "$work"' EXIT

pnpm exec vite --config media/vite.config.ts >"$work/vite.log" 2>&1 &
vite=$!
until curl -sf -o /dev/null http://localhost:5199/media/film.html; do sleep 0.3; done

python3 media/soundtrack.py "$work/score.wav"
node media/render.mjs "$work/frames"
node media/render.mjs "$work/poster" --stills 5.5
node media/slides.mjs "$work/slides"

mkdir -p public/samples ../docs/launch-gallery
ffmpeg -y -loglevel error -framerate 60 -i "$work/frames/%04d.png" -i "$work/score.wav" \
  -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -c:v libx264 -preset veryslow -crf 17 -profile:v high -level 4.2 -g 120 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -af "aecho=0.9:0.5:61|97|143:0.16|0.11|0.07,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000" \
  -c:a aac -b:a 160k -t 15 -map_metadata -1 -movflags +faststart public/samples/demo.mp4
ffmpeg -y -loglevel error -i "$work"/poster/*.png -vf scale=1600:-1:flags=lanczos "$work/poster.png"
cwebp -quiet -q 86 "$work/poster.png" -o public/samples/demo-poster.webp

n=0
for name in one-pigment one-json-file component-playground pigment-lab safe-install; do
  n=$((n + 1))
  ffmpeg -y -loglevel error -i "$work/slides/slide-$n.png" -vf scale=1270:760:flags=lanczos "$work/$n.png"
  cwebp -quiet -q 90 -sharp_yuv "$work/$n.png" -o "../docs/launch-gallery/0$n-$name.webp"
done
