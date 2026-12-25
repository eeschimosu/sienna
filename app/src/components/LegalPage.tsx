import { PRO_PRIVACY, PRO_TERMS, WAITLIST_PRIVACY } from "../suite-pro/pro";
import { ArrowLeft, ArrowUpRight, ShieldCheck } from "lucide-react";
import { SITE_CONTENT } from "../content";
import { getStoneSurface, type CanonicalPalette } from "../lib/color";
import { SITE_URL } from "../lib/site";

interface LegalPageProps {
  doc: LegalDoc;
  palette: CanonicalPalette;
  onBack: () => void;
}

export type LegalDoc = "privacy" | "terms";

const DOCS = {
  privacy: {
    badge: "App Store Privacy: Data Not Collected",
    heading: ["Privacy ", "first"],
    lede: "Sienna is a color palette and local developer tool. It does not track you or profile you.",
    effective: "2026-12-25",
    sections: [
      {
        title: "What we collect",
        body: "The Sienna app, website and CLI use no cookies, no user profiles, and no third-party analytics or advertising SDKs. There are no user accounts and no login screens. The one personal detail we ever keep is an email address, and only if you leave one on the Pro waitlist.",
      },
      {
        title: "iOS & iPadOS app",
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
      { title: "The Pro waitlist", body: WAITLIST_PRIVACY },
      { title: "Buying Pro", body: PRO_PRIVACY },
      {
        title: "Who is responsible",
        body: "Sienna is published by Moversclan BV, De Vunt 7, 3220 Holsbeek, Belgium (company number BE 1037.513.879), the controller for any personal data described here. Privacy questions and requests: privacy@iglustar.io. For security reports, open a private security advisory on GitHub.",
      },
      {
        title: "Your rights",
        body: "Our legal ground for the short-lived logs and rate limits is our legitimate interest in keeping the service up and safe. You can ask to see, correct, delete or receive the data we hold about you, and object to or limit its use. You can also complain to the Belgian Data Protection Authority (dataprotectionauthority.be).",
      },
    ],
  },
  terms: {
    badge: "MIT License",
    heading: ["Terms of ", "use"],
    lede: "These terms cover the Sienna palette, the theme files, the CLI, the Sienna Studio app, and this website with its API.",
    effective: "2026-12-25",
    sections: [
      {
        title: "License",
        body: "Everything Sienna offers today is free. The palette, theme files, CLI, iOS app source and this website are open source under the MIT License, which allows commercial use. For the code and the theme files, that license takes precedence over this page. App names in the integration list belong to their owners, and Sienna is not affiliated with them.",
      },
      {
        title: "Installing themes",
        body: "The CLI writes theme files on your own machine, and it backs up an existing file once before it replaces it. Run it with --dry-run first if you want to see the changes. You are responsible for your own configuration files and backups.",
      },
      {
        title: "Website, API & MCP",
        body: "The API and the MCP server are read-only and need no account. Fetch what you need, but do not try to overload them or get around the rate limit. They can change or stop at any time, so keep a copy of the files you depend on.",
      },
      { title: "Pro", body: PRO_TERMS },
      {
        title: "No warranty",
        body: "Sienna is provided as is, without warranty of any kind. Contrast figures are calculated with the WCAG 2 formula; they do not replace an accessibility review of your own product. As far as the law allows, the maintainers are not liable for losses that follow from using Sienna. Nothing here limits rights you have by law as a consumer.",
      },
      {
        title: "Changes & contact",
        body: "If these terms change, the effective date below changes too. Sienna is published by Moversclan BV, De Vunt 7, 3220 Holsbeek, Belgium (company number BE 1037.513.879). Write to privacy@iglustar.io, or open an issue on GitHub.",
      },
    ],
  },
} as const;

export function LegalPage({ doc, palette, onBack }: LegalPageProps) {
  const { badge, heading, lede, effective, sections } = DOCS[doc];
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
          Back to Sienna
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
            {badge}
          </div>

          <h1 className="type-hero mt-5" style={{ color: palette.surfaces.fg }}>
            {heading[0]}
            <em className="type-serif-word">{heading[1]}</em>.
          </h1>

          <p className="type-body mt-4" style={{ color: "var(--sienna-fg-secondary)" }}>
            {lede}
          </p>
        </div>

        <div className="mt-10 space-y-5">
          {sections.map((item) => (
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
            Effective {effective} · {SITE_URL}/{doc}
          </span>
          <a
            href="mailto:privacy@iglustar.io"
            className="inline-flex items-center py-1 font-semibold underline decoration-dotted underline-offset-4"
            style={{ color: palette.surfaces.fg, textDecorationColor: palette.accent.dark }}
          >
            privacy@iglustar.io
          </a>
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
