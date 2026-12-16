import { useState } from "react";
import { checkReading, type ReadingStatus } from "@/lib/calc";
import { fmtRange } from "@/lib/format";
import type { WaterQuality } from "@/lib/speciesData";

const cls = "h-11 w-full rounded-lg border border-input bg-card px-3 text-base outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40";

const FIELDS: { key: keyof WaterQuality; label: string; unit: string }[] = [
  { key: "temperature", label: "Temperature", unit: "°C" },
  { key: "dissolvedOxygen", label: "Dissolved oxygen", unit: "mg/L" },
  { key: "pH", label: "pH", unit: "" },
  { key: "ammonia", label: "Ammonia (NH₃)", unit: "mg/L" },
  { key: "nitrite", label: "Nitrite (NO₂⁻)", unit: "mg/L" },
  { key: "salinity", label: "Salinity", unit: "ppt" },
];

const STATUS: Record<ReadingStatus, { text: string; cls: string }> = {
  good: { text: "Good", cls: "bg-secondary text-secondary-foreground" },
  caution: { text: "Caution", cls: "bg-warning text-warning-foreground" },
  danger: { text: "Danger", cls: "bg-destructive text-destructive-foreground" },
};

/** Compares the farmer's own readings with the optimal and tolerance ranges. */
export function WaterChecker({ water }: { water: WaterQuality }) {
  const [vals, setVals] = useState<Partial<Record<keyof WaterQuality, string>>>({});
  return (
    <div>
      <p className="mb-3 text-sm text-muted-foreground">Type in the readings you have. Leave the others empty.</p>
      <ul className="space-y-3">
        {FIELDS.map(({ key, label, unit }) => {
          const raw = (vals[key] ?? "").trim();
          const v = Number(raw);
          const g = water[key];
          const status = raw !== "" && !Number.isNaN(v) && v >= 0 ? checkReading(v, g) : null;
          const id = `wq-${key}`;
          return (
            <li key={key}>
              <label htmlFor={id} className="mb-1 block text-sm font-medium">{label}{unit && <span className="font-normal text-muted-foreground"> ({unit})</span>}</label>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                <input id={id} type="number" inputMode="decimal" min="0" step="any" value={vals[key] ?? ""} onChange={(e) => setVals({ ...vals, [key]: e.target.value })} className={cls} />
                <span role="status" aria-label={`${label} status`} className={"min-w-20 shrink-0 rounded-full px-3 py-1.5 text-center text-sm font-semibold " + (status ? STATUS[status].cls : "bg-muted text-muted-foreground")}>
                  {status ? STATUS[status].text : "—"}
                </span>
              </div>
              {status && status !== "good" && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {status === "caution" ? "Outside the optimal range" : "Beyond the tolerance limit, act now"}: optimal {fmtRange(g.optimal, unit)}, limit {fmtRange(g.tolerance, unit)}.
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
