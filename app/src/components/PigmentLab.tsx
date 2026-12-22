import { RotateCcw, Check, Share2 } from "lucide-react";
import { useRef, useState } from "react";
import { SITE_CONTENT } from "../content";
import {
  DEFAULT_CONTROLS,
  PIGMENT_PRESETS,
  buildLivePalette,
  contrastRatio,
  getStoneSurface,
  shiftHex,
  wcagGrade,
  type CanonicalPalette,
  type PigmentControls,
  type ThemeMode,
} from "../lib/color";
import { copyToClipboard, pulseHaptic } from "../lib/native";
import { SITE_URL } from "../lib/site";

interface PigmentLabProps {
  palette: CanonicalPalette;
  mode: ThemeMode;
  controls: PigmentControls;
  onChange: (next: PigmentControls) => void;
  onNotify: (msg: string) => void;
}

function shortGrade(ratio: number): string {
  const g = wcagGrade(ratio);
  if (g === "AA Large") return "AA LG";
  if (g === "Low") return "—";
  return g;
}

export function PigmentLab({ palette, mode, controls, onChange, onNotify }: PigmentLabProps) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const shareTimerRef = useRef<number | null>(null);
  const isModified =
    controls.hueShift !== 0 || controls.warmth !== 0 || controls.paperTone !== 0;

  const swatches: Array<{ name: string; hex: string; group: string; surfaceTag?: string }> = [
    { name: mode === "dark" ? "Umber" : "Parchment", hex: palette.surfaces.bg, group: "Surface", surfaceTag: "Base" },
    { name: mode === "dark" ? "Umber subtle" : "Paper subtle", hex: palette.surfaces.bgSubtle, group: "Surface", surfaceTag: "Surface" },
    { name: "Ink", hex: palette.surfaces.fg, group: "Surface" },
    { name: "Selection", hex: palette.surfaces.selection, group: "Surface", surfaceTag: "Highlight" },
    { name: "Border", hex: palette.surfaces.border, group: "Surface", surfaceTag: "Rule" },
    { name: "Terracotta", hex: palette.accent.primary, group: "Accent" },
    { name: "Hover clay", hex: palette.accent.hover, group: "Accent" },
    { name: mode === "dark" ? "Bright sienna" : "Dark sienna", hex: palette.accent.dark, group: "Accent" },
    { name: "Light wash", hex: palette.accent.light, group: "Accent", surfaceTag: "Tint" },
    { name: "Caramel", hex: palette.complements.caramel, group: "Complement" },
    { name: "Sage", hex: palette.complements.sage, group: "Complement" },
    { name: "Steel", hex: palette.complements.steel, group: "Complement" },
    { name: "String green", hex: palette.syntax.string, group: "Syntax" },
    { name: "Keyword plum", hex: palette.syntax.keyword, group: "Syntax" },
    { name: "Function blue", hex: palette.syntax.function, group: "Syntax" },
    { name: "Error rust", hex: palette.syntax.error, group: "Syntax" },
  ];

  const base = buildLivePalette(DEFAULT_CONTROLS, mode);
  const track = (stops: string[]) =>
    ({ "--track": `linear-gradient(90deg, ${stops.join(", ")})` }) as React.CSSProperties;

  const handleCopy = async (hex: string, name: string) => {
    await copyToClipboard(hex);
    setCopiedHex(hex);
    onNotify(`Copied ${name} (${hex}${mode === "dark" ? ", preview only" : ""})`);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedHex(null), 1400);
  };

  const handleCopyShareUrl = async () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : `${SITE_URL}/`;
    await copyToClipboard(shareUrl);
    setCopiedShare(true);
    if (shareTimerRef.current !== null) window.clearTimeout(shareTimerRef.current);
    shareTimerRef.current = window.setTimeout(() => setCopiedShare(false), 1800);
    onNotify(isModified ? "Copied tuned pigment share link" : "Copied Sienna Studio link");
  };

  return (
    <section
      id="pigment-lab"
      className="w-full py-14 sm:py-20"
      style={{ backgroundColor: palette.surfaces.bg }}
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div data-reveal="" className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="type-section" style={{ color: palette.surfaces.fg }}>
              {SITE_CONTENT.pigmentLab.headingPrefix}
              <em className="type-serif-word">{SITE_CONTENT.pigmentLab.headingSerif}</em>
              {SITE_CONTENT.pigmentLab.headingSuffix}
            </h2>
            <p className="mt-4 max-w-xl type-body" style={{ color: "var(--sienna-fg-muted)" }}>
              {SITE_CONTENT.pigmentLab.subline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyShareUrl}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 type-sm font-medium transition-colors duration-200"
              style={{
                borderColor: palette.surfaces.border,
                backgroundColor: palette.surfaces.bgSubtle,
                color: palette.surfaces.fg,
              }}
            >
              {copiedShare ? (
                <Check className="h-4 w-4" style={{ color: palette.surfaces.fg }} />
              ) : (
                <Share2 className="h-4 w-4" style={{ color: "var(--sienna-fg-muted)" }} />
              )}
              {copiedShare ? "Link copied" : "Copy share link"}
            </button>

            {isModified && (
              <button
                type="button"
                onClick={() => {
                  pulseHaptic(12);
                  onChange(DEFAULT_CONTROLS);
                  onNotify("Reset to canonical Burnt Sienna");
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 type-sm font-medium transition-colors duration-200"
                style={{
                  borderColor: palette.surfaces.border,
                  backgroundColor: palette.surfaces.bgSubtle,
                  color: palette.surfaces.fg,
                }}
              >
                <RotateCcw className="h-4 w-4" style={{ color: "var(--sienna-fg-muted)" }} />
                Reset canonical
              </button>
            )}
          </div>
        </div>

        {/* Hairline-divided editorial Presets + Sliders specimen split */}
        <div
          data-reveal=""
          className="mt-10 grid gap-8 border-y py-8 lg:grid-cols-[1fr_1.15fr] lg:gap-10"
          style={{ borderColor: palette.surfaces.border }}
        >
          {/* Pigment presets */}
          <div>
            <h3 className="type-sm font-semibold" style={{ color: palette.surfaces.fg }}>
              Mineral presets
            </h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {PIGMENT_PRESETS.map((preset) => {
                const selected =
                  controls.hueShift === preset.controls.hueShift &&
                  controls.warmth === preset.controls.warmth &&
                  controls.paperTone === preset.controls.paperTone;
                const preview = buildLivePalette(preset.controls, mode);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      pulseHaptic(10);
                      onChange(preset.controls);
                    }}
                    className="sienna-card cursor-pointer p-4 text-left transition-colors duration-200"
                    style={{
                      borderColor: selected ? palette.accent.dark : palette.surfaces.border,
                      backgroundColor: selected ? palette.surfaces.bg : palette.surfaces.bgSubtle,
                      boxShadow: selected
                        ? `inset 0 0 0 1px ${palette.accent.dark}`
                        : "inset 0 1px 0 var(--sienna-highlight)",
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-1.5 font-semibold type-sm"
                        style={{ color: palette.surfaces.fg }}
                      >
                        {selected && (
                          <Check
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0"
                            style={{ color: palette.accent.dark }}
                          />
                        )}
                        {preset.label}
                      </span>
                      <span className="inline-flex items-center gap-1" aria-hidden="true">
                        <span
                          className="h-3.5 w-3.5 rounded-full border"
                          style={{
                            backgroundColor: preview.surfaces.bg,
                            borderColor: palette.surfaces.border,
                          }}
                        />
                        <span
                          className="h-3.5 w-3.5 rounded-full"
                          style={{ backgroundColor: preview.accent.primary }}
                        />
                      </span>
                    </div>
                    <div className="mt-1.5 type-sm" style={{ color: "var(--sienna-fg-muted)" }}>
                      {preset.id === "canonical"
                        ? `${preview.surfaces.bg} + ${preview.accent.primary}`
                        : preset.note}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fine sliders */}
          <div
            className="space-y-6 border-t pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10"
            style={{ borderColor: palette.surfaces.border }}
          >
            <div>
              <div className="mb-2 flex justify-between type-sm">
                <label htmlFor="hue-slider" className="font-medium" style={{ color: palette.surfaces.fg }}>
                  Terracotta hue shift
                </label>
                <span className="font-mono-code font-medium" style={{ color: palette.accent.dark }}>
                  {controls.hueShift > 0 ? `+${controls.hueShift}°` : `${controls.hueShift}°`}
                </span>
              </div>
              <input
                id="hue-slider"
                type="range"
                min={-24}
                max={24}
                step={1}
                value={controls.hueShift}
                onChange={(e) => onChange({ ...controls, hueShift: Number(e.target.value) })}
                className="sienna-slider"
                style={track([-24, -12, 0, 12, 24].map((h) => shiftHex(base.accent.primary, h, 0, 0)))}
              />
            </div>

            <div>
              <div className="mb-2 flex justify-between type-sm">
                <label htmlFor="warmth-slider" className="font-medium" style={{ color: palette.surfaces.fg }}>
                  Pigment saturation
                </label>
                <span className="font-mono-code font-medium" style={{ color: palette.accent.dark }}>
                  {controls.warmth > 0 ? `+${controls.warmth}%` : `${controls.warmth}%`}
                </span>
              </div>
              <input
                id="warmth-slider"
                type="range"
                min={-15}
                max={15}
                step={1}
                value={controls.warmth}
                onChange={(e) => onChange({ ...controls, warmth: Number(e.target.value) })}
                className="sienna-slider"
                style={track([-15, 0, 15].map((w) => shiftHex(base.accent.primary, 0, w * 2, 0)))}
              />
            </div>

            <div>
              <div className="mb-2 flex justify-between type-sm">
                <label htmlFor="paper-slider" className="font-medium" style={{ color: palette.surfaces.fg }}>
                  {mode === "dark" ? "Umber brightness" : "Parchment brightness"}
                </label>
                <span className="font-mono-code font-medium" style={{ color: palette.accent.dark }}>
                  {controls.paperTone > 0 ? `+${controls.paperTone}%` : `${controls.paperTone}%`}
                </span>
              </div>
              <input
                id="paper-slider"
                type="range"
                min={-4}
                max={3}
                step={1}
                value={controls.paperTone}
                onChange={(e) => onChange({ ...controls, paperTone: Number(e.target.value) })}
                className="sienna-slider"
                style={track([-4, 0, 3].map((l) => shiftHex(getStoneSurface(base), 0, 0, l * 3)))}
              />
            </div>
          </div>
        </div>

        {/* Swatch & WCAG contrast wall */}
        <div className="mt-10 grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3.5">
          {swatches.map((sw, idx) => {
            const ratio = contrastRatio(sw.hex, palette.surfaces.bg);
            const chipText = sw.surfaceTag ?? `${ratio.toFixed(1)}:1 ${shortGrade(ratio)}`;
            return (
              <button
                key={sw.name}
                type="button"
                data-reveal=""
                style={
                  {
                    "--i": idx % 4,
                    backgroundColor: palette.surfaces.bgSubtle,
                    borderColor: palette.surfaces.border,
                  } as React.CSSProperties
                }
                onClick={() => handleCopy(sw.hex, sw.name)}
                className="hover-lift flex rounded-[14px] border cursor-pointer flex-col overflow-hidden text-left transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div
                  className="flex h-14 w-full sm:h-20 items-end justify-end p-2.5"
                  style={{
                    backgroundColor: sw.hex,
                    borderBottom: `1px solid ${palette.surfaces.border}`,
                  }}
                >
                  {copiedHex === sw.hex && (
                    <span
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full"
                      style={{ backgroundColor: palette.surfaces.bg, color: palette.surfaces.fg }}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
                <div className="p-2.5 sm:p-3.5">
                  <div className="font-semibold type-sm" style={{ color: palette.surfaces.fg }}>
                    {sw.name}
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 font-mono-code">
                    <span className="text-[13px]" style={{ color: "var(--sienna-fg-muted)" }}>
                      {sw.hex}
                    </span>
                    <span
                      className="whitespace-nowrap rounded-[6px] border px-1.5 py-0.5 text-[11px] font-medium"
                      style={{
                        borderColor: palette.surfaces.border,
                        backgroundColor: palette.surfaces.bg,
                        color: palette.surfaces.fg,
                      }}
                    >
                      {chipText}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
