import { DEFAULT_CONTROLS, buildLivePalette, getCompliantPillFill } from "../src/lib/color";
import { auditStyle, resolveStyle, suggestAccent, token, type PlaygroundConfig } from "../src/lib/playground";

const LIGHT = buildLivePalette(DEFAULT_CONTROLS, "light");
const DARK = buildLivePalette(DEFAULT_CONTROLS, "dark");

/** The playground's result bar, same rule and wording, with a hook for the film's button press. */
export function Status({ config, press = 1 }: { config: PlaygroundConfig; press?: number }) {
  const failing = [LIGHT, DARK].some((p) => auditStyle(resolveStyle(config, p)).some((r) => !r.pass));
  const fix = failing ? suggestAccent(config, [LIGHT, DARK]) : null;
  return (
    <div
      className="status type-sm"
      style={{ borderColor: LIGHT.surfaces.border, backgroundColor: LIGHT.surfaces.bgSubtle }}
    >
      <span>
        {failing
          ? `${token(config.slots.accent).label} falls below 4.5:1 here.`
          : "Every text pair passes AA in both lights."}
      </span>
      {fix && (
        <span
          id="fix"
          className="fix"
          style={{
            backgroundColor: getCompliantPillFill(LIGHT),
            color: LIGHT.surfaces.bgElevated,
            transform: `scale(${press})`,
          }}
        >
          Use {token(fix).label.toLowerCase()}
        </span>
      )}
    </div>
  );
}
