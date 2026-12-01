// The market: seasonal prices, seed buying, harvest selling, order
// fulfilment, and the unlocks a good year earns.

import { CROPS } from '../data/crops.js';
import { seasonForDay } from '../data/seasons.js';
import { addLog } from '../state/gardenState.js';

export function priceToday(state, cropId) {
  const crop = CROPS[cropId];
  const season = seasonForDay(state.day);
  const stall = state.unlocks.festivalStall ? 1.15 : 1;
  return Math.max(1, Math.round(crop.basePrice * crop.demand[season] * stall));
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedPrice) return { ok: false, message: 'Not enough coins for that seed.' };
  state.coins -= crop.seedPrice;
  state.seeds[cropId] += 1;
  return { ok: true, message: `Bought ${crop.name} seed for ${crop.seedPrice} coins.` };
}

export function sellHarvest(state, cropId) {
  const units = state.harvest[cropId];
  if (units <= 0) return { ok: false, message: 'Nothing of that crop to sell.' };
  const earned = units * priceToday(state, cropId);
  state.harvest[cropId] = 0;
  state.coins += earned;
  state.stats.earned += earned;
  addLog(state, `Sold ${units} × ${CROPS[cropId].name} for ${earned} coins.`);
  return { ok: true, message: `Sold for ${earned} coins.`, earned };
}

export function orderReady(state, order) {
  return Object.entries(order.needs).every(([cropId, count]) => state.harvest[cropId] >= count);
}

export function fulfillOrder(state, order) {
  if (order.done) return { ok: false, message: 'That order is already fulfilled.' };
  if (order.missed) return { ok: false, message: 'That order season has passed.' };
  if (!orderReady(state, order)) return { ok: false, message: 'The basket does not hold that order yet.' };
  for (const [cropId, count] of Object.entries(order.needs)) state.harvest[cropId] -= count;
  order.done = true;
  state.coins += order.reward;
  state.stats.earned += order.reward;
  state.stats.ordersDone += 1;
  if (order.id === 'spring-tea') state.unlocks.copperCan = true;
  if (order.id === 'summer-rice') state.unlocks.compostBin = true;
  if (order.id === 'saffron-festival') state.unlocks.festivalStall = true;
  addLog(state, `${order.name} fulfilled — ${order.reward} coins. Unlocked: ${order.unlock}.`);
  return { ok: true, message: `${order.name} fulfilled! +${order.reward} coins.`, earned: order.reward };
}

export function yearScore(state) {
  const avgRichness = state.beds.reduce((sum, bed) => sum + bed.richness, 0) / state.beds.length;
  return Math.round(state.coins + state.stats.ordersDone * 40 + state.stats.harvested * 3 + avgRichness);
}

export function yearRating(state) {
  const score = yearScore(state);
  if (state.stats.ordersDone >= 4) return 'Master of the Qanat';
  if (score >= 420) return 'Saffron Keeper';
  if (score >= 300) return 'Terrace Gardener';
  if (score >= 190) return 'Qanat Apprentice';
  return 'Seedling Keeper';
}
