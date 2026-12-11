import { describe, expect, it } from "vitest";
import { computeResults, volumeFromDims } from "../lib/calc";

describe("AquaWise calculations", () => {
  it("volume = L × W × depth", () => {
    expect(volumeFromDims(10, 5, 1.2)).toBeCloseTo(60);
  });
  it("capacity = density × volume, pond fish/m² = density × depth, feed = biomass × rate", () => {
    const r = computeResults({ species: "nile_tilapia", stage: "growout", system: "pond", purpose: "commercial", volume: 100, depth: 2 });
    // tilapia grow-out pond density 1–3 fish/m³, 400 g, 1.5–3 %BW
    expect(r.stocking?.capacity).toEqual({ min: 100, max: 300 });
    expect(r.stocking?.perM2).toEqual({ min: 2, max: 6 });
    expect(r.stocking?.biomass.min).toBeCloseTo(40);
    expect(r.stocking?.dailyFeed.min).toBeCloseTo(0.6);
    expect(r.stocking?.dailyFeed.max).toBeCloseTo(3.6);
  });
  it("no verified data returns no stocking estimate", () => {
    const r = computeResults({ species: "rohu", stage: "growout", system: "biofloc", purpose: "commercial", volume: 50, depth: 1 });
    expect(r.stocking).toBeNull();
  });
});
