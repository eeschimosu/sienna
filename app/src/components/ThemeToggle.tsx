import type { ThemeMode } from "../lib/color";
import { pulseHaptic } from "../lib/native";

interface ThemeToggleProps {
  mode: ThemeMode;
  onModeChange: (mode: ThemeMode, origin: Element) => void;
}

export function ThemeToggle({ mode, onModeChange }: ThemeToggleProps) {
  const dark = mode === "dark";
  return (
    <button
      type="button"
      className="suite-theme"
      aria-label="Dark theme"
      aria-pressed={dark}
      title={dark ? "Switch to light" : "Switch to dark"}
      onClick={(e) => {
        pulseHaptic(10);
        onModeChange(dark ? "light" : "dark", e.currentTarget);
      }}
    >
      <svg className="suite-theme__moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
      </svg>
      <svg className="suite-theme__sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1" />
      </svg>
    </button>
  );
}
