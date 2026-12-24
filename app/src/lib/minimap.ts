import { patchConfigWithPalette, type CanonicalPalette } from "./color";

export interface MinimapIntegration {
  id: string;
  name: string;
  category: string;
  content: string;
}

export interface MinimapRow {
  changed: boolean;
  /** Length ratio (0..1) of text content on this line */
  width: number;
  /** Detected hex swatch on this line, or null for plain/non-hex lines */
  color: string | null;
}

export interface SheetSummary {
  id: string;
  name: string;
  category: string;
  totalLines: number;
  changedLines: number;
  rows: MinimapRow[];
}

export interface ContactSheetSnapshot {
  sheets: SheetSummary[];
  totalLines: number;
  changedLines: number;
  changedFiles: number;
  totalFiles: number;
}

export interface DiffLine {
  lineNumber: number;
  kind: "ctx" | "del" | "add";
  text: string;
}

const HEX_RE = /#[0-9a-fA-F]{6}\b/;
const MAX_VISIBLE_ROWS = 40;

export function buildContactSheet(
  integrations: readonly MinimapIntegration[],
  lightPalette: CanonicalPalette
): ContactSheetSnapshot {
  let totalLines = 0;
  let changedLines = 0;
  let changedFiles = 0;

  const sheets: SheetSummary[] = integrations.map((item) => {
    const beforeLines = item.content.split("\n");
    const patched = patchConfigWithPalette(item.content, lightPalette);
    const afterLines = patched.split("\n");
    const count = afterLines.length;
    totalLines += count;

    let fileChanged = 0;
    const rows: MinimapRow[] = [];

    for (let i = 0; i < count; i++) {
      const before = beforeLines[i] ?? "";
      const after = afterLines[i] ?? "";
      const isChanged = before !== after;
      if (isChanged) fileChanged++;

      if (i < MAX_VISIBLE_ROWS) {
        const trimmed = after.trim();
        const hexMatch = trimmed.match(HEX_RE);
        rows.push({
          changed: isChanged,
          width: trimmed.length === 0 ? 0 : Math.min(1, Math.max(0.14, trimmed.length / 64)),
          color: hexMatch ? hexMatch[0] : isChanged ? lightPalette.accent.primary : null,
        });
      }
    }

    if (fileChanged > 0) changedFiles++;
    changedLines += fileChanged;

    return {
      id: item.id,
      name: item.name,
      category: item.category,
      totalLines: count,
      changedLines: fileChanged,
      rows,
    };
  });

  return {
    sheets,
    totalLines,
    changedLines,
    changedFiles,
    totalFiles: integrations.length,
  };
}

/**
 * Line-aligned diff for the File / Diff toggle in IntegrationExplorer.
 * Because patchConfigWithPalette preserves line counts 1:1, changed lines pair cleanly.
 */
export function buildLineDiff(canonical: string, patched: string): DiffLine[] {
  const before = canonical.split("\n");
  const after = patched.split("\n");
  const out: DiffLine[] = [];
  const len = Math.max(before.length, after.length);

  for (let i = 0; i < len; i++) {
    const a = before[i];
    const b = after[i];
    if (a === b) {
      if (b !== undefined) out.push({ lineNumber: i + 1, kind: "ctx", text: b });
    } else {
      if (a !== undefined) out.push({ lineNumber: i + 1, kind: "del", text: a });
      if (b !== undefined) out.push({ lineNumber: i + 1, kind: "add", text: b });
    }
  }
  return out;
}
