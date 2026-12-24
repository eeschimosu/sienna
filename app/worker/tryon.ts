import {
  contrastRatio,
  floorContrast,
  hexToRgb,
  type CanonicalPalette,
  type PigmentControls,
} from "../src/lib/color";

const ESC = "\x1b";
const BEL = "\x07";

function hexToOscRgb(hex: string): string {
  const [r, g, b] = hexToRgb(hex);
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return `rgb:${toHex(r)}/${toHex(g)}/${toHex(b)}`;
}

function fg24(hex: string): string {
  const [r, g, b] = hexToRgb(hex);
  return `${ESC}[38;2;${r};${g};${b}m`;
}

function bg24(hex: string): string {
  const [r, g, b] = hexToRgb(hex);
  return `${ESC}[48;2;${r};${g};${b}m`;
}

const RESET_SGR = `${ESC}[0m`;
const BOLD = `${ESC}[1m`;
const ITALIC = `${ESC}[3m`;

/**
 * Pure terminal colour-only OSC sequence + 14-line parchment specimen.
 * Writes nothing to disk, never requires piping to a shell, and only emits
 * strict OSC 4 (slots 0-15), 10 (fg), 11 (bg), 12 (cursor) + SGR 24-bit colour codes.
 */
export function buildTryOn(
  palette: CanonicalPalette,
  origin: string,
  controls: PigmentControls
): string {
  const oscParts: string[] = [];

  for (const slot of palette.ansi) {
    oscParts.push(`${ESC}]4;${slot.slot};${hexToOscRgb(slot.hex)}${BEL}`);
  }
  oscParts.push(`${ESC}]10;${hexToOscRgb(palette.surfaces.fg)}${BEL}`);
  oscParts.push(`${ESC}]11;${hexToOscRgb(palette.surfaces.bg)}${BEL}`);
  oscParts.push(`${ESC}]12;${hexToOscRgb(palette.accent.cursor)}${BEL}`);

  const tuned = controls.hueShift !== 0 || controls.warmth !== 0 || controls.paperTone !== 0;
  const tuneTag = tuned
    ? ` (h=${controls.hueShift}, w=${controls.warmth}, p=${controls.paperTone})`
    : "";
  const inkRatio = floorContrast(contrastRatio(palette.surfaces.fg, palette.surfaces.bg));

  const row1 = palette.ansi
    .slice(0, 8)
    .map((s) => `${bg24(s.hex)}   ${RESET_SGR}`)
    .join(" ");
  const row2 = palette.ansi
    .slice(8, 16)
    .map((s) => `${bg24(s.hex)}   ${RESET_SGR}`)
    .join(" ");

  const ink = fg24(palette.surfaces.fg);
  const muted = fg24(palette.syntax.comment);
  const accent = fg24(palette.accent.dark);
  const kw = fg24(palette.syntax.keyword);
  const fn = fg24(palette.syntax.function);
  const str = fg24(palette.syntax.string);
  const num = fg24(palette.syntax.number);

  const lines = [
    "",
    `  ${BOLD}${ink}Sienna${RESET_SGR}${accent}.${RESET_SGR}  ${muted}v${palette.version}${tuneTag} · ${palette.surfaces.bg} / ${palette.accent.primary} · ${inkRatio}:1 AAA ink${RESET_SGR}`,
    "",
    `  ${row1}`,
    `  ${row2}`,
    "",
    `  ${muted}${ITALIC}// One parchment palette, compiled into 30 dev tools${RESET_SGR}`,
    `  ${kw}export const${RESET_SGR} ${ink}sienna = ${fn}grind${RESET_SGR}${ink}({ ground: ${str}"${palette.surfaces.bg}"${RESET_SGR}${ink}, accent: ${str}"${palette.accent.primary}"${RESET_SGR}${ink}, targets: ${num}30${RESET_SGR}${ink} });${RESET_SGR}`,
    "",
    `  ${accent}Undo:${RESET_SGR}    ${ink}curl -s ${origin}/reset${RESET_SGR}`,
    `  ${accent}Keep it:${RESET_SGR} ${ink}brew install eeschimosu/tap/sienna && sienna install all${RESET_SGR}`,
    `  ${muted}No change? Your terminal ignores OSC colours. Studio: ${origin}/${RESET_SGR}`,
    "",
  ];

  return oscParts.join("") + lines.join("\n");
}

/**
 * Restores the terminal's original ANSI 0-15 palette (OSC 104), foreground (OSC 110),
 * background (OSC 111), and cursor colour (OSC 112).
 */
export function buildReset(): string {
  const osc = [
    `${ESC}]104${BEL}`,
    `${ESC}]110${BEL}`,
    `${ESC}]111${BEL}`,
    `${ESC}]112${BEL}`,
  ].join("");
  return `${osc}\n  Sienna reset — your terminal colours are back.\n\n`;
}
