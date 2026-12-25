const CURRENT = "Sienna";
const SITES = [
  ["Sienna", "sienna"],
  ["LinkMedic", "linkmedic"],
  ["lazymdm", "mdm"],
  ["FlapBoard", "flapboard"],
  ["FleetHUD", "fleethud"],
  ["aerofractal", "aerofractal"],
  ["LocalBrain", "localbrain"],
] as const;

/** The other Iglustar tools. Every site in the suite closes with this row (styles in sienna-suite.css). */
export function SuiteRow() {
  return (
    <nav className="suite-row" aria-label="Iglustar tools">
      <a href="https://iglustar.io">Iglustar</a>
      {SITES.map(([name, host]) => (
        <a key={host} href={`https://${host}.iglustar.io`} aria-current={name === CURRENT ? "true" : undefined}>
          {name}
        </a>
      ))}
    </nav>
  );
}
