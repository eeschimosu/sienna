#!/usr/bin/env bash
# Safe release tarball hash helper for eeschimosu/sienna.
# Ensures themes are freshly built & verified, checks version parity against palette.json,
# and hashes the real published tag tarball (failing fast on HTTP 404/401 so a 404 body is NEVER hashed).
set -euo pipefail

VER="${1:-}"
if [[ -z "$VER" || ! "$VER" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "usage: ./scripts/release.sh <X.Y.Z>" >&2
  exit 1
fi

PALETTE_VER="$(python3 -c 'import json; print(json.load(open("palette.json"))["version"])')"
if [[ "$VER" != "$PALETTE_VER" ]]; then
  echo "error: requested version $VER != palette.json version $PALETTE_VER" >&2
  exit 1
fi

python3 scripts/build-themes.py
python3 scripts/verify.py

TAG="v$VER"
URL="https://github.com/eeschimosu/sienna/archive/refs/tags/${TAG}.tar.gz"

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
