// Keyboard and mouse: click a bed to use the tool in hand, move the
// gardener with WASD or arrows, and end the day with Enter.

import { CROP_ORDER } from '../data/crops.js';
import { BEDS_PER_TERRACE, TOOLS, bedRect } from '../state/gardenState.js';

export function bedAtPoint(x, y) {
  for (let i = 0; i < 12; i += 1) {
    const rect = bedRect(i);
    if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) return i;
  }
  return -1;
}

export function bindControls(state, canvas, actions) {
  canvas.addEventListener('click', (event) => {
    const bounds = canvas.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * canvas.width;
    const y = ((event.clientY - bounds.top) / bounds.height) * canvas.height;
    const bed = bedAtPoint(x, y);
    if (bed >= 0) {
      state.selectedBed = bed;
      actions.applyTool();
    }
  });

  window.addEventListener('keydown', (event) => {
    if (state.phase !== 'play' || state.marketOpen) return;
    const key = event.key.toLowerCase();
    const terrace = Math.floor(state.selectedBed / BEDS_PER_TERRACE);
    const col = state.selectedBed % BEDS_PER_TERRACE;
    if (key === 'arrowleft' || key === 'a') state.selectedBed = terrace * BEDS_PER_TERRACE + Math.max(0, col - 1);
    else if (key === 'arrowright' || key === 'd') state.selectedBed = terrace * BEDS_PER_TERRACE + Math.min(BEDS_PER_TERRACE - 1, col + 1);
    else if (key === 'arrowup' || key === 'w') state.selectedBed = Math.max(0, terrace - 1) * BEDS_PER_TERRACE + col;
    else if (key === 'arrowdown' || key === 's') state.selectedBed = Math.min(2, terrace + 1) * BEDS_PER_TERRACE + col;
    else if (key >= '1' && key <= '4') state.tool = TOOLS[Number(key) - 1];
    else if (key === 'q' || key === 'e') {
      const index = CROP_ORDER.indexOf(state.seedChoice);
      const step = key === 'e' ? 1 : -1;
      state.seedChoice = CROP_ORDER[(index + step + CROP_ORDER.length) % CROP_ORDER.length];
      state.tool = 'plant';
    } else if (key === ' ') {
      event.preventDefault();
      actions.applyTool();
      return;
    } else if (key === 'enter') {
      actions.endDay();
      return;
    } else {
      return;
    }
    actions.refresh();
  });
}
