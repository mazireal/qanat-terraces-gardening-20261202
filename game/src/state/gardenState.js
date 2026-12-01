// Garden state: twelve beds on three terraces, the qanat tank, the seed
// pouch and harvest basket, and the year's running tallies.

import { CROP_ORDER } from '../data/crops.js';
import { ORDERS, seasonForDay, weatherForDay } from '../data/seasons.js';

export const BED_COUNT = 12;
export const BEDS_PER_TERRACE = 4;
export const TOOLS = ['plant', 'water', 'harvest', 'compost'];
export const TOOL_LABELS = {
  plant: 'Seed pouch',
  water: 'Watering can',
  harvest: 'Harvest basket',
  compost: 'Compost',
};

export function bedRect(index) {
  const terrace = Math.floor(index / BEDS_PER_TERRACE);
  const col = index % BEDS_PER_TERRACE;
  return {
    x: 26 + col * 198,
    y: 66 + terrace * 158,
    w: 178,
    h: 128,
    terrace,
    col,
  };
}

export function makeBed(index) {
  return {
    id: index,
    cropId: null,
    growth: 0,
    moisture: 55,
    richness: 60,
    health: 100,
    plantedDay: 0,
    pop: 0,
  };
}

function emptyCounts(fill) {
  const counts = {};
  for (const cropId of CROP_ORDER) counts[cropId] = fill[cropId] || 0;
  return counts;
}

export function createGardenState() {
  return {
    phase: 'title',
    day: 1,
    coins: 40,
    tank: 60,
    tankMax: 60,
    tool: 'plant',
    seedChoice: 'mint',
    selectedBed: 0,
    beds: Array.from({ length: BED_COUNT }, (_, i) => makeBed(i)),
    seeds: emptyCounts({ mint: 3, cucumber: 2, eggplant: 1, rice: 2, tea: 1, saffron: 1 }),
    harvest: emptyCounts({}),
    orders: ORDERS.map((order) => ({ ...order, done: false, missed: false })),
    unlocks: { copperCan: false, compostBin: false, festivalStall: false },
    stats: { planted: 0, watered: 0, harvested: 0, earned: 0, withered: 0, ordersDone: 0 },
    log: ['The qanat runs clear. Plant for the season that is coming.'],
    soundOn: true,
    shotFrozen: false,
    marketOpen: false,
  };
}

export function currentSeason(state) {
  return seasonForDay(state.day);
}

export function currentWeather(state) {
  return weatherForDay(state.day);
}

export function addLog(state, message) {
  state.log.unshift(message);
  if (state.log.length > 5) state.log.length = 5;
}

export function waterCost(state) {
  return state.unlocks.copperCan ? 7 : 10;
}

export function compostCost(state) {
  return state.unlocks.compostBin ? 0 : 4;
}

export function compostGain(state) {
  return state.unlocks.compostBin ? 45 : 30;
}
