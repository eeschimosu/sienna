import { ArrowLeft, ArrowUpRight, ShieldCheck } from "lucide-react";
import { SITE_CONTENT } from "../content";
import { getStoneSurface, type CanonicalPalette } from "../lib/color";
import { SITE_URL } from "../lib/site";

interface PrivacyPageProps {
  palette: CanonicalPalette;
  onBack: () => void;
}

const SECTIONS = [
  {
    title: "Data Not Collected",
    body: "Sienna Studio (iOS, iPadOS, macOS, and Web) and the Sienna CLI collect zero personal data, zero user profiles, zero cookies, and zero third-party analytics or advertising SDKs. There are no user accounts and no login screens.",
  },
  {
    title: "iOS & iPadOS App (Sienna Studio)",
    body: "The native SwiftUI app runs entirely on-device. Pigment Lab adjustments, WCAG contrast calculations, and theme exports are computed locally with zero network requests. When you tap Share or Copy, iOS only shares the color snippet you explicitly selected.",
  },
  {
    title: "Web Workbench & Edge API",
    body: "The website at sienna.iglustar.io stores a single local browser preference (sienna-theme in localStorage) only if you toggle between Sienna Light and Sienna Dark. Pigment Lab parameters (?h=&w=&p=) live only in the URL. Cloudflare serves static assets and stateless read-only API/MCP responses with standard operational edge request logs and in-memory rate-limiting — no persistent user profiles or tracking cookies.",
  },
  {
    title: "CLI & Homebrew Tap",
    body: "The sienna CLI reads only the local theme assets installed in your Homebrew pkgshare or cloned repository. It makes zero outbound network calls and backs up existing dedicated theme files once to .sienna.bak.",
  },
  {
    title: "Contact & Security",
    body: "Sienna is open-source under the MIT License. For privacy questions or security reports, open an issue or private security advisory on GitHub.",
  },
] as const;

export function PrivacyPage({ palette, onBack }: PrivacyPageProps) {
  const stoneSurface = getStoneSurface(palette);

  return (
    <section
      className="relative isolate pt-28 pb-20 sm:pt-32 sm:pb-24"
      style={{ backgroundColor: palette.surfaces.bg }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px]"
        style={{ background: "var(--sienna-sun)" }}
      />

      <div className="relative mx-auto max-w-3xl px-5 sm:px-8">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onBack();
          }}
          className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 type-sm font-medium transition-opacity duration-200 hover:opacity-75"
          style={{
            backgroundColor: "var(--sienna-raised)",
            borderColor: palette.surfaces.border,
            color: palette.surfaces.fg,
          }}
        >
          <ArrowLeft className="h-3.5 w-3.5" style={{ color: palette.accent.dark }} />
          Back to Sienna Studio
        </a>

        <div className="mt-8">
          <div
            className="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono-code text-xs font-medium"
            style={{
              backgroundColor: stoneSurface,
              borderColor: palette.surfaces.border,
              color: palette.surfaces.fg,
            }}
          >
            <ShieldCheck className="h-3.5 w-3.5" style={{ color: palette.accent.dark }} />
            App Store Privacy: Data Not Collected
          </div>

          <h1 className="type-hero mt-5" style={{ color: palette.surfaces.fg }}>
            Privacy <em className="type-serif-word">first</em>.
          </h1>

          <p className="type-body mt-4" style={{ color: "var(--sienna-fg-muted)" }}>
            Sienna is a color palette and local developer tool. It does not track you, profile you,
            or send your data anywhere.
          </p>
        </div>

        <div className="mt-10 space-y-5">
          {SECTIONS.map((item) => (
            <article
              key={item.title}
              className="sienna-card p-6 sm:p-7"
              style={{
                backgroundColor: "var(--sienna-raised)",
                borderColor: palette.surfaces.border,
              }}
            >
              <h2
                className="font-display text-xl font-bold tracking-tight"
                style={{ color: palette.surfaces.fg }}
              >
                {item.title}
              </h2>
              <p className="type-body mt-2.5 leading-relaxed" style={{ color: palette.surfaces.fgSecondary }}>
                {item.body}
              </p>
            </article>
          ))}
        </div>

        <div
          className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-[20px] border p-5 type-sm"
          style={{
            backgroundColor: stoneSurface,
            borderColor: palette.surfaces.border,
            color: palette.surfaces.fgSecondary,
          }}
        >
          <span className="font-mono-code text-xs" style={{ color: "var(--sienna-fg-muted)" }}>
            Effective 2026-12-22 · {SITE_URL}/privacy
          </span>
          <a
            href={`${SITE_CONTENT.repoUrl}/issues`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 py-1 font-semibold underline decoration-dotted underline-offset-4"
            style={{ color: palette.surfaces.fg, textDecorationColor: palette.accent.dark }}
          >
            GitHub Issues &amp; Security
            <ArrowUpRight className="h-3.5 w-3.5" style={{ color: palette.accent.dark }} />
          </a>
        </div>
      </div>
    </section>
  );
}
