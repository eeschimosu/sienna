import { useEffect, useMemo, useRef, useState } from "react";
import integrationsData from "../data/integrations.json";
import type { CanonicalPalette } from "../lib/color";
import { buildContactSheet, type MinimapIntegration, type SheetSummary } from "../lib/minimap";
import { pulseHaptic } from "../lib/native";

interface ContactSheetProps {
  /** Always the Light palette — all 30 shipped configs are Sienna Light */
  lightPalette: CanonicalPalette;
  /** Active page palette for outer text/borders */
  pagePalette: CanonicalPalette;
  onOpenIntegration: (id: string) => void;
}

const INTEGRATIONS = integrationsData as MinimapIntegration[];

function SheetCanvas({
  sheet,
  lightPalette,
}: {
  sheet: SheetSummary;
  lightPalette: CanonicalPalette;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = lightPalette.surfaces.bg;
    ctx.fillRect(0, 0, W, H);

    const padX = 7;
    const padY = 6;
    const usableW = W - padX * 2;

    for (let i = 0; i < sheet.rows.length; i++) {
      const row = sheet.rows[i];
      const y = padY + i * 3;
      if (y + 2 > H - 4) break;

      if (row.changed) {
        ctx.fillStyle = lightPalette.accent.primary;
        ctx.fillRect(2, y, 2.5, 2);
      }

      if (row.width === 0) continue;
      const barW = Math.max(8, Math.round(row.width * usableW));

      if (row.color) {
        ctx.fillStyle = row.color;
        ctx.fillRect(padX, y, barW, 2);
      } else {
        ctx.fillStyle = "rgba(26, 26, 26, 0.22)";
        ctx.fillRect(padX, y, barW, 2);
      }
    }
  }, [sheet, lightPalette]);

  return (
    <canvas
      ref={canvasRef}
      width={92}
      height={112}
      aria-hidden="true"
      className="block h-full w-full"
    />
  );
}

export function ContactSheet({
  lightPalette,
  pagePalette,
  onOpenIntegration,
}: ContactSheetProps) {
  const [focusedIdx, setFocusedIdx] = useState(0);
  const [hoveredName, setHoveredName] = useState<string | null>(null);
  const [announced, setAnnounced] = useState("");
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const snapshot = useMemo(
    () => buildContactSheet(INTEGRATIONS, lightPalette),
    [lightPalette]
  );

  const summaryText =
    snapshot.changedLines === 0
      ? `Canonical palette · ${snapshot.totalLines.toLocaleString()} lines across ${snapshot.totalFiles} files.`
      : `${snapshot.changedLines.toLocaleString()} lines changed in ${snapshot.changedFiles} of ${snapshot.totalFiles} files.`;

  // Announce summary politely 400ms after slider settles
  useEffect(() => {
    const id = window.setTimeout(() => setAnnounced(summaryText), 400);
    return () => window.clearTimeout(id);
  }, [summaryText]);

  const activeSheet = snapshot.sheets[focusedIdx];
  const focusCaption = hoveredName ?? activeSheet?.name ?? "";

  const moveFocus = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(snapshot.sheets.length - 1, nextIdx));
    setFocusedIdx(clamped);
    buttonRefs.current[clamped]?.focus();
  };

  return (
    <div className="mt-8" data-reveal="">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-mono-code type-sm font-medium" style={{ color: pagePalette.surfaces.fg }}>
          {summaryText}
        </p>
        <span className="font-mono-code text-[12px]" style={{ color: "var(--sienna-fg-muted)" }}>
          {focusCaption ? `Click to inspect ${focusCaption}` : "Click any sheet to inspect diff"}
        </span>
      </div>

      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announced}
      </div>

      <div
        role="group"
        aria-label="Live contact sheet of all 30 Sienna config files"
        className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-6 sm:gap-2.5 lg:grid-cols-10"
      >
        {snapshot.sheets.map((sheet, idx) => {
          const isChanged = sheet.changedLines > 0;
          const label =
            sheet.changedLines > 0
              ? `${sheet.name}, ${sheet.changedLines} of ${sheet.totalLines} lines changed. Open config.`
              : `${sheet.name}, ${sheet.totalLines} lines, canonical. Open config.`;
          return (
            <button
              key={sheet.id}
              ref={(el) => {
                buttonRefs.current[idx] = el;
              }}
              type="button"
              tabIndex={idx === focusedIdx ? 0 : -1}
              aria-label={label}
              title={`${sheet.name}${sheet.changedLines > 0 ? ` (${sheet.changedLines} lines changed)` : ""}`}
              onFocus={() => {
                setFocusedIdx(idx);
                setHoveredName(sheet.name);
              }}
              onMouseEnter={() => setHoveredName(sheet.name)}
              onMouseLeave={() => setHoveredName(null)}
              onClick={() => {
                pulseHaptic(8);
                onOpenIntegration(sheet.id);
              }}
              onKeyDown={(e) => {
                const cols =
                  window.innerWidth >= 1024 ? 10 : window.innerWidth >= 640 ? 6 : 5;
                if (e.key === "ArrowRight") {
                  e.preventDefault();
                  moveFocus((idx + 1) % snapshot.sheets.length);
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  moveFocus((idx - 1 + snapshot.sheets.length) % snapshot.sheets.length);
                } else if (e.key === "ArrowDown") {
                  e.preventDefault();
                  moveFocus(Math.min(snapshot.sheets.length - 1, idx + cols));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  moveFocus(Math.max(0, idx - cols));
                } else if (e.key === "Home") {
                  e.preventDefault();
                  moveFocus(0);
                } else if (e.key === "End") {
                  e.preventDefault();
                  moveFocus(snapshot.sheets.length - 1);
                }
              }}
              className="group relative flex aspect-[4/5] cursor-pointer flex-col overflow-hidden rounded-[14px] border text-left transition-transform duration-200 hover:-translate-y-0.5"
              style={{
                borderColor: isChanged ? lightPalette.accent.primary : pagePalette.surfaces.border,
                backgroundColor: lightPalette.surfaces.bg,
              }}
            >
              <div className="min-h-0 flex-1 overflow-hidden">
                <SheetCanvas sheet={sheet} lightPalette={lightPalette} />
              </div>
              <div
                className="hidden items-center justify-between gap-1 border-t px-2 py-1 sm:flex"
                style={{
                  borderColor: lightPalette.surfaces.border,
                  backgroundColor: lightPalette.surfaces.bgSubtle,
                }}
              >
                <span
                  className="truncate font-mono-code text-[10px] font-medium"
                  style={{ color: lightPalette.surfaces.fg }}
                >
                  {sheet.name}
                </span>
                {isChanged && (
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: lightPalette.accent.dark }}
                    aria-hidden="true"
                  />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
