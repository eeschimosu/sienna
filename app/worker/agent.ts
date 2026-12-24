import paletteData from "../src/data/palette.json";
import integrationsData from "../src/data/integrations.json";
import {
  buildLivePalette,
  contrastRatio,
  patchConfigWithPalette,
  wcagGrade,
  type PigmentControls,
} from "../src/lib/color";

export interface IntegrationRecord {
  id: string;
  name: string;
  category: string;
  mode: string;
  file: string;
  filename: string;
  dest: string;
  installCmd: string;
  note: string;
  content: string;
}

export const INTEGRATIONS = integrationsData as IntegrationRecord[];
export const MCP_PROTOCOL_VERSION = "2025-06-18";

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 60;
const rateBuckets = new Map<string, number[]>();

export function resetRateLimitStore(): void {
  rateBuckets.clear();
}

export function checkRateLimit(
  clientKey: string,
  now = Date.now()
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const existing = rateBuckets.get(clientKey) ?? [];
  const recent = existing.filter((ts) => ts > cutoff);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000));
    rateBuckets.set(clientKey, recent);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  recent.push(now);
  rateBuckets.set(clientKey, recent);
  // Keep isolate map bounded
  if (rateBuckets.size > 2000) {
    for (const [k, stamps] of rateBuckets) {
      if (stamps.every((ts) => ts <= cutoff)) rateBuckets.delete(k);
    }
  }
  return {
    allowed: true,
    remaining: Math.max(0, RATE_LIMIT_MAX_REQUESTS - recent.length),
    retryAfterSeconds: 0,
  };
}

export function clampControls(input: {
  hueShift?: unknown;
  warmth?: unknown;
  paperTone?: unknown;
}): PigmentControls {
  const clamp = (raw: unknown, min: number, max: number): number => {
    if (raw === undefined || raw === null || raw === "") return 0;
    const n = Number(raw);
    if (!Number.isFinite(n)) return 0;
    return Math.max(min, Math.min(max, Math.round(n)));
  };
  return {
    hueShift: clamp(input.hueShift, -24, 24),
    warmth: clamp(input.warmth, -15, 15),
    paperTone: clamp(input.paperTone, -4, 3),
  };
}

export function computePaletteResult(controls: PigmentControls, origin: string) {
  const live = buildLivePalette(controls);
  const inkOnCream = Number(contrastRatio(live.surfaces.fg, live.surfaces.bg).toFixed(2));
  const accentOnCream = Number(contrastRatio(live.accent.primary, live.surfaces.bg).toFixed(2));
  const accentDarkOnCream = Number(contrastRatio(live.accent.dark, live.surfaces.bg).toFixed(2));
  const whiteOnAccentDark = Number(
    contrastRatio(live.surfaces.bgElevated, live.accent.dark).toFixed(2)
  );

  const qs = new URLSearchParams();
  if (controls.hueShift !== 0) qs.set("h", String(controls.hueShift));
  if (controls.warmth !== 0) qs.set("w", String(controls.warmth));
  if (controls.paperTone !== 0) qs.set("p", String(controls.paperTone));
  const qStr = qs.toString();

  return {
    controls,
    palette: live,
    contrast: {
      inkOnCream: { ratio: inkOnCream, grade: wcagGrade(inkOnCream) },
      accentOnCream: { ratio: accentOnCream, grade: wcagGrade(accentOnCream) },
      accentDarkOnCream: { ratio: accentDarkOnCream, grade: wcagGrade(accentDarkOnCream) },
      whiteOnAccentDark: { ratio: whiteOnAccentDark, grade: wcagGrade(whiteOnAccentDark) },
    },
    studioUrl: `${origin}/${qStr ? `?${qStr}` : ""}`,
    apiUrl: `${origin}/api/palette${qStr ? `?${qStr}` : ""}`,
  };
}

export function computeThemeExport(id: string, controls: PigmentControls, origin: string) {
  const item = INTEGRATIONS.find((entry) => entry.id === id);
  if (!item) return null;

  const live = buildLivePalette(controls);
  const content = patchConfigWithPalette(item.content, live);
  const qs = new URLSearchParams();
  if (controls.hueShift !== 0) qs.set("h", String(controls.hueShift));
  if (controls.warmth !== 0) qs.set("w", String(controls.warmth));
  if (controls.paperTone !== 0) qs.set("p", String(controls.paperTone));
  const qStr = qs.toString();

  return {
    id: item.id,
    name: item.name,
    category: item.category,
    mode: item.mode,
    filename: item.filename,
    dest: item.dest,
    installCmd: item.installCmd,
    note: item.note,
    controls,
    curlCommand: `curl -fsSL "${origin}/i/${item.id}${qStr ? `?${qStr}` : ""}"`,
    exportUrl: `${origin}/api/export/${item.id}${qStr ? `?${qStr}` : ""}`,
    content,
  };
}

export const MCP_TOOLS = [
  {
    name: "generate_sienna_palette",
    title: "Generate Sienna Palette & WCAG Contrast",
    description:
      "Compute the canonical or tuned Sienna warm parchment + burnt terracotta color palette with live WCAG 2.1 contrast ratios and shareable URLs.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        hueShift: {
          type: "integer",
          minimum: -24,
          maximum: 24,
          default: 0,
          description: "Terracotta hue shift in degrees (-24 to +24).",
        },
        warmth: {
          type: "integer",
          minimum: -15,
          maximum: 15,
          default: 0,
          description: "Pigment saturation/warmth adjustment (-15 to +15).",
        },
        paperTone: {
          type: "integer",
          minimum: -4,
          maximum: 3,
          default: 0,
          description: "Parchment background lightness shift (-4 to +3).",
        },
      },
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: "export_terminal_theme",
    title: "Export Sienna Theme Config",
    description:
      "Return the ready-to-install configuration file for any of Sienna's 30 supported terminals, editors, TUIs, desktop apps, web CSS, iOS SwiftUI, or Android targets, dynamically patched with optional pigment tuning.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["id"],
      properties: {
        id: {
          type: "string",
          enum: INTEGRATIONS.map((i) => i.id),
          description: "Integration identifier (e.g., ghostty, neovim, tmux, iterm2, web-css, ios-swiftui, android-compose).",
        },
        hueShift: {
          type: "integer",
          minimum: -24,
          maximum: 24,
          default: 0,
          description: "Optional terracotta hue shift (-24 to +24).",
        },
        warmth: {
          type: "integer",
          minimum: -15,
          maximum: 15,
          default: 0,
          description: "Optional pigment saturation/warmth shift (-15 to +15).",
        },
        paperTone: {
          type: "integer",
          minimum: -4,
          maximum: 3,
          default: 0,
          description: "Optional parchment brightness shift (-4 to +3).",
        },
      },
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
] as const;

export function buildMcpDiscovery(origin: string) {
  return {
    name: "sienna-studio",
    version: paletteData.version,
    description:
      "Read-only Sienna theme palette generator, WCAG contrast verifier, and 30-target config exporter.",
    protocolVersion: MCP_PROTOCOL_VERSION,
    transport: {
      type: "streamable-http",
      url: `${origin}/mcp`,
    },
    documentation: {
      homepage: `${origin}/`,
      llms: `${origin}/llms.txt`,
      openapi: `${origin}/openapi.json`,
      repository: "https://github.com/eeschimosu/sienna",
    },
    authentication: {
      type: "none",
      readOnly: true,
    },
    rateLimit: {
      requestsPerMinute: RATE_LIMIT_MAX_REQUESTS,
    },
    tools: MCP_TOOLS,
  };
}

export function buildOpenApiSpec(origin: string) {
  const integrationIds = INTEGRATIONS.map((i) => i.id);
  const pigmentParams = [
    {
      name: "h",
      in: "query",
      description: "Terracotta hue shift in degrees (clamped to -24..24).",
      required: false,
      schema: { type: "integer", minimum: -24, maximum: 24, default: 0 },
    },
    {
      name: "w",
      in: "query",
      description: "Pigment saturation/warmth shift (clamped to -15..15).",
      required: false,
      schema: { type: "integer", minimum: -15, maximum: 15, default: 0 },
    },
    {
      name: "p",
      in: "query",
      description: "Parchment brightness shift (clamped to -4..3).",
      required: false,
      schema: { type: "integer", minimum: -4, maximum: 3, default: 0 },
    },
  ];

  return {
    openapi: "3.1.0",
    info: {
      title: "Sienna Studio Edge API",
      version: paletteData.version,
      summary: "Warm parchment and burnt terracotta theme generator & 30-target exporter",
      description:
        "Canonical Sienna color palette, live WCAG contrast calculation, 30 ready-to-pipe terminal/editor/TUI/web/mobile theme configs, dynamic SVG OpenGraph specimen, and Streamable HTTP MCP endpoint.",
      license: {
        name: "MIT",
        identifier: "MIT",
      },
      contact: {
        name: "sienna",
        url: "https://github.com/eeschimosu/sienna",
      },
    },
    servers: [{ url: origin, description: "Sienna Studio Cloudflare Workers edge" }],
    paths: {
      "/api/health": {
        get: {
          operationId: "getHealth",
          summary: "Service health and integration count",
          responses: {
            "200": {
              description: "Healthy service status",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    required: ["ok", "service", "version", "integrations", "appearance"],
                    properties: {
                      ok: { type: "boolean" },
                      service: { type: "string" },
                      version: { type: "string" },
                      integrations: { type: "integer" },
                      appearance: { type: "string", enum: ["light"] },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/palette": {
        get: {
          operationId: "getPalette",
          summary: "Get canonical or tuned Sienna palette and WCAG contrast ratios",
          parameters: pigmentParams,
          responses: {
            "200": {
              description: "Palette tokens and contrast ratios on parchment",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    required: ["controls", "palette", "contrast"],
                    properties: {
                      controls: {
                        type: "object",
                        properties: {
                          hueShift: { type: "integer" },
                          warmth: { type: "integer" },
                          paperTone: { type: "integer" },
                        },
                      },
                      palette: { type: "object" },
                      contrast: {
                        type: "object",
                        properties: {
                          inkOnCream: { type: "number" },
                          accentOnCream: { type: "number" },
                          accentDarkOnCream: { type: "number" },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/integrations": {
        get: {
          operationId: "listIntegrations",
          summary: "List and filter all 30 Sienna integrations",
          parameters: [
            {
              name: "category",
              in: "query",
              required: false,
              schema: {
                type: "string",
                enum: ["All", "Terminals", "Editors", "TUIs", "Desktop", "Web & Mobile"],
              },
            },
            {
              name: "q",
              in: "query",
              required: false,
              description: "Case-insensitive filter matching id, name, or filename.",
              schema: { type: "string" },
            },
          ],
          responses: {
            "200": {
              description: "Filtered integration metadata and export URLs",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    required: ["count", "integrations"],
                    properties: {
                      count: { type: "integer" },
                      integrations: {
                        type: "array",
                        items: {
                          type: "object",
                          properties: {
                            id: { type: "string", enum: integrationIds },
                            name: { type: "string" },
                            category: { type: "string" },
                            mode: { type: "string", enum: ["write", "snippet", "manual", "export"] },
                            filename: { type: "string" },
                            dest: { type: "string" },
                            installCmd: { type: "string" },
                            exportUrl: { type: "string" },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/export/{id}": {
        get: {
          operationId: "exportIntegrationConfig",
          summary: "Download raw ready-to-pipe config file for a target app",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string", enum: integrationIds },
            },
            ...pigmentParams,
          ],
          responses: {
            "200": {
              description: "Raw configuration text patched with active pigment controls",
              content: {
                "text/plain": {
                  schema: { type: "string" },
                },
              },
            },
            "404": {
              description: "Unknown integration id",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      error: { type: "string" },
                      available: { type: "array", items: { type: "string" } },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/try": {
        get: {
          operationId: "trySiennaInTerminal",
          summary: "Live terminal Try-it-on OSC colour sequence + specimen (redirects HTML browsers to /)",
          parameters: pigmentParams,
          responses: {
            "200": {
              description: "OSC 4/10/11/12 colour sequences and parchment specimen",
              content: { "text/plain": { schema: { type: "string" } } },
            },
            "302": { description: "Redirect to Sienna Studio for HTML browsers" },
          },
        },
      },
      "/reset": {
        get: {
          operationId: "resetTerminalColours",
          summary: "Restore original terminal colours via OSC 104/110/111/112 (redirects HTML browsers to /)",
          responses: {
            "200": {
              description: "OSC 104/110/111/112 reset sequence",
              content: { "text/plain": { schema: { type: "string" } } },
            },
            "302": { description: "Redirect to Sienna Studio for HTML browsers" },
          },
        },
      },
      "/i/{id}": {
        get: {
          operationId: "vanityExportRedirect",
          summary: "Short curl redirect to /api/export/{id} preserving ?h=&w=&p=",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string", enum: integrationIds },
            },
            ...pigmentParams,
          ],
          responses: {
            "302": {
              description: "Redirects to /api/export/{id}",
            },
            "404": {
              description: "Unknown integration id",
            },
          },
        },
      },
      "/api/og.svg": {
        get: {
          operationId: "getOgSpecimenSvg",
          summary: "Dynamic 1200x630 OpenGraph SVG color specimen",
          parameters: pigmentParams,
          responses: {
            "200": {
              description: "SVG specimen card",
              content: {
                "image/svg+xml": {
                  schema: { type: "string" },
                },
              },
            },
          },
        },
      },
      "/.well-known/mcp.json": {
        get: {
          operationId: "getMcpDiscovery",
          summary: "Model Context Protocol server discovery manifest",
          responses: {
            "200": {
              description: "MCP transport and tool catalog",
              content: {
                "application/json": {
                  schema: { type: "object" },
                },
              },
            },
          },
        },
      },
      "/mcp": {
        post: {
          operationId: "callMcpJsonRpc",
          summary: "Streamable HTTP MCP JSON-RPC 2.0 endpoint (read-only, rate-limited)",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["jsonrpc", "method"],
                  properties: {
                    jsonrpc: { const: "2.0" },
                    id: { type: ["string", "integer", "null"] },
                    method: {
                      type: "string",
                      enum: ["initialize", "notifications/initialized", "ping", "tools/list", "tools/call"],
                    },
                    params: { type: "object" },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "JSON-RPC 2.0 response",
              content: {
                "application/json": {
                  schema: { type: "object" },
                },
              },
            },
            "202": {
              description: "Notification accepted",
            },
            "400": {
              description: "Invalid JSON or malformed JSON-RPC 2.0 request",
            },
            "429": {
              description: "Rate limit exceeded",
            },
          },
        },
      },
    },
  };
}

export function buildLlmsTxt(origin: string): string {
  const grouped = new Map<string, string[]>();
  for (const item of INTEGRATIONS) {
    const list = grouped.get(item.category) ?? [];
    list.push(`\`${item.id}\` (${item.name})`);
    grouped.set(item.category, list);
  }

  const catalogLines = [...grouped.entries()]
    .map(([cat, entries]) => `- **${cat}**: ${entries.join(", ")}`)
    .join("\n");

  return `# Sienna Studio

> Warm parchment (\`#FAF9F5\`), charcoal ink (\`#1a1a1a\`, 16.5:1 WCAG AAA), and burnt terracotta (\`#D77757\` / Dark sienna \`#B85535\`) compiled from one canonical \`palette.json\` into 30 terminal, editor, TUI, desktop, web, iOS, and Android integrations. Light by default: all 30 shipped configs and every API export are Sienna Light. The website also offers a Sienna Dark preview.

## Homebrew Tap (macOS & Linux)

\`\`\`bash
brew install eeschimosu/tap/sienna
sienna install all
\`\`\`

- Repository: https://github.com/eeschimosu/sienna
- Homebrew Tap: https://github.com/eeschimosu/homebrew-tap
- Live Studio: ${origin}/
- Safe by design: dedicated theme files back up existing configs once to \`.sienna.bak\`; shared configs print clean raw snippets when piped (\`sienna preview delta >> ~/.gitconfig\`).

## 30 Supported Integrations

${catalogLines}

## Direct Config Curl & Edge API

- **Try it on live (zero install)**: \`curl -s ${origin}/try\` (recolours your terminal via OSC 4/10/11/12; undo with \`curl -s ${origin}/reset\`; supports \`?h=&w=&p=\`)
- **Short curl export**: \`curl -fsSL ${origin}/i/<id>\` (302 -> \`/api/export/<id>\`, supports \`?h=-24..24&w=-15..15&p=-4..3\`)
- **Palette + WCAG JSON**: \`GET ${origin}/api/palette?h=0&w=0&p=0\`
- **Integrations catalog**: \`GET ${origin}/api/integrations?category=&q=\`
- **Raw patched config**: \`GET ${origin}/api/export/<id>\`
- **Dynamic OG specimen**: \`GET ${origin}/api/og.svg\`
- **Service health**: \`GET ${origin}/api/health\`

## Agent-Ready Specifications

- **OpenAPI 3.1**: \`GET ${origin}/openapi.json\` (alias: \`GET ${origin}/api/openapi.json\`)
- **MCP Discovery**: \`GET ${origin}/.well-known/mcp.json\`
- **Streamable HTTP MCP**: \`POST ${origin}/mcp\` (JSON-RPC 2.0, read-only, rate-limited to 60 req/min)
  - Tools: \`generate_sienna_palette\`, \`export_terminal_theme\`
- **WebMCP**: Browser agents with \`navigator.modelContext.registerTool\` automatically receive \`generate_sienna_palette\` and \`export_terminal_theme\` on \`${origin}/\`.
`;
}

interface JsonRpcRequest {
  jsonrpc?: unknown;
  id?: string | number | null;
  method?: unknown;
  params?: Record<string, unknown>;
}

export function handleMcpJsonRpc(
  rawBody: unknown,
  origin: string
): { status: number; body: Record<string, unknown> | null } {
  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return {
      status: 400,
      body: {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32600, message: "Invalid Request: expected JSON-RPC 2.0 object" },
      },
    };
  }

  const req = rawBody as JsonRpcRequest;
  const isNotification = !Object.prototype.hasOwnProperty.call(req, "id");
  const id = req.id !== undefined ? req.id : null;

  if (req.jsonrpc !== "2.0" || typeof req.method !== "string") {
    return {
      status: 400,
      body: {
        jsonrpc: "2.0",
        id,
        error: { code: -32600, message: "Invalid Request: jsonrpc must be '2.0' and method a string" },
      },
    };
  }

  // Any JSON-RPC notification (no id) receives HTTP 202 with empty body per Streamable HTTP MCP spec
  if (isNotification) {
    return { status: 202, body: null };
  }

  switch (req.method) {
    case "initialize": {
      return {
        status: 200,
        body: {
          jsonrpc: "2.0",
          id,
          result: {
            protocolVersion: MCP_PROTOCOL_VERSION,
            capabilities: {
              tools: { listChanged: false },
            },
            serverInfo: {
              name: "sienna-studio",
              version: paletteData.version,
            },
            instructions:
              "Read-only Sienna palette & 30-target config exporter. Call generate_sienna_palette or export_terminal_theme.",
          },
        },
      };
    }

    case "notifications/initialized": {
      return { status: 202, body: null };
    }

    case "ping": {
      return {
        status: 200,
        body: { jsonrpc: "2.0", id, result: {} },
      };
    }

    case "tools/list": {
      return {
        status: 200,
        body: {
          jsonrpc: "2.0",
          id,
          result: { tools: MCP_TOOLS },
        },
      };
    }

    case "tools/call": {
      const params = req.params;
      if (!params || typeof params !== "object" || typeof params.name !== "string") {
        return {
          status: 400,
          body: {
            jsonrpc: "2.0",
            id,
            error: { code: -32602, message: "Invalid params: expected { name, arguments }" },
          },
        };
      }

      const args =
        params.arguments && typeof params.arguments === "object"
          ? (params.arguments as Record<string, unknown>)
          : {};

      if (params.name === "generate_sienna_palette") {
        const controls = clampControls({
          hueShift: args.hueShift,
          warmth: args.warmth,
          paperTone: args.paperTone,
        });
        const data = computePaletteResult(controls, origin);
        return {
          status: 200,
          body: {
            jsonrpc: "2.0",
            id,
            result: {
              content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
              structuredContent: data,
              isError: false,
            },
          },
        };
      }

      if (params.name === "export_terminal_theme") {
        const targetId = typeof args.id === "string" ? args.id.trim() : "";
        if (!targetId) {
          return {
            status: 400,
            body: {
              jsonrpc: "2.0",
              id,
              error: {
                code: -32602,
                message: "Invalid params: export_terminal_theme requires string argument 'id'",
              },
            },
          };
        }

        const controls = clampControls({
          hueShift: args.hueShift,
          warmth: args.warmth,
          paperTone: args.paperTone,
        });
        const exported = computeThemeExport(targetId, controls, origin);
        if (!exported) {
          return {
            status: 200,
            body: {
              jsonrpc: "2.0",
              id,
              result: {
                content: [
                  {
                    type: "text",
                    text: JSON.stringify(
                      {
                        error: `Unknown integration '${targetId}'`,
                        available: INTEGRATIONS.map((i) => i.id),
                      },
                      null,
                      2
                    ),
                  },
                ],
                isError: true,
              },
            },
          };
        }

        return {
          status: 200,
          body: {
            jsonrpc: "2.0",
            id,
            result: {
              content: [{ type: "text", text: exported.content }],
              structuredContent: exported,
              isError: false,
            },
          },
        };
      }

      return {
        status: 200,
        body: {
          jsonrpc: "2.0",
          id,
          error: { code: -32601, message: `Unknown tool: '${params.name}'` },
        },
      };
    }

    default: {
      return {
        status: 200,
        body: {
          jsonrpc: "2.0",
          id,
          error: { code: -32601, message: `Method not found: '${req.method}'` },
        },
      };
    }
  }
}
