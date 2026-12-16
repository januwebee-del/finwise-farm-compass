import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ChevronRight, Droplets, Fish, Folder, Layers, Plus, Utensils } from "lucide-react";
import type { ReactNode } from "react";
import { computeResults, cycleDay } from "@/lib/calc";
import { groupByFolder, loadCycles, type Cycle } from "@/lib/cycles";
import { fmtRange } from "@/lib/format";
import { LABELS, PURPOSES, SPECIES, STAGES, SYSTEMS } from "@/lib/speciesData";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — AquaWise" },
      { name: "description", content: "Your fish farm at a glance: saved farm cycles, folders and today's feeding plan for each cycle." },
      { property: "og:title", content: "Dashboard — AquaWise" },
      { property: "og:description", content: "Saved farm cycles, folders and today's feeding plan at a glance." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const is = <T extends string>(list: readonly T[], v: string): v is T => (list as readonly string[]).includes(v);

function feedingFor(c: Cycle) {
  const s = c.search;
  if (!is(SPECIES, s.species) || !is(STAGES, s.stage) || !is(SYSTEMS, s.system) || !is(PURPOSES, s.purpose)) return null;
  const { feed } = computeResults({ species: s.species, stage: s.stage, system: s.system, purpose: s.purpose, volume: s.volume, depth: s.depth });
  return { feed, species: LABELS.species[s.species].split(" (")[0] ?? "", stage: LABELS.stage[s.stage] };
}

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl border bg-card p-3 shadow-xs">
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">{icon}{label}</p>
      <p className="mt-1 text-2xl font-bold tracking-tight">{value}</p>
    </div>
  );
}

function Dashboard() {
  const [cycles, setCycles] = useState<Cycle[] | null>(null);
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setCycles(loadCycles()); setNow(new Date()); }, []);
  const list = cycles ?? [];
  const groups = groupByFolder(list);
  const totalVolume = list.reduce((a, c) => a + (Number(c.search.volume) || 0), 0);
  const speciesCount = new Set(list.map((c) => c.search.species)).size;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-ocean p-4 text-primary-foreground">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm opacity-90">Your farm cycles and feeding plan at a glance.</p>
        <Link to="/calculator" className="mt-3 inline-flex h-11 items-center gap-2 rounded-lg bg-card px-4 text-sm font-semibold text-primary">
          <Plus className="size-4" />New recommendation
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Stat icon={<Layers className="size-4" />} label="Farm cycles" value={String(list.length)} />
        <Stat icon={<Folder className="size-4" />} label="Folders" value={String(groups.length)} />
        <Stat icon={<Droplets className="size-4" />} label="Water volume" value={fmtRange({ min: totalVolume, max: totalVolume }, "m³")} />
        <Stat icon={<Fish className="size-4" />} label="Species" value={String(speciesCount)} />
      </div>

      <section className="rounded-2xl border bg-card p-4 shadow-xs">
        <h2 className="mb-1 flex items-center gap-2 font-semibold text-primary"><Utensils className="size-5" />Feeding today</h2>
        {cycles !== null && list.length === 0 && (
          <p className="py-3 text-sm text-muted-foreground">
            No farm cycles yet. <Link to="/calculator" className="font-medium text-primary underline">Get a recommendation</Link> and save it to see its feeding plan here.
          </p>
        )}
        <ul className="divide-y">
          {list.map((c) => {
            const f = feedingFor(c);
            const day = now ? cycleDay(c.startDate, now) : null;
            return (
              <li key={c.id}>
                <Link to="/results" search={c.search} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{c.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {f ? `${f.species} · ${f.stage}` : "Unknown species"} · {day ? `day ${day}` : `starts ${c.startDate}`}
                    </p>
                    {f && (
                      <p className="mt-1 text-sm">
                        {f.feed.feedType}
                        <span className="block text-xs text-muted-foreground">
                          {fmtRange(f.feed.frequency.optimal, "meals/day")} · {fmtRange(f.feed.rate.optimal, "% body weight/day")} · protein {fmtRange(f.feed.protein.optimal, "%")}
                        </span>
                      </p>
                    )}
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {groups.length > 0 && (
        <section className="rounded-2xl border bg-card p-4 shadow-xs">
          <h2 className="mb-2 flex items-center gap-2 font-semibold text-primary"><Folder className="size-5" />Folders</h2>
          <ul className="divide-y text-sm">
            {groups.map(([folder, items]) => (
              <li key={folder} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 py-2">
                <span className="truncate font-medium">{folder}</span>
                <span className="text-muted-foreground">{items.length} {items.length === 1 ? "cycle" : "cycles"}</span>
              </li>
            ))}
          </ul>
          <Link to="/cycles" className="mt-2 inline-block text-sm font-medium text-primary underline">Manage saved cycles</Link>
        </section>
      )}
    </div>
  );
}
