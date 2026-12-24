import canonicalPalette from "../data/palette.json";

export type CanonicalPalette = typeof canonicalPalette & {
  surfaces: typeof canonicalPalette.surfaces & {
    stone?: string;
  };
};

export type ThemeMode = "light" | "dark";

export const CANONICAL_STONE = "#EFE9DF";

const LIGHT_BASE: CanonicalPalette = {
  ...canonicalPalette,
  surfaces: { ...canonicalPalette.surfaces, stone: CANONICAL_STONE },
};

/**
 * Sienna Dark: a preview on this site only. The 30 shipped configs and the public API stay light,
 * so these tokens deliberately live here and not in palette.json.
 * Roles keep their meaning: accent.dark is the strong accent for text and fills, and
 * surfaces.bgElevated is the ink that sits on such a fill.
 */
const DARK_BASE: CanonicalPalette = {
  ...canonicalPalette,
  appearance: "dark",
  surfaces: {
    bg: "#211813",
    stone: "#2A1F18",
    bgSubtle: "#2E231C",
    bgElevated: "#1B120D",
    fg: "#F6ECDF",
    fgSecondary: "#E4D7C6",
    selection: "#4A372A",
    border: "#4B3A2E",
    inactive: "#806C5B",
    meterBg: "#6B3E2B",
    indent: "#33271F",
  },
  accent: {
    primary: "#E08A68",
    hover: "#EBA184",
    dark: "#EE9F7D",
    cursor: "#E8926F",
    light: "#6B3E2B",
    warm: "#E8A87C",
  },
  complements: {
    golden: "#DDB184",
    caramel: "#D2A074",
    sage: "#9DBF92",
    sageDark: "#A6C89A",
    sageLight: "#B9D3B0",
    steel: "#93AABF",
    steelDark: "#9FB5C9",
    steelLight: "#B4C5D5",
    warmMid: "#8E7A69",
  },
  syntax: {
    comment: "#A89684",
    string: "#8FC99D",
    keyword: "#BBA4EE",
    function: "#8ABBE6",
    type: "#DFB66C",
    number: "#F2976F",
    variable: "#E4D7C6",
    error: "#F28F86",
    warning: "#E3B566",
    info: "#8ABBE6",
    added: "#8FC99D",
    diffAddBg: "#25382A",
    diffAddEmphBg: "#34523B",
    diffDelBg: "#4A2623",
    diffDelEmphBg: "#6B3430",
    diffChangeBg: "#413722",
  },
  ansi: [
    "#3A2C23", "#F28F86", "#8FC99D", "#E3B566", "#8ABBE6", "#BBA4EE", "#9FB5C9", "#E4D7C6",
    "#A89684", "#E08A68", "#A6C89A", "#DFB66C", "#93AABF", "#EE9F7D", "#9DBF92", "#F6ECDF",
  ].map((hex, i) => ({
    ...canonicalPalette.ansi[i],
    hex,
    role: { 0: "umber", 7: "soft cream", 13: "bright sienna", 15: "cream" }[i] ?? canonicalPalette.ansi[i].role,
  })),
};

export function getStoneSurface(palette: CanonicalPalette): string {
  return palette.surfaces.stone ?? CANONICAL_STONE;
}

export function getCompliantPillFill(palette: CanonicalPalette): string {
  // On umber the pigment itself is bright enough to carry a label; on parchment its dark shade is
  const fill = palette.appearance === "dark" ? palette.accent.primary : palette.accent.dark;
  return contrastRatio(palette.surfaces.bgElevated, fill) >= 4.5 ? fill : palette.surfaces.fg;
}

export interface PigmentControls {
  hueShift: number;      // -24 to +24 degrees around terracotta
  warmth: number;        // -15 to +15 saturation/warmth
  paperTone: number;     // -4 to +3 lightness shift on cream parchment
}

export const DEFAULT_CONTROLS: PigmentControls = {
  hueShift: 0,
  warmth: 0,
  paperTone: 0,
};

export interface PigmentPreset {
  id: string;
  label: string;
  note: string;
  controls: PigmentControls;
}

export const PIGMENT_PRESETS: PigmentPreset[] = [
  {
    id: "canonical",
    label: "Burnt Sienna",
    note: "Canonical #FAF9F5 + #D77757",
    controls: { hueShift: 0, warmth: 0, paperTone: 0 },
  },
  {
    id: "tuscan",
    label: "Tuscan Clay",
    note: "Richer terracotta, toasted parchment",
    controls: { hueShift: -8, warmth: 10, paperTone: -2 },
  },
  {
    id: "linen",
    label: "Sun-Bleached Linen",
    note: "Airier cream, softer coral clay",
    controls: { hueShift: 6, warmth: -8, paperTone: 2 },
  },
  {
    id: "ochre",
    label: "Roman Ochre",
    note: "Golden sienna accent, crisp ink",
    controls: { hueShift: 15, warmth: 6, paperTone: -1 },
  },
];

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }
  return [h, s * 100, l * 100];
}

export function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0,
    g = 0,
    b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

export function shiftHex(hex: string, dH: number, dS: number, dL: number): string {
  const [r, g, b] = hexToRgb(hex);
  const [h, s, l] = rgbToHsl(r, g, b);
  const [nr, ng, nb] = hslToRgb(h + dH, s + dS, l + dL);
  return rgbToHex(nr, ng, nb);
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

export function wcagGrade(ratio: number): "AAA" | "AA" | "AA Large" | "Low" {
  if (ratio >= 7) return "AAA";
  if (ratio >= 4.5) return "AA";
  if (ratio >= 3) return "AA Large";
  return "Low";
}

export function ensureMinContrast(
  hex: string,
  againstHexes: string[],
  minRatio = 4.5
): string {
  // Darken on light grounds, lighten on dark ones
  const step = againstHexes.some((bg) => relativeLuminance(bg) < 0.18) ? 2 : -2;
  let candidate = hex;
  const [r, g, b] = hexToRgb(hex);
  const [h, s, initialL] = rgbToHsl(r, g, b);
  let l = initialL;

  for (let i = 0; i < 30; i++) {
    if (againstHexes.every((bg) => contrastRatio(candidate, bg) >= minRatio)) {
      return candidate;
    }
    l = Math.max(8, Math.min(96, l + step));
    const [nr, ng, nb] = hslToRgb(h, s, l);
    candidate = rgbToHex(nr, ng, nb);
  }
  return candidate;
}

export function buildLivePalette(
  controls: PigmentControls,
  mode: ThemeMode = "light"
): CanonicalPalette {
  const { hueShift, warmth, paperTone } = controls;
  const base = mode === "dark" ? DARK_BASE : LIGHT_BASE;
  if (hueShift === 0 && warmth === 0 && paperTone === 0) return base;

  const s = base.surfaces;
  const a = base.accent;
  const c = base.complements;
  const x = base.syntax;

  const liveSurfaces = {
    ...s,
    bg: shiftHex(s.bg, hueShift * 0.2, warmth * 0.4, paperTone),
    stone: shiftHex(getStoneSurface(base), hueShift * 0.2, warmth * 0.4, paperTone),
    bgSubtle: shiftHex(s.bgSubtle, hueShift * 0.2, warmth * 0.4, paperTone),
    selection: shiftHex(s.selection, hueShift * 0.2, warmth * 0.4, paperTone * 0.8),
    border: shiftHex(s.border, hueShift * 0.2, warmth * 0.35, paperTone * 0.6),
    meterBg: shiftHex(s.meterBg, hueShift, warmth * 0.6, paperTone * 0.4),
  };

  // Guarantee >= 4.5:1 WCAG AA contrast for accent.dark against both its own label ink and the tuned ground
  const rawDark = shiftHex(a.dark, hueShift, warmth, 0);
  const compliantDark = ensureMinContrast(rawDark, [liveSurfaces.bgElevated, liveSurfaces.bg], 4.5);

  const liveAccent = {
    primary: shiftHex(a.primary, hueShift, warmth, 0),
    hover: shiftHex(a.hover, hueShift, warmth, 0),
    dark: compliantDark,
    cursor: shiftHex(a.cursor, hueShift, warmth, 0),
    light: shiftHex(a.light, hueShift, warmth * 0.6, paperTone * 0.4),
    warm: shiftHex(a.warm, hueShift, warmth * 0.7, 0),
  };

  const liveComplements = {
    ...c,
    golden: shiftHex(c.golden, hueShift * 0.6, warmth * 0.5, 0),
    caramel: shiftHex(c.caramel, hueShift * 0.7, warmth * 0.5, 0),
    sage: shiftHex(c.sage, hueShift * 0.15, warmth * 0.2, 0),
    sageDark: shiftHex(c.sageDark, hueShift * 0.15, warmth * 0.2, 0),
    steel: shiftHex(c.steel, hueShift * 0.15, warmth * 0.15, 0),
    steelDark: shiftHex(c.steelDark, hueShift * 0.15, warmth * 0.15, 0),
  };

  const liveSyntax = {
    ...x,
    number: shiftHex(x.number, hueShift, warmth * 0.7, 0),
  };

  const liveAnsi = base.ansi.map((slot) => {
    if (slot.slot === 6) return { ...slot, hex: liveComplements.steelDark };
    if (slot.slot === 9) return { ...slot, hex: liveAccent.primary };
    if (slot.slot === 10) return { ...slot, hex: liveComplements.sageDark };
    if (slot.slot === 12) return { ...slot, hex: liveComplements.steel };
    if (slot.slot === 13) return { ...slot, hex: liveAccent.dark };
    if (slot.slot === 14) return { ...slot, hex: liveComplements.sage };
    if (slot.slot === 15 && mode === "light") return { ...slot, hex: liveSurfaces.bg };
    return slot;
  });

  return {
    ...base,
    surfaces: liveSurfaces,
    accent: liveAccent,
    complements: liveComplements,
    syntax: liveSyntax,
    ansi: liveAnsi,
  };
}

export function floorContrast(ratio: number): string {
  return (Math.floor(ratio * 10) / 10).toFixed(1);
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function patchConfigWithPalette(
  rawConfig: string,
  live: CanonicalPalette
): string {
  const rawPairs: Array<[string, string]> = [
    [canonicalPalette.surfaces.bg, live.surfaces.bg],
    [canonicalPalette.surfaces.bgSubtle, live.surfaces.bgSubtle],
    [canonicalPalette.surfaces.selection, live.surfaces.selection],
    [canonicalPalette.surfaces.border, live.surfaces.border],
    [canonicalPalette.surfaces.meterBg, live.surfaces.meterBg],
    [canonicalPalette.accent.primary, live.accent.primary],
    [canonicalPalette.accent.hover, live.accent.hover],
    [canonicalPalette.accent.dark, live.accent.dark],
    [canonicalPalette.accent.cursor, live.accent.cursor],
    [canonicalPalette.accent.light, live.accent.light],
    [canonicalPalette.accent.warm, live.accent.warm],
    [canonicalPalette.complements.caramel, live.complements.caramel],
    [canonicalPalette.complements.golden, live.complements.golden],
    [canonicalPalette.complements.sage, live.complements.sage],
    [canonicalPalette.complements.sageDark, live.complements.sageDark],
    [canonicalPalette.complements.steel, live.complements.steel],
    [canonicalPalette.complements.steelDark, live.complements.steelDark],
    [canonicalPalette.syntax.number, live.syntax.number],
  ];

  // Deduplicate by lowercase source hex and skip unchanged tokens
  const seen = new Set<string>();
  const pairs: Array<[string, string]> = [];
  for (const [from, to] of rawPairs) {
    const key = from.toLowerCase();
    if (seen.has(key) || key === to.toLowerCase()) continue;
    seen.add(key);
    pairs.push([from, to]);
  }
  if (pairs.length === 0) return rawConfig;

  let out = rawConfig;

  // 1. Hex tokens (#RRGGBB and bare RRGGBB / 0xFFRRGGBB) — single-pass map avoids cascade collisions
  const hexMap = new Map(pairs.map(([from, to]) => [from.slice(1).toLowerCase(), to]));
  const hexPattern = new RegExp(
    `#?(${pairs.map(([from]) => escapeRegExp(from.slice(1))).join("|")})`,
    "gi"
  );
  out = out.replace(hexPattern, (match, digits: string) => {
    const replacement = hexMap.get(digits.toLowerCase());
    if (!replacement) return match;
    return match.startsWith("#") ? replacement : replacement.slice(1);
  });

  // 2. SwiftUI float triples: Color(red: 0.8431, green: 0.4667, blue: 0.3412)
  if (out.includes("Color(red:")) {
    const swiftMap = new Map(
      pairs.map(([from, to]) => {
        const [fr, fg, fb] = hexToRgb(from).map((v) => (v / 255).toFixed(4));
        const [tr, tg, tb] = hexToRgb(to).map((v) => (v / 255).toFixed(4));
        return [`${fr},${fg},${fb}`, `Color(red: ${tr}, green: ${tg}, blue: ${tb})`];
      })
    );
    out = out.replace(
      /Color\(red:\s*(\d\.\d{4}),\s*green:\s*(\d\.\d{4}),\s*blue:\s*(\d\.\d{4})\)/g,
      (m, r: string, g: string, b: string) => swiftMap.get(`${r},${g},${b}`) ?? m
    );
  }

  // 3. Fastfetch / ANSI 24-bit RGB triples: 38;2;R;G;B or 48;2;R;G;B
  if (out.includes(";2;")) {
    const rgbMap = new Map(
      pairs.map(([from, to]) => [hexToRgb(from).join(";"), hexToRgb(to).join(";")])
    );
    out = out.replace(/(38|48);2;(\d{1,3});(\d{1,3});(\d{1,3})/g, (m, prefix: string, r: string, g: string, b: string) => {
      const rep = rgbMap.get(`${r};${g};${b}`);
      return rep ? `${prefix};2;${rep}` : m;
    });
  }

  // 4. Xcode float strings: "0.843137 0.466667 0.341176 1.000000"
  if (out.includes("DVT")) {
    const xcodeMap = new Map(
      pairs.map(([from, to]) => {
        const fk = hexToRgb(from)
          .map((v) => (v / 255).toFixed(6))
          .join(" ");
        const tv = hexToRgb(to)
          .map((v) => (v / 255).toFixed(6))
          .join(" ");
        return [fk, tv];
      })
    );
    out = out.replace(
      /(\d\.\d{6}\s+\d\.\d{6}\s+\d\.\d{6})(\s+\d\.\d{6})/g,
      (m, rgb: string, alpha: string) => {
        const rep = xcodeMap.get(rgb);
        return rep ? `${rep}${alpha}` : m;
      }
    );
  }

  // 5. Alfred rgba(R,G,B,A)
  if (out.includes("rgba(")) {
    const rgbaMap = new Map(
      pairs.map(([from, to]) => [hexToRgb(from).join(","), hexToRgb(to).join(",")])
    );
    out = out.replace(/rgba\((\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3}),/g, (m, r: string, g: string, b: string) => {
      const rep = rgbaMap.get(`${r},${g},${b}`);
      return rep ? `rgba(${rep},` : m;
    });
  }

  // 6. Chrome JSON RGB arrays: [250, 249, 245] (single or multi-line)
  if (out.includes('"manifest_version"')) {
    const arrMap = new Map(
      pairs.map(([from, to]) => [hexToRgb(from).join(","), hexToRgb(to)])
    );
    out = out.replace(
      /\[\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\]/g,
      (m, r: string, g: string, b: string) => {
        const rep = arrMap.get(`${r},${g},${b}`);
        if (!rep) return m;
        return m.includes("\n")
          ? `[\n        ${rep[0]},\n        ${rep[1]},\n        ${rep[2]}\n      ]`
          : `[${rep[0]}, ${rep[1]}, ${rep[2]}]`;
      }
    );
  }

  // 7. iTerm2 XML plist color dicts (Blue/Green/Red Component <real>)
  if (out.includes("<key>Blue Component</key>")) {
    const itermMap = new Map(
      pairs.map(([from, to]) => [hexToRgb(from).join(","), hexToRgb(to)])
    );
    out = out.replace(
      /(<key>Blue Component<\/key>\s*<real>)([0-9.eE+-]+)(<\/real>\s*<key>Color Space<\/key>\s*<string>sRGB<\/string>\s*<key>Green Component<\/key>\s*<real>)([0-9.eE+-]+)(<\/real>\s*<key>Red Component<\/key>\s*<real>)([0-9.eE+-]+)(<\/real>)/g,
      (m, p1: string, bStr: string, p2: string, gStr: string, p3: string, rStr: string, p4: string) => {
        const key = `${Math.round(Number(rStr) * 255)},${Math.round(Number(gStr) * 255)},${Math.round(Number(bStr) * 255)}`;
        const rep = itermMap.get(key);
        if (!rep) return m;
        return `${p1}${rep[2] / 255}${p2}${rep[1] / 255}${p3}${rep[0] / 255}${p4}`;
      }
    );
  }

  return out;
}
