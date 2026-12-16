import { useState } from "react";
import { dailyFeedKg } from "@/lib/calc";
import { fmtRange } from "@/lib/format";
import type { Range } from "@/lib/speciesData";

const cls = "h-11 w-full rounded-lg border border-input bg-card px-3 text-base outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40";

/** Daily feed from the farmer's own fish count and sampled average weight. */
export function FeedCalculator({ rate, frequency }: { rate: Range; frequency: Range }) {
  const [fish, setFish] = useState("");
  const [weight, setWeight] = useState("");
  const f = Number(fish), w = Number(weight);
  const ok = fish.trim() !== "" && weight.trim() !== "" && f > 0 && w > 0;
  const daily = ok ? dailyFeedKg(f, w, rate) : null;
  const meals = frequency.max ?? frequency.min;
  return (
    <div className="mt-3 rounded-xl bg-secondary p-3">
      <p className="text-sm font-semibold">Daily feed for your fish</p>
      <div className="mt-2 grid grid-cols-2 gap-3">
        <div><label htmlFor="ffish" className="mb-1 block text-xs font-medium">Number of fish</label><input id="ffish" type="number" inputMode="numeric" min="0" step="1" value={fish} onChange={(e) => setFish(e.target.value)} className={cls} /></div>
        <div><label htmlFor="fweight" className="mb-1 block text-xs font-medium">Average weight (g)</label><input id="fweight" type="number" inputMode="decimal" min="0" step="any" value={weight} onChange={(e) => setWeight(e.target.value)} className={cls} /></div>
      </div>
      {daily ? (
        <p className="mt-3 text-sm" role="status">
          Feed <b className="text-base">{fmtRange(daily, "kg/day")}</b>
          {meals !== undefined && daily.min !== undefined && daily.max !== undefined && (
            <>, about <b>{fmtRange({ min: daily.min / meals, max: daily.max / meals }, "kg")}</b> per meal at {meals} meals a day</>
          )}.
        </p>
      ) : (
        <p className="mt-3 text-xs text-secondary-foreground/70">Enter how many fish you have and their average weight from a sample to see the daily amount.</p>
      )}
    </div>
  );
}
