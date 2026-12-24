/** Product Hunt gallery, 1270x760. ?n=1..5 picks the slide. File contents, ratios and components are the real ones. */
import { createRoot } from "react-dom/client";
import "../src/index.css";
import "./stage.css";
import "./slides.css";
import { Status } from "./Status";
import { PreviewPane } from "../src/components/ComponentPlayground";
import { PigmentLab } from "../src/components/PigmentLab";
import integrationsData from "../src/data/integrations.json";
import paletteRaw from "../src/data/palette.json?raw";
import { DEFAULT_CONTROLS, PIGMENT_PRESETS, buildLivePalette } from "../src/lib/color";
import { DEFAULT_PLAYGROUND, SLOTS, token } from "../src/lib/playground";
import { SITE_HOST } from "../src/lib/site";

const LIGHT = buildLivePalette(DEFAULT_CONTROLS, "light");
const HEX = "#D77757";
const S = ({ children }: { children: React.ReactNode }) => <em className="type-serif-word">{children}</em>;

function Cover() {
  return (
    <>
      <img className="cover-plate" src="/brand/sienna-showcase-light-2400.webp" alt="" />
      <h1 className="big">
        One pigment. Thirty <S>screens</S>
        <span style={{ color: LIGHT.accent.primary }}>.</span>
      </h1>
      <p className="cover-sub">Sienna, a warm light theme for your terminal, editor and apps</p>
    </>
  );
}

/** A window of real lines around the first one that carries the accent, with that hex marked. */
function File({ name, content, before, count, match = HEX }: { name: string; content: string; before: number; count: number; match?: string }) {
  const lines = content.split("\n");
  const hit = lines.findIndex((l) => l.includes(match) && !/^\s*(#|--|\/\/) /.test(l));
  const start = Math.max(0, hit - before);
  return (
    <div className="file">
      <h2>{name}</h2>
      <pre>
        {lines.slice(start, start + count).map((line, i) => (
          <div key={i}>
            {line.split(match).map((part, j) => (
              <span key={j}>
                {j > 0 && <mark>{match}</mark>}
                {part}
              </span>
            ))}
            {"\u200b"}
          </div>
        ))}
      </pre>
    </div>
  );
}

const file = (id: string) => integrationsData.find((i) => i.id === id)!;

function Source() {
  return (
    <>
      <h1>
        One JSON file, 30 <S>configs</S>.
      </h1>
      <div className="files">
        <File name="palette.json" content={paletteRaw} before={3} count={16} />
        <div className="outputs">
          <File name="ghostty/themes/sienna" content={file("ghostty").content} before={2} count={4} />
          <File name="nvim/colors/sienna.lua" content={file("neovim").content} before={1} count={3} />
          <File name="colors.xml" content={file("android-xml").content} before={1} count={3} />
        </div>
      </div>
    </>
  );
}

function Playground() {
  const config = { ...DEFAULT_PLAYGROUND, slots: { ...DEFAULT_PLAYGROUND.slots, accent: "accent" as const } };
  return (
    <>
      <div className="left">
        <h1>
          Change a token.
          <br />
          See if it still <S>reads</S>.
        </h1>
        <div className="row">
          {SLOTS[0].options.map((key) => (
            <i key={key} className={key === "accent" ? "on" : ""} style={{ backgroundColor: token(key).read(LIGHT) }} />
          ))}
        </div>
        <code>--sienna-{token("accent").name}</code>
        <p>Five components, five token slots, and CSS you can copy.</p>
      </div>
      <div className="right">
        <div className="pane" style={{ borderColor: LIGHT.surfaces.border }}>
          <PreviewPane title="Sienna Light" p={LIGHT} config={config} />
          <Status config={config} />
        </div>
      </div>
    </>
  );
}

function Lab() {
  const { controls } = PIGMENT_PRESETS.find((p) => p.label === "Tuscan Clay")!;
  const tuned = buildLivePalette(controls, "light");
  const noop = () => {};
  return (
    <>
      <h1>
        Tune it, then share the <S>link</S>.
      </h1>
      <div className="url">
        {SITE_HOST}/
        <b style={{ color: tuned.accent.dark }}>
          ?h={controls.hueShift}&w={controls.warmth}&p={controls.paperTone}
        </b>
      </div>
      <div
        className="lab"
        style={
          {
            borderColor: tuned.surfaces.border,
            backgroundColor: tuned.surfaces.bg,
            // App.tsx sets these on :root when a shade is tuned
            "--sienna-accent": tuned.accent.primary,
            "--sienna-accent-dark": tuned.accent.dark,
          } as React.CSSProperties
        }
      >
        <div className="lab-inner">
          <PigmentLab palette={tuned} lightPalette={tuned} mode="light" controls={controls} onChange={noop} onOpenIntegration={noop} onNotify={noop} />
        </div>
      </div>
    </>
  );
}

/** Output of `sienna install all` in a home that already had a Ghostty theme file, with $HOME shown as ~. */
const INSTALL = `backed up  ~/.config/ghostty/themes/sienna -> ~/.config/ghostty/themes/sienna.sienna.bak
installed  ghostty        -> ~/.config/ghostty/themes/sienna
           Add 'theme = sienna' to your Ghostty config
installed  tmux           -> ~/.config/tmux/sienna.conf
           Add 'source-file ~/.config/tmux/sienna.conf' to ~/.tmux.conf
installed  btop           -> ~/.config/btop/themes/sienna.theme
           Set color_theme = "sienna" in ~/.config/btop/btop.conf
installed  yazi           -> ~/.config/yazi/theme.toml
installed  neovim         -> ~/.config/nvim/colors/sienna.lua
           Run :colorscheme sienna (or add vim.cmd.colorscheme('sienna') to init.lua)`;

function Install() {
  return (
    <>
      <h1>
        Your files get a backup <S>first</S>.
      </h1>
      <div className="term">
        <div>
          <b style={{ color: LIGHT.accent.dark }}>$</b> sienna install all
        </div>
        {INSTALL.split("\n").map((line, i) => {
          const verb = /^(backed up|installed)/.exec(line)?.[0] ?? "";
          return (
            <div key={i} className={verb === "backed up" ? "hit" : verb ? "" : "hint"}>
              <b style={{ color: verb === "backed up" ? LIGHT.accent.dark : "#33693F" }}>{verb}</b>
              {line.slice(verb.length)}
            </div>
          );
        })}
      </div>
      <p className="foot">
        <code>brew install eeschimosu/tap/sienna</code>
        <span>Free and open source, MIT</span>
      </p>
    </>
  );
}

const n = Number(new URLSearchParams(location.search).get("n") ?? 1);
const Slide = [Cover, Source, Playground, Lab, Install][n - 1];
createRoot(document.getElementById("stage")!).render(
  <div className={`slide s${n}`} style={{ backgroundColor: LIGHT.surfaces.bg, color: LIGHT.surfaces.fg }}>
    <Slide />
  </div>
);
