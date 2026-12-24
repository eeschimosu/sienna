import {
  buildLivePalette,
  contrastRatio,
  patchConfigWithPalette,
  wcagGrade,
  type PigmentControls,
} from "./color";
import { SITE_URL } from "./site";

interface IntegrationRecord {
  id: string;
  name: string;
  category: string;
  mode: string;
  filename: string;
  dest: string;
  installCmd: string;
  note: string;
  content: string;
}

export interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: {
    readOnlyHint?: boolean;
  };
  execute: (args: Record<string, unknown>) => Promise<unknown> | unknown;
}

export interface ModelContextLike {
  registerTool: (tool: WebMcpToolDefinition) => void;
}

export interface NavigatorWithModelContext {
  modelContext?: ModelContextLike;
}

// Keep the 76 kB integrations payload off the initial critical path — load lazily on tool call
const INTEGRATION_IDS = [
  "ghostty", "iterm2", "terminal", "tmux", "neovim", "vscode", "xcode",
  "btop", "yazi", "superfile", "television", "lazygit", "lazydocker",
  "delta", "fzf", "bat", "fastfetch", "dooit", "slumber", "nap",
  "harlequin", "abtop", "onefetch", "wtfutil", "alfred", "chrome",
  "web-css", "ios-swiftui", "android-compose", "android-xml",
] as const;

let cachedIntegrations: IntegrationRecord[] | null = null;
async function loadIntegrations(): Promise<IntegrationRecord[]> {
  if (!cachedIntegrations) {
    const mod = await import("../data/integrations.json");
    cachedIntegrations = mod.default as IntegrationRecord[];
  }
  return cachedIntegrations;
}

function clampControls(args: Record<string, unknown>): PigmentControls {
  const clamp = (raw: unknown, min: number, max: number): number => {
    if (raw === undefined || raw === null || raw === "") return 0;
    const n = Number(raw);
    if (!Number.isFinite(n)) return 0;
    return Math.max(min, Math.min(max, Math.round(n)));
  };
  return {
    hueShift: clamp(args.hueShift, -24, 24),
    warmth: clamp(args.warmth, -15, 15),
    paperTone: clamp(args.paperTone, -4, 3),
  };
}

let registered = false;

/**
 * Registers read-only Sienna compute/export tools via the WebMCP
 * `navigator.modelContext.registerTool` API when supported by the browser.
 */
export function registerSiennaWebMcpTools(
  targetNavigator?: NavigatorWithModelContext,
  origin?: string
): string[] {
  const nav =
    targetNavigator ??
    (typeof navigator !== "undefined" ? (navigator as unknown as NavigatorWithModelContext) : undefined);

  if (!nav?.modelContext || typeof nav.modelContext.registerTool !== "function") {
    return [];
  }

  if (!targetNavigator && registered) {
    return [];
  }

  const baseOrigin =
    origin ?? (typeof window !== "undefined" ? window.location.origin : SITE_URL);

  const tools: WebMcpToolDefinition[] = [
    {
      name: "generate_sienna_palette",
      description:
        "Generate the canonical or pigment-tuned Sienna light palette and verify WCAG 2.1 contrast ratios on parchment.",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          hueShift: { type: "integer", minimum: -24, maximum: 24, default: 0 },
          warmth: { type: "integer", minimum: -15, maximum: 15, default: 0 },
          paperTone: { type: "integer", minimum: -4, maximum: 3, default: 0 },
        },
      },
      annotations: { readOnlyHint: true },
      execute: (args = {}) => {
        const controls = clampControls(args);
        const palette = buildLivePalette(controls);
        const inkOnCream = Number(contrastRatio(palette.surfaces.fg, palette.surfaces.bg).toFixed(2));
        const accentOnCream = Number(contrastRatio(palette.accent.primary, palette.surfaces.bg).toFixed(2));
        const accentDarkOnCream = Number(contrastRatio(palette.accent.dark, palette.surfaces.bg).toFixed(2));
        const whiteOnAccentDark = Number(
          contrastRatio(palette.surfaces.bgElevated, palette.accent.dark).toFixed(2)
        );
        return {
          controls,
          palette,
          contrast: {
            inkOnCream: { ratio: inkOnCream, grade: wcagGrade(inkOnCream) },
            accentOnCream: { ratio: accentOnCream, grade: wcagGrade(accentOnCream) },
            accentDarkOnCream: { ratio: accentDarkOnCream, grade: wcagGrade(accentDarkOnCream) },
            whiteOnAccentDark: { ratio: whiteOnAccentDark, grade: wcagGrade(whiteOnAccentDark) },
          },
        };
      },
    },
    {
      name: "export_terminal_theme",
      description:
        "Export the ready-to-use Sienna configuration file for any of 30 terminal, editor, TUI, desktop, web, iOS, or Android integrations.",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id"],
        properties: {
          id: { type: "string", enum: [...INTEGRATION_IDS] },
          hueShift: { type: "integer", minimum: -24, maximum: 24, default: 0 },
          warmth: { type: "integer", minimum: -15, maximum: 15, default: 0 },
          paperTone: { type: "integer", minimum: -4, maximum: 3, default: 0 },
        },
      },
      annotations: { readOnlyHint: true },
      execute: async (args = {}) => {
        const integrations = await loadIntegrations();
        const id = typeof args.id === "string" ? args.id.trim() : "";
        const item = integrations.find((i) => i.id === id);
        if (!item) {
          return {
            error: `Unknown integration '${id}'`,
            available: integrations.map((i) => i.id),
          };
        }
        const controls = clampControls(args);
        const palette = buildLivePalette(controls);
        const content = patchConfigWithPalette(item.content, palette);
        const qs =
          controls.hueShift || controls.warmth || controls.paperTone
            ? `?h=${controls.hueShift}&w=${controls.warmth}&p=${controls.paperTone}`
            : "";
        return {
          id: item.id,
          name: item.name,
          filename: item.filename,
          dest: item.dest,
          installCmd: item.installCmd,
          exportUrl: `${baseOrigin}/api/export/${item.id}${qs}`,
          content,
        };
      },
    },
  ];

  const names: string[] = [];
  for (const tool of tools) {
    try {
      nav.modelContext.registerTool(tool);
      names.push(tool.name);
    } catch {
      // Ignore individual tool registration failure on experimental browser implementations
    }
  }

  if (!targetNavigator) {
    registered = true;
  }
  return names;
}
