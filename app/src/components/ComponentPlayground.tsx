import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, CircleCheck, Copy, RotateCcw, TriangleAlert } from "lucide-react";
import { SITE_CONTENT } from "../content";
import {
  contrastRatio,
  floorContrast,
  getCompliantPillFill,
  type CanonicalPalette,
  type PigmentControls,
} from "../lib/color";
import { copyToClipboard, pulseHaptic } from "../lib/native";
import {
  COMPONENTS,
  DEFAULT_PLAYGROUND,
  DENSITIES,
  RADIUS_MAX,
  SLOTS,
  auditStyle,
  buildCss,
  buildHtml,
  resolveStyle,
  suggestAccent,
  token,
  type ComponentId,
  type PlaygroundConfig,
  type ResolvedStyle,
  type SlotId,
  type TokenKey,
} from "../lib/playground";
import { SITE_URL } from "../lib/site";

interface ComponentPlaygroundProps {
  /** Active page palette, for the controls around the preview */
  palette: CanonicalPalette;
  light: CanonicalPalette;
  dark: CanonicalPalette;
  controls: PigmentControls;
  onNotify: (msg: string) => void;
}

function Segmented<T extends string>({
  label,
  options,
  value,
  palette,
  onChange,
}: {
  label: string;
  options: Array<{ id: T; label: string }>;
  value: T;
  palette: CanonicalPalette;
  onChange: (id: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex max-w-full flex-wrap gap-0.5 rounded-[20px] border p-[3px]"
      style={{ borderColor: palette.surfaces.border, backgroundColor: palette.surfaces.bgSubtle }}
    >
      {options.map((option) => {
        const active = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            onClick={() => {
              pulseHaptic(10);
              onChange(option.id);
            }}
            className="min-h-9 cursor-pointer rounded-full px-3.5 type-sm font-semibold transition-colors duration-150"
            style={{
              backgroundColor: active ? getCompliantPillFill(palette) : "transparent",
              color: active ? palette.surfaces.bgElevated : palette.surfaces.fgSecondary,
            }}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function ButtonsDemo({ s, btn }: DemoProps) {
  const [saved, setSaved] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        aria-pressed={saved}
        onClick={() => setSaved((v) => !v)}
        className="playground-btn"
        style={{ ...btn, backgroundColor: s.accent, color: s.label }}
      >
        {saved ? "Saved" : "Save"}
      </button>
      <button type="button" className="playground-btn" style={{ ...btn, borderColor: s.rule, color: s.ink }}>
        Compare
      </button>
      <button
        type="button"
        onClick={() => setSaved(false)}
        className="playground-btn"
        style={{ ...btn, color: s.accent }}
      >
        Reset
      </button>
    </div>
  );
}

function FieldDemo({ s, p }: DemoProps) {
  const id = useId();
  const [value, setValue] = useState("#B85535");
  const hex = value.trim();
  const valid = /^#[0-9a-f]{6}$/i.test(hex);
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-semibold">
        Hex value
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        spellCheck={false}
        autoComplete="off"
        aria-invalid={!valid}
        aria-describedby={`${id}-help`}
        className="playground-field w-full border font-mono-code text-[16px] sm:text-[14px]"
        style={{
          padding: `${s.y}px ${s.x}px`,
          borderRadius: s.radius,
          borderColor: valid ? s.rule : p.syntax.error,
          backgroundColor: s.canvas,
        }}
      />
      <p id={`${id}-help`} className="mt-1.5">
        {valid
          ? `${floorContrast(contrastRatio(hex, s.panel))}:1 on this panel`
          : "Use six digits, like #B85535"}
      </p>
    </div>
  );
}

function NoticeDemo({ s, btn }: DemoProps) {
  const [open, setOpen] = useState(true);
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="playground-btn"
        style={{ ...btn, borderColor: s.rule, color: s.ink }}
      >
        Show notice again
      </button>
    );
  }
  return (
    <div className="flex items-start gap-3">
      <CircleCheck aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" style={{ color: s.accent }} />
      <div className="min-w-0">
        <p>
          <strong>Theme installed.</strong> Your old file is saved with a .sienna.bak suffix.
        </p>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="playground-btn mt-1.5"
          style={{ ...btn, paddingLeft: 0, color: s.accent }}
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}

function CardDemo({ s, btn }: DemoProps) {
  const [heat, setHeat] = useState(60);
  return (
    <div>
      <h4 className="type-body font-bold">Kiln schedule</h4>
      <p className="mt-1">Ramp to 1040 degrees, then hold.</p>
      <div
        role="progressbar"
        aria-label="Kiln heat"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={heat}
        className="my-4 h-2.5 overflow-hidden border"
        style={{ borderColor: s.rule, borderRadius: s.radius, backgroundColor: s.canvas }}
      >
        <div
          className="h-full transition-[width] duration-300"
          style={{ width: `${heat}%`, backgroundColor: s.accent }}
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setHeat((h) => (h >= 100 ? 20 : h + 20))}
          className="playground-btn"
          style={{ ...btn, backgroundColor: s.accent, color: s.label }}
        >
          {heat >= 100 ? "Cool down" : "Raise heat"}
        </button>
        <span className="font-mono-code">{Math.round(heat * 10.4)}°</span>
      </div>
    </div>
  );
}

const PIGMENTS = [
  { id: "raw", label: "Raw", text: "Yellow-brown earth, dug and dried." },
  { id: "burnt", label: "Burnt", text: "The same earth, fired until it turns red." },
  { id: "umber", label: "Umber", text: "Darker, with more manganese." },
];

function TabsDemo({ s }: DemoProps) {
  const id = useId();
  const [active, setActive] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const move = (next: number) => {
    const idx = (next + PIGMENTS.length) % PIGMENTS.length;
    setActive(idx);
    tabRefs.current[idx]?.focus();
  };
  return (
    <div>
      <div role="tablist" aria-label="Pigment" className="flex border-b" style={{ borderColor: s.rule }}>
        {PIGMENTS.map((tab, i) => (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${tab.id}`}
            aria-controls={`${id}-panel`}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => {
              const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: PIGMENTS.length - 1 }[e.key];
              if (to === undefined) return;
              e.preventDefault();
              move(to);
            }}
            className="playground-btn -mb-px cursor-pointer border-b-2 font-semibold"
            style={{
              padding: `${s.y}px ${Math.round(s.x * 0.8)}px`,
              borderColor: i === active ? s.accent : "transparent",
              color: i === active ? s.accent : s.ink,
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <p role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${PIGMENTS[active].id}`} className="pt-4">
        {PIGMENTS[active].text}
      </p>
    </div>
  );
}

interface DemoProps {
  s: ResolvedStyle;
  p: CanonicalPalette;
  btn: React.CSSProperties;
}

const DEMOS: Record<ComponentId, (props: DemoProps) => React.ReactNode> = {
  buttons: ButtonsDemo,
  field: FieldDemo,
  notice: NoticeDemo,
  card: CardDemo,
  tabs: TabsDemo,
};

interface SpecimenProps {
  p: CanonicalPalette;
  config: PlaygroundConfig;
}

/** One live component on its panel. The launch film in media/ renders this too, so the two cannot drift. */
export function Specimen({ p, config }: SpecimenProps) {
  const s = resolveStyle(config, p);
  const Demo = DEMOS[config.component];
  const btn: React.CSSProperties = {
    padding: `${s.y}px ${s.x}px`,
    borderRadius: s.radius,
    border: "1px solid transparent",
    fontWeight: 600,
  };
  return (
    <div
      className="w-full border"
      style={{
        padding: s.x + 6,
        borderRadius: s.radius,
        borderColor: s.rule,
        backgroundColor: s.panel,
        color: s.ink,
      }}
    >
      <Demo s={s} p={p} btn={btn} />
    </div>
  );
}

export function PreviewPane({ title, p, config }: SpecimenProps & { title: string }) {
  const s = resolveStyle(config, p);
  return (
    <div
      role="group"
      aria-label={`${title} preview`}
      className="flex min-w-0 flex-col p-5 type-sm sm:p-6"
      style={
        { backgroundColor: s.canvas, color: p.surfaces.fg, "--playground-focus": s.accent } as React.CSSProperties
      }
    >
      <h3 className="font-semibold">{title}</h3>
      <div className="flex flex-1 items-center py-5 md:min-h-[230px]">
        <Specimen p={p} config={config} />
      </div>
      <dl className="border-t" style={{ borderColor: p.surfaces.border }}>
        {auditStyle(s).map((row) => (
          <div
            key={row.id}
            className="flex items-center justify-between gap-3 border-b py-2"
            style={{ borderColor: p.surfaces.border }}
          >
            <dt>{row.label}</dt>
            <dd className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono-code text-[13px]">
              {row.pass ? (
                <Check aria-hidden="true" className="h-3.5 w-3.5" />
              ) : (
                <TriangleAlert aria-hidden="true" className="h-3.5 w-3.5" />
              )}
              {floorContrast(row.ratio)}:1 {row.pass ? "AA" : "below AA"}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function ComponentPlayground({ palette, light, dark, controls, onNotify }: ComponentPlaygroundProps) {
  const [config, setConfig] = useState<PlaygroundConfig>(DEFAULT_PLAYGROUND);
  const [codeTab, setCodeTab] = useState<"css" | "html">("css");
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  useEffect(() => () => window.clearTimeout(copyTimerRef.current ?? undefined), []);

  const tuned = controls.hueShift !== 0 || controls.warmth !== 0 || controls.paperTone !== 0;
  const tokensUrl = `${SITE_URL}/i/web-css${
    tuned ? `?h=${controls.hueShift}&w=${controls.warmth}&p=${controls.paperTone}` : ""
  }`;
  const code = useMemo(
    () => (codeTab === "css" ? buildCss(config, light, tokensUrl) : buildHtml(config)),
    [codeTab, config, light, tokensUrl]
  );

  const failing = [light, dark].some((p) => auditStyle(resolveStyle(config, p)).some((r) => !r.pass));
  const fix = failing ? suggestAccent(config, [light, dark]) : null;
  const isDefault = JSON.stringify(config) === JSON.stringify(DEFAULT_PLAYGROUND);

  const patch = (next: Partial<PlaygroundConfig>) => setConfig((prev) => ({ ...prev, ...next }));
  const setSlot = (slot: SlotId, key: TokenKey) =>
    setConfig((prev) => ({ ...prev, slots: { ...prev.slots, [slot]: key } }));

  const handleCopy = async () => {
    const ok = await copyToClipboard(code);
    if (!ok) {
      onNotify("Copy failed");
      return;
    }
    setCopied(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    onNotify(`Copied component ${codeTab.toUpperCase()}`);
  };

  const outlineButton = {
    borderColor: palette.surfaces.border,
    backgroundColor: palette.surfaces.bgSubtle,
    color: palette.surfaces.fg,
  };

  return (
    <section
      id="components"
      tabIndex={-1}
      className="component-playground w-full py-14 scroll-mt-20 outline-none sm:py-20"
      style={{ backgroundColor: palette.surfaces.bg }}
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div data-reveal="" className="max-w-2xl">
          <h2 className="type-section" style={{ color: palette.surfaces.fg }}>
            {SITE_CONTENT.playground.headingPrefix}
            <em className="type-serif-word">{SITE_CONTENT.playground.headingSerif}</em>
            {SITE_CONTENT.playground.headingSuffix}
          </h2>
          <p className="mt-4 max-w-xl type-body" style={{ color: "var(--sienna-fg-muted)" }}>
            {SITE_CONTENT.playground.subline}
          </p>
        </div>

        <div className="mt-9 flex flex-wrap items-center justify-between gap-3">
          <Segmented
            label="Component"
            options={COMPONENTS}
            value={config.component}
            palette={palette}
            onChange={(component) => patch({ component })}
          />
          {!isDefault && (
            <button
              type="button"
              onClick={() => {
                pulseHaptic(12);
                setConfig(DEFAULT_PLAYGROUND);
              }}
              className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full border px-4 type-sm font-medium"
              style={outlineButton}
            >
              <RotateCcw aria-hidden="true" className="h-4 w-4" />
              Reset tokens
            </button>
          )}
        </div>

        <div
          className="mt-4 grid overflow-hidden rounded-[20px] border lg:grid-cols-[19rem_minmax(0,1fr)]"
          style={{ borderColor: palette.surfaces.border, boxShadow: "var(--sienna-lift)" }}
        >
          {/* Token bindings */}
          <div
            className="grid grid-cols-2 content-start gap-x-4 gap-y-5 border-b p-5 sm:p-6 lg:border-r lg:border-b-0"
            style={{ borderColor: palette.surfaces.border, backgroundColor: palette.surfaces.bgSubtle }}
          >
            {SLOTS.map((slot) => (
              <div
                key={slot.id}
                role="group"
                aria-label={`${slot.label} token`}
                className={slot.id === "accent" ? "col-span-2" : "lg:col-span-2"}
              >
                <div className="mb-1.5 flex items-baseline justify-between gap-3 type-sm">
                  <span className="font-semibold" style={{ color: palette.surfaces.fg }}>
                    {slot.label}
                  </span>
                  <span className="font-mono-code text-[13px]" style={{ color: palette.surfaces.fgSecondary }}>
                    {token(config.slots[slot.id]).name}
                  </span>
                </div>
                <div className="-ml-1 flex flex-wrap lg:gap-x-1">
                  {slot.options.map((key) => {
                    const active = config.slots[slot.id] === key;
                    const hex = token(key).read(palette);
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={active}
                        aria-label={token(key).label}
                        title={`${token(key).label} ${hex}`}
                        onClick={() => {
                          pulseHaptic(10);
                          setSlot(slot.id, key);
                        }}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
                      >
                        <span
                          className="h-7 w-7 rounded-full border"
                          style={{
                            backgroundColor: hex,
                            borderColor: palette.surfaces.inactive,
                            boxShadow: active
                              ? `0 0 0 2px ${palette.surfaces.bgSubtle}, 0 0 0 4px ${palette.surfaces.fg}`
                              : "none",
                          }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="col-span-2">
              <div className="flex items-baseline justify-between type-sm">
                <label htmlFor="playground-radius" className="font-semibold" style={{ color: palette.surfaces.fg }}>
                  Corner radius
                </label>
                <span className="font-mono-code text-[13px]" style={{ color: palette.surfaces.fgSecondary }}>
                  {config.radius}px
                </span>
              </div>
              <input
                id="playground-radius"
                type="range"
                min={0}
                max={RADIUS_MAX}
                value={config.radius}
                aria-valuetext={`${config.radius} pixels`}
                onChange={(e) => patch({ radius: Number(e.target.value) })}
                className="sienna-slider"
              />
            </div>

            <div className="col-span-2">
              <Segmented
                label="Density"
                options={DENSITIES}
                value={config.density}
                palette={palette}
                onChange={(density) => patch({ density })}
              />
            </div>
          </div>

          <div className="flex min-w-0 flex-col">
            <div className="grid flex-1 md:grid-cols-2">
              <PreviewPane title="Sienna Light" p={light} config={config} />
              <PreviewPane title="Sienna Dark" p={dark} config={config} />
            </div>
            {/* Always mounted so the result of a swatch change is announced */}
            <div
              role="status"
              className="flex min-h-15 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t px-5 py-3 type-sm sm:px-6"
              style={{
                borderColor: palette.surfaces.border,
                backgroundColor: palette.surfaces.bgSubtle,
                color: palette.surfaces.fg,
              }}
            >
              <span>
                {!failing
                  ? "Every text pair passes AA in both lights."
                  : fix
                    ? `${token(config.slots.accent).label} falls below 4.5:1 here.`
                    : "No accent passes AA on this panel. Try a different panel."}
              </span>
              {fix && (
                <button
                  type="button"
                  onClick={() => setSlot("accent", fix)}
                  className="min-h-9 cursor-pointer rounded-full px-4 font-semibold"
                  style={{ backgroundColor: getCompliantPillFill(palette), color: palette.surfaces.bgElevated }}
                >
                  Use {token(fix).label.toLowerCase()}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Copyable source */}
        <div
          className="mt-5 overflow-hidden rounded-[20px] border"
          style={{ borderColor: palette.surfaces.border, backgroundColor: palette.surfaces.bgSubtle }}
        >
          <div
            className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 sm:px-5"
            style={{ borderColor: palette.surfaces.border }}
          >
            <Segmented
              label="Source format"
              options={[
                { id: "css", label: "CSS" },
                { id: "html", label: "HTML" },
              ]}
              value={codeTab}
              palette={palette}
              onChange={setCodeTab}
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full border px-4 type-sm font-medium"
              style={{ ...outlineButton, backgroundColor: palette.surfaces.bg }}
            >
              {copied ? <Check aria-hidden="true" className="h-4 w-4" /> : <Copy aria-hidden="true" className="h-4 w-4" />}
              {copied ? "Copied" : `Copy ${codeTab.toUpperCase()}`}
            </button>
          </div>
          <pre
            tabIndex={0}
            aria-label={`Component ${codeTab.toUpperCase()}`}
            className="max-h-[340px] overflow-auto p-5 text-[13px] leading-relaxed"
            style={{ color: palette.surfaces.fg }}
          >
            <code>{code}</code>
          </pre>
        </div>
        <p className="mt-3 type-sm" style={{ color: "var(--sienna-fg-muted)" }}>
          {SITE_CONTENT.playground.note}
        </p>

        <figure className="mt-12">
          <video
            className="block aspect-video w-full rounded-[20px] border"
            style={{ borderColor: palette.surfaces.border, backgroundColor: light.surfaces.bg }}
            controls
            playsInline
            preload="none"
            poster={SITE_CONTENT.playground.film.poster}
            width={1920}
            height={1080}
            aria-label={SITE_CONTENT.playground.film.label}
          >
            <source src={SITE_CONTENT.playground.film.src} type="video/mp4" />
          </video>
          <figcaption className="mt-3 type-sm" style={{ color: "var(--sienna-fg-muted)" }}>
            {SITE_CONTENT.playground.film.caption}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
