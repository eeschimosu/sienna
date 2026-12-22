import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Terminal, Code2, Activity, Smartphone, Play, Pause, Copy } from "lucide-react";
import {
  contrastRatio,
  getCompliantPillFill,
  hexToRgb,
  wcagGrade,
  type CanonicalPalette,
  type ThemeMode,
} from "../lib/color";
import { SITE_CONTENT } from "../content";
import { copyToClipboard, pulseHaptic } from "../lib/native";

type WorkbenchTab = "ghostty" | "editor" | "tui" | "mobile";
type EditorLang = "typescript" | "swift" | "kotlin" | "rust";

interface WorkbenchProps {
  palette: CanonicalPalette;
  mode: ThemeMode;
  onModeChange: (mode: ThemeMode, origin: Element | null) => void;
  onNotify: (msg: string) => void;
}

interface TermLine {
  id: number;
  kind: "cmd" | "text" | "palette" | "fastfetch" | "git";
  text?: string;
}

interface CodeToken {
  text: string;
  role: "plain" | "keyword" | "type" | "function" | "string" | "number" | "comment" | "accent";
}

const TABS: Array<{ id: WorkbenchTab; label: string; icon: typeof Terminal }> = [
  { id: "ghostty", label: "Ghostty shell", icon: Terminal },
  { id: "editor", label: "Code inspector", icon: Code2 },
  { id: "tui", label: "btop + lazygit", icon: Activity },
  { id: "mobile", label: "iOS + Android", icon: Smartphone },
];

const QUICK_COMMANDS = ["sienna palette", "fastfetch", "sienna doctor", "git status", "help"];

const CODE_SAMPLES: Record<EditorLang, { filename: string; lines: CodeToken[][] }> = {
  typescript: {
    filename: "palette.ts",
    lines: [
      [{ text: "// Canonical Sienna mineral palette on warm parchment", role: "comment" }],
      [
        { text: "export ", role: "keyword" },
        { text: "interface ", role: "keyword" },
        { text: "SiennaSurface", role: "type" },
        { text: " {", role: "plain" },
      ],
      [
        { text: "  readonly background: ", role: "plain" },
        { text: "string", role: "type" },
        { text: ";", role: "plain" },
      ],
      [
        { text: "  readonly accent: ", role: "plain" },
        { text: "string", role: "type" },
        { text: ";", role: "plain" },
      ],
      [
        { text: "  readonly contrastMin: ", role: "plain" },
        { text: "number", role: "type" },
        { text: ";", role: "plain" },
      ],
      [{ text: "}", role: "plain" }],
      [{ text: "", role: "plain" }],
      [
        { text: "export ", role: "keyword" },
        { text: "function ", role: "keyword" },
        { text: "applySiennaTheme", role: "function" },
        { text: "(surface: ", role: "plain" },
        { text: "SiennaSurface", role: "type" },
        { text: ") {", role: "plain" },
      ],
      [
        { text: "  const ", role: "keyword" },
        { text: "pigment = ", role: "plain" },
        { text: "\"#D77757\"", role: "string" },
        { text: ";", role: "plain" },
      ],
      [
        { text: "  const ", role: "keyword" },
        { text: "ratio = ", role: "plain" },
        { text: "computeContrast", role: "function" },
        { text: "(surface.background, ", role: "plain" },
        { text: "16.5", role: "number" },
        { text: ");", role: "plain" },
      ],
      [
        { text: "  return ", role: "keyword" },
        { text: "{ ...surface, accent: pigment, ratio };", role: "plain" },
      ],
      [{ text: "}", role: "plain" }],
    ],
  },
  swift: {
    filename: "SiennaTheme.swift",
    lines: [
      [{ text: "// Native SwiftUI theme for iOS, iPadOS, and macOS", role: "comment" }],
      [
        { text: "import ", role: "keyword" },
        { text: "SwiftUI", role: "type" },
      ],
      [{ text: "", role: "plain" }],
      [
        { text: "struct ", role: "keyword" },
        { text: "SiennaCard", role: "type" },
        { text: ": ", role: "plain" },
        { text: "View", role: "type" },
        { text: " {", role: "plain" },
      ],
      [
        { text: "  var ", role: "keyword" },
        { text: "body: ", role: "plain" },
        { text: "some ", role: "keyword" },
        { text: "View", role: "type" },
        { text: " {", role: "plain" },
      ],
      [
        { text: "    VStack", role: "type" },
        { text: "(alignment: .leading, spacing: ", role: "plain" },
        { text: "12", role: "number" },
        { text: ") {", role: "plain" },
      ],
      [
        { text: "      Text", role: "type" },
        { text: "(", role: "plain" },
        { text: "\"Burnt Sienna\"", role: "string" },
        { text: ").foregroundStyle(", role: "plain" },
        { text: "SiennaTheme", role: "type" },
        { text: ".accent)", role: "plain" },
      ],
      [
        { text: "    }.padding(", role: "plain" },
        { text: "20", role: "number" },
        { text: ").background(", role: "plain" },
        { text: "SiennaTheme", role: "type" },
        { text: ".background)", role: "plain" },
      ],
      [{ text: "  }", role: "plain" }],
      [{ text: "}", role: "plain" }],
    ],
  },
  kotlin: {
    filename: "SiennaTheme.kt",
    lines: [
      [{ text: "// Material 3 Jetpack Compose theme for Android", role: "comment" }],
      [
        { text: "@Composable", role: "accent" },
      ],
      [
        { text: "fun ", role: "keyword" },
        { text: "SiennaBanner", role: "function" },
        { text: "(title: ", role: "plain" },
        { text: "String", role: "type" },
        { text: " = ", role: "plain" },
        { text: "\"Sienna\"", role: "string" },
        { text: ") {", role: "plain" },
      ],
      [
        { text: "  Surface", role: "function" },
        { text: "(color = ", role: "plain" },
        { text: "SiennaPalette", role: "type" },
        { text: ".Background, tonalElevation = ", role: "plain" },
        { text: "0", role: "number" },
        { text: ".dp) {", role: "plain" },
      ],
      [
        { text: "    Text", role: "function" },
        { text: "(text = title, color = ", role: "plain" },
        { text: "SiennaPalette", role: "type" },
        { text: ".Accent)", role: "plain" },
      ],
      [{ text: "  }", role: "plain" }],
      [{ text: "}", role: "plain" }],
    ],
  },
  rust: {
    filename: "theme.rs",
    lines: [
      [{ text: "// Zero-allocation ANSI palette emitter", role: "comment" }],
      [
        { text: "pub struct ", role: "keyword" },
        { text: "Pigment", role: "type" },
        { text: " { pub r: ", role: "plain" },
        { text: "u8", role: "type" },
        { text: ", pub g: ", role: "plain" },
        { text: "u8", role: "type" },
        { text: ", pub b: ", role: "plain" },
        { text: "u8", role: "type" },
        { text: " }", role: "plain" },
      ],
      [{ text: "", role: "plain" }],
      [
        { text: "pub fn ", role: "keyword" },
        { text: "terracotta", role: "function" },
        { text: "() -> ", role: "plain" },
        { text: "Pigment", role: "type" },
        { text: " {", role: "plain" },
      ],
      [
        { text: "  Pigment", role: "type" },
        { text: " { r: ", role: "plain" },
        { text: "215", role: "number" },
        { text: ", g: ", role: "plain" },
        { text: "119", role: "number" },
        { text: ", b: ", role: "plain" },
        { text: "87", role: "number" },
        { text: " }", role: "plain" },
      ],
      [{ text: "}", role: "plain" }],
    ],
  },
};

const COMMITS = [
  {
    hash: "8f3a1c2",
    branch: "main",
    msg: "Generate all 30 app configs from palette.json",
    author: "eeschimosu",
    diff: [
      { kind: "ctx", text: "  \"appearance\": \"light\"," },
      { kind: "del", text: "- \"accent\": \"#C15F3C\"," },
      { kind: "add", text: "+ \"accent\": \"#D77757\"," },
      { kind: "add", text: "+ \"targets\": [\"macos\", \"linux\", \"web\", \"ios\", \"android\"]" },
    ],
  },
  {
    hash: "4d90e1b",
    branch: "main",
    msg: "Fix iTerm2 ANSI 0-15 and Xcode plist format",
    author: "eeschimosu",
    diff: [
      { kind: "del", text: "- \"Ansi 2 Color\": \"#b5bd68\" // Tomorrow Night" },
      { kind: "add", text: "+ \"Ansi 2 Color\": \"#4a8c5c\" // Sienna string green" },
      { kind: "add", text: "+ \"DVTSourceTextBackground\": \"0.980 0.976 0.961 1.0\"" },
    ],
  },
  {
    hash: "1c7e4f8",
    branch: "develop",
    msg: "Add SwiftUI and Jetpack Compose mobile themes",
    author: "eeschimosu",
    diff: [
      { kind: "add", text: "+ themes/ios/SiennaTheme.swift" },
      { kind: "add", text: "+ themes/android/SiennaTheme.kt" },
      { kind: "add", text: "+ themes/web/sienna.css" },
    ],
  },
];

export function Workbench({ palette, mode, onModeChange, onNotify }: WorkbenchProps) {
  const [tab, setTab] = useState<WorkbenchTab>("ghostty");

  // Ghostty interactive terminal state
  const [termLines, setTermLines] = useState<TermLine[]>([
    { id: 1, kind: "cmd", text: "sienna palette" },
    { id: 2, kind: "palette" },
    { id: 3, kind: "cmd", text: "sienna doctor" },
    { id: 4, kind: "text", text: `  Asset root:  /opt/homebrew/share/sienna\n  Palette:     found (v${palette.version})\n  Assets:      all 30 integrations & exports present` },
  ]);
  const [cmdInput, setCmdInput] = useState("");
  const termBoxRef = useRef<HTMLDivElement | null>(null);
  const nextLineIdRef = useRef(10);

  // Editor state
  const [lang, setLang] = useState<EditorLang>("typescript");
  const [inspectedRole, setInspectedRole] = useState<CodeToken["role"]>("keyword");

  // TUI state
  const [tuiLive, setTuiLive] = useState(true);
  const [cpuSeries, setCpuSeries] = useState<number[]>([26, 34, 41, 38, 52, 47, 61, 55, 44, 39, 48, 57, 50, 42, 36, 45]);
  const [memSeries, setMemSeries] = useState<number[]>([58, 59, 60, 61, 62, 61, 63, 64, 62, 61, 60, 62, 63, 64, 63, 62]);
  const [selectedCommit, setSelectedCommit] = useState(0);

  // Mobile preview interactive controls
  const [androidChip, setAndroidChip] = useState<"palette" | "export" | "sync">("palette");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !tuiLive || tab !== "tui") return;
    const id = window.setInterval(() => {
      setCpuSeries((prev) => {
        const last = prev[prev.length - 1];
        const next = Math.max(14, Math.min(86, Math.round(last + (Math.random() - 0.48) * 18)));
        return [...prev.slice(1), next];
      });
      setMemSeries((prev) => {
        const last = prev[prev.length - 1];
        const next = Math.max(46, Math.min(78, Math.round(last + (Math.random() - 0.5) * 5)));
        return [...prev.slice(1), next];
      });
    }, 950);
    return () => window.clearInterval(id);
  }, [tuiLive, tab]);

  const roleColorMap = useMemo(
    () => ({
      plain: { label: "Foreground ink", hex: palette.surfaces.fg },
      keyword: { label: "Syntax keyword", hex: palette.syntax.keyword },
      type: { label: "Syntax type", hex: palette.syntax.type },
      function: { label: "Syntax function", hex: palette.syntax.function },
      string: { label: "Syntax string", hex: palette.syntax.string },
      number: { label: "Syntax number", hex: palette.syntax.number },
      comment: { label: "Syntax comment", hex: palette.syntax.comment },
      accent: { label: "Terracotta accent", hex: palette.accent.primary },
    }),
    [palette]
  );

  const runCommand = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    pulseHaptic(8);
    const nextId = nextLineIdRef.current;
    nextLineIdRef.current += 2;
    if (cmd === "clear") {
      setTermLines([]);
      setCmdInput("");
      return;
    }

    const out: TermLine[] = [{ id: nextId, kind: "cmd", text: cmd }];
    if (cmd === "sienna palette" || cmd === "palette") {
      out.push({ id: nextId + 1, kind: "palette" });
    } else if (cmd === "fastfetch") {
      out.push({ id: nextId + 1, kind: "fastfetch" });
    } else if (cmd === "git status") {
      out.push({ id: nextId + 1, kind: "git" });
    } else if (cmd === "sienna doctor") {
      out.push({
        id: nextId + 1,
        kind: "text",
        text: `  Asset root:  /opt/homebrew/share/sienna\n  OS platform: Darwin / Linux / Web / iOS / Android\n  Palette:     found (palette.json v${palette.version})\n  Assets:      all 30 integrations & exports verified`,
      });
    } else if (cmd === "sienna list") {
      out.push({
        id: nextId + 1,
        kind: "text",
        text: "ghostty     write    ~/.config/ghostty/themes/sienna\ntmux        write    ~/.config/tmux/sienna.conf\nneovim      write    ~/.config/nvim/colors/sienna.lua\nbtop        write    ~/.config/btop/themes/sienna.theme\nyazi        write    ~/.config/yazi/theme.toml\n+ 25 more snippet, manual, Web, iOS, and Android exports",
      });
    } else if (cmd === "sienna install all" || cmd === "sienna install") {
      out.push({
        id: nextId + 1,
        kind: "text",
        text: "installed  ghostty        -> ~/.config/ghostty/themes/sienna\ninstalled  tmux           -> ~/.config/tmux/sienna.conf\ninstalled  btop           -> ~/.config/btop/themes/sienna.theme\ninstalled  yazi           -> ~/.config/yazi/theme.toml\ninstalled  neovim         -> ~/.config/nvim/colors/sienna.lua\ninstalled  superfile      -> ~/.config/superfile/theme/sienna.toml\ninstalled  television     -> ~/.config/television/themes/sienna.toml",
      });
    } else if (cmd.startsWith("brew ")) {
      out.push({
        id: nextId + 1,
        kind: "text",
        text: `==> Tapping eeschimosu/sienna\n==> Installing sienna v${palette.version} (warm parchment + terracotta)\n🍺  /opt/homebrew/Cellar/sienna/${palette.version}: 30 integrations ready`,
      });
    } else if (cmd === "help") {
      out.push({
        id: nextId + 1,
        kind: "text",
        text: "Try: sienna palette | sienna install all | sienna list | sienna doctor | fastfetch | git status | clear",
      });
    } else {
      out.push({
        id: nextId + 1,
        kind: "text",
        text: `zsh: simulated shell supports: ${QUICK_COMMANDS.join(", ")}, clear`,
      });
    }

    setTermLines((prev) => [...prev.slice(-8), ...out]);
    setCmdInput("");
    requestAnimationFrame(() => {
      if (termBoxRef.current) {
        termBoxRef.current.scrollTop = termBoxRef.current.scrollHeight;
      }
    });
  };

  const accentRgb = useMemo(() => hexToRgb(palette.accent.primary), [palette.accent.primary]);
  const liveCodeSamples = useMemo(() => {
    const tsLines = CODE_SAMPLES.typescript.lines.map((line) =>
      line.map((tok) =>
        tok.text === '"#D77757"' ? { ...tok, text: `"${palette.accent.primary}"` } : tok
      )
    );
    const rustLines = CODE_SAMPLES.rust.lines.map((line, idx) =>
      idx === 4
        ? [
            { text: "  Pigment", role: "type" as const },
            { text: " { r: ", role: "plain" as const },
            { text: String(accentRgb[0]), role: "number" as const },
            { text: ", g: ", role: "plain" as const },
            { text: String(accentRgb[1]), role: "number" as const },
            { text: ", b: ", role: "plain" as const },
            { text: String(accentRgb[2]), role: "number" as const },
            { text: " }", role: "plain" as const },
          ]
        : line
    );
    return {
      ...CODE_SAMPLES,
      typescript: { ...CODE_SAMPLES.typescript, lines: tsLines },
      rust: { ...CODE_SAMPLES.rust, lines: rustLines },
    };
  }, [palette.accent.primary, accentRgb]);

  const inspectedMeta = roleColorMap[inspectedRole];
  const inspectedRatio = contrastRatio(inspectedMeta.hex, palette.surfaces.bg);
  const inspectedRgb = hexToRgb(inspectedMeta.hex);
  const pillFill = getCompliantPillFill(palette);

  return (
    <div
      className="relative mx-auto w-full max-w-6xl overflow-hidden rounded-[20px] border"
      style={{
        backgroundColor: palette.surfaces.bg,
        borderColor: palette.surfaces.border,
        boxShadow: "var(--sienna-lift)",
      }}
    >
      {/* Top chrome bar with mineral window dots & segmented tab switcher */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 sm:px-6"
        style={{
          backgroundColor: palette.surfaces.bgSubtle,
          borderColor: palette.surfaces.border,
        }}
      >
        <div className="hidden items-center gap-2 sm:flex" aria-hidden="true">
          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: palette.accent.primary }} />
          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: palette.complements.golden }} />
          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: palette.complements.sage }} />
        </div>

        <div
          role="tablist"
          aria-label="Live application preview"
          className="grid w-full grid-cols-2 rounded-[22px] border p-1 sm:inline-flex sm:w-auto sm:rounded-full"
          style={{
            backgroundColor: palette.surfaces.bg,
            borderColor: palette.surfaces.border,
          }}
        >
          {TABS.map(({ id, label, icon: Icon }, idx) => {
            const active = tab === id;
            return (
              <button
                key={id}
                id={`workbench-tab-${id}`}
                role="tab"
                aria-selected={active}
                aria-controls={`workbench-panel-${id}`}
                tabIndex={active ? 0 : -1}
                type="button"
                onClick={() => {
                  pulseHaptic(8);
                  setTab(id);
                }}
                onKeyDown={(e) => {
                  let nextIdx: number | null = null;
                  if (e.key === "ArrowRight") nextIdx = (idx + 1) % TABS.length;
                  else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + TABS.length) % TABS.length;
                  else if (e.key === "Home") nextIdx = 0;
                  else if (e.key === "End") nextIdx = TABS.length - 1;
                  if (nextIdx !== null) {
                    e.preventDefault();
                    const nextTab = TABS[nextIdx].id;
                    setTab(nextTab);
                    document.getElementById(`workbench-tab-${nextTab}`)?.focus();
                  }
                }}
                className="relative flex cursor-pointer items-center justify-center gap-2 rounded-full px-3.5 py-1.5 type-sm font-medium transition-colors duration-200"
                style={{
                  color: active ? palette.surfaces.bgElevated : palette.surfaces.fgSecondary,
                }}
              >
                {active && (
                  <motion.span
                    layoutId="workbench-tab-pill"
                    transition={{ duration: 0.3, ease: [0.2, 0.7, 0.1, 1] }}
                    className="absolute inset-0 rounded-full"
                    style={{ backgroundColor: pillFill }}
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>

        <span className="hidden font-mono-code text-[13px] lg:inline" style={{ color: "var(--sienna-fg-muted)" }}>
          {palette.surfaces.bg} / {palette.accent.primary}
        </span>
      </div>

      {mode === "dark" && (
        <div
          className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b px-4 py-2 text-center type-sm"
          style={{
            backgroundColor: palette.surfaces.stone,
            borderColor: palette.surfaces.border,
            color: palette.surfaces.fgSecondary,
          }}
        >
          {SITE_CONTENT.darkNotice}
          <button
            type="button"
            onClick={(e) => onModeChange("light", e.currentTarget)}
            className="cursor-pointer font-semibold underline underline-offset-4"
            style={{ color: palette.accent.dark }}
          >
            Back to Light
          </button>
        </div>
      )}

      {/* Stage body */}
      <div
        id={`workbench-panel-${tab}`}
        role="tabpanel"
        aria-labelledby={`workbench-tab-${tab}`}
        className="min-h-[410px] p-4 sm:p-6"
        style={{ backgroundColor: palette.surfaces.bg }}
      >
        <AnimatePresence mode="wait">
          {tab === "ghostty" && (
            <motion.div
              key="ghostty"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-full flex-col justify-between gap-4"
            >
              <div ref={termBoxRef} className="font-mono-code max-h-[300px] space-y-3 overflow-y-auto pr-1 type-sm">
                {termLines.map((line) => (
                  <div key={line.id}>
                    {line.kind === "cmd" && (
                      <div className="flex items-center gap-2">
                        <span style={{ color: palette.accent.dark }} className="font-semibold">
                          ~/sienna
                        </span>
                        <span style={{ color: palette.complements.sageDark }}>main</span>
                        <span style={{ color: "var(--sienna-fg-muted)" }}>$</span>
                        <span style={{ color: palette.surfaces.fg }}>{line.text}</span>
                      </div>
                    )}
                    {line.kind === "text" && (
                      <pre
                        className="mt-1 whitespace-pre-wrap leading-relaxed"
                        style={{ color: palette.surfaces.fgSecondary }}
                      >
                        {line.text}
                      </pre>
                    )}
                    {line.kind === "palette" && (
                      <div className="mt-2 grid grid-cols-4 gap-1.5 sm:gap-2 lg:grid-cols-8">
                        {palette.ansi.map((slot) => (
                          <button
                            key={slot.slot}
                            type="button"
                            onClick={async () => {
                              await copyToClipboard(slot.hex);
                              onNotify(`Copied ANSI ${slot.slot} (${slot.name}) ${slot.hex}`);
                            }}
                            aria-label={`Copy ANSI ${slot.slot} ${slot.name} ${slot.hex}`}
                            className="flex min-w-0 cursor-pointer flex-col items-start rounded-md border p-1.5 text-left transition-opacity duration-150 hover:opacity-75"
                            style={{
                              borderColor: palette.surfaces.border,
                              backgroundColor: palette.surfaces.bgSubtle,
                            }}
                          >
                            <span
                              className="h-5 w-full rounded-sm border"
                              style={{
                                backgroundColor: slot.hex,
                                borderColor: palette.surfaces.border,
                              }}
                            />
                            <span className="mt-1.5 flex w-full items-baseline justify-center gap-1 text-[12px] sm:justify-between sm:text-[13px]">
                              <span className="hidden sm:inline" style={{ color: "var(--sienna-fg-muted)" }}>
                                {slot.slot}
                              </span>
                              <span style={{ color: palette.surfaces.fg }}>{slot.hex}</span>
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                    {line.kind === "fastfetch" && (
                      <div className="mt-2 grid gap-4 sm:grid-cols-[auto_1fr]">
                        <pre style={{ color: palette.accent.primary }} className="leading-tight">
{`   ▄████████
  ███▀▀▀▀▀▀▀
  ▀█████████▄
     ▀▀▀▀▀███
  ▄████████▀`}
                        </pre>
                        <div className="space-y-0.5" style={{ color: palette.surfaces.fg }}>
                          <div>
                            <span style={{ color: palette.accent.primary }} className="font-semibold">
                              Theme
                            </span>{" "}
                            Sienna v{palette.version} ({mode === "dark" ? "dark preview" : "warm parchment"})
                          </div>
                          <div>
                            <span style={{ color: palette.accent.primary }} className="font-semibold">
                              Surfaces
                            </span>{" "}
                            {palette.surfaces.bg} / {palette.surfaces.selection}
                          </div>
                          <div>
                            <span style={{ color: palette.accent.primary }} className="font-semibold">
                              Accent
                            </span>{" "}
                            {palette.accent.primary} terracotta
                          </div>
                          <div>
                            <span style={{ color: palette.accent.primary }} className="font-semibold">
                              Targets
                            </span>{" "}
                            macOS, Linux, Web PWA, iOS, Android
                          </div>
                        </div>
                      </div>
                    )}
                    {line.kind === "git" && (
                      <div className="mt-1 space-y-0.5">
                        <div style={{ color: palette.surfaces.fg }}>
                          On branch <span style={{ color: palette.accent.primary }}>main</span>
                        </div>
                        <div style={{ color: palette.syntax.string }}>
                          modified: palette.json (single source of truth)
                        </div>
                        <div style={{ color: palette.syntax.info }}>
                          generated: 30 integrations across desktop, web, and mobile
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Interactive shell prompt */}
              <div className="space-y-3 border-t pt-3" style={{ borderColor: palette.surfaces.border }}>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    runCommand(cmdInput);
                  }}
                  className="font-mono-code flex items-center gap-2 type-sm"
                >
                  <span style={{ color: palette.accent.dark }} className="font-semibold">
                    ~/sienna
                  </span>
                  <span style={{ color: "var(--sienna-fg-muted)" }}>$</span>
                  <input
                    value={cmdInput}
                    onChange={(e) => setCmdInput(e.target.value)}
                    placeholder="Type a command (try fastfetch, sienna list, git status)..."
                    aria-label="Interactive Ghostty terminal input"
                    className="w-full bg-transparent outline-none"
                    style={{
                      color: palette.surfaces.fg,
                      caretColor: palette.accent.cursor,
                    }}
                  />
                </form>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="type-sm" style={{ color: "var(--sienna-fg-muted)" }}>
                    Try:
                  </span>
                  {QUICK_COMMANDS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => runCommand(q)}
                      className="font-mono-code cursor-pointer rounded-[6px] border px-2.5 py-1 type-sm transition-colors duration-200"
                      style={{
                        borderColor: palette.surfaces.border,
                        backgroundColor: palette.surfaces.bgSubtle,
                        color: palette.surfaces.fgSecondary,
                      }}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {tab === "editor" && (
            <motion.div
              key="editor"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-6 lg:grid-cols-[1fr_290px]"
            >
              <div className="min-w-0">
                <div
                  role="tablist"
                  aria-label="Editor language"
                  className="mb-4 inline-flex rounded-full border p-1"
                  style={{
                    borderColor: palette.surfaces.border,
                    backgroundColor: palette.surfaces.bgSubtle,
                  }}
                >
                  {(Object.keys(CODE_SAMPLES) as EditorLang[]).map((l, idx, langs) => (
                    <button
                      key={l}
                      id={`code-lang-tab-${l}`}
                      role="tab"
                      aria-selected={lang === l}
                      aria-controls="code-lang-panel"
                      tabIndex={lang === l ? 0 : -1}
                      type="button"
                      onClick={() => setLang(l)}
                      onKeyDown={(e) => {
                        let nextIdx: number | null = null;
                        if (e.key === "ArrowRight") nextIdx = (idx + 1) % langs.length;
                        else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + langs.length) % langs.length;
                        else if (e.key === "Home") nextIdx = 0;
                        else if (e.key === "End") nextIdx = langs.length - 1;
                        if (nextIdx !== null) {
                          e.preventDefault();
                          const nextLang = langs[nextIdx];
                          setLang(nextLang);
                          document.getElementById(`code-lang-tab-${nextLang}`)?.focus();
                        }
                      }}
                      className="cursor-pointer rounded-full px-3.5 py-1 type-sm font-medium capitalize transition-colors duration-200"
                      style={{
                        backgroundColor: lang === l ? palette.surfaces.bg : "transparent",
                        color: lang === l ? palette.surfaces.fg : palette.surfaces.fgSecondary,
                      }}
                    >
                      {l === "typescript" ? "TypeScript" : l === "swift" ? "SwiftUI" : l === "kotlin" ? "Kotlin" : "Rust"}
                    </button>
                  ))}
                </div>

                <div
                  id="code-lang-panel"
                  role="tabpanel"
                  aria-labelledby={`code-lang-tab-${lang}`}
                  className="font-mono-code overflow-x-auto rounded-[4px] border p-4 type-sm leading-7"
                  style={{
                    borderColor: palette.surfaces.border,
                    backgroundColor: palette.surfaces.bg,
                  }}
                >
                  {liveCodeSamples[lang].lines.map((tokens, idx) => (
                    <div key={idx} className="flex">
                      <span
                        className="mr-5 w-5 shrink-0 select-none text-right"
                        style={{ color: "var(--sienna-fg-muted)" }}
                      >
                        {idx + 1}
                      </span>
                      <div className="whitespace-pre">
                        {tokens.map((tok, tIdx) => (
                          <span
                            key={tIdx}
                            tabIndex={tok.role !== "plain" ? 0 : undefined}
                            onMouseEnter={() => setInspectedRole(tok.role)}
                            onFocus={() => setInspectedRole(tok.role)}
                            onClick={() => setInspectedRole(tok.role)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setInspectedRole(tok.role);
                              }
                            }}
                            className="cursor-pointer rounded-sm outline-none focus-visible:ring-1 transition-colors duration-150"
                            style={{
                              color: roleColorMap[tok.role].hex,
                              fontStyle: tok.role === "comment" ? "italic" : "normal",
                              backgroundColor:
                                inspectedRole === tok.role && tok.role !== "plain"
                                  ? palette.surfaces.selection
                                  : "transparent",
                            }}
                          >
                            {tok.text}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Token Inspector panel */}
              <div
                className="flex flex-col justify-between rounded-[4px] border p-5"
                style={{
                  borderColor: palette.surfaces.border,
                  backgroundColor: palette.surfaces.bgSubtle,
                }}
              >
                <div>
                  <p className="type-sm font-semibold" style={{ color: palette.surfaces.fg }}>
                    Token inspector
                  </p>
                  <p className="mt-1 type-sm" style={{ color: "var(--sienna-fg-muted)" }}>
                    Hover or tap any syntax token to measure its contrast on the page.
                  </p>

                  <div
                    className="mt-5 h-16 w-full rounded-[6px] border"
                    style={{
                      backgroundColor: inspectedMeta.hex,
                      borderColor: palette.surfaces.border,
                    }}
                  />

                  <dl className="mt-4 space-y-2.5 type-sm">
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="shrink-0" style={{ color: "var(--sienna-fg-muted)" }}>Role</dt>
                      <dd className="text-right font-semibold" style={{ color: palette.surfaces.fg }}>
                        {inspectedMeta.label}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="shrink-0" style={{ color: "var(--sienna-fg-muted)" }}>Hex</dt>
                      <dd className="font-mono-code text-right font-medium" style={{ color: palette.surfaces.fg }}>
                        {inspectedMeta.hex}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="shrink-0" style={{ color: "var(--sienna-fg-muted)" }}>RGB</dt>
                      <dd className="font-mono-code text-right" style={{ color: palette.surfaces.fgSecondary }}>
                        {inspectedRgb.join(", ")}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="shrink-0 whitespace-nowrap" style={{ color: "var(--sienna-fg-muted)" }}>Contrast</dt>
                      <dd
                        className="font-mono-code whitespace-nowrap text-right font-semibold"
                        style={{ color: palette.surfaces.fg }}
                      >
                        {inspectedRatio.toFixed(2)}:1 · {wcagGrade(inspectedRatio)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-5 font-mono-code type-sm" style={{ color: "var(--sienna-fg-muted)" }}>
                  {CODE_SAMPLES[lang].filename}
                </div>
              </div>
            </motion.div>
          )}

          {tab === "tui" && (
            <motion.div
              key="tui"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-5 lg:grid-cols-2"
            >
              {/* btop live meters */}
              <div
                className="font-mono-code min-w-0 rounded-[4px] border p-4 type-sm"
                style={{
                  borderColor: palette.surfaces.border,
                  backgroundColor: palette.surfaces.bg,
                }}
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-semibold" style={{ color: palette.accent.dark }}>
                    btop // cpu & memory
                  </span>
                  <button
                    type="button"
                    onClick={() => setTuiLive((v) => !v)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 type-sm transition-colors duration-200"
                    style={{
                      borderColor: palette.surfaces.border,
                      color: palette.surfaces.fgSecondary,
                      backgroundColor: palette.surfaces.bgSubtle,
                    }}
                  >
                    {tuiLive ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {tuiLive ? "Pause" : "Resume"}
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="mb-1.5 flex justify-between">
                      <span style={{ color: palette.surfaces.fg }}>CPU load</span>
                      <span style={{ color: palette.surfaces.fg }}>
                        {cpuSeries[cpuSeries.length - 1]}%
                      </span>
                    </div>
                    <div className="flex h-20 items-end gap-1 rounded-lg p-2" style={{ backgroundColor: palette.surfaces.bgSubtle }}>
                      {cpuSeries.map((val, i) => (
                        <div
                          key={i}
                          className="flex-1 rounded-xs transition-[height] duration-300"
                          style={{
                            height: `${val}%`,
                            backgroundColor:
                              val > 65
                                ? palette.accent.dark
                                : val > 40
                                  ? palette.accent.primary
                                  : palette.accent.light,
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 flex justify-between">
                      <span style={{ color: palette.surfaces.fg }}>Memory available</span>
                      <span style={{ color: palette.surfaces.fg }}>
                        {memSeries[memSeries.length - 1]}%
                      </span>
                    </div>
                    <div className="flex h-16 items-end gap-1 rounded-lg p-2" style={{ backgroundColor: palette.surfaces.bgSubtle }}>
                      {memSeries.map((val, i) => (
                        <div
                          key={i}
                          className="flex-1 rounded-xs transition-[height] duration-300"
                          style={{
                            height: `${val}%`,
                            backgroundColor: palette.complements.sage,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* lazygit interactive commit & pastel diff */}
              <div
                className="font-mono-code flex min-w-0 flex-col justify-between rounded-[4px] border p-4 type-sm"
                style={{
                  borderColor: palette.surfaces.border,
                  backgroundColor: palette.surfaces.bg,
                }}
              >
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-semibold" style={{ color: palette.accent.dark }}>
                      lazygit // commits
                    </span>
                    <span style={{ color: "var(--sienna-fg-muted)" }}>main</span>
                  </div>

                  <div className="space-y-1">
                    {COMMITS.map((c, idx) => (
                      <button
                        key={c.hash}
                        type="button"
                        onClick={() => setSelectedCommit(idx)}
                        className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors duration-150"
                        style={{
                          backgroundColor:
                            selectedCommit === idx ? palette.surfaces.selection : "transparent",
                          color: palette.surfaces.fg,
                        }}
                      >
                        <span style={{ color: "var(--sienna-fg-muted)" }}>{c.hash}</span>
                        <span className="truncate">{c.msg}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  className="mt-4 space-y-1 rounded-lg border p-3"
                  style={{ borderColor: palette.surfaces.border }}
                >
                  {COMMITS[selectedCommit].diff.map((line, i) => (
                    <div
                      key={i}
                      className="rounded-xs px-2 py-0.5"
                      style={{
                        backgroundColor:
                          line.kind === "add"
                            ? palette.syntax.diffAddBg
                            : line.kind === "del"
                              ? palette.syntax.diffDelBg
                              : "transparent",
                        color:
                          line.kind === "ctx" ? palette.surfaces.fgSecondary : palette.surfaces.fg,
                      }}
                    >
                      {line.text}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {tab === "mobile" && (
            <motion.div
              key="mobile"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-6 md:grid-cols-2"
            >
              {/* iOS SwiftUI Preview */}
              <div
                className="mx-auto flex w-full max-w-[320px] flex-col rounded-[2rem] border-2 p-4 shadow-sm"
                style={{
                  backgroundColor: palette.surfaces.bg,
                  borderColor: palette.surfaces.border,
                }}
              >
                <div className="mx-auto mb-3 h-1.5 w-16 rounded-full" style={{ backgroundColor: palette.surfaces.border }} />
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-semibold" style={{ color: palette.surfaces.fg }}>
                    iOS SwiftUI
                  </span>
                  <span className="font-mono-code type-sm" style={{ color: palette.accent.dark }}>
                    SiennaTheme
                  </span>
                </div>

                <div
                  className="space-y-3 rounded-2xl border p-3.5"
                  style={{
                    backgroundColor: palette.surfaces.bgSubtle,
                    borderColor: palette.surfaces.border,
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold type-sm" style={{ color: palette.surfaces.fg }}>
                        Sienna Light
                      </p>
                      <p className="type-sm" style={{ color: "var(--sienna-fg-muted)" }}>
                        Warm cream, zero glare
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={mode === "light"}
                      aria-label="Sienna Light"
                      onClick={(e) => {
                        pulseHaptic(10);
                        onModeChange(mode === "light" ? "dark" : "light", e.currentTarget);
                      }}
                      className="relative h-7 w-12 cursor-pointer rounded-full transition-colors duration-200"
                      style={{
                        backgroundColor: mode === "light"
                          ? palette.accent.primary
                          : palette.surfaces.inactive,
                      }}
                    >
                      <span
                        className="absolute top-0.5 left-0.5 h-6 w-6 rounded-full transition-transform duration-200"
                        style={{
                          backgroundColor: palette.surfaces.bgElevated,
                          transform: mode === "light" ? "translateX(20px)" : "translateX(0px)",
                        }}
                      />
                    </button>
                  </div>

                  <div className="h-px" style={{ backgroundColor: palette.surfaces.border }} />

                  <div className="flex items-center justify-between type-sm">
                    <span style={{ color: palette.surfaces.fgSecondary }}>Accent token</span>
                    <span className="font-mono-code font-medium" style={{ color: palette.surfaces.fg }}>
                      {palette.accent.primary}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    const swiftSnippet = `${mode === "dark" ? "// Sienna Dark, site preview\n" : ""}public enum SiennaTheme {\n  public static let background = Color(hex: "${palette.surfaces.bg}")\n  public static let foreground = Color(hex: "${palette.surfaces.fg}")\n  public static let accent = Color(hex: "${palette.accent.primary}")\n}`;
                    await copyToClipboard(swiftSnippet);
                    onNotify(`Copied live SwiftUI SiennaTheme (${palette.accent.primary})`);
                  }}
                  className="mt-4 w-full cursor-pointer rounded-full py-2.5 type-sm font-semibold transition-colors duration-200"
                  style={{
                    backgroundColor: pillFill,
                    color: palette.surfaces.bgElevated,
                  }}
                >
                  Copy SiennaTheme.swift
                </button>
              </div>

              {/* Android Material 3 Jetpack Compose Preview */}
              <div
                className="mx-auto flex w-full max-w-[320px] flex-col rounded-[1.75rem] border-2 p-4 shadow-sm"
                style={{
                  backgroundColor: palette.surfaces.bg,
                  borderColor: palette.surfaces.border,
                }}
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-semibold" style={{ color: palette.surfaces.fg }}>
                    Android Material 3
                  </span>
                  <span className="font-mono-code type-sm" style={{ color: "var(--sienna-fg-muted)" }}>
                    Compose
                  </span>
                </div>

                <div
                  className="rounded-2xl p-3.5"
                  style={{ backgroundColor: palette.surfaces.bgSubtle }}
                >
                  <p className="font-semibold type-sm" style={{ color: palette.surfaces.fg }}>
                    SiennaColorScheme
                  </p>
                  <p className="mt-1 type-sm" style={{ color: "var(--sienna-fg-muted)" }}>
                    Tap a Material 3 navigation item to test surface contrast.
                  </p>

                  <div className="mt-3 grid grid-cols-3 gap-1.5">
                    {(["palette", "export", "sync"] as const).map((item) => {
                      const active = androidChip === item;
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => {
                            pulseHaptic(8);
                            setAndroidChip(item);
                          }}
                          className="cursor-pointer rounded-full py-1.5 type-sm font-medium capitalize transition-colors duration-150"
                          style={{
                            backgroundColor: active
                              ? palette.accent.light
                              : palette.surfaces.bg,
                            color: active ? palette.surfaces.fg : palette.surfaces.fgSecondary,
                          }}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    const kotlinSnippet = `${mode === "dark" ? "// Sienna Dark, site preview\n" : ""}val SiennaPrimary = Color(0xFF${palette.accent.primary.slice(1)})\nval SiennaBackground = Color(0xFF${palette.surfaces.bg.slice(1)})`;
                    await copyToClipboard(kotlinSnippet);
                    onNotify(`Copied Compose primary (${palette.accent.primary})`);
                  }}
                  className="mt-4 flex w-full cursor-pointer items-center justify-between rounded-full px-4 py-2.5 text-left transition-colors duration-200"
                  style={{ backgroundColor: palette.surfaces.selection }}
                >
                  <span className="font-mono-code type-sm" style={{ color: palette.surfaces.fg }}>
                    primary: {palette.accent.primary}
                  </span>
                  <Copy className="h-4 w-4 shrink-0" style={{ color: "var(--sienna-fg-muted)" }} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
