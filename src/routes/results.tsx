import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { AlertTriangle, ArrowLeft, ClipboardCheck, CalendarRange, FolderPlus, Droplets, Fish, Info, Lightbulb, Scale, Utensils } from "lucide-react";
import type { ReactNode } from "react";
import { computeResults } from "@/lib/calc";
import { FeedCalculator } from "@/components/FeedCalculator";
import { WaterChecker } from "@/components/WaterChecker";
import { SaveCycle } from "@/components/SaveCycle";
import { fmtRange } from "@/lib/format";
import {
  LABELS, PURPOSES, PURPOSE_TIPS, SOURCES, SPECIES, STAGES, SYSTEMS, SYSTEM_TIPS,
  type Guideline, type Purpose, type Species, type Stage, type System,
} from "@/lib/speciesData";

const search = z.object({
  species: z.string().default("").catch(""),
  stage: z.string().default("").catch(""),
  system: z.string().default("").catch(""),
  purpose: z.string().default("").catch(""),
  volume: z.number().default(0).catch(0),
  depth: z.number().default(0).catch(0),
});

export const Route = createFileRoute("/results")({
  validateSearch: search,
  head: () => ({
    meta: [
      { title: "Your recommendations — AquaWise" },
      { name: "description", content: "Stocking density, capacity, water quality targets and feeding guidelines for your culture unit." },
      { property: "og:title", content: "Your recommendations — AquaWise" },
      { property: "og:description", content: "Stocking, water quality and feeding guidelines for your culture unit." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Results,
});

const NO_DATA = "No verified guideline, consult a local extension officer.";
const is = <T extends string>(list: readonly T[], v: string): v is T => (list as readonly string[]).includes(v);

function Card({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border bg-card p-4 shadow-xs">
      <h2 className="mb-3 flex items-center gap-2 font-semibold text-primary">{icon}{title}</h2>
      {children}
    </section>
  );
}

function Meta({ g }: { g: Guideline }) {
  return (
    <p className="mt-1 text-xs text-muted-foreground">
      Source: {SOURCES[g.source].short} · Confidence: <span className="font-medium capitalize">{g.confidence}</span>
    </p>
  );
}

function Row({ label, g, unit }: { label: string; g: Guideline; unit: string }) {
  return (
    <div className="border-b py-2.5 last:border-0">
      <p className="text-sm font-medium">{label}</p>
      <div className="mt-1 grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-lg bg-secondary px-2.5 py-1.5"><span className="block text-[11px] uppercase tracking-wide text-secondary-foreground/70">Optimal</span>{fmtRange(g.optimal, unit)}</div>
        <div className="rounded-lg bg-muted px-2.5 py-1.5"><span className="block text-[11px] uppercase tracking-wide text-muted-foreground">Tolerance limit</span>{fmtRange(g.tolerance, unit)}</div>
      </div>
      <Meta g={g} />
    </div>
  );
}

function NoData() {
  return <p className="flex gap-2 rounded-lg bg-warning p-3 text-sm text-warning-foreground"><Info className="size-4 shrink-0 translate-y-0.5" />{NO_DATA}</p>;
}

function Results() {
  const s = Route.useSearch();
  if (!is(SPECIES, s.species) || !is(STAGES, s.stage) || !is(SYSTEMS, s.system) || !is(PURPOSES, s.purpose) || !(s.volume > 0) || !(s.depth > 0)) {
    return (
      <div className="rounded-2xl border bg-card p-6 text-center">
        <p className="font-medium">Some inputs are missing or invalid.</p>
        <Link to="/calculator" className="mt-3 inline-block font-medium text-primary underline">Back to the form</Link>
      </div>
    );
  }
  const species: Species = s.species, stage: Stage = s.stage, system: System = s.system, purpose: Purpose = s.purpose;
  const { water, feed, feedByStage, stocking } = computeResults({ species, stage, system, purpose, volume: s.volume, depth: s.depth });

  const warnings: string[] = [];
  if (!stocking) warnings.push(`No verified stocking guideline for ${LABELS.stage[stage].toLowerCase()} ${LABELS.species[species].split(" (")[0]} in ${LABELS.system[system].toLowerCase()} systems.`);
  if (species === "milkfish" && system !== "pond") warnings.push("Milkfish perform best in brackish water (10–35 ppt); check your salinity.");
  if (system === "biofloc" || system === "tank") warnings.push("Densities above the optimal range require reliable aeration and backup power.");
  if (stocking?.capacityMax.max !== undefined) warnings.push(`Do not exceed about ${fmtRange({ max: stocking.capacityMax.max }, "fish")} in this unit (tolerance limit).`);
  if (s.depth < 0.8 && system === "pond") warnings.push("Ponds shallower than 0.8 m heat up quickly and grow aquatic weeds.");

  return (
    <div className="space-y-4">
      <Link to="/calculator" className="inline-flex items-center gap-1 text-sm font-medium text-primary"><ArrowLeft className="size-4" />Edit inputs</Link>
      <div className="rounded-2xl bg-ocean p-4 text-primary-foreground">
        <h1 className="text-xl font-bold">{LABELS.species[species].split(" (")[0]} · {LABELS.stage[stage]}</h1>
        <p className="mt-1 text-sm opacity-90">{LABELS.system[system]} · {fmtRange({ min: s.volume, max: s.volume }, "m³")} · depth {s.depth} m · {LABELS.purpose[purpose]}</p>
      </div>

      <Card icon={<Fish className="size-5" />} title="Stocking density">
        {stocking ? (
          <div className="border-b-0">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-lg bg-secondary px-2.5 py-1.5"><span className="block text-[11px] uppercase tracking-wide text-secondary-foreground/70">Optimal</span>{fmtRange(stocking.density.optimal, "fish/m³")}</div>
              <div className="rounded-lg bg-muted px-2.5 py-1.5"><span className="block text-[11px] uppercase tracking-wide text-muted-foreground">Tolerance limit</span>{fmtRange(stocking.density.tolerance, "fish/m³")}</div>
            </div>
            {stocking.perM2 && stocking.perM2Tolerance && (
              <p className="mt-2 text-sm">Pond equivalent: <b>{fmtRange(stocking.perM2, "fish/m²")}</b> (limit {fmtRange(stocking.perM2Tolerance, "fish/m²")})</p>
            )}
            <Meta g={stocking.density} />
          </div>
        ) : <NoData />}
      </Card>

      <Card icon={<Scale className="size-5" />} title="Stocking capacity">
        {stocking ? (
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-muted-foreground">Fish to stock</dt><dd className="text-lg font-semibold">{fmtRange(stocking.capacity)}</dd></div>
            <div><dt className="text-muted-foreground">Upper limit</dt><dd className="text-lg font-semibold">{fmtRange(stocking.capacityMax, "fish")}</dd></div>
          </dl>
        ) : <NoData />}
      </Card>

      <Card icon={<Droplets className="size-5" />} title="Water quality targets">
        <Row label="Temperature" g={water.temperature} unit="°C" />
        <Row label="Dissolved oxygen" g={water.dissolvedOxygen} unit="mg/L" />
        <Row label="pH" g={water.pH} unit="" />
        <Row label="Ammonia (un-ionised NH₃)" g={water.ammonia} unit="mg/L" />
        <Row label="Nitrite (NO₂⁻)" g={water.nitrite} unit="mg/L" />
        <Row label="Salinity" g={water.salinity} unit="ppt" />
      </Card>

      <Card icon={<ClipboardCheck className="size-5" />} title="Check your water readings">
        <WaterChecker water={water} />
      </Card>

      <Card icon={<Utensils className="size-5" />} title={`Feeding plan · ${LABELS.stage[stage]}`}>
        <p className="text-sm"><span className="text-muted-foreground">Feed type:</span> <b>{feed.feedType}</b></p>
        <Row label="Crude protein" g={feed.protein} unit="%" />
        <Row label="Feeding frequency" g={feed.frequency} unit="times/day" />
        <Row label="Feeding rate" g={feed.rate} unit="% BW/day" />
        <FeedCalculator rate={feed.rate.optimal} frequency={feed.frequency.optimal} />
      </Card>

      <Card icon={<CalendarRange className="size-5" />} title="Feeding by life stage">
        <p className="mb-2 text-sm text-muted-foreground">How feeding changes as your {(LABELS.species[species].split(" (")[0] ?? "fish").toLowerCase()} grow.</p>
        <ol className="space-y-2">
          {feedByStage.map(({ stage: st, feed: f }) => (
            <li key={st} aria-current={st === stage ? "step" : undefined} className={"rounded-lg border px-3 py-2 text-sm " + (st === stage ? "border-primary bg-secondary" : "bg-card")}>
              <p className="font-semibold">{LABELS.stage[st]}{st === stage && <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-[11px] font-medium text-primary-foreground">Current stage</span>}</p>
              <p className="mt-0.5">{f.feedType}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">Protein {fmtRange(f.protein.optimal, "%")} · {fmtRange(f.frequency.optimal, "meals/day")} · {fmtRange(f.rate.optimal, "% body weight/day")}</p>
            </li>
          ))}
        </ol>
        <Meta g={feed.rate} />
      </Card>

      <Card icon={<Lightbulb className="size-5" />} title="Management tips">
        <ul className="list-disc space-y-1.5 pl-5 text-sm">
          {SYSTEM_TIPS[system].map((t) => <li key={t}>{t}</li>)}
          <li>{PURPOSE_TIPS[purpose]}</li>
        </ul>
      </Card>

      <Card icon={<AlertTriangle className="size-5" />} title="Warnings">
        <ul className="space-y-2 text-sm">
          {warnings.map((w) => <li key={w} className="rounded-lg bg-warning px-3 py-2 text-warning-foreground">{w}</li>)}
        </ul>
      </Card>

      <Card icon={<FolderPlus className="size-5" />} title="Save this farm cycle">
        <SaveCycle search={{ species, stage, system, purpose, volume: s.volume, depth: s.depth }} defaultName={`${LABELS.species[species].split(" (")[0]} ${LABELS.stage[stage].toLowerCase()}`} />
      </Card>

      <p className="text-xs text-muted-foreground">
        These are general guidelines; actual values vary by region, strain and management. <Link to="/about" className="text-primary underline">About & assumptions</Link>
      </p>
    </div>
  );
}
