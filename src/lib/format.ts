import type { Range } from "./speciesData";

const n = (v: number) =>
  v >= 100 ? Math.round(v).toLocaleString() : v >= 10 ? v.toFixed(1).replace(/\.0$/, "") : v.toFixed(2).replace(/\.?0+$/, "");

export function fmtRange(rg: Range, unit = ""): string {
  const u = unit ? ` ${unit}` : "";
  if (rg.min !== undefined && rg.max !== undefined) return rg.min === rg.max ? `${n(rg.min)}${u}` : `${n(rg.min)}–${n(rg.max)}${u}`;
  if (rg.min !== undefined) return `≥ ${n(rg.min)}${u}`;
  if (rg.max !== undefined) return `≤ ${n(rg.max)}${u}`;
  return "—";
}
