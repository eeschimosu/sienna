import { Check, Copy, RotateCcw } from "lucide-react";
import { SITE_CONTENT } from "../content";
import {
  getCompliantPillFill,
  type CanonicalPalette,
  type PigmentControls,
  type ThemeMode,
} from "../lib/color";
import { Workbench } from "./Workbench";

interface HeroProps {
  /** The page around the workbench */
  palette: CanonicalPalette;
  /** The shipped palette, as the workbench previews it */
  workbenchPalette: CanonicalPalette;
  lightPalette: CanonicalPalette;
  controls: PigmentControls;
  mode: ThemeMode;
  copiedInstall: boolean;
  tryOnCmd: string;
  copiedTryOn: boolean;
  copiedReset: boolean;
  onCopyInstall: () => void;
  onCopyTryOn: () => void;
  onCopyReset: () => void;
  onCyclePigment: () => void;
  onModeChange: (mode: ThemeMode, origin: Element | null) => void;
  onNotify: (msg: string) => void;
}

export function Hero({
  palette,
  workbenchPalette,
  lightPalette,
  controls,
  mode,
  copiedInstall,
  tryOnCmd,
  copiedTryOn,
  copiedReset,
  onCopyInstall,
  onCopyTryOn,
  onCopyReset,
  onCyclePigment,
  onModeChange,
  onNotify,
}: HeroProps) {
  return (
    <section
      className="relative isolate overflow-hidden pt-24 pb-14 sm:pt-28 sm:pb-20"
      style={{ backgroundColor: palette.surfaces.bg }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[900px]"
        style={{ background: "var(--sienna-sun)" }}
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-8">
        <div className="relative z-10 mx-auto text-center">
          <div className="text-center">
            <h1 className="type-hero inline" style={{ color: palette.surfaces.fg }}>
              <span className="block lg:inline">{SITE_CONTENT.hero.lineOne}</span>{" "}
              <span className="whitespace-nowrap">
                {SITE_CONTENT.hero.lineTwoPrefix}
                <em className="type-serif-word">{SITE_CONTENT.hero.lineTwoSerif}</em>
              </span>
            </h1>
            <button
              type="button"
              onClick={onCyclePigment}
              title="Try the next mineral pigment"
              aria-label="Try the next mineral pigment"
              className="type-hero relative ml-[0.08em] inline-block h-[0.2em] w-[0.2em] cursor-pointer rounded-full align-baseline transition-transform duration-200 after:absolute after:-inset-3 after:content-[''] hover:scale-125 active:scale-90"
              style={{ backgroundColor: palette.accent.primary }}
            />
          </div>

          <p
            className="mx-auto mt-5 max-w-[46rem] type-body max-sm:text-balance"
            style={{ color: "var(--sienna-fg-secondary)" }}
          >
            {SITE_CONTENT.hero.subline}
          </p>

          <button
            type="button"
            onClick={onCopyInstall}
            title={SITE_CONTENT.brewInstallCmd}
            aria-label="Copy Homebrew install command"
            className="hover-lift mx-auto mt-7 flex w-full max-w-[42rem] cursor-pointer items-center justify-between gap-3 rounded-full border py-1.5 pr-1.5 pl-5 text-left transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0"
            style={{
              backgroundColor: "var(--sienna-raised)",
              borderColor: palette.surfaces.border,
              boxShadow: "var(--sienna-lift)",
            }}
          >
            <span className="flex min-w-0 items-center gap-2 font-mono-code text-[12px] sm:text-[14px]">
              <span aria-hidden="true" className="font-semibold" style={{ color: palette.accent.dark }}>
                $
              </span>
              <code className="truncate" style={{ color: palette.surfaces.fg }}>
                {SITE_CONTENT.brewInstallCmd}
              </code>
            </span>
            <span
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 type-sm font-semibold transition-colors duration-200 sm:px-4"
              style={{
                backgroundColor: copiedInstall ? palette.surfaces.fg : getCompliantPillFill(palette),
                color: palette.surfaces.bgElevated,
              }}
            >
              {copiedInstall ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span className="hidden sm:inline">{copiedInstall ? "Copied" : "Copy"}</span>
            </span>
          </button>

          {/* Upgrade 1: Try it on in your real terminal — zero install, pure OSC colours */}
          <div className="mx-auto mt-3 flex max-w-[42rem] flex-col items-center justify-center gap-2 sm:flex-row sm:flex-wrap sm:gap-2.5">
            <span className="type-sm" style={{ color: "var(--sienna-fg-muted)" }}>
              Try it on first. Nothing installed.
            </span>
            <div className="flex w-full items-center justify-center gap-2 sm:w-auto">
              <button
                type="button"
                onClick={onCopyTryOn}
                title={tryOnCmd}
                aria-label="Copy try-it-on command"
                className="inline-flex min-h-11 w-full max-w-full cursor-pointer items-center justify-between gap-2.5 rounded-full border px-4 py-1.5 text-left transition-opacity duration-200 hover:opacity-80 sm:min-h-0 sm:w-auto"
                style={{
                  backgroundColor: "var(--sienna-raised)",
                  borderColor: palette.surfaces.border,
                  color: palette.surfaces.fg,
                }}
              >
                <code className="min-w-0 truncate font-mono-code text-[12px]">
                  {tryOnCmd}
                </code>
                {copiedTryOn ? (
                  <Check className="h-3.5 w-3.5 shrink-0" style={{ color: palette.accent.dark }} />
                ) : (
                  <Copy className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--sienna-fg-muted)" }} />
                )}
              </button>

              {copiedTryOn && (
                <button
                  type="button"
                  onClick={onCopyReset}
                  aria-label="Copy terminal reset command"
                  className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 type-sm font-medium transition-opacity duration-200 hover:opacity-80 sm:min-h-0"
                  style={{
                    backgroundColor: palette.surfaces.bgSubtle,
                    borderColor: palette.surfaces.border,
                    color: palette.surfaces.fg,
                  }}
                >
                  {copiedReset ? (
                    <Check className="h-3.5 w-3.5" style={{ color: palette.accent.dark }} />
                  ) : (
                    <RotateCcw className="h-3.5 w-3.5" style={{ color: "var(--sienna-fg-muted)" }} />
                  )}
                  <span>{copiedReset ? "Reset copied" : "Undo: copy reset"}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div id="workbench" tabIndex={-1} className="relative mt-20 scroll-mt-20 outline-none sm:mt-12">
          <img
            src={`/brand/sienna-plate-${mode}.webp`}
            alt=""
            width={1344}
            height={756}
            fetchPriority="high"
            className="hero-plate"
          />
          <Workbench
            palette={workbenchPalette}
            lightPalette={lightPalette}
            controls={controls}
            mode={mode}
            tryOnCmd={tryOnCmd}
            onModeChange={onModeChange}
            onNotify={onNotify}
          />
        </div>
      </div>
    </section>
  );
}
