import { createFileRoute } from "@tanstack/react-router";
import { SOURCES } from "@/lib/speciesData";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About & assumptions — AquaWise" },
      { name: "description", content: "How AquaWise calculates its recommendations, its assumptions and the FAO, WorldFish and peer-reviewed sources behind them." },
      { property: "og:title", content: "About & assumptions — AquaWise" },
      { property: "og:description", content: "Formulas, assumptions and sources behind AquaWise guidelines." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

function About() {
  return (
    <article className="space-y-5 text-sm leading-relaxed">
      <h1 className="text-2xl font-bold tracking-tight">About & assumptions</h1>
      <p className="rounded-xl bg-warning p-3 text-warning-foreground">
        All values are <b>general guidelines</b>. Optimal conditions vary by region, climate, strain, water source and management. Always confirm with a local extension officer before making stocking or investment decisions.
      </p>
      <section className="rounded-2xl border bg-card p-4">
        <h2 className="mb-2 font-semibold text-primary">How results are calculated</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Volume (m³) = length × width × water depth (or area × depth)</li>
          <li>Pond density (fish/m²) = density (fish/m³) × depth</li>
          <li>Stocking capacity (fish) = density × volume</li>
          <li>Daily feed (kg) = number of fish × average fish weight you enter × feeding rate (% body weight/day)</li>
          <li>Water reading check: <b>Good</b> = inside the optimal range; <b>Caution</b> = outside optimal but within the tolerance limit; <b>Danger</b> = beyond the tolerance limit</li>
          <li>Feed per meal = daily feed ÷ meals per day</li>
        </ul>
      </section>
      <section className="rounded-2xl border bg-card p-4">
        <h2 className="mb-2 font-semibold text-primary">Assumptions</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li><b>Optimal</b> ranges give good growth and survival; <b>tolerance limits</b> are survivable only for short periods or with strong aeration and water exchange.</li>
          <li>Water quality targets apply to the species across all life stages; ammonia refers to un-ionised NH₃.</li>
          <li>Densities assume monoculture with formulated feed. Polyculture (e.g. rohu with other carps) needs lower individual densities.</li>
          <li>Feeding recommendations follow the life stage: young fish get finer, higher-protein feed more often; rates fall as fish grow. Sample-weigh your fish to keep the daily amount accurate.</li>
          <li>Each value shows a confidence level: high (consistent across major sources), medium (one major source or regional variation), low (limited trials).</li>
          <li>Where no verified data exists for a combination, AquaWise does not estimate and advises consulting an extension officer.</li>
        </ul>
      </section>
      <section className="rounded-2xl border bg-card p-4">
        <h2 className="mb-2 font-semibold text-primary">Sources</h2>
        <ol className="list-decimal space-y-2 pl-5">
          {Object.values(SOURCES).map((s) => (
            <li key={s.full}>{s.full}{"url" in s && <> <a href={s.url} target="_blank" rel="noreferrer" className="text-primary underline">Link</a></>}</li>
          ))}
        </ol>
      </section>
    </article>
  );
}
