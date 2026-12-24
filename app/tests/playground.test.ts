import { describe, expect, it } from "vitest";
import { PIGMENT_PRESETS, buildLivePalette, type PigmentControls } from "../src/lib/color";
import {
  COMPONENTS,
  DEFAULT_PLAYGROUND,
  SLOTS,
  auditStyle,
  buildCss,
  buildHtml,
  labelTokenFor,
  resolveStyle,
  suggestAccent,
  token,
  tokenKeys,
  type PlaygroundConfig,
} from "../src/lib/playground";
import integrationsData from "../src/data/integrations.json";
import indexHtml from "../index.html?raw";
import api from "../worker/index";

const NONE: PigmentControls = { hueShift: 0, warmth: 0, paperTone: 0 };
const light = buildLivePalette(NONE, "light");
const dark = buildLivePalette(NONE, "dark");
const withAccent = (accent: PlaygroundConfig["slots"]["accent"]): PlaygroundConfig => ({
  ...DEFAULT_PLAYGROUND,
  slots: { ...DEFAULT_PLAYGROUND.slots, accent },
});

describe("Component playground tokens", () => {
  it("uses only variables that the served sienna.css defines, with the same light values", async () => {
    const res = await api.request("/api/export/web-css");
    expect(res.status).toBe(200);
    const css = await res.text();
    for (const key of tokenKeys) {
      const { name, read } = token(key);
      const shipped = css.match(new RegExp(`--sienna-${name}: (#[0-9a-f]{6});`, "i"))?.[1];
      expect(shipped?.toLowerCase(), name).toBe(read(light).toLowerCase());
    }
  });

  it("passes AA by default in both lights for every preset and slider extreme", () => {
    const cases: PigmentControls[] = [
      ...PIGMENT_PRESETS.map((preset) => preset.controls),
      { hueShift: 24, warmth: 15, paperTone: 3 },
      { hueShift: -24, warmth: -15, paperTone: -4 },
    ];
    for (const controls of cases) {
      for (const mode of ["light", "dark"] as const) {
        const rows = auditStyle(resolveStyle(DEFAULT_PLAYGROUND, buildLivePalette(controls, mode)));
        expect(rows.filter((r) => !r.pass), `${mode} ${JSON.stringify(controls)}`).toEqual([]);
      }
    }
  });

  it("reports terracotta text on parchment as failing and suggests an accent that passes everywhere", () => {
    const config = withAccent("accent");
    const failing = auditStyle(resolveStyle(config, light)).filter((r) => !r.pass);
    expect(failing.map((r) => r.id)).toContain("accentText");

    const fix = suggestAccent(config, [light, dark]);
    expect(fix).not.toBeNull();
    for (const p of [light, dark]) {
      expect(auditStyle(resolveStyle(withAccent(fix!), p)).every((r) => r.pass)).toBe(true);
    }
  });

  it("picks the more readable label for each accent", () => {
    expect(labelTokenFor(light.accent.dark, light)).toBe("bgElevated");
    expect(labelTokenFor(light.accent.primary, light)).toBe("fg");
    expect(labelTokenFor(dark.accent.dark, dark)).toBe("bgElevated");
  });
});

describe("Component playground source", () => {
  it("writes the chosen tokens, radius and density into the CSS for every component", () => {
    for (const { id } of COMPONENTS) {
      for (const slot of SLOTS) {
        for (const key of slot.options) {
          const config: PlaygroundConfig = {
            component: id,
            slots: { ...DEFAULT_PLAYGROUND.slots, [slot.id]: key },
            radius: 7,
            density: "roomy",
          };
          const css = buildCss(config, light, "https://sienna.iglustar.io/i/web-css");
          expect(css).toContain(`var(--sienna-${token(key).name})`);
          expect(css).toContain("border-radius: 7px");
          expect(css).not.toMatch(/#[0-9a-f]{6}|undefined|NaN/i);
          expect(css.split("{").length).toBe(css.split("}").length);
        }
      }
    }
  });

  it("styles every class the HTML uses", () => {
    for (const { id } of COMPONENTS) {
      const config = { ...DEFAULT_PLAYGROUND, component: id };
      const css = buildCss(config, light, "https://example.test");
      const classes = [...buildHtml(config).matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(" "));
      for (const name of new Set(classes)) expect(css, `${id} .${name}`).toMatch(new RegExp(`\\.${name}\\b`));
    }
  });

  it("points at a sienna.css export that exists", () => {
    expect(integrationsData.find((i) => i.id === "web-css")?.filename).toBe("sienna.css");
  });
});

describe("Social card", () => {
  it("offers the 1200x630 WebP first and keeps the PNG as a fallback", () => {
    const images = [...indexHtml.matchAll(/property="og:image" content="([^"]+)"/g)].map((m) => m[1]);
    expect(images).toEqual([
      "__SITE_URL__/brand/sienna-og.webp",
      "__SITE_URL__/brand/sienna-og.png",
    ]);
  });
});
