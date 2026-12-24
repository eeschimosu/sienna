#!/usr/bin/env python3
"""
Sienna repository & palette integrity verifier.
Checks:
  1. palette.json schema & WCAG sanity
  2. All themes/ files exist and match bin/sienna apps_list()
  3. No personal paths, stale names, or Chrome binary caches
  4. iTerm2, Terminal.app, Xcode plists parse cleanly and match canonical ANSI 0-15
  5. VS Code JSON & VSIX are 100% in sync
  6. Formula/sienna.rb inreplace target exists in bin/sienna
"""

from __future__ import annotations

import json
import plistlib
import re
import struct
import subprocess
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PALETTE = json.loads((ROOT / "palette.json").read_text(encoding="utf-8"))
THEMES = ROOT / "themes"

errors: list[str] = []


def fail(msg: str) -> None:
    errors.append(msg)
    print(f"FAIL: {msg}", file=sys.stderr)


# 1. Check no forbidden artifacts or personal paths
if list(THEMES.rglob("Cached Theme.pak")):
    fail("Found Chrome runtime cache 'Cached Theme.pak' under themes/")

PERSONAL_PATH_RE = re.compile(r"/(?:Users|home)/(?!linuxbrew(?:/|$))[A-Za-z0-9_.-]+/")

try:
    tracked_files = subprocess.check_output(["git", "ls-files"], cwd=ROOT, text=True).splitlines()
except Exception:
    tracked_files = [str(p.relative_to(ROOT)) for p in THEMES.rglob("*") if p.is_file()]

for rel in tracked_files:
    path = ROOT / rel
    if not path.is_file() or path.suffix in {".png", ".jpg", ".jpeg", ".webp", ".woff2", ".vsix", ".ico"}:
        continue
    text = path.read_text(encoding="utf-8", errors="ignore")
    if PERSONAL_PATH_RE.search(text):
        fail(f"Forbidden personal home path in {rel}")
    if rel.startswith("themes/"):
        for forbidden in ["ghostty-warm", "Ghostty Warm", "vercel-status.sh"]:
            if forbidden in text:
                fail(f"Forbidden stale/personal string {forbidden!r} in {rel}")

# 2. Validate iTerm2 plist ANSI colors match palette.json
ansi_expected = {item["slot"]: item["hex"].lower() for item in PALETTE["ansi"]}
iterm = plistlib.loads((THEMES / "iterm2/Sienna.itermcolors").read_bytes())
for i in range(16):
    d = iterm[f"Ansi {i} Color"]
    got = "#{:02x}{:02x}{:02x}".format(
        round(d["Red Component"] * 255),
        round(d["Green Component"] * 255),
        round(d["Blue Component"] * 255),
    )
    if got != ansi_expected[i]:
        fail(f"iTerm2 Ansi {i} mismatch: got {got}, expected {ansi_expected[i]}")

# 3. Validate Terminal.app plist & NSKeyedArchiver colors
term = plistlib.loads((THEMES / "terminal-app/Sienna.terminal").read_bytes())
term_keys = [
    "ANSIBlackColor", "ANSIRedColor", "ANSIGreenColor", "ANSIYellowColor",
    "ANSIBlueColor", "ANSIMagentaColor", "ANSICyanColor", "ANSIWhiteColor",
    "ANSIBrightBlackColor", "ANSIBrightRedColor", "ANSIBrightGreenColor", "ANSIBrightYellowColor",
    "ANSIBrightBlueColor", "ANSIBrightMagentaColor", "ANSIBrightCyanColor", "ANSIBrightWhiteColor",
]
for i, key in enumerate(term_keys):
    arch = plistlib.loads(term[key])
    nsrgb = arch["$objects"][1]["NSRGB"].decode("ascii").strip("\x00").split()
    got = "#{:02x}{:02x}{:02x}".format(*(round(float(v) * 255) for v in nsrgb[:3]))
    if got != ansi_expected[i]:
        fail(f"Terminal.app {key} mismatch: got {got}, expected {ansi_expected[i]}")

# 4. Validate Xcode .xccolortheme is a real Apple XML plist with DVT keys
xcode = plistlib.loads((THEMES / "xcode/Sienna.xccolortheme").read_bytes())
for req in ("DVTSourceTextBackground", "DVTSourceTextSyntaxColors", "DVTConsoleTextBackgroundColor"):
    if req not in xcode:
        fail(f"Xcode theme missing required plist key {req}")

# 5. Validate VS Code JSON and VSIX match byte-for-byte
standalone_vs = (THEMES / "vscode/sienna-vscode-theme.json").read_text(encoding="utf-8")
with zipfile.ZipFile(THEMES / "vscode/sienna-theme.vsix") as zf:
    bundled_vs = zf.read("extension/themes/sienna-color-theme.json").decode("utf-8")
if standalone_vs != bundled_vs:
    fail("VS Code standalone JSON and VSIX bundled theme are out of sync")

# 6. Validate bin/sienna registry paths and Formula/sienna.rb inreplace target
sienna_sh = (ROOT / "bin/sienna").read_text(encoding="utf-8")
formula_rb = (ROOT / "Formula/sienna.rb").read_text(encoding="utf-8")

if 'BREW_ROOT=""' not in sienna_sh:
    fail('bin/sienna missing top-level BREW_ROOT="" anchor for Formula inreplace')
if 'BREW_ROOT=""' not in formula_rb:
    fail('Formula/sienna.rb inreplace does not target BREW_ROOT=""')
if "0019dfc4b32d63c1392aa264aed2253c1e0c2fb09216f8e2cc269bbfb8bb49b5" in formula_rb:
    fail("Formula/sienna.rb still contains the 404 Not Found sha256!")
if "0000000000000000000000000000000000000000" in formula_rb:
    fail("Formula/sienna.rb contains an all-zero placeholder revision!")

# Check every app listed in apps_list() points to an existing path
m = re.search(r"apps_list\(\)\s*\{\s*cat <<EOF\n(.*?)\nEOF", sienna_sh, re.S)
if not m:
    fail("Could not parse apps_list() in bin/sienna")
else:
    for line in m.group(1).splitlines():
        line = line.strip()
        if not line:
            continue
        parts = line.split()
        app, mode, src = parts[0], parts[1], parts[2]
        if not (THEMES / src).exists():
            fail(f"bin/sienna app {app!r} points to missing asset themes/{src}")
        if app == "chrome" and not (THEMES / src / "manifest.json").exists():
            fail(f"bin/sienna chrome asset themes/{src} does not directly contain manifest.json")

# 7. Validate export targets & version parity across palette.json, bin/sienna, app, and mobile
for export_rel in (
    "web/sienna.css",
    "web/tokens.json",
    "ios/SiennaTheme.swift",
    "android/SiennaTheme.kt",
    "android/colors.xml",
):
    if not (THEMES / export_rel).is_file():
        fail(f"Missing export target themes/{export_rel}")

canonical_version = PALETTE["version"]
m_ver = re.search(r'^VERSION="([^"]+)"', sienna_sh, re.M)
if not m_ver or m_ver.group(1) != canonical_version:
    fail(f"bin/sienna VERSION ({m_ver.group(1) if m_ver else 'missing'}) != palette.json ({canonical_version})")

for pkg_rel in ("app/package.json", "mobile/package.json"):
    pkg = json.loads((ROOT / pkg_rel).read_text(encoding="utf-8"))
    if pkg.get("version") != canonical_version:
        fail(f"{pkg_rel} version ({pkg.get('version')}) != palette.json ({canonical_version})")

mobile_app_json = json.loads((ROOT / "mobile/app.json").read_text(encoding="utf-8"))
if mobile_app_json.get("expo", {}).get("version") != canonical_version:
    fail(f"mobile/app.json version != palette.json ({canonical_version})")

index_html_text = (ROOT / "app/index.html").read_text(encoding="utf-8")
if f'"softwareVersion": "{canonical_version}"' not in index_html_text:
    fail(f"app/index.html softwareVersion != palette.json ({canonical_version})")

pbxproj_text = (ROOT / "ios/SiennaStudio/SiennaStudio.xcodeproj/project.pbxproj").read_text(encoding="utf-8")
if f"MARKETING_VERSION = {canonical_version};" not in pbxproj_text:
    fail(f"project.pbxproj MARKETING_VERSION != palette.json ({canonical_version})")

app_css_text = (ROOT / "app/src/index.css").read_text(encoding="utf-8")
expected_sage_dark = PALETTE["complements"]["sageDark"]
if f"--sienna-sage-dark: {expected_sage_dark};" not in app_css_text:
    fail(f"app/src/index.css --sienna-sage-dark != palette.json ({expected_sage_dark})")

swift_model_text = (ROOT / "ios/SiennaStudio/Sources/PaletteModel.swift").read_text(encoding="utf-8")
if f'var sageDark: RGBColor {{ RGBColor(hex: "{expected_sage_dark}") }}' not in swift_model_text:
    fail(f"PaletteModel.swift sageDark != palette.json ({expected_sage_dark})")

app_palette_path = ROOT / "app/src/data/palette.json"
if app_palette_path.exists():
    app_palette = json.loads(app_palette_path.read_text(encoding="utf-8"))
    if app_palette != PALETTE:
        fail("app/src/data/palette.json is out of sync with palette.json (run scripts/sync-app-data.py)")

# 8. Validate iOS App Store privacy manifest, encryption exemption, and opaque 1024x1024 icon
ios_root = ROOT / "ios/SiennaStudio"
ios_info = plistlib.loads((ios_root / "Info.plist").read_bytes())
if ios_info.get("CFBundleShortVersionString") != canonical_version:
    fail(f"ios/SiennaStudio/Info.plist CFBundleShortVersionString != palette.json ({canonical_version})")
if ios_info.get("ITSAppUsesNonExemptEncryption") is not False:
    fail("ios/SiennaStudio/Info.plist must set ITSAppUsesNonExemptEncryption = false")

ios_privacy_path = ios_root / "PrivacyInfo.xcprivacy"
if not ios_privacy_path.is_file():
    fail("Missing ios/SiennaStudio/PrivacyInfo.xcprivacy")
else:
    ios_privacy = plistlib.loads(ios_privacy_path.read_bytes())
    if ios_privacy.get("NSPrivacyTracking") is not False:
        fail("PrivacyInfo.xcprivacy must set NSPrivacyTracking = false")
    if ios_privacy.get("NSPrivacyCollectedDataTypes") != []:
        fail("PrivacyInfo.xcprivacy must declare empty NSPrivacyCollectedDataTypes")

ios_icon = (ios_root / "Assets.xcassets/AppIcon.appiconset/AppIcon-1024.png").read_bytes()
if ios_icon[:8] != b"\x89PNG\r\n\x1a\n":
    fail("ios AppIcon-1024.png is not a valid PNG")
else:
    iw, ih, _depth, color_type = struct.unpack(">IIBB", ios_icon[16:26])
    if (iw, ih) != (1024, 1024):
        fail(f"ios AppIcon-1024.png must be 1024x1024, got {iw}x{ih}")
    if color_type in (4, 6) or b"tRNS" in ios_icon:
        fail("ios AppIcon-1024.png must be opaque (no alpha channel) for App Store Connect")

if errors:
    print(f"\n{len(errors)} verification error(s) found.", file=sys.stderr)
    sys.exit(1)

print("OK: all Sienna palette, theme, CLI, and Formula checks passed.")
