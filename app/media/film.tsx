/**
 * 15 second playground film. Every frame is a pure function of time: render.mjs calls window.seek(t) and
 * takes a screenshot. Components, colours, ratios and token names all come from the site's own source.
 */
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import "../src/index.css";
import "./stage.css";
import { Status } from "./Status";
import { PreviewPane, Specimen } from "../src/components/ComponentPlayground";
import { DEFAULT_CONTROLS, buildLivePalette, hexToRgb, rgbToHex } from "../src/lib/color";
import {
  COMPONENTS,
  DEFAULT_PLAYGROUND,
  SLOTS,
  token,
  type ComponentId,
  type PlaygroundConfig,
  type TokenKey,
} from "../src/lib/playground";
import { SITE_HOST } from "../src/lib/site";

const LIGHT = buildLivePalette(DEFAULT_CONTROLS, "light");
const DARK = buildLivePalette(DEFAULT_CONTROLS, "dark");

/** 96 BPM. Cuts land on the beat, and soundtrack.py uses the same grid. */
const BEAT = 0.625;
const beat = (n: number) => n * BEAT;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const span = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const out = (k: number) => 1 - Math.pow(1 - k, 4);
const inOut = (k: number) => (k < 0.5 ? 8 * k ** 4 : 1 - Math.pow(-2 * k + 2, 4) / 2);
const pop = (k: number) => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
const mixHex = (a: string, b: string, k: number) => {
  const [x, y] = [hexToRgb(a), hexToRgb(b)];
  return rgbToHex(mix(x[0], y[0], k), mix(x[1], y[1], k), mix(x[2], y[2], k));
};

const CLICK = beat(10);
const ACCENTS: Array<{ at: number; key: TokenKey }> = [
  { at: 0, key: "accentDark" },
  { at: beat(6), key: "steelDark" },
  { at: beat(7), key: "keyword" },
  { at: beat(8), key: "accent" },
  { at: CLICK, key: "accentDark" },
];

const REEL: Array<{ id: ComponentId; at: number; radius: number }> = [
  { id: "buttons", at: 0, radius: 12 },
  { id: "field", at: beat(12), radius: 4 },
  { id: "notice", at: beat(13), radius: 22 },
  { id: "tabs", at: beat(14), radius: 0 },
  { id: "card", at: beat(15), radius: 16 },
];
const MOVE = 0.42;
const LIGHTS_AT = beat(16.5);
const END_AT = beat(20);
const SCALE = 1.9;
const PANE_X = 1343;

/** Index of the last entry that has started. Lists are in time order and begin at 0. */
const active = (list: Array<{ at: number }>, t: number) => list.filter((x) => t >= x.at).length - 1;

function configAt(t: number, component: ComponentId): PlaygroundConfig {
  const i = active(REEL, t);
  const from = REEL[Math.max(0, i - 1)].radius;
  const radius = mix(from, REEL[i].radius, inOut(span(t, REEL[i].at, REEL[i].at + MOVE)));
  return { ...DEFAULT_PLAYGROUND, component, radius: Math.round(radius * 10) / 10 };
}

/** Headline whose words rise out of a mask, then leave through the top. */
function Headline({ t, from, to, lines, className, style }: {
  t: number; from: number; to: number; lines: Array<Array<string | { serif: string }>>;
  className?: string; style?: React.CSSProperties;
}) {
  if (t < from || t > to + 0.4) return null;
  let n = 0;
  return (
    <h1 className={`headline ${className ?? ""}`} style={style}>
      {lines.map((words, i) => (
        <span key={i} className="line">
          {words.map((w, j) => {
            const start = from + 0.055 * n++;
            const y = t < to ? 112 * (1 - out(span(t, start, start + 0.6))) : -135 * inOut(span(t, to, to + 0.36));
            return (
              <span key={j} className="mask">
                <span className="word" style={{ transform: `translateY(${y}%)` }}>
                  {typeof w === "string" ? w : <em className="type-serif-word">{w.serif}</em>}
                </span>
              </span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}

function Pane({ t }: { t: number }) {
  const i = active(ACCENTS, t);
  const k = out(span(t, ACCENTS[i].at, ACCENTS[i].at + 0.3));
  const previous = ACCENTS[Math.max(0, i - 1)].key;
  const now = ACCENTS[i].key;
  // The slot stays on accentDark while its colour moves, so the ratio readouts count through real values
  const accent = mixHex(token(previous).read(LIGHT), token(now).read(LIGHT), k);
  const p = { ...LIGHT, accent: { ...LIGHT.accent, dark: accent } };
  const chosen = { ...DEFAULT_PLAYGROUND, slots: { ...DEFAULT_PLAYGROUND.slots, accent: now } };
  const press = 1 - 0.06 * Math.sin(Math.PI * span(t, CLICK - 0.1, CLICK + 0.02));
  return (
    <div id="pane" className="pane" style={{ borderColor: LIGHT.surfaces.border }}>
      <PreviewPane title="Sienna Light" p={p} config={configAt(0, "buttons")} />
      <Status config={chosen} press={press} />
    </div>
  );
}

function Swatches({ t }: { t: number }) {
  const options = SLOTS.find((s) => s.id === "accent")?.options ?? [];
  const i = active(ACCENTS, t);
  const at = (key: TokenKey) => options.indexOf(key) * 100;
  const ring = mix(at(ACCENTS[Math.max(0, i - 1)].key), at(ACCENTS[i].key), out(span(t, ACCENTS[i].at, ACCENTS[i].at + 0.3)));
  const leave = inOut(span(t, beat(11.3), beat(11.3) + 0.4));
  return (
    <div className="swatches" style={{ opacity: 1 - leave }}>
      {options.map((key, n) => (
        <i
          key={key}
          style={{
            left: n * 100,
            backgroundColor: token(key).read(LIGHT),
            transform: `scale(${pop(span(t, 2.9 + n * 0.05, 3.25 + n * 0.05))})`,
            opacity: t < 2.9 + n * 0.05 ? 0 : 1,
          }}
        />
      ))}
      <b style={{ left: ring, borderColor: LIGHT.surfaces.fg, opacity: span(t, 3.2, 3.35) }} />
      <code style={{ opacity: span(t, 3.1, 3.3) }}>--sienna-{token(ACCENTS[i].key).name}</code>
    </div>
  );
}

function ReelList({ t }: { t: number }) {
  const from = beat(11.7);
  if (t < from) return null;
  const leave = inOut(span(t, LIGHTS_AT - 0.35, LIGHTS_AT));
  const i = active(REEL, t);
  return (
    <div className="reel-list" style={{ opacity: 1 - leave }}>
      {REEL.map((r, n) => {
        const k = out(span(t, from + n * 0.05, from + 0.5 + n * 0.05));
        return (
          <div key={r.id} style={{ opacity: k, transform: `translateY(${(1 - k) * 30}px)`, color: n === i ? LIGHT.accent.dark : "#5C564F", fontWeight: n === i ? 700 : 500 }}>
            {COMPONENTS.find((c) => c.id === r.id)?.label}
          </div>
        );
      })}
      <code style={{ opacity: out(span(t, from + 0.3, from + 0.6)) }}>border-radius: {Math.round(configAt(t, "card").radius)}px</code>
    </div>
  );
}

/** The same scene drawn once per palette. The dark copy sits on top and is clipped at the divider. */
function Lights({ t, dark }: { t: number; dark: boolean }) {
  const p = dark ? DARK : LIGHT;
  const k = inOut(span(t, LIGHTS_AT - 0.1, LIGHTS_AT + 0.6));
  const s = mix(SCALE, 2.25, k);
  const label = out(span(t, LIGHTS_AT + 1.3, LIGHTS_AT + 1.6));
  return (
    <div className="layer" style={{ backgroundColor: dark ? p.surfaces.bg : "transparent", color: p.surfaces.fg }}>
      <Headline t={t} from={LIGHTS_AT + 0.15} to={END_AT - 0.1} className="centered" lines={[["Check ", "both ", { serif: "lights" }, "."]]} />
      <div className="lone" style={{ transform: `translate(${mix(PANE_X, 960, k)}px, ${mix(540, 600, k)}px) scale(${s}) translate(-50%, -50%)` }}>
        <Specimen p={p} config={configAt(t, "card")} />
      </div>
      <p className="side" style={{ [dark ? "right" : "left"]: 140, opacity: label }}>
        {dark ? "Sienna Dark, a preview on the site" : "Sienna Light, in every download"}
      </p>
    </div>
  );
}

function EndCard({ t }: { t: number }) {
  const rise = out(span(t, END_AT, END_AT + 1.3));
  const sub = out(span(t, END_AT + 0.6, END_AT + 1.1));
  return (
    <div className="layer">
      <img
        id="plate"
        className="plate"
        src="/brand/sienna-showcase-light-2400.webp"
        alt=""
        style={{ opacity: span(t, END_AT, END_AT + 0.6), transform: `translateY(${(1 - rise) * 60}px) scale(${mix(1.05, 1, span(t, END_AT, 15))})` }}
      />
      <Headline t={t} from={END_AT + 0.05} to={99} className="wordmark" lines={[["Sienna"]]} />
      <p className="end-line" style={{ opacity: sub, transform: `translateY(${(1 - sub) * 24}px)` }}>
        {SITE_HOST}
        <span>Free and open source, MIT</span>
      </p>
    </div>
  );
}

function Film({ t }: { t: number }) {
  const showReel = t >= 2 && t < LIGHTS_AT - 0.1;
  const showLights = t >= LIGHTS_AT - 0.1 && t < END_AT + 0.6;
  // 100 is all light. The divider sweeps in to show the dark card whole, settles in the middle, then returns to paper
  const split = t < END_AT - 0.1
    ? mix(mix(100, 14, inOut(span(t, LIGHTS_AT + 0.05, LIGHTS_AT + 0.85))), 50, inOut(span(t, LIGHTS_AT + 1.05, LIGHTS_AT + 1.6)))
    : mix(50, 100, inOut(span(t, END_AT - 0.1, END_AT + 0.55)));
  return (
    <div className="film" style={{ backgroundColor: LIGHT.surfaces.bg, color: LIGHT.surfaces.fg }}>
      <Headline t={t} from={0.2} to={2} className="opening" lines={[["Start ", "with ", "one"], [{ serif: "pigment" }]]} />
      <Headline t={t} from={2.45} to={beat(8) - 0.3} lines={[["Bind ", "it ", "to ", "a"], [{ serif: "component" }, "."]]} />
      <Headline t={t} from={beat(8)} to={CLICK - 0.2} lines={[["See ", "where"], ["contrast ", { serif: "fails" }, "."]]} />
      <Headline t={t} from={CLICK + 0.08} to={beat(11.4)} lines={[["Fix ", "it ", "in"], ["one ", { serif: "click" }, "."]]} />
      <Headline t={t} from={beat(11.9)} to={LIGHTS_AT - 0.4} className="high" lines={[["Five"], [{ serif: "components" }, "."]]} />
      {t >= 2.8 && t < beat(12.2) && <Swatches t={t} />}
      {t < LIGHTS_AT && <ReelList t={t} />}
      {showReel && (
        <div id="strip" className="strip">
          <Pane t={t} />
          {REEL.slice(1).map((r) => (
            <div key={r.id} data-reel="">
              <Specimen p={LIGHT} config={configAt(t, r.id)} />
            </div>
          ))}
        </div>
      )}
      {showLights && (
        <>
          {t < END_AT + 0.05 && <Lights t={t} dark={false} />}
          <div className="layer" style={{ clipPath: `inset(0 0 0 ${split}%)` }}>
            <Lights t={t} dark />
          </div>
          {split < 100 && <div className="divider" style={{ left: `${split}%`, backgroundColor: LIGHT.accent.primary }} />}
        </>
      )}
      {t >= END_AT && <div className="layer" style={{ clipPath: `inset(0 ${100 - split}% 0 0)`, backgroundColor: LIGHT.surfaces.bg }}><EndCard t={t} /></div>}
      <div id="dot" className="dot" style={{ backgroundColor: LIGHT.accent.primary }} />
      <svg id="cursor" className="cursor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 2 L4 20 L8.7 15.6 L11.7 22.3 L14.8 21 L11.8 14.4 L18.4 14.2 Z" fill="#1a1a1a" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

const root = createRoot(document.getElementById("stage")!);
const $ = (sel: string) => document.querySelector<HTMLElement>(sel);
type Box = { x: number; y: number; w: number; h: number; r: number };
const boxOf = (el: HTMLElement): Box => {
  const b = el.getBoundingClientRect();
  return { x: b.left, y: b.top, w: b.width, h: b.height, r: b.height / 2 };
};
const mixBox = (a: Box, b: Box, k: number): Box => ({
  x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), w: mix(a.w, b.w, k), h: mix(a.h, b.h, k), r: mix(a.r, b.r, k),
});
/** Where a full stop sits after a word: on the baseline, just past its right edge. */
const stopAfter = (el: HTMLElement, d: number, baseline: number): Box => {
  const b = el.getBoundingClientRect();
  return { x: b.right + d * 0.35, y: b.top + b.height * baseline - d, w: d, h: d, r: d / 2 };
};

/** Second pass for everything that depends on measured layout: reel camera, pigment dot and cursor. */
function place(t: number) {
  const strip = $("#strip");
  const pane = $("#pane");
  if (strip && pane) {
    const items = [pane, ...strip.querySelectorAll<HTMLElement>("[data-reel]")];
    const mid = (n: number) => items[n].offsetTop + items[n].offsetHeight / 2;
    const i = active(REEL, t);
    const y = mix(mid(Math.max(0, i - 1)), mid(i), inOut(span(t, REEL[i].at - 0.1, REEL[i].at + MOVE)));
    strip.style.transform = `translate(${PANE_X}px, 540px) scale(${SCALE}) translate(-50%, ${-y}px)`;
    items.forEach((el, n) => {
      const near = clamp(1 - Math.abs(mid(n) - y) / 190);
      el.style.opacity = String(n === 0 ? (i === 0 ? 1 : near) : mix(0.28, 1, near) * span(t, beat(11.4), beat(11.8)));
    });
  }

  const dot = $("#dot")!;
  const big: Box = { x: 960 - 150, y: 540 - 150, w: 300, h: 300, r: 150 };
  let box: Box | null = null;
  let alpha = 1;
  if (t < 2.75) {
    const word = $(".opening .line:last-child .word em");
    const k = inOut(span(t, 0.15, 0.95));
    if (!word || t < 0.15) box = big;
    if (word) {
      // Measure the word at rest, not while it is still rising through the mask
      const holder = word.closest<HTMLElement>(".word")!;
      const held = holder.style.transform;
      holder.style.transform = "none";
      const stop = stopAfter(word, 50, 0.79);
      holder.style.transform = held;
      box = mixBox(big, stop, k);
      lastStop = stop;
    }
    const save = pane?.querySelector<HTMLElement>("button");
    if (t >= 2 && save && lastStop) {
      const target = { ...boxOf(save), r: 12 * SCALE };
      const m = inOut(span(t, 2, 2.6));
      box = mixBox(lastStop, target, m);
      box.y -= Math.sin(Math.PI * m) * 60;
      dot.style.backgroundColor = mixHex(LIGHT.accent.primary, LIGHT.accent.dark, m);
      alpha = 1 - span(t, 2.6, 2.75);
      const c = pane!.getBoundingClientRect();
      const o = inOut(span(t, 2.5, 3.1));
      const side = (n: number) => `${mix(n / SCALE, -60, o)}px`;
      pane!.style.opacity = t < 2.5 ? "0" : "1";
      pane!.style.clipPath = `inset(${side(target.y - c.top)} ${side(c.right - target.x - target.w)} ${side(c.bottom - target.y - target.h)} ${side(target.x - c.left)} round 12px)`;
    }
  } else {
    if (pane && t < 3.1) {
      const save = pane.querySelector<HTMLElement>("button")!;
      const [c, b] = [pane.getBoundingClientRect(), save.getBoundingClientRect()];
      const o = inOut(span(t, 2.5, 3.1));
      const side = (n: number) => `${mix(n / SCALE, -60, o)}px`;
      pane.style.clipPath = `inset(${side(b.top - c.top)} ${side(c.right - b.right)} ${side(c.bottom - b.bottom)} ${side(b.left - c.left)} round 12px)`;
    } else if (pane) pane.style.clipPath = "none";
    const word = $(".wordmark .word");
    if (word && t >= beat(21)) {
      const held = word.style.transform;
      word.style.transform = "none";
      const stop = stopAfter(word, 46, 0.765);
      word.style.transform = held;
      const k = pop(span(t, beat(21), beat(21) + 0.35));
      box = { x: stop.x + (stop.w * (1 - k)) / 2, y: stop.y + (stop.h * (1 - k)) / 2, w: stop.w * k, h: stop.h * k, r: 60 };
    }
  }
  dot.style.display = box ? "block" : "none";
  if (box) Object.assign(dot.style, { left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px`, borderRadius: `${box.r}px`, opacity: String(alpha) });

  const cursor = $("#cursor")!;
  const target = $("#fix")?.getBoundingClientRect();
  if (target) lastFix = { x: target.left + target.width * 0.62, y: target.top + target.height * 0.55 };
  const from = CLICK - 0.85;
  const show = t > from && t < CLICK + 0.75 && lastFix;
  cursor.style.display = show ? "block" : "none";
  if (show && lastFix) {
    const k = inOut(span(t, from, CLICK - 0.15));
    const away = inOut(span(t, CLICK + 0.25, CLICK + 0.75));
    cursor.style.transform = `translate(${mix(lastFix.x + 260, lastFix.x, k) + away * 120}px, ${mix(lastFix.y + 220, lastFix.y, k) + away * 160}px)`;
    cursor.style.opacity = String(Math.min(span(t, from, from + 0.2), 1 - away));
  }
}
let lastStop: Box | null = null;
let lastFix: { x: number; y: number } | null = null;

const draw = (t: number) => {
  flushSync(() => root.render(<Film t={t} />));
  place(t);
};

declare global {
  interface Window {
    seek: (t: number) => Promise<void>;
    ready: Promise<void>;
  }
}
window.seek = async (t) => {
  // Two positions are carried between frames, so prime them when a worker starts mid-film
  if (!lastStop) draw(1.5);
  if (!lastFix) draw(CLICK - 0.3);
  draw(t);
  await document.querySelector<HTMLImageElement>("#plate")?.decode();
};
window.ready = Promise.all([
  document.fonts.load('700 40px "Bricolage Grotesque"'),
  document.fonts.load('italic 40px "Instrument Serif"'),
  document.fonts.load('500 40px "JetBrains Mono"'),
]).then(() => window.seek(0));
