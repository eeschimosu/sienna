import { flushSync } from "react-dom";
import type { ThemeMode } from "./color";

const STORAGE_KEY = "sienna-theme";

/** /boot.js has already resolved the stored choice onto <html data-theme> before first paint. */
export function readInitialMode(): ThemeMode {
  if (typeof document === "undefined") return "light";
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function applyMode(mode: ThemeMode): void {
  document.documentElement.dataset.theme = mode;
  document.querySelector('meta[name="color-scheme"]')?.setAttribute("content", mode);
}

function persistMode(mode: ThemeMode): void {
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // Private browsing: the choice lasts for this visit only
  }
}

/** Switches theme with the new ground spreading outwards from the control that was pressed. */
export function switchMode(mode: ThemeMode, commit: () => void, origin: Element | null): void {
  persistMode(mode);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !("startViewTransition" in document)) {
    commit();
    return;
  }

  const rect = origin?.getBoundingClientRect();
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const y = rect ? rect.top + rect.height / 2 : 0;
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  const transition = document.startViewTransition(() => flushSync(commit));
  transition.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        {
          duration: 620,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    })
    .catch(() => {
      // Skipped transition (rapid toggling or hidden tab): the theme itself is already applied
    });
}
