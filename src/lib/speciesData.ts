// Single source of all biological guideline values used by AquaWise.
// Every entry: { optimal, tolerance, source, confidence }. `null` = no verified guideline.
// Values are general guidelines compiled from the sources in SOURCES; they vary by region and management.

export const SPECIES = ["nile_tilapia", "african_catfish", "common_carp", "rohu", "milkfish"] as const;
export const STAGES = ["fry", "fingerling", "juvenile", "growout", "broodstock"] as const;
export const SYSTEMS = ["pond", "tank", "cage", "biofloc"] as const;
export const PURPOSES = ["household", "commercial", "hatchery", "research"] as const;

export type Species = (typeof SPECIES)[number];
export type Stage = (typeof STAGES)[number];
export type System = (typeof SYSTEMS)[number];
export type Purpose = (typeof PURPOSES)[number];
export type Confidence = "high" | "medium" | "low";

export interface Range {
  min?: number;
  max?: number;
}
export interface Guideline {
  optimal: Range;
  tolerance: Range;
  source: SourceKey;
  confidence: Confidence;
}
export interface FeedGuideline {
  feedType: string;
  protein: Guideline; // % crude protein
  frequency: Guideline; // meals per day
  rate: Guideline; // % body weight per day
  targetWeight: Guideline; // g per fish at end of stage
}
export interface WaterQuality {
  temperature: Guideline; // °C
  dissolvedOxygen: Guideline; // mg/L
  pH: Guideline;
  ammonia: Guideline; // mg/L un-ionised NH3
  nitrite: Guideline; // mg/L NO2-
  salinity: Guideline; // ppt
}
export interface SpeciesEntry {
  water: WaterQuality;
  stages: Record<Stage, { feed: FeedGuideline; density: Record<System, Guideline | null> }>;
}

export const LABELS = {
  species: {
    nile_tilapia: "Nile tilapia (Oreochromis niloticus)",
    african_catfish: "African catfish (Clarias gariepinus)",
    common_carp: "Common carp (Cyprinus carpio)",
    rohu: "Rohu (Labeo rohita)",
    milkfish: "Milkfish (Chanos chanos)",
  } satisfies Record<Species, string>,
  stage: {
    fry: "Fry",
    fingerling: "Fingerling",
    juvenile: "Juvenile",
    growout: "Grow-out",
    broodstock: "Broodstock",
  } satisfies Record<Stage, string>,
  system: { pond: "Pond", tank: "Tank", cage: "Cage", biofloc: "Biofloc" } satisfies Record<System, string>,
  purpose: {
    household: "Household / subsistence",
    commercial: "Commercial grow-out",
    hatchery: "Seed production / hatchery",
    research: "Research / demonstration",
  } satisfies Record<Purpose, string>,
};

export const SOURCES = {
  fao_tilapia: {
    short: "FAO CASIP – Oreochromis niloticus",
    full: "FAO. Cultured Aquatic Species Information Programme: Oreochromis niloticus. FAO Fisheries and Aquaculture Division, Rome.",
    url: "https://www.fao.org/fishery/en/culturedspecies/oreochromis_niloticus",
  },
  elsayed: {
    short: "El-Sayed (2020), Tilapia Culture",
    full: "El-Sayed, A.-F. M. (2020). Tilapia Culture, 2nd ed. Academic Press / Elsevier.",
  },
  worldfish_gift: {
    short: "WorldFish – GIFT tilapia manuals",
    full: "WorldFish. Genetically Improved Farmed Tilapia (GIFT) technical manuals and best management practice guides. Penang, Malaysia.",
    url: "https://worldfishcenter.org",
  },
  fao_clarias: {
    short: "FAO CASIP – Clarias gariepinus; De Graaf & Janssen (1996)",
    full: "FAO. Cultured Aquatic Species Information Programme: Clarias gariepinus; and De Graaf, G. & Janssen, H. (1996). Artificial reproduction and pond rearing of the African catfish. FAO Fisheries Technical Paper 362.",
    url: "https://www.fao.org/fishery/en/culturedspecies/clarias_gariepinus",
  },
  fao_carp: {
    short: "FAO CASIP – Cyprinus carpio",
    full: "FAO. Cultured Aquatic Species Information Programme: Cyprinus carpio. FAO Fisheries and Aquaculture Division, Rome.",
    url: "https://www.fao.org/fishery/en/culturedspecies/cyprinus_carpio",
  },
  fao_rohu: {
    short: "FAO CASIP – Labeo rohita",
    full: "FAO. Cultured Aquatic Species Information Programme: Labeo rohita. FAO Fisheries and Aquaculture Division, Rome.",
    url: "https://www.fao.org/fishery/en/culturedspecies/labeo_rohita",
  },
  fao_milkfish: {
    short: "FAO CASIP – Chanos chanos; Bagarinao (1991)",
    full: "FAO. Cultured Aquatic Species Information Programme: Chanos chanos; and Bagarinao, T. (1991). Biology of Milkfish (Chanos chanos Forsskål). SEAFDEC Aquaculture Department, Iloilo.",
    url: "https://www.fao.org/fishery/en/culturedspecies/chanos_chanos",
  },
  boyd: {
    short: "Boyd & Tucker (1998), Pond Aquaculture Water Quality Management",
    full: "Boyd, C. E. & Tucker, C. S. (1998). Pond Aquaculture Water Quality Management. Kluwer Academic Publishers, Boston.",
  },
  avnimelech: {
    short: "Avnimelech (2015), Biofloc Technology",
    full: "Avnimelech, Y. (2015). Biofloc Technology – A Practical Guide Book, 3rd ed. World Aquaculture Society, Baton Rouge.",
  },
  nrc: {
    short: "NRC (2011), Nutrient Requirements of Fish and Shrimp",
    full: "National Research Council (2011). Nutrient Requirements of Fish and Shrimp. National Academies Press, Washington DC.",
  },
} as const;
export type SourceKey = keyof typeof SOURCES;

// --- compact builders ---
const g = (
  optimal: Range,
  tolerance: Range,
  source: SourceKey,
  confidence: Confidence,
): Guideline => ({ optimal, tolerance, source, confidence });
const r = (min?: number, max?: number): Range => ({
  ...(min !== undefined ? { min } : {}),
  ...(max !== undefined ? { max } : {}),
});
/** Density in fish/m³: optimal min–max, tolerance = upper limit with good aeration/exchange. */
const dn = (a: number, b: number, tolMax: number, s: SourceKey, c: Confidence) =>
  g(r(a, b), r(undefined, tolMax), s, c);
const feed = (
  feedType: string,
  p: [number, number],
  f: [number, number],
  rate: [number, number],
  wt: number,
  s: SourceKey,
  c: Confidence,
): FeedGuideline => ({
  feedType,
  protein: g(r(p[0], p[1]), r(p[0] - 5, p[1] + 5), s, c),
  frequency: g(r(f[0], f[1]), r(1, f[1] + 2), s, c),
  rate: g(r(rate[0], rate[1]), r(undefined, rate[1] * 1.25), s, c),
  targetWeight: g(r(wt, wt), r(wt, wt), s, c),
});

export const speciesData: Record<Species, SpeciesEntry> = {
  nile_tilapia: {
    water: {
      temperature: g(r(25, 30), r(12, 40), "fao_tilapia", "high"),
      dissolvedOxygen: g(r(5), r(3), "elsayed", "high"),
      pH: g(r(6.5, 8.5), r(5, 10), "elsayed", "high"),
      ammonia: g(r(undefined, 0.05), r(undefined, 0.2), "boyd", "medium"),
      nitrite: g(r(undefined, 0.1), r(undefined, 0.5), "boyd", "medium"),
      salinity: g(r(0, 15), r(0, 25), "elsayed", "medium"),
    },
    stages: {
      fry: {
        feed: feed("Fine powder / crumble starter (≤0.5 mm)", [40, 45], [6, 8], [10, 20], 1, "elsayed", "high"),
        density: { pond: dn(20, 50, 100, "worldfish_gift", "medium"), tank: dn(50, 100, 200, "elsayed", "medium"), cage: null, biofloc: dn(50, 150, 200, "avnimelech", "low") },
      },
      fingerling: {
        feed: feed("Crumble / 1 mm starter pellet", [35, 40], [4, 6], [6, 10], 10, "elsayed", "high"),
        density: { pond: dn(5, 10, 20, "worldfish_gift", "medium"), tank: dn(30, 60, 100, "elsayed", "medium"), cage: dn(50, 100, 200, "elsayed", "medium"), biofloc: dn(30, 60, 100, "avnimelech", "medium") },
      },
      juvenile: {
        feed: feed("2 mm floating pellet", [30, 35], [3, 4], [3, 5], 50, "elsayed", "high"),
        density: { pond: dn(3, 5, 10, "worldfish_gift", "medium"), tank: dn(20, 40, 60, "elsayed", "medium"), cage: dn(30, 60, 100, "elsayed", "medium"), biofloc: dn(20, 40, 60, "avnimelech", "medium") },
      },
      growout: {
        feed: feed("3–4 mm floating pellet", [25, 30], [2, 3], [1.5, 3], 400, "fao_tilapia", "high"),
        density: { pond: dn(1, 3, 5, "fao_tilapia", "high"), tank: dn(10, 25, 50, "elsayed", "medium"), cage: dn(25, 50, 80, "fao_tilapia", "medium"), biofloc: dn(10, 30, 50, "avnimelech", "medium") },
      },
      broodstock: {
        feed: feed("Broodstock pellet (vitamin-enriched)", [30, 35], [2, 2], [1, 2], 500, "elsayed", "medium"),
        density: { pond: dn(0.3, 0.5, 1, "worldfish_gift", "medium"), tank: dn(2, 4, 6, "elsayed", "low"), cage: null, biofloc: null },
      },
    },
  },
  african_catfish: {
    water: {
      temperature: g(r(26, 30), r(8, 35), "fao_clarias", "high"),
      dissolvedOxygen: g(r(4), r(1), "fao_clarias", "medium"),
      pH: g(r(6.5, 8), r(5.5, 9), "fao_clarias", "medium"),
      ammonia: g(r(undefined, 0.05), r(undefined, 0.5), "boyd", "medium"),
      nitrite: g(r(undefined, 0.5), r(undefined, 1.5), "boyd", "low"),
      salinity: g(r(0, 5), r(0, 10), "fao_clarias", "medium"),
    },
    stages: {
      fry: {
        feed: feed("Artemia / fine starter powder", [45, 50], [6, 8], [10, 15], 1, "fao_clarias", "high"),
        density: { pond: dn(50, 100, 150, "fao_clarias", "medium"), tank: dn(200, 500, 1000, "fao_clarias", "medium"), cage: null, biofloc: null },
      },
      fingerling: {
        feed: feed("Sinking/floating crumble 1–1.5 mm", [40, 45], [4, 6], [5, 8], 10, "fao_clarias", "high"),
        density: { pond: dn(10, 20, 50, "fao_clarias", "medium"), tank: dn(100, 200, 300, "fao_clarias", "medium"), cage: null, biofloc: null },
      },
      juvenile: {
        feed: feed("2–3 mm floating pellet", [38, 42], [3, 4], [3, 5], 100, "fao_clarias", "high"),
        density: { pond: dn(5, 10, 20, "fao_clarias", "medium"), tank: dn(50, 100, 150, "fao_clarias", "medium"), cage: null, biofloc: dn(50, 100, 150, "avnimelech", "low") },
      },
      growout: {
        feed: feed("4–6 mm floating pellet", [30, 35], [2, 2], [1.5, 3], 1000, "fao_clarias", "high"),
        density: { pond: dn(5, 10, 15, "fao_clarias", "high"), tank: dn(50, 100, 200, "fao_clarias", "medium"), cage: dn(50, 100, 150, "fao_clarias", "low"), biofloc: dn(50, 100, 150, "avnimelech", "medium") },
      },
      broodstock: {
        feed: feed("Broodstock pellet", [35, 40], [2, 2], [1, 2], 1500, "fao_clarias", "medium"),
        density: { pond: dn(0.5, 1, 2, "fao_clarias", "medium"), tank: dn(3, 5, 10, "fao_clarias", "low"), cage: null, biofloc: null },
      },
    },
  },
  common_carp: {
    water: {
      temperature: g(r(20, 28), r(3, 35), "fao_carp", "high"),
      dissolvedOxygen: g(r(5), r(2), "fao_carp", "high"),
      pH: g(r(6.5, 9), r(5, 10.5), "fao_carp", "medium"),
      ammonia: g(r(undefined, 0.05), r(undefined, 0.2), "boyd", "medium"),
      nitrite: g(r(undefined, 0.1), r(undefined, 0.5), "boyd", "medium"),
      salinity: g(r(0, 5), r(0, 12), "fao_carp", "medium"),
    },
    stages: {
      fry: {
        feed: feed("Fine powder + natural food (zooplankton)", [40, 45], [4, 6], [10, 15], 0.5, "fao_carp", "high"),
        density: { pond: dn(50, 100, 200, "fao_carp", "high"), tank: dn(50, 100, 200, "fao_carp", "low"), cage: null, biofloc: null },
      },
      fingerling: {
        feed: feed("Crumble / 1–2 mm sinking pellet", [30, 35], [3, 4], [5, 8], 20, "fao_carp", "high"),
        density: { pond: dn(5, 10, 20, "fao_carp", "high"), tank: dn(20, 40, 60, "fao_carp", "low"), cage: dn(20, 40, 60, "fao_carp", "low"), biofloc: null },
      },
      juvenile: {
        feed: feed("2–3 mm sinking pellet", [28, 32], [2, 3], [3, 5], 100, "fao_carp", "high"),
        density: { pond: dn(1, 3, 5, "fao_carp", "medium"), tank: dn(10, 20, 30, "fao_carp", "low"), cage: dn(15, 30, 50, "fao_carp", "medium"), biofloc: null },
      },
      growout: {
        feed: feed("3–5 mm sinking/floating pellet", [25, 30], [2, 2], [1.5, 3], 1000, "fao_carp", "high"),
        density: { pond: dn(0.5, 1, 2, "fao_carp", "high"), tank: dn(5, 15, 25, "fao_carp", "low"), cage: dn(15, 30, 50, "fao_carp", "medium"), biofloc: null },
      },
      broodstock: {
        feed: feed("Broodstock pellet", [28, 30], [1, 2], [1, 2], 2000, "fao_carp", "medium"),
        density: { pond: dn(0.1, 0.2, 0.3, "fao_carp", "medium"), tank: null, cage: null, biofloc: null },
      },
    },
  },
  rohu: {
    water: {
      temperature: g(r(25, 32), r(14, 38), "fao_rohu", "high"),
      dissolvedOxygen: g(r(5), r(3), "fao_rohu", "medium"),
      pH: g(r(7, 8.5), r(6, 9.5), "fao_rohu", "medium"),
      ammonia: g(r(undefined, 0.05), r(undefined, 0.2), "boyd", "medium"),
      nitrite: g(r(undefined, 0.1), r(undefined, 0.5), "boyd", "low"),
      salinity: g(r(0, 3), r(0, 8), "fao_rohu", "low"),
    },
    stages: {
      fry: {
        feed: feed("Rice bran + oil cake powder or starter powder", [35, 40], [4, 6], [8, 12], 0.5, "fao_rohu", "medium"),
        density: { pond: dn(50, 100, 200, "fao_rohu", "high"), tank: null, cage: null, biofloc: null },
      },
      fingerling: {
        feed: feed("Crumble / 1–2 mm sinking pellet", [30, 35], [3, 4], [5, 8], 20, "fao_rohu", "medium"),
        density: { pond: dn(5, 10, 15, "fao_rohu", "high"), tank: null, cage: null, biofloc: null },
      },
      juvenile: {
        feed: feed("2–3 mm sinking pellet", [28, 32], [2, 3], [3, 5], 100, "fao_rohu", "medium"),
        density: { pond: dn(1, 2, 3, "fao_rohu", "medium"), tank: null, cage: dn(15, 25, 40, "fao_rohu", "low"), biofloc: null },
      },
      growout: {
        feed: feed("3–4 mm sinking/floating pellet", [25, 30], [2, 2], [1.5, 3], 800, "fao_rohu", "high"),
        density: { pond: dn(0.3, 0.6, 1, "fao_rohu", "high"), tank: null, cage: dn(10, 20, 30, "fao_rohu", "low"), biofloc: null },
      },
      broodstock: {
        feed: feed("Broodstock pellet", [25, 30], [1, 2], [1, 2], 1500, "fao_rohu", "medium"),
        density: { pond: dn(0.1, 0.15, 0.25, "fao_rohu", "medium"), tank: null, cage: null, biofloc: null },
      },
    },
  },
  milkfish: {
    water: {
      temperature: g(r(26, 32), r(12, 40), "fao_milkfish", "high"),
      dissolvedOxygen: g(r(4), r(2), "fao_milkfish", "medium"),
      pH: g(r(7.5, 8.5), r(6.5, 9.5), "fao_milkfish", "medium"),
      ammonia: g(r(undefined, 0.05), r(undefined, 0.2), "boyd", "medium"),
      nitrite: g(r(undefined, 0.1), r(undefined, 0.5), "boyd", "low"),
      salinity: g(r(10, 35), r(0, 60), "fao_milkfish", "high"),
    },
    stages: {
      fry: {
        feed: feed("Natural food (lab-lab) + fine powder", [40, 45], [4, 6], [10, 15], 0.5, "fao_milkfish", "medium"),
        density: { pond: dn(20, 50, 100, "fao_milkfish", "medium"), tank: dn(50, 100, 150, "fao_milkfish", "low"), cage: null, biofloc: null },
      },
      fingerling: {
        feed: feed("Crumble / 1–2 mm pellet + natural food", [30, 35], [3, 4], [5, 8], 10, "fao_milkfish", "medium"),
        density: { pond: dn(2, 5, 10, "fao_milkfish", "medium"), tank: null, cage: null, biofloc: null },
      },
      juvenile: {
        feed: feed("2–3 mm floating pellet", [27, 30], [3, 3], [3, 5], 100, "fao_milkfish", "medium"),
        density: { pond: dn(1, 2, 3, "fao_milkfish", "medium"), tank: null, cage: dn(15, 30, 50, "fao_milkfish", "low"), biofloc: null },
      },
      growout: {
        feed: feed("3–4 mm floating pellet", [24, 28], [2, 3], [2, 4], 350, "fao_milkfish", "high"),
        density: { pond: dn(0.2, 0.5, 2, "fao_milkfish", "high"), tank: null, cage: dn(10, 30, 40, "fao_milkfish", "medium"), biofloc: null },
      },
      broodstock: {
        feed: feed("Broodstock pellet", [36, 40], [2, 2], [1.5, 2], 3000, "fao_milkfish", "medium"),
        density: { pond: null, tank: dn(0.5, 1, 1.5, "fao_milkfish", "low"), cage: dn(0.5, 1, 1.5, "fao_milkfish", "medium"), biofloc: null },
      },
    },
  },
};

export const SYSTEM_TIPS: Record<System, string[]> = {
  pond: [
    "Lime and fertilise the pond before stocking to stabilise pH and grow natural food.",
    "Check dissolved oxygen at dawn – it is lowest just before sunrise.",
    "Keep water transparency (Secchi disc) around 30–40 cm.",
  ],
  tank: [
    "Provide continuous aeration and regular water exchange or filtration.",
    "Remove uneaten feed and waste daily to control ammonia.",
  ],
  cage: [
    "Site cages where water current is steady and depth below the net is at least 1–2 m.",
    "Inspect nets weekly for holes and fouling.",
  ],
  biofloc: [
    "Aerate 24 hours a day – an aerator failure can kill stock within hours.",
    "Keep a carbon-to-nitrogen ratio of about 15:1 and monitor floc volume (Imhoff cone).",
  ],
};

export const PURPOSE_TIPS: Record<Purpose, string> = {
  household: "Start at the lower end of the density range – it reduces risk and feed cost.",
  commercial: "Keep weekly feed and growth records and sample-weigh fish every 2–4 weeks to adjust feed.",
  hatchery: "Source broodstock from certified, genetically improved strains and keep records of each batch.",
  research: "Replicate treatments and log water quality daily so results are comparable.",
};
