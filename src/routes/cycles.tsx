import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Folder, Trash2 } from "lucide-react";
import { deleteCycle, groupByFolder, loadCycles, type Cycle } from "@/lib/cycles";
import { LABELS } from "@/lib/speciesData";

export const Route = createFileRoute("/cycles")({
  head: () => ({ meta: [{ title: "Saved farm cycles — AquaWise" }, { name: "description", content: "Your saved farm cycles, grouped by folder." }] }),
  component: Cycles,
});

function Cycles() {
  const [cycles, setCycles] = useState<Cycle[]>([]);
  useEffect(() => setCycles(loadCycles()), []);
  const groups = groupByFolder(cycles);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Saved farm cycles</h1>
      {groups.length === 0 && <p className="rounded-2xl border bg-card p-6 text-center text-sm text-muted-foreground">No saved cycles yet. <Link to="/calculator" className="font-medium text-primary underline">Open the calculator</Link>, get recommendations, then tap "Save this cycle".</p>}
      {groups.map(([folder, list]) => (
        <section key={folder} className="rounded-2xl border bg-card p-4 shadow-xs">
          <h2 className="mb-2 flex items-center gap-2 font-semibold text-primary"><Folder className="size-5" />{folder} <span className="text-xs font-normal text-muted-foreground">({list.length})</span></h2>
          <ul className="divide-y">
            {list.map((c) => (
              <li key={c.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-2.5">
                <Link to="/results" search={c.search} className="min-w-0">
                  <p className="truncate font-medium">{c.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {(LABELS.species as Record<string, string>)[c.search.species]?.split(" (")[0]} · {c.search.volume} m³ · started {c.startDate}
                  </p>
                </Link>
                <button aria-label={`Delete ${c.name}`} onClick={() => { deleteCycle(c.id); setCycles(loadCycles()); }} className="shrink-0 rounded-md p-2 text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
