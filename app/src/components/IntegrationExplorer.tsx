import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Download, Link2, Search, Share2, Sun, Terminal, X } from "lucide-react";
import integrationsData from "../data/integrations.json";
import { SITE_CONTENT } from "../content";
import {
  getCompliantPillFill,
  getStoneSurface,
  patchConfigWithPalette,
  type CanonicalPalette,
  type PigmentControls,
} from "../lib/color";
import { buildLineDiff } from "../lib/minimap";
import { copyToClipboard, downloadOrShareFile, pulseHaptic } from "../lib/native";
import { SITE_URL } from "../lib/site";

interface IntegrationItem {
  id: string;
  name: string;
  category: string;
  mode: string;
  file: string;
  filename: string;
  dest: string;
  installCmd: string;
  note: string;
  content: string;
}

const INTEGRATIONS = integrationsData as IntegrationItem[];
const HEX_PATTERN = /(#[0-9a-fA-F]{6}\b)/;
const CATEGORIES = ["All", "Terminals", "Editors", "TUIs", "Desktop", "Web & Mobile"] as const;

interface IntegrationExplorerProps {
  palette: CanonicalPalette;
  exportPalette: CanonicalPalette;
  controls: PigmentControls;
  selectedId?: string;
  viewMode?: "file" | "diff";
  onSelectId?: (id: string) => void;
  onViewModeChange?: (mode: "file" | "diff") => void;
  onNotify: (msg: string) => void;
}

export function IntegrationExplorer({
  palette,
  exportPalette,
  controls,
  selectedId: controlledSelectedId,
  viewMode: controlledViewMode,
  onSelectId,
  onViewModeChange,
  onNotify,
}: IntegrationExplorerProps) {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [query, setQuery] = useState("");
  const [localSelectedId, setLocalSelectedId] = useState<string>(INTEGRATIONS[0].id);
  const [localViewMode, setLocalViewMode] = useState<"file" | "diff">("file");
  const [copiedAction, setCopiedAction] = useState<"curl" | "file" | "cmd" | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const selectedId = controlledSelectedId ?? localSelectedId;
  const setSelectedId = (id: string) => {
    setLocalSelectedId(id);
    onSelectId?.(id);
  };

  const viewMode = controlledViewMode ?? localViewMode;
  const setViewMode = (m: "file" | "diff") => {
    setLocalViewMode(m);
    onViewModeChange?.(m);
  };

  // When a Contact Sheet click targets an item outside the current filter, reset filter cleanly
  useEffect(() => {
    if (!controlledSelectedId) return;
    const match = INTEGRATIONS.find((i) => i.id === controlledSelectedId);
    if (match && category !== "All" && match.category !== category) {
      setCategory("All");
    }
    if (match && query.trim() && !match.name.toLowerCase().includes(query.trim().toLowerCase())) {
      setQuery("");
    }
  }, [controlledSelectedId]);

  const stoneSurface = getStoneSurface(palette);
  const pillFill = getCompliantPillFill(palette);

  const markCopied = (action: "curl" | "file" | "cmd") => {
    setCopiedAction(action);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedAction(null), 1600);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INTEGRATIONS.filter((item) => {
      const catOk = category === "All" || item.category === category;
      const qOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.filename.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [category, query]);

  const active = useMemo(
    () => filtered.find((i) => i.id === selectedId) ?? filtered[0] ?? INTEGRATIONS[0],
    [filtered, selectedId]
  );

  const liveContent = useMemo(
    () => patchConfigWithPalette(active.content, exportPalette),
    [active, exportPalette]
  );

  const diffLines = useMemo(
    () => buildLineDiff(active.content, liveContent),
    [active.content, liveContent]
  );
  const changedCount = useMemo(
    () => diffLines.filter((l) => l.kind === "add").length,
    [diffLines]
  );

  const edgeExportPath = useMemo(() => {
    const qs = new URLSearchParams();
    if (controls.hueShift !== 0) qs.set("h", String(controls.hueShift));
    if (controls.warmth !== 0) qs.set("w", String(controls.warmth));
    if (controls.paperTone !== 0) qs.set("p", String(controls.paperTone));
    const qStr = qs.toString();
    return `/api/export/${active.id}${qStr ? `?${qStr}` : ""}`;
  }, [active.id, controls]);

  const vanityExportPath = useMemo(() => {
    const qs = new URLSearchParams();
    if (controls.hueShift !== 0) qs.set("h", String(controls.hueShift));
    if (controls.warmth !== 0) qs.set("w", String(controls.warmth));
    if (controls.paperTone !== 0) qs.set("p", String(controls.paperTone));
    const qStr = qs.toString();
    return `/i/${active.id}${qStr ? `?${qStr}` : ""}`;
  }, [active.id, controls]);

  const handleCopyConfig = async () => {
    const ok = await copyToClipboard(liveContent);
    if (!ok) {
      onNotify("Copy failed");
      return;
    }
    markCopied("file");
    onNotify(`Copied ${active.name} config`);
  };

  const handleCopyCmd = async () => {
    const ok = await copyToClipboard(active.installCmd);
    if (!ok) {
      onNotify("Copy failed");
      return;
    }
    markCopied("cmd");
    onNotify(`Copied: ${active.installCmd}`);
  };

  const handleCopyEdgeCurl = async () => {
    const origin = typeof window !== "undefined" ? window.location.origin : SITE_URL;
    const cmd = `curl -fsSL "${origin}${vanityExportPath}"`;
    const ok = await copyToClipboard(cmd);
    if (!ok) {
      onNotify("Copy failed");
      return;
    }
    markCopied("curl");
    onNotify(`Copied live edge curl command for ${active.name}`);
  };

  const handleDownload = async () => {
    const res = await downloadOrShareFile(active.filename, liveContent);
    if (res === "cancelled") return;
    onNotify(res === "shared" ? `Shared ${active.filename}` : `Downloaded ${active.filename}`);
  };

  const isTuned = controls.hueShift !== 0 || controls.warmth !== 0 || controls.paperTone !== 0;

  return (
    <section
      id="integrations"
      tabIndex={-1}
      className="w-full py-14 scroll-mt-20 outline-none sm:py-20"
      style={{ backgroundColor: stoneSurface }}
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div data-reveal="" className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="type-section" style={{ color: palette.surfaces.fg }}>
              {SITE_CONTENT.integrations.headingPrefix}
              <em className="type-serif-word">{SITE_CONTENT.integrations.headingSerif}</em>
              {SITE_CONTENT.integrations.headingSuffix}
            </h2>
            <p className="mt-4 max-w-xl type-body" style={{ color: "var(--sienna-fg-muted)" }}>
              {SITE_CONTENT.integrations.subline}
            </p>
          </div>

          <label
            className="flex w-full items-center gap-2 rounded-full border px-4 py-2.5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--sienna-accent-dark)] sm:w-64"
            style={{
              borderColor: palette.surfaces.border,
              backgroundColor: palette.surfaces.bg,
            }}
          >
            <Search className="h-4 w-4 shrink-0" style={{ color: "var(--sienna-fg-muted)" }} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter apps"
              aria-label="Filter integrations"
              className="w-full bg-transparent type-sm outline-none placeholder:text-[var(--sienna-fg-muted)] max-sm:text-base"
              style={{ color: palette.surfaces.fg }}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear integration filter"
                className="cursor-pointer rounded-full p-0.5 transition-opacity hover:opacity-75"
                style={{ color: "var(--sienna-fg-muted)" }}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </label>
        </div>

        {/* Segmented category rail, fades at the edge where it scrolls on phones */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <div className="max-w-full overflow-x-auto pb-1 max-sm:pr-6 max-sm:[mask-image:linear-gradient(to_right,black_calc(100%-28px),transparent)]">
            <div
              role="tablist"
              aria-label="Integration categories"
              className="inline-flex rounded-full border p-1"
              style={{
                borderColor: palette.surfaces.border,
                backgroundColor: palette.surfaces.bg,
              }}
            >
              {CATEGORIES.map((cat, idx) => {
                const isSelected = category === cat;
                const slug = cat.toLowerCase().replace(/[^a-z0-9]+/g, "-");
                return (
                  <button
                    key={cat}
                    id={`category-tab-${slug}`}
                    role="tab"
                    aria-selected={isSelected}
                    aria-controls="integrations-panel"
                    tabIndex={isSelected ? 0 : -1}
                    type="button"
                    onClick={() => {
                      pulseHaptic(8);
                      setCategory(cat);
                    }}
                    onKeyDown={(e) => {
                      let nextIdx: number | null = null;
                      if (e.key === "ArrowRight") nextIdx = (idx + 1) % CATEGORIES.length;
                      else if (e.key === "ArrowLeft")
                        nextIdx = (idx - 1 + CATEGORIES.length) % CATEGORIES.length;
                      else if (e.key === "Home") nextIdx = 0;
                      else if (e.key === "End") nextIdx = CATEGORIES.length - 1;
                      if (nextIdx !== null) {
                        e.preventDefault();
                        const nextCat = CATEGORIES[nextIdx];
                        setCategory(nextCat);
                        const nextSlug = nextCat.toLowerCase().replace(/[^a-z0-9]+/g, "-");
                        document.getElementById(`category-tab-${nextSlug}`)?.focus();
                      }
                    }}
                    className="relative cursor-pointer whitespace-nowrap rounded-full px-4 py-1.5 type-sm font-medium transition-colors duration-200 max-sm:min-h-11"
                    style={{
                      backgroundColor: isSelected ? pillFill : "transparent",
                      color: isSelected ? palette.surfaces.bgElevated : palette.surfaces.fgSecondary,
                    }}
                  >
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <span className="font-mono-code type-sm" style={{ color: "var(--sienna-fg-muted)" }}>
            {filtered.length} of {INTEGRATIONS.length}
          </span>
        </div>

        {/* Master-detail workbench (paper fill on stone ground) */}
        <div
          id="integrations-panel"
          role="tabpanel"
          aria-labelledby={`category-tab-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
          data-reveal=""
          className="sienna-card mt-6 grid overflow-hidden lg:grid-cols-[280px_1fr]"
          style={{
            backgroundColor: palette.surfaces.bg,
          }}
        >
          {/* App list */}
          <div
            data-lenis-prevent=""
            className="max-h-[220px] overflow-y-auto border-b p-2.5 lg:h-0 lg:max-h-none lg:min-h-full lg:border-r lg:border-b-0"
            style={{
              borderColor: palette.surfaces.border,
              backgroundColor: palette.surfaces.bgSubtle,
            }}
          >
            {filtered.length === 0 ? (
              <div className="space-y-3 p-4 type-sm" style={{ color: "var(--sienna-fg-muted)" }}>
                <p>No integrations match that search.</p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setCategory("All");
                  }}
                  className="cursor-pointer rounded-full border px-4 py-1.5 font-medium"
                  style={{
                    borderColor: palette.surfaces.border,
                    backgroundColor: palette.surfaces.bg,
                    color: palette.surfaces.fg,
                  }}
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="space-y-1">
                {filtered.map((item) => {
                  const isSelected = item.id === active.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        pulseHaptic(6);
                        setSelectedId(item.id);
                      }}
                      className="flex w-full cursor-pointer items-center justify-between rounded-full px-3.5 py-2 text-left transition-colors duration-200"
                      style={{
                        backgroundColor: isSelected ? palette.surfaces.bg : "transparent",
                        color: isSelected ? palette.surfaces.fg : palette.surfaces.fgSecondary,
                        boxShadow: isSelected
                          ? `inset 0 0 0 1px ${palette.surfaces.border}`
                          : "none",
                      }}
                    >
                      <span className="font-medium type-sm">{item.name}</span>
                      <span
                        className="rounded-[6px] border px-1.5 py-0.5 font-mono-code text-[11px]"
                        style={{
                          borderColor: palette.surfaces.border,
                          backgroundColor: isSelected ? palette.surfaces.bgSubtle : "transparent",
                          color: isSelected ? palette.surfaces.fg : "var(--sienna-fg-muted)",
                        }}
                      >
                        {item.mode}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Config detail & export pane */}
          <div className="flex min-w-0 flex-col justify-between p-5 sm:p-6">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3
                    className="flex items-center gap-2.5 type-body font-bold"
                    style={{ color: palette.surfaces.fg }}
                  >
                    {active.name}
                    <span
                      className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[12px] font-medium"
                      style={{
                        borderColor: palette.surfaces.border,
                        color: palette.surfaces.fgSecondary,
                      }}
                    >
                      <Sun className="h-3 w-3" style={{ color: palette.accent.dark }} />
                      {isTuned && active.id === "terminal" ? "Canonical light plist" : "Ships light"}
                    </span>
                  </h3>
                  <p className="mt-1 type-sm" style={{ color: "var(--sienna-fg-muted)" }}>
                    {active.note}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyEdgeCurl}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 type-sm font-medium transition-colors duration-200"
                    style={{
                      borderColor: palette.surfaces.border,
                      backgroundColor: palette.surfaces.bgSubtle,
                      color: palette.surfaces.fg,
                    }}
                  >
                    {copiedAction === "curl" ? (
                      <Check className="h-4 w-4" style={{ color: palette.surfaces.fg }} />
                    ) : (
                      <Link2 className="h-4 w-4" style={{ color: "var(--sienna-fg-muted)" }} />
                    )}
                    {copiedAction === "curl" ? "Copied" : "Copy curl"}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyConfig}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 type-sm font-medium transition-colors duration-200"
                    style={{
                      borderColor: palette.surfaces.border,
                      backgroundColor: palette.surfaces.bgSubtle,
                      color: palette.surfaces.fg,
                    }}
                  >
                    {copiedAction === "file" ? (
                      <Check className="h-4 w-4" style={{ color: palette.surfaces.fg }} />
                    ) : (
                      <Copy className="h-4 w-4" style={{ color: "var(--sienna-fg-muted)" }} />
                    )}
                    {copiedAction === "file" ? "Copied" : "Copy file"}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 type-sm font-semibold transition-colors duration-200"
                    style={{
                      backgroundColor: pillFill,
                      color: palette.surfaces.bgElevated,
                    }}
                  >
                    <Download className="hidden h-4 w-4 sm:inline" />
                    <Share2 className="h-4 w-4 sm:hidden" />
                    <span className="hidden sm:inline">Download</span>
                    <span className="sm:hidden">Share</span>
                  </button>
                </div>
              </div>

              {/* One-line CLI command + File / Diff view toggle */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
                <div
                  className="flex min-w-0 flex-1 items-center justify-between gap-3 rounded-[4px] border px-3.5 py-2"
                  style={{
                    borderColor: palette.surfaces.border,
                    backgroundColor: palette.surfaces.bgSubtle,
                  }}
                >
                  <div className="flex min-w-0 items-center gap-2 overflow-x-auto">
                    <Terminal className="h-4 w-4 shrink-0" style={{ color: "var(--sienna-fg-muted)" }} />
                    <code className="font-mono-code whitespace-nowrap type-sm" style={{ color: palette.surfaces.fg }}>
                      {active.installCmd}
                    </code>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyCmd}
                    aria-label={`Copy command ${active.installCmd}`}
                    className="shrink-0 cursor-pointer rounded-full px-3 py-1 type-sm font-medium transition-colors duration-200"
                    style={{
                      backgroundColor: palette.surfaces.selection,
                      color: palette.surfaces.fg,
                    }}
                  >
                    {copiedAction === "cmd" ? "Copied" : "Copy"}
                  </button>
                </div>

                <div
                  role="group"
                  aria-label="Config source view"
                  className="inline-flex shrink-0 rounded-full border p-0.5"
                  style={{
                    borderColor: palette.surfaces.border,
                    backgroundColor: palette.surfaces.bgSubtle,
                  }}
                >
                  {(["file", "diff"] as const).map((m) => {
                    const activeView = viewMode === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        aria-pressed={activeView}
                        onClick={() => setViewMode(m)}
                        className="cursor-pointer rounded-full px-3 py-1.5 text-[12px] font-semibold capitalize transition-colors"
                        style={{
                          backgroundColor: activeView ? palette.surfaces.bg : "transparent",
                          color: activeView ? palette.surfaces.fg : "var(--sienna-fg-muted)",
                          boxShadow: activeView ? `0 0 0 1px ${palette.surfaces.border}` : "none",
                        }}
                      >
                        {m === "diff" && changedCount > 0 ? `Diff (${changedCount})` : m}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live config source or real line-by-line before/after diff */}
              <pre
                data-lenis-prevent=""
                className="font-mono-code mt-3 max-h-[340px] overflow-auto rounded-[4px] border p-4 type-sm leading-relaxed"
                style={{
                  borderColor: palette.surfaces.border,
                  backgroundColor: palette.surfaces.bgSubtle,
                  color: palette.surfaces.fgSecondary,
                }}
              >
                {viewMode === "diff" ? (
                  changedCount === 0 ? (
                    <span style={{ color: "var(--sienna-fg-muted)" }}>
                      {isTuned
                        ? "This file does not change with pigment tuning (inherits terminal ANSI or stays canonical)."
                        : "Canonical palette active — drag a Pigment Lab slider above to inspect live before/after lines."}
                    </span>
                  ) : (
                    diffLines.map((line, i) => (
                      <div
                        key={i}
                        className="-mx-2 flex gap-2 rounded-xs px-2"
                        style={{
                          backgroundColor:
                            line.kind === "add"
                              ? palette.syntax.diffAddBg
                              : line.kind === "del"
                                ? palette.syntax.diffDelBg
                                : "transparent",
                          color:
                            line.kind === "ctx"
                              ? "var(--sienna-fg-muted)"
                              : palette.surfaces.fg,
                        }}
                      >
                        <span className="w-4 shrink-0 select-none font-semibold">
                          {line.kind === "add" ? "+" : line.kind === "del" ? "−" : " "}
                        </span>
                        <span>{line.text}</span>
                      </div>
                    ))
                  )
                ) : (
                  liveContent.split(HEX_PATTERN).map((part, i) =>
                    i % 2 === 1 ? (
                      <span key={i}>
                        <span
                          aria-hidden="true"
                          className="mr-1 inline-block h-3 w-3 rounded-[3px] border align-[-1px]"
                          style={{ backgroundColor: part, borderColor: palette.surfaces.border }}
                        />
                        {part}
                      </span>
                    ) : (
                      part
                    )
                  )
                )}
              </pre>
            </div>

            <div
              className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 type-sm"
              style={{ color: "var(--sienna-fg-muted)" }}
            >
              <span>Destination: {active.dest}</span>
              <a
                href={edgeExportPath}
                target="_blank"
                rel="noreferrer"
                className="font-mono-code underline decoration-dotted underline-offset-4"
                style={{ color: palette.surfaces.fg }}
              >
                {edgeExportPath}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
