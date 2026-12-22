#!/usr/bin/env bash
# Safe release helper for homebrew-sienna.
# Ensures themes are freshly built & verified, tags the release, and hashes the real
# tarball (failing fast on HTTP 404/401 so a 404 body is NEVER hashed into Formula/sienna.rb).
set -euo pipefail

VER="${1:-}"
if [[ -z "$VER" || ! "$VER" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "usage: ./scripts/release.sh <X.Y.Z>" >&2
  exit 1
fi

python3 scripts/build-themes.py
python3 scripts/verify.py

TAG="v$VER"
URL="https://github.com/eeschimosu/homebrew-sienna/archive/refs/tags/${TAG}.tar.gz"

echo "Checking tarball at $URL ..."
TMP="$(mktemp)"
trap 'rm -f "$TMP"' EXIT

if ! curl -fsSL "$URL" -o "$TMP"; then
  echo "error: failed to fetch $URL (is tag $TAG pushed and the repo public?)." >&2
  exit 1
fi

SHA="$(shasum -a 256 "$TMP" | awk '{print $1}')"
echo "Verified real tarball sha256: $SHA"
echo "Update Formula/sienna.rb url -> $URL and sha256 -> $SHA"
