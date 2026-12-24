# Sienna Architecture

Sienna is organized as a single-source-of-truth monorepo where [`palette.json`](../palette.json) drives every desktop theme, CLI output, edge API response, web studio surface, and native mobile app.

## Topology

```text
palette.json (canonical color contract)
├── scripts/build-themes.py   -> generates all 30 files under themes/ + VS Code .vsix
├── scripts/verify.py         -> CI gate: validates plists, ANSI 0-15 parity, VSIX sync, CLI, Formula
├── scripts/sync-app-data.py  -> syncs palette + 30 configs into app/src/data/
├── bin/sienna + Formula/     -> zero-dependency Homebrew CLI (macOS + Linux XDG)
├── app/                      -> Sienna Studio: Vite 8 + React 19 + Hono 4 on Cloudflare Workers (pnpm)
├── ios/SiennaStudio/         -> Native Swift 6 / SwiftUI iOS & iPadOS app + Xcode Cloud
└── mobile/                   -> Expo SDK 57 + React Native cross-platform Android/iOS workspace
```

## Edge API Contract (`app/worker/index.ts`)

| Endpoint | Method | Purpose | Headers |
|---|---|---|---|
| `/api/health` | `GET` | Service status, version, integration count | `X-Response-Time`, `X-Sienna-Version` |
| `/api/palette` | `GET` | Canonical or tuned palette (`?h=&w=&p=`) + WCAG ratios | `Cache-Control: public, max-age=300` |
| `/api/integrations` | `GET` | Filterable catalog (`?category=&q=`) + export URLs | `Cache-Control: public, max-age=300` |
| `/api/export/:id` | `GET` | Raw ready-to-pipe config file, dynamically patched by `?h=&w=&p=` | `Content-Disposition: inline; filename=...` |
| `/i/:id` | `GET` | Short vanity curl alias (`302` -> `/api/export/:id`, preserving `?h=&w=&p=`) | `Location: /api/export/:id` |
| `/api/og.svg` | `GET` | Engraved SVG OpenGraph social specimen card | `Content-Type: image/svg+xml` |
| `/openapi.json` (and `/api/openapi.json`) | `GET` | OpenAPI 3.1.0 specification for all edge endpoints | `Cache-Control: public, max-age=600` |
| `/llms.txt` | `GET` | AEO Markdown guide to Homebrew tap, 30 configs, OpenAPI & MCP | `Content-Type: text/markdown; charset=utf-8` |
| `/.well-known/mcp.json` | `GET` | Streamable HTTP MCP discovery manifest (read-only) | `Cache-Control: public, max-age=600` |
| `/mcp` | `POST` | Streamable HTTP MCP JSON-RPC 2.0 (`initialize`, `tools/list`, `tools/call`, `ping`) | Rate-limited `60/min`, `X-RateLimit-Remaining` |

## Quality Gates & CI

1. **Theme drift gate**: `python3 scripts/build-themes.py && git diff --exit-code themes/ && python3 scripts/verify.py`
2. **CLI & Formula gate**: `bash -n bin/sienna`, `./bin/sienna doctor`, `brew style Formula/sienna.rb`
3. **Web & Worker gate**: `pnpm run check` (`tsgo`/TS 7.1 `tsc --noEmit` -> `oxlint` -> `vitest run` -> `vite build` for both Worker SSR and client edge assets)
4. **Native iOS gate**: `xcodebuild -project ios/SiennaStudio/SiennaStudio.xcodeproj -scheme SiennaStudio -sdk iphonesimulator build` + Xcode Cloud `ios/SiennaStudio/ci_scripts/ci_post_clone.sh`
