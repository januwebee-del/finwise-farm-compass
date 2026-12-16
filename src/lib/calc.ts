import { STAGES, speciesData, type Guideline, type Purpose, type Range, type Species, type Stage, type System } from "./speciesData";

export interface FarmInput {
  species: Species;
  stage: Stage;
  system: System;
  purpose: Purpose;
  volume: number; // m³
  depth: number; // m
}

export const volumeFromDims = (l: number, w: number, d: number) => l * w * d;

const mul = (rg: Range, k: number): Range => ({
  ...(rg.min !== undefined ? { min: rg.min * k } : {}),
  ...(rg.max !== undefined ? { max: rg.max * k } : {}),
});

/** Daily feed (kg/day) = fish × average weight (g) ÷ 1000 × feeding rate (% body weight/day) ÷ 100. */
export function dailyFeedKg(fishCount: number, avgWeightG: number, rate: Range): Range {
  const biomassKg = (fishCount * avgWeightG) / 1000;
  return mul(rate, biomassKg / 100);
}

/** Whole days since a YYYY-MM-DD start date (day 1 = start day); null if not started or invalid. */
export function cycleDay(startDate: string, now: Date): number | null {
  const start = new Date(`${startDate}T00:00:00`);
  if (Number.isNaN(start.getTime())) return null;
  const d = Math.floor((now.getTime() - start.getTime()) / 86_400_000) + 1;
  return d >= 1 ? d : null;
}

export type ReadingStatus = "good" | "caution" | "danger";
const within = (v: number, rg: Range) => (rg.min === undefined || v >= rg.min) && (rg.max === undefined || v <= rg.max);
/** Good = inside the optimal range; caution = outside optimal but inside the tolerance limit; danger = beyond the tolerance limit. */
export function checkReading(value: number, g: Guideline): ReadingStatus {
  if (within(value, g.optimal)) return "good";
  return within(value, g.tolerance) ? "caution" : "danger";
}

export function computeResults(input: FarmInput) {
  const entry = speciesData[input.species];
  const stage = entry.stages[input.stage];
  const density: Guideline | null = stage.density[input.system];
  const feed = stage.feed;

  let stocking = null;
  if (density) {
    const capacity = mul(density.optimal, input.volume); // fish
    const capacityMax = mul(density.tolerance, input.volume);
    stocking = {
      density,
      perM2: input.system === "pond" ? mul(density.optimal, input.depth) : null,
      perM2Tolerance: input.system === "pond" ? mul(density.tolerance, input.depth) : null,
      capacity,
      capacityMax,
    };
  }
  const feedByStage = STAGES.map((st) => ({ stage: st, feed: entry.stages[st].feed }));
  return { water: entry.water, feed, feedByStage, stocking };
}
