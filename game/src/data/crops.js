// The six crops of the qanat terraces: each pays on its own schedule,
// drinks its own amount, and favours its own season.

export const CROPS = {
  mint: {
    id: 'mint',
    name: 'Mint Patch',
    days: 2,
    minMoisture: 25,
    thirst: 0.8,
    drain: 6,
    yieldUnits: 1,
    seedPrice: 2,
    basePrice: 6,
    tender: false,
    perennial: false,
    colour: '#4e9b47',
    seasons: { Spring: 1.3, Summer: 1.1, Autumn: 0.9, Winter: 0.6 },
    demand: { Spring: 1.0, Summer: 1.0, Autumn: 1.0, Winter: 1.3 },
    blurb: 'Fast coin; winter pantry pays extra.',
  },
  cucumber: {
    id: 'cucumber',
    name: 'Cucumber Vine',
    days: 3,
    minMoisture: 45,
    thirst: 1.2,
    drain: 8,
    yieldUnits: 1,
    seedPrice: 3,
    basePrice: 10,
    tender: true,
    perennial: false,
    colour: '#7fb069',
    seasons: { Spring: 1.0, Summer: 1.4, Autumn: 0.8, Winter: 0.4 },
    demand: { Spring: 1.0, Summer: 1.25, Autumn: 1.0, Winter: 1.0 },
    blurb: 'Summer climber; thirsty and frost-tender.',
  },
  eggplant: {
    id: 'eggplant',
    name: 'Eggplant',
    days: 4,
    minMoisture: 35,
    thirst: 1.0,
    drain: 9,
    yieldUnits: 1,
    seedPrice: 4,
    basePrice: 16,
    tender: true,
    perennial: false,
    colour: '#7d5ba6',
    seasons: { Spring: 0.9, Summer: 1.3, Autumn: 1.1, Winter: 0.4 },
    demand: { Spring: 1.0, Summer: 1.0, Autumn: 1.25, Winter: 1.1 },
    blurb: 'Glossy autumn fruit; hates frost.',
  },
  rice: {
    id: 'rice',
    name: 'Rice Seedling',
    days: 5,
    minMoisture: 60,
    thirst: 1.5,
    drain: 10,
    yieldUnits: 2,
    seedPrice: 5,
    basePrice: 13,
    tender: true,
    perennial: false,
    colour: '#c9b458',
    seasons: { Spring: 1.0, Summer: 1.4, Autumn: 0.9, Winter: 0.3 },
    demand: { Spring: 1.0, Summer: 1.3, Autumn: 1.0, Winter: 1.0 },
    blurb: 'Two sheaves a bed, but only in wet soil.',
  },
  tea: {
    id: 'tea',
    name: 'Tea Shrub',
    days: 5,
    minMoisture: 35,
    thirst: 0.9,
    drain: 5,
    yieldUnits: 1,
    seedPrice: 6,
    basePrice: 20,
    tender: false,
    perennial: true,
    regrowDays: 3,
    colour: '#2e6f4e',
    seasons: { Spring: 1.4, Summer: 1.1, Autumn: 1.0, Winter: 0.7 },
    demand: { Spring: 1.4, Summer: 1.0, Autumn: 1.0, Winter: 1.0 },
    blurb: 'Pick it, and it leafs again in three days.',
  },
  saffron: {
    id: 'saffron',
    name: 'Saffron Crocus',
    days: 7,
    minMoisture: 20,
    thirst: 0.6,
    drain: 7,
    yieldUnits: 1,
    seedPrice: 12,
    basePrice: 30,
    tender: false,
    perennial: false,
    colour: '#9b5de5',
    seasons: { Spring: 0.8, Summer: 0.9, Autumn: 1.5, Winter: 0.8 },
    demand: { Spring: 1.0, Summer: 1.0, Autumn: 2.0, Winter: 1.2 },
    blurb: 'Seven slow days; the autumn festival pays double.',
  },
};

export const CROP_ORDER = ['mint', 'cucumber', 'eggplant', 'rice', 'tea', 'saffron'];

export const STAGE_NAMES = ['Seed', 'Sprout', 'Leafy', 'Budding', 'Mature'];

export function cropStage(crop, growth) {
  const share = growth / crop.days;
  if (share >= 1) return 4;
  if (share >= 0.7) return 3;
  if (share >= 0.4) return 2;
  if (share >= 0.12) return 1;
  return 0;
}

export function growthShare(crop, growth) {
  return Math.min(1, growth / crop.days);
}
