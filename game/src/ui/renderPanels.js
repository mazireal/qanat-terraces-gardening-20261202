// Side panels: the season calendar, tool belt, seed and harvest
// inventory, market orders, and the selected bed's inspector.

import { CROPS, CROP_ORDER, STAGE_NAMES, cropStage } from '../data/crops.js';
import { DAYS_IN_YEAR, WEATHER, orderNeedsText, seasonForDay, weatherForDay } from '../data/seasons.js';
import { TOOL_LABELS, TOOLS, currentSeason, currentWeather } from '../state/gardenState.js';
import { orderReady, priceToday } from '../rules/market.js';
import { bedStatusText } from '../rules/growth.js';

export function renderTopChips(state, els) {
  els.chipDay.textContent = `Day ${Math.min(state.day, DAYS_IN_YEAR)} · ${currentSeason(state)}`;
  els.chipWeather.textContent = WEATHER[currentWeather(state)].label;
  els.chipCoins.textContent = `${state.coins} coins`;
  els.chipTank.textContent = `Tank ${Math.round(state.tank)}/${state.tankMax}`;
}

export function renderCalendar(state, el) {
  let html = '';
  for (let day = 1; day <= DAYS_IN_YEAR; day += 1) {
    const season = seasonForDay(day).toLowerCase();
    const weather = weatherForDay(day);
    const classes = ['cal-cell', `cal-${season}`];
    if (day === state.day) classes.push('cal-today');
    if (day < state.day) classes.push('cal-past');
    html += `<div class="${classes.join(' ')}" title="Day ${day}: ${seasonForDay(day)}, ${WEATHER[weather].label}">${day}<span class="wdot" style="background:${weatherDot(weather)}"></span></div>`;
  }
  el.innerHTML = html;
}

function weatherDot(weather) {
  return { sun: '#e9b949', rain: '#4a90c4', heat: '#d96c33', frost: '#eef4fb' }[weather];
}

export function renderTools(state, beltEl, seedEl) {
  beltEl.innerHTML = TOOLS.map((tool, i) =>
    `<button type="button" class="tool-btn${state.tool === tool ? ' active' : ''}" data-tool="${tool}">${i + 1} ${TOOL_LABELS[tool]}</button>`,
  ).join('');
  const unlocks = [];
  if (state.unlocks.copperCan) unlocks.push('Copper Can');
  if (state.unlocks.compostBin) unlocks.push('Compost Bin');
  if (state.unlocks.festivalStall) unlocks.push('Festival Stall');
  seedEl.innerHTML = CROP_ORDER.map((cropId) => {
    const crop = CROPS[cropId];
    const active = state.seedChoice === cropId ? ' active' : '';
    return `<button type="button" class="seed-btn${active}" data-seed="${cropId}">${crop.name} · ${state.seeds[cropId]}</button>`;
  }).join('') + (unlocks.length ? `<div class="unlock-line">Unlocked: ${unlocks.join(' · ')}</div>` : '');
}

export function renderInventory(state, el) {
  const rows = CROP_ORDER.map((cropId) => {
    const crop = CROPS[cropId];
    return `<tr><td><span class="swatch" style="background:${crop.colour}"></span>${crop.name}</td>` +
      `<td class="num">${state.seeds[cropId]}</td><td class="num">${state.harvest[cropId]}</td>` +
      `<td class="num">${priceToday(state, cropId)}c</td></tr>`;
  }).join('');
  el.innerHTML = `<table class="inv-table"><tr><th>Crop</th><th>Seeds</th><th>Harvest</th><th>Price</th></tr>${rows}</table>`;
}

export function renderOrders(state, el) {
  el.innerHTML = state.orders.map((order) => {
    let right;
    if (order.done) right = '<span class="order-done">Fulfilled ✓</span>';
    else if (order.missed) right = '<span class="order-late">Missed</span>';
    else if (orderReady(state, order)) right = `<button type="button" data-order="${order.id}">Fulfil +${order.reward}</button>`;
    else right = `<span>${order.reward}c by day ${order.dueDay}</span>`;
    return `<div class="order-row"><div><span class="order-name">${order.name}</span><br><span class="order-needs">${orderNeedsText(order)}</span></div><div>${right}</div></div>`;
  }).join('');
}

export function renderInspector(state, el, logEl) {
  const bed = state.beds[state.selectedBed];
  const crop = bed.cropId ? CROPS[bed.cropId] : null;
  const growthPct = crop ? Math.round((bed.growth / crop.days) * 100) : 0;
  const stage = crop ? STAGE_NAMES[cropStage(crop, bed.growth)] : '—';
  el.innerHTML =
    `<div><b>Bed ${bed.id + 1}</b> — ${bedStatusText(state, bed)}</div>` +
    `<div>Moisture ${Math.round(bed.moisture)}%</div><div class="meter moisture"><div style="width:${bed.moisture}%"></div></div>` +
    `<div>Richness ${Math.round(bed.richness)}%</div><div class="meter richness"><div style="width:${bed.richness}%"></div></div>` +
    (crop ? `<div>Growth ${stage} · ${growthPct}%</div><div class="meter growth"><div style="width:${growthPct}%"></div></div>` : '');
  logEl.innerHTML = state.log.slice(0, 3).map((line) => `<li>${line}</li>`).join('');
}

export function renderAlmanac(el) {
  el.innerHTML = CROP_ORDER.map((cropId) => {
    const crop = CROPS[cropId];
    return `<div class="almanac-row"><span class="swatch" style="background:${crop.colour}"></span><b>${crop.name}</b> — ${crop.days} days. ${crop.blurb}</div>`;
  }).join('');
}

export function renderMarket(state, bodyEl, ordersEl, subEl) {
  subEl.textContent = `${currentSeason(state)} prices · day ${state.day} of ${DAYS_IN_YEAR}`;
  const rows = CROP_ORDER.map((cropId) => {
    const crop = CROPS[cropId];
    return `<tr><td><span class="swatch" style="background:${crop.colour}"></span>${crop.name}</td>` +
      `<td class="num">${state.seeds[cropId]}</td><td class="num">${state.harvest[cropId]}</td>` +
      `<td class="num">${priceToday(state, cropId)}c</td>` +
      `<td><button type="button" data-buy="${cropId}">Seed ${crop.seedPrice}c</button></td>` +
      `<td><button type="button" data-sell="${cropId}"${state.harvest[cropId] ? '' : ' disabled'}>Sell all</button></td></tr>`;
  }).join('');
  bodyEl.innerHTML = `<table class="market-table"><tr><th>Crop</th><th>Seeds</th><th>Harvest</th><th>Price</th><th></th><th></th></tr>${rows}</table>`;
  ordersEl.innerHTML = state.orders.map((order) => {
    let right;
    if (order.done) right = '<span class="order-done">Fulfilled ✓</span>';
    else if (order.missed) right = '<span class="order-late">Missed</span>';
    else if (orderReady(state, order)) right = `<button type="button" data-order="${order.id}">Fulfil +${order.reward}c</button>`;
    else right = `<span>${order.reward}c by day ${order.dueDay}</span>`;
    return `<div class="order-row"><div><span class="order-name">${order.name}</span><br><span class="order-needs">${orderNeedsText(order)} → ${order.unlock}</span></div><div>${right}</div></div>`;
  }).join('');
}

export function renderYearEnd(state, ratingEl, statsEl, rating, score) {
  ratingEl.textContent = `${rating} · score ${score}`;
  const avgRichness = Math.round(state.beds.reduce((sum, bed) => sum + bed.richness, 0) / state.beds.length);
  const boxes = [
    [state.coins, 'Coins kept'],
    [state.stats.harvested, 'Crops harvested'],
    [state.stats.ordersDone, 'Orders fulfilled'],
    [state.stats.earned, 'Coins earned'],
    [state.stats.withered, 'Crops withered'],
    [`${avgRichness}%`, 'Soil richness left'],
  ];
  statsEl.innerHTML = boxes.map(([num, label]) =>
    `<div class="stat-box"><div class="stat-num">${num}</div><div class="stat-label">${label}</div></div>`,
  ).join('');
}
