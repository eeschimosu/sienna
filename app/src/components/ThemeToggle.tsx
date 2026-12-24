import { Moon, Sun } from "lucide-react";
import type { CanonicalPalette, ThemeMode } from "../lib/color";
import { pulseHaptic } from "../lib/native";

interface ThemeToggleProps {
  palette: CanonicalPalette;
  mode: ThemeMode;
  onModeChange: (mode: ThemeMode, origin: Element) => void;
}

const OPTIONS = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
] as const;

export function ThemeToggle({ palette, mode, onModeChange }: ThemeToggleProps) {
  return (
    <div
      role="group"
      aria-label="Site theme"
      className="inline-flex rounded-full border p-[3px]"
      style={{ borderColor: palette.surfaces.border, backgroundColor: palette.surfaces.bgSubtle }}
    >
      {OPTIONS.map(({ id, label, icon: Icon }) => {
        const active = mode === id;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            aria-label={`Sienna ${label}`}
            onClick={(e) => {
              if (active) return;
              pulseHaptic(10);
              onModeChange(id, e.currentTarget);
            }}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 type-sm font-semibold sm:h-8"
            style={{
              backgroundColor: active
                ? mode === "dark"
                  ? palette.surfaces.selection
                  : "var(--sienna-raised)"
                : "transparent",
              color: active ? palette.surfaces.fg : "var(--sienna-fg-muted)",
              boxShadow: active ? `0 0 0 1px ${palette.surfaces.border}` : "none",
            }}
          >
            <Icon
              className="h-4 w-4"
              style={{ color: active ? palette.accent.dark : "currentColor" }}
            />
            {label}
          </button>
        );
      })}
    </div>
  );
}
