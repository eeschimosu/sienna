# Sienna Studio — App Store Launch Pack (iOS / iPadOS)

> Release metadata, privacy declarations, and pre-submission checklist for `ios/SiennaStudio` (`SiennaStudio.xcodeproj`, Swift 6 / SwiftUI, iOS 18+).

---

## 1. App Store Connect Metadata

| Field | Value | Limit / Count |
|---|---|---|
| **App Name** | `Sienna Studio` | 13 / 30 chars |
| **Subtitle** | `Warm Light Theme & Color Lab` | 28 / 30 chars |
| **Primary Category** | Developer Tools | — |
| **Secondary Category** | Graphics & Design | — |
| **Bundle ID** | `io.iglustar.sienna` | — |
| **Version** | `1.1.1` (Build `1`) | — |
| **Price** | Free (Open Source, MIT) | — |
| **Support URL** | `https://github.com/eeschimosu/sienna/issues` | — |
| **Marketing URL** | `https://sienna.iglustar.io` | — |
| **Privacy Policy URL** | `https://sienna.iglustar.io/privacy` | — |
| **Age Rating** | `4+` (No objectionable content) | — |

### Keywords (99 / 100 chars)

```text
theme,palette,terminal,color,contrast,wcag,swiftui,neovim,ghostty,developer,css,design,tokens,light
```

### Promotional Text (145 / 170 chars)

```text
Tune warm parchment and burnt terracotta live, check WCAG contrast, and export ready-to-use configs for Ghostty, Neovim, tmux, SwiftUI, and CSS.
```

### Description

```text
Sienna Studio is the companion app for Sienna — a warm, sunlit light theme built around sun-bleached parchment (#FAF9F5), deep charcoal ink (#1a1a1a, 16.5:1 WCAG AAA), and burnt terracotta (#D77757).

Designed for developers and designers who spend eight hours a day in terminals and editors, Sienna replaces harsh pure-white backgrounds and cold grays with calm mineral surfaces and disciplined contrast.

WHAT YOU CAN DO IN SIENNA STUDIO

• Live Studio Preview
  Switch between a live Terminal preview, native SwiftUI code preview, and WCAG Contrast audit card — all reacting in real time as you adjust the pigment.

• Pigment Lab
  Shift terracotta hue, pigment saturation, and parchment brightness with tactile sliders and curated mineral presets (Burnt Sienna, Tuscan Clay, Sun-Bleached Linen, Roman Ochre).

• Core Palette & ANSI 0–15 Swatches
  Inspect 16 core surface, accent, complement, and syntax swatches alongside the full ANSI 0–15 terminal palette. Tap any swatch to copy its exact hex value with haptic feedback.

• Instant Export & AirDrop
  Generate ready-to-use color configs for Ghostty, SwiftUI, Neovim, Web CSS, and tmux, then copy to clipboard or share directly via AirDrop and the iOS share sheet.

• Offline & Private by Design
  No accounts, no sign-in, no tracking, no analytics, and zero network requests. Everything runs locally on your iPhone or iPad.

Open-source under the MIT License: https://github.com/eeschimosu/sienna
Interactive web studio & CLI tap: https://sienna.iglustar.io
```

---

## 2. App Privacy Nutrition Label

- **App Privacy Choice:** **No, we do not collect data from this app** (`Data Not Collected`)
- **Tracking (`NSPrivacyTracking`):** `false`
- **Tracking Domains (`NSPrivacyTrackingDomains`):** `[]`
- **Collected Data Types (`NSPrivacyCollectedDataTypes`):** `[]`
- **Required Reason APIs (`NSPrivacyAccessedAPITypes`):** `[]` (no `UserDefaults`, file timestamp, disk space, or boot-time APIs used)
- **Bundled Privacy Manifest:** [`ios/SiennaStudio/PrivacyInfo.xcprivacy`](../ios/SiennaStudio/PrivacyInfo.xcprivacy) (included in `PBXResourcesBuildPhase` of `SiennaStudio.xcodeproj`)
- **Export Compliance (`ITSAppUsesNonExemptEncryption`):** `false` in [`ios/SiennaStudio/Info.plist`](../ios/SiennaStudio/Info.plist)

---

## 3. App Review Notes

```text
Sienna Studio is a free, open-source developer color palette studio and theme exporter.

• No login or account required: the app opens directly into the Studio tab and works 100% offline with zero network calls.
• Encryption: ITSAppUsesNonExemptEncryption is set to false. The app does not implement or call custom cryptography.
• Privacy: Data Not Collected. PrivacyInfo.xcprivacy is bundled in the app target declaring zero tracking and zero collected data types.

Suggested review walkthrough:
1. Studio tab: switch between Terminal, SwiftUI, and Contrast segments; drag the Pigment Lab sliders (Hue, Warmth, Paper) or pick a preset to observe live color and WCAG contrast updates.
2. Palette tab: tap any color swatch to copy its hex value (confirmation toast appears).
3. Export tab: pick a target format (e.g. Ghostty, Neovim, SwiftUI, CSS) and tap Copy or Share to verify local snippet export.
```

---

## 4. Technical Pre-Submission Checklist

- [x] In-app **About & Privacy** sheet (`info.circle` toolbar button) links directly to `https://sienna.iglustar.io/privacy` and GitHub Issues (Guideline 5.1.1(i) & 1.5)
- [x] No competing mobile platform names inside the iOS app or App Store metadata (Guideline 2.3.10)
- [x] `ios/SiennaStudio/ci_scripts/ci_post_clone.sh` placed beside `SiennaStudio.xcodeproj` for Xcode Cloud
- [x] `ios/SiennaStudio/PrivacyInfo.xcprivacy` added and wired into `SiennaStudio.xcodeproj` Resources build phase
- [x] `ITSAppUsesNonExemptEncryption = false` set in `ios/SiennaStudio/Info.plist`
- [x] `UISupportedInterfaceOrientations~ipad` includes all 4 orientations for iPad multitasking compliance
- [x] `AppIcon-1024.png` verified `1024×1024`, 8-bit RGB, **opaque (no alpha channel)** via `scripts/verify.py`
- [x] Live Privacy Policy published at `https://sienna.iglustar.io/privacy` (`200 OK`)
- [ ] Archive & upload via Xcode 26+ / Xcode Cloud on macOS (`Product → Archive`, set Apple Developer Team signing)
- [ ] Capture iPhone 6.9" and iPad 13" screenshots from Simulator and attach in App Store Connect
