import { Hono, type Context } from "hono";
import { cors } from "hono/cors";
import paletteData from "../src/data/palette.json";
import {
  buildLivePalette,
  contrastRatio,
  patchConfigWithPalette,
} from "../src/lib/color";
import {
  INTEGRATIONS,
  buildLlmsTxt,
  buildMcpDiscovery,
  buildOpenApiSpec,
  checkRateLimit,
  clampControls,
  handleMcpJsonRpc,
} from "./agent";
import { handlePro, type ProEnv, type WaitlistDb } from "../src/suite-pro/pro-worker";
import { serveRange } from "./range";
import { buildReset, buildTryOn } from "./tryon";

interface Env extends ProEnv {
  ASSETS?: Fetcher;
  DB?: WaitlistDb;
  SITE_URL?: string;
}

const DEFAULT_SITE_URL = "https://sienna.iglustar.io";
const LEGACY_HOSTS = new Set(["sienna.ichim.me"]);
const API_CSP = "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'";
const HSTS = "max-age=31536000; includeSubDomains";

function getPublicOrigin(c: Context<{ Bindings: Env }>): string {
  const configured = c.env?.SITE_URL?.replace(/\/+$/, "");
  if (configured) return configured;
  try {
    const url = new URL(c.req.url);
    if (
      url.hostname === "localhost" ||
      url.hostname === "127.0.0.1" ||
      LEGACY_HOSTS.has(url.hostname)
    ) {
      return DEFAULT_SITE_URL;
    }
    return url.origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

function getClientKey(c: Context<{ Bindings: Env }>): string {
  return (
    c.req.header("CF-Connecting-IP") ??
    c.req.header("X-Forwarded-For")?.split(",")[0]?.trim() ??
    "local"
  );
}

function applySecurityHeaders(c: Context<{ Bindings: Env }>) {
  c.header("X-Sienna-Version", paletteData.version);
  c.header("Strict-Transport-Security", HSTS);
  c.header("Content-Security-Policy", API_CSP);
  c.header("X-Content-Type-Options", "nosniff");
  c.header("X-Frame-Options", "DENY");
  c.header("Referrer-Policy", "strict-origin-when-cross-origin");
  c.header("Permissions-Policy", "geolocation=(), microphone=(), camera=()");
}

/** Where to send a plain-http visitor. Only the edge sets cf-ray, so `wrangler dev` stays on http. */
function httpsUpgrade(request: Request): Response | null {
  if (!request.url.startsWith("http:") || !request.headers.has("cf-ray")) return null;
  return new Response(null, {
    status: request.method === "GET" || request.method === "HEAD" ? 301 : 308,
    headers: { Location: request.url.replace("http:", "https:") },
  });
}

export const api = new Hono<{ Bindings: Env }>();

api.use("*", async (c, next) => httpsUpgrade(c.req.raw) ?? next());

// Permanently redirect legacy host to the canonical SITE_URL preserving path, query, and HTTP method (308 for non-GET/HEAD)
api.use("*", async (c, next) => {
  try {
    const url = new URL(c.req.url);
    if (LEGACY_HOSTS.has(url.hostname)) {
      const canonical = new URL(getPublicOrigin(c));
      if (canonical.hostname !== url.hostname) {
        const status = c.req.method === "GET" || c.req.method === "HEAD" ? 301 : 308;
        return c.redirect(`${canonical.origin}${url.pathname}${url.search}`, status);
      }
    }
  } catch {
    // Ignore malformed request URLs and fall through to route handling
  }
  await next();
});

// Request timing, Sienna version, security headers, and CORS across API + agent endpoints
for (const pattern of [
  "/api/*",
  "/i/*",
  "/try",
  "/reset",
  "/openapi.json",
  "/llms.txt",
  "/.well-known/*",
  "/mcp",
  "/robots.txt",
  "/sitemap.xml",
]) {
  api.use(pattern, async (c, next) => {
    const start = performance.now();
    await next();
    const elapsed = (performance.now() - start).toFixed(2);
    c.header("X-Response-Time", `${elapsed}ms`);
    applySecurityHeaders(c);
  });
  api.use(
    pattern,
    cors({
      origin: "*",
      allowMethods: ["GET", "POST", "OPTIONS"],
      allowHeaders: ["Content-Type", "Accept", "Mcp-Session-Id", "Mcp-Protocol-Version"],
    })
  );
}

api.get("/api/health", (c) => {
  return c.json({
    ok: true,
    service: "sienna-studio",
    version: paletteData.version,
    integrations: INTEGRATIONS.length,
    appearance: paletteData.appearance,
  });
});

api.get("/api/palette", (c) => {
  const controls = clampControls({
    hueShift: c.req.query("h"),
    warmth: c.req.query("w"),
    paperTone: c.req.query("p"),
  });
  const live = buildLivePalette(controls);
  c.header("Cache-Control", "public, max-age=300");
  return c.json({
    controls,
    palette: live,
    contrast: {
      inkOnCream: Number(contrastRatio(live.surfaces.fg, live.surfaces.bg).toFixed(2)),
      accentOnCream: Number(contrastRatio(live.accent.primary, live.surfaces.bg).toFixed(2)),
      accentDarkOnCream: Number(contrastRatio(live.accent.dark, live.surfaces.bg).toFixed(2)),
    },
  });
});

api.get("/api/integrations", (c) => {
  const category = c.req.query("category")?.toLowerCase();
  const q = c.req.query("q")?.trim().toLowerCase();

  const items = INTEGRATIONS.filter((item) => {
    const catOk = !category || category === "all" || item.category.toLowerCase() === category;
    const qOk =
      !q ||
      item.id.toLowerCase().includes(q) ||
      item.name.toLowerCase().includes(q) ||
      item.filename.toLowerCase().includes(q);
    return catOk && qOk;
  }).map(({ content: _content, ...meta }) => ({
    ...meta,
    exportUrl: `/api/export/${meta.id}`,
  }));

  c.header("Cache-Control", "public, max-age=300");
  return c.json({ count: items.length, integrations: items });
});

api.get("/api/export/:id", (c) => {
  const id = c.req.param("id");
  const item = INTEGRATIONS.find((entry) => entry.id === id);
  if (!item) {
    return c.json(
      {
        error: `Unknown integration '${id}'`,
        available: INTEGRATIONS.map((i) => i.id),
      },
      404
    );
  }

  const controls = clampControls({
    hueShift: c.req.query("h"),
    warmth: c.req.query("w"),
    paperTone: c.req.query("p"),
  });
  const live = buildLivePalette(controls);
  const patched = patchConfigWithPalette(item.content, live);

  c.header("Content-Type", "text/plain; charset=utf-8");
  c.header("Content-Disposition", `inline; filename="${item.filename}"`);
  c.header("Cache-Control", "public, max-age=300");
  return c.body(patched);
});

// Live terminal "Try it on" (OSC 4/10/11/12) & "/reset" (OSC 104/110/111/112)
// Browsers navigating directly (Accept: text/html) redirect cleanly to Studio home
api.get("/try", (c) => {
  const accept = c.req.header("Accept") || "";
  const controls = clampControls({
    hueShift: c.req.query("h"),
    warmth: c.req.query("w"),
    paperTone: c.req.query("p"),
  });
  if (accept.includes("text/html")) {
    const tuned = controls.hueShift !== 0 || controls.warmth !== 0 || controls.paperTone !== 0;
    const qs = tuned ? `?h=${controls.hueShift}&w=${controls.warmth}&p=${controls.paperTone}` : "";
    return c.redirect(`/${qs}`, 302);
  }
  const live = buildLivePalette(controls);
  c.header("Content-Type", "text/plain; charset=utf-8");
  c.header("Cache-Control", "public, max-age=300");
  return c.body(buildTryOn(live, getPublicOrigin(c), controls));
});

api.get("/reset", (c) => {
  const accept = c.req.header("Accept") || "";
  if (accept.includes("text/html")) {
    return c.redirect("/", 302);
  }
  c.header("Content-Type", "text/plain; charset=utf-8");
  c.header("Cache-Control", "public, max-age=3600");
  return c.body(buildReset());
});

// Vanity curl alias: GET /i/<app> -> 302 /api/export/<app> (preserving ?h=&w=&p=)
api.get("/i/:id", (c) => {
  const id = c.req.param("id");
  const item = INTEGRATIONS.find((entry) => entry.id === id);
  if (!item) {
    return c.json(
      {
        error: `Unknown integration '${id}'`,
        available: INTEGRATIONS.map((i) => i.id),
      },
      404
    );
  }
  const url = new URL(c.req.url);
  const qs = url.search;
  return c.redirect(`/api/export/${item.id}${qs}`, 302);
});

api.get("/api/og.svg", (c) => {
  const controls = clampControls({
    hueShift: c.req.query("h"),
    warmth: c.req.query("w"),
    paperTone: c.req.query("p"),
  });
  const live = buildLivePalette(controls);
  const inkContrast = contrastRatio(live.surfaces.fg, live.surfaces.bg).toFixed(1);
  const host = new URL(getPublicOrigin(c)).host;

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${live.surfaces.bg}" />
  <rect x="44" y="44" width="1112" height="542" rx="20" fill="none" stroke="${live.surfaces.border}" stroke-width="2" />
  <circle cx="980" cy="230" r="140" fill="${live.accent.primary}" opacity="0.92" />
  <circle cx="910" cy="300" r="96" fill="${live.complements.caramel}" opacity="0.28" />
  <text x="92" y="210" font-family="system-ui, -apple-system, sans-serif" font-size="112" font-weight="800" letter-spacing="-4" fill="${live.surfaces.fg}">Sienna.</text>
  <text x="94" y="274" font-family="system-ui, -apple-system, sans-serif" font-size="30" fill="${live.surfaces.fgSecondary}">Warm parchment and burnt terracotta for every surface.</text>
  <g transform="translate(94, 344)">
    <rect width="140" height="82" rx="12" fill="${live.surfaces.bgSubtle}" stroke="${live.surfaces.border}" />
    <text x="16" y="34" font-family="ui-monospace, monospace" font-size="18" fill="${live.surfaces.fg}">${live.surfaces.bg}</text>
    <text x="16" y="62" font-family="system-ui, sans-serif" font-size="15" fill="${live.syntax.comment}">Parchment</text>
  </g>
  <g transform="translate(254, 344)">
    <rect width="140" height="82" rx="12" fill="${live.accent.primary}" />
    <text x="16" y="34" font-family="ui-monospace, monospace" font-size="18" fill="${live.surfaces.bg}">${live.accent.primary}</text>
    <text x="16" y="62" font-family="system-ui, sans-serif" font-size="15" fill="${live.surfaces.bg}">Terracotta</text>
  </g>
  <g transform="translate(414, 344)">
    <rect width="140" height="82" rx="12" fill="${live.surfaces.fg}" />
    <text x="16" y="34" font-family="ui-monospace, monospace" font-size="18" fill="${live.surfaces.bg}">${live.surfaces.fg}</text>
    <text x="16" y="62" font-family="system-ui, sans-serif" font-size="15" fill="${live.surfaces.selection}">${inkContrast}:1 AAA</text>
  </g>
  <g transform="translate(574, 344)">
    <rect width="140" height="82" rx="12" fill="${live.complements.sage}" />
    <text x="16" y="34" font-family="ui-monospace, monospace" font-size="18" fill="${live.surfaces.bg}">${live.complements.sage}</text>
    <text x="16" y="62" font-family="system-ui, sans-serif" font-size="15" fill="${live.surfaces.bg}">Sage</text>
  </g>
  <text x="94" y="528" font-family="ui-monospace, monospace" font-size="20" fill="${live.accent.dark}">${host}  |  30 integrations  |  v${live.version}</text>
</svg>`;

  c.header("Content-Type", "image/svg+xml; charset=utf-8");
  c.header("Cache-Control", "public, max-age=3600");
  return c.body(svg);
});

// OpenAPI 3.1 specification (root + /api alias)
const serveOpenApi = (c: Context<{ Bindings: Env }>) => {
  c.header("Cache-Control", "public, max-age=600");
  return c.json(buildOpenApiSpec(getPublicOrigin(c)));
};
api.get("/openapi.json", serveOpenApi);
api.get("/api/openapi.json", serveOpenApi);

// AEO llms.txt markdown index
api.get("/llms.txt", (c) => {
  c.header("Content-Type", "text/markdown; charset=utf-8");
  c.header("Cache-Control", "public, max-age=600");
  return c.body(buildLlmsTxt(getPublicOrigin(c)));
});

// Env-driven robots.txt and sitemap.xml so flipping SITE_URL updates SEO metadata everywhere
api.get("/robots.txt", (c) => {
  const origin = getPublicOrigin(c);
  c.header("Content-Type", "text/plain; charset=utf-8");
  c.header("Cache-Control", "public, max-age=600");
  return c.body(`User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
});

api.get("/sitemap.xml", (c) => {
  const origin = getPublicOrigin(c);
  c.header("Content-Type", "application/xml; charset=utf-8");
  c.header("Cache-Control", "public, max-age=600");
  return c.body(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${origin}/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${origin}/privacy</loc>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
  <url>
    <loc>${origin}/terms</loc>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
  <url>
    <loc>${origin}/llms.txt</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${origin}/openapi.json</loc>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>
</urlset>
`);
});

// MCP discovery manifest
api.get("/.well-known/mcp.json", (c) => {
  c.header("Cache-Control", "public, max-age=600");
  return c.json(buildMcpDiscovery(getPublicOrigin(c)));
});

// Streamable HTTP MCP JSON-RPC 2.0 endpoint (read-only, rate-limited)
api.post("/mcp", async (c) => {
  const limit = checkRateLimit(getClientKey(c));
  c.header("X-RateLimit-Limit", "60");
  c.header("X-RateLimit-Remaining", String(limit.remaining));

  if (!limit.allowed) {
    c.header("Retry-After", String(limit.retryAfterSeconds));
    return c.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: {
          code: -32000,
          message: `Rate limit exceeded. Retry after ${limit.retryAfterSeconds}s.`,
        },
      },
      429
    );
  }

  let parsed: unknown;
  try {
    parsed = await c.req.json();
  } catch {
    return c.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Parse error: invalid JSON payload" },
      },
      400
    );
  }

  const response = handleMcpJsonRpc(parsed, getPublicOrigin(c));
  if (response.status === 202 || response.body === null) {
    return c.body(null, 202);
  }
  return c.json(response.body, response.status as 200 | 400);
});

api.all("/mcp", (c) => {
  c.header("Allow", "POST, OPTIONS");
  return c.json(
    {
      error: "Method Not Allowed: use POST with JSON-RPC 2.0 or inspect /.well-known/mcp.json",
      discovery: "/.well-known/mcp.json",
    },
    405
  );
});

for (const path of ["/api/pro", "/api/pro/*"]) {
  api.all(path, async (c) => {
    const answer = await handlePro(c.req.raw, c.env ?? {}, "sienna", getPublicOrigin(c));
    return answer ?? c.json({ error: "Not Found" }, 404);
  });
}

// Explicitly 404 unknown API, vanity, and .well-known paths so SPA fallback never returns 200 HTML
api.all("/api/*", (c) => c.json({ error: "Not Found" }, 404));
api.all("/i/*", (c) => c.json({ error: "Not Found" }, 404));
api.all("/.well-known/*", (c) => c.json({ error: "Not Found" }, 404));

// Static assets ignore Range, and Safari will not play a video without a 206, so slice it here
api.get("/samples/:file", async (c) => {
  if (!c.env?.ASSETS) return c.json({ error: "Not Found" }, 404);
  const headers = new Headers(c.req.raw.headers);
  headers.delete("Range");
  const asset = await c.env.ASSETS.fetch(new Request(c.req.url, { headers }));
  // A missing file comes back as the HTML 404 page
  if ((asset.headers.get("content-type") ?? "").includes("text/html")) {
    return c.json({ error: "Not Found" }, 404);
  }
  return serveRange(asset, c.req.header("Range"), c.req.header("If-Range"));
});

// The legal pages are client-side routes: serve the app shell with their own title, canonical, and OpenGraph URL
for (const [path, title] of [
  ["/privacy", "Privacy Policy | Sienna"],
  ["/terms", "Terms of Use | Sienna"],
] as const) {
  api.get(path, async (c) => {
    if (!c.env?.ASSETS) return c.text(title, 200);
    const assetRes = await c.env.ASSETS.fetch(new Request(new URL("/", c.req.url), c.req.raw));
    const ct = assetRes.headers.get("content-type") || "";
    if (!ct.includes("text/html")) return assetRes;
    const url = `${getPublicOrigin(c)}${path}`;
    const html = (await assetRes.text())
      .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
      .replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />`)
      .replace(/<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${url}" />`)
      .replace(/<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${title}" />`);
    const headers = new Headers(assetRes.headers);
    headers.delete("content-length");
    return new Response(html, { status: assetRes.status, headers });
  });
}

// Fallback to Cloudflare Workers static assets
api.all("*", async (c) => {
  if (c.env.ASSETS) {
    return c.env.ASSETS.fetch(c.req.raw);
  }
  return c.text("Not Found", 404);
});

export default api;
