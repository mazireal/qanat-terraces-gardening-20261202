// Staged screenshot scenes: deterministic garden states that prove the
// systems — dense autumn beds for the cover, the title almanac, the
// market at festival time, and the year-end rating.

import { bedRect } from './state/gardenState.js';

function setBed(state, index, cropId, growth, moisture, richness) {
  const bed = state.beds[index];
  bed.cropId = cropId;
  bed.growth = growth;
  bed.moisture = moisture;
  bed.richness = richness;
  bed.health = 100;
  bed.pop = 0;
}

function stageCover(state, particles) {
  state.phase = 'play';
  state.day = 18;
  state.coins = 186;
  state.tank = 34;
  state.tool = 'water';
  state.seedChoice = 'saffron';
  state.selectedBed = 5;
  state.unlocks.copperCan = true;
  state.unlocks.compostBin = true;
  state.seeds = { mint: 2, cucumber: 1, eggplant: 2, rice: 1, tea: 0, saffron: 2 };
  state.harvest = { mint: 1, cucumber: 0, eggplant: 1, rice: 2, tea: 1, saffron: 1 };
  state.orders[0].done = true;
  state.orders[1].done = true;
  state.stats = { planted: 21, watered: 34, harvested: 17, earned: 310, withered: 1, ordersDone: 2 };
  setBed(state, 0, 'tea', 5, 58, 72);
  setBed(state, 1, 'mint', 1.1, 44, 66);
  setBed(state, 2, 'rice', 5, 78, 58);
  setBed(state, 3, 'cucumber', 3, 52, 61);
  setBed(state, 4, 'saffron', 5.6, 40, 80);
  setBed(state, 5, 'saffron', 7, 46, 84);
  setBed(state, 6, 'eggplant', 2.4, 50, 69);
  setBed(state, 7, 'tea', 3.4, 62, 74);
  setBed(state, 8, 'saffron', 7, 42, 81);
  setBed(state, 9, 'rice', 3.2, 70, 55);
  setBed(state, 10, 'mint', 2, 48, 63);
  setBed(state, 11, null, 0, 66, 88);
  state.log = [
    'Saffron bed 6 is ready for the festival.',
    'The copper can sips less tank water.',
    'Rice loves the wet lower terrace.',
    'Day 18 — Autumn, sun.',
  ];
  const rect = bedRect(5);
  particles.spawnWater(rect.x + rect.w / 2, rect.y + 78, 22);
  particles.spawnSparkle(rect.x + rect.w / 2, rect.y + 52, '#f7d774', 10);
}

function stageTitle(state) {
  state.phase = 'title';
  state.day = 1;
  setBed(state, 0, 'mint', 0.5, 55, 60);
  setBed(state, 5, 'tea', 1.2, 58, 64);
  setBed(state, 10, 'rice', 0.3, 62, 57);
}

function stageMarket(state) {
  stageCover(state, { spawnWater() {}, spawnSparkle() {} });
  state.day = 19;
  state.marketOpen = true;
  state.harvest = { mint: 3, cucumber: 2, eggplant: 2, rice: 4, tea: 2, saffron: 2 };
  state.log = ['Festival prices hold until day 21.', 'Two saffron in the basket.'];
}

function stageYearEnd(state) {
  stageCover(state, { spawnWater() {}, spawnSparkle() {} });
  state.phase = 'yearend';
  state.day = 29;
  state.coins = 342;
  state.orders[2].done = true;
  state.orders[3].done = true;
  state.stats = { planted: 34, watered: 52, harvested: 41, earned: 688, withered: 2, ordersDone: 4 };
  state.log = ['The garden year ends. The terraces rest.'];
}

export function applyShot(state, particles, name) {
  state.shotFrozen = true;
  if (name === 'cover') stageCover(state, particles);
  else if (name === 'title') stageTitle(state);
  else if (name === 'market') stageMarket(state);
  else if (name === 'yearend') stageYearEnd(state);
  window.__shotReady = true;
}
