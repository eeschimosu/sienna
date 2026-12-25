import { beforeEach, describe, expect, it } from "vitest";
import {
  DEFAULT_CONTROLS,
  PIGMENT_PRESETS,
  buildLivePalette,
  contrastRatio,
  getCompliantPillFill,
  patchConfigWithPalette,
  wcagGrade,
} from "../src/lib/color";
import { registerSiennaWebMcpTools, type WebMcpToolDefinition } from "../src/lib/webmcp";
import { buildContactSheet, buildLineDiff, type MinimapIntegration } from "../src/lib/minimap";
import integrationsData from "../src/data/integrations.json";
import api from "../worker/index";
import boot from "../public/boot.js?raw";
import { resetRateLimitStore } from "../worker/agent";

describe("Sienna color math & WCAG verification", () => {
  it("computes high AAA contrast for ink on warm cream parchment and >= 4.5:1 AA for white text on Dark sienna primary buttons", () => {
    const p = buildLivePalette(DEFAULT_CONTROLS);
    const ratio = contrastRatio(p.surfaces.fg, p.surfaces.bg);
    expect(ratio).toBeGreaterThan(15);
    expect(wcagGrade(ratio)).toBe("AAA");

    const btnRatio = contrastRatio(p.surfaces.bgElevated, p.accent.dark);
    expect(btnRatio).toBeGreaterThanOrEqual(4.5);
    expect(wcagGrade(btnRatio)).toBe("AA");

    // Verify every mineral preset and slider extremes preserve WCAG AA for accent.dark and AAA for ink
    const cases = [
      ...PIGMENT_PRESETS.map((preset) => preset.controls),
      { hueShift: 24, warmth: 15, paperTone: 3 },
      { hueShift: -24, warmth: -15, paperTone: -4 },
    ];
    for (const controls of cases) {
      const tuned = buildLivePalette(controls);
      expect(contrastRatio(tuned.surfaces.fg, tuned.surfaces.bg)).toBeGreaterThanOrEqual(7);
      expect(contrastRatio(tuned.surfaces.bgElevated, tuned.accent.dark)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(tuned.accent.dark, tuned.surfaces.bg)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("shifts terracotta accent and updates ANSI 9/13/15 cleanly", () => {
    const base = buildLivePalette(DEFAULT_CONTROLS);
    const tuned = buildLivePalette({ hueShift: 12, warmth: 8, paperTone: -2 });
    expect(tuned.accent.primary).not.toBe(base.accent.primary);
    expect(tuned.surfaces.bg).not.toBe(base.surfaces.bg);
    expect(tuned.ansi.find((a) => a.slot === 9)?.hex).toBe(tuned.accent.primary);
    expect(tuned.ansi.find((a) => a.slot === 13)?.hex).toBe(tuned.accent.dark);
    expect(tuned.ansi.find((a) => a.slot === 15)?.hex).toBe(tuned.surfaces.bg);
  });

  it("patches both #-prefixed and bare hex strings with live tuned colors", () => {
    const tuned = buildLivePalette({ hueShift: -10, warmth: 10, paperTone: -1 });
    const raw = "background = #FAF9F5\npalette = 9=#D77757\nkotlin = 0xFFD77757\n";
    const patched = patchConfigWithPalette(raw, tuned);
    expect(patched).toContain(`background = ${tuned.surfaces.bg}`);
    expect(patched).toContain(`palette = 9=${tuned.accent.primary}`);
    expect(patched).toContain(`kotlin = 0xFF${tuned.accent.primary.slice(1)}`);
  });
});

describe("Sienna Light default and Sienna Dark preview", () => {
  const runBoot = (localStorage: { getItem: () => string | null }) => {
    const metas: Record<string, { content: string }> = {};
    const root = { dataset: {} as Record<string, string>, classList: { add: () => {} } };
    new Function("document", "localStorage", boot)(
      {
        documentElement: root,
        querySelector: (sel: string) => (metas[sel] ??= { content: "light" }),
      },
      localStorage
    );
    return root.dataset.theme;
  };

  it("boots light unless Dark was stored, and never reads the OS preference", () => {
    expect(runBoot({ getItem: () => null })).toBe("light");
    expect(runBoot({ getItem: () => "light" })).toBe("light");
    expect(runBoot({ getItem: () => "nonsense" })).toBe("light");
    expect(runBoot({ getItem: () => "dark" })).toBe("dark");
    expect(
      runBoot({
        getItem: () => {
          throw new Error("storage blocked");
        },
      })
    ).toBe("light");
    expect(boot).not.toContain("prefers-color-scheme");
  });

  it("keeps dark text, syntax and button labels at AA or better for every preset and slider extreme", () => {
    const cases = [
      ...PIGMENT_PRESETS.map((preset) => preset.controls),
      { hueShift: 24, warmth: 15, paperTone: 3 },
      { hueShift: -24, warmth: -15, paperTone: -4 },
    ];
    for (const controls of cases) {
      const d = buildLivePalette(controls, "dark");
      expect(d.appearance).toBe("dark");
      expect(contrastRatio(d.surfaces.fg, d.surfaces.bg)).toBeGreaterThanOrEqual(7);
      expect(contrastRatio(d.surfaces.fgSecondary, d.surfaces.selection)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(d.accent.dark, d.surfaces.bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(d.surfaces.bgElevated, getCompliantPillFill(d))).toBeGreaterThanOrEqual(4.5);
      for (const role of ["comment", "string", "keyword", "function", "type", "number", "error"] as const) {
        expect(contrastRatio(d.syntax[role], d.surfaces.bg)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("defaults to light so the API, MCP and exports never carry dark tokens", () => {
    expect(buildLivePalette(DEFAULT_CONTROLS)).toEqual(buildLivePalette(DEFAULT_CONTROLS, "light"));
    expect(buildLivePalette(DEFAULT_CONTROLS).surfaces.bg).toBe("#FAF9F5");
  });
});

describe("Hono 4 Cloudflare Worker API", () => {
  it("GET /api/health returns service status and version header", async () => {
    const res = await api.request("/api/health");
    expect(res.status).toBe(200);
    expect(res.headers.get("X-Response-Time")).toMatch(/ms$/);
    expect(res.headers.get("X-Sienna-Version")).toBe("1.1.1");
    const body = (await res.json()) as { ok: boolean; integrations: number; appearance: string };
    expect(body.ok).toBe(true);
    expect(body.integrations).toBeGreaterThanOrEqual(30);
    expect(body.appearance).toBe("light");
  });

  it("GET /api/palette supports tuned pigment query params and clamps out-of-range/NaN inputs", async () => {
    const res = await api.request("/api/palette?h=14&w=6&p=-1");
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      controls: { hueShift: number; warmth: number; paperTone: number };
      palette: { accent: { primary: string } };
      contrast: { inkOnCream: number };
    };
    expect(body.controls).toEqual({ hueShift: 14, warmth: 6, paperTone: -1 });
    expect(body.palette.accent.primary).not.toBe("#D77757");
    expect(body.contrast.inkOnCream).toBeGreaterThan(14);

    const clamped = await api.request("/api/palette?h=999&w=-999&p=notanumber");
    expect(clamped.status).toBe(200);
    const clampedBody = (await clamped.json()) as {
      controls: { hueShift: number; warmth: number; paperTone: number };
    };
    expect(clampedBody.controls).toEqual({ hueShift: 24, warmth: -15, paperTone: 0 });
  });

  it("GET /api/integrations filters by category and search query", async () => {
    const res = await api.request("/api/integrations?category=Editors&q=neo");
    expect(res.status).toBe(200);
    const body = (await res.json()) as { count: number; integrations: Array<{ id: string }> };
    expect(body.count).toBe(1);
    expect(body.integrations[0]?.id).toBe("neovim");
  });

  it("GET /api/export/:id returns raw patched config for every integration and 404 for unknown apps", async () => {
    for (const item of integrationsData) {
      const res = await api.request(`/api/export/${item.id}`);
      expect(res.status).toBe(200);
      expect(res.headers.get("Content-Disposition")).toContain(item.filename);
      const text = await res.text();
      expect(text.length).toBeGreaterThan(10);
    }

    const tunedRes = await api.request("/api/export/ghostty?h=10");
    expect(tunedRes.status).toBe(200);
    const tunedText = await tunedRes.text();
    expect(tunedText).toContain("background =");
    expect(tunedText).not.toContain("#D77757");

    const missing = await api.request("/api/export/does-not-exist");
    expect(missing.status).toBe(404);
  });

  it("GET /i/:id redirects to /api/export/:id preserving pigment query params and 404s on unknown", async () => {
    const res = await api.request("/i/ghostty?h=12&w=-5&p=1");
    expect(res.status).toBe(302);
    expect(res.headers.get("Location")).toBe("/api/export/ghostty?h=12&w=-5&p=1");

    const missing = await api.request("/i/nope");
    expect(missing.status).toBe(404);
  });

  it("GET /api/og.svg, /robots.txt, and /sitemap.xml honor SITE_URL env override for domain flips", async () => {
    const res = await api.request("/api/og.svg?h=8");
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("image/svg+xml");
    const svg = await res.text();
    expect(svg).toContain("<svg");
    expect(svg).toContain("Sienna.");
    expect(svg).toContain("sienna.iglustar.io");

    const legacyRedirect = await api.request("https://sienna.ichim.me/i/ghostty?h=-8&w=10");
    expect(legacyRedirect.status).toBe(301);
    expect(legacyRedirect.headers.get("Location")).toBe(
      "https://sienna.iglustar.io/i/ghostty?h=-8&w=10"
    );

    const legacyPostRedirect = await api.request("https://sienna.ichim.me/mcp", { method: "POST" });
    expect(legacyPostRedirect.status).toBe(308);
    expect(legacyPostRedirect.headers.get("Location")).toBe("https://sienna.iglustar.io/mcp");

    const flippedOg = await api.request("/api/og.svg", {}, { SITE_URL: "https://siennatheme.com" });
    expect(await flippedOg.text()).toContain("siennatheme.com");

    const flippedRobots = await api.request("/robots.txt", {}, { SITE_URL: "https://siennatheme.com" });
    expect(await flippedRobots.text()).toContain("https://siennatheme.com/sitemap.xml");

    const flippedSitemap = await api.request("/sitemap.xml", {}, { SITE_URL: "https://siennatheme.com" });
    const sitemapXml = await flippedSitemap.text();
    expect(sitemapXml).toContain("https://siennatheme.com/llms.txt");
    expect(sitemapXml).toContain("https://siennatheme.com/privacy");
    expect(sitemapXml).toContain("https://siennatheme.com/terms");
  });

  it("serves /privacy and /terms from the app shell", async () => {
    const asked: string[] = [];
    const ASSETS = {
      fetch: async (input: Request | URL | string) => {
        asked.push(new URL(input instanceof Request ? input.url : input).pathname);
        return new Response("<!doctype html>", { headers: { "Content-Type": "text/html" } });
      },
    };
    for (const path of ["/privacy", "/terms"]) {
      const res = await api.request(path, {}, { ASSETS });
      expect(res.status).toBe(200);
    }
    expect(asked).toEqual(["/", "/"]);
  });

  it("returns 404 JSON + HSTS/CSP/nosniff/DENY headers for unknown /api/* and /i/* paths", async () => {
    for (const path of ["/api/admin", "/api/debug", "/api/nonexistent", "/i/"]) {
      const res = await api.request(path);
      expect(res.status).toBe(404);
      expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");
      expect(res.headers.get("X-Frame-Options")).toBe("DENY");
      expect(res.headers.get("Strict-Transport-Security")).toContain("max-age=31536000");
      expect(res.headers.get("Content-Security-Policy")).toContain("frame-ancestors 'none'");
      const body = (await res.json()) as { error: string };
      expect(body.error).toBe("Not Found");
    }
  });
});

describe("SEO/AEO & Agent-Ready Layer (OpenAPI 3.1, llms.txt, Streamable HTTP MCP, WebMCP)", () => {
  beforeEach(() => {
    resetRateLimitStore();
  });

  it("GET /openapi.json and /api/openapi.json serve valid OpenAPI 3.1.0 spec", async () => {
    for (const path of ["/openapi.json", "/api/openapi.json"]) {
      const res = await api.request(path);
      expect(res.status).toBe(200);
      expect(res.headers.get("Content-Type")).toContain("application/json");
      const spec = (await res.json()) as {
        openapi: string;
        info: { version: string };
        paths: Record<string, unknown>;
      };
      expect(spec.openapi).toBe("3.1.0");
      expect(spec.info.version).toBe("1.1.1");
      expect(spec.paths["/api/palette"]).toBeDefined();
      expect(spec.paths["/api/export/{id}"]).toBeDefined();
      expect(spec.paths["/mcp"]).toBeDefined();
    }
  });

  it("GET /llms.txt serves text/markdown referencing Homebrew tap, 30 targets, OpenAPI, and MCP", async () => {
    const res = await api.request("/llms.txt");
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("text/markdown");
    const text = await res.text();
    expect(text).toContain("brew install eeschimosu/tap/sienna");
    expect(text).toContain("/openapi.json");
    expect(text).toContain("/.well-known/mcp.json");
    expect(text).toContain("POST");
    expect(text).toContain("/mcp");
    expect(text).toContain("generate_sienna_palette");
    expect(text).toContain("export_terminal_theme");
  });

  it("GET /.well-known/mcp.json advertises Streamable HTTP MCP discovery metadata", async () => {
    const res = await api.request("/.well-known/mcp.json");
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      name: string;
      protocolVersion: string;
      transport: { type: string; url: string };
      tools: Array<{ name: string; annotations: { readOnlyHint: boolean } }>;
    };
    expect(body.name).toBe("sienna-studio");
    expect(body.transport.type).toBe("streamable-http");
    expect(body.transport.url).toMatch(/\/mcp$/);
    expect(body.tools.map((t) => t.name)).toEqual([
      "generate_sienna_palette",
      "export_terminal_theme",
    ]);
    expect(body.tools.every((t) => t.annotations.readOnlyHint === true)).toBe(true);
  });

  it("POST /mcp handles initialize, notifications/initialized, ping, tools/list, and tools/call", async () => {
    const postMcp = (payload: unknown, ip = "198.51.100.1") =>
      api.request("/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json", "CF-Connecting-IP": ip },
        body: JSON.stringify(payload),
      });

    // initialize
    const initRes = await postMcp({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} });
    expect(initRes.status).toBe(200);
    const initBody = (await initRes.json()) as {
      result: { protocolVersion: string; serverInfo: { name: string } };
    };
    expect(initBody.result.serverInfo.name).toBe("sienna-studio");

    // notifications/initialized
    const notifRes = await postMcp({ jsonrpc: "2.0", method: "notifications/initialized" });
    expect(notifRes.status).toBe(202);

    // ping
    const pingRes = await postMcp({ jsonrpc: "2.0", id: 2, method: "ping" });
    expect(pingRes.status).toBe(200);
    expect(await pingRes.json()).toEqual({ jsonrpc: "2.0", id: 2, result: {} });

    // tools/list
    const listRes = await postMcp({ jsonrpc: "2.0", id: 3, method: "tools/list" });
    expect(listRes.status).toBe(200);
    const listBody = (await listRes.json()) as { result: { tools: Array<{ name: string }> } };
    expect(listBody.result.tools.map((t) => t.name)).toEqual([
      "generate_sienna_palette",
      "export_terminal_theme",
    ]);

    // tools/call: generate_sienna_palette
    const palRes = await postMcp({
      jsonrpc: "2.0",
      id: 4,
      method: "tools/call",
      params: { name: "generate_sienna_palette", arguments: { hueShift: 10, warmth: 5, paperTone: -1 } },
    });
    expect(palRes.status).toBe(200);
    const palBody = (await palRes.json()) as {
      result: {
        isError: boolean;
        structuredContent: {
          controls: { hueShift: number; warmth: number; paperTone: number };
          contrast: { inkOnCream: { grade: string } };
        };
      };
    };
    expect(palBody.result.isError).toBe(false);
    expect(palBody.result.structuredContent.controls).toEqual({ hueShift: 10, warmth: 5, paperTone: -1 });
    expect(palBody.result.structuredContent.contrast.inkOnCream.grade).toBe("AAA");

    // tools/call: export_terminal_theme
    const expRes = await postMcp({
      jsonrpc: "2.0",
      id: 5,
      method: "tools/call",
      params: { name: "export_terminal_theme", arguments: { id: "ghostty", hueShift: 8 } },
    });
    expect(expRes.status).toBe(200);
    const expBody = (await expRes.json()) as {
      result: { isError: boolean; content: Array<{ text: string }>; structuredContent: { filename: string } };
    };
    expect(expBody.result.isError).toBe(false);
    expect(expBody.result.structuredContent.filename).toBe("sienna");
    expect(expBody.result.content[0]?.text).toContain("background =");
    expect(expBody.result.content[0]?.text).not.toContain("#D77757");

    // Unknown integration returns tool-level isError: true
    const badTarget = await postMcp({
      jsonrpc: "2.0",
      id: 6,
      method: "tools/call",
      params: { name: "export_terminal_theme", arguments: { id: "nonexistent" } },
    });
    expect(badTarget.status).toBe(200);
    const badTargetBody = (await badTarget.json()) as { result: { isError: boolean } };
    expect(badTargetBody.result.isError).toBe(true);

    // Arbitrary JSON-RPC notification (no id) returns 202
    const cancelNotif = await postMcp({ jsonrpc: "2.0", method: "notifications/cancelled" });
    expect(cancelNotif.status).toBe(202);

    // Unknown method returns HTTP 200 with JSON-RPC -32601 error object
    const unknownMethod = await postMcp({ jsonrpc: "2.0", id: 7, method: "nope/method" });
    expect(unknownMethod.status).toBe(200);
    const unknownBody = (await unknownMethod.json()) as { error: { code: number } };
    expect(unknownBody.error.code).toBe(-32601);

    // GET /mcp returns 405 Method Not Allowed
    const getRes = await api.request("/mcp");
    expect(getRes.status).toBe(405);
    expect(getRes.headers.get("Allow")).toContain("POST");
  });

  it("GET /api/export/:id patches multi-format targets (SwiftUI, fastfetch, Xcode, iTerm2, Alfred, Chrome)", async () => {
    const tunedRes = await api.request("/api/palette?h=12&w=6&p=-2");
    const tunedJson = (await tunedRes.json()) as {
      palette: { accent: { primary: string }; ansi: Array<{ slot: number; hex: string }> };
    };
    expect(tunedJson.palette.ansi.find((a) => a.slot === 14)?.hex).not.toBe("#8BAF80");

    for (const id of ["ios-swiftui", "fastfetch", "xcode", "iterm2", "alfred", "chrome"]) {
      const baseRes = await api.request(`/api/export/${id}`);
      const modRes = await api.request(`/api/export/${id}?h=12&w=6&p=-2`);
      expect(baseRes.status).toBe(200);
      expect(modRes.status).toBe(200);
      const baseText = await baseRes.text();
      const modText = await modRes.text();
      expect(modText).not.toBe(baseText);
      if (id === "ios-swiftui") {
        expect(modText).not.toContain("Color(red: 0.8431, green: 0.4667, blue: 0.3412)");
      }
      if (id === "fastfetch") {
        expect(modText).not.toContain("38;2;215;119;87");
      }
    }
  });

  it("POST /mcp enforces per-IP rate limiting (429 + Retry-After)", async () => {
    const ip = "203.0.113.42";
    for (let i = 0; i < 60; i++) {
      const ok = await api.request("/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json", "CF-Connecting-IP": ip },
        body: JSON.stringify({ jsonrpc: "2.0", id: i, method: "ping" }),
      });
      expect(ok.status).toBe(200);
    }
    const limited = await api.request("/mcp", {
      method: "POST",
      headers: { "Content-Type": "application/json", "CF-Connecting-IP": ip },
      body: JSON.stringify({ jsonrpc: "2.0", id: 61, method: "ping" }),
    });
    expect(limited.status).toBe(429);
    expect(Number(limited.headers.get("Retry-After"))).toBeGreaterThanOrEqual(1);
  });

  it("WebMCP registerSiennaWebMcpTools feature-detects and registers executable read-only tools", async () => {
    expect(registerSiennaWebMcpTools({})).toEqual([]);

    const registeredTools: WebMcpToolDefinition[] = [];
    const names = registerSiennaWebMcpTools(
      {
        modelContext: {
          registerTool: (tool) => registeredTools.push(tool),
        },
      },
      "https://sienna.iglustar.io"
    );

    expect(names).toEqual(["generate_sienna_palette", "export_terminal_theme"]);
    const palTool = registeredTools.find((t) => t.name === "generate_sienna_palette");
    const expTool = registeredTools.find((t) => t.name === "export_terminal_theme");
    expect(palTool?.annotations?.readOnlyHint).toBe(true);
    expect(expTool?.annotations?.readOnlyHint).toBe(true);

    const palOut = (await palTool?.execute({ hueShift: 0, warmth: 0, paperTone: 0 })) as {
      contrast: {
        inkOnCream: { grade: string };
        accentOnCream: { ratio: number };
        accentDarkOnCream: { ratio: number };
        whiteOnAccentDark: { ratio: number };
      };
    };
    expect(palOut.contrast.inkOnCream.grade).toBe("AAA");
    expect(palOut.contrast.accentOnCream.ratio).toBeGreaterThan(2.5);
    expect(palOut.contrast.accentDarkOnCream.ratio).toBeGreaterThanOrEqual(4.5);
    expect(palOut.contrast.whiteOnAccentDark.ratio).toBeGreaterThanOrEqual(4.5);

    const expOut = (await expTool?.execute({ id: "neovim", hueShift: 8 })) as {
      filename: string;
      exportUrl: string;
      content: string;
    };
    expect(expOut.filename).toBe("sienna.lua");
    expect(expOut.exportUrl).toContain("?h=8&w=0&p=0");
    expect(expOut.content).toContain("sienna");
  });
});

describe("Wave L1 upgrades: /try, /reset, and 30-file Contact Sheet", () => {
  it("GET /try emits strict OSC 4/10/11/12 allowlist, matches Ghostty slots, blocks hostile query echo, and 302s HTML browsers", async () => {
    const res = await api.request("/try");
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("text/plain");
    const body = await res.text();

    // Every OSC sequence must strictly be OSC 4;0..15;rgb:.., 10;rgb:.., 11;rgb:.., or 12;rgb:..
    const esc = String.fromCharCode(27);
    const bel = String.fromCharCode(7);
    const oscMatches = body
      .split(`${esc}]`)
      .slice(1)
      .map((chunk) => chunk.split(bel)[0] ?? "");
    expect(oscMatches.length).toBe(19); // 16 ANSI slots + fg + bg + cursor
    for (const seq of oscMatches) {
      expect(seq).toMatch(/^(4;(?:[0-9]|1[0-5])|10|11|12);rgb:[0-9a-f]{2}\/[0-9a-f]{2}\/[0-9a-f]{2}$/);
    }
    expect(body).toContain("4;9;rgb:d7/77/57");
    expect(body).toContain("11;rgb:fa/f9/f5");
    expect(body).toContain("/reset");
    expect(body).toContain("No change? Your terminal ignores OSC colours.");

    // Hostile query strings are clamped and never echoed raw
    const hostile = await api.request("/try?h=999;rm+-rf&w=<script>&p=-99");
    expect(hostile.status).toBe(200);
    const hostileBody = await hostile.text();
    expect(hostileBody).not.toContain("rm -rf");
    expect(hostileBody).not.toContain("<script>");
    expect(hostileBody).toContain("(h=0, w=0, p=-4)");

    // Slider extremes clamp to documented bounds
    const clamped = await api.request("/try?h=999&w=999&p=99");
    expect(clamped.status).toBe(200);
    expect(await clamped.text()).toContain("(h=24, w=15, p=3)");

    // HTML browser gets 302 to Studio home preserving clamped query
    const htmlRes = await api.request("/try?h=15&w=6&p=-1", {
      headers: { Accept: "text/html,application/xhtml+xml" },
    });
    expect(htmlRes.status).toBe(302);
    expect(htmlRes.headers.get("Location")).toBe("/?h=15&w=6&p=-1");

    // GET /reset emits OSC 104/110/111/112 and 302s HTML browsers
    const resetRes = await api.request("/reset");
    expect(resetRes.status).toBe(200);
    const resetBody = await resetRes.text();
    expect(resetBody).toContain("\x1b]104\x07\x1b]110\x07\x1b]111\x07\x1b]112\x07");

    const resetHtml = await api.request("/reset", {
      headers: { Accept: "text/html" },
    });
    expect(resetHtml.status).toBe(302);
    expect(resetHtml.headers.get("Location")).toBe("/");
  });

  it("buildContactSheet reports 0 changes at canonical and exact real line/file counts at Roman Ochre", () => {
    const items = integrationsData as MinimapIntegration[];
    const canonicalSnap = buildContactSheet(items, buildLivePalette(DEFAULT_CONTROLS, "light"));
    expect(canonicalSnap.totalFiles).toBe(30);
    expect(canonicalSnap.changedFiles).toBe(0);
    expect(canonicalSnap.changedLines).toBe(0);

    const ochre = buildLivePalette({ hueShift: 15, warmth: 6, paperTone: -1 }, "light");
    const ochreSnap = buildContactSheet(items, ochre);
    expect(ochreSnap.totalFiles).toBe(30);
    expect(ochreSnap.changedFiles).toBe(25);
    expect(ochreSnap.changedLines).toBeGreaterThan(350);
    expect(ochreSnap.totalLines).toBe(canonicalSnap.totalLines);

    const ghostty = items.find((i) => i.id === "ghostty")!;
    const patchedGhostty = patchConfigWithPalette(ghostty.content, ochre);
    const diff = buildLineDiff(ghostty.content, patchedGhostty);
    expect(diff.some((l) => l.kind === "del")).toBe(true);
    expect(diff.some((l) => l.kind === "add")).toBe(true);
  });
});
