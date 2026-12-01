// The daily rules: planting, watering, composting, harvesting, and the
// overnight growth that carries soil moisture and richness between days.

import { CROPS, cropStage } from '../data/crops.js';
import { WEATHER, seasonForDay, weatherForDay } from '../data/seasons.js';
import { addLog, compostCost, compostGain, waterCost } from '../state/gardenState.js';

export function plantCrop(state, bed) {
  const crop = CROPS[state.seedChoice];
  if (bed.cropId) return { ok: false, message: 'That bed is already planted.' };
  if (state.seeds[crop.id] <= 0) return { ok: false, message: `No ${crop.name} seeds left — buy more at the Market.` };
  state.seeds[crop.id] -= 1;
  bed.cropId = crop.id;
  bed.growth = 0;
  bed.health = 100;
  bed.plantedDay = state.day;
  bed.pop = 1;
  state.stats.planted += 1;
  addLog(state, `Planted ${crop.name} in bed ${bed.id + 1}.`);
  return { ok: true, message: `${crop.name} planted — ${crop.days} days to harvest.` };
}

export function waterBed(state, bed) {
  const cost = waterCost(state);
  if (state.tank < cost) return { ok: false, message: 'The tank is nearly dry — end the day and the qanat refills it.' };
  state.tank -= cost;
  bed.moisture = Math.min(100, bed.moisture + 38);
  bed.pop = 0.6;
  state.stats.watered += 1;
  if (bed.moisture > 92 && bed.cropId) {
    bed.health = Math.max(0, bed.health - 4);
    return { ok: true, message: 'Soaked — roots dislike standing water.' };
  }
  return { ok: true, message: `Bed ${bed.id + 1} watered. Moisture ${Math.round(bed.moisture)}%.` };
}

export function compostBed(state, bed) {
  const cost = compostCost(state);
  if (state.coins < cost) return { ok: false, message: 'Compost costs coins until the bin is unlocked.' };
  state.coins -= cost;
  bed.richness = Math.min(100, bed.richness + compostGain(state));
  bed.pop = 0.6;
  return { ok: true, message: `Bed ${bed.id + 1} enriched. Richness ${Math.round(bed.richness)}%.` };
}

export function harvestBed(state, bed) {
  if (!bed.cropId) return { ok: false, message: 'Nothing planted here yet.' };
  const crop = CROPS[bed.cropId];
  if (cropStage(crop, bed.growth) < 4) {
    const left = Math.max(1, Math.ceil(crop.days - bed.growth));
    return { ok: false, message: `${crop.name} needs about ${left} more day${left > 1 ? 's' : ''}.` };
  }
  const units = crop.yieldUnits;
  state.harvest[crop.id] += units;
  state.stats.harvested += units;
  bed.richness = Math.max(0, bed.richness - crop.drain);
  bed.pop = 1;
  if (crop.perennial) {
    bed.growth = crop.days - crop.regrowDays;
    addLog(state, `Picked ${crop.name}; it leafs again in ${crop.regrowDays} days.`);
    return { ok: true, message: `${crop.name} picked — the shrub stays for another round.`, units };
  }
  bed.cropId = null;
  bed.growth = 0;
  addLog(state, `Harvested ${units} × ${crop.name}.`);
  return { ok: true, message: `Harvested ${units} × ${crop.name}.`, units };
}

function growBedOvernight(state, bed, season, weather) {
  if (!bed.cropId) return;
  const crop = CROPS[bed.cropId];
  if (weather.rain > 0) bed.moisture = Math.min(100, bed.moisture + weather.rain);
  const wetEnough = bed.moisture >= crop.minMoisture;
  const soilFactor = bed.richness >= 30 ? 1 : 0.65;
  const pace = crop.seasons[season] * soilFactor;
  if (wetEnough) {
    bed.growth += pace;
    bed.health = Math.min(100, bed.health + 5);
  } else {
    bed.growth += pace * 0.25;
    bed.health -= 12;
  }
  if (weather === WEATHER.frost && crop.tender) bed.health -= 22;
  if (bed.health <= 0) {
    addLog(state, `${crop.name} in bed ${bed.id + 1} withered.`);
    bed.cropId = null;
    bed.growth = 0;
    bed.health = 100;
    state.stats.withered += 1;
    return;
  }
  bed.richness = Math.max(0, bed.richness - 2);
  bed.pop = 1;
}

export function endDay(state) {
  const season = seasonForDay(state.day);
  const weather = WEATHER[weatherForDay(state.day)];
  for (const bed of state.beds) {
    growBedOvernight(state, bed, season, weather);
    const thirst = bed.cropId ? CROPS[bed.cropId].thirst : 0.7;
    bed.moisture = Math.max(0, bed.moisture - weather.evaporation * thirst);
  }
  state.tank = Math.min(state.tankMax, state.tank + 35 + (weather.rain > 0 ? 15 : 0));
  for (const order of state.orders) {
    if (!order.done && !order.missed && state.day >= order.dueDay) {
      order.missed = true;
      addLog(state, `${order.name} went unfulfilled.`);
    }
  }
  state.day += 1;
  if (state.day > 28) {
    state.phase = 'yearend';
    addLog(state, 'The garden year ends. The terraces rest.');
  } else {
    addLog(state, `Day ${state.day} — ${seasonForDay(state.day)}, ${WEATHER[weatherForDay(state.day)].label.toLowerCase()}.`);
  }
}

export function bedStatusText(state, bed) {
  if (!bed.cropId) return `Empty bed · moisture ${Math.round(bed.moisture)}% · richness ${Math.round(bed.richness)}%`;
  const crop = CROPS[bed.cropId];
  const stage = ['Seed', 'Sprout', 'Leafy', 'Budding', 'Mature'][cropStage(crop, bed.growth)];
  const thirsty = bed.moisture < crop.minMoisture ? ' · thirsty!' : '';
  return `${crop.name} · ${stage}${thirsty}`;
}
