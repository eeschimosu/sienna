import { useEffect, useRef } from "react";
import { MoveHorizontal } from "lucide-react";
import { SITE_CONTENT } from "../content";
import { contrastRatio, getStoneSurface, wcagGrade, type CanonicalPalette } from "../lib/color";
import { clamp, lerp, registerScene, smoothstep } from "../lib/engine";
import { copyToClipboard } from "../lib/native";

interface ModeCompareProps {
  palette: CanonicalPalette;
  light: CanonicalPalette;
  dark: CanonicalPalette;
  onNotify: (msg: string) => void;
}

type Tone = (p: CanonicalPalette) => string;

const ink: Tone = (p) => p.surfaces.fg;
const keyword: Tone = (p) => p.syntax.keyword;
const type: Tone = (p) => p.syntax.type;
const fn: Tone = (p) => p.syntax.function;
const string: Tone = (p) => p.syntax.string;
const number: Tone = (p) => p.syntax.number;
const comment: Tone = (p) => p.syntax.comment;

const FILES = ["palette.json", "build-themes.py", "mixer.ts", "kiln.rs", "README.md"];

const CODE: Array<Array<[string, Tone]>> = [
  [["// One pigment, ground for two lights", comment]],
  [["import ", keyword], ["{ grind, fire } ", ink], ["from ", keyword], ['"./kiln"', string], [";", ink]],
  [],
  [["type ", keyword], ["Ground ", type], ["= ", ink], ['"parchment"', string], [" | ", ink], ['"umber"', string], [";", ink]],
  [],
  [["export function ", keyword], ["mix", fn], ["(ground: ", ink], ["Ground", type], [") {", ink]],
  [["  const ", keyword], ["ore = ", ink], ["grind", fn], ["({ hue: ", ink], ["15", number], [" });", ink]],
  [["  if ", keyword], ["(ore.contrast < ", ink], ["4.5", number], [") {", ink]],
  [["    throw new ", keyword], ["RangeError", type], ["(", ink], ['"Too faint"', string], [");", ink]],
  [["  }", ink]],
  [["  return ", keyword], ["fire", fn], ["(ore, ground);", ink]],
  [["}", ink]],
];

const ROLES: Array<{ name: string; tone: Tone }> = [
  { name: "Ink", tone: ink },
  { name: "Accent text", tone: (p) => p.accent.dark },
  { name: "Keyword", tone: keyword },
  { name: "String", tone: string },
  { name: "Function", tone: fn },
  { name: "Error", tone: (p) => p.syntax.error },
];

const SHELL: Array<Array<[string, Tone]>> = [
  [["~/kiln ", (p) => p.accent.dark], ["$ ", comment], ["git diff --stat", ink]],
  [[" mixer.ts  | 12 ", ink], ["++++++++", string], ["----", (p) => p.syntax.error]],
  [[" kiln.rs   |  5 ", ink], ["+++", string], ["--", (p) => p.syntax.error]],
  [],
  [["~/kiln ", (p) => p.accent.dark], ["$ ", comment], ["pnpm test", ink]],
  [[" pass ", string], ["mixer.test.ts ", ink], ["18ms", comment]],
  [[" pass ", string], ["kiln.test.ts ", ink], ["31ms", comment]],
  [[" warn ", (p) => p.syntax.warning], ["kiln at ", ink], ["1040", number], [" degrees", ink]],
  [],
  [["~/kiln ", (p) => p.accent.dark], ["$ ", comment], ["_", (p) => p.accent.cursor]],
];

function Line({ line, palette }: { line: Array<[string, Tone]>; palette: CanonicalPalette }) {
  return line.map(([text, tone], j) => (
    <span
      key={j}
      style={{ color: tone(palette), fontStyle: tone === comment ? "italic" : undefined }}
    >
      {text}
    </span>
  ));
}

function EditorScene({ palette: p }: { palette: CanonicalPalette }) {
  return (
    <div className="flex h-full flex-col font-mono-code type-sm" style={{ backgroundColor: p.surfaces.bg }}>
      <div
        className="flex h-11 shrink-0 items-center gap-2 border-b px-5"
        style={{ backgroundColor: p.surfaces.bgSubtle, borderColor: p.surfaces.border }}
      >
        {[p.accent.primary, p.complements.golden, p.complements.sage].map((dot) => (
          <span key={dot} className="h-3 w-3 rounded-full" style={{ backgroundColor: dot }} />
        ))}
      </div>
      <div className="flex min-h-0 flex-1">
        <div
          className="hidden w-44 shrink-0 space-y-1 border-r p-3 lg:block"
          style={{ backgroundColor: p.surfaces.bgSubtle, borderColor: p.surfaces.border }}
        >
          {FILES.map((file) => (
            <div
              key={file}
              className="rounded-md px-3 py-1.5"
              style={{
                backgroundColor: file === "mixer.ts" ? p.surfaces.selection : "transparent",
                color: file === "mixer.ts" ? p.surfaces.fg : p.surfaces.fgSecondary,
              }}
            >
              {file}
            </div>
          ))}
        </div>
        <div className="min-w-0 flex-1 overflow-hidden px-4 py-5 text-[12px] leading-[1.9] sm:px-5 sm:text-[14px]">
          {CODE.map((line, i) => (
            <div key={i} className="flex whitespace-pre">
              <span className="mr-4 w-5 shrink-0 text-right sm:mr-5" style={{ color: p.surfaces.inactive }}>
                {i + 1}
              </span>
              <span>
                <Line line={line} palette={p} />
              </span>
            </div>
          ))}
        </div>
        <div
          className="hidden w-[23rem] shrink-0 overflow-hidden border-l px-5 py-5 text-[14px] leading-[2.03] md:block"
          style={{ backgroundColor: p.surfaces.bgSubtle, borderColor: p.surfaces.border }}
        >
          {SHELL.map((line, i) => (
            <div key={i} className="min-h-[1lh] whitespace-pre">
              <Line line={line} palette={p} />
            </div>
          ))}
        </div>
      </div>
      <div className="flex h-7 shrink-0" aria-hidden="true">
        {p.ansi.map((slot) => (
          <span key={slot.slot} className="flex-1" style={{ backgroundColor: slot.hex }} />
        ))}
      </div>
    </div>
  );
}

export function ModeCompare({ palette, light, dark, onNotify }: ModeCompareProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const rangeRef = useRef<HTMLInputElement | null>(null);
  const takenOverRef = useRef(false);

  const setSplit = (value: number) => {
    frameRef.current?.style.setProperty("--split", `${value}%`);
  };

  // Scrolling draws dusk across the editor until the visitor takes hold of the divider
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return registerScene(frame, (p) => {
      if (takenOverRef.current) return;
      const value = lerp(92, 50, smoothstep(clamp((p - 0.2) / 0.4)));
      setSplit(value);
      if (rangeRef.current) rangeRef.current.value = String(Math.round(value));
    });
  }, []);

  return (
    <section
      id="two-lights"
      className="w-full py-14 sm:py-20"
      style={{ backgroundColor: getStoneSurface(palette) }}
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div data-reveal="" className="max-w-2xl">
          <h2 className="type-section" style={{ color: palette.surfaces.fg }}>
            {SITE_CONTENT.compare.headingPrefix}
            <em className="type-serif-word">{SITE_CONTENT.compare.headingSerif}</em>
            {SITE_CONTENT.compare.headingSuffix}
          </h2>
          <p className="mt-4 max-w-xl type-body" style={{ color: "var(--sienna-fg-muted)" }}>
            {SITE_CONTENT.compare.subline}
          </p>
        </div>

        <div
          ref={frameRef}
          className="compare-frame relative mt-9 h-[400px] overflow-hidden rounded-[20px] border sm:h-[470px]"
          style={{ borderColor: palette.surfaces.border, boxShadow: "var(--sienna-lift)" }}
        >
          <EditorScene palette={light} />
          <div aria-hidden="true" className="compare-dark absolute inset-0">
            <EditorScene palette={dark} />
          </div>
          <input
            ref={rangeRef}
            type="range"
            min={0}
            max={100}
            defaultValue={58}
            aria-label="Share of the editor shown in Sienna Light"
            onPointerDown={() => {
              takenOverRef.current = true;
            }}
            onChange={(e) => {
              takenOverRef.current = true;
              setSplit(Number(e.target.value));
            }}
            className="compare-range"
          />
          <div
            aria-hidden="true"
            className="compare-rule pointer-events-none absolute inset-y-0 w-[3px] -translate-x-1/2"
            style={{ left: "var(--split)", backgroundColor: light.accent.primary }}
          >
            <span
              className="compare-knob absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
              style={{ backgroundColor: light.accent.dark, color: light.surfaces.bgElevated }}
            >
              <MoveHorizontal className="h-5 w-5" />
            </span>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2" data-reveal="">
          {[
            { p: light, title: "Sienna Light", note: "Default. Ships in all 30 configs." },
            { p: dark, title: "Sienna Dark", note: "Preview on this site." },
          ].map(({ p, title, note }) => (
            <div
              key={title}
              className="rounded-[20px] border p-5"
              style={{ backgroundColor: p.surfaces.bg, borderColor: palette.surfaces.border }}
            >
              <h3 className="type-body font-bold" style={{ color: p.surfaces.fg }}>
                {title}
              </h3>
              <p className="type-sm" style={{ color: p.surfaces.fgSecondary }}>
                {note}
              </p>
              <div className="mt-3">
                {ROLES.map(({ name, tone }) => {
                  const hex = tone(p).toUpperCase();
                  const ratio = contrastRatio(hex, p.surfaces.bg);
                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={async () => {
                        await copyToClipboard(hex);
                        onNotify(`Copied ${title} ${name.toLowerCase()} ${hex}`);
                      }}
                      className="grid w-full cursor-pointer grid-cols-[1rem_1fr_auto_auto] items-center gap-x-3 border-t py-2 text-left type-sm"
                      style={{ borderColor: p.surfaces.border, color: p.surfaces.fg }}
                    >
                      <span className="h-4 w-4 rounded-full" style={{ backgroundColor: hex }} />
                      <span className="font-medium">{name}</span>
                      <span className="font-mono-code text-[13px]">{hex}</span>
                      <span
                        className="w-[6.9rem] text-right font-mono-code text-[13px]"
                        style={{ color: p.surfaces.fgSecondary }}
                      >
                        {ratio.toFixed(1)} {wcagGrade(ratio)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
