import { describe, expect, it } from "vitest";
import { checkReading, computeResults, cycleDay, dailyFeedKg, volumeFromDims } from "../lib/calc";

describe("AquaWise calculations", () => {
  it("volume = L × W × depth", () => {
    expect(volumeFromDims(10, 5, 1.2)).toBeCloseTo(60);
  });
  it("capacity = density × volume, pond fish/m² = density × depth", () => {
    const r = computeResults({ species: "nile_tilapia", stage: "growout", system: "pond", purpose: "commercial", volume: 100, depth: 2 });
    // tilapia grow-out pond density 1–3 fish/m³
    expect(r.stocking?.capacity).toEqual({ min: 100, max: 300 });
    expect(r.stocking?.perM2).toEqual({ min: 2, max: 6 });
    expect(r.stocking).not.toHaveProperty("biomass");
  });
  it("daily feed = fish × average weight × feeding rate", () => {
    // 300 fish × 400 g = 120 kg; 1.5–3 % BW/day
    const f = dailyFeedKg(300, 400, { min: 1.5, max: 3 });
    expect(f.min).toBeCloseTo(1.8);
    expect(f.max).toBeCloseTo(3.6);
  });
  it("feeding plan covers every life stage of the species", () => {
    const r = computeResults({ species: "nile_tilapia", stage: "fry", system: "pond", purpose: "commercial", volume: 10, depth: 1 });
    expect(r.feedByStage.map((x) => x.stage)).toEqual(["fry", "fingerling", "juvenile", "growout", "broodstock"]);
    expect(r.feed.rate.optimal).toEqual({ min: 10, max: 20 });
    expect(r.feedByStage[3]?.feed.rate.optimal).toEqual({ min: 1.5, max: 3 });
  });
  it("cycle day counts from the start date", () => {
    expect(cycleDay("2026-12-01", new Date("2026-12-16T10:00:00"))).toBe(16);
    expect(cycleDay("2026-12-20", new Date("2026-12-16T10:00:00"))).toBeNull();
  });
  it("no verified data returns no stocking estimate", () => {
    const r = computeResults({ species: "rohu", stage: "growout", system: "biofloc", purpose: "commercial", volume: 50, depth: 1 });
    expect(r.stocking).toBeNull();
  });
  it("water reading is good inside optimal, caution inside tolerance, danger beyond it", () => {
    const { water } = computeResults({ species: "nile_tilapia", stage: "growout", system: "pond", purpose: "commercial", volume: 100, depth: 2 });
    // temperature optimal 25–30, tolerance 12–40
    expect(checkReading(28, water.temperature)).toBe("good");
    expect(checkReading(35, water.temperature)).toBe("caution");
    expect(checkReading(45, water.temperature)).toBe("danger");
    // dissolved oxygen optimal ≥ 5, tolerance ≥ 3
    expect(checkReading(4, water.dissolvedOxygen)).toBe("caution");
    expect(checkReading(2, water.dissolvedOxygen)).toBe("danger");
    // ammonia optimal ≤ 0.05, tolerance ≤ 0.2
    expect(checkReading(0.1, water.ammonia)).toBe("caution");
  });
});
