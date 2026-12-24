# Self-Hosting & Custom Domains

Sienna Studio runs as a single Cloudflare Worker (`app/`) serving both the static Vite 8 bundle and the Hono 4 edge API (`/api/*`, `/i/*`, `/openapi.json`, `/llms.txt`, `/.well-known/mcp.json`, and `POST /mcp`).

## Live Deployment

| Surface | Live URL | Purpose |
|---|---|---|
| Studio & Docs | `https://sienna.iglustar.io` | Interactive Workbench, Light/Dark preview, Pigment Lab |
| Edge Export API | `https://sienna.iglustar.io/api/*` | Same-origin Hono 4 Worker (`/api/export/:id`, `/api/palette`, `/api/og.svg`) |
| Vanity Curl Alias | `https://sienna.iglustar.io/i/<app>` | `302` redirect to `/api/export/<app>` preserving `?h=&w=&p=` |
| Agent Discovery | `https://sienna.iglustar.io/openapi.json` | OpenAPI 3.1 spec, `/llms.txt`, `/.well-known/mcp.json`, and read-only `POST /mcp` |
| Repository | `github.com/eeschimosu/sienna` | Canonical source repository & release tarballs |
| Homebrew Tap | `github.com/eeschimosu/homebrew-tap` | Unified Homebrew tap (`brew install eeschimosu/tap/sienna`) |

## Cloudflare Workers Configuration (`app/cloudflare.config.ts`)

- `domains` binds the Worker to your custom domain with managed Cloudflare TLS and DNS.
- `workersDev: false` prevents duplicate `*.workers.dev` indexing.
- Static assets use SPA fallback (`notFoundHandling: "single-page-application"`) with `runWorkerFirst` for `/`, `/privacy`, `/api/*`, `/i/*`, `/openapi.json`, `/mcp`, `/llms.txt`, `/.well-known/*`, `/robots.txt`, and `/sitemap.xml`.

## Deploying to Your Own Domain

`SITE_URL` is environment-driven across `app/cloudflare.config.ts`, `app/vite.config.ts`, `app/index.html`, `app/worker/index.ts`, `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/openapi.json`, `/.well-known/mcp.json`, `/api/og.svg`, and `app/src/lib/site.ts`.

1. Update `domains` in [`app/cloudflare.config.ts`](../app/cloudflare.config.ts) to your domain.
2. Deploy with your Cloudflare account ID and site URL:

```bash
cd app
SITE_URL=https://sienna.example.com CLOUDFLARE_ACCOUNT_ID=<your-cloudflare-account-id> pnpm run deploy
```
