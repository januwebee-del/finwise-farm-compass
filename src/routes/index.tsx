import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { LABELS, PURPOSES, SPECIES, STAGES, SYSTEMS, type Purpose, type Species, type Stage, type System } from "@/lib/speciesData";
import { volumeFromDims } from "@/lib/calc";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AquaWise — Plan your fish stocking" },
      { name: "description", content: "Enter species, life stage, system and unit size to get stocking, water quality and feeding guidelines." },
      { property: "og:title", content: "AquaWise — Plan your fish stocking" },
      { property: "og:description", content: "Stocking, water quality and feeding guidelines for small-scale fish farmers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type Mode = "dims" | "area" | "volume";
const fieldCls =
  "h-11 w-full rounded-lg border border-input bg-card px-3 text-base outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40";

function Index() {
  const navigate = useNavigate();
  const [species, setSpecies] = useState<Species>("nile_tilapia");
  const [stage, setStage] = useState<Stage>("growout");
  const [system, setSystem] = useState<System>("pond");
  const [purpose, setPurpose] = useState<Purpose>("commercial");
  const [mode, setMode] = useState<Mode>("dims");
  const [vals, setVals] = useState({ length: "", width: "", depth: "", area: "", volume: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const needed: Record<Mode, (keyof typeof vals)[]> = {
    dims: ["length", "width", "depth"],
    area: ["area", "depth"],
    volume: ["volume", "depth"],
  };

  function submit(e: FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const num: Record<string, number> = {};
    for (const k of needed[mode]) {
      const raw = vals[k].trim();
      const v = Number(raw);
      if (raw === "" || Number.isNaN(v)) errs[k] = "Enter a number";
      else if (v <= 0) errs[k] = "Must be greater than 0";
      else if (v > 1_000_000) errs[k] = "Value is too large";
      else num[k] = v;
    }
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const depth = num["depth"] ?? 0;
    const volume =
      mode === "dims"
        ? volumeFromDims(num["length"] ?? 0, num["width"] ?? 0, depth)
        : mode === "area"
          ? (num["area"] ?? 0) * depth
          : (num["volume"] ?? 0);
    void navigate({ to: "/results", search: { species, stage, system, purpose, volume: +volume.toFixed(3), depth } });
  }

  const numField = (k: keyof typeof vals, label: string) => (
    <div key={k}>
      <label htmlFor={k} className="mb-1 block text-sm font-medium">{label}</label>
      <input
        id={k}
        type="number"
        inputMode="decimal"
        min="0"
        step="any"
        value={vals[k]}
        onChange={(e) => setVals({ ...vals, [k]: e.target.value })}
        aria-invalid={!!errors[k]}
        className={fieldCls + (errors[k] ? " border-destructive" : "")}
      />
      {errors[k] && <p className="mt-1 text-xs text-destructive">{errors[k]}</p>}
    </div>
  );

  const select = <T extends string>(id: string, label: string, value: T, opts: readonly T[], names: Record<T, string>, set: (v: T) => void) => (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">{label}</label>
      <select id={id} value={value} onChange={(e) => set(e.target.value as T)} className={fieldCls}>
        {opts.map((o) => <option key={o} value={o}>{names[o]}</option>)}
      </select>
    </div>
  );

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">Plan your culture unit</h1>
      <p className="mt-1 text-sm text-muted-foreground">Get general stocking, water quality and feeding guidelines.</p>
      <form onSubmit={submit} noValidate className="mt-5 space-y-5">
        <section className="space-y-4 rounded-2xl border bg-card p-4 shadow-xs">
          {select("species", "Species", species, SPECIES, LABELS.species, setSpecies)}
          {select("stage", "Life stage", stage, STAGES, LABELS.stage, setStage)}
          {select("system", "Culture system", system, SYSTEMS, LABELS.system, setSystem)}
          {select("purpose", "Farming purpose", purpose, PURPOSES, LABELS.purpose, setPurpose)}
        </section>
        <section className="space-y-4 rounded-2xl border bg-card p-4 shadow-xs">
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Unit size</legend>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1" role="radiogroup">
              {([["dims", "L × W × D"], ["area", "Area"], ["volume", "Volume"]] as const).map(([m, l]) => (
                <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => { setMode(m); setErrors({}); }}
                  className={"rounded-md py-2 text-sm font-medium transition " + (mode === m ? "bg-card text-primary shadow-xs" : "text-muted-foreground")}>
                  {l}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="grid grid-cols-2 gap-3">
            {mode === "dims" && <>{numField("length", "Length (m)")}{numField("width", "Width (m)")}</>}
            {mode === "area" && numField("area", "Area (m²)")}
            {mode === "volume" && numField("volume", "Volume (m³)")}
            {numField("depth", "Water depth (m)")}
          </div>
        </section>
        <Button type="submit" size="lg" className="h-12 w-full bg-ocean text-base">Get recommendations</Button>
      </form>
    </div>
  );
}
