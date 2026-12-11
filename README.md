# Finwise Farm Compass

Build AquaWise, a mobile-first aquaculture decision-support web app (React, Tailwind, no backend, no auth). Blue/green theme.



SCREENS: (1) Input form, (2) Results dashboard with recommendation cards, (3) "About & assumptions" page.



INPUTS (validated, no negatives, depth > 0): species (dropdown: Nile tilapia, African catfish, common carp, rohu, milkfish), life stage (fry, fingerling, juvenile, grow-out, broodstock), culture system (pond, tank, cage, biofloc), length, width, water depth (m) or area/volume, farming purpose.



CALCULATIONS:

- Volume (m³) = L × W × depth; pond density in fish/m² = density(fish/m³) × depth

- Stocking capacity = density × volume

- Biomass = capacity × target weight; daily feed (kg) = biomass × feeding rate %



OUTPUT CARDS: stocking density, capacity, water quality targets (temperature, DO, pH, ammonia, nitrite, salinity), feed type and protein %, feeding frequency, feeding rate (% BW/day), management tips and warnings.



DATA: keep all values in a single speciesData file keyed by species, stage and system. Each entry has {optimal range, tolerance limit, source, confidence}. Show optimal and tolerance ranges separately. If a combination has no verified data, show "No verified guideline, consult a local extension officer" instead of estimating. Cite FAO, WorldFish or peer-reviewed sources in the About page. Disclose that values are general guidelines and vary by region and management.



Keep it simple: no extra features.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c446a7d2-586e-430b-a9b5-5cc9ce86f31f).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
