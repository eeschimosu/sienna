import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { SITE_CONTENT } from "../content";
import { getStoneSurface, type CanonicalPalette } from "../lib/color";

interface ClosingWordmarkProps {
  palette: CanonicalPalette;
  platform: string;
  onOpenPrivacy?: () => void;
}

export function ClosingWordmark({ palette, platform, onOpenPrivacy }: ClosingWordmarkProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const wordmarkRef = useRef<HTMLSpanElement | null>(null);
  const stoneSurface = getStoneSurface(palette);

  // Measure at a 100px probe, then fit to 97% so the tight tracking never clips the last letter
  useEffect(() => {
    const container = containerRef.current;
    const el = wordmarkRef.current;
    if (!container || !el) return;

    const PROBE = 100;
    const fit = () => {
      el.style.fontSize = `${PROBE}px`;
      const cs = getComputedStyle(container);
      const available =
        container.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const natural = el.offsetWidth;
      if (natural > 0 && available > 0) {
        el.style.fontSize = `${(PROBE * available) / natural}px`;
      }
    };

    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  return (
    <footer
      className="w-full pt-16 pb-24 sm:pt-24 lg:pb-12"
      style={{ backgroundColor: stoneSurface }}
    >
      <div ref={containerRef} className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="overflow-hidden">
          <span
            ref={wordmarkRef}
            className="font-display inline-block whitespace-nowrap font-extrabold select-none"
            style={{
              lineHeight: 0.82,
              letterSpacing: "-0.02em",
              paddingRight: "0.02em",
              color: palette.surfaces.fg,
            }}
          >
            {SITE_CONTENT.footer.wordmark}
          </span>
        </div>

        {/* Single mono metadata & discovery row (charcoal ink / muted stone-safe AA contrast) */}
        <div
          className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t pt-6 type-hud"
          style={{ borderColor: palette.surfaces.border }}
        >
          <span>
            {palette.surfaces.bg} / {palette.accent.primary} · v{palette.version} · 30 TARGETS · {platform} · MIT
          </span>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <a
              href={SITE_CONTENT.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 py-2 underline decoration-dotted underline-offset-4 transition-colors duration-200 hover:underline"
              style={{ color: palette.surfaces.fg }}
            >
              github.com/eeschimosu/sienna
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href="/api/health"
              target="_blank"
              rel="noreferrer"
              className="py-2 underline decoration-dotted underline-offset-4"
              style={{ color: palette.surfaces.fg }}
            >
              API
            </a>
            <a
              href="/openapi.json"
              target="_blank"
              rel="noreferrer"
              className="py-2 underline decoration-dotted underline-offset-4"
              style={{ color: palette.surfaces.fg }}
            >
              OPENAPI
            </a>
            <a
              href="/llms.txt"
              target="_blank"
              rel="noreferrer"
              className="py-2 underline decoration-dotted underline-offset-4"
              style={{ color: palette.surfaces.fg }}
            >
              LLMS.TXT
            </a>
            <a
              href="/.well-known/mcp.json"
              target="_blank"
              rel="noreferrer"
              className="py-2 underline decoration-dotted underline-offset-4"
              style={{ color: palette.surfaces.fg }}
            >
              MCP
            </a>
            <a
              href="/privacy"
              onClick={(e) => {
                if (!onOpenPrivacy) return;
                e.preventDefault();
                onOpenPrivacy();
              }}
              className="py-2 underline decoration-dotted underline-offset-4"
              style={{ color: palette.surfaces.fg }}
            >
              PRIVACY
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
