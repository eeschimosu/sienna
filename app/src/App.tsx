import { Suspense, lazy, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Check, Layers, Palette, Rocket, Star, Terminal } from "lucide-react";
import { Hero } from "./components/Hero";
import { ModeCompare } from "./components/ModeCompare";
import { ThemeToggle } from "./components/ThemeToggle";
import { PigmentLab } from "./components/PigmentLab";
import { ShowcasePlate } from "./components/ShowcasePlate";
import { ComponentPlayground } from "./components/ComponentPlayground";
import { DeployStrip } from "./components/DeployStrip";
import { ProSection } from "./components/ProSection";
import { ClosingWordmark } from "./components/ClosingWordmark";
import { SITE_CONTENT } from "./content";
import {
  DEFAULT_CONTROLS,
  PIGMENT_PRESETS,
  buildLivePalette,
  getCompliantPillFill,
  getStoneSurface,
  type PigmentControls,
  type ThemeMode,
} from "./lib/color";
import { onScrollY, scrollToTarget, startScroll, watchReveals } from "./lib/engine";
import { applyMode, readInitialMode, switchMode } from "./lib/theme";
import { copyToClipboard, getRuntimePlatform, pulseHaptic } from "./lib/native";
import { SITE_URL } from "./lib/site";

// Same values as sienna-suite.css. Inline styles and the meta tag need the hex, not the variable
const SUITE_INK = "#3D2E25";
const SUITE_INK_2 = "#5E4C40";
const SUITE_ACCENT = "#D97757";
const SUITE_ACTION = "#A8482A";
const SUITE_ACTION_HOVER = "#8F3B21";

const loadIntegrationExplorer = () => import("./components/IntegrationExplorer");
const IntegrationExplorer = lazy(() =>
  loadIntegrationExplorer().then((m) => ({ default: m.IntegrationExplorer }))
);
const LegalPage = lazy(() =>
  import("./components/LegalPage").then((m) => ({ default: m.LegalPage }))
);

type Route = "home" | "privacy" | "terms";

const NAV_LINKS = [
  { href: "#workbench", label: "Workbench", icon: Terminal },
  { href: "#pigment-lab", label: "Pigment lab", icon: Palette },
  { href: "#integrations", label: "Integrations", icon: Layers },
  { href: "#deploy", label: "Deploy", icon: Rocket },
];

/** The four dock links, plus Components where the header has room for it. */
const HEADER_LINKS: Array<{ href: string; label: string; wideOnly?: boolean }> = [
  ...NAV_LINKS.slice(0, 2),
  { href: "#components", label: "Components", wideOnly: true },
  ...NAV_LINKS.slice(2),
  { href: "#pro", label: "Pro", wideOnly: true },
];

function readInitialControls(): PigmentControls {
  if (typeof window === "undefined") return DEFAULT_CONTROLS;
  const params = new URLSearchParams(window.location.search);
  const clampParam = (key: string, min: number, max: number) => {
    const raw = params.get(key);
    if (!raw) return 0;
    const n = Number(raw);
    return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.round(n))) : 0;
  };
  return {
    hueShift: clampParam("h", -24, 24),
    warmth: clampParam("w", -15, 15),
    paperTone: clampParam("p", -4, 3),
  };
}

function readInitialRoute(): Route {
  if (typeof window === "undefined") return "home";
  const path = window.location.pathname.replace(/\/+$/, "");
  return path === "/privacy" ? "privacy" : path === "/terms" ? "terms" : "home";
}

export default function App() {
  const [route, setRoute] = useState<Route>(readInitialRoute);
  const [controls, setControls] = useState<PigmentControls>(readInitialControls);
  const [mode, setMode] = useState<ThemeMode>(readInitialMode);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [copiedHeroCmd, setCopiedHeroCmd] = useState(false);
  const [copiedTryOn, setCopiedTryOn] = useState(false);
  const [copiedReset, setCopiedReset] = useState(false);
  const [selectedIntegrationId, setSelectedIntegrationId] = useState<string>("ghostty");
  const [explorerViewMode, setExplorerViewMode] = useState<"file" | "diff">("file");
  const heroCopyTimerRef = useRef<number | null>(null);
  const resetCopyTimerRef = useRef<number | null>(null);
  const platform = useMemo(() => getRuntimePlatform(), []);
  // Exports always come from the light palette; dark only ever recolours the page itself
  const lightPalette = useMemo(() => buildLivePalette(controls, "light"), [controls]);
  const darkPalette = useMemo(() => buildLivePalette(controls, "dark"), [controls]);
  const palette = mode === "dark" ? darkPalette : lightPalette;
  const isTuned = controls.hueShift !== 0 || controls.warmth !== 0 || controls.paperTone !== 0;
  // The page wears the suite tokens (sienna-suite.css); previews and exports keep the shipped palette
  const pagePalette = useMemo(
    () =>
      mode === "dark" || isTuned
        ? palette
        : {
            ...palette,
            surfaces: { ...palette.surfaces, fg: SUITE_INK, fgSecondary: SUITE_INK_2 },
            accent: { ...palette.accent, primary: SUITE_ACCENT, dark: SUITE_ACTION, hover: SUITE_ACTION_HOVER },
          },
    [palette, mode, isTuned]
  );
  const stoneSurface = getStoneSurface(palette);

  const tryOnOrigin = typeof window !== "undefined" && !/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)
    ? window.location.origin
    : SITE_URL;
  const tryOnCmd = isTuned
    ? `curl -s "${tryOnOrigin}/try?h=${controls.hueShift}&w=${controls.warmth}&p=${controls.paperTone}"`
    : `curl -s ${tryOnOrigin}/try`;
  const resetCmd = `curl -s ${tryOnOrigin}/reset`;

  // Boot the single rAF scroll engine + reveal observer once
  useEffect(() => {
    const stopScroll = startScroll();
    const stopReveals = watchReveals(document);
    const unsubY = onScrollY((y) => {
      setScrolled((prev) => {
        const next = y > 28;
        return prev === next ? prev : next;
      });
    });
    return () => {
      unsubY();
      stopReveals();
      stopScroll();
    };
  }, []);

  // Mark the section under the middle of the screen in the mobile/tablet dock
  useEffect(() => {
    if (route !== "home") {
      setActiveSection("");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const href = `#${entry.target.id}`;
          if (entry.isIntersecting) setActiveSection(href);
          else setActiveSection((prev) => (prev === href ? "" : prev));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );
    const observeSections = () => {
      for (const { href } of NAV_LINKS) {
        const el = document.querySelector(href);
        if (el) io.observe(el);
      }
    };
    observeSections();
    const mo = new MutationObserver(observeSections);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      io.disconnect();
    };
  }, [route]);

  // Sync theme mode, live palette tokens into :root CSS variables, and meta theme-color
  useLayoutEffect(() => {
    applyMode(mode);
    const root = document.documentElement.style;
    root.setProperty("--sienna-bg", pagePalette.surfaces.bg);
    root.setProperty("--sienna-stone", stoneSurface);
    root.setProperty("--sienna-bg-subtle", pagePalette.surfaces.bgSubtle);
    root.setProperty("--sienna-fg", pagePalette.surfaces.fg);
    root.setProperty("--sienna-fg-secondary", pagePalette.surfaces.fgSecondary);
    root.setProperty("--sienna-selection", pagePalette.surfaces.selection);
    root.setProperty("--sienna-border", pagePalette.surfaces.border);
    root.setProperty("--sienna-accent", pagePalette.accent.primary);
    root.setProperty("--sienna-accent-hover", pagePalette.accent.hover);
    root.setProperty("--sienna-accent-dark", pagePalette.accent.dark);
    root.setProperty("--sienna-accent-light", pagePalette.accent.light);
    root.setProperty("--sienna-pill", getCompliantPillFill(pagePalette));

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", pagePalette.surfaces.bg);
  }, [pagePalette, stoneSurface, mode]);

  // Debounce URL query sync so rapid slider drags never trip Safari's history.replaceState limit
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const url = new URL(window.location.href);
        if (controls.hueShift === 0 && controls.warmth === 0 && controls.paperTone === 0) {
          url.searchParams.delete("h");
          url.searchParams.delete("w");
          url.searchParams.delete("p");
        } else {
          url.searchParams.set("h", String(controls.hueShift));
          url.searchParams.set("w", String(controls.warmth));
          url.searchParams.set("p", String(controls.paperTone));
        }
        window.history.replaceState({}, "", url.toString());
      } catch {
        // Ignore SecurityError if browser throttles history updates
      }
    }, 250);
    return () => window.clearTimeout(id);
  }, [controls, route]);

  const handleModeChange = (next: ThemeMode, origin: Element | null) => {
    if (next !== mode) switchMode(next, () => setMode(next), origin);
  };

  const notify = (msg: string) => setToast(msg);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(id);
  }, [toast]);

  const handlePrimaryInstall = async () => {
    const ok = await copyToClipboard(SITE_CONTENT.brewInstallCmd);
    if (!ok) {
      notify("Copy failed");
      return;
    }
    setCopiedHeroCmd(true);
    if (heroCopyTimerRef.current !== null) window.clearTimeout(heroCopyTimerRef.current);
    heroCopyTimerRef.current = window.setTimeout(() => setCopiedHeroCmd(false), 2000);
    notify("Copied Homebrew install command");
  };

  const handleCopyTryOn = async () => {
    const ok = await copyToClipboard(tryOnCmd);
    if (!ok) {
      notify("Copy failed");
      return;
    }
    setCopiedTryOn(true);
    notify("Copied live terminal try-it-on command");
  };

  const handleCopyReset = async () => {
    const ok = await copyToClipboard(resetCmd);
    if (!ok) {
      notify("Copy failed");
      return;
    }
    setCopiedReset(true);
    if (resetCopyTimerRef.current !== null) window.clearTimeout(resetCopyTimerRef.current);
    resetCopyTimerRef.current = window.setTimeout(() => setCopiedReset(false), 2000);
    notify("Copied terminal reset command");
  };

  const handleOpenIntegrationFromSheet = (id: string) => {
    setSelectedIntegrationId(id);
    setExplorerViewMode(isTuned ? "diff" : "file");
    void loadIntegrationExplorer().finally(() => {
      requestAnimationFrame(() => {
        focusAndScroll("#integrations");
      });
    });
  };

  const handleCyclePigmentDot = () => {
    pulseHaptic(10);
    const currentIdx = PIGMENT_PRESETS.findIndex(
      (p) =>
        p.controls.hueShift === controls.hueShift &&
        p.controls.warmth === controls.warmth &&
        p.controls.paperTone === controls.paperTone
    );
    const nextPreset = PIGMENT_PRESETS[(currentIdx + 1) % PIGMENT_PRESETS.length];
    setControls(nextPreset.controls);
    notify(`Mineral pigment: ${nextPreset.label}`);
  };

  useEffect(() => {
    const onPopState = () => setRoute(readInitialRoute());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    document.title =
      route === "privacy"
        ? "Privacy Policy | Sienna Studio"
        : route === "terms"
          ? "Terms of Use | Sienna Studio"
          : "Sienna: one pigment. Thirty screens.";
  }, [route]);

  const navigate = (nextRoute: Route) => {
    const path = nextRoute === "home" ? "/" : `/${nextRoute}`;
    const nextUrl = `${path}${window.location.search}`;
    if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
      window.history.pushState({}, "", nextUrl);
    }
    setRoute(nextRoute);
    scrollToTarget(0);
    requestAnimationFrame(() => {
      document.getElementById("top")?.focus({ preventScroll: true });
    });
  };

  const focusAndScroll = (href: string) => {
    if (href === "#top") {
      scrollToTarget(0);
      document.getElementById("top")?.focus({ preventScroll: true });
      return;
    }
    scrollToTarget(href);
    document.querySelector<HTMLElement>(href)?.focus({ preventScroll: true });
  };

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith("#")) return;
    e.preventDefault();
    if (route !== "home") {
      navigate("home");
      if (href !== "#top") {
        void loadIntegrationExplorer().finally(() => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => focusAndScroll(href));
          });
        });
      }
      return;
    }
    focusAndScroll(href);
  };

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: pagePalette.surfaces.bg, color: pagePalette.surfaces.fg }}
    >
      <a href="#top" className="skip-link" onClick={(e) => handleAnchorClick(e, "#top")}>
        Skip to content
      </a>

      {/* Single-line sticky navigation bar (centered nav on lg+, bottom dock below lg) */}
      <header
        className="fixed inset-x-0 top-0 z-40 transition-colors duration-200"
        style={{
          paddingTop: "env(safe-area-inset-top)",
          backgroundColor: scrolled ? `${pagePalette.surfaces.bg}eb` : "transparent",
          backdropFilter: scrolled ? "blur(12px)" : "none",
          borderBottom: scrolled
            ? `1px solid ${pagePalette.surfaces.border}`
            : "1px solid transparent",
        }}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <a
            href="#top"
            onClick={(e) => handleAnchorClick(e, "#top")}
            className="font-display inline-flex shrink-0 items-center gap-2.5 justify-self-start text-xl font-extrabold tracking-tight"
            style={{ color: pagePalette.surfaces.fg }}
          >
            <img
              src="/icons/icon-192.png"
              alt=""
              width={26}
              height={26}
              className="h-6.5 w-6.5 shrink-0 rounded-[6px] border object-cover"
              style={{ borderColor: pagePalette.surfaces.border }}
            />
            {SITE_CONTENT.brand}
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center justify-center gap-6 lg:flex lg:gap-7"
          >
            {HEADER_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleAnchorClick(e, link.href)}
                className={`type-sm whitespace-nowrap font-medium transition-colors duration-200 hover:opacity-70 ${
                  link.wideOnly ? "hidden xl:inline" : ""
                }`}
                style={{ color: pagePalette.surfaces.fgSecondary }}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center justify-end gap-3 justify-self-end sm:gap-4">
            <ThemeToggle mode={mode} onModeChange={handleModeChange} />
            <a
              href={SITE_CONTENT.repoUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Star Sienna on GitHub (MIT open source)"
              className="hidden shrink-0 items-center gap-1.5 rounded-full border px-4 type-sm font-semibold transition-opacity duration-200 hover:opacity-75 sm:inline-flex min-h-11"
              style={{
                backgroundColor: "var(--sienna-raised)",
                borderColor: pagePalette.surfaces.border,
                color: pagePalette.surfaces.fg,
              }}
            >
              <Star className="h-3.5 w-3.5 shrink-0" style={{ color: pagePalette.accent.dark }} aria-hidden="true" />
              <span>Star on GitHub</span>
            </a>
            <a
              href="/api/palette"
              target="_blank"
              rel="noreferrer"
              className="hidden shrink-0 font-mono-code type-sm font-medium transition-opacity duration-200 hover:opacity-70 xl:inline"
              style={{ color: pagePalette.accent.dark }}
            >
              v{palette.version}
            </a>
          </div>
        </div>
      </header>

      {/* Alternating grounds: Paper (Hero + Workbench) -> Stone (Two lights) -> Paper (Pigment) -> Plate -> Paper (Components) -> Stone (Integrations) -> Paper (Deploy) -> Stone (Wordmark) */}
      <main id="top" tabIndex={-1} className="outline-none">
        {route !== "home" ? (
          <Suspense fallback={<div className="min-h-[60vh]" />}>
            <LegalPage doc={route} palette={pagePalette} onBack={() => navigate("home")} />
          </Suspense>
        ) : (
          <>
            <Hero
              palette={pagePalette}
              workbenchPalette={palette}
              lightPalette={lightPalette}
              controls={controls}
              mode={mode}
              copiedInstall={copiedHeroCmd}
              tryOnCmd={tryOnCmd}
              copiedTryOn={copiedTryOn}
              copiedReset={copiedReset}
              onCopyInstall={handlePrimaryInstall}
              onCopyTryOn={handleCopyTryOn}
              onCopyReset={handleCopyReset}
              onCyclePigment={handleCyclePigmentDot}
              onModeChange={handleModeChange}
              onNotify={notify}
            />

            <ModeCompare palette={palette} light={lightPalette} dark={darkPalette} onNotify={notify} />

            <PigmentLab
              palette={palette}
              lightPalette={lightPalette}
              mode={mode}
              controls={controls}
              onChange={setControls}
              onOpenIntegration={handleOpenIntegrationFromSheet}
              onNotify={notify}
            />

            <ShowcasePlate mode={mode} />

            <ComponentPlayground
              palette={palette}
              light={lightPalette}
              dark={darkPalette}
              controls={controls}
              onNotify={notify}
            />

            <Suspense
              fallback={
                <section
                  id="integrations"
                  tabIndex={-1}
                  className="min-h-[1413px] sm:min-h-[1312px] md:min-h-[1280px] lg:min-h-[1001px] xl:min-h-[956px] w-full py-20 scroll-mt-20"
                  style={{ backgroundColor: stoneSurface }}
                />
              }
            >
              <IntegrationExplorer
                palette={palette}
                exportPalette={lightPalette}
                controls={controls}
                selectedId={selectedIntegrationId}
                viewMode={explorerViewMode}
                onSelectId={setSelectedIntegrationId}
                onViewModeChange={setExplorerViewMode}
                onNotify={notify}
              />
            </Suspense>

            <DeployStrip palette={pagePalette} onNotify={notify} />

            <ProSection />
          </>
        )}
      </main>

      <ClosingWordmark
        palette={pagePalette}
        exportPalette={palette}
        platform={platform}
        onOpenLegal={navigate}
      />

      {/* Opaque thumb-friendly mobile & tablet bottom dock (< lg) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t lg:hidden"
        style={{
          backgroundColor: pagePalette.surfaces.bg,
          borderColor: pagePalette.surfaces.border,
          paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))",
        }}
      >
        {NAV_LINKS.map(({ href, label, icon: Icon }) => {
          const isActive = activeSection === href;
          return (
            <a
              key={href}
              href={href}
              onClick={(e) => handleAnchorClick(e, href)}
              aria-current={isActive ? "true" : undefined}
              className="flex flex-col items-center gap-1 pt-2.5 pb-1 type-sm"
              style={{
                color: isActive ? pagePalette.accent.dark : pagePalette.surfaces.fgSecondary,
                fontWeight: isActive ? 700 : 500,
              }}
            >
              <Icon
                className="h-4 w-4"
                style={{
                  color: isActive ? pagePalette.accent.dark : "var(--sienna-fg-muted)",
                }}
              />
              <span className="text-[13px]">{label}</span>
            </a>
          );
        })}
      </nav>

      {/* Permanent live-region container so screen readers reliably announce toasts */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed left-1/2 z-50 -translate-x-1/2 bottom-[calc(5rem+env(safe-area-inset-bottom))] lg:bottom-6"
      >
        {toast && (
          <div
            key={toast}
            className="sienna-toast-enter flex w-max max-w-[calc(100vw-2rem)] items-center gap-2 rounded-full border px-4 py-2 type-sm font-medium"
            style={{
              backgroundColor: pagePalette.surfaces.fg,
              color: pagePalette.surfaces.bg,
              borderColor: pagePalette.surfaces.fgSecondary,
            }}
          >
            <Check className="h-4 w-4 shrink-0" style={{ color: pagePalette.accent.primary }} />
            <span className="leading-snug">{toast}</span>
          </div>
        )}
      </div>
    </div>
  );
}
