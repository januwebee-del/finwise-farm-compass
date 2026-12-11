import { speciesData, type Guideline, type Purpose, type Range, type Species, type Stage, type System } from "./speciesData";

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

export function computeResults(input: FarmInput) {
  const entry = speciesData[input.species];
  const stage = entry.stages[input.stage];
  const density: Guideline | null = stage.density[input.system];
  const feed = stage.feed;

  let stocking = null;
  if (density) {
    const capacity = mul(density.optimal, input.volume); // fish
    const capacityMax = mul(density.tolerance, input.volume);
    const weightKg = (feed.targetWeight.optimal.min ?? 0) / 1000;
    const biomass = mul(capacity, weightKg); // kg
    const rate = feed.rate.optimal;
    const dailyFeed: Range = {
      ...(biomass.min !== undefined && rate.min !== undefined ? { min: (biomass.min * rate.min) / 100 } : {}),
      ...(biomass.max !== undefined && rate.max !== undefined ? { max: (biomass.max * rate.max) / 100 } : {}),
    };
    stocking = {
      density,
      perM2: input.system === "pond" ? mul(density.optimal, input.depth) : null,
      perM2Tolerance: input.system === "pond" ? mul(density.tolerance, input.depth) : null,
      capacity,
      capacityMax,
      biomass,
      dailyFeed,
    };
  }
  return { water: entry.water, feed, stocking };
}
