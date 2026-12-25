import { useRef, useState } from "react";
import { Check, Copy, Globe, Laptop, Smartphone, Tablet } from "lucide-react";
import { SITE_CONTENT } from "../content";
import type { CanonicalPalette } from "../lib/color";
import { copyToClipboard } from "../lib/native";

interface DeployStripProps {
  palette: CanonicalPalette;
  onNotify: (msg: string) => void;
}

const ICONS = {
  desktop: Laptop,
  web: Globe,
  ios: Smartphone,
  android: Tablet,
} as const;

export function DeployStrip({ palette, onNotify }: DeployStripProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  return (
    <section
      id="deploy"
      tabIndex={-1}
      className="w-full py-14 scroll-mt-20 outline-none sm:py-20"
      style={{ backgroundColor: palette.surfaces.bg }}
    >
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div data-reveal="" className="max-w-2xl">
          <h2 className="type-section" style={{ color: palette.surfaces.fg }}>
            {SITE_CONTENT.deploy.headingPrefix}
            <em className="type-serif-word">{SITE_CONTENT.deploy.headingSerif}</em>
            {SITE_CONTENT.deploy.headingSuffix}
          </h2>
          <p className="mt-4 max-w-xl type-body" style={{ color: "var(--sienna-fg-secondary)" }}>
            {SITE_CONTENT.deploy.subline}
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {SITE_CONTENT.deploy.targets.map(({ id, title, detail, command }, idx) => {
            const Icon = ICONS[id];
            const isCopied = copiedId === id;
            return (
              <div
                key={id}
                data-reveal=""
                style={
                  {
                    "--i": idx,
                    backgroundColor: palette.surfaces.bgSubtle,
                  } as React.CSSProperties
                }
                className="sienna-card flex min-w-0 flex-col justify-between p-6 transition-colors duration-200"
              >
                <div>
                  <Icon className="h-5 w-5" style={{ color: "var(--sienna-fg-muted)" }} />
                  <h3 className="mt-4 type-body font-bold" style={{ color: palette.surfaces.fg }}>
                    {title}
                  </h3>
                  <p className="mt-2 type-sm" style={{ color: "var(--sienna-fg-muted)" }}>
                    {detail}
                  </p>
                </div>

                <button
                  type="button"
                  aria-label={`Copy ${title} command`}
                  onClick={async () => {
                    const ok = await copyToClipboard(command);
                    if (!ok) {
                      onNotify("Copy failed");
                      return;
                    }
                    setCopiedId(id);
                    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
                    timerRef.current = window.setTimeout(() => setCopiedId(null), 1800);
                    onNotify(`Copied ${title} command`);
                  }}
                  className="mt-5 flex w-full cursor-pointer items-center justify-between gap-3 rounded-[14px] border px-4 py-2.5 text-left transition-colors duration-200"
                  style={{
                    borderColor: isCopied ? palette.accent.dark : palette.surfaces.border,
                    backgroundColor: palette.surfaces.bg,
                    color: palette.surfaces.fg,
                  }}
                >
                  <code className="font-mono-code whitespace-normal break-all type-sm leading-relaxed">
                    {command}
                  </code>
                  {isCopied ? (
                    <Check className="h-4 w-4 shrink-0" style={{ color: palette.accent.dark }} />
                  ) : (
                    <Copy className="h-4 w-4 shrink-0" style={{ color: "var(--sienna-fg-muted)" }} />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
