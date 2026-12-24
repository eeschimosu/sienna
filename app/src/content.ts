import { SITE_HOST, SITE_URL } from "./lib/site";

export const SITE_CONTENT = {
  brand: "Sienna",
  repoUrl: "https://github.com/eeschimosu/sienna",
  brewInstallCmd: "brew install eeschimosu/tap/sienna",
  hero: {
    lineOne: "One pigment.",
    lineTwoPrefix: "Thirty ",
    lineTwoSerif: "screens",
    subline:
      "A sunlit theme of warm parchment and burnt terracotta for your terminal, editor and apps.",
  },
  compare: {
    headingPrefix: "Same pigment, two ",
    headingSerif: "lights",
    headingSuffix: ".",
    subline:
      "Sienna is a light theme first. Drag the divider to see how the same roles hold up after dark.",
  },
  darkNotice: "Sienna Dark is a preview on this site. All 30 downloads are Sienna Light.",
  pigmentLab: {
    headingPrefix: "Grind your own ",
    headingSerif: "shade",
    headingSuffix: ".",
    subline:
      "Shift terracotta hue, pigment saturation, and parchment brightness. Every live preview updates, 25 configs recolour with it, three follow your terminal, and two stay canonical.",
  },
  playground: {
    headingPrefix: "Build with the ",
    headingSerif: "tokens",
    headingSuffix: ".",
    subline:
      "Pick a component, change which token drives each part, and check its contrast in both lights. Then copy the code.",
    note: "The CSS uses variables from the Sienna Light sienna.css export. Sienna Dark is a preview on this site.",
    film: {
      src: "/samples/demo.mp4",
      poster: "/samples/demo-poster.webp",
      caption: "The playground in 15 seconds. Music only, no narration.",
      label:
        "Playground tour, 15 seconds, no narration. A terracotta dot becomes a Save button, its accent token changes until contrast fails and is fixed, then the other components appear in light and dark.",
    },
  },
  integrations: {
    headingPrefix: "Every config from one ",
    headingSerif: "file",
    headingSuffix: ".",
    subline:
      "Inspect, curl directly from the Cloudflare edge, copy, or download ready-to-import files for 30 desktop, web, iOS, and Android targets.",
  },
  deploy: {
    headingPrefix: "Ship it ",
    headingSerif: "everywhere",
    headingSuffix: ".",
    subline:
      "One canonical palette drives the Homebrew CLI, Cloudflare Workers edge API, native SwiftUI app, and Expo mobile workspace.",
    targets: [
      {
        id: "desktop",
        title: "macOS and Linux CLI",
        detail:
          "Install via Homebrew tap with non-destructive .sienna.bak backups, auto-raw piped snippets, and doctor diagnostics.",
        command: "brew install eeschimosu/tap/sienna && sienna install all",
      },
      {
        id: "web",
        title: "Cloudflare Workers + Hono 4",
        detail: `Live at ${SITE_HOST} with edge config exports (/i/:id, /api/palette, /openapi.json, /mcp) and offline PWA.`,
        command: `curl -fsSL ${SITE_URL}/i/ghostty`,
      },
      {
        id: "ios",
        title: "Native iOS Swift 6 / SwiftUI",
        detail:
          "First-class SwiftUI companion app (ios/SiennaStudio) with Pigment Lab, live WCAG meter, haptics, and AirDrop ShareLink.",
        command: "open ios/SiennaStudio/SiennaStudio.xcodeproj",
      },
      {
        id: "android",
        title: "Expo SDK 57 + Android Compose",
        detail:
          "Cross-platform Expo React Native workspace (mobile/) plus native Material 3 Jetpack Compose tokens.",
        command: "cd mobile && pnpm install && pnpm start",
      },
    ],
  },
  footer: {
    wordmark: "SIENNA",
  },
} as const;
