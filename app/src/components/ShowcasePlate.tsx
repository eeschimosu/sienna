import type { ThemeMode } from "../lib/color";

/** Full-bleed editorial plate: the palette as a plaster and fired-clay maquette, lit for each mode. */
export function ShowcasePlate({ mode }: { mode: ThemeMode }) {
  const base = `/brand/sienna-showcase-${mode}`;
  return (
    <img
      src={`${base}-1280.webp`}
      srcSet={`${base}-1280.webp 1280w, ${base}-2400.webp 2400w`}
      sizes="(max-width: 700px) 700px, 100vw"
      alt="Architectural maquette of plaster blocks, steps and niches around one terracotta arch, with sage, steel and charcoal accents"
      width={2400}
      height={900}
      loading="lazy"
      decoding="async"
      className="showcase-plate"
    />
  );
}
