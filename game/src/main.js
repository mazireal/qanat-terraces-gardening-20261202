// Qanat Terraces boot: wires the state, rules, rendering, sound, and
// input into one garden year, and stages screenshots when asked.

import { createGardenState, bedRect } from './state/gardenState.js';
import { compostBed, endDay, harvestBed, plantCrop, waterBed } from './rules/growth.js';
import { buySeed, fulfillOrder, sellHarvest, yearRating, yearScore } from './rules/market.js';
import { drawGarden } from './ui/renderGarden.js';
import {
  renderAlmanac, renderCalendar, renderInspector, renderInventory,
  renderMarket, renderOrders, renderTools, renderTopChips, renderYearEnd,
} from './ui/renderPanels.js';
import { ParticleField } from './fx/particles.js';
import { GardenSounds } from './audio/gardenSounds.js';
import { bindControls } from './input/controls.js';
import { applyShot } from './shots.js';

const state = createGardenState();
const particles = new ParticleField();
const sounds = new GardenSounds();

const els = {
  canvas: document.getElementById('garden'),
  chipDay: document.getElementById('chipDay'),
  chipWeather: document.getElementById('chipWeather'),
  chipCoins: document.getElementById('chipCoins'),
  chipTank: document.getElementById('chipTank'),
  calendar: document.getElementById('calendarGrid'),
  toolBelt: document.getElementById('toolBelt'),
  seedPicker: document.getElementById('seedPicker'),
  inventory: document.getElementById('inventoryBody'),
  orders: document.getElementById('orderBody'),
  inspector: document.getElementById('inspectorBody'),
  log: document.getElementById('logList'),
  toast: document.getElementById('toast'),
  dayFade: document.getElementById('dayFade'),
  dayFadeText: document.getElementById('dayFadeText'),
  titleOverlay: document.getElementById('titleOverlay'),
  marketOverlay: document.getElementById('marketOverlay'),
  yearOverlay: document.getElementById('yearOverlay'),
  almanac: document.getElementById('almanac'),
  marketBody: document.getElementById('marketBody'),
  marketOrders: document.getElementById('marketOrders'),
  marketSub: document.getElementById('marketSub'),
  yearRating: document.getElementById('yearRating'),
  yearStats: document.getElementById('yearStats'),
  btnSound: document.getElementById('btnSound'),
};
const ctx = els.canvas.getContext('2d');

let toastTimer = 0;
function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => els.toast.classList.remove('show'), 2400);
}

function refresh() {
  renderTopChips(state, els);
  renderCalendar(state, els.calendar);
  renderTools(state, els.toolBelt, els.seedPicker);
  renderInventory(state, els.inventory);
  renderOrders(state, els.orders);
  renderInspector(state, els.inspector, els.log);
  els.titleOverlay.classList.toggle('hidden', state.phase !== 'title');
  els.marketOverlay.classList.toggle('hidden', !state.marketOpen);
  els.yearOverlay.classList.toggle('hidden', state.phase !== 'yearend');
  if (state.marketOpen) renderMarket(state, els.marketBody, els.marketOrders, els.marketSub);
  if (state.phase === 'yearend') renderYearEnd(state, els.yearRating, els.yearStats, yearRating(state), yearScore(state));
  els.btnSound.textContent = state.soundOn ? 'Sound on' : 'Sound off';
}

function bedCentre(bed) {
  const rect = bedRect(bed.id);
  return { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 };
}

function applyTool() {
  if (state.phase !== 'play') return;
  const bed = state.beds[state.selectedBed];
  const centre = bedCentre(bed);
  let result;
  if (state.tool === 'plant') {
    result = plantCrop(state, bed);
    if (result.ok) { sounds.plant(); particles.spawnSparkle(centre.x, centre.y, '#a8c686', 8); }
  } else if (state.tool === 'water') {
    result = waterBed(state, bed);
    if (result.ok) { sounds.water(); particles.spawnWater(centre.x, centre.y - 10); }
  } else if (state.tool === 'harvest') {
    result = harvestBed(state, bed);
    if (result.ok) {
      sounds.harvest();
      particles.spawnSparkle(centre.x, centre.y, '#f7d774', 16);
      particles.spawnFloatText(centre.x, centre.y - 30, `+${result.units} harvest`);
    }
  } else {
    result = compostBed(state, bed);
    if (result.ok) { sounds.plant(); particles.spawnSparkle(centre.x, centre.y, '#7a9b3f', 10); }
  }
  showToast(result.message);
  refresh();
}

function runEndDay() {
  if (state.phase !== 'play') return;
  els.dayFadeText.textContent = 'Night falls on the terraces…';
  els.dayFade.classList.add('show');
  window.setTimeout(() => {
    endDay(state);
    sounds.daybreak();
    els.dayFade.classList.remove('show');
    showToast(state.phase === 'yearend' ? 'The garden year ends.' : `Day ${state.day} begins.`);
    refresh();
  }, state.shotFrozen ? 0 : 650);
}

function bindButtons() {
  document.getElementById('btnBegin').addEventListener('click', () => {
    state.phase = 'play';
    sounds.ensure();
    refresh();
  });
  document.getElementById('btnEndDay').addEventListener('click', runEndDay);
  document.getElementById('btnMarket').addEventListener('click', () => {
    if (state.phase === 'play') { state.marketOpen = true; refresh(); }
  });
  document.getElementById('btnCloseMarket').addEventListener('click', () => {
    state.marketOpen = false;
    refresh();
  });
  document.getElementById('btnNewYear').addEventListener('click', () => {
    const fresh = createGardenState();
    fresh.phase = 'play';
    Object.assign(state, fresh);
    refresh();
  });
  els.btnSound.addEventListener('click', () => {
    state.soundOn = !state.soundOn;
    sounds.enabled = state.soundOn;
    refresh();
  });
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (target.dataset.tool) { state.tool = target.dataset.tool; refresh(); }
    else if (target.dataset.seed) { state.seedChoice = target.dataset.seed; state.tool = 'plant'; refresh(); }
    else if (target.dataset.buy) { const r = buySeed(state, target.dataset.buy); showToast(r.message); refresh(); }
    else if (target.dataset.sell) {
      const r = sellHarvest(state, target.dataset.sell);
      if (r.ok) sounds.coin();
      showToast(r.message);
      refresh();
    } else if (target.dataset.order) {
      const order = state.orders.find((o) => o.id === target.dataset.order);
      const r = fulfillOrder(state, order);
      if (r.ok) sounds.coin();
      showToast(r.message);
      refresh();
    }
  });
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!state.shotFrozen) {
    particles.update(dt);
    for (const bed of state.beds) bed.pop = Math.max(0, bed.pop - dt * 2.2);
  }
  drawGarden(ctx, state, particles, now / 1000);
  window.requestAnimationFrame(loop);
}

const shotName = new URLSearchParams(window.location.search).get('shot');
if (shotName) applyShot(state, particles, shotName);
renderAlmanac(els.almanac);
bindButtons();
bindControls(state, els.canvas, { applyTool, endDay: runEndDay, refresh });
refresh();
window.requestAnimationFrame(loop);
