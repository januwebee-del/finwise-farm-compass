export interface Cycle {
  id: string;
  name: string;
  folder: string;
  startDate: string;
  savedAt: string;
  search: { species: string; stage: string; system: string; purpose: string; volume: number; depth: number };
}
const KEY = "aquawise.cycles";
export function loadCycles(): Cycle[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Cycle[]; } catch { return []; }
}
export function saveCycles(c: Cycle[]) { localStorage.setItem(KEY, JSON.stringify(c)); }
export function addCycle(c: Omit<Cycle, "id" | "savedAt">) {
  const all = loadCycles();
  all.unshift({ ...c, id: crypto.randomUUID(), savedAt: new Date().toISOString() });
  saveCycles(all);
}
export function deleteCycle(id: string) { saveCycles(loadCycles().filter((c) => c.id !== id)); }
export function groupByFolder(c: Cycle[]): [string, Cycle[]][] {
  const m = new Map<string, Cycle[]>();
  for (const x of c) { const f = x.folder.trim() || "Unsorted"; m.set(f, [...(m.get(f) ?? []), x]); }
  return [...m.entries()].sort(([a], [b]) => a.localeCompare(b));
}
