#!/bin/sh
# Xcode Cloud post-clone hook: regenerates Sienna themes and verifies palette integrity.
set -euo pipefail

cd "$CI_PRIMARY_REPOSITORY_PATH"
python3 scripts/build-themes.py
python3 scripts/verify.py
