import { contrastRatio, type CanonicalPalette } from "./color";

/**
 * Component playground: every choice is a token from the shipped themes/web/sienna.css, so a copied
 * snippet works with that file as is. Names are checked against it in tests/playground.test.ts.
 */
export interface PlaygroundToken {
  name: string;
  label: string;
  read: (p: CanonicalPalette) => string;
}

const TOKENS = {
  bg: { name: "bg", label: "Ground", read: (p) => p.surfaces.bg },
  bgSubtle: { name: "bg-subtle", label: "Subtle", read: (p) => p.surfaces.bgSubtle },
  bgElevated: { name: "bg-elevated", label: "Elevated", read: (p) => p.surfaces.bgElevated },
  selection: { name: "selection", label: "Selection", read: (p) => p.surfaces.selection },
  fg: { name: "fg", label: "Ink", read: (p) => p.surfaces.fg },
  fgSecondary: { name: "fg-secondary", label: "Soft ink", read: (p) => p.surfaces.fgSecondary },
  border: { name: "border", label: "Border", read: (p) => p.surfaces.border },
  inactive: { name: "inactive", label: "Inactive", read: (p) => p.surfaces.inactive },
  accentDark: { name: "accent-dark", label: "Dark sienna", read: (p) => p.accent.dark },
  accent: { name: "accent", label: "Terracotta", read: (p) => p.accent.primary },
  accentHover: { name: "accent-hover", label: "Hover clay", read: (p) => p.accent.hover },
  sageDark: { name: "sage-dark", label: "Dark sage", read: (p) => p.complements.sageDark },
  steelDark: { name: "steel-dark", label: "Dark steel", read: (p) => p.complements.steelDark },
  keyword: { name: "keyword", label: "Plum", read: (p) => p.syntax.keyword },
} satisfies Record<string, PlaygroundToken>;

export type TokenKey = keyof typeof TOKENS;
export type SlotId = "canvas" | "panel" | "ink" | "accent" | "rule";
export type ComponentId = "buttons" | "field" | "notice" | "card" | "tabs";
export type DensityId = "compact" | "regular" | "roomy";

export const SLOTS: Array<{ id: SlotId; label: string; options: TokenKey[] }> = [
  { id: "accent", label: "Accent", options: ["accentDark", "accent", "accentHover", "sageDark", "steelDark", "keyword"] },
  { id: "panel", label: "Panel", options: ["bgElevated", "bgSubtle", "bg", "selection"] },
  { id: "canvas", label: "Canvas", options: ["bg", "bgSubtle", "selection"] },
  { id: "ink", label: "Text", options: ["fg", "fgSecondary"] },
  { id: "rule", label: "Border", options: ["border", "inactive", "accent"] },
];

export const COMPONENTS: Array<{ id: ComponentId; label: string }> = [
  { id: "buttons", label: "Buttons" },
  { id: "field", label: "Field" },
  { id: "notice", label: "Notice" },
  { id: "card", label: "Card" },
  { id: "tabs", label: "Tabs" },
];

export const DENSITIES: Array<{ id: DensityId; label: string; y: number; x: number }> = [
  { id: "compact", label: "Compact", y: 6, x: 12 },
  { id: "regular", label: "Regular", y: 10, x: 18 },
  { id: "roomy", label: "Roomy", y: 14, x: 24 },
];

export const RADIUS_MAX = 24;

export interface PlaygroundConfig {
  component: ComponentId;
  slots: Record<SlotId, TokenKey>;
  radius: number;
  density: DensityId;
}

export const DEFAULT_PLAYGROUND: PlaygroundConfig = {
  component: "buttons",
  slots: { accent: "accentDark", panel: "bgElevated", canvas: "bg", ink: "fg", rule: "border" },
  radius: 12,
  density: "regular",
};

export const token = (key: TokenKey): PlaygroundToken => TOKENS[key];
export const tokenKeys = Object.keys(TOKENS) as TokenKey[];
export const cssVar = (key: TokenKey): string => `var(--sienna-${TOKENS[key].name})`;

/** Text on an accent fill: whichever of the two ends of the palette reads better there. */
export function labelTokenFor(accentHex: string, p: CanonicalPalette): TokenKey {
  return contrastRatio(p.surfaces.bgElevated, accentHex) >= contrastRatio(p.surfaces.fg, accentHex)
    ? "bgElevated"
    : "fg";
}

export interface ResolvedStyle {
  canvas: string;
  panel: string;
  ink: string;
  accent: string;
  rule: string;
  label: string;
  radius: number;
  y: number;
  x: number;
}

export function resolveStyle(config: PlaygroundConfig, p: CanonicalPalette): ResolvedStyle {
  const hex = (slot: SlotId) => token(config.slots[slot]).read(p);
  const accent = hex("accent");
  const { x, y } = densityOf(config);
  return {
    canvas: hex("canvas"),
    panel: hex("panel"),
    ink: hex("ink"),
    accent,
    rule: hex("rule"),
    label: token(labelTokenFor(accent, p)).read(p),
    radius: config.radius,
    x,
    y,
  };
}

function densityOf(config: PlaygroundConfig): { x: number; y: number } {
  return DENSITIES.find((d) => d.id === config.density) ?? DENSITIES[1];
}

export interface AuditRow {
  id: "text" | "accentText" | "label";
  label: string;
  ratio: number;
  pass: boolean;
}

/** The three text pairs every playground component uses, held to WCAG AA for normal text. */
export function auditStyle(style: ResolvedStyle): AuditRow[] {
  const row = (id: AuditRow["id"], label: string, a: string, b: string): AuditRow => {
    const ratio = contrastRatio(a, b);
    return { id, label, ratio, pass: ratio >= 4.5 };
  };
  return [
    row("text", "Text on panel", style.ink, style.panel),
    row("accentText", "Accent on panel", style.accent, style.panel),
    row("label", "Label on accent", style.label, style.accent),
  ];
}

/** First accent token that passes every pair in all the given palettes, or null if none does. */
export function suggestAccent(config: PlaygroundConfig, palettes: CanonicalPalette[]): TokenKey | null {
  const options = SLOTS.find((s) => s.id === "accent")?.options ?? [];
  return (
    options.find((accent) =>
      palettes.every((p) =>
        auditStyle(resolveStyle({ ...config, slots: { ...config.slots, accent } }, p)).every((r) => r.pass)
      )
    ) ?? null
  );
}

const HTML: Record<ComponentId, string> = {
  buttons: `<div class="panel">
  <button class="btn btn-solid">Save</button>
  <button class="btn btn-outline">Compare</button>
  <button class="btn btn-text">Reset</button>
</div>`,
  field: `<div class="panel">
  <label class="field-label" for="hex">Hex value</label>
  <input class="field" id="hex" value="#B85535" />
</div>`,
  notice: `<div class="panel notice" role="status">
  <p><strong>Theme installed.</strong> Your old file is saved as sienna.sienna.bak.</p>
  <button class="btn btn-text">Dismiss</button>
</div>`,
  card: `<article class="panel">
  <h3>Kiln schedule</h3>
  <p>Ramp to 1040 degrees, then hold.</p>
  <progress class="meter" value="60" max="100">60%</progress>
  <button class="btn btn-solid">Raise heat</button>
</article>`,
  tabs: `<div class="panel">
  <div class="tabs" role="tablist" aria-label="Pigment">
    <button class="tab" role="tab" id="tab-raw" aria-controls="panel-raw" aria-selected="true">Raw</button>
    <button class="tab" role="tab" id="tab-burnt" aria-controls="panel-burnt" aria-selected="false" tabindex="-1">Burnt</button>
  </div>
  <div role="tabpanel" id="panel-raw" aria-labelledby="tab-raw">Yellow-brown earth.</div>
  <div role="tabpanel" id="panel-burnt" aria-labelledby="tab-burnt" hidden>Fired until it turns red.</div>
</div>`,
};

export function buildHtml(config: PlaygroundConfig): string {
  return HTML[config.component];
}

/** CSS for the current component. Exports are Sienna Light only, so the label colour is picked in light. */
export function buildCss(config: PlaygroundConfig, light: CanonicalPalette, tokensUrl: string): string {
  const { slots, radius, component } = config;
  const { x, y } = densityOf(config);
  const label = labelTokenFor(token(slots.accent).read(light), light);
  const accent = cssVar(slots.accent);
  const rule = (selector: string, lines: string[]) => `${selector} {\n${lines.map((l) => `  ${l};`).join("\n")}\n}`;

  const btn = rule(".btn", [
    `padding: ${y}px ${x}px`,
    "border: 1px solid transparent",
    `border-radius: ${radius}px`,
    "font: inherit",
    "font-weight: 600",
    "cursor: pointer",
  ]);
  const solid = rule(".btn-solid", [`background: ${accent}`, `color: ${cssVar(label)}`]);
  const text = rule(".btn-text", ["background: transparent", `color: ${accent}`]);

  const parts: Record<ComponentId, string[]> = {
    buttons: [
      btn,
      solid,
      rule(".btn-outline", ["background: transparent", `border-color: ${cssVar(slots.rule)}`, `color: ${cssVar(slots.ink)}`]),
      text,
    ],
    field: [
      rule(".field-label", ["display: block", "margin-bottom: 6px", "font-weight: 600"]),
      rule(".field", [
        "box-sizing: border-box",
        "width: 100%",
        `padding: ${y}px ${x}px`,
        `border: 1px solid ${cssVar(slots.rule)}`,
        `border-radius: ${radius}px`,
        `background: ${cssVar(slots.canvas)}`,
        "color: inherit",
        "font: inherit",
      ]),
      rule(".field:focus-visible", [`outline: 2px solid ${accent}`, "outline-offset: 2px"]),
    ],
    notice: [
      rule(".notice", ["display: flex", "align-items: center", "justify-content: space-between", "gap: 16px"]),
      btn,
      text,
    ],
    card: [
      rule(".meter", ["display: block", "width: 100%", "margin: 16px 0", `accent-color: ${accent}`]),
      btn,
      solid,
    ],
    tabs: [
      rule(".tabs", ["display: flex", "gap: 4px", `border-bottom: 1px solid ${cssVar(slots.rule)}`]),
      rule(".tab", [
        `padding: ${y}px ${x}px`,
        "border: 0",
        "border-bottom: 2px solid transparent",
        "background: transparent",
        "color: inherit",
        "font: inherit",
        "cursor: pointer",
      ]),
      rule('.tab[aria-selected="true"]', [`border-color: ${accent}`, `color: ${accent}`, "font-weight: 600"]),
      rule('[role="tabpanel"]', [`padding-top: ${y + 6}px`]),
    ],
  };

  return [
    `/* Tokens: curl -fsSL "${tokensUrl}" -o sienna.css */`,
    rule("body", [`background: ${cssVar(slots.canvas)}`]),
    rule(".panel", [
      `padding: ${x + 6}px`,
      `border: 1px solid ${cssVar(slots.rule)}`,
      `border-radius: ${radius}px`,
      `background: ${cssVar(slots.panel)}`,
      `color: ${cssVar(slots.ink)}`,
    ]),
    ...parts[component],
  ].join("\n\n");
}
